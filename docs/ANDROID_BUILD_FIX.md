# Android native font fix

Failed build: a7ff2919-1775-49f2-b558-cf3c91f567ff
Source: a1b9932c749a3c272ce38476c2e7460c145d4d9f
Project: @manasvi0523/zenith / b6e44fef-4d85-448c-8862-57c54ca4f002
Profile: preview, internal Android APK.

## Cause
The manifest omitted the native expo-font peer required by @expo/vector-icons. npm selected expo-font 58.0.12 at the root while Expo SDK 57 installed its own 57.0.4 copy. Expo Doctor reported the missing direct peer and duplicate native module.

Gradle failed while evaluating settings.gradle because a native Publication object lacked its required version property. The installed SDK 58 font module's Android publication has no version; the SDK 57 module contains version 57.0.4. This is a native dependency mismatch, not a signing failure. Managed keystore creation and source upload succeeded.

## Fix and regression gate
Declare expo-font 57.0.4 directly, regenerate/deduplicate the lock with npm, and preserve the package integrity metadata from the already-resolved SDK 57 package. No forced resolutions, signing reset or SDK upgrade.

npm run native:check verifies one font version and resolves actual Android autolinking metadata, checking the publication versions that the SDK 57 Gradle parser requires. CI also runs Expo Doctor to catch missing native peers and duplicate modules.

The offline npm audit summary is not a fresh security audit. Existing six advisory findings remain documented separately in docs/SECURITY.md until a network-backed audit confirms otherwise.

## Scope
Continue feat/zenith-foundation. PR #5 was merged by the owner before this repair; use a follow-up PR for the fix. Retry the same preview profile and existing managed signing credentials. No public store submission or paid resource is authorized.
