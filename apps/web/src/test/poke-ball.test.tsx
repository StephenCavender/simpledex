import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PokeBall } from "@/components/poke-ball";

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});

describe("PokeBall", () => {
  it("animates when reduced motion is disabled", () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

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
