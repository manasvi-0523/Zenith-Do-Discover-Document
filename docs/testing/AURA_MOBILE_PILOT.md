# AURA mobile pilot — protocol

Frozen engine: PR #14, scorer focus weight 6. The mobile path directly imports the same pure evaluator; no new LLM or network request. Mobile tasks lack goal/effort metadata. Use neutral goal priority 3 and explicit local estimates (duration/energy); exclude unestimated tasks. Existing protected schedule intervals and buffers are respected. Accept is an intention, not task completion or an automatic schedule edit.

## Participants
Recruit five consenting adult students. Ask each to use their own account/device for seven days, set effort on real tasks they are comfortable using, and request one suggestion during free time. Accept or skip honestly; optionally select a skip category. No required minimum that pressures them to accept. Participation is voluntary, with no academic consequences; stop/delete any time. Do not collect names, credentials, task text, screenshots of private records or raw device databases.

## What is recorded
Before enrollment the app discloses local recording: decision, day 1–7, entered free minutes and energy, actual available minutes, task effort minutes and energy, eligible count, numeric score components, engine version, optional skip category. No automatic upload. At end, participants may explicitly share their redacted JSON feedback through the device share sheet, or decline and delete. Assign anonymous labels P1–P5 outside the app; never ask for account IDs. Restrict access to the pilot coordinator, retain only as long as needed for analysis (suggested 30 days), then delete. The app cannot recall previously shared copies.

## Analysis (after actual pilot)
Report participants enrolled/completed, events and acceptance per participant/day, skip categories, counts by available time and energy, and score-component patterns. Distinguish repeated decisions from unique participants. With five people and no randomized comparison, findings are exploratory. The mobile adapter has neutral goal priority and no goal-focus/preferred-goal signals: this pilot cannot identify those weights. Do not infer counterfactual winners from winner-only telemetry. Propose one weight adjustment only where observed feedback supports it, predict effects on synthetic fixtures, replay with held-out scenarios, then test a new version. Never tune before receiving feedback.

## Release status
Requires green latest CI, native end-to-end interaction and participant consent. No pilot users recruited or results claimed by automated CI.
