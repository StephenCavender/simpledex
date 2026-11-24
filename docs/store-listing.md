# Store listing

Copy for the App Store and Google Play listings (#15). Paste it into App Store Connect and the Play Console; this file is the source of truth, so change it here first. Character limits are each store's; counts were checked when the copy was written.

## Rules for every field

- Pokémon names and "Pokémon" may appear in the description, used to say what the app covers, with the unofficial notice. Keep them out of the subtitle, keywords, short description, icon, and screenshots (`docs/research/pokemon-ip.md`: Apple 2.3.7 and 5.2, Play's IP policy).
- Screenshots and previews must not show recognisable Pokémon artwork. Take them in screenshot mode (`apps/mobile/README.md`, "Store screenshots").
- Describe only what the app does today.

## App Store (App Store Connect)

The listing continues the earlier app's App Store Connect record (`ascAppId` 1570043348), which already has users. "SimpleDex" is taken on the App Store, so its store name is **Simple-Dex**; the name under the icon stays SimpleDex (`app.json`).

Version 3.0.0 replaces the record's unsubmitted 2.0.1: App Store Connect allows only one version in progress, so rename 2.0.1 to 3.0.0 rather than adding a version.

| Field              | Value                                      |
| ------------------ | ------------------------------------------ |
| Name (30)          | Simple-Dex                                 |
| Subtitle (30)      | Stats, types & evolutions                  |
| Primary category   | Reference                                  |
| Secondary category | Entertainment                              |
| Price              | Free                                       |
| Copyright          | 2026 Stephen Cavender                      |
| Privacy Policy URL | https://mkt.simpledex.cavender.dev/privacy |
| Support URL        | https://mkt.simpledex.cavender.dev         |
| Marketing URL      | https://mkt.simpledex.cavender.dev         |

### Promotional text (170)

Look up any entry from #001 to #1025. Search by name or number, filter by type and generation, and keep everything you've looked up available offline.

### Keywords (100 bytes, comma-separated, no spaces)

```
dex,reference,stats,evolution,types,abilities,generation,offline,lookup,guide,creature,monster,chart
```

### Description (4000)

```
SimpleDex is a fast, no-nonsense reference for Pokémon. Open it, find the one you're thinking of, and get the facts.

THE WHOLE NATIONAL POKÉDEX
Scroll every entry from #001 to #1025 in one smooth list, from Generation I to Generation IX.

FIND ANY POKÉMON IN SECONDS
• Search by name, or by number: 25, 025, and #25 all work
• Filter by Type and by Generation, and combine filters with your search
• Clear everything in one tap

EVERYTHING ON ONE SCREEN
• Large artwork, Types, height, and weight
• Abilities, including hidden abilities
• Base stats
• Habitat and color
• The full Evolution Chain: tap any stage to jump to it

WORKS OFFLINE
Anything you've opened stays available without a connection, artwork included, so it still works on a train or a plane.

MADE TO FIT YOUR PHONE
• Follows your device's light or dark mode, or choose Light or Dark yourself
• Native navigation and gestures

NO ACCOUNTS, NO ADS, NO TRACKING
SimpleDex never asks who you are. There are no ads, no analytics, and no in-app purchases.

Data comes from PokeAPI, the open community Pokémon database.

SimpleDex is an unofficial fan app. It isn't affiliated with, endorsed by, or sponsored by Nintendo, Game Freak, Creatures, or The Pokémon Company. Pokémon and Pokémon character names are trademarks of Nintendo.
```

### What's New in This Version (3.0.0)

```
SimpleDex is back, rebuilt from the ground up:
• The whole National Pokédex, #001 to #1025
• Search by name or number, and filter by Type and Generation
• Stats, abilities, and Evolution Chains for every Pokémon
• Works offline for anything you've looked up
• Light and dark mode
```

### App Review notes

```
SimpleDex has no login, accounts, or in-app purchases; every feature is available on launch.

It is a reference app: Pokédex data comes from PokeAPI (https://pokeapi.co), an open community database, and is served from the app's own backend. Artwork is loaded from PokeAPI's public sprite repository. The app states that it is an unofficial fan app, not affiliated with Nintendo, Game Freak, Creatures, or The Pokémon Company, in this description and in its Terms (https://mkt.simpledex.cavender.dev/terms).

To try it: search for "pikachu" or "25", tap the result, then tap a stage in its Evolution Chain. The filter button (top right) filters by Type and Generation; the info button (top left) opens About, with the Light / Dark / System theme setting.
```

### App Privacy

Answer from the privacy policy (`apps/marketing/src/privacy.njk`). SimpleDex collects no personal data and does no tracking. The one item to decide is EAS Update: each update check sends a random installation ID and the app version to Expo, which keeps them to deliver updates and count installs per update. Read Expo's guidance at https://expo.dev/privacy-explained before answering:

- If that counts as not collected (not linked to the user, only used to deliver the update): **Data Not Collected**.
- Otherwise: **Usage Data → Product Interaction** or **Diagnostics → Other Diagnostic Data**, used for **App Functionality**, **not linked** to the user, **not used for tracking**.

### Age rating

Answer **None** or **No** to every question, including unrestricted web access (links open in the browser, not inside the app). Expected rating: 4+.

### Screenshots

Required sizes, from screenshot mode: iPhone 6.3" (1206 × 2622) and iPhone 6.9" (1290 × 2796; 6.5" is only needed without 6.9"). Checked against Apple's screenshot specifications in November 2026.

The app is iPhone only (`supportsTablet` is off, as for 2.0.0), so no iPad screenshots are needed.

The raw captures (iPhone 16 Pro, 1206 × 2622, dark theme, screenshot mode) are in `apps/mobile/store/screenshots/ios/raw/`, numbered in listing order: the Pokédex list; a name search for "char"; About with the theme picker and privacy note (third, so "no accounts, no ads, no tracking" shows early); the filter sheet with a Type and a Generation chosen; Charmander's detail screen; its stats and abilities; Eevee's Evolution Chain. `raw/spare/extra-filters-unselected.png` is a spare. Retake a screen when its UI changes, or all of them if a store rejects the blurred artwork and screenshot mode switches to Type-coloured circles.

The framed exports in `apps/mobile/store/screenshots/ios/framed/` are made with [Open Screenshot Generator](https://github.com/dotnetdreamer/open-screenshot-generator) (`osg`), pinned to 1.0.11, from the `lingua-learn` template. `apps/mobile/store/osg/osg.config.json` sets the input and output folders and the two sizes; `apps/mobile/store/osg/project.json` is the design, with the captures embedded and the captions set. To re-render after retaking a capture, from `apps/mobile/store/`:

```sh
export OSG_CONFIG=$PWD/osg/osg.config.json
npx open-screenshot-generator@1.0.11 fill --force --template template_lingua-learn  # only after retaking captures; resets captions
npx open-screenshot-generator@1.0.11 render
npx open-screenshot-generator@1.0.11 verify --strict
```

`fill --force` rebuilds the project from the template, so set the captions again afterwards (headline, then subtitle where the board has one):

1. Every / species, one fast list
2. Find any by / name or number; Results as you type
3. No accounts. No ads. / No tracking.; Open it and start looking things up
4. Filter by / Type and Generation
5. Everything at a glance; Height, weight, habitat and more
6. Base stats / and abilities; All six stats, charted
7. Follow every / Evolution Chain

The boards are named `list`, `search`, `about`, `filters`, `detail`, `stats-and-abilities` and `evolution-chain`, which names the exports. Edit captions in `project.json` (each text element's `content`), not with `osg edit`: in 1.0.11 `edit` reports success without applying the change and replaces the embedded captures with references it then loses. Paths in the config resolve from `osg/`, and `OSG_CONFIG` has to be absolute, because the CLI otherwise looks in `apps/mobile/`. Captions must not name Pokémon (see the rules at the top).

## Google Play (Play Console)

| Field                  | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| App name (30)          | SimpleDex                                                              |
| Short description (80) | Fast reference: stats, types, abilities & evolutions. Offline, no ads. |
| Category               | Books & Reference                                                      |
| Contact email          | simpledex@cavender.dev                                                 |
| Website                | https://mkt.simpledex.cavender.dev                                     |
| Privacy policy         | https://mkt.simpledex.cavender.dev/privacy                             |

Full description (4000): the App Store description above.

Graphics: a 512 × 512 icon (from `packages/brand`), a 1024 × 500 feature graphic without Pokémon artwork, and at least two phone screenshots from screenshot mode.

Forms: Data safety answers match App Privacy above; content rating (IARC) answers are all "No"; no ads; target audience 13+ unless you want the Families policy requirements; app access is "All functionality is available without special access".
