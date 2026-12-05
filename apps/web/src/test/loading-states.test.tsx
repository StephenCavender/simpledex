import type { api } from "@simpledex/backend/convex/_generated/api";
import { render, screen } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { getFunctionName, type FunctionReference, type FunctionReturnType } from "convex/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EncounterProvider } from "@/components/encounter";
import Loader from "@/components/loader";
import { Route as PokedexRoute } from "@/routes/index";
import { Route as PokemonRoute } from "@/routes/pokemon.$id";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

const mockUseQuery = vi.mocked(useQuery);
type Pokemon = NonNullable<FunctionReturnType<typeof api.pokemon.getById>>;
const POKEMON: Pokemon = {
  _id: "pokemon-133" as Pokemon["_id"],
  _creationTime: 0,
  id: 133,
  name: "eevee",
  types: ["normal"],
  sprite: "https://img/sprite/133.png",
  artwork: "https://img/artwork/133.png",
  height: 0.3,
  weight: 6.5,
  stats: [],
  abilities: [],
  speciesId: 133,
};

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  mockUseQuery.mockReturnValue(undefined);
});

describe("loading states", () => {
  it("uses a Poké Ball for route-level loading", () => {
    render(<Loader />);

    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });

  it("shows a Poké Ball while the Evolution Chain loads", async () => {
    mockUseQuery.mockImplementation(((query: FunctionReference<"query">) => {
      switch (getFunctionName(query)) {
        case "pokemon:getById":
          return POKEMON;
        case "pokemon:getSpecies":
          return null;
        case "pokemon:getEvolutions":
          return undefined;
        default:
          throw new Error("Unexpected query");
      }
    }) as typeof useQuery);
    const rootRoute = createRootRoute({
      component: () => (
        <EncounterProvider>
          <Outlet />
        </EncounterProvider>
      ),
    });
    const pokemonRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/pokemon/$id",
      component: PokemonRoute.options.component,
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([pokemonRoute]),
      history: createMemoryHistory({ initialEntries: ["/pokemon/133"] }),
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole("status", { name: "Loading evolutions" })).toBeTruthy();
    expect(screen.queryByText("Loading evolutions...")).toBeNull();
  });

  it("shows a Poké Ball while the Pokémon detail loads", async () => {
    const rootRoute = createRootRoute({ component: () => <Outlet /> });
    const pokemonRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/pokemon/$id",
      component: PokemonRoute.options.component,
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([pokemonRoute]),
      history: createMemoryHistory({ initialEntries: ["/pokemon/133"] }),
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(document.querySelector(".animate-pulse")).toBeNull();
  });

  it("shows a Poké Ball while the Pokédex loads", async () => {
    const rootRoute = createRootRoute({ component: () => <Outlet /> });
    const pokedexRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/",
      component: PokedexRoute.options.component,
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([pokedexRoute]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.queryByText("Loading...")).toBeNull();
  });
});
