/**
 * Export the production migration oracle through SimpleDex's public, read-only
 * Convex queries. This script has no mutation or Sync code path.
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { generationOf, MAX_POKEDEX_NUMBER } from "../convex/generations";

const PRODUCTION_URL = "https://adept-labrador-868.convex.cloud/api/query";
const DEFAULT_OUTPUT = resolve(
  fileURLToPath(new URL("..", import.meta.url)),
  "test/fixtures/migration-oracle",
);
const CONCURRENCY = 8;

const pokedexEntrySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  types: z.array(z.string()),
  image: z.string(),
  generation: z.number().int(),
});

const pokemonSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  types: z.array(z.string()),
  sprite: z.string(),
  artwork: z.string().optional(),
  height: z.number(),
  weight: z.number(),
  stats: z.array(z.object({ name: z.string(), value: z.number() })),
  abilities: z.array(z.object({ name: z.string(), isHidden: z.boolean() })),
  speciesId: z.number().int(),
});

const speciesSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  evolutionChainId: z.number().int().optional(),
  habitat: z.string().optional(),
  color: z.string().optional(),
});

const evolutionStageSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  sprite: z.string(),
  from: z.number().int().optional(),
  method: z.string().optional(),
});

const typeSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  damageRelations: z.object({
    doubleDamageFrom: z.array(z.string()),
    doubleDamageTo: z.array(z.string()),
    halfDamageFrom: z.array(z.string()),
    halfDamageTo: z.array(z.string()),
    noDamageFrom: z.array(z.string()),
    noDamageTo: z.array(z.string()),
  }),
});

type PokedexEntry = z.infer<typeof pokedexEntrySchema>;
type Pokemon = z.infer<typeof pokemonSchema>;
type Species = z.infer<typeof speciesSchema>;
type EvolutionStage = z.infer<typeof evolutionStageSchema>;
type PokemonType = z.infer<typeof typeSchema>;

type EvolutionChain = {
  id: number;
  stages: EvolutionStage[];
};

type ProductionOracle = {
  pokedexEntries: PokedexEntry[];
  pokemon: Pokemon[];
  species: Species[];
  evolutionChains: EvolutionChain[];
  types: PokemonType[];
};

type FocusedCase = {
  pokedexNumber: number;
  characteristic: "linear" | "baby" | "branching" | "single-stage";
  pokedexEntry: PokedexEntry;
  pokemon: Pokemon;
  species: Species;
  evolutionChain: EvolutionChain;
  types: PokemonType[];
};

const characteristics = new Map<number, FocusedCase["characteristic"]>([
  [1, "linear"],
  [25, "baby"],
  [133, "branching"],
  [1025, "single-stage"],
]);

async function query(path: string, args: Record<string, number>): Promise<unknown> {
  const envelopeSchema = z.object({
    status: z.string(),
    value: z.unknown().optional(),
    errorMessage: z.string().optional(),
  });

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(PRODUCTION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, args }),
      });
      if (!response.ok) {
        if (response.status !== 429 && response.status < 500) {
          throw new Error(`${path} returned HTTP ${response.status}`);
        }
        throw new Error(`Retryable HTTP ${response.status}`);
      }
      const envelope = envelopeSchema.parse(await response.json());
      if (envelope.status !== "success") {
        throw new Error(`${path} failed: ${envelope.errorMessage ?? envelope.status}`);
      }
      return envelope.value;
    } catch (error) {
      if (attempt === 4 || (error instanceof Error && error.message.startsWith("pokemon:"))) {
        throw new Error(`Unable to export ${path} ${JSON.stringify(args)}`, { cause: error });
      }
      await new Promise((resolveDelay) => setTimeout(resolveDelay, attempt * 250));
    }
  }
  throw new Error("Unreachable query retry state");
}

async function mapConcurrent<T, U>(
  values: readonly T[],
  fn: (value: T) => Promise<U>,
): Promise<U[]> {
  const results: U[] = [];
  results.length = values.length;
  let next = 0;
  async function worker(): Promise<void> {
    while (next < values.length) {
      const index = next++;
      const value = values[index];
      if (value !== undefined) results[index] = await fn(value);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, values.length) }, worker));
  return results;
}

function byId<T extends { id: number }>(left: T, right: T): number {
  return left.id - right.id;
}

function requireRecord<T>(value: T | null, description: string): T {
  if (value === null) throw new Error(`Production is missing ${description}`);
  return value;
}

async function exportProduction(): Promise<ProductionOracle> {
  const [pokedexEntries, types] = await Promise.all([
    query("pokemon:pokedex", {}).then((value) => z.array(pokedexEntrySchema).parse(value)),
    query("pokemon:listTypes", {}).then((value) => z.array(typeSchema).parse(value)),
  ]);
  const numbers = Array.from({ length: MAX_POKEDEX_NUMBER }, (_, index) => index + 1);
  const pokemon = await mapConcurrent(numbers, async (id) =>
    requireRecord(
      pokemonSchema.nullable().parse(await query("pokemon:getById", { id })),
      `Pokémon #${id}`,
    ),
  );
  console.log(`Exported ${pokemon.length} Pokémon`);
  const species = await mapConcurrent(numbers, async (id) =>
    requireRecord(
      speciesSchema.nullable().parse(await query("pokemon:getSpecies", { id })),
      `Species #${id}`,
    ),
  );
  console.log(`Exported ${species.length} Species`);

  const chainRepresentatives = new Map<number, number>();
  for (const item of species) {
    if (item.evolutionChainId !== undefined && !chainRepresentatives.has(item.evolutionChainId)) {
      chainRepresentatives.set(item.evolutionChainId, item.id);
    }
  }
  const evolutionChains = await mapConcurrent(
    [...chainRepresentatives].sort(([left], [right]) => left - right),
    async ([id, pokedexNumber]): Promise<EvolutionChain> => ({
      id,
      stages: requireRecord(
        z
          .array(evolutionStageSchema)
          .nullable()
          .parse(await query("pokemon:getEvolutions", { pokemon: pokedexNumber })),
        `Evolution Chain #${id}`,
      ),
    }),
  );
  console.log(`Exported ${evolutionChains.length} Evolution Chains and ${types.length} Types`);

  return {
    pokedexEntries: pokedexEntries.sort(byId),
    pokemon: pokemon.sort(byId),
    species: species.sort(byId),
    evolutionChains: evolutionChains.sort(byId),
    types: types.sort(byId),
  };
}

function validateProduction(oracle: ProductionOracle): void {
  const expectedNumbers = Array.from({ length: MAX_POKEDEX_NUMBER }, (_, index) => index + 1);
  for (const [collection, values] of [
    ["Pokédex entries", oracle.pokedexEntries],
    ["Pokémon", oracle.pokemon],
    ["Species", oracle.species],
  ] as const) {
    if (values.length !== MAX_POKEDEX_NUMBER || values.some((value, i) => value.id !== i + 1)) {
      throw new Error(`${collection} must contain exactly #1–#${MAX_POKEDEX_NUMBER} in order`);
    }
  }

  const pokemonById = new Map(oracle.pokemon.map((item) => [item.id, item]));
  const speciesById = new Map(oracle.species.map((item) => [item.id, item]));
  const chainsById = new Map(oracle.evolutionChains.map((item) => [item.id, item]));
  const typesById = new Map(oracle.types.map((item) => [item.id, item]));
  const typesByName = new Map(oracle.types.map((item) => [item.name, item]));
  if (pokemonById.size !== expectedNumbers.length || speciesById.size !== expectedNumbers.length) {
    throw new Error("Duplicate Pokémon or Species ids");
  }
  if (
    chainsById.size !== oracle.evolutionChains.length ||
    typesById.size !== oracle.types.length ||
    typesByName.size !== oracle.types.length
  ) {
    throw new Error("Duplicate Evolution Chain ids, Type ids, or Type names");
  }

  for (const entry of oracle.pokedexEntries) {
    const pokemon = pokemonById.get(entry.id);
    if (!pokemon) throw new Error(`No Pokémon for Pokédex entry #${entry.id}`);
    const expected = {
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.types,
      image: pokemon.artwork ?? pokemon.sprite,
      generation: generationOf(pokemon.id),
    };
    if (JSON.stringify(entry) !== JSON.stringify(expected)) {
      throw new Error(`Pokédex entry #${entry.id} differs from its Pokémon projection`);
    }
  }
  for (const pokemon of oracle.pokemon) {
    if (!speciesById.has(pokemon.speciesId)) {
      throw new Error(`Pokémon #${pokemon.id} references missing Species #${pokemon.speciesId}`);
    }
    for (const name of pokemon.types) {
      if (!typesByName.has(name))
        throw new Error(`Pokémon #${pokemon.id} has unknown Type ${name}`);
    }
  }
  for (const species of oracle.species) {
    if (species.evolutionChainId !== undefined && !chainsById.has(species.evolutionChainId)) {
      throw new Error(
        `Species #${species.id} references missing Evolution Chain #${species.evolutionChainId}`,
      );
    }
  }
  for (const chain of oracle.evolutionChains) {
    if (chain.stages.length === 0) throw new Error(`Evolution Chain #${chain.id} is empty`);
    const stageIds = new Set(chain.stages.map((stage) => stage.id));
    if (stageIds.size !== chain.stages.length) {
      throw new Error(`Evolution Chain #${chain.id} contains duplicate stages`);
    }
    for (const stage of chain.stages) {
      if (!pokemonById.has(stage.id)) {
        throw new Error(`Evolution Chain #${chain.id} references missing Pokémon #${stage.id}`);
      }
      if (stage.from !== undefined && !stageIds.has(stage.from)) {
        throw new Error(`Evolution Chain #${chain.id} has a missing parent stage`);
      }
    }
  }
  for (const type of oracle.types) {
    for (const names of Object.values(type.damageRelations)) {
      for (const name of names) {
        if (!typesByName.has(name)) {
          throw new Error(`Type ${type.name} has a damage relation to unknown Type ${name}`);
        }
      }
    }
  }
}

async function focusedCases(oracle: ProductionOracle): Promise<{
  cases: FocusedCase[];
  absentEvolutionChainQuery: {
    pokedexNumber: number;
    pokemon: null;
    species: null;
    evolutionChain: null;
  };
}> {
  const chainsBySpecies = new Map(
    oracle.species.map((item) => [item.id, item.evolutionChainId] as const),
  );
  const cases = [...characteristics].map(([pokedexNumber, characteristic]) => {
    const pokedexEntry = oracle.pokedexEntries[pokedexNumber - 1];
    const pokemon = oracle.pokemon[pokedexNumber - 1];
    const species = oracle.species[pokedexNumber - 1];
    const chainId = chainsBySpecies.get(pokedexNumber);
    const evolutionChain = oracle.evolutionChains.find((chain) => chain.id === chainId);
    if (!pokedexEntry || !pokemon || !species || !evolutionChain) {
      throw new Error(`Focused case #${pokedexNumber} is incomplete`);
    }
    const names = new Set(pokemon.types);
    return {
      pokedexNumber,
      characteristic,
      pokedexEntry,
      pokemon,
      species,
      evolutionChain,
      types: oracle.types.filter((type) => names.has(type.name)),
    };
  });

  // #1025 has a real single-stage chain. Query the first absent National
  // Pokédex entry separately to preserve null/absent semantics without
  // mislabelling Pecharunt's chain as missing.
  const pokedexNumber = MAX_POKEDEX_NUMBER + 1;
  const [pokemon, species, evolutionChain] = await Promise.all([
    query("pokemon:getById", { id: pokedexNumber }).then((value) =>
      pokemonSchema.nullable().parse(value),
    ),
    query("pokemon:getSpecies", { id: pokedexNumber }).then((value) =>
      speciesSchema.nullable().parse(value),
    ),
    query("pokemon:getEvolutions", { pokemon: pokedexNumber }).then((value) =>
      z.array(evolutionStageSchema).nullable().parse(value),
    ),
  ]);
  if (pokemon !== null || species !== null || evolutionChain !== null) {
    throw new Error(`Expected #${pokedexNumber} to be absent from production`);
  }
  return { cases, absentEvolutionChainQuery: { pokedexNumber, pokemon, species, evolutionChain } };
}

type JsonValue = boolean | number | string | null | JsonValue[] | { [key: string]: JsonValue };

function canonicalize(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function canonicalJson(value: JsonValue): string {
  return `${JSON.stringify(canonicalize(value), null, 2)}\n`;
}

function sha256(contents: string): string {
  return createHash("sha256").update(contents).digest("hex");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2).filter((arg) => arg !== "--");
  const outputFlag = args.indexOf("--output");
  if (args.length !== 0 && (args.length !== 2 || outputFlag !== 0 || !args[1])) {
    throw new Error("Usage: bun run ./scripts/export-migration-oracle.ts [--output DIRECTORY]");
  }
  const output = resolve(args[1] ?? DEFAULT_OUTPUT);
  const production = await exportProduction();
  validateProduction(production);
  const focused = await focusedCases(production);

  const files = {
    "production.json": canonicalJson(production),
    "focused-cases.json": canonicalJson(focused),
  };
  const manifest = {
    formatVersion: 1,
    hashAlgorithm: "SHA-256",
    counts: {
      pokedexEntries: production.pokedexEntries.length,
      pokemon: production.pokemon.length,
      species: production.species.length,
      evolutionChains: production.evolutionChains.length,
      types: production.types.length,
      focusedCases: focused.cases.length,
    },
    files: Object.fromEntries(
      Object.entries(files).map(([name, contents]) => [
        name,
        { bytes: Buffer.byteLength(contents), sha256: sha256(contents) },
      ]),
    ),
  };
  await mkdir(output, { recursive: true });
  await Promise.all(
    Object.entries({ ...files, "manifest.json": canonicalJson(manifest) }).map(
      async ([name, contents]) => writeFile(resolve(output, name), contents, "utf8"),
    ),
  );
  console.log(JSON.stringify(manifest, null, 2));
  console.log(`Wrote normalized migration oracle to ${output}`);
}

await main();
