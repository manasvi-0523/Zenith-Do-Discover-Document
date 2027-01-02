import {createServer} from 'node:http';
import {createHash, timingSafeEqual} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {InputError} from './domain.js';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']]
].map(([route, [file, type]]) => [route, {data: readFileSync(new URL(`../public/${file}`, import.meta.url)), type}]));
const maxBytes = 16_384;
const hash = text => createHash('sha256').update(text).digest();

function json(response, status, value) {
  response.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(value));
}

async function body(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new InputError('Use application/json.', 415, 'unsupported_media_type');
  }
  const chunks = [];
  let size = 0;
  // Drain input after the limit without retaining oversized chunks.
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= maxBytes) chunks.push(chunk);
  }
  if (size > maxBytes) throw new InputError('Request exceeds 16 KiB.', 413, 'payload_too_large');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new InputError('Invalid JSON.');
  }
}

export function createApp({token, service}) {
  if (!/^[A-Za-z0-9_-]{32,256}$/.test(token ?? '')) {
    throw new Error('Set AURA_TOKEN to a high-entropy base64url token, 32–256 characters.');
  }
  const expectedToken = hash(`Bearer ${token}`);
  return createServer({requestTimeout: 15_000, headersTimeout: 10_000}, async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    try {
      const method = request.method;
      const path = new URL(request.url, 'http://aura.internal').pathname;
      const asset = method === 'GET' && assets.get(path);
      if (asset) {
        response.writeHead(200, {'Content-Type': `${asset.type}; charset=utf-8`});
        response.end(asset.data);
        return;
      }
      if (path.startsWith('/api/v1/') && !timingSafeEqual(hash(request.headers.authorization ?? ''), expectedToken)) {
        response.setHeader('WWW-Authenticate', 'Bearer');
        json(response, 401, {error: {code: 'unauthorized', message: 'A valid AURA access token is required.'}});
        return;
      }
      const proposalDecision = /^\/api\/v1\/proposals\/([a-f0-9-]{36})\/decision$/.exec(path);
      if (method === 'GET' && path === '/api/v1/state') json(response, 200, service.snapshot());
      else if (method === 'POST' && path === '/api/v1/commands') json(response, 200, service.command(await body(request)));
      else if (method === 'POST' && path === '/api/v1/proposals') json(response, 201, await service.proposal(await body(request)));
      else if (method === 'POST' && proposalDecision) json(response, 200, service.approval(proposalDecision[1], await body(request)));
      else json(response, 404, {error: {code: 'not_found', message: 'Endpoint not found.'}});
    } catch (error) {
      if (error instanceof InputError) json(response, error.status, {error: {code: error.code, message: error.message}});
      else {
        console.error('AURA request failed.', error?.code ?? error?.name ?? 'unknown');
        json(response, 500, {error: {code: 'internal_error', message: 'The operation failed. Refresh and retry.'}});
      }
    }
  });
}
