# Home and Schedule visual revision

Authoritative references: the owner-supplied EXOPLAN JPEG and zenith_home_design_studio.html, read 7 December 2026. The Studio defaults are mapped verbatim to semantic theme roles, including time-rail colours, radius 22 and event tints 17/18. A separate zenith-theme-tokens.json export was inspected on 8 December; its conflicting AURA/urgency colours and per-theme radius are awaiting the owner's decision. Settings accepts the exact two-theme JSON export.

## Implemented
- Home: menu/avatar/search/bell row; editorial greeting/date/quote on background; compact real priority/deadline; photo-led AURA SideQuest with time window, deterministic recommendation reason, conditional cost estimate, working plan review, alternatives and persistent Not today; compact commitments preview; editable weekly intention and actual experience completion; overlay calendar FAB.
- Navigation: Home, Discover, central Create, Journey, Journal. Theme-independent dimensions and safe-area handling.
- Schedule: Monday-anchored week strip, date/week options, descriptive availability sentence, organic native time rail, half-hour labels, actual elapsed-time positions and heights, overlap lanes, clipped striped buffers and rest, inline plan/task states, completed checkmarks, user-set travel/buffer information and sage current-time marker. Event presses retain existing detail/actions. No numerical day score.
- Light/dark/system modes persist. Validated custom JSON persists only after colour/range/contrast/shared-radius checks. Reset and JSON sharing are available. Common app Cards use the selected shared radius.
- Bell opens a local inbox derived from real deadlines and upcoming commitments. Push and scheduled phone reminders remain explicitly unavailable.
- No schema, signing, authentication, inference gateway or production data changes. Existing approvals and deterministic feasibility protections remain.

## Verification status
Previous source CI was green (run 47683592167). This revision adds timeline and theme validation tests to the existing suite; the PR/CI report records their actual result.

Native visual fidelity is NOT verified yet. Local exec could not start because the managed Windows sandbox backend was unavailable; Node execution also failed before running because CODEX_CLI_PATH was unavailable. The running-app inventory contained no Android emulator. Expo cloud simulators are billed and are outside the authorized free-only budget. No native screenshots or pixel-comparison results are claimed.

## Native comparison acceptance
Capture Home top/hero/lower sections and Schedule at the same scroll positions in both themes on Android. Use actual recorded plans, or clearly identified synthetic QA fixtures in a separate test account. Compare at the same viewport/font scale against the Studio and EXOPLAN image:
1. Header order, 48px targets, serif 29px greeting, page margins 20px, hero photo 113px.
2. Schedule margins 12px, left rail 46px, rounded blocks, dense text, organic rail, stripes, checkmarks, current time on its actual timestamp.
3. Same geometry after light/dark/system and valid custom-token changes; test invalid JSON, contrast failure and persistence restart.
4. Exercise Plan it through approval, alternatives, dismissal, date navigation, add/edit/session states, bell inbox, calendar and all five tabs.
5. Offline photograph failure/retry, empty account, unavailable hours, long titles, short/overnight/overlapping events and large system text.

## Remaining limitations
No automatic commute routing or verified travel estimates; travel/buffer values are explicitly user-set. Photographs require network and have a failure/retry state. The curated estimates assume materials already owned, with any real travel/purchase cost requiring user review. Very short events retain their true duration geometry and expose full details through accessibility labels and plan detail. Native touch/large-text behavior must be checked before approval.

## Verified source and current build — 7 December 2026

Source 5a61b68cf71b5c99b69b052628a6c0ec4fff4e48. GitHub CI 47881105292 completed successfully:
- 35 tests passed; 0 failed.
- npm ci and strict TypeScript passed.
- Expo dependency compatibility and all 21 Expo Doctor checks passed.
- Android autolinking: 15 modules and 11 native publication versions validated.
- Android JavaScript export succeeded.
- Six pre-existing audit findings remain: 3 moderate, 3 high. No forced dependency changes.

CI: https://github.com/manasvi-0523/Zenith-Do-Discover-Document/actions/runs/47881105292

Final preview build 793ccfd8-af29-42c5-9be0-6f86ce6ff8f6 was triggered using the existing project, preview profile and managed signing. Build status verified 8 December 2026: FINISHED. Gradle BUILD SUCCESSFUL in 11m 58s; signed internal release APK uploaded (101.5 MB), version 0.2.0 (1). The completion timestamp was 2026-12-07T18:47:48.184Z. Device installation and visual verification remain pending.
https://expo.dev/accounts/manasvi0523/projects/zenith/builds/793ccfd8-af29-42c5-9be0-6f86ce6ff8f6

Earlier queued attempts were cancelled before native compilation to incorporate feasibility and visual/accessibility corrections; they are not the current preview.

Accessibility detail: the Studio violet stays unchanged as the accent. Its small label text on Paper did not meet 4.5:1, so the semantic auraText token minimally blends toward the theme's ink until it does. Validation covers base text, tinted surfaces, AURA buttons/labels, visible time rails and shared card geometry. Compact text actions retain the reference proportions; header/primary actions retain 48px controls. Very short timeline blocks retain true duration, with full accessible names and detail navigation; device touch testing remains required.

The reconnect attempt failed and the environment is now explicitly unavailable. Local source materialization, Android screenshots, runtime workflows, screen-reader checks and measured frame performance could not be performed in this revision. GitHub contains the current implementation; the previously disconnected local checkout may still be older. Reconnect the exact existing repository before syncing, preserve local edits, and compare native Home/Schedule screenshots in both themes before approving this draft.


## Installable visual preview
APK: https://expo.dev/artifacts/eas/PNPiJdIrByF7gfYEAKIVbNurmq3MaSJ3nPOk-1UsU8o.apk
Source and CI remain the exact verified commit above. Artifact expiry: 21 December 2026.

On 8 December, command execution still failed before starting (managed Windows sandbox backend), Node execution still required an unavailable CODEX_CLI_PATH, and the running-app inventory showed no Android emulator or phone mirror. No native screenshots, device workflow results or runtime performance measurements are claimed.

The newly inspected JSON export sets Night Studio background #000000, surface #242A38, container #21242C, AURA #21B0BA, urgency #D4FF00, radius 27 and tint 17; Paper remains radius 22. These differ from the written violet/amber/shared-geometry requirements. No theme override has been applied while the explicit design decision is pending.
