# Security review — 6 December 2026 (historical baseline)

## Updated audit note — 25 December 2026

The Phase 0 stabilization CI run on 25 December 2026 reported **three high-severity affected packages**: expo-router, query-string and decode-uri-component. They belong to one transitive URL-decoding chain. The older six-findings table below describes the 6 December foundation and must not be presented as the current installed dependency state. The remaining chain is **not fixed** or waived; review a compatible Expo Router/SDK upgrade separately with native deep-link regression tests. See the [public-readiness review](PUBLIC_READINESS.md) and the [Phase 0 CI evidence](https://github.com/manasvi-0523/Zenith-Do-Discover-Document/actions/runs/51743517414).

## Verified boundaries
- Validated, unexpired account UUID required before private stack and account database mount.
- Separate database filenames per user, remounted navigation/provider keys on account change.
- SecureStore session adapter commits a chunk manifest last, serializes writes per key and preserves old content on failure. Native secure-storage implementation still needs device validation.
- Journal collection uses a separate SecureStore account key; not ordinary SQLite, global search, Journey, notifications, ordinary data exports or AI context.
- Chat processing consent and optional schedule context are separate. No automatic personal interpretations or record mutations.
- Existing production gateway remains v5 with JWT verification; client uses user bearer tokens and publishable apikey only.
- SQL user values are parameterized; migration/retry/conflict tests use disposable local synthetic databases.
- EAS upload exclusions cover local environments, signing material and service-account files. Android allowBackup is false.
- No hosted database, RLS, storage, quota function or gateway deployment changed.

## Dependency audit: unresolved release gate
Cloud CI resolved Expo 57.0.34 / Router 57.0.32 and reported six findings: three moderate, three high; zero critical. These are six affected packages from two transitive chains, not six independently exploitable bugs.

| Chain | Reachability / consequence | Disposition |
| --- | --- | --- |
| expo-router → query-string 7.1.3 → decode-uri-component 0.2.2 | Runtime URL/query decoding; malformed externally supplied data can cause excessive processing | Release blocker; patched decoder is 0.5.1, outside query-string's declared ^0.2.2 range. npm suggests Router 58.0.34, a new SDK line. Do not force resolution or perform an unreviewed SDK upgrade. |
| expo → @expo/fingerprint → minimatch 10.2.6 | Fingerprinting/build tooling, not directly used in application user-data logic; pathological globs / escaping risks | Moderate tooling exposure. Patched minimatch is 11.0.8, outside the declared ^10.2.6 range. Do not force a new major under a transitive consumer. |

Primary advisories:
- https://github.com/advisories/GHSA-qr28-fpjm-wq7f
- https://github.com/advisories/GHSA-vcc3-ghjq-m6fr
- https://github.com/advisories/GHSA-c859-jr93-m5j4
- https://github.com/advisories/GHSA-g3hv-75wg-m249

The app's email callback parser constrains scheme, host, path and code length, but that does not prove Router's earlier link processing is protected. Do not call this fixed. Audit is an advisory CI step and the PR remains draft. Use a compatible upstream SDK-57 patch if released; otherwise assess and test an SDK upgrade as a distinct change.

## Infrastructure warnings
The existing public.rls_auto_enable() SECURITY DEFINER helper is executable by anonymous and authenticated roles. Its purpose/dependencies were not inspected deeply enough to change production safely. Existing leaked-password protection is disabled; availability on the free plan needs verification. These issues were observed, not introduced or remediated by this PR.

## Not verified
Actual auth/recovery, two real Supabase users, live authorized inference, native encryption characteristics, remote storage policies, media privacy and native APK behaviour. Local tests are not evidence for those separate gates.
