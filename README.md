# Discover · Do · Document — cloud development workspace

Status: v0.0.0 — documentation baseline only (2026-11-24). No implementation or functional parity has been validated.

## Objective
Independently reproduce the observable capabilities of Journe as the reference product, using original code and legally accessible evidence. This repository is the user-designated version-control and documentation workspace. Its existing name does not authorize merging unrelated legacy code or copying proprietary assets.

## Scope and evidence
Core scope: conversational onboarding, personal Journeys, finite idea decks, personalized recommendations, contextual Guide and persistent threads, approval-based actions, experience documentation, and feedback. Additional candidates: planning/calendar, proactive guidance, Moments, creators, external content import, subscriptions, and legacy features if current availability is established.

Evidence labels: C-D (documented), C-O (observed), I (inferred), H (hypothesis), U (unknown). Public sources include https://journe.ai/ and https://apps.apple.com/in/app/journe-daily-idea-deck/id6451124975. Investigation methodology: https://github.com/morluto/rea. Authenticated reference-product observations remain pending. Never claim a feature is verified or replicated without evidence.

## Cloud-first delivery
Use Codex Cloud, subject to account availability and usage limits. The development environment, CI and deployment should not depend on an always-on personal computer. Target platform and service choices remain provisional until validated. Initial target: usable MVP in an estimated 7–14 days with sufficient access, usage allowance and review; full parity is not guaranteed. A hosted preview and a mobile build are distinct deliverables.

## Version control policy
- Bootstrap documentation on main; subsequent implementation in feature branches and reviewed pull requests.
- Use descriptive conventional commits and incremental changes.
- Preserve a changelog, architecture decision records, evidence register, test results and known limitations.
- No secrets, personal data, production credentials or proprietary reference artifacts in Git.
- Tag releases only after build and acceptance checks pass. Never mark untested features complete.

## First gate
Before feature implementation, inventory reference behaviors and resolve high-impact unknowns: onboarding, Journey lifecycle, idea sourcing and selection, Guide context/memory boundaries, approval behavior, and idea-to-experience transitions. Identify blocked observations and design independent, testable behavior only where explicitly approved.

## Proposed milestone sequence
1. Evidence, scope and cloud environment setup.
2. Core identity, Journeys, discovery and feedback.
3. Guide, context, approval-based actions and reflection.
4. Integration tests and hosted preview / target-device build.
5. Advanced capabilities, privacy/security testing and pilot feedback.

See AGENTS.md for coding-agent operating rules.