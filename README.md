# Zenith × AURA

**Zenith** is an Android-first personal experience companion. It connects discovering meaningful activities with explicitly approved plans, real-world participation, private memories, and reflection.

**Experience loop:** Discover → Commit → Do → Document → Reflect.

> **Development status:** This repository is an experimental Expo/React Native application, **not a production or publicly deployed service**. Source-level checks pass for the Phase 0 integration branch; authenticated native-device workflows, cloud sync, and an updated installable Android package have not been certified. See [release status](docs/PUBLIC_READINESS.md).

## Technology

- Expo / React Native, TypeScript, Expo Router.
- Account-scoped SQLite for local activities, commitments, tasks, Journeys and ordinary memories.
- Device SecureStore for authentication and separately private check-ins, subject to native-device verification.
- Supabase Authentication and an authenticated Edge Function for the optional AURA client.
- AURA uses server-side model inference and explicit processing consent; model credentials must never be embedded in the app.

The mobile app is currently configured for the existing Zenith Supabase project. The project URL and publishable client key are not service-role credentials. Developers must use authorized project credentials; contributors should never access another person's production data.

## Local development

Requirements: Node.js 22.13+ and npm. Android native verification requires a device or an appropriately configured emulator.

1. Clone the repository and install exact dependencies with **npm ci**.
2. Copy **.env.example** to **.env** and set the authorized publishable Supabase key. Do not commit **.env**.
3. Run **npm start** and launch the development app using the Expo instructions for your environment.

Do not place OpenRouter keys, Supabase service-role keys, signing material, or private test-account credentials in EXPO_PUBLIC variables, source files, screenshots or PR comments.

## Verification

Run these commands from the repository root:

~~~sh
npm run security:scan
npm test
npm ci
npm run typecheck
npx expo install --check
node scripts/check-expo-doctor.mjs
npm run native:check
npm run export:android
npm audit
~~~

**npm audit** currently reports unresolved Expo Router URL-decoding advisories. Do not bypass this release gate with an untested SDK upgrade or incompatible dependency override. See [technical security findings](docs/SECURITY.md).

The tracked-file scan is a best-effort safeguard, not a substitute for independent credential rotation, full-history scanning, GitHub secret scanning, or native-device testing.

## Implemented development surfaces

- Contextual Home, finite curated Discover activities and explicit schedule approval.
- Day scheduling with buffers, conflict checks and state-specific completion.
- Create / Canvas with text, photographic and media-oriented development surfaces.
- Connected Journal archive, collections, favourites and Journey chapters.
- Account-specific local persistence, migrations and separate private check-ins.
- AURA conversational client with consent, bounded context and refusal/failure handling.

Some implementations are present only in unmerged development pull requests. Their source-level status does not prove successful operation on a physical Android device.

## Safety and scope

Personal records are private by default; a plan, suggestion or scheduled end time is not proof of participation or completion. AURA cannot make consequential changes without explicit user approval and deterministic validation. Journal/private-check-in data is excluded from ordinary AURA context. No broad external event feed, automatic booking, hosted sync or production-grade durable AI memory is claimed.

## Repository documentation

- [Product specification](docs/product/product-specification.md)
- [Data model and migrations](docs/DATA.md)
- [AURA gateway contract](docs/AURA.md)
- [Engineering verification](docs/VERIFICATION.md)
- [Security review](docs/SECURITY.md)
- [Public-readiness and PR review](docs/PUBLIC_READINESS.md)
- [Artwork provenance](assets/editorial/PROVENANCE.md)
- [Contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md)

## License and publication

No open-source license has been selected. Until the owner chooses and adds one, **do not assume permission to reuse or redistribute the source or artwork**. Repository visibility should not be changed until the publication gates in the public-readiness document have been reviewed and approved.
