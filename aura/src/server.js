import {mkdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {createApp} from './app.js';
import {createProvider} from './provider.js';
import {createService} from './service.js';
import {openStore} from './store.js';

const {AURA_TOKEN, AURA_DB = 'data/aura.sqlite', AURA_PORT = '4173', AURA_MODEL_IDS = '', OPENROUTER_API_KEY} = process.env;
const port = Number(AURA_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('AURA_PORT must be a valid TCP port.');

process.umask(0o077);
const provider = createProvider({key: OPENROUTER_API_KEY, models: AURA_MODEL_IDS.split(',').map(id => id.trim()).filter(Boolean).slice(0, 3)});
const filename = resolve(AURA_DB);
mkdirSync(dirname(filename), {recursive: true, mode: 0o700});
const store = openStore(filename);
const app = createApp({token: AURA_TOKEN, service: createService(store, {provider})});
app.listen(port, '127.0.0.1', () => console.log(`AURA is listening on http://127.0.0.1:${port}`));
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => app.close(() => store.close()));
}
