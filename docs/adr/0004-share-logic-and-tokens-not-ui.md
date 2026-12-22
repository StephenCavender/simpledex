# Share logic and design tokens between web and mobile, not UI components

Status: accepted

The web and mobile apps share the Convex backend, a platform-agnostic `@simpledex/pokedex` package (Pokédex filtering, entry types, the list of Types), and a CSS-only `@simpledex/tokens` package (theme colours and Type colours) that both Tailwind builds import. Each app keeps its own components and navigation. Sharing UI was the alternative, but it would mean rewriting a working web app onto React Native primitives (react-native-web, or NativeWind/Tamagui with Expo Router on web) and giving up shadcn and TanStack Router, all for three screens.

This describes the current React web/Expo implementation. [ADR-0008](0008-native-ios-and-android-clients.md) retains the no-shared-UI boundary for the approved native target but changes the sharing mechanism: Swift and Kotlin independently port the TypeScript domain logic, with shared contracts, golden fixtures, and behavior vectors proving parity. Shared token values generate platform-specific outputs instead of native apps directly sharing the CSS or TypeScript packages. The current packages remain in use until those native implementations exist.

## Considered Options

- **Universal UI (one component tree for both platforms).** Rejected for the rewrite cost described above.
- **Share logic only.** Rejected because the Type colours and theme palette would drift between apps.

## Consequences

- `@simpledex/ui` stays web-only (shadcn, base-ui, DOM).
- The Type-to-icon mapping is duplicated in each app. If it were shared by icon name, the web would have to import every lucide icon and lose tree-shaking.
- Before committing to a single token CSS file, a spike checks that both the web's `.dark` class and Uniwind's `@variant dark` theming accept it. If they don't, a TS token module generates both files.
