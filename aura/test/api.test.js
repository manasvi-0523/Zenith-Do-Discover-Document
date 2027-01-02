import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {createApp} from '../src/app.js';
import {createProvider} from '../src/provider.js';
import {createService} from '../src/service.js';
import {openStore} from '../src/store.js';
import {minute} from '../src/domain.js';

const token = 'a-synthetic-test-token-1234567890';
const fixedTime = Date.parse('2026-11-28T09:00:00.000Z');
const at = minutes => new Date(fixedTime + minutes * minute).toISOString();

async function fixture(t, {filename = ':memory:', provider = createProvider()} = {}) {
  let now = fixedTime;
  const store = openStore(filename);
  const app = createApp({token, service: createService(store, {clock: () => now, provider})});
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(async () => {
    app.close();
    await once(app, 'close');
    store.close();
  });
  const url = `http://127.0.0.1:${app.address().port}`;
  const call = async (path, data, wanted = 200) => {
    const options = {headers: {Authorization: `Bearer ${token}`}};
    if (data !== undefined) {
      options.method = 'POST';
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
    const response = await fetch(url + '/api/v1/' + path, options);
    const result = await response.json();
    assert.equal(response.status, wanted, JSON.stringify(result));
    return result;
  };
  const state = () => call('state');
  const command = async (type, payload, wanted = 200) =>
    call('commands', {revision: (await state()).revision, type, payload}, wanted);
  const propose = async (type, payload = {}, wanted = 201) =>
    call('proposals', {revision: (await state()).revision, type, payload}, wanted);
  const decide = (id, decision, wanted = 200) => call(`proposals/${id}/decision`, {decision}, wanted);
  const goal = async (title = 'Build a demo', priority = 3) => (await command('save_goal', {title, priority})).result;
  const task = async (goalId, extra = {}) => (await command('save_task', {
    goalId, title: 'Prepare the demo', nextStep: 'Outline three screens', minutes: 10, energy: 'low', priority: 3, ...extra
  })).result;
  const context = (minutes = 30, energy = 'medium') => command('set_context', {minutes, energy});
  return {url, call, command, state, propose, decide, goal, task, context, advance: minutes => { now += minutes * minute; }};
}

test('serves the app and gates API reads and writes with a bearer token', async t => {
  const {url, state} = await fixture(t);
  for (const path of ['state', 'commands', 'proposals']) {
    const response = await fetch(`${url}/api/v1/${path}`, {method: path === 'state' ? 'GET' : 'POST'});
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Open your workspace/);
  assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal((await state()).revision, 0);
});

test('considers priorities, urgency, energy, dependencies, obstacles and current commitments', async t => {
  const api = await fixture(t);
  const goal = await api.goal();
  const ready = await api.task(goal.id, {title: 'Ready', priority: 1});
  const deadline = await api.task(goal.id, {title: 'Due this morning', deadline: at(90), priority: 1, dependencies: [ready.id]});
  await api.task(goal.id, {title: 'Energy mismatch', energy: 'high', priority: 5});
  await api.task(goal.id, {title: 'Blocked high priority', obstacle: 'Waiting for a response', priority: 5});
  await api.task(goal.id, {title: 'Too long', minutes: 31, priority: 5});
  assert.equal((await api.state()).today.suggestion, null);
  await api.context();
  assert.equal((await api.state()).today.suggestion.taskId, ready.id);
  assert.equal((await api.state()).today.urgent[0].id, deadline.id);
  await api.command('complete_task', {id: ready.id});
  assert.equal((await api.state()).today.suggestion.taskId, deadline.id);
  await api.command('add_commitment', {title: 'Class', start: at(0), end: at(20)});
  const now = await api.state();
  assert.equal(now.today.currentCommitment.title, 'Class');
  assert.equal(now.today.suggestion, null);
  assert.equal(now.state.active, null);
});

test('postponement retains reasons and naturally becomes eligible without automatic action', async t => {
  const api = await fixture(t);
  const goal = await api.goal();
  const task = await api.task(goal.id);
  await api.context();
  await api.command('postpone_task', {id: task.id, until: at(10), reason: 'Take a break'});
  let state = await api.state();
  assert.equal(state.today.suggestion, null);
  assert.equal(state.state.tasks[0].deferReason, 'Take a break');
  api.advance(10);
  state = await api.state();
  assert.equal(state.today.suggestion.taskId, task.id);
  assert.equal(state.state.active, null);
});

test('explicit approval starts one session under concurrent retries and checkpoints resume', async t => {
  const api = await fixture(t);
  const goal = await api.goal();
  const task = await api.task(goal.id);
  await api.context();
  const proposal = await api.propose('start_session');
  assert.equal((await api.state()).state.active, null);
  const [first, retry] = await Promise.all([api.decide(proposal.id, 'approve'), api.decide(proposal.id, 'approve')]);
  assert.deepEqual(first, retry);
  await api.decide(proposal.id, 'reject', 409);
  const {active} = (await api.state()).state;
  assert.equal(active.taskId, task.id);
  await api.command('complete_task', {id: task.id}, 409);
  await api.command('end_session', {id: active.id, outcome: 'pause', checkpoint: 'Review the second screen'});
  assert.equal((await api.state()).today.suggestion.title, 'Review the second screen');
  const resume = await api.propose('start_session');
  const approved = await api.decide(resume.id, 'approve');
  await api.command('end_session', {id: approved.record.id, outcome: 'finish'});
  const {state} = await api.state();
  assert.equal(state.tasks[0].done, false);
  assert.deepEqual(state.sessions.map(item => item.outcome), ['pause', 'finish']);
  assert.equal(state.tasks[0].checkpoint, '');
});

test('a shrinking window invalidates a proposal even with the same data revision', async t => {
  const api = await fixture(t);
  await api.task((await api.goal()).id);
  await api.context();
  await api.command('add_commitment', {title: 'Confirmed lecture', start: at(11), end: at(25)});
  const proposal = await api.propose('start_session');
  api.advance(2);
  const state = await api.state();
  assert.equal(state.revision, proposal.revision);
  assert.equal(state.today.availableMinutes, 9);
  assert.equal(state.today.suggestion, null);
  await api.decide(proposal.id, 'approve', 409);
  const after = await api.state();
  assert.equal(after.state.commitments[0].start, Date.parse(at(11)));
  assert.equal(after.state.active, null);
});

test('commitments reject overlaps and permit exact boundary contact', async t => {
  const api = await fixture(t);
  await api.command('add_commitment', {title: 'First', start: at(10), end: at(20)});
  await api.command('add_commitment', {title: 'Overlap', start: at(19), end: at(30)}, 409);
  await api.command('add_commitment', {title: 'Second', start: at(20), end: at(30)});
  assert.equal((await api.state()).state.commitments.length, 2);
});

test('memory requires approval, affects recommendations, can be edited and removed', async t => {
  const api = await fixture(t);
  await api.task((await api.goal()).id);
  await api.context();
  const payload = {kind: 'max_focus_minutes', value: 5};
  const rejected = await api.propose('remember', payload);
  await api.decide(rejected.id, 'reject');
  await api.decide(rejected.id, 'approve', 409);
  assert.equal((await api.state()).state.memory.length, 0);
  const proposal = await api.propose('remember', payload);
  const approval = await api.decide(proposal.id, 'approve');
  assert.equal((await api.state()).today.suggestion, null);
  await api.command('edit_memory', {id: approval.record.id, value: 15});
  assert.ok((await api.state()).today.suggestion);
  await api.command('delete_memory', {id: approval.record.id});
  assert.equal((await api.state()).state.memory.length, 0);
  assert.deepEqual(await api.decide(proposal.id, 'approve'), approval);
  assert.equal((await api.state()).state.memory.length, 0);
});

test('stale or expired proposals cannot apply and stale commands are rejected', async t => {
  const api = await fixture(t);
  const payload = {kind: 'prefer_short_tasks', value: true};
  const stale = await api.propose('remember', payload);
  const request = {revision: stale.revision, type: 'save_goal', payload: {title: 'Double click', priority: 1}};
  const outcomes = await Promise.allSettled([api.call('commands', request, 200), api.call('commands', request, 200)]);
  assert.equal(outcomes.filter(result => result.status === 'fulfilled').length, 1);
  assert.match(outcomes.find(result => result.status === 'rejected').reason.message, /AURA state changed/);
  await api.decide(stale.id, 'approve', 409);
  await api.decide(stale.id, 'reject');
  const expired = await api.propose('remember', payload);
  api.advance(5);
  await api.decide(expired.id, 'approve', 409);
  assert.equal((await api.state()).state.memory.length, 0);
});

test('a dependency cycle and unknown dependencies fail closed', async t => {
  const api = await fixture(t);
  const goal = await api.goal();
  const first = await api.task(goal.id);
  const second = await api.task(goal.id, {dependencies: [first.id]});
  const update = {id: first.id, goalId: goal.id, title: 'First', nextStep: 'Start', minutes: 10, energy: 'low', priority: 3};
  await api.command('save_task', {...update, dependencies: [second.id]}, 409);
  await api.command('save_task', {...update, dependencies: ['missing']}, 404);
  assert.deepEqual((await api.state()).state.tasks[0].dependencies, []);
});

test('SQLite reopens with the same state and approval receipts', t => {
  const folder = mkdtempSync(join(tmpdir(), 'aura-test-'));
  t.after(() => rmSync(folder, {recursive: true, force: true}));
  const filename = join(folder, 'test.sqlite');
  const provider = createProvider();
  const first = openStore(filename);
  const service = createService(first, {provider, clock: () => fixedTime});
  service.command({revision: 0, type: 'save_goal', payload: {title: 'Persisted', priority: 2}});
  return service.proposal({revision: 1, type: 'remember', payload: {kind: 'max_focus_minutes', value: 12}}).then(proposal => {
    const approval = service.approval(proposal.id, {decision: 'approve'});
    first.close();
    const second = openStore(filename);
    try {
      const reloaded = createService(second, {provider, clock: () => fixedTime});
      assert.equal(reloaded.snapshot().state.goals[0].title, 'Persisted');
      assert.equal(reloaded.snapshot().state.memory[0].value, 12);
      assert.deepEqual(reloaded.approval(proposal.id, {decision: 'approve'}), approval);
    } finally {
      second.close();
    }
  });
});

test('AI drafting sends only explicit input, rotates free models, and persists only on approval', async t => {
  const requests = [];
  const provider = createProvider({
    key: 'fixture-only', models: ['example/busy:free', 'example/valid:free'],
    fetcher: async (url, options) => {
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
      requests.push(JSON.parse(options.body));
      if (requests.length === 1) return new Response('{}', {status: 429});
      const content = JSON.stringify({title: 'Draft outline', nextStep: 'Write three ideas', energy: 'low', minutes: 10});
      return Response.json({choices: [{message: {content}}]});
    }
  });
  const api = await fixture(t, {provider});
  const goal = await api.goal('Goal title stays in AURA');
  const draft = {goalId: goal.id, intent: 'Synthetic student plans a talk', syntheticConsent: true};
  await api.propose('draft_task', {...draft, syntheticConsent: false}, 400);
  assert.deepEqual(requests, []);
  const proposal = await api.propose('draft_task', draft);
  assert.deepEqual(requests.map(request => request.model), ['example/busy:free', 'example/valid:free']);
  assert.deepEqual(requests[0].messages[1], {role: 'user', content: draft.intent});
  assert.ok(!JSON.stringify(requests).includes(goal.title));
  assert.equal((await api.state()).state.tasks.length, 0);
  assert.equal(proposal.type, 'create_task');
  const approved = await api.decide(proposal.id, 'approve');
  assert.equal((await api.state()).state.tasks[0].id, approved.record.id);
});

test('malformed or unavailable AI is explicit and manual tasks still work', async t => {
  assert.throws(() => createProvider({key: 'test', models: ['example/paid']}), /only explicit :free/);
  const provider = createProvider({
    key: 'fixture-only', models: ['example/bad:free'],
    fetcher: async () => Response.json({choices: [{message: {content: '{"title":"bad","delete_all":true}'}}]})
  });
  const api = await fixture(t, {provider});
  const goal = await api.goal();
  const draft = await api.propose('draft_task', {goalId: goal.id, intent: 'Synthetic request', syntheticConsent: true}, 503);
  assert.equal(draft.error.code, 'model_unavailable');
  await api.task(goal.id);
  assert.equal((await api.state()).state.tasks.length, 1);
});

test('bad payload and content-type requests leave the revision unchanged', async t => {
  const api = await fixture(t);
  await api.command('set_context', {minutes: 10, energy: 'low', unexpected: true}, 400);
  await api.command('set_context', {minutes: 10, energy: 'low'.repeat(6000)}, 413);
  const response = await fetch(api.url + '/api/v1/commands', {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`},
    body: 'bad'
  });
  assert.equal(response.status, 415);
  assert.equal((await api.state()).revision, 0);
});

test('ranking responds to goal priority and an approved short-task preference', async t => {
  const api = await fixture(t);
  const high = await api.goal('Priority goal', 4);
  const lower = await api.goal('Other goal', 3);
  const long = await api.task(high.id, {minutes: 20});
  const short = await api.task(lower.id, {minutes: 10});
  await api.context();
  assert.equal((await api.state()).today.suggestion.taskId, long.id);
  const proposal = await api.propose('remember', {kind: 'prefer_short_tasks', value: true});
  await api.decide(proposal.id, 'approve');
  // Raising the short task's priority makes its weighted score exceed the longer task's.
  await api.command('save_task', {
    id: short.id, goalId: lower.id, title: short.title, nextStep: short.nextStep,
    minutes: short.minutes, priority: 4, energy: 'low'
  });
  // A higher goal priority and short preference can change the ranking independently.
  await api.command('save_goal', {id: high.id, title: high.title, priority: 5});
  assert.equal((await api.state()).today.suggestion.taskId, short.id);
  const {memory} = (await api.state()).state;
  await api.command('delete_memory', {id: memory[0].id});
  assert.equal((await api.state()).today.suggestion.taskId, long.id);
});

test('disabled AI reports a retriable fault while local state stays available', async t => {
  const api = await fixture(t);
  const goal = await api.goal();
  assert.equal((await api.state()).model, 'disabled');
  await api.propose('draft_task', {goalId: goal.id, intent: 'Synthetic example', syntheticConsent: true}, 503);
  assert.equal((await api.state()).state.tasks.length, 0);
});

test('a slow AI draft cannot create a proposal against an outdated revision', async t => {
  const started = Promise.withResolvers();
  const resolveDraft = Promise.withResolvers();
  const provider = {
    available: true,
    draft() {
      started.resolve();
      return resolveDraft.promise;
    }
  };
  const api = await fixture(t, {provider});
  const goal = await api.goal();
  const pending = api.propose('draft_task', {goalId: goal.id, intent: 'Synthetic example', syntheticConsent: true}, 409);
  await started.promise;
  await api.context();
  resolveDraft.resolve({title: 'Draft', nextStep: 'Start', minutes: 5, energy: 'low'});
  await pending;
  assert.equal((await api.state()).state.tasks.length, 0);
});

test('temporary goal focus changes ranking but never overrides feasibility', async t => {
  const api = await fixture(t);
  const general = await api.goal('General', 4);
  const focus = await api.goal('Focused', 3);
  const baseline = await api.task(general.id);
  const target = await api.task(focus.id);
  await api.context();
  assert.equal((await api.state()).today.suggestion.taskId, baseline.id);
  await api.command('set_context', {minutes: 30, energy: 'medium', focusGoalId: focus.id});
  const current = await api.state();
  assert.equal(current.today.suggestion.taskId, target.id);
  assert.equal(current.today.suggestion.scoreComponents.focusGoal, 6);
  assert.equal(current.today.suggestion.score, Object.values(current.today.suggestion.scoreComponents).reduce((a,b)=>a+b,0));
  assert.equal(current.state.active, null);
  await api.command('set_context', {minutes: 30, energy: 'low', focusGoalId: 'missing'}, 404);
  await api.command('save_task', {id: target.id, goalId: focus.id, title:'Focused', nextStep:'Work', minutes:45, energy:'low', priority:3});
  const constrained = await api.state();
  assert.equal(constrained.today.suggestion.taskId, baseline.id);
  assert.equal(constrained.today.eligibility.excluded.time, 1);
  await api.advance(30);
  assert.equal((await api.state()).today.suggestion, null);
});
test('preferred goal memory requires consent, is reversible and remains local', async t => {
  const api = await fixture(t);
  const general = await api.goal('General', 4);
  const preferred = await api.goal('Preferred', 3);
  const baseline = await api.task(general.id);
  const target = await api.task(preferred.id);
  await api.context();
  await api.propose('remember', {kind:'preferred_goal', value:'missing'}, 404);
  const p = await api.propose('remember', {kind:'preferred_goal', value:preferred.id});
  assert.equal((await api.state()).today.suggestion.taskId, baseline.id);
  await api.decide(p.id, 'reject');
  assert.equal((await api.state()).state.memory.length, 0);
  const approved = await api.propose('remember', {kind:'preferred_goal', value:preferred.id});
  const receipt = await api.decide(approved.id, 'approve');
  assert.equal((await api.state()).today.suggestion.taskId, target.id);
  assert.equal((await api.state()).today.suggestion.scoreComponents.preferredGoal, 3);
  await api.command('edit_memory', {id:receipt.record.id,value:general.id});
  assert.equal((await api.state()).today.suggestion.taskId, baseline.id);
  await api.command('delete_memory', {id:receipt.record.id});
  assert.equal((await api.state()).state.memory.length, 0);
});
