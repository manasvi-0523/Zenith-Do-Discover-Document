/**
 * Dependency-free tracked-file hygiene scan.
 *
 * This is a safety net, not a complete secret scanner or historical Git audit.
 * Findings intentionally print only file paths, line numbers and categories.
 */
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve, basename} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

export function sensitivePath(path) {
  const normalized = path.replaceAll('\\', '/');
  const name = basename(normalized);
  if (name === '.env.example') return false;
  return /^(?:\.env(?:\..*)?|\.npmrc|\.pypirc|id_rsa|id_ed25519|google-services\.json|GoogleService-Info\.plist)$/i.test(name)
    || /(?:^|\/)[^/]*(?:service-account|credentials)[^/]*\.json$/i.test(normalized)
    || /\.(?:pem|p8|p12|pfx|jks|keystore|mobileprovision|key|sqlite|sqlite3|db)(?:-(?:wal|shm))?$/i.test(name);
}

const rules = [
  ['private key', /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/],
  ['GitHub credential', /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['Supabase secret', /sb_secret_[A-Za-z0-9_-]{12,}/],
  ['model-provider credential', /sk-(?:or-v1-|proj-)[A-Za-z0-9_-]{20,}/],
  ['cloud credential', /(?:AKIA[0-9A-Z]{16}|AIza[A-Za-z0-9_-]{30,}|xox[baprs]-[A-Za-z0-9-]{20,})/],
  ['personal academic identifier', /\b1DB\d{2}[A-Z]{2}\d{3}\b/],
  ['local account path', /(?:C:\\Users\\|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/)/],
  ['unsafe public variable', /\bEXPO_PUBLIC_[A-Z0-9_]*(?:SECRET|PRIVATE_KEY|SERVICE_ROLE|OPENROUTER_API_KEY)\b/]
];

export function scanText(path, source) {
  const hits = [];
  const lines = source.split(/\r?\n/);
  for (let index = 0; index < lines.length; index++) {
    for (const [category, pattern] of rules) {
      if (pattern.test(lines[index])) hits.push({path, line: index + 1, category});
    }
  }
  return hits;
}

export function runTrackedScan() {
  const tracked = execFileSync('git', ['ls-files', '-z'], {cwd: root, encoding: 'utf8'})
    .split('\0').filter(Boolean);
  const findings = [];
  let scanned = 0;
  for (const path of tracked) {
    if (sensitivePath(path)) {
      findings.push({path, line: 0, category: 'sensitive tracked filename'});
      continue;
    }
    if (path === 'scripts/check-public-readiness.mjs') continue;
    if (/\.(?:webp|png|jpe?g|gif|ico|pdf|zip|mp4|mp3|wav)$/i.test(path)) continue;
    const file = readFileSync(resolve(root, path));
    if (file.includes(0)) continue;
    findings.push(...scanText(path, file.toString('utf8')));
    scanned++;
  }
  for (const hit of findings) {
    console.error('PUBLIC_READINESS ' + hit.path + ':' + hit.line + ' [' + hit.category + ']');
  }
  console.log('PUBLIC_READINESS checked ' + tracked.length + ' tracked files (' + scanned + ' text); findings=' + findings.length);
  if (findings.length) process.exitCode = 1;
  return findings;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runTrackedScan();
}
