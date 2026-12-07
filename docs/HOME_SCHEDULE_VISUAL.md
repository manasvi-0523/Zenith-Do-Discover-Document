# Home and Schedule visual revision

Authoritative references: the owner-supplied EXOPLAN JPEG and zenith_home_design_studio.html, read 7 December 2026. The Studio defaults are mapped verbatim to semantic theme roles, including time-rail colours, radius 22 and event tints 17/18. No separate exported customization file was supplied. Settings accepts the exact two-theme JSON export.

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
