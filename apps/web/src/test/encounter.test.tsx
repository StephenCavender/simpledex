import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EncounterProvider, EncounterScene } from "@/components/encounter";
import { mockReducedMotion } from "@/test/helpers";

beforeEach(() => mockReducedMotion(false));

afterEach(() => vi.useRealTimers());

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

  it("reveals content after a bounded fallback when artwork never settles", () => {
    vi.useFakeTimers();
    render(
      <EncounterProvider>
        <EncounterScene>
          <h1>eevee</h1>
          <img src="https://img/slow.png" alt="eevee" />
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByRole("button", { name: "Skip encounter" })).toBeTruthy();
    act(() => vi.advanceTimersByTime(1399));
    expect(screen.getByRole("button", { name: "Skip encounter" })).toBeTruthy();

    act(() => vi.advanceTimersByTime(1));

    expect(screen.queryByRole("button", { name: "Skip encounter" })).toBeNull();
    expect(screen.getByRole("img", { name: "eevee" })).toBeTruthy();
  });

  it("doesn't play when reduced motion is enabled", () => {
    mockReducedMotion(true);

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
