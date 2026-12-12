# Local archive schema v3

This is a device SQLite migration. It does not mutate the hosted Supabase project.

The existing exclusive migration now rebuilds the legacy memories table transactionally so that a photo-only memory can have empty writing. IDs, original dates, writing, favourites and capture keys survive. Valid session links become foreign keys with ON DELETE SET NULL. Orphaned historical links are retained in legacy_session_id rather than discarded. The old collection column remains for compatibility.

New columns: optional title, category, location and JSON tags. New tables: collections, collection_memories (many-to-many), memory_photos (ordered account-owned file references). Deleting a collection cascades memberships, never memories. Deleting a memory clears its media rows and collection covers; the UI also removes owned photo files. A repeated migration is idempotent and a failed transaction rolls back.

Legacy collection names are trimmed and grouped case-insensitively. Each existing memory is linked once. Private wellness entries remain in the same SecureStore account key and are accessible through Private check-in. No wellness data is copied to SQLite or AURA.

Photo files are copied out of picker cache into documents/zenith-media/<account-database>/. The database, drafts and files are local only; Android backup remains disabled. Camera permission is requested at the Camera action. The gallery uses the system photo picker, microphone permission is explicitly blocked. No photo is uploaded.

Limits in this slice: eight photos per memory, 25 MB per selected source, 10,000 writing characters, 160-character title/location, 12 tags, 30 collection memberships. Archive views retain the existing 1,000-memory limit. Export includes JSON metadata and relationships, not photo binaries; the UI states this limitation.

Removing an attachment from a draft does not immediately destroy the file. Memory deletion, explicit draft discard and ordinary-data clearing remove referenced files. Removed unsaved draft files can remain orphaned until ordinary-data clearing; a safe reference-aware orphan collector remains unfinished. File cleanup errors do not restore already committed database changes and must be treated separately.

Verification: real SQLite migration, rollback, foreign-key, collection ownership and idempotency tests run in CI. Camera denial, OS picker activity destruction, file persistence across device restarts, fullscreen browsing, Android deletion cleanup and upgrade from a real installed APK remain BLOCKED until device access returns. Do not downgrade a v3 database into a previous binary.
