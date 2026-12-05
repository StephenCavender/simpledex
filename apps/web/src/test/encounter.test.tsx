import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EncounterProvider, EncounterScene } from "@/components/encounter";

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});

describe("EncounterScene", () => {
  it("plays once per session, can be skipped, and never delays content", () => {
    const { rerender } = render(
      <EncounterProvider>
        <EncounterScene key="eevee">
          <h1>eevee</h1>
          <img src="https://img/133.png" alt="eevee" />
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByRole("heading", { name: "eevee" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "eevee" }).getAttribute("src")).toBe(
      "https://img/133.png",
    );
    fireEvent.click(screen.getByRole("button", { name: "Skip encounter" }));
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();

    rerender(
      <EncounterProvider>
        <EncounterScene key="flareon">
          <h1>flareon</h1>
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByRole("heading", { name: "flareon" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
  });

  it("doesn't play when reduced motion is enabled", () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    render(
      <EncounterProvider>
        <EncounterScene>
          <h1>eevee</h1>
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByRole("heading", { name: "eevee" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
  });
});
