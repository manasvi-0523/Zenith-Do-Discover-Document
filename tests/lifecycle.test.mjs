import test from 'node:test';import assert from 'node:assert/strict';import {assertTransition,permittedTransitions} from '../src/lifecycle.ts';
test('cancelled and completed commitments require explicit restoration before starting',()=>{
 assert.throws(()=>assertTransition('abandoned','started'),/Restore/);assert.throws(()=>assertTransition('abandoned','completed'),/Restore/);assert.throws(()=>assertTransition('completed','started'),/Restore/);
 assert.doesNotThrow(()=>assertTransition('abandoned','planned'));assert.doesNotThrow(()=>assertTransition('completed','planned'));assert.doesNotThrow(()=>assertTransition('planned','completed'));assert.deepEqual(permittedTransitions('abandoned'),['planned']);
});
