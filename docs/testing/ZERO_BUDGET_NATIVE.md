# Zero-budget native verification

Use standard GitHub-hosted Linux compute only while the repository is public. The Android smoke workflow performs a local Gradle build, uses an ephemeral emulator and signing key, and does not upload APKs or artifacts, invoke EAS, or supply backend credentials. No production signing is implied. If the repository becomes private the job skips.

The gate requires an actual APK installation and visible unauthenticated sign-in UI after initial, warm and cold launch. A green run does not establish authenticated device flows, media permissions, private database behavior, accessibility or physical-hardware performance. Those require separate synthetic-test coverage or an authorized free test environment. Do not bypass authentication or embed test credentials in shipped code.

Local export v4 is a consistent SQLite snapshot of ordinary records only, with bounded row and text sizes. It excludes drafts, private check-ins, device file paths and AURA consent. It does not contain media binaries or support restore. Explicit clear removes relationship rows before parent rows, preserves settings and separately attempts media cleanup.
