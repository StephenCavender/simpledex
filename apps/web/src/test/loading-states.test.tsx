import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Loader from "@/components/loader";
import {
  makePokemon,
  mockDetailQueries,
  mockReducedMotion,
  mockUseQuery,
  renderPokedex,
  renderPokemonDetail,
} from "@/test/helpers";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

const POKEMON = makePokemon(133, "eevee");

beforeEach(() => {
  mockReducedMotion(false);
  mockUseQuery.mockReturnValue(undefined);
});

describe("loading states", () => {
  it("uses a Poké Ball for route-level loading", () => {
    render(<Loader />);

    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });

  it("shows a Poké Ball while the Evolution Chain loads", async () => {
    mockDetailQueries({ byId: () => POKEMON, evolutions: undefined });
    renderPokemonDetail();

    expect(await screen.findByRole("status", { name: "Loading evolutions" })).toBeTruthy();
    expect(screen.queryByText("Loading evolutions...")).toBeNull();
  });

  it("shows a Poké Ball while the Pokémon detail loads", async () => {
    renderPokemonDetail();

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(document.querySelector(".animate-pulse")).toBeNull();
  });

  it("shows a Poké Ball while the Pokédex loads", async () => {
    renderPokedex();

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.queryByText("Loading...")).toBeNull();
  });
});
