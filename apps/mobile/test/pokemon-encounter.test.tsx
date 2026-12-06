import type { api } from "@simpledex/backend/convex/_generated/api";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { getFunctionName, type FunctionReturnType } from "convex/server";
import { useReducedMotion } from "react-native-reanimated";

import PokemonScreen from "@/app/pokemon/[id]";
import { EncounterProvider } from "@/components/encounter";
import { useCachedQuery } from "@/lib/use-cached-query";

jest.mock("expo-router", () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: mockRouteId }),
}));
jest.mock("@/lib/use-cached-query", () => ({ useCachedQuery: jest.fn() }));

type Pokemon = NonNullable<FunctionReturnType<typeof api.pokemon.getById>>;
const mockUseCachedQuery = jest.mocked(useCachedQuery);
const mockUseReducedMotion = jest.mocked(useReducedMotion);
let mockRouteId = "133";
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
const POKEMON: Record<number, Pokemon> = {
  133: pokemon(133, "eevee"),
  134: pokemon(134, "vaporeon"),
};

beforeEach(() => {
  mockRouteId = "133";
  mockUseReducedMotion.mockReturnValue(false);
  mockUseCachedQuery.mockImplementation((query) => {
    switch (getFunctionName(query)) {
      case "pokemon:getById":
        return { status: "loaded", data: POKEMON[Number(mockRouteId)] ?? null };
      case "pokemon:getSpecies":
      case "pokemon:getEvolutions":
        return { status: "loaded", data: null };
      default:
        throw new Error("Unexpected query");
    }
  });
});

describe("Pokémon encounter", () => {
  it("reveals the Pokémon when its artwork fails", async () => {
    await render(
      <EncounterProvider>
        <PokemonScreen />
      </EncounterProvider>,
    );

    const artwork = within(screen.getByTestId("pokemon-artwork")).getByLabelText("eevee");
    await fireEvent(artwork, "error", { nativeEvent: { error: "404" } });

    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();
    expect(
      within(screen.getByTestId("pokemon-artwork")).getByTestId("pokemon-image-placeholder"),
    ).toBeOnTheScreen();
  });

  it("plays on the first detail only and never delays artwork or data", async () => {
    const { rerender } = await render(
      <EncounterProvider>
        <PokemonScreen key="eevee" />
      </EncounterProvider>,
    );

    expect(screen.getByRole("header", { name: "eevee" })).toBeOnTheScreen();
    const artwork = within(screen.getByTestId("pokemon-artwork")).getByLabelText("eevee");
    expect(artwork).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Skip encounter" })).toBeOnTheScreen();

    await fireEvent(artwork, "load", {
      nativeEvent: { source: { width: 475, height: 475 } },
    });

    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();

    mockRouteId = "134";
    await rerender(
      <EncounterProvider>
        <PokemonScreen key="vaporeon" />
      </EncounterProvider>,
    );

    expect(screen.getByRole("header", { name: "vaporeon" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();
  });
});
