# Changelog

## Product refinement — in development
- Preserve foundation baseline 4f111534 on a dedicated implementation branch.
- Record full owner directive, source/infrastructure audit and requirement traceability.
- Run CI on the refinement branch and stacked PR; retry Expo Doctor once only after its known upstream Directory response error, without disabling checks.

### Journal / Canvas slice
- Add a shared local archive model, ordered photographs and many-to-many collections.
- Add Journal gallery, favourites, date browsing and collection management; preserve SecureStore wellness in Private check-in.
- Add optional-title text/photo capture, native camera/gallery, reordering, single-photo crop and experience-specific drafts.
- Apply the latest category palette and warm charcoal theme values.
- Require 45-minute Home windows and use the correct work-session kind.
- Native visuals, lifecycle tests, audio/video, real Journey entities, cloud media and showcase mode remain unfinished.

- Validate commitment state transitions; cancelled/completed records require explicit restoration, and editing a completed commitment preserves its completion timestamp.

### Living atlas and continuity
- Add real Journeys, intentions, chapter covers, linked commitments, original memory chapters, personal milestones and bucket-list aspirations.
- Preserve the former records and Life Insights view; connect approved plans and Canvas captures by stable Journey IDs.
- Validate foreign keys, retry behavior and deletion isolation in SQLite scenarios.

### 0.3.0 preview hardening
- Preserve legacy capture drafts and reject malformed media drafts with explicit recovery/share/discard options.
- Keep legacy collection labels consistent when albums are renamed or deleted.
- Bump the preview version to 0.3.0 (Android code 2). Native acceptance and remaining directive work stay open.

- Delete a memory and its edit draft atomically; retain all database content if draft cleanup fails, and surface filesystem cleanup separately.

- Index photo metadata once during gallery layout after the 1,000-memory / 8,000-photo CI benchmark identified repeated full-array scans. Native image/render performance remains unverified.
