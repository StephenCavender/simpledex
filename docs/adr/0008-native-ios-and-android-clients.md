# Replace the Expo mobile app with native iOS and Android clients

Status: accepted (target architecture; not yet implemented)

The current mobile app remains the plain Expo app described by ADR-0003. The approved replacement is an iOS app built with SwiftUI and an Android app built with Kotlin and Jetpack Compose, each with its own navigation, components, and platform interaction and accessibility conventions. This supersedes ADR-0003 as the direction for future mobile development; it does not mean the native apps have shipped or that Expo has already been retired.

The native clients must reach behavior parity with the current Pokédex list, search, Type and Generation filters, Pokémon details, Evolution Chains, About and theme controls, MissingNo and error states, artwork caching, screenshot mode, and offline behavior. Native conventions take precedence over pixel-for-pixel reproduction of Expo.

## Considered Options

- **Keep Expo as the long-term mobile runtime.** Rejected for the approved native direction: platform-local UI and storage are explicit goals rather than an incremental Expo rewrite.
- **Adopt another shared UI runtime.** Rejected. ADR-0004's no-shared-UI boundary remains: sharing components would compromise the working React web app and the native platforms' own conventions for only a small set of screens.

## Consequences

- ADR-0004 is retained at the UI boundary but refined for native implementations. The React web app keeps `@simpledex/pokedex`; Swift and Kotlin independently port the TypeScript domain logic, including filtering, Evolution Chain links, formatting, Type behavior, and MissingNo behavior. The platforms share API contracts, golden fixtures, and behavior vectors to prove equivalent results, not a TypeScript runtime or a shared UI implementation.
- ADR-0006's single Uniwind CSS file remains the current web/Expo mechanism, not the native interchange format. Native token work must generate platform-consumable outputs from shared token values: CSS for web, Swift values for SwiftUI, and Kotlin values for Jetpack Compose. Token values and their contrast requirements stay aligned without asking SwiftUI or Compose to consume Uniwind CSS or allowing hand-maintained platform palettes to drift.
- Each native app uses platform-local SQLite storage: GRDB on iOS and Room on Android. Each bundles a seed full snapshot and atomically replaces its local dataset only after a complete, valid update is available; a failed refresh leaves the last good snapshot usable. Artwork remains remotely cached rather than being embedded in the data snapshot. Snapshot distribution and its Rust API are governed by ADR-0009.
- ADR-0002 remains in force. Native clients load the whole Pokédex and perform search, Type, and Generation filtering locally. Server pagination or per-keystroke filtering is not a migration goal, and rendering large lists still requires platform-appropriate virtualization.
- The replacements retain the existing iOS bundle identifier and Android package (`com.cavender.simpledex` for both), the current App Store record, and the existing signing identities so they can upgrade existing installations rather than create unrelated apps. Existing signing material must be transferred and used securely without committing secrets; the release work must verify this with the credential owners instead of resetting working credentials.
- Native Swift and Kotlin code is delivered through new signed Store Releases. There is no assumption that the existing EAS Update channel, runtime fingerprints, or JavaScript OTA Updates can update the native replacements. Compatible OTA Updates may continue for legacy Expo builds only while that legacy line is supported; any native update mechanism beyond ordinary Store Releases needs a separate decision.
- Expo, EAS, and Convex remain part of the current installation and migration story until the staged rollout and observed legacy-client usage permit retirement under ADR-0009. Existing Expo issues are not automatically closed by this target decision; regressions become native acceptance cases and remaining feature requests require triage when the replacement ships.
- Native macOS, Windows, and Linux clients are not included. Each requires demonstrated user demand and a separate approved map before implementation. Minimum supported iOS and Android versions and native dependencies beyond the core stack also remain explicit follow-on decisions, not choices made by this ADR.
