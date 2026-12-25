# Security policy

## Development status

Zenith is a pre-release research/development application. It has not passed production security acceptance. Source scans and automated tests do not certify hosted authorization, native device behavior, secret-free history, or safe public release.

## Reporting a vulnerability

Please do not open a public issue, post an access token, or attach user data.

Use GitHub's private **Report a vulnerability** channel on this repository if private vulnerability reporting is enabled. Otherwise, contact the repository maintainers privately through their GitHub profiles and request a secure reporting channel before sending technical details. Never share passwords, bearer tokens, email recovery links, private files or personal data in issues or pull requests.

Include a non-sensitive description, affected version/commit, reproduction prerequisites, expected and observed behavior, and a proposed mitigation if known. Use synthetic test data.

## Current release gates

- Expo Router URL-decoding transitive advisories: three high-severity affected packages reported by the 25 December 2026 CI audit. See [security review](docs/SECURITY.md).
- Authenticated native account flows, two-account authorization tests, cloud RLS, private media permissions and account deletion are not verified.
- All Git history, all branches, PR discussions, binary attachments, commit author metadata and build artifacts require an independent publication review.
- If a secret was ever committed or exposed, revoke/rotate it and review history; merely deleting the latest file is insufficient.

## Supported versions

No production release currently has a security-support commitment. Development preview builds are not intended for storing high-risk information.
