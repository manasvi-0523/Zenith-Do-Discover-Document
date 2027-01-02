# Zenith — AURA Pilot V1 (closed candidate)

**Do not distribute until the coordinator confirms that native AURA acceptance and hosted sign-in are verified.** This is an ARM64 Android development candidate, not a production release. Previously deferred security and hosted-auth requirements still apply.

## Installation
1. Coordinator: download the candidate ZIP from the successful GitHub Actions run. It contains the APK, SHA256SUMS.txt, certificate evidence and build ID. Verify the APK checksum before privately sharing the same APK with all five volunteers. The artifact itself is public-repository CI output and contains no participant records.
2. Use a compatible Android ARM64 phone. Install only this verified file. If Android prompts for permission to install from the chosen file app, grant it temporarily and turn it off after installation. Do not disable Play Protect. Do not uninstall an existing Zenith installation to resolve a signing mismatch without first preserving its records; consult the coordinator.
3. Sign in with your own account. No shared passwords or accounts. If sign-in or verification fails, stop and contact the coordinator; do not send credentials or OTPs.
4. In Zenith, create a few tasks you are comfortable using. Open AURA, read the consent notice and choose whether to enroll. Set effort estimates for tasks, enter your available minutes and energy, then accept or skip the suggested task. A skip category is optional. Accept records intention, not task completion.
5. Use naturally for seven days. At the end, if you agree, use Share pilot feedback to send only the redacted JSON to the coordinator privately. You can stop or delete anytime. Do not send screenshots, journal, chat or database files. This pilot records decision, relative day, numeric time/energy/effort/score data and optional skip category locally; nothing uploads automatically. Shared copies cannot be recalled.

## Coordinator
- Recruit five consenting adults; participation is voluntary. Assign P1–P5 independently of account identity. Do not publish feedback or commit it to the repository.
- Use the identical APK for the entire pilot. CI signing is disposable: another build may not install over it. This is not a stable production signing scheme.
- Verify one hosted sign-in and task-to-feedback flow before enrollment. Record enrollment and completion counts independently, without public names.
- Store only consented final JSON exports privately; delete after analysis (suggested 30 days).
- Run locally: `python3 scripts/analyze-aura-pilot.py P1=/private/P1.json P2=/private/P2.json` (add the remaining consenting participants). Report aggregate trends, not individual identities.
- Do not tune the frozen engine during the seven-day pilot. See AURA_MOBILE_PILOT.md for limitations and subsequent tuning criteria.
