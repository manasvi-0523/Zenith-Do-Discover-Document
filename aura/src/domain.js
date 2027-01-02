export const minute = 60_000;
const day = 24 * 60 * minute;
export const energyLevels = ['low', 'medium', 'high'];

export class InputError extends Error {
  constructor(message, status = 400, code = 'invalid_input') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function object(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !fields.includes(key))) {
    throw new InputError('Unexpected payload fields.');
  }
  return value;
}

export function string(value, label, max, required = true) {
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
    throw new InputError(`${label} must be ${required ? '1' : '0'}–${max} characters.`);
  }
  return value.trim();
}

export function integer(value, label, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new InputError(`${label} must be an integer between ${min} and ${max}.`);
  }
  return value;
}

export function choice(value, label, choices) {
  if (!choices.includes(value)) throw new InputError(`Invalid ${label}.`);
  return value;
}

export function instant(value, label) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString() !== value) {
    throw new InputError(`${label} must be a canonical UTC timestamp.`);
  }
  return Date.parse(value);
}

export function overlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function evaluate(state, now) {
  const current = state.commitments.find(item => overlap(item.start, item.end, now, now + 1));
  const next = state.commitments.find(item => item.start > now);
  const cap = state.memory.find(item => item.kind === 'max_focus_minutes')?.value ?? Infinity;
  const preferShort = state.memory.some(item => item.kind === 'prefer_short_tasks' && item.value);
  const preferredGoal = state.memory.find(item => item.kind === 'preferred_goal')?.value;
  const focusGoal = state.context?.focusGoalId;
  const remaining = Math.floor(((state.context?.until ?? now) - now) / minute);
  const beforeNext = next ? Math.floor((next.start - now) / minute) : Infinity;
  const availableMinutes = current || state.active ? 0 : Math.max(0, Math.min(remaining, beforeNext, cap));
  const taskById = new Map(state.tasks.map(task => [task.id, task]));
  const goalById = new Map(state.goals.map(goal => [goal.id, goal]));
  const open = state.tasks.filter(task => !task.done);
  const excluded = {blocked: 0, postponed: 0, dependencies: 0, time: 0, energy: 0};
  const eligible = open.filter(task => {
    const reason = task.obstacle ? 'blocked' : (task.deferUntil ?? 0) > now ? 'postponed' :
      !task.dependencies.every(id => taskById.get(id)?.done) ? 'dependencies' :
      task.minutes > availableMinutes ? 'time' : task.energy > (state.context?.energy ?? -1) ? 'energy' : null;
    if (reason) excluded[reason]++;
    return reason === null;
  });
  const components = task => ({
    deadline: task.deadline === null ? 0 : task.deadline <= now ? 9 : task.deadline <= now + day ? 6 : task.deadline <= now + 3 * day ? 3 : 0,
    taskPriority: task.priority * 3,
    goalPriority: goalById.get(task.goalId).priority * 2,
    checkpoint: task.checkpoint ? 2 : 0,
    shortTask: preferShort && task.minutes <= 15 ? 2 : 0,
    focusGoal: focusGoal === task.goalId ? 6 : 0,
    preferredGoal: preferredGoal === task.goalId ? 3 : 0
  });
  const score = task => Object.values(components(task)).reduce((sum, n) => sum + n, 0);
  eligible.sort((a, b) => score(b) - score(a) || (a.deadline ?? Infinity) - (b.deadline ?? Infinity) || a.id.localeCompare(b.id));
  const task = eligible[0];
  const suggestion = task ? {
    taskId: task.id,
    title: task.checkpoint || task.nextStep,
    taskTitle: task.title,
    minutes: task.minutes,
    score: score(task), scoreComponents: components(task),
    reasons: [
      task.checkpoint ? 'Resumes your saved checkpoint.' : 'Uses your recorded next step.',
      task.deadline !== null && task.deadline <= now + day ? 'The task is due within 24 hours or overdue.' : 'Ranked using your task and goal priorities.',
      `Fits your ${availableMinutes}-minute window and current energy.`,
      ...(focusGoal === task.goalId ? ['Matches the goal you selected for this availability window.'] : []),
      ...(preferredGoal === task.goalId ? ['Matches your approved long-term goal preference.'] : []),
      ...(preferShort && task.minutes <= 15 ? ['Matches your approved preference for short tasks.'] : [])
    ]
  } : null;
  let emptyReason = null;
  if (!suggestion) {
    if (state.active) emptyReason = 'Finish or pause your active session first.';
    else if (current) emptyReason = 'A confirmed commitment is in progress.';
    else if (remaining <= 0) emptyReason = 'Set your available time and energy.';
    else if (availableMinutes === 0) emptyReason = 'There is no full minute before your next commitment.';
    else emptyReason = 'No ready task fits your time and energy.';
  }
  return {
    availableMinutes, currentCommitment: current ?? null, nextCommitment: next ?? null,
    urgent: open.filter(task => task.deadline !== null && task.deadline <= now + day)
      .sort((a, b) => a.deadline - b.deadline || a.id.localeCompare(b.id)).slice(0, 3)
      .map(({id, title, deadline, obstacle}) => ({id, title, deadline, obstacle})),
    suggestion, emptyReason, eligibility: {open: open.length, eligible: eligible.length, excluded}
  };
}
