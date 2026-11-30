# Zenith × AURA Android preview

30 November 2026

The integration branch continues the existing Expo app. [Application PR #2](https://github.com/manasvi-0523/Zenith-Aura-drop/pull/2) contains the Android changes at [commit 24f57aa](https://github.com/manasvi-0523/Zenith-Aura-drop/commit/24f57aa28f181250e30d3ee037d666901141cd7b).

## Implemented

- Today shows overdue work, the next scheduled commitment, and one optional flexible task that fits the available window before a meeting. A focus duration explicitly selected in Journal adjusts the window.
- Discover offers six self-guided activities. Confirm one in Timeline, mark it complete, and add a private Journal reflection. Checkpoints save where to resume a pending task. The Goal task tab drafts a first action offline.
- Floating AURA supports the on-device parser and optional authenticated online planning. Online requests transmit explicitly submitted text. AURA ranks saved records on the device and requires review before saving a goal step.
- Timestamped Timeline items can opt in to local reminders. Actual timing depends on Android notification and alarm scheduling behavior.
- Supabase Edge Function `aura-intelligence` v4 retains JWT verification, validates structured responses, and reserves request capacity in Postgres before sending requests to a free model. Limits are 3/minute and 10/24 hours per account, and 15/minute and 45/24 hours across the project.

## Verification

- TypeScript, 30 automated tests, and Android Metro export passed. [GitHub Actions run 18](https://github.com/manasvi-0523/Zenith-Aura-drop/actions/runs/46383672734) passed on the application PR head.
- PostgreSQL rollback-only checks covered role isolation, a per-account minute cap, and the global daily cap. A request to the deployed gateway without a token returned HTTP 401.
- A confirmed synthetic account authenticated with Supabase. The deployed gateway returned the exact `AURA_CONNECTION_OK` marker via `liquid/lfm-3-1.7b:free`.
- Structured goal decomposition returned two validated steps on `nvidia/nemotron-3.5-super-vl:free`. The same model parsed a natural-language time window into 30 minutes. The on-device ranking engine selected the 25-minute pending task and excluded a longer task and a completed task.
- The free router previously selected Liquid LFM 3 for structured planning. Gateway logs recorded a length stop with no completion. The deployed gateway now uses the verified Nvidia free model for structured planning when the configured default is `openrouter/free`. General chat continues to use the free router.
- The [updated internal Android APK](https://expo.dev/artifacts/eas/PhNO_Ne-3cfA7jBjD_jaJmWKx03YSwgyjgY1ow2wIas.apk) built from commit `24f57aa` and passed archive integrity validation. The downloaded file was 104,855,341 bytes. SHA-256 `310539a88504be4268a236ac65158d2034b9c8559e7acace98454b80f65b3e4a`.

## Acceptance still required

Install the internal APK and exercise Discover → Timeline → Journal, restart persistence, airplane-mode fallback, Android reminder delivery, and signed-in online planning on a physical device. Candidate quality and availability beyond these smoke scenarios remain unmeasured.
