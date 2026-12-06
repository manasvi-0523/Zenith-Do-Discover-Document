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
If the lockfile has not yet been committed during restricted authoring, run `npm install` once; CI emits the exact resolved lockfile for review.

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

No signed APK is claimed. The existing app config lacks an EAS UUID and Android package identifier. Verify the designated Expo project, signing and free allowance before any build. No paid services are authorized.

See [execution evidence](docs/EXECUTION.md), [local migrations](docs/DATA.md), [gateway contract](docs/AURA.md) and [verification status](docs/VERIFICATION.md).
