import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Loader from "@/components/loader";
import {
  makePokemon,
  mockDetailQueries,
  mockUseQuery,
  renderPokedex,
  renderPokemonDetail,
} from "@/test/helpers";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

const POKEMON = makePokemon(133, "eevee");

beforeEach(() => {
  mockUseQuery.mockReturnValue(undefined);
});

describe("loading states", () => {
  it("uses a skeleton for route-level loading", () => {
    render(<Loader />);

    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });

  it("shows a skeleton while the Evolution Chain loads", async () => {
    mockDetailQueries({ byId: () => POKEMON, evolutions: undefined });
    renderPokemonDetail();

    expect(await screen.findByRole("status", { name: "Loading evolutions" })).toBeTruthy();
    expect(screen.queryByText("Loading evolutions...")).toBeNull();
  });

  it("shows a skeleton while the Pokémon detail loads", async () => {
    renderPokemonDetail();

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "Loading" }).className).toContain(
      "motion-safe:animate-pulse",
    );
  });

  it("shows a skeleton while the Pokédex loads", async () => {
    renderPokedex();

    expect(await screen.findByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.queryByText("Loading...")).toBeNull();
  });
});
