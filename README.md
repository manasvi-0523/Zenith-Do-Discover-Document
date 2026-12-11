# Zenith × AURA

Android-first life companion: Discover → Commit → Do → Document → Reflect.

Continue branch `feat/zenith-foundation` and PR #5. This is an evolving development preview, not a verified production release.

## Run
Node 22.13+ (Node 22 CI).
```sh
npm ci
# Copy .env.example to .env and set the designated Supabase publishable key.
npm start
```
The exact CI-generated lockfile is committed; installation uses reproducible npm ci.

The client accepts only https://ucjpflsbmuokfatifdvu.supabase.co with a publishable key. No OpenRouter secret belongs in the app.
Authentication is required before private routes and account-specific databases mount.
For email verification/recovery, allow `zenith://sign-in` in Supabase Auth redirect URLs and open links on the initiating device. Native redirect delivery and real authentication still need device verification; Expo Go cannot prove a standalone custom-scheme flow.

## Verify
```sh
npm test
npm run typecheck
npx expo install --check
npm run export:android
npm audit
```
Tests run in one process, including SQLite integration tests, to work in restricted Windows environments. Test fixtures are synthetic and separate from production.

## Implemented source
- Home reads real local tasks, commitments, availability and weekly intentions. At most one deterministic SideQuest suggestion; dismissals persist.
- Day schedule, local date/DST validation, overnight events, travel buffers, protected rest, conflict review, stale revision rejection and idempotent approval.
- Curated finite Discover decks with search, hard filters, interest ranking, Surprise Me, saved / bucket-list view and detail.
- Explicit planning / completion. A task can have many work sessions; session completion does not complete its task.
- Universal Create sheet, text templates, backdating, draft recovery, edit, favourites, collection references, memory detail, delete and explicit share.
- Journey scrapbook, commitments, task progress, collections and summaries derived from confirmed records.
- Journal optional self-reports and writing, separate secure device storage, missing-data-aware summaries and individual editing/deletion.
- Live AURA client using the inspected v5 gateway contract, bounded conversation history, cancellation, validated replies, processing consent and separate schedule-context permission.
- Short onboarding, profile, appearance, schedule preferences, private global search, privacy, data export/clear and help.
- Original semantic Paper & Ink and Night Studio design tokens. Violet reserved for AURA; category edges and soft schedule tints.

## Privacy
Ordinary local records use per-account SQLite; existing notes are migrated additively. SQLite encryption is not claimed. Journal is held separately through chunked SecureStore, excluded from ordinary SQLite, Journey, search, exports, notifications and AI context. Journal capacity is 100 entries in this preview. Authentication and Journal use device secure storage; physical-device security behaviour remains unverified.

Cloud backup and sync are off. AURA sends only typed chat and, if independently allowed, up to four upcoming schedule titles/times. No automatic writing, bookings, rescheduling, completions or personal interpretations. AI output is visibly a draft. No production schema/function changes were made.

## Not yet release-ready
Native media capture, push/local reminders, recurrence, week/month calendar, external event ingestion, advanced goals/milestones, cloud sync, approved durable AI memory, AI action proposals and account deletion are unavailable. Journal and text capture do not imply complete native validation.

A signed Android preview APK is available from build 5b815202-7c6e-425c-9b0b-69d133e8ed35 (version 0.2.0, 101.5 MB). The existing Expo UUID and root GitHub linkage were verified and linked. The preview package is com.manasvi0523.zenith; the owner completed managed signing and preview environment setup. The automatic retry succeeded using the existing free allowance. No paid services are authorized.

Six dependency audit findings remain a release gate; see [security review](docs/SECURITY.md).\n\nSee [execution evidence](docs/EXECUTION.md), [local migrations](docs/DATA.md), [gateway contract](docs/AURA.md) and [verification status](docs/VERIFICATION.md).

[Android preview build and installation page](https://expo.dev/accounts/manasvi0523/projects/zenith/builds/5b815202-7c6e-425c-9b0b-69d133e8ed35). Artifact generation is verified; device startup/auth/AURA tests are still pending. See [native build repair and evidence](docs/ANDROID_BUILD_FIX.md).

### Product reconstruction

The reference-driven screens, account-local schema update, QA evidence and unresolved release checks are documented in [Product reconstruction verification](docs/testing/PRODUCT_RECONSTRUCTION.md). The bundled illustrations have separate [provenance notes](assets/editorial/PROVENANCE.md).
