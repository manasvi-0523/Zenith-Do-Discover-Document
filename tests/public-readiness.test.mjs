import assert from 'node:assert/strict';
import {scanText, sensitivePath} from '../scripts/check-public-readiness.mjs';

assert.equal(sensitivePath('.env.example'), false);
assert.equal(sensitivePath('.env.production'), true);
assert.equal(sensitivePath('android/app/release.keystore'), true);
assert.equal(sensitivePath('config/google-services.json'), true);
assert.equal(sensitivePath('data/user.sqlite-wal'), true);
assert.equal(sensitivePath('src/auth.tsx'), false);

assert.deepEqual(scanText('src/auth.tsx', 'const publicKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;'), []);
const synthetic = 'sb_' + 'secret_' + 'A'.repeat(25);
assert.equal(scanText('sample', synthetic).length, 1);
const unsafeName = ['EXPO_PUBLIC','OPENROUTER','API_KEY'].join('_');
assert.deepEqual(scanText('sample', unsafeName), [
  {path: 'sample', line: 1, category: 'unsafe public variable'}
]);
assert.equal(scanText('sample', 'regular text only').length, 0);
