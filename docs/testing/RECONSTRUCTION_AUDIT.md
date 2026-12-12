# Product reconstruction audit — 11 December 2026

Source: existing PR #8, head a735bc5f79aad333214006bc12d6bce429846be6, against refinement parent 42a571a. Existing local foundation edits are preserved in their original checkout.

Hardest open question: whether the implemented UI retains the reference's visual density on a real Android device while accessible text and truthful scheduling remain readable.

| Screen | Existing working behavior retained | Gap to attached board |
|---|---|---|
| Home | Contextual states, explicit availability, approval routes | Hero composition, serif hierarchy, compact priority, offline images |
| Calendar | Millisecond layout, overlap lanes, buffers | Curved rail, consistent category tint, recurrence/all-day/subtasks |
| Discover/detail | Deterministic filters, saved list, review before planning | Photography first, horizontal filters, immersive detail |
| Canvas | Persistent drafts, photo picker/camera, ordering, collections/Journeys | Native audio/video and compact attachment toolbar |
| Journey | Relational chapters/milestones/intentions | Illustrated atlas with organic path |
| Journal | Gallery/list, search/calendar, favourites/collections | Less administrative chrome, larger photo emphasis |
| Insights | Some participation counts | Domains must exclude tasks; explicit metric period and supporting records |
| AURA | Authenticated gateway, scoped consent, cancellation | Consistent visual treatment and feasibility before action |

Preserve authentication, account database naming, SecureStore private check-ins, archive tables and IDs, lifecycle transition validation, revision and approval identity, Journey relationships, gateway contracts and existing features. No destructive migration, signing change or paid service is authorized.

Top failure risks: (1) declaring visual parity without rendered evidence; (2) discarding stronger existing data features while styling; (3) conflating demo records with real participation. Mitigations: capture actual screens, integrate both implementations, separate explicitly labelled showcase database.

Verification remains pending until recorded in the final report. Existing PR is a draft and will remain unmerged.
