import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PokedexSkeleton } from "@/components/loading-skeleton";

describe("loading skeletons", () => {
  it("pulse only when motion is allowed", () => {
    render(<PokedexSkeleton />);

    const skeleton = screen.getByRole("status", { name: "Loading" });
    expect(skeleton.className).toContain("motion-safe:animate-pulse");
    expect(skeleton.className).toContain("motion-reduce:animate-none");
  });
});
