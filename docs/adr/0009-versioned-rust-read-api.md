# Serve native and web clients through a versioned Rust read API

Status: accepted (target architecture; not yet implemented)

The current React web and Expo mobile apps read Convex queries, and the current internal Sync writes Convex tables. The approved target is one Rust backend for native and web clients: a read-only, versioned `/v1` JSON API built with Axum and Tokio, SQLx with SQLite for storage, and a Clap CLI for administration and PokeAPI Sync. This records the target direction only; it does not claim that a Rust service, migration, or Convex retirement has already happened.

The React web app and Eleventy marketing site remain part of the product. The web app will migrate to the same Rust API so Convex does not become a second permanent backend, while the marketing site remains a static Eleventy app.

## Considered Options

- **Keep Convex permanently alongside a native-only Rust service.** Rejected: two durable sources of backend behavior and Sync semantics would create an ongoing parity and operations burden. Convex remains necessary during migration, not as the target architecture.
- **Proxy PokeAPI on client reads.** Rejected. SimpleDex's Sync boundary remains: reads never call PokeAPI, so request latency and availability do not depend on PokeAPI and clients receive the validated SimpleDex projection.
- **Start with PostgreSQL and a distributed deployment.** Rejected as premature. The bounded, read-mostly dataset fits SQLite and a single-node initial deployment without committing to a database server or distributed operation before measurements justify them.

## API and data decisions

- The public API is read-only JSON under `/v1`. Its OpenAPI contract and golden behavior cases must preserve the product-visible data and behavior currently supplied by Convex, including Pokédex entries, Pokémon details, Species and Evolution Chain data, Types, and not-found behavior. Compatible changes stay within `/v1`; breaking changes require a new API version rather than silently changing existing clients' responses.
- ADR-0002 remains in force: the API supplies the whole Pokédex projection and clients perform search, Type, and Generation filtering locally. Detail records remain separate from the Pokédex entry projection. API versioning and snapshots do not introduce server-side filter pagination.
- The API provides a versioned full snapshot with ETag support. Native clients can conditionally fetch the complete dataset and atomically replace local storage, with a bundled seed snapshot for first launch and offline use as described in ADR-0008. Initial distribution uses full snapshots rather than requiring a delta protocol; artwork URLs still refer to remotely cached artwork.
- The Clap CLI owns administrative operation and the Rust port of PokeAPI Sync. Sync copies Pokémon, Species, Evolution Chains, and Types into SQLite and is never work performed by a public read request. Administrative Sync is not exposed as a public unauthenticated mutation.
- The Rust Sync must preserve current replacement, selection, ordering, mapping, and cleanup semantics and prove semantic parity against Convex for every stored record before cutover. Golden fixtures and complete data comparison are migration gates, not optional tests of only sample screens.

## Deployment and migration consequences

- Initial production operation is one read-mostly Rust node with SQLite. PostgreSQL is behind an explicit gate: reconsider it only when measured requirements demonstrate a need that SQLite and the single-node design cannot meet, such as sustained write concurrency, durability, or operational requirements. Production hosting, deployment mechanics, backup destination, alert thresholds, and performance budgets remain open operational decisions.
- API compatibility means a documented, versioned contract and parity of product behavior, not emulation of Convex's private wire protocol. Existing installed Expo binaries cannot be assumed to understand `/v1`; they remain legacy Convex clients until users upgrade. Native and web cutovers therefore require staged coexistence rather than an atomic backend switch.
- Before web cutover, the Rust deployment must pass contract and complete Sync parity checks and operate as an observed shadow deployment. The React web app then migrates to `/v1`, and native rollout proceeds through signed release candidates under ADR-0008. Neither step is evidence that the other has already completed.
- Convex, Expo, and EAS retirement is based on observed clients, not elapsed time or the mere presence of a Rust deployment. Measure actual legacy Expo and web traffic, support those clients through an explicitly managed compatibility window, and retire legacy infrastructure only when observed usage permits. The length of that window and the final retirement threshold remain human release decisions; no fixed date or zero-usage assumption is made here.
