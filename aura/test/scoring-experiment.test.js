import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {evaluate, minute} from '../src/domain.js';

test('controlled focus-weight experiment predicts a ranking reversal without changing the frozen engine', async () => {
  const now = Date.parse('2027-01-02T09:00:00.000Z');
  const task = (id, goalId) => ({id, goalId, title:id, nextStep:id, minutes:10, energy:0,
    priority:3, deadline:null, dependencies:[], obstacle:'', checkpoint:'', deferUntil:null, done:false});
  const state = {goals:[{id:'general',priority:4},{id:'focus',priority:3}],
    tasks:[task('general-task','general'),task('focused-task','focus')], commitments:[], memory:[],
    context:{until:now+30*minute,energy:1,focusGoalId:'focus'},active:null};
  // Prediction recorded before execution: general=17, focused=21; at weight 1, focused=16.
  const original = evaluate(state, now).suggestion;
  assert.equal(original.taskId, 'focused-task');
  assert.equal(original.score, 21);
  const source = readFileSync(new URL('../src/domain.js',import.meta.url),'utf8');
  const from = 'focusGoal: focusGoal === task.goalId ? 6 : 0';
  assert.equal(source.split(from).length,2);
  const altered = source.replace(from, 'focusGoal: focusGoal === task.goalId ? 1 : 0');
  const {evaluate: experiment} = await import('data:text/javascript;base64,'+Buffer.from(altered).toString('base64'));
  const winner = experiment(state,now).suggestion;
  assert.equal(winner.taskId,'general-task');
  assert.equal(winner.score,17);
  const onlyFocused = {...state,tasks:[state.tasks[1]]};
  assert.equal(experiment(onlyFocused,now).suggestion.score,16);
  assert.equal(evaluate(state,now).suggestion.score,21);
  console.log('AURA_WEIGHT_EXPERIMENT: focus=6 winner=focused-task score=21; focus=1 winner=general-task score=17; focused-task=16; production unchanged');
});
