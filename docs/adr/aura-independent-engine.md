# ADR — Standalone AURA engine

Status: implemented for local development and review.

The supplied AURA directive ended at the start of Decision 01. The repository held proposed Journe specs and a readiness audit, with no complete AURA architecture decision record. This implementation uses the directive’s complete product and engineering requirements and prior AURA behavior decisions on protected commitments, user approvals, postponement, checkpoint and resume, and editable approved memory. Storage, UI and hosting choices below are implementation assumptions for this milestone.

## Architecture

- Node.js serves a responsive web dashboard and a versioned JSON API from one process. SQLite keeps one workspace’s state with an explicit revision, transactional proposal decisions and persistent receipts. The browser keeps its bearer token in memory and stores no app data locally.
- Goals, tasks, commitments, context, memory and sessions are separate domain records in a versioned SQLite state document. This keeps transactional changes and restart behavior straightforward at single-workspace scale. Relational persistence and authenticated tenant isolation would be appropriate before a multiuser rollout.
- A recommendation first filters out blocked, incomplete-dependency, completed, postponed, energy-mismatched and duration-mismatched tasks. Current commitments and active sessions suppress recommendations. Next commitments, remaining available time and the approved focus cap bound duration. The remaining tasks are ranked by goal and task priorities, deadline proximity, checkpoints and the optional short-task preference, with deterministic tie-breaking. The view reports up to three urgent tasks, current and next commitments, and at most one recommendation.
- Applying a session, model-drafted task or proposed memory requires a persisted proposal and explicit decision. Approval rechecks the state revision and expiry. Session approval also reruns feasibility and compares the action against the proposal. Planned session end is advisory and the user decides when to finish or pause. Finishing a session is independent of completing a task.
- An optional, free-only OpenRouter adapter turns explicitly acknowledged synthetic intentions into task drafts. It receives only the submitted intention and fixed instructions. Output is schema-validated and cannot invoke commands. Core ranking and manual workflows have no network dependency other than the local HTTP connection.
- No background scheduler, push notification delivery, raw chat transcript, vector database or framework is required for this scope. Dashboard changes appear on reads and during periodic refresh while open.

The hardest unresolved product question is whether AURA’s highest-ranked feasible action is useful enough to take. Local tests verify feasibility, consistency and approval semantics. They do not measure recommendation usefulness with users. The lowest-cost check is a seven-day synthetic or consented local pilot that records which suggested actions were accepted and why plausible but rejected actions ranked poorly.

## Migration and rollback

A fresh AURA database creates schema version 1. There are no repository-wide migrations or dependencies. Copy the database after stopping the process before changing versions. To roll back this feature branch, stop AURA and retain its database. The service rejects schema versions newer than it supports.
