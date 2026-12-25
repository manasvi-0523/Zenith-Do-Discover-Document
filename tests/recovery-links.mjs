import assert from 'node:assert/strict';
import {recoveryCode,linkError,recoveryMessage} from '../src/auth-link.ts';
const base='zenith://sign-in';
assert.equal(recoveryCode(base+'?code=abcdefgh'), 'abcdefgh');
for(const u of ['https://sign-in','zenith://other',base+'/other','zenith://a@sign-in', 'invalid'])
  assert.equal(recoveryCode(u+'?code=abcdefgh'),null);
for(const suffix of ['#error_code=otp_expired','?error=denied','?code=bad','?code=abcdefgh&code=duplicate','?code=abcdefgh#error=denied','#access_token=hidden']){
  assert.ok(linkError(base+suffix));
  assert.equal(recoveryCode(base+suffix),null);
}
assert.equal(linkError(base),null);
assert.match(recoveryMessage({status:429},'request'),/Wait/);
assert.match(recoveryMessage({code:'weak_password'},'save'),/stronger/);
assert.match(recoveryMessage({code:'same_password'},'save'),/different/);
assert.match(recoveryMessage({message:'Network request failed'},'verify'),/connection/);

assert.equal(recoveryCode(base+'?code=abcdefgh&code=abcdefgh'),null);
assert.equal(recoveryCode(base+'?code=abcdefgh'+ 'x'.repeat(2049)),null);
assert.equal(linkError(base+'?code=abcdefgh#access_token=hidden')!==null,true);
