# WP01 — Baseline audit (10 December 2026)

Authority: [complete owner directive](../product/product-specification.md). Read all 1,663 lines. Repository snapshot: 4f111534c733236d69522185c15730506cfc4ef4, tree d1c0a7e5194f0f53e604227e79076f8e00c5f714. All 72 text/config/test/documentation files were retrieved; every route and data/auth module was inspected. No AGENTS.md or CHANGELOG existed in this tree. Local uncommitted files are BLOCKED from inspection because the Windows command backend fails before process start; remote changes will not overwrite that uninspected checkout.

## Verified infrastructure
- Existing Expo project b6e44fef-4d85-448c-8862-57c54ca4f002, @manasvi0523/zenith, package com.manasvi0523.zenith, internal preview APK. Build 793ccfd8-af29-42c5-9be0-6f86ce6ff8f6 FINISHED; installed according to the owner's ADB Success output. Startup, auth and screenshots are not implied by install success.
- Supabase ucjpflsbmuokfatifdvu: ACTIVE_HEALTHY, Postgres 17.11.0.018. Public application tables: none. Storage buckets and storage policies: none. No production records were read.
- aura-intelligence ACTIVE v5, JWT verification enabled. consume_aura_request is invoker and service_role-only. Live authenticated inference remains unverified.
- Existing auth: PKCE, bounded callback parser, refresh lifecycle, chunked secure storage, unexpired UUID gate and account-keyed SQLite.
- SDK 57 (lock resolves Expo 57.0.34, Router 57.0.32), React 19.2.3, RN 0.86.3, TS 6.0.3. No native media or notification dependencies.
- Baseline CI 47996771341: 35 tests, install, TypeScript and Expo version check PASS. Expo Doctor FAIL: React Native Directory returned an unexpected server response (20/21 checks). Later checks skipped. Earlier source 5a61b68 passed all checks at 47881105292. Preserve checks; bounded retry only for this exact upstream metadata failure.
- Six dependency advisory findings remain in two transitive chains. No forced major overrides or SDK upgrade.

## Screen and interaction inventory
| Surface | Source | Implementation status | Evidence / gap |
|---|---|---|---|
| Auth / recovery | app/sign-in.tsx, src/auth.tsx, src/recovery.tsx | Implemented, runtime unverified | Auth gate/tests exist; actual redirect/session/account switching BLOCKED |
| Home | app/(tabs)/index.tsx | Partial | Real priority, one photo hero, dismissals, preview, intention/FAB; primary gap threshold is 15+buffers rather than 45 min; dynamic contexts missing |
| Schedule | app/schedule.tsx, src/schedule-layout.ts | Partial | Actual-time rail, overlaps, buffer/rest, week strip, editing; recurrence/all-day/dependencies/subtasks missing |
| Discover / detail | app/(tabs)/discover.tsx, app/activity.tsx | Partial | 12 self-guided templates, filters/save/plan; budget/location/external verification and rich detail missing |
| Create / capture | app/create-sheet.tsx, app/capture.tsx | Partial | Text templates/draft/backdate/context; launcher too long; no optional-title/media composer |
| Journey | app/(tabs)/journey.tsx | Partial | Original memory scrapbook, tasks, commitments, insights; no journey entities/chapters/milestones |
| Journal / check-in | app/(tabs)/journal.tsx, app/journal-edit.tsx | Requires architecture refinement | Secure wellness notes, not the approved life archive. Preserve this sensitive store and route; do not migrate it into ordinary archive |
| Memory detail | app/memory.tsx | Partial | Edit/favourite/share/delete/session link; text-only, single collection string |
| Notifications | app/notifications.tsx | Partial | Real derived local inbox only; no scheduled/push delivery |
| Profile / onboarding / settings | corresponding app routes | Partial | Name/interests/hours/consent/themes work in source; avatar upload and full permissions missing |
| Privacy / export / search / help / drawer | corresponding app routes | Partial | Local protections/help; truncated export, no full account deletion; search coverage limited |
| Showcase | none | Missing | No isolated persona/database, clock, seed/reset/media/assets or fixtures |

## Data and continuity
SQLite v2: memories, tasks, sessions, saved_items, preferences, capture_drafts. IDs are stable but memory.session_id has no FK, status transitions accept any listed status, collection is a single string, and the body CHECK prevents media-only captures. Capture draft key is new-kind and can mix independent experience contexts. A task-linked work session defaults to event (bug). Capture returns to Journey, not the newly approved Journal. Memory creation is idempotent by capture_key, buffered collisions are checked transactionally, and completion does not complete the linked task.

Private wellness records use the existing account-keyed SecureStore collection. They remain excluded from AURA, ordinary search/export and ordinary memories. The new archive must reuse the ordinary memories store; moving navigation must not weaken these boundaries.

No cloud sync/media access is implemented. Empty storage metadata is not evidence of secure media ownership or an unauthorized-access test. Offline local persistence is implemented; sync and two-user authorization scenarios remain FAIL/BLOCKED.

## Design / accessibility / performance
Existing tokens/components are reusable but two component idioms coexist, system fonts are unbundled fallbacks, most screens are repeated cards, and Journal is a nonvirtualized ScrollView. Journey is virtualized. Home/Schedule have the previous reference-based composition; no native screenshot comparison was observed. Native performance, screen reader, large text and reduced motion checks remain BLOCKED.

Latest directive supersedes older category restrictions and the pending cyan/lime export: use its shared category identities and warm charcoal dark starting points; AURA remains separately labelled. Instrument Serif/Manrope are recommended, not a reason to block functioning fallback typography.

## Security observations — read-only
Existing warnings: public.rls_auto_enable SECURITY DEFINER executable by anon/authenticated, and leaked-password protection disabled. aura_internal.request_reservations has RLS with no policies (expected fail-closed internal access; do not add public policies). Health advisors returned no current notices. No infrastructure settings, policies, functions, credentials or data were changed.

Remediation references:
- https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable
- https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

## Initial acceptance classification
PASS means an executed check supports the exact claim; source presence alone is not device verification.
- PASS: baseline local-domain/repository tests and TypeScript (CI), existing signed artifact generation, designated backend identity, JWT gateway configuration.
- FAIL: missing media composer/gallery, multi-collection and Journey entities, demo isolation, recurrence, account deletion and full remote sync.
- BLOCKED: native screenshots/workflows/performance, actual auth/AURA, two-user remote media authorization.
Release: development preview. Neither showcase-ready, beta-ready nor public production-ready is claimed.

## Execution decision
Continue from the complete feature baseline on feat/zenith-product-refinement, with a stacked PR into feat/zenith-foundation. Preserve main and the installed preview. Start with the approved Journal archive and safe data model, retaining private wellness pages under a separate entry point. Every implemented slice updates traceability and is compiled/tested in cloud CI while local execution is unavailable.
