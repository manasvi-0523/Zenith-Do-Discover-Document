# Zenith product reconstruction verification

## Audit

Foundation selected from draft PR #8, commit `a735bc5f79aad333214006bc12d6bce429846be6`. It was 10 commits ahead of the parent `feat/zenith-product-refinement` and had seven changed files. The checkout was verified against GitHub tree `8cb81bbe1508614b300733258bd5fb826d1d08e7`. The baseline passed 57 tests. The prior workflow filtered out this PR's base branch.

Existing Supabase PKCE authentication, account-scoped SQLite and secure preferences, revision-checked session writes, Journey links, memory identifiers, draft keys and the AURA inference contract formed the implementation foundation. The board supplied screen composition, color, image treatment and theme geometry. Its dates and sample counts were excluded from production records.

## Visual comparison

Each implemented screen was rendered in Chromium at 390 × 844 logical pixels in both themes using React Native Web with synthetic fixtures around the repository's actual components. The fixture substituted native integrations such as SQLite, the network state, authentication and media APIs. It uses the real theme provider and renders the component styles through React Native Web. The images in the capture are rendered UI. Native renderer, device font metrics, system bars and permission prompts need an Android capture. The separate screenshot package contains the 18 PNGs.

| Screen | Baseline gap | Implementation and remaining difference |
| --- | --- | --- |
| Home | Oversized priority surface, line-icon decoration, remote image and scattered actions | Reduced to the reference hierarchy with illustrated day state, compact priority, image-led AURA card and compact schedule. The avatar uses an initial. Date, time and SideQuest follow records. |
| Calendar | No titled week header, incomplete all-day and recurrence support | Added the calendar heading, compact week controls, selected-day tint, proportional curve and blocks, confirmed free windows, all-day banner, deadline mark, inline subtasks, and navigation. The first pass opened below the week header. It now opens at the beginning of the day, with Jump to now available. A multiday Week timeline remains pending. |
| Discover | Text controls pushed images down, remote imagery | Photo-led cards with title treatment, short search and scrolling filters. Expanded filters include time, effort, solo, indoors and a seated-option filter. Actual title order depends on filters and catalogue availability. |
| Experience details | Generic gallery card | Full-width photograph, floating controls, compact icon facts, local AURA context, fixed Plan action, explicit Do now review and alternatives. |
| Create | Photo-only composer with disabled recording entry | Media-first canvas, shared draft recovery, reorder, attachment toolbar and anchored save. Audio recording, video import and playback use native Expo modules. Device permission behavior remains unverified. |
| Journey | Administrative cards without atlas imagery | Light and dark landscape banners plus image-led rows. Existing Journey detail retains chapters, milestones, linked memories and participation. The illustrated route between chapter rows is pending. |
| Journal | Captions pushed the archive below the fold | Photo rows now prioritize imagery and keep text entries readable. Gallery, date, search, favourites, collections, editing and explicit writing share remain accessible. Shareable media and link controls remain pending. |
| Growth insights | Counts mixed task records and participation in a generic card | Dedicated tinted metrics with explicit date range, historical evidence, per-domain distribution and preceding-period comparison. Untimestamped legacy completions are excluded. |
| AURA | Generic chat presentation and uncertain offline feedback | Violet consent and feasibility panels. Offline chat reports connection requirements, while local scheduling and saved templates remain available. Live authenticated inference remains unverified. |

## Functional checks

- `npm ci`, `npm run typecheck`, `npm test`, `npx expo install --check`, `npm run native:check`, and `npm run export:android` are the supported release checks.
- Added regression coverage for cross-day buffer protection, atomic weekly approvals across a clock change, dependencies, independent subtasks, media persistence, preference updates, and participation-only metrics. A second run in `America/New_York` exercises civil-time recurrence. Expo Doctor caught one missing direct peer for audio, corrected with the SDK-matched `expo-asset`. AURA labels retain a violet hue with contrast checked on both paper and tinted surfaces. Existing tests cover account storage separation, permissions at the gateway adapter, archive recovery, task independence and theme token contrast.
- Android export checks JavaScript and assets. The installed APK, offline startup after a real sign-in, push permissions, native photo selection/recording/playback, and live account isolation remain unverified.

## Security and performance

- Removed remote catalogue photographs and documented bundled artwork. Private writing and attachments remain in account-scoped SQLite and app storage. Native media imports have file size limits. Recording starts on the explicit user action, stops on leaving the foreground, and has no background recording permission. Journal content is excluded from AURA context. The AURA gateway and hosted database were not deployed or migrated by this change.
- No secrets are added to the app. The existing Android package and preview signing configuration are retained. The unauthenticated gateway probe returned HTTP 401 for the synthetic invalid credential. The missing-header request timed out in the first run. Authenticated inference still requires a test account.
- Updated the fingerprint tooling's vulnerable glob dependency. The SDK 57 Router query-parser advisory remains open in npm audit. Native link handoff now rejects malformed or oversized paths before routing and strips PKCE codes from navigation state. This is defense in depth and does not clear the dependency finding. A compatible upstream router update and native deep-link regression are release requirements.
- Six bundled visual assets total about 308 KiB on disk. The timeline reduces and memoizes native rail segments. Journal layout retains indexed metadata and virtualized rows. The Node benchmark on 1,000 memories and 8,000 photo references measured an approximately 3.2 ms median for gallery arrangement and 11.9 ms for metadata and linked-experience search. Mid-range Android frame times, memory and startup remain unverified.
- EAS showed earlier Android preview builds. The account's billing view requires sign-in, so a free remaining build allowance could not be verified. No new EAS build was requested on an unverified allowance. A billed cloud simulator was excluded.

## Reproduce

Use the existing workspace and Node 22.13 or later. Configure only the project's publishable credentials through `.env.example` or the existing EAS preview environment. Run the commands above. Open the actual app on a mid-range Android device, check both appearances with the same records, and verify the approved Discover → Plan → Complete → Capture → Journey / Growth flow. Use a separate QA account and keep its fixture records out of production accounts. Test denial and recovery for microphone, camera and network access.
