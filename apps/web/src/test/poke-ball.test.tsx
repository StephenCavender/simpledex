import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { PokeBall } from "@/components/poke-ball";
import { mockReducedMotion } from "@/test/helpers";

beforeEach(() => mockReducedMotion(true));

describe("PokeBall", () => {
  it("animates when reduced motion is disabled", () => {
    mockReducedMotion(false);

    render(<PokeBall />);

    expect(screen.getByRole("status", { name: "Loading" }).className).toContain(
      "poke-ball-animated",
    );
  });

  it("stays static when reduced motion is enabled", () => {
    render(<PokeBall />);

    expect(screen.getByRole("status", { name: "Loading" }).className).not.toContain(
      "poke-ball-animated",
    );
  });
});
