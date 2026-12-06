# Inspected AURA gateway

Designated URL: https://ucjpflsbmuokfatifdvu.supabase.co/functions/v1/aura-intelligence
Observed 6 December 2026: active, version 5, verify_jwt true. Existing source inspected through Supabase connection.

POST with bearer user access token, publishable apikey and JSON:
```json
{"message":"User text up to 4000 characters","history":[{"role":"user","content":"Previous request"},{"role":"assistant","content":"Previous reply"}]}
```
History: zero, two or four alternating turns, each at most 800 characters. The app truncates history turns to these bounds and keeps conversation only in screen memory.

Success: `{success:true,source:"openrouter",model:"actual-model",reply:"text"}`.
The client validates shape, non-empty content, source and model. Malformed, unauthorized, quota, timeout and provider failures never become fabricated replies.

Server also accepts mode `plan_v1` for next/briefing/goal/unsupported interpretation with validated steps. This preview does not execute those model plans. Every actual commitment is a manual review through deterministic feasibility checks. Chat cannot mutate records.

Server source validates the user with Auth, rejects anonymous users, enforces message size, invokes a service-side quota RPC and allows configured free models only. Presence and usability of configured secrets are not proven by source inspection.

Client cancellation and 45-second timeout preserve the input. Gateway source timeout is 27 seconds upstream plus auth/quota overhead. Consent is explicit for processing by Supabase/OpenRouter; optional upcoming schedule context is separate. Journal/memory/media context and durable AI memory are not enabled.

Actual authenticated live synthetic inference remains pending an approved test session; mocked transport tests only validate the adapter and failure behaviour, not OpenRouter availability. Never send secrets or private production writing as test data.
