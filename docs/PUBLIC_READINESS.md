# Zenith public-readiness review

**Review date:** 25 December 2026.
**Status:** **NOT APPROVED FOR PUBLIC VISIBILITY OR PUBLIC RELEASE.**
**Code baseline reviewed:** Phase 0 stabilization PR #10, initially at commit eb9dfb925b5ed8fd8812d246a4957cc21677d010.
**Scope:** GitHub tracked-file inventories on PR branches, repository source and documentation, PR metadata/discussions, CI summaries, and known deployment dependencies. The original Git object history, full binary contents, external provider settings, and owner-controlled private resources were **not** comprehensively audited.

This is a readiness record, not a claim that security findings have been remediated or that real Android flows have passed.

## Current code audit

- No tracked dotenv, service-account, keystore, local SQLite database, private-key or other obvious credential file was listed in the inspected PR #10 tree.
- A targeted inspection of textual tracked files, including the large product specification and package lockfile, did not find matches for a small set of high-confidence credential or personal-identifier patterns. The scan does not cover arbitrary encoded, obfuscated, encrypted or unusual-format secrets.
- The Supabase project URL, Expo project identifier and publishable client API-key variable are intentionally public configuration identifiers, not provider secret keys. Authentication and provider-side permissions remain essential.
- Images are bundled WebP files with an authored provenance description. Full binary metadata, ownership and redistribution rights need separate verification.
- Private local records are not intended to be committed or sent to CI, but device-level storage and two-account checks remain unverified.

A dependency-free tracked-file scan has been added as **npm run security:scan**. It blocks obvious secret filenames and high-confidence credential or personal-identifier formats. It prints category, path and line number without logging the matched value. The GitHub CI workflow runs it before the test suite. This does **not** scan Git history or GitHub-hosted binary artifacts.

## Pull-request review and disposition

| PR | Scope | Recommendation |
| --- | --- | --- |
| #1 | Early environment-readiness documentation | **Closed as superseded** on 25 December; historical record retained. |
| #2 | Independent Journe replica proposal | **Closed as superseded** on 25 December; no app implementation was removed. |
| #3 | Independent Node/SQLite AURA prototype | Keep draft and separate. Reconcile identity, storage authority and API before integration. |
| #4 | Early Android preview evidence | **Closed as superseded** on 25 December; historical evidence retained. |
| #5 | Merged mobile foundation | Retain merged. No further action on the historical PR. |
| #6 | Home and Schedule refinement on foundation branch | Keep reviewable until Phase 0 integration is merged and device validated; do not duplicate-merge. |
| #7 | Journal/Canvas/Journey refinement, stacked on #6 | Keep reviewable until Phase 0 integration is merged and device validated; do not duplicate-merge. |
| #8 | Contextual living reconstruction, stacked on #7 | Source baseline for Phase 0. The old PR remains draft until integration is verified. |
| #9 | Recovery callback hardening | Fixed typecheck; functionality was ported to PR #10. Close after integrated review rather than duplicate-merge. |
| #10 | Combined stabilization branch | Candidate application baseline. Require passing CI, code review, historical audit and Android acceptance. |

Any additional hygiene changes in the stacked public-readiness pull request should be merged into the approved integration baseline only after review.

## Security and release blockers

**Dependency risk:** The 25 December 2026 Phase 0 CI run reported three high-severity affected packages in one transitive URL-decoding chain: expo-router → query-string → decode-uri-component. Earlier records reported six affected packages across two chains. The fingerprint/minimatch chain was addressed in the later branch; no blanket claim of a clean dependency audit is justified. Upgrade with Expo-supported versions and regression-test linking on Android; do not override an incompatible CommonJS/ESM dependency blindly.

**App/hosted data:** Authenticated AURA inference, account recovery on Android, secure storage behavior, Supabase RLS with two real accounts, private media handling, offline data recovery and deletion have not completed native/hosted acceptance.

**Public repo history:** A clean current tree does not erase historic blobs, deleted secrets, PR descriptions, GitHub Actions artifacts, images, releases or commit metadata. Inspect every branch, tag, PR discussion, old archived artifact and commit history before changing visibility. If credentials were ever exposed, rotate/revoke them first. Rewriting Git history would affect collaborator clones and open pull requests and must be planned separately.

**Intellectual property and privacy:** The owner must choose a license (or consciously publish without one), confirm contributor approval and code ownership, verify rights to all artwork/fonts and check any student identity or research materials for consent. Publication cannot be approved by source tests alone.

**Build:** An older signed preview APK exists for an earlier commit. The newer Phase 0 code has a passing JavaScript export but no independently verified signed installable APK or native Android end-to-end acceptance.

## Historical inspection limits

The reachable histories of 13 named branches were inventoried through the GitHub API (91 distinct commit identifiers in the inspected listing). High-confidence credential/academic-identifier patterns were checked against the retrieved text patches. No confirmed exposed credential was identified by that limited pattern scan. A match in the scanner's own pattern definition was classified as a false positive. This is not a comprehensive Git-object audit: patches may omit binary data, removed unreachable objects, attachments, other refs, or token formats not covered by the patterns. Human review, independent full-history scanning and credential-provider checks remain necessary.

## Owner-operated publication checklist

- [ ] Verify credentials in Supabase, OpenRouter, Expo/EAS, GitHub and any other providers; revoke/rotate all known exposures.
- [ ] Scan the entire Git history, all branches/tags, reflogs or archived refs as applicable, old PR discussions and available Actions artifacts with a suitable independent detector; investigate every finding privately.
- [ ] Inspect historical author emails, contact information, student identifiers, photographs, records and documents; confirm disclosure consent.
- [ ] Confirm image/font/source-code rights and choose a license with the owner and team.
- [ ] Enable GitHub secret scanning and push protection if available; enable private vulnerability reporting; consider branch protection and required CI checks.
- [ ] Update and confirm account/server permissions without exposing secret values.
- [ ] Resolve or formally document and approve every high-severity dependency finding before public release.
- [ ] Install and test a build from the intended merged commit on a real Android device, including deep links and account isolation.
- [ ] Review all open PRs and branches for content that would become visible, then choose what to retain.
- [ ] Explicitly authorize visibility change and any public release separately.

## Local verification

~~~sh
npm ci
npm run security:scan
npm test
npm run typecheck
npx expo install --check
node scripts/check-expo-doctor.mjs
npm run native:check
npm run export:android
npm audit
git ls-files
git branch -a
git log --all --format="%h %an <%ae> %s"
~~~

The last command displays author email metadata. Do not publish its output until reviewed. Verify the current branch/commit against its GitHub Actions run before claiming success. For deep-history secret scanning, use a maintained offline secret scanner over all refs, review results without posting matched values, and obtain owner approval before any history rewrite.

## Decision rule

**Visibility remains private.** Approve public visibility only after credential/history, privacy, licensing and repo-policy gates are closed. Treat public production deployment as a separate, stricter acceptance milestone.
