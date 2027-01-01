# Contributing to Zenith

Zenith is in active development. Before proposing changes, check the latest open pull requests and the [public-readiness gates](docs/PUBLIC_READINESS.md). Do not assume that a passing JavaScript build proves a working Android app.

## Development workflow

1. Branch from the correct integration baseline, not an older PR by accident. Document dependencies between stacked pull requests.
2. Keep commits focused. Avoid broad upgrades, generated assets without provenance, or large refactors during security fixes.
3. Use synthetic fixtures and dedicated test accounts; never upload private Journal entries, user photos, email links or access tokens.
4. Run the checks below and record the exact commit and results in your PR.
5. For native changes, document Android permissions, device model/build, first-launch behavior and tested failure cases.
6. Explain migrations and backward compatibility when modifying persistent records.

## Required local checks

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
~~~

A failing dependency audit must be documented and resolved or explicitly gated before a public release. Do not suppress advisories or run incompatible automated major upgrades merely to achieve a green check.

## Pull-request description

Include: summary, base branch and stacked dependencies, affected user flows, migration and security impact, tests and their exact results, device verification status, screenshots using synthetic data only, known limitations and rollback approach.

## Privacy and security

- Do not commit secrets, signing material, personal records, local databases or production exports.
- Do not put provider secrets in EXPO_PUBLIC variables or mobile JavaScript.
- Obtain permission before adding external analytics, telemetry, third-party media or billable APIs.
- Treat AURA output as untrusted and preserve explicit user approvals and deterministic constraint validation.
- Report vulnerabilities privately using [SECURITY.md](SECURITY.md), never through a public issue with exploit details.

## Copyright and licensing

Contributed material must be your own or appropriately licensed; document rights for artwork, fonts and copied assets. No open-source license has yet been selected by the repository owner. Do not assume code or images are free to redistribute.
