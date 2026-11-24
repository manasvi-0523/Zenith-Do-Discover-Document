# Weekend MVP proposal — target 2026-11-29 (IST)

Status: proposed; no implementation, test result or deployment is implied. Supersedes the earlier 14-day target only if the owner accepts the reduced scope.

## Delivery scope
P0: auth, text onboarding, editable personal Journeys, finite idea decks, save/pass feedback, contextual AI Guide, persistent threads, approval-based action creation, basic planner, experience/reflection records, data isolation, graceful AI outage fallback, cloud preview or Android APK (owner selects primary delivery). P1 only after P0 passes: reminders, scheduled guidance, basic shared Moments. Deferred: creator publishing/marketplace, payments, external content import, native calendar integrations, voice onboarding, comprehensive reference parity.

## Schedule
Nov 25: environment, scope, evidence and data/auth foundation; live AI smoke tests.
Nov 26: journeys, onboarding, discovery and feedback.
Nov 27: Guide, context retrieval, action approval, planner and reflection.
Nov 28: integration, authorization, quota failure tests and first cloud build/preview.
Nov 29: bug fixes, release acceptance, release notes, evidence and deliverable. No new P0 features after Nov 28.

## Model evaluation
Candidates as of Nov 24: inclusionai/ling-3.2-flash:free (provisional first candidate), baidu/ernie-5.5-flash-preview:free, google/gemma-4-31b-it:free, nvidia/nemotron-3-ultra-550b-a55b:free and nvidia/nemotron-3.5-lightning:free (NVIDIA free endpoints: synthetic data only unless terms establish otherwise). Verify live model IDs, capabilities, provider data policy and availability. No paid fallback without approval. Use server-side secrets and schema validation; never allow model output to directly mutate records. Benchmark with synthetic data: onboarding extraction, deck schema and relevance, grounded context recall, action proposal, rejection handling and latency. Reject any unauthorized state change or fabricated real-world event. Use a small shared test set and retain actual results; no model winner is claimed yet.
Free variants generally share an account quota of 50 requests/day, 20/min; qualifying $10 credit purchase raises daily limit to 1,000. Provider limits may still apply. Model switching does not reset quota. On quota exhaustion, preserve CRUD, saved deck and manual planning; explicitly disclose unavailable AI, do not fake responses.
Sources:
- https://openrouter.ai/collections/free-models/
- https://openrouter.ai/inclusionai/ling-3.2-flash:free
- https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free
- https://openrouter.ai/privacy/
- https://openrouter.ai/pricing

## Owner dependencies
Codex Cloud repo connection; development Supabase project, secure runtime OpenRouter key; Expo/EAS if Android, hosting if web; platform decision; budget/consent for any spending; legitimate reference-product evidence if available; final device/browser acceptance testing. No secrets in Git.
