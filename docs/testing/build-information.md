# Android preview 0.3.0

- Source commit: `2edc995cec13615750fdccbe5ce0170defeb7718`.
- Existing Expo project: @manasvi0523/zenith, b6e44fef-4d85-448c-8862-57c54ca4f002.
- Android package: com.manasvi0523.zenith.
- App version: 0.3.0; Android version code 2.
- Profile: preview; internal APK; existing remote signing and preview environment.
- [Build fcd0c601-e075-4f3e-ad3a-40bf80d9ed92](https://expo.dev/accounts/manasvi0523/projects/zenith/builds/fcd0c601-e075-4f3e-ad3a-40bf80d9ed92).
- Last observed status: IN_QUEUE. No APK artifact exists yet. No public release or store submission.
- [Source CI 48614943408](https://github.com/manasvi-0523/Zenith-Do-Discover-Document/actions/runs/48614943408): PASS, 55 tests, strict TypeScript, Expo dependency compatibility, 21/21 Doctor checks, 17 Android native modules / 13 publication versions, Android JS export.
- Security audit: FAIL for clean dependency acceptance, six advisories (3 moderate / 3 high). The audit step records findings with continue-on-error; a green workflow does not mean a clean audit.
- Authentication and AURA live inference: BLOCKED without an approved authenticated test session.
- Native installation, screenshots and reference comparison: BLOCKED while the desktop/ADB environment is unavailable. The owner's earlier installation Success applied to a 0.2.0 binary.

## Installation after a successful build

Use the artifact from this build only after status FINISHED. Preserve local data by upgrading the existing package with its current signing key; do not uninstall. On the reconnected Windows machine:

```powershell
adb devices
adb -s "adb-5cd434fc-dHuQTG._adb-tls-connect._tcp" install -r "C:\path\to\zenith-0.3.0.apk"
```

The device serial may change. An install Success is not a native functional, visual or performance acceptance result. Do not downgrade a migrated v4 database into the old 0.2.0 binary.

Superseded build 56c31026-967a-4b3a-be8c-4998b63cec1d was cancelled while queued after the deletion review found a database atomicity issue. The replacement above includes the fix and the gallery metadata index. No build has been described as successfully completed.
