import type { api } from "@simpledex/backend/convex/_generated/api";
import { fireEvent, render, screen } from "@testing-library/react";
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
import { Route as PokemonRoute } from "@/routes/pokemon.$id";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

type Pokemon = NonNullable<FunctionReturnType<typeof api.pokemon.getById>>;
const mockUseQuery = vi.mocked(useQuery);
const pokemon = (id: number, name: string): Pokemon => ({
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
});
const POKEMON = { 133: pokemon(133, "eevee"), 134: pokemon(134, "vaporeon") };

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  mockUseQuery.mockImplementation(((
    query: FunctionReference<"query">,
    args: Record<string, number>,
  ) => {
    switch (getFunctionName(query)) {
      case "pokemon:getById":
        if (args.id === 133) return POKEMON[133];
        if (args.id === 134) return POKEMON[134];
        return null;
      case "pokemon:getSpecies":
      case "pokemon:getEvolutions":
        return null;
      default:
        throw new Error("Unexpected query");
    }
  }) as typeof useQuery);
});

describe("Pokémon encounter", () => {
  it("plays on the first detail only and never delays artwork or data", async () => {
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

    expect(await screen.findByRole("heading", { name: "eevee" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "eevee" }).getAttribute("src")).toBe(
      "https://img/artwork/133.png",
    );
    fireEvent.click(screen.getByRole("button", { name: "Skip encounter" }));
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();

    fireEvent.click(screen.getByRole("link", { name: "Next →" }));

    expect(await screen.findByRole("heading", { name: "vaporeon" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
  });
});
