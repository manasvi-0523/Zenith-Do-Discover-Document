# Local schema and migration inventory

SQLite schema version 2 is applied under an exclusive transaction per account. `src/repository.ts:migrate` creates missing tables and adds missing memory columns. It never resets the foundation notes table. Re-running migration is safe and tested against a pre-existing foundation record.

| Store | Fields / ownership |
| --- | --- |
| memories | Existing integer id preserved; body, occurrence date, creation timestamp, kind, favourite, session reference, collection, unique nullable capture key |
| tasks | Stable id, title, nullable deadline instant, importance, independently confirmed completion |
| sessions | Stable id, title, start/end UTC epoch instants, type, status, activity/task reference, buffer each side, dimension, revision, unique approval key |
| saved_items | Catalogue activity id primary key; save timestamp |
| preferences | Versionable JSON settings by key |
| capture_drafts | Recovery JSON by template or edited record |
| SecureStore | Account-keyed Journal collection; auth session chunks; device appearance |

Account ownership is enforced by selecting a validated user UUID database filename and remounting storage/navigation on account change. This prevents cross-account UI selection; it is not a claim of protection from a compromised device or filesystem access.

All user text uses bound SQL parameters. Dynamic migration SQL contains only source-defined column names/definitions. Foreign keys are enabled; task deletion sets linked session taskId null. Sessions are never silently overwritten: buffers/conflicts are checked in the same exclusive transaction as writes, expected revision is enforced for edits and unique approval keys make retries idempotent.

Memory capture uses a stable draft capture key to prevent duplicate saves on retries. Event dates remain separate from creation timestamps. Collection names reference original records rather than copying content. Deletion is local and permanent; no cloud tombstones/outbox are enabled until sync exists.

No hosted migration has been applied. The live public-schema inspection returned an empty table inventory on 6 December 2026; do not infer that auth, storage or other schemas are empty. Production gateway schema/quota functions were not altered.

Future sync must first inspect actual production schemas, add owner RLS USING/WITH CHECK and grants, and run anonymous / two-user integration checks. Those remote checks are not covered by local SQLite tests.

Completion timestamps: session completedAt is recorded on explicit confirmation and used for period counts. Existing records missing it are not given invented timestamps. The column is added idempotently to already-created preview databases.

## Schema version 5

The account-local migration adds `allDay`, `seriesId`, `dependsOn`, `subtask` and `subtaskDone` to `sessions`. Existing rows retain their IDs and get neutral defaults. All-day commitments block their full local day. Weekly recurrence expands 2–12 reviewed local-time occurrences and writes them in one transaction. Entries can be changed separately with normal optimistic revision and conflict checks. Prerequisites refer to another recorded commitment. Subtask state belongs to the individual occurrence.

The existing `memory_photos` table and IDs also store videos and voice notes, distinguished by MIME. Older image records and the export compatibility key remain readable. Native media files are copied into account-local storage and are not sent to the AURA gateway. Sharing writing uses the device share sheet on an explicit action. Date-range metrics use explicitly captured completion timestamps and reflection kinds, with no synthetic production rows.
