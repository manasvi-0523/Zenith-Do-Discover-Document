# Zenith engineering checkpoints and merge policy

Snapshot: 2027-01-01. Evidence refers to the stated commit, not future branch heads.

## Integration ownership
- main is the existing preview baseline. It is not protected at the time of this audit; enable branch protection/rulesets requiring checks and disallowing force-pushes/deletions through an authorized repository settings operator. Do not claim protection was configured.
- PR #12 is the integration candidate. PRs #6, #7, #8, #10 and #11 are ancestor-complete at head b20ff80; preserve their branch and review history, do not separately merge overlapping changes.
- PR #9 has diverged; compare its actual changes with current recovery behavior before marking superseded. PR #3 is independent AURA work and remains separate.
- Each logical change receives its own commit, regression tests as applicable, a traceable PR/checkpoint, and fresh CI for its exact SHA. Independent tasks may use child branches from the integration baseline; avoid parallel writes to the same branch or files. Integrate using expected-head checks, never force-push.
- No merge to main with a failed, missing or skipped applicable gate. Confirm head and base, read CI evidence and review outstanding security issues before marking ready. Merge the integration candidate once, then retire superseded PRs. No automatic release or production changes.

## Current acceptance ledger
| Block | Evidence | Remaining gate |
| --- | --- | --- |
| 01 repository | foundation CI passed at b20ff80 | full historical secret and binary/license audit; dependency findings; main protection; release review |
| 02 data | export/deletion regression tests passed | complete backup/restore incl. media, migration failure/large-data native tests, read/write error recovery |
| 03 auth/onboarding | validation and account isolation unit tests passed | real signup/confirmation/session lifecycle, recovery restart, native private-route checks, production delivery |
| 03A OTP | real disposable Auth + Mailpit run 53091572033 passed | hosted SMTP and template verification, actual delivery to authorized synthetic mailbox, server expiry/rate limits, native flow |
| Native | earlier x86_64 APK compiled; run 53091572032 failed before build on missing libpulse.so.0 | install runtime libraries and pass installation/startup assertions; ARM64 release build and signed distribution later |
| 04–12 | inherited partial implementation from earlier UI PRs | audit feature-by-feature and validate actual flows before declaring complete |
| 13–17 | independent AURA PR and existing gateway | separate review, deterministic offline fallback, consent and context boundary, model evaluation |
| 18–24 | design/infra/release roadmap | accessibility, native media, backups, security/privacy, real release evidence, documentation |

Local integration verifies server-generated recovery email, invalid/reused OTP, password update, old/new password sign-in and prior refresh-session revocation. It does not prove hosted mail delivery. No real account passwords or SMTP keys may be committed. Free public runners only; no EAS charges, paid compute, paid inference, new paid services or cloud upgrades. Keep user data and credentials out of public logs and fixtures.

## Merge gates
Foundation CI, local Auth integration, native smoke (where relevant) must pass for the final head. Review dependency audit findings (nonblocking CI is not proof of remediation), code differences, migration/permission/privacy impact, configuration feasibility, and reproducible test evidence. Require separate acceptance for production email and device/release testing; no silent omissions. Update this ledger and PR description when scope or verification changes.
