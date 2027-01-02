const $ = id => document.getElementById(id);
const field = (form, name) => form.elements.namedItem(name);
const text = (form, name) => field(form, name).value;
const num = (form, name) => Number(text(form, name));
const levels = ['low', 'medium', 'high'];
const stamp = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium', timeStyle: 'short'});
const format = time => stamp.format(time);
const utc = value => value ? new Date(value).toISOString() : null;

let token = '';
let snapshot;
let pending;
let goalId;
let taskId;
let postponeId;
let busy = false;
let polling = false;
let renderedActive;

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function button(label, handler, style = 'secondary') {
  const control = node('button', label, style);
  control.type = 'button';
  control.addEventListener('click', handler);
  return control;
}

function row(host, title, details, controls = []) {
  const article = node('article', undefined, 'row');
  article.append(node('h3', title));
  for (const detail of details.filter(Boolean)) article.append(node('p', detail));
  if (controls.length) {
    const actions = node('div', undefined, 'actions');
    actions.append(...controls);
    article.append(actions);
  }
  host.append(article);
}

function setFeedback(message = '') {
  $('feedback').textContent = message;
}

async function api(path, data) {
  const headers = {Authorization: `Bearer ${token}`};
  const options = {headers, signal: AbortSignal.timeout(15_000)};
  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.method = 'POST';
    options.body = JSON.stringify(data);
  }
  const response = await fetch(`/api/v1/${path}`, options);
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error.message), {status: response.status});
  return result;
}

async function perform(operation) {
  if (busy) return;
  busy = true;
  setFeedback();
  try {
    await operation();
  } catch (error) {
    if (error.status === 401) lock(false);
    setFeedback(error.message);
    if (error.status === 409 && token) {
      await refresh().catch(() => {});
      if (pending && pending.revision !== snapshot.revision) displayApproval(null);
    }
  } finally {
    busy = false;
  }
}

function lock(focus = true) {
  token = '';
  snapshot = undefined;
  renderedActive = undefined;
  document.querySelectorAll('form').forEach(form => form.reset());
  for (const id of ['plans', 'proposal', 'memories', 'history', 'urgent', 'calendar', 'active', 'suggestion', 'schedule']) $(id).replaceChildren();
  document.querySelectorAll('#workspace select[name="goalId"], #workspace select[name="dependencies"]').forEach(select => select.replaceChildren());
  displayApproval(null);
  $('workspace').hidden = true;
  $('lock').hidden = true;
  $('gate').hidden = false;
  if (focus) {
    setFeedback();
    field($('unlock'), 'token').focus();
  }
}

async function refresh({poll = false} = {}) {
  const usedToken = token;
  const current = await api('state');
  if (token !== usedToken || (poll && (busy || current.asOf < snapshot?.asOf || current.revision < snapshot?.revision))) return;
  const changed = snapshot?.revision !== current.revision || snapshot.model !== current.model;
  snapshot = current;
  if (changed) render();
  else renderToday();
}

async function command(type, payload) {
  await api('commands', {revision: snapshot.revision, type, payload});
  displayApproval(null);
  await refresh();
  setFeedback('Saved.');
}

async function propose(type, payload = {}) {
  const result = await api('proposals', {revision: snapshot.revision, type, payload});
  displayApproval(result);
}

function displayApproval(value) {
  pending = value;
  $('approval').hidden = !value;
  const host = $('proposal');
  host.replaceChildren();
  if (!value) return;
  const preview = value.preview;
  if (value.type === 'remember') {
    row(host, 'Save a preference', [memoryLabel(preview)]);
  } else if (value.type === 'create_task') {
    const goal = snapshot.state.goals.find(item => item.id === preview.goalId);
    row(host, preview.title, [preview.nextStep, `${preview.minutes} min · ${levels[preview.energy]} energy · priority ${preview.priority}`, goal?.title]);
  } else row(host, 'Start a focus session', [preview.title, `${preview.taskTitle} · ${preview.minutes} min`]);
  $('approve').focus();
}

const memoryLabel = item => item.kind === 'max_focus_minutes'
  ? `Focus time limit: ${item.value} min`
  : item.kind === 'preferred_goal'
    ? `Preferred goal: ${snapshot.state.goals.find(goal => goal.id === item.value)?.title ?? 'Unknown goal'}`
    : `Prefer short tasks: ${item.value ? 'yes' : 'no'}`;

function renderToday() {
  const {state, today, asOf} = snapshot;
  $('date').textContent = new Intl.DateTimeFormat(undefined, {weekday: 'long', month: 'long', day: 'numeric'}).format(asOf);
  const suggestion = $('suggestion');
  const restoreReviewFocus = suggestion.contains(document.activeElement);
  suggestion.replaceChildren();
  if (today.suggestion) {
    const issue = today.suggestion;
    suggestion.append(node('h3', issue.title, 'headline'), node('p', `${issue.taskTitle} · ${issue.minutes} min`));
    const reasons = node('ul');
    reasons.append(...issue.reasons.map(reason => node('li', reason)));
    const review = button('Review session', () => perform(() => propose('start_session')), '');
    suggestion.append(reasons, review);
    if (restoreReviewFocus) review.focus({preventScroll: true});
  } else if (!state.active) {
    suggestion.append(node('p', today.emptyReason));
  }

  const urgent = $('urgent');
  urgent.replaceChildren();
  if (!today.urgent.length) urgent.append(node('p', 'No tasks due in the next 24 hours.'));
  for (const item of today.urgent) {
    row(urgent, item.title, [`${item.deadline < asOf ? 'Overdue' : 'Due'} · ${format(item.deadline)}`, item.obstacle && `Blocked · ${item.obstacle}`]);
  }
  const schedule = $('schedule');
  schedule.replaceChildren();
  if (!today.currentCommitment && !today.nextCommitment) schedule.append(node('p', 'No upcoming commitments.'));
  for (const item of [today.currentCommitment, today.nextCommitment].filter(Boolean)) {
    row(schedule, item.title, [`${item === today.currentCommitment ? 'In progress' : 'Next'} · ${format(item.start)}–${format(item.end)}`]);
  }

  const active = state.active;
  if (renderedActive === (active?.id ?? null)) return;
  renderedActive = active?.id ?? null;
  $('active').replaceChildren();
  if (!active) return;

  const form = node('form');
  const label = node('label', 'Checkpoint');
  const input = node('textarea');
  input.maxLength = 240;
  input.rows = 2;
  input.placeholder = 'Where should you pick up next time?';
  label.append(input);
  const actions = node('div', undefined, 'actions');
  for (const [outcome, caption] of [['pause', 'Pause and save checkpoint'], ['finish', 'Finish session']]) {
    actions.append(button(caption, () => perform(() => command('end_session', {
      id: active.id, outcome, checkpoint: input.value
    }))));
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.append(label, actions);
  $('active').append(node('p', 'Session in progress'), node('h3', active.title, 'headline'),
    node('p', `Planned end · ${format(active.plannedEnd)}`), form);
}

function choices(select, records) {
  const selected = new Set([...select.selectedOptions].map(option => option.value));
  select.replaceChildren(...records.map(item => {
    const option = node('option', item.title);
    option.value = item.id;
    option.selected = selected.has(item.id);
    return option;
  }));
}

function editGoal(goal) {
  const form = $('goal');
  goalId = goal.id;
  field(form, 'title').value = goal.title;
  field(form, 'priority').value = goal.priority;
  $('goal-summary').textContent = 'Edit goal';
  form.closest('details').open = true;
  field(form, 'title').focus();
}

function toLocal(time) {
  const date = new Date(time);
  return new Date(time - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

function editTask(task) {
  const form = $('task');
  taskId = task.id;
  for (const key of ['goalId', 'title', 'nextStep', 'minutes', 'priority', 'obstacle']) field(form, key).value = task[key];
  field(form, 'deadline').value = task.deadline === null ? '' : toLocal(task.deadline);
  field(form, 'energy').value = levels[task.energy];
  for (const option of field(form, 'dependencies').options) option.selected = task.dependencies.includes(option.value);
  $('task-summary').textContent = 'Edit task';
  form.closest('details').open = true;
  field(form, 'title').focus();
}

function postpone(task) {
  $('postpone').reset();
  postponeId = task.id;
  $('postpone-title').textContent = `Postpone ${task.title}`;
  $('postpone').hidden = false;
  field($('postpone'), 'until').focus();
}

function render() {
  const {state, model} = snapshot;
  renderToday();
  for (const name of ['task', 'draft']) choices(field($(name), 'goalId'), state.goals);
  choices(field($('context'), 'focusGoalId'), [{id: '', title: 'Any goal'}, ...state.goals]);
  choices(field($('memory'), 'preferredGoalId'), state.goals);
  choices(field($('task'), 'dependencies'), state.tasks);
  $('model-status').textContent = model === 'configured' ? 'The model receives only the synthetic text you enter here.' : 'AI drafting is disabled. You can add tasks manually.';
  $('draft').querySelector('button').disabled = model !== 'configured';

  const plans = $('plans');
  plans.replaceChildren();
  if (!state.goals.length) plans.append(node('p', 'Add a goal to give your tasks a direction.'));
  for (const goal of state.goals) {
    row(plans, goal.title, [`Goal · Priority ${goal.priority}`], [button('Edit goal', () => editGoal(goal))]);
    for (const task of state.tasks.filter(item => item.goalId === goal.id)) {
      const postponeText = task.deferUntil !== null ? `Postponement · Until ${format(task.deferUntil)} · ${task.deferReason}` : '';
      const dependencies = state.tasks.filter(item => task.dependencies.includes(item.id) && !item.done);
      const controls = [button('Edit task', () => editTask(task))];
      if (!task.done && state.active?.taskId !== task.id) {
        controls.push(button('Postpone', () => postpone(task), 'plain'));
        controls.push(button('Mark complete', () => perform(() => command('complete_task', {id: task.id})), 'plain'));
      }
      row(plans, task.title, [
        `${task.done ? 'Complete' : 'Open'} · ${task.minutes} min · ${levels[task.energy]} energy · priority ${task.priority}`,
        task.checkpoint || task.nextStep,
        task.obstacle && `Blocked · ${task.obstacle}`,
        dependencies.length && `Waiting for ${dependencies.map(item => item.title).join(', ')}`,
        postponeText
      ], controls);
    }
  }

  const calendar = $('calendar');
  calendar.replaceChildren();
  if (!state.commitments.length) calendar.append(node('p', 'No commitments recorded.'));
  for (const item of state.commitments) {
    row(calendar, item.title, [`Confirmed · ${format(item.start)}–${format(item.end)}`],
      [button('Remove commitment', () => perform(() => command('remove_commitment', {id: item.id})), 'plain')]);
  }

  const memories = $('memories');
  memories.replaceChildren();
  if (!state.memory.length) memories.append(node('p', 'No approved preferences.'));
  for (const item of state.memory) {
    const panel = node('details');
    panel.append(node('summary', memoryLabel(item)));
    const form = node('form');
    const label = node('label', item.kind === 'max_focus_minutes' ? 'Maximum focus minutes' : item.kind === 'preferred_goal' ? 'Preferred goal' : 'Prefer short tasks');
    let input;
    if (item.kind === 'max_focus_minutes') {
      input = node('input');
      Object.assign(input, {type: 'number', min: 1, max: 180, value: item.value, required: true});
    } else if (item.kind === 'preferred_goal') {
      input = node('select');
      choices(input, state.goals);
      input.value = item.value;
    } else {
      input = node('select');
      for (const value of [true, false]) {
        const option = node('option', value ? 'Yes' : 'No');
        option.value = String(value);
        option.selected = item.value === value;
        input.append(option);
      }
    }
    label.append(input);
    const actions = node('div', undefined, 'actions');
    const save = node('button', 'Save preference');
    actions.append(save, button('Delete memory', () => perform(() => command('delete_memory', {id: item.id})), 'plain'));
    form.append(label, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      void perform(() => command('edit_memory', {id: item.id, value: input.type === 'number' ? input.valueAsNumber : item.kind === 'preferred_goal' ? input.value : input.value === 'true'}));
    });
    panel.append(form);
    memories.append(panel);
  }

  const history = $('history');
  history.replaceChildren();
  if (!state.sessions.length) history.append(node('p', 'No sessions logged.'));
  for (const item of state.sessions.slice(-10).reverse()) {
    row(history, item.title, [`${item.outcome === 'pause' ? 'Paused' : 'Finished'} · ${format(item.endedAt)}`]);
  }
}

function submit(id, operation) {
  const form = $(id);
  form.addEventListener('submit', event => {
    event.preventDefault();
    void perform(() => operation(form));
  });
}

submit('unlock', async form => {
  token = text(form, 'token').trim();
  await refresh();
  form.reset();
  $('gate').hidden = true;
  $('workspace').hidden = false;
  $('lock').hidden = false;
  field($('context'), 'minutes').focus();
});
$('lock').addEventListener('click', () => { if (!busy) lock(); });
submit('context', form => command('set_context', {minutes: num(form, 'minutes'), energy: text(form, 'energy'), focusGoalId: text(form, 'focusGoalId') || null}));
submit('goal', async form => {
  await command('save_goal', {id: goalId, title: text(form, 'title'), priority: num(form, 'priority')});
  form.reset();
  form.closest('details').open = false;
});
$('goal').addEventListener('reset', () => { goalId = undefined; $('goal-summary').textContent = 'Add a goal'; });
submit('task', async form => {
  await command('save_task', {
    id: taskId, goalId: text(form, 'goalId'), title: text(form, 'title'), nextStep: text(form, 'nextStep'),
    minutes: num(form, 'minutes'), energy: text(form, 'energy'), priority: num(form, 'priority'),
    deadline: utc(text(form, 'deadline')), obstacle: text(form, 'obstacle'),
    dependencies: [...field(form, 'dependencies').selectedOptions].map(option => option.value)
  });
  form.reset();
  form.closest('details').open = false;
});
$('task').addEventListener('reset', () => { taskId = undefined; $('task-summary').textContent = 'Add a task'; });
submit('postpone', async form => {
  await command('postpone_task', {id: postponeId, until: utc(text(form, 'until')), reason: text(form, 'reason')});
  form.reset();
});
$('postpone').addEventListener('reset', () => { postponeId = undefined; $('postpone').hidden = true; });
submit('commitment', async form => {
  await command('add_commitment', {title: text(form, 'title'), start: utc(text(form, 'start')), end: utc(text(form, 'end'))});
  form.reset();
  form.closest('details').open = false;
});
function renderMemoryFields() {
  const kind = text($('memory'), 'kind');
  $('limit-field').hidden = kind !== 'max_focus_minutes';
  $('short-field').hidden = kind !== 'prefer_short_tasks';
  $('goal-field').hidden = kind !== 'preferred_goal';
}
$('memory').addEventListener('change', renderMemoryFields);
$('memory').addEventListener('reset', () => queueMicrotask(renderMemoryFields));
submit('memory', form => {
  const kind = text(form, 'kind');
  const value = kind === 'max_focus_minutes' ? num(form, 'limit') : kind === 'preferred_goal' ? text(form, 'preferredGoalId') : text(form, 'short') === 'true';
  return propose('remember', {kind, value});
});
submit('draft', async form => {
  await propose('draft_task', {goalId: text(form, 'goalId'), intent: text(form, 'intent'), syntheticConsent: field(form, 'consent').checked});
  field(form, 'intent').value = '';
  field(form, 'consent').checked = false;
});
for (const decision of ['approve', 'reject']) {
  $(decision).addEventListener('click', () => perform(async () => {
    const proposal = pending;
    if (!proposal) return;
    await api(`proposals/${proposal.id}/decision`, {decision});
    displayApproval(null);
    await refresh();
    setFeedback(decision === 'approve' ? 'Proposal approved.' : 'Proposal rejected.');
  }));
}
setInterval(() => {
  if (token && snapshot && !busy && !polling && !document.hidden) {
    const usedToken = token;
    polling = true;
    refresh({poll: true}).catch(error => {
      if (token !== usedToken || busy) return;
      if (error.status === 401) lock(false);
      setFeedback(error.message);
    }).finally(() => { polling = false; });
  }
}, 15_000);
