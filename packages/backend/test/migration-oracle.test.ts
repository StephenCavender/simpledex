// @vitest-environment node
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { generationOf, MAX_POKEDEX_NUMBER } from "../convex/generations";
import focused from "./fixtures/migration-oracle/focused-cases.json";
import manifest from "./fixtures/migration-oracle/manifest.json";
import production from "./fixtures/migration-oracle/production.json";

describe("production migration oracle", () => {
  it("contains every Pokédex entry, Pokémon, and Species exactly once in order", () => {
    expect(manifest.counts).toEqual({
      pokedexEntries: MAX_POKEDEX_NUMBER,
      pokemon: MAX_POKEDEX_NUMBER,
      species: MAX_POKEDEX_NUMBER,
      evolutionChains: production.evolutionChains.length,
      types: production.types.length,
      focusedCases: 4,
    });
    for (const collection of [production.pokedexEntries, production.pokemon, production.species]) {
      expect(collection).toHaveLength(MAX_POKEDEX_NUMBER);
      expect(collection.map((item) => item.id)).toEqual(
        Array.from({ length: MAX_POKEDEX_NUMBER }, (_, index) => index + 1),
      );
    }
    const chainIds = production.evolutionChains.map((chain) => chain.id);
    const typeIds = production.types.map((type) => type.id);
    expect(chainIds).toEqual([...chainIds].sort((a, b) => a - b));
    expect(typeIds).toEqual([...typeIds].sort((a, b) => a - b));
  });

  it("keeps every reference and the Pokédex projection consistent", () => {
    const pokemonById = new Map(production.pokemon.map((pokemon) => [pokemon.id, pokemon]));
    const speciesById = new Map(production.species.map((species) => [species.id, species]));
    const chainsById = new Map(production.evolutionChains.map((chain) => [chain.id, chain]));
    const typeNames = new Set(production.types.map((type) => type.name));

    for (const entry of production.pokedexEntries) {
      const pokemon = pokemonById.get(entry.id);
      expect(pokemon).toBeDefined();
      expect(entry).toEqual({
        id: pokemon?.id,
        name: pokemon?.name,
        types: pokemon?.types,
        image: pokemon?.artwork ?? pokemon?.sprite,
        generation: generationOf(entry.id),
      });
    }
    for (const pokemon of production.pokemon) {
      expect(speciesById.has(pokemon.speciesId)).toBe(true);
      for (const name of pokemon.types) expect(typeNames.has(name)).toBe(true);
    }
    for (const species of production.species) {
      if (species.evolutionChainId !== undefined) {
        expect(chainsById.has(species.evolutionChainId)).toBe(true);
      }
    }
    for (const chain of production.evolutionChains) {
      const stageIds = new Set(chain.stages.map((stage) => stage.id));
      expect(stageIds.size).toBe(chain.stages.length);
      for (const stage of chain.stages) {
        expect(pokemonById.has(stage.id)).toBe(true);
        if (stage.from !== undefined) expect(stageIds.has(stage.from)).toBe(true);
      }
    }
    for (const type of production.types) {
      for (const names of Object.values(type.damageRelations)) {
        for (const name of names) expect(typeNames.has(name)).toBe(true);
      }
    }
  });

  it("contains no Convex implementation fields or nullified optional domain fields", () => {
    const serialized = JSON.stringify({ production, focused });
    expect(serialized).not.toContain('"_id"');
    expect(serialized).not.toContain('"_creationTime"');
    expect(serialized).not.toContain('"artwork":null');
    expect(serialized).not.toContain('"evolutionChainId":null');
    expect(serialized).not.toContain('"habitat":null');
    expect(serialized).not.toContain('"color":null');
    expect(serialized).not.toContain('"from":null');
    expect(serialized).not.toContain('"method":null');
  });

  it("preserves linear, baby, branching, and single-stage focused cases", () => {
    expect(focused.cases.map((item) => item.pokedexNumber)).toEqual([1, 25, 133, 1025]);
    const [linear, baby, branching, singleStage] = focused.cases;
    expect(linear?.characteristic).toBe("linear");
    expect(linear?.evolutionChain.stages.map((stage) => stage.id)).toEqual([1, 2, 3]);
    expect(baby?.characteristic).toBe("baby");
    expect(baby?.evolutionChain.stages.map((stage) => stage.id)).toEqual([172, 25, 26]);
    expect(baby?.evolutionChain.stages[1]).toMatchObject({ from: 172, method: "High friendship" });
    expect(branching?.characteristic).toBe("branching");
    expect(branching?.evolutionChain.stages).toHaveLength(9);
    expect(branching?.evolutionChain.stages.filter((stage) => stage.from === 133)).toHaveLength(8);
    expect(singleStage?.characteristic).toBe("single-stage");
    expect(singleStage?.evolutionChain.stages.map((stage) => stage.id)).toEqual([1025]);
  });

  it("preserves absent-record and absent-Evolution-Chain query semantics separately", () => {
    expect(focused.absentEvolutionChainQuery).toEqual({
      pokedexNumber: 1026,
      pokemon: null,
      species: null,
      evolutionChain: null,
    });
  });

  it.each(["production.json", "focused-cases.json"] as const)(
    "matches the recorded byte count and normalized SHA-256 for %s",
    async (name) => {
      const contents = await readFile(
        new URL(`./fixtures/migration-oracle/${name}`, import.meta.url),
      );
      expect(manifest.files[name]).toEqual({
        bytes: contents.byteLength,
        sha256: createHash("sha256").update(contents).digest("hex"),
      });
    },
  );
});
