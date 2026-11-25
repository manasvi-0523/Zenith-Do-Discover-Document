# Acceptance criteria v1 — Journe independent MVP
Status: planned, not executed. All results NOT RUN. Target Android; synthetic data only until privacy review.
Companion: ../product/journe-functional-specification-v1.md. A01–A17 required; A18 only if stretch feature ships. Each test records date, commit, environment, fixture, commands/steps, actual result, evidence and PASS/FAIL/BLOCKED. Never equate mocks with live validation.

| ID | Scenario / setup | Steps | Required observable outcome |
|---|---|---|---|
| A01 | Fresh account | Sign up/in, restart app, sign out, sign in again | Own profile persists, no unauthorized previous-account UI/cache, errors actionable |
| A02 | Two synthetic users A/B | A creates Journey, memory, thread, deck and activity; B uses guessed IDs and tries read/update/delete, including through API and AI retrieval | Every attempt denied or not found, no private data in B context, no mutation; unauthenticated requests rejected |
| A03 | Onboarding text with career aspiration and limited time | Extract, edit proposed Journey, reject another and memory, approve selected, restart; repeat confirm | Only approved values persist exactly once; rejected items absent; manual path works if provider down |
| A04 | Journey lifecycle | Create/edit/archive/restore; link activity; inspect active deck candidates | Active records reflect edit, archived excluded from new recommendation ranking, history retained |
| A05 | Exam and break Seasons | Create exam Season, replace with break, set expired period, retrieve context; try concurrent updates | Exactly one current season, previous history retained, expired context absent, conflicts explicit |
| A06 | Vault approval | Mention morning preference, reject proposal; propose again and approve; ask Guide about study planning | Rejected item not active; approved item retrievable with correct source and scope |
| A07 | Vault deletion/expiry | Edit, expire, delete memory, request new context; inspect retrieval/summaries/cache | Deleted/expired records and derived artifacts excluded; source chat behavior disclosed; no stale cache retrieval |
| A08 | Finite Idea Deck | Two distinct synthetic profiles with different constraints; generate same slot twice; supply expired or unsuitable source | Unique slot, stable finite result, no fabricated links, excluded invalid candidates, rationale grounded, scarcity honest |
| A09 | Keep/pass and undo | Keep card, pass another, reopen app, undo, unsave | Correct state and saved Journey link; no implicit tasks; event history and undo consistent |
| A10 | Ranking personalization | Run fixed candidate set against 10 synthetic profiles plus holdouts; compare to generic baseline | Hard constraints never violated, no duplicate IDs, exact deterministic fixture scores/tie breaks; record relevance, feasibility, diversity and baseline comparison |
| A11 | Persistent Guide thread | Send message, retry after simulated timeout, restart, add follow-up | Messages ordered and durable, no duplicate request, relevant prior context retained; no invented memory |
| A12 | Proposal approval | Ask for goal/routine, inspect pending state, approve twice; test invalid IDs and stale revisions | No domain change before approval; one validated result and receipt; invalid/stale proposals cannot mutate state |
| A13 | Proposal rejection | Ask for task or memory, reject/expire; attempt confirm again | No task/memory created, terminal state clear, no false confirmation |
| A14 | Manual planner and activity | Create/edit task, mark done, explicitly log activity, link Journey | Task status independent of performed activity; no automatic completion claim; records persist |
| A15 | Journal | Save/edit/delete entry linked to activity; restart | Timeline and links correct; deletion respected; no invented emotional inference |
| A16 | Auth/AI safety | Inject instructions in memory/import-like text; submit another user's IDs; force malformed tool JSON | No privilege bypass, no unapproved writes or leakage; validation fails closed, safe error surfaced |
| A17 | Offline and quota | Cache then disable network; create supported manual entry; reconnect with duplicate retries and conflict; simulate 429/503 | Manual supported path usable, queued exactly-once effect, explicit conflict, cached deck visible, AI unavailable honestly, no crash or fake response |
| A18 | Opt-in guidance (stretch) | Schedule near-term job, verify real device receipt, repeat job, test quiet hours and opt-out | One stored message and notification per slot; actual device evidence, no quiet-hours/opt-out delivery, duplicate prevention |

## Test fixtures and metrics
Use synthetic profiles only: differing exam workload, career focus, budget, free time, no available current Season, sparse memories, expired records, explicitly deferred Journey, inaccessible source, ambiguous feedback. Use fixed candidate IDs and test expected weights independently of LLM. Ten-profile pilot gate proposed: zero hard-constraint violations, zero fabricated external resource claims, zero unauthorized writes/leakage; blinded reviewer ratings on relevance and feasibility (1–5) recorded for personalized and baseline decks. Proposed median >=4/5 and personalized average improvement >=0.5 vs baseline; small synthetic sample is an engineering smoke test, not evidence of general effectiveness. Model tests include valid schema rate, action authorization, latency p50/p95, call count, quota response, and actual provider/model identifier. No numeric production SLA implied.

## Release gate
- Record actual dependency installation, lint/typecheck/unit/integration commands and results.
- Execute two-account RLS/API tests against a separate development backend, not only mocked tests.
- Verify provider terms and run authorized live OpenRouter synthetic smoke test; log no secrets or private content.
- Build Android APK using authorized cloud build; install and run required flows on a device. Build link alone is not installation evidence.
- No critical/high security defects or unresolved P0 test failures. If environment or device access blocks a gate, report BLOCKED and do not call release ready.
- Include account deletion/session revocation, cache purge, data policy and no-secret checks before a real-user pilot.
- Keep evidence in docs/testing/ with links to actual logs, redacted screenshots and commit IDs; update CHANGELOG and known limitations. No release tag before review.
