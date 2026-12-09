import type { api } from "@simpledex/backend/convex/_generated/api";
import { render } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { getFunctionName, type FunctionReturnType } from "convex/server";
import { vi } from "vitest";
import { Route as PokedexRoute } from "@/routes/index";
import { Route as PokemonRoute } from "@/routes/pokemon.$id";

export type Pokemon = NonNullable<FunctionReturnType<typeof api.pokemon.getById>>;
type Species = FunctionReturnType<typeof api.pokemon.getSpecies> | undefined;
type Evolutions = FunctionReturnType<typeof api.pokemon.getEvolutions> | undefined;

export const mockUseQuery = vi.mocked(useQuery);

export function makePokemon(id: number, name: string): Pokemon {
  return {
    _id: `pokemon-${id}` as Pokemon["_id"],
    _creationTime: 0,
    id,
    name,
    types: ["normal"],
    sprite: `https://img/sprite/${id}.png`,
    artwork: `https://img/artwork/${id}.png`,
    height: 0.3,
    weight: 6.5,
    stats: [],
    abilities: [],
    speciesId: id,
  };
}

/** Maps the detail route's three queries to typed results; undefined means loading. */
export function mockDetailQueries({
  byId,
  species = null,
  evolutions,
}: {
  byId: (id: number) => Pokemon | null | undefined;
  species?: Species;
  evolutions: Evolutions;
}): void {
  mockUseQuery.mockImplementation((query, args?) => {
    if (args === undefined || args === "skip") return undefined;
    switch (getFunctionName(query)) {
      case "pokemon:getById":
        return byId(args.id);
      case "pokemon:getSpecies":
        return species;
      case "pokemon:getEvolutions":
        return evolutions;
      default:
        throw new Error("Unexpected query");
    }
  });
}

export function renderPokemonDetail(id = 133): void {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const pokemonRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/pokemon/$id",
    component: PokemonRoute.options.component,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pokemonRoute]),
    history: createMemoryHistory({ initialEntries: [`/pokemon/${id}`] }),
  });

  render(<RouterProvider router={router} />);
}

export function renderPokedex(initialUrl = "/"): void {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const pokedexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    validateSearch: PokedexRoute.options.validateSearch,
    component: PokedexRoute.options.component,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pokedexRoute]),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
  });

  render(<RouterProvider router={router} />);
}
