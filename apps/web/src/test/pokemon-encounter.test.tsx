import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  makePokemon,
  mockDetailQueries,
  mockReducedMotion,
  renderPokemonDetail,
  type Pokemon,
} from "@/test/helpers";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

const POKEMON: Record<number, Pokemon> = {
  133: makePokemon(133, "eevee"),
  134: makePokemon(134, "vaporeon"),
};

beforeEach(() => {
  mockReducedMotion(false);
  mockDetailQueries({ byId: (id) => POKEMON[id] ?? null, evolutions: null });
});

describe("Pokémon encounter", () => {
  it("reveals the Pokémon when its artwork fails", async () => {
    renderPokemonDetail();

    expect(await screen.findByRole("heading", { name: "eevee" })).toBeTruthy();
    fireEvent.error(screen.getByRole("img", { name: "eevee" }));

    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
    expect(screen.getByRole("img", { name: "eevee" })).toBeTruthy();
  });

  it("reveals loaded artwork on the first detail and plays only once", async () => {
    renderPokemonDetail();

    expect(await screen.findByRole("heading", { name: "eevee" })).toBeTruthy();
    const artwork = screen.getByRole("img", { name: "eevee" });
    expect(artwork.getAttribute("src")).toBe("https://img/artwork/133.png");
    expect(screen.getByRole("button", { name: "Skip encounter" })).toBeTruthy();

    fireEvent.load(artwork);

    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();

    fireEvent.click(screen.getByRole("link", { name: "Next →" }));

    expect(await screen.findByRole("heading", { name: "vaporeon" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
  });
});
