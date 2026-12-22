# Migration oracle

Issue #43 captures the current Convex data and observable Expo/web behavior for the native and Rust migration. This is comparison evidence, **not** a v1 API design. It does not change production data, implement a client, or resolve open mobile issues.

The source behavior was reviewed at base commit `f0e92cd9f02e57a77eb56a60eed151012385d4c2`. Production data was exported twice on 2026-12-21; the two normalized exports were byte-for-byte identical.

## Golden data

| Artifact                                                             | Contents                                                                                                   |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `packages/backend/test/fixtures/migration-oracle/production.json`    | Every production Pokédex entry, Pokémon, Species, referenced Evolution Chain, and Type                     |
| `packages/backend/test/fixtures/migration-oracle/focused-cases.json` | Full focused records for #1, #25, #133, and #1025, their referenced Types, and an absent-record query case |
| `packages/backend/test/fixtures/migration-oracle/manifest.json`      | Collection counts, byte counts, and normalized SHA-256 hashes                                              |
| `packages/backend/scripts/export-migration-oracle.ts`                | Read-only exporter, relationship validation, focused-case derivation, canonical JSON writer                |
| `packages/backend/test/migration-oracle.test.ts`                     | Completeness, reference, normalization, focused-case, and hash checks                                      |

### Captured counts and hashes

| Collection                         | Count |
| ---------------------------------- | ----: |
| Pokédex entries                    | 1,025 |
| Pokémon                            | 1,025 |
| Species                            | 1,025 |
| Referenced Evolution Chains        |   540 |
| Types                              |    18 |
| Evolution stages across all chains | 1,025 |
| Focused Pokémon cases              |     4 |

| Normalized file      |     Bytes | SHA-256                                                            |
| -------------------- | --------: | ------------------------------------------------------------------ |
| `production.json`    | 1,730,519 | `0b33047f392db9c1ecefeae72e5ae04cfaa0eab23ac83f46e695832318d39252` |
| `focused-cases.json` |    14,913 | `4d4932f6afd0125258dd3e582d62560a06e78c5c42ab872a5e952126c1da2d56` |

The manifest itself is not self-hashed. Its captured SHA-256 is `9aec3285de9acd844516f18b052a19438b5c8dee1612dd9b388cdefd5378e1e3`.

### Exact export procedure

From `packages/backend` in this worktree:

```sh
bun run ./scripts/export-migration-oracle.ts
bun run ./scripts/export-migration-oracle.ts --output /tmp/simpledex-migration-oracle-repeat

diff -u test/fixtures/migration-oracle/production.json \
  /tmp/simpledex-migration-oracle-repeat/production.json
diff -u test/fixtures/migration-oracle/focused-cases.json \
  /tmp/simpledex-migration-oracle-repeat/focused-cases.json
diff -u test/fixtures/migration-oracle/manifest.json \
  /tmp/simpledex-migration-oracle-repeat/manifest.json

bun run test -- migration-oracle.test.ts
jq empty test/fixtures/migration-oracle/*.json
sha256sum test/fixtures/migration-oracle/*.json
```

The exporter posts to `https://adept-labrador-868.convex.cloud/api/query`. HTTP POST is only the Convex query transport; every invoked function is a public read-only query in `packages/backend/convex/pokemon.ts`. It needs no deploy key and has no mutation, internal-function, Sync, deployment, or PokeAPI code path.

One export makes 2,595 successful query calls:

| Query                   |     Calls | Purpose                                                         |
| ----------------------- | --------: | --------------------------------------------------------------- |
| `pokemon:pokedex`       |         1 | All 1,025 Pokédex entries                                       |
| `pokemon:listTypes`     |         1 | All 18 stored Types and damage relations                        |
| `pokemon:getById`       | 1,025 + 1 | Every Pokémon #1–#1025, plus absent #1026                       |
| `pokemon:getSpecies`    | 1,025 + 1 | Every Species #1–#1025, plus absent #1026                       |
| `pokemon:getEvolutions` |   540 + 1 | One representative for each referenced chain, plus absent #1026 |

Requests run at most eight at a time. Transient network errors, HTTP 429, and HTTP 5xx responses are retried up to four attempts; other failures stop the export. The exporter requires every #1–#1025 Pokémon and Species to exist, checks unique and contiguous Pokédex numbers, and validates every Pokémon → Species, Species → Evolution Chain, Pokémon → Type, Pokédex projection, Evolution Stage → Pokémon and parent-stage reference, and Type damage-relation reference. A missing referenced chain fails rather than becoming an empty fixture.

### Normalization and deterministic ordering

- Explicit Zod schemas retain the current stable domain fields and discard Convex document metadata, including `_id` and `_creationTime`. The checked-in JSON contains neither key.
- Top-level collections are sorted numerically by `id`: `pokedexEntries`, `pokemon`, `species`, `evolutionChains`, and `types`.
- Array order inside records is semantic and is preserved: Pokédex/Pokémon Type order, stats, abilities, Evolution Stages, and Type damage-relation lists are **not** sorted.
- Object keys are recursively sorted lexicographically. Files are UTF-8 JSON with two-space indentation and one trailing newline. JSON numbers use their normal JSON representation, so a transport value such as `1.0` is written as `1`.
- No capture timestamp, Convex deployment id, request order, or concurrency detail is included in the data files. Hashes are SHA-256 over the exact normalized file bytes, including the trailing newline.
- `artwork`, `species.evolutionChainId`, `habitat`, `color`, Evolution Stage `from`, and `method` are optional. When absent, their keys are omitted; they are not converted to `null` or empty strings. In this capture, 639 Species omit `habitat`; all Species include `color` and an Evolution Chain reference, and all Pokémon include `artwork`.
- A required Pokémon, Species, or referenced Evolution Chain returned as `null` aborts the export. JSON `null` is deliberately retained in the separate absent-query case to distinguish “no such record” from an omitted optional field.

The public queries do not provide a cross-query transactional snapshot. Repeating the complete procedure and obtaining identical bytes is the consistency evidence; it does not prove that production could not change during a future export. A later Rust comparison must use the same collection ordering, optional-field handling, array ordering, canonical JSON encoding, and hash input.

### Focused Evolution Chain cases

| Case            | Shape                         | Preserved expectation                                                                               |
| --------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| #1 Bulbasaur    | Linear                        | Chain #1 stages #1 → #2 → #3; methods `Level 16`, `Level 32`                                        |
| #25 Pikachu     | Baby                          | Chain #10 stages #172 Pichu → #25 Pikachu → #26 Raichu; `High friendship`, then `Use Thunder Stone` |
| #133 Eevee      | Branching                     | Chain #67 has nine stages; eight direct branches from #133, with their distinct methods             |
| #1025 Pecharunt | Single-stage                  | Production has chain #549 containing only #1025; the UI says `Does not evolve.`                     |
| #1026 query     | Absent records / absent chain | Pokémon, Species, and Evolutions queries all return `null`; no fixture record is invented           |

The issue names #1025 alongside absent Evolution Chains, but current production and the recorded PokeAPI fixture both give Pecharunt a single-stage chain. The oracle preserves that fact rather than changing it to match the wording. The additional #1026 query covers genuinely absent Evolution Chain behavior. No production Species currently omits `evolutionChainId`.

## Current product behavior

These cases describe current behavior to preserve, not proposed native visual design. Native accessibility and interaction conventions may differ as allowed by map #41.

### List, search, and filtering

- **Mobile list:** one unpaginated, numerically ordered, single-column virtualized list. Each row shows three-digit-or-longer formatted Pokédex number, capitalized name, Type badges, and 64-point artwork. Header buttons open About and Filters. Search remains in the header on every platform; the Filters button shows a destructive-color dot and an accessibility value with the active filter count. Evidence: `apps/mobile/src/app/index.tsx`, `apps/mobile/src/components/pokedex-list.tsx`, and the list/search screenshots below.
- **Web list:** responsive virtualized grid (2 / 3 / 4 columns at mobile / tablet / desktop widths), with artwork, formatted number, capitalized name, and Type badges. Only rows near the viewport are in the DOM. Evidence: `apps/web/src/components/pokedex-grid.tsx`, `apps/web-e2e/tests/home.spec.ts` (`renders only the Pokédex entries near the viewport`).
- **Search semantics:** trim surrounding whitespace; match a case-insensitive name substring, or an exact Pokédex number written as `25`, `025`, or `#25`. Numeric queries are not prefix matches. Evidence: `packages/pokedex/src/filter.ts` and `packages/pokedex/test/filter.test.ts`.
- **Filter semantics:** search, one Type, and one Generation combine with AND. Filtering is local over the whole Pokédex (ADR-0002). Mobile presents Type badges and Generation pills in a bottom sheet; web presents a Generation select and Type buttons. On mobile, Clear all resets query, Type, and Generation together. Mobile attempts to return results to the top on each change; web stores filters in URL search parameters and preserves them when going Back from detail. Evidence: `apps/mobile/test/pokedex-screen.test.tsx`, `apps/web-e2e/tests/home.spec.ts`, and `apps/web/src/routes/index.tsx`.
- **No matches:** mobile says `No Pokémon found` and offers `Clear all`; web says `No Pokemon found`. An exact `missingno` query, ignoring case and surrounding whitespace, instead shows the MissingNo image and `MissingNo is not in this Pokédex`. Evidence: `apps/mobile/test/pokedex-screen.test.tsx`, `apps/web/src/test/missingno.test.tsx`.

### Pokémon detail and Evolution Chains

- Detail shows formatted number, capitalized name, Type badges, large official artwork with sprite fallback, Height in metres, Weight in kilograms, Habitat, Color, Abilities (hidden Ability italic and labelled), Base Stats with values and bars capped at 100%, and Evolutions.
- Mobile uses one scrolling column with two facts per row and a header titled with the Pokédex number. Web uses a card, four facts on wider screens, Back, and Previous/Next within #1–#1025; Back restores list filters and scroll context where browser history permits.
- Evolutions show what the current Pokémon evolves from and into, including methods, followed by the whole chain. Other stages link to their detail; the current stage is selected/ringed. A single-stage chain says `Does not evolve.` A `null` Evolution query hides the Evolutions section rather than claiming that an absent record is single-stage. Evidence: `apps/mobile/test/pokemon-screen.test.tsx`, `apps/web/src/test/evolutions.test.tsx`, `apps/web-e2e/tests/pokemon.spec.ts`, and `packages/pokedex/src/evolutions.ts`.
- Missing or broken artwork uses an information-icon placeholder at the same dimensions. Normal mobile artwork is disk-cached; web images lazy-load. Evidence: `apps/mobile/test/pokemon-image.test.tsx` and `apps/web/src/test/pokemon-image.test.tsx`.

### About and theme

- **Mobile About:** reached from the Pokédex info button; contains About, PokeAPI credit, Developer link, Theme, and Privacy cards. Light / Dark / System is a segmented single-choice control. System follows the device until a choice is saved; the choice is stored in the Expo SQLite key-value store and restored before the first root render. Evidence: `apps/mobile/test/about-screen.test.tsx` and `apps/mobile/store/screenshots/ios/raw/03-about.png`.
- **Web About/theme:** About is linked in the sticky header. The header theme menu offers Light, Dark, and System. System reacts to OS color-scheme changes; an explicit choice overrides the OS and persists across reloads under `vite-ui-theme`. Evidence: `apps/web/src/components/mode-toggle.tsx` and `apps/web-e2e/tests/theme.spec.ts`.

### Loading, empty, MissingNo, and errors

- Pokédex, Pokémon detail, and Evolution Chain loading use layout-shaped muted skeletons, not `Loading…` text. They pulse when motion is allowed and are static with reduced motion. Evidence: `apps/mobile/test/loading-skeleton.test.tsx`, `apps/mobile/test/pokemon-screen.test.tsx`, `apps/web/src/test/loading-skeleton.test.tsx`, and `apps/web/src/test/loading-states.test.tsx`.
- Unknown Pokémon and malformed mobile detail ids show MissingNo and `Pokémon not found` / `Pokemon not found`. Unknown routes show MissingNo, `Page not found`, and a `Back to Pokédex` action. Render errors show MissingNo, `Something went wrong`, a brief retry description, the selectable underlying error message, and `Try again`; retry remounts/resets the failed route. Evidence: `apps/mobile/test/missingno-states.test.tsx`, `apps/mobile/test/pokemon-screen.test.tsx`, and `apps/web/src/test/missingno.test.tsx`.

### Offline behavior

Offline persistence is mobile-specific and must not be replaced with a loading-only interpretation:

- Every successful cached query is stored by query name plus JSON arguments in the Expo SQLite key-value store. Previously viewed Pokédex and detail data renders immediately from cache and remains available if the Convex result disappears while offline.
- With no cached Pokédex, mobile says `SimpleDex needs a connection to load the Pokédex`. With no cached Pokémon it says `SimpleDex needs a connection to load this Pokémon`.
- If Pokémon detail is available but Species is not, Habitat and Color read `Offline`; if the Evolution Chain is unavailable it says `Evolutions need a connection to load`. While the first connection is still opening and nothing is cached, the UI remains in loading rather than prematurely reporting offline.
- Evidence: `apps/mobile/src/lib/use-cached-query.ts`, `apps/mobile/test/use-cached-query.test.tsx`, `apps/mobile/test/pokedex-screen.test.tsx`, and `apps/mobile/test/pokemon-screen.test.tsx`. No mobile cache semantics are asserted for web.

### Screenshot mode

- Screenshot mode is enabled only in a development build started with `EXPO_PUBLIC_SCREENSHOT_MODE=1`; preview and production builds ignore it. Start Metro with `--clear`, and restart without the variable (again with `--clear`) to restore sharp artwork.
- Each artwork image is hidden until loaded and its source width is known, then blurred inside a circular clipped container by one third of its source width. This avoids a sharp first frame and scales blur between sprites and official artwork. iOS halves Expo Image's blur radius; Android caps it at 25, so outlines can remain sharper and need visual review.
- Evidence: `apps/mobile/src/lib/screenshot-mode.ts`, `apps/mobile/src/components/pokemon-image.tsx`, `apps/mobile/test/pokemon-image.test.tsx`, and `apps/mobile/README.md` (`Store screenshots`). There is no equivalent web screenshot mode.

### Existing visual evidence

The checked-in iOS raw screenshots are dark-theme, screenshot-mode examples at 1206 × 2622 pixels. They are existing evidence, not newly captured on Linux.

| Behavior                           | Path                                                               | SHA-256                                                            |
| ---------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| List                               | `apps/mobile/store/screenshots/ios/raw/01-pokedex-list.png`        | `7d8bb52e93a4446593eb2d57c6b15222e4c35ac3174b57da33f05a7be10f8300` |
| Search                             | `apps/mobile/store/screenshots/ios/raw/02-search.png`              | `99356eee2ab3b49b93603ee01964f253d80966d59229e4b2365f2738933c56b2` |
| About / System theme               | `apps/mobile/store/screenshots/ios/raw/03-about.png`               | `90e3bf8e03e73047f9e21d322ee3d3bd508f096f9832d23a2d3e28138c7efb9d` |
| Combined Type / Generation filters | `apps/mobile/store/screenshots/ios/raw/04-filters.png`             | `15b0737dad5c5ded76873630ee398e80c655b6c840ac7c4e5ad16ec6bb5b04ae` |
| Detail                             | `apps/mobile/store/screenshots/ios/raw/05-detail.png`              | `19f4e58e015eb620fc77e87af2077ab0650f0e041a21928c1c573416c46f2849` |
| Stats and Abilities                | `apps/mobile/store/screenshots/ios/raw/06-stats-and-abilities.png` | `9411501c218703a205abc3a52500b9833bdc19ade85166871d1e52982ccb933b` |
| Branching Evolution Chain          | `apps/mobile/store/screenshots/ios/raw/07-evolution-chain.png`     | `698ddd06f890259c28ad57e85378c6e5c6f558db1a158461b5cf6a26b59bec86` |

Framed variants at both 1206 × 2622 and 1290 × 2796, plus `raw/spare/extra-filters-unselected.png`, remain under `apps/mobile/store/screenshots/ios/` for additional visual comparison.

## Open-issue regression cases

These are acceptance evidence for later implementations only. This ticket does not fix, close, or supersede #19, #25, or #33.

### REG-019 — About header theme lag (#19)

1. On iOS 26, enable **Reduce Transparency** and open About over the transparent native header.
2. Choose Light, Dark, and System in turn, including the first change after opening the screen.
3. Current defect: the native back button and title do not take the new colors on the first change; later changes apply the previous theme. Reopening About temporarily shows the correct palette.
4. Regression expectation: header title and back button update atomically with the selected theme on the first change, with no regression on Android or earlier iOS. Also change the device appearance while System is selected and About remains open.

Current root-cause evidence points to `react-native-screens` with iOS 26's transparent header over a ScrollView and Reduce Transparency, tracked upstream as `software-mansion/react-native-screens#5166`. Existing component tests verify the JS theme but cannot certify the native header.

### REG-025 — Search result hidden after query change (#25)

1. Open the mobile Pokédex and scroll the list away from its initial position.
2. Search `2`, then change the query to `25`.
3. Current reported defect: the list can look empty because Pikachu is behind/above the header. Dismissing the keyboard does not reveal it; tapping the scrollable area re-clamps the list and reveals it.
4. Regression expectation: every query, Type, Generation, and Clear all change places the first result fully below the header without a tap. Repeat after a long scroll, with the keyboard open and dismissed, and on both platforms.

The suspected cause is scrolling to offset `0` before results shrink while iOS automatic content inset makes the true top a negative offset. This is not yet platform-confirmed. The existing Jest `returns the list to the top` cases only prove a scroll request; they do not prove native inset/clamping behavior.

### REG-033 — Search toolbar stranded on detail (#33)

1. Current behavior keeps search in the header through `allowToolbarIntegration={false}`; do not assume bottom-toolbar search is present in the golden screenshots.
2. If bottom-toolbar integration is restored on iOS, push a Pokémon detail, push multiple Evolution Chain stages, and navigate Back repeatedly.
3. Regression expectation: no empty or obstructive toolbar remains on any detail screen; search returns on the Pokédex after every pop; the entire Evolution Chain can scroll into view; Android behavior remains unchanged.
4. Retain the original regression from #20 as part of this case rather than testing only the initial list.

Evidence is in #33, `apps/mobile/src/app/index.tsx`, and the header-search screenshots. No toolbar behavior is changed by this oracle.

## Linux evidence gaps

- No iOS simulator is available on Linux. No new iOS screenshots, native theme-header evidence, content-inset observation, toolbar lifecycle evidence, or Liquid Glass/Reduce Transparency evidence was collected. The checked-in iOS screenshots and issue reports are the evidence for those behaviors; #19 and #25 still require physical-device confirmation as described above.
- No Android emulator was running (`adb devices -l` returned no devices), so no new Android screenshots, offline airplane-mode run, accessibility-tree capture, or Android blur review was collected. Android assertions here come from source and Jest tests, not a new device run.
- Loading, error, MissingNo, offline-cache, and theme behavior is captured by component tests; these tests do not supply pixel-level or native-header screenshots.
- No web offline-cache guarantee is inferred from the mobile oracle. No new web visual screenshot set was needed to establish the source/test behavior recorded above.
- The existing screenshots' original capture dates and device OS versions are not recorded in the repository. They prove the checked-in visual examples, not a fresh 2026-12-21 device run.
