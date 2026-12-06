# Zenith × AURA
Discover. Do. Document. Reflect.

A fresh Android-first life experience companion. The previous reference-product research remains in Git history. This branch is the first foundation slice, not a finished application.

## Run
Use Node 22.13+; copy .env.example to .env.local and set the project's **publishable** key from the Supabase dashboard (never service-role or OpenRouter secrets). Run npm install, npm test, npm run typecheck, npx expo install --check, then npm start. The native app needs a compatible Expo client. No EAS project was created by this branch.

## Implemented source
Protected sign-in/sign-up, SecureStore session adapter, expiry gate, per-account SQLite, persistent Paper & Ink / Night Studio / System themes, five-slot router navigation, Home drawer and settings, small curated idea deck, text note capture and Journey list/delete. Journal and AURA show explicit unavailable states. All user-visible notes remain on-device; SQLite is not independently encrypted.

## Pending gates
Dependency installation and native execution have not been verified: the authoring environment had no npm DNS access. CI is configured to run pure tests, install dependencies, typecheck, check Expo compatibility and export Android. A generated lockfile must be reviewed and committed before release. EAS project UUID, GitHub linkage, package identifier and signing must be verified before any cloud build; do not create a duplicate project. No APK yet. Sign-up confirmation configuration, password recovery, live auth tests, route isolation and device tests remain pending. No production schema or gateway changes. No cloud journal backup, social features or live AI in this slice.

## Infrastructure
GitHub manasvi-0523/Zenith-Do-Discover-Document; Expo @manasvi0523/zenith; Supabase ucjpflsbmuokfatifdvu, existing JWT-verified aura-intelligence. Work on feature branches; preserve user data; no paid service or billable build without approval.
