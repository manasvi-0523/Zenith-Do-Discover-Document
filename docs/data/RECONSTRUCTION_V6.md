# SQLite v6 reconstruction contract

Extends v5 additively. The v5 allDay, seriesId, dependsOn, subtask and subtaskDone columns remain readable and writable. A details JSON column stores bounded daily/weekly recurrence metadata and multiple subtasks. The tasks.dependencies JSON column stores prerequisite task IDs. Existing IDs, approval keys, revisions, completion timestamps and Journey/collection relationships remain unchanged.

Legacy single subtasks map to one stable subtask ID when read. Existing prerequisite commitments still block dependent starts, completion, cancellation and invalid rescheduling. New per-occurrence edits keep all legacy fields.

No cloud schema or AURA gateway deployment is changed. Memory media continues using the existing memory_photos table and private per-account paths, accepting image, video and audio MIME types. A separate zenith-showcase-v1.db contains synthetic demonstration records; it never copies personal records.

The migrator rejects a database from a newer app version. Transaction rollback protects partially migrated records. Version 3 databases are inspected for actual archive columns, so an older foundation's version marker alone cannot suppress archive preservation.

Verification includes migration repetition, foundations, v5 compatibility, drafts, multiple references to one memory, account separation, recurrence and dependency rollback. Device backup/export and real account restoration need physical-device evidence.
