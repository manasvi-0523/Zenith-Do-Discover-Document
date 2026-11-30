# Zenith × AURA Android preview

30 November 2026

The integration branch continues the existing Expo app. [Application PR #2](https://github.com/manasvi-0523/Zenith-Aura-drop/pull/2) contains the Android changes at [commit 24f57aa](https://github.com/manasvi-0523/Zenith-Aura-drop/commit/24f57aa28f181250e30d3ee037d666901141cd7b).

## Implemented

- Today shows overdue work, the next scheduled commitment, and one optional flexible task that fits the available window before a meeting. A focus duration explicitly selected in Journal adjusts the window.
- Discover offers six self-guided activities. Confirm one in Timeline, mark it complete, and add a private Journal reflection. Checkpoints save where to resume a pending task. The Goal task tab drafts a first action offline.
- Floating AURA supports the on-device parser and optional authenticated online planning. Online requests transmit explicitly submitted text. AURA ranks saved records on the device and requires review before saving a goal step.
- Timestamped Timeline items can opt in to local reminders. Actual timing depends on Android notification and alarm scheduling behavior.
- Supabase Edge Function `aura-intelligence` v2 retains JWT verification, validates structured responses, and reserves request capacity in Postgres before sending requests to a free model. Limits are 3/minute and 10/24 hours per account, and 15/minute and 45/24 hours across the project.

## Verification

- TypeScript, 30 automated tests, and Android Metro export passed. [GitHub Actions run 18](https://github.com/manasvi-0523/Zenith-Aura-drop/actions/runs/46383672734) passed on the application PR head.
- PostgreSQL rollback-only checks covered role isolation, a per-account minute cap, and the global daily cap. A request to the deployed gateway without a token returned HTTP 401.
- The OpenRouter catalog listed four `:free`, zero-price chat candidates that advertise structured outputs, including Baidu ERNIE 5.5 Flash Preview and Liquid LFM 3 1.7B. The configured `openrouter/free` route remains the preview default. Candidate latency and response quality require successful authenticated calls.
- [Baseline APK](https://expo.dev/artifacts/eas/l6e5iGecJVToHTmgCo40wNIqOT6_6-3OK8i2uAgCJ48.apk) built from the preceding commit and passed an archive integrity check. Follow the [updated preview build](https://expo.dev/accounts/manasvi0523/projects/zenith-aura/builds/2bca5bd7-34dc-43fd-8030-26d1e0fa6416) for the APK associated with this change.

## Acceptance still required

Provision a confirmed synthetic account with Supabase Auth Admin and run the [cloud smoke script](https://github.com/manasvi-0523/Zenith-Aura-drop/blob/24f57aa28f181250e30d3ee037d666901141cd7b/apps/mobile/scripts/aura-live-smoke.mjs) using protected environment variables. Then exercise Discover → Timeline → Journal, restart persistence, airplane-mode fallback, Android reminder delivery, and the online goal flow on a physical device. The earlier signup probe failed with `email_address_invalid`. It did not reach OpenRouter.
