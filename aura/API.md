# AURA API v1

Base URL `http://127.0.0.1:4173/api/v1`. Use `Authorization: Bearer <AURA_TOKEN>` on all calls. JSON writes require `Content-Type: application/json`. The record IDs are opaque UUID strings. The API accepts absolute timestamps as canonical UTC ISO strings with millisecond precision, such as `2026-11-28T10:15:00.000Z`. Absolute time values in responses are Unix epoch milliseconds.

| Method | Path relative to base | Result |
| --- | --- | --- |
| GET | `/state` | 200 with `{revision, asOf, state, today, model}`. |
| POST | `/commands` | 200 with `{revision, result}` after the direct user command. |
| POST | `/proposals` | 201 with `{id, revision, expires, status, type, preview}`. |
| POST | `/proposals/{id}/decision` | 200 with `{id, status, revision, record?}`. Approved receipts include `record: {id}`. |

Clients can tolerate extra response fields. Request objects accept only documented fields. Calls use one workspace per process and database. Authenticate future Zenith users before routing requests to distinct workspaces and keep AURA credentials server-side.

## State

`state` contains `goals`, `tasks`, ordered `commitments`, approved `memory`, `context`, `active`, and `sessions`. `context` is `{until, energy, focusGoalId?}` or null. A selected focus goal applies only within the recorded availability window. Stored energy values are 0, 1, or 2 for low, medium, or high. Requests use the corresponding words. Session fields include `id`, `taskId`, `title`, `start`, and `plannedEnd`. Ended sessions also have `endedAt` and `outcome`.

`today` returns `availableMinutes`, `currentCommitment`, `nextCommitment`, `urgent`, `suggestion`, and `emptyReason`. Commitments and suggestion can be null. A suggestion includes `taskId`, `title`, `taskTitle`, `minutes`, `reasons`, `score`, and `scoreComponents`. `eligibility` reports open and eligible task counts and mutually exclusive first-blocker counts (blocked, postponed, dependencies, time, energy). Scores are transparent heuristic points, not confidence or predictions. `urgent` contains up to three open tasks due within 24 hours or overdue and includes `id`, `title`, `deadline`, and `obstacle`. Read the state again as time passes even if the data revision stays the same. `model` is `disabled` or `configured`. A configured adapter can still fail at request time.

## Commands

Send `{revision, type, payload}`, using the revision from the latest state. Direct commands represent explicit user input, such as submitting a form or marking a task complete.

| `type` | `payload` |
| --- | --- |
| `save_goal` | `{id?, title, priority}`. Omit ID to create. |
| `save_task` | `{id?, goalId, title, nextStep, minutes, energy, priority, deadline?, dependencies?, obstacle?}`. Omit ID to create. Send the full editable task on update. |
| `complete_task` | `{id}`. End any active session on the task first. |
| `postpone_task` | `{id, until, reason}`. Use a future timestamp and a reason. |
| `set_context` | `{minutes, energy, focusGoalId?}`. The optional goal ID must exist; null or omission clears it. Time is relative to the server clock and expires automatically. |
| `add_commitment` | `{title, start, end}`. The end must be in the future and later than the start. |
| `remove_commitment` | `{id}`. |
| `end_session` | `{id, outcome, checkpoint?}`. `pause` requires a nonempty checkpoint. `finish` accepts an optional checkpoint. |
| `edit_memory` | `{id, value}`. The value type follows the existing preference kind. |
| `delete_memory` | `{id}`. |

Priorities are integers 1–5. Task durations and focus caps are 1–180 minutes. Availability is 0–720 minutes. Titles are at most 120 characters. Next steps, obstacles, postponement reasons and checkpoints are at most 240 characters. Tasks may reference up to 12 distinct task dependencies. A task contains the editable fields above and `id`, `checkpoint`, `deferUntil`, `deferReason`, and `done`.

## Proposals

Send `{revision, type, payload}`. Display the returned preview before soliciting an explicit decision.

| Request `type` | `payload` | Preview |
| --- | --- | --- |
| `start_session` | `{}` | The exact suggested action, task and duration. |
| `remember` | `{kind, value}` | `max_focus_minutes` with an integer or `prefer_short_tasks` with a boolean or `preferred_goal` with an existing goal ID. |
| `draft_task` | `{goalId, intent, syntheticConsent: true}` | Returns type `create_task` with the complete proposed task fields. The synthetic intention is limited to 600 characters. |

Send `{decision: "approve"}` or `{decision: "reject"}` to the decision endpoint. Approval checks the captured revision, the five-minute expiry, and current action feasibility where applicable. Repeating the same completed decision returns its original receipt. Once created, a proposal is immutable. Submit a fresh one for a different action. Expired pending proposals may be removed when another proposal is created.

Errors return `{error: {code, message}}`. Codes include `invalid_input` (400), `unauthorized` (401), `not_found` (404), `conflict` (409), `payload_too_large` (413), `unsupported_media_type` (415), `too_many_proposals` (429), `internal_error` (500), and `model_unavailable` (503). On revision conflicts, reload state and re-evaluate the user’s intent before resubmitting. Handle timeouts on direct commands by reading the latest state before taking further action.

## Contextual ranking

An explicitly selected temporary focus goal adds six points; an approved preferred goal adds three points. Neither bypasses eligibility or starts an action. Scores retain the original priority, deadline, checkpoint and short-task components. Preferences are editable and deletable, remain local to the workspace, and are not transmitted to the model. Existing stored data remains compatible; no schema change.
