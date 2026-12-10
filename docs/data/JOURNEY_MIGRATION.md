# Local Journey schema v4

An additive, repeatable SQLite migration creates journeys, journey_memories, journey_sessions, journey_milestones and journey_aspirations. Parent migrations never lower user_version. All relationships use foreign keys and cascading joins; Journey deletion leaves original memories, photos, sessions and tasks intact.

A commitment may be linked to multiple Journeys only after plan review. A new memory linked to that commitment inherits its Journey memberships; the composer lets the user review and change them before saving. Existing memory memberships do not silently change when a later plan edit changes its Journeys. Save, links and draft removal are one transaction. A single memory is reused by Journal, Collections, experience detail and Journey chapters.

Chapter generation suppresses a duplicate completed-session chapter when the original memory already documents that session. User-defined milestones have explicit completed state and date, with no invented percentage, XP or life score. Bucket-list aspirations can be planned; their linked session remains independent if the aspiration is removed.

Source is local only. There are no hosted schema changes or synthetic personal records. The visual design and lifecycle still require real Android inspection. Optional badges, richer AURA Journey context and isolated showcase data remain unfinished.
