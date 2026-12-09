import { fireEvent, render, screen } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route as RootRoute } from "@/routes/__root";
import {
  mockDetailQueries,
  mockUseQuery,
  renderPokedex,
  renderPokemonDetail,
} from "@/test/helpers";

vi.mock("convex/react", () => ({ useQuery: vi.fn() }));

beforeEach(() => {
  mockUseQuery.mockReturnValue([]);
});

describe("MissingNo states", () => {
  it.each(["missingno", "  MiSsInGNo  "])("shows MissingNo for the search %j", async (q) => {
    renderPokedex(`/?q=${encodeURIComponent(q)}`);

    const image = await screen.findByRole("img", { name: "MissingNo" });
    expect(image.style.imageRendering).toBe("pixelated");
    expect(screen.queryByText("No Pokemon found")).toBeNull();
  });

  it("shows MissingNo for an unknown Pokédex number", async () => {
    mockDetailQueries({ byId: () => null, evolutions: null });

    renderPokemonDetail(9999);

    expect(await screen.findByText("Pokemon not found")).toBeTruthy();
    expect(screen.getByRole("img", { name: "MissingNo" })).toBeTruthy();
  });

  it("shows a render error and recovers when retried", async () => {
    const recover = renderRecoverableError();

    expect(await screen.findByRole("img", { name: "MissingNo" })).toBeTruthy();
    expect(screen.getByText("Something went wrong")).toBeTruthy();
    expect(screen.getByText("The Pokédex glitched")).toBeTruthy();

    recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Recovered")).toBeTruthy();
    expect(screen.queryByText("Something went wrong")).toBeNull();
  });

  it("shows MissingNo for an unknown route and links to the Pokédex", async () => {
    renderUnknownRoute();

    expect(await screen.findByRole("img", { name: "MissingNo" })).toBeTruthy();
    expect(screen.getByText("Page not found")).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Back to Pokédex" }));

    expect(await screen.findByText("Pokédex home")).toBeTruthy();
  });
});

function renderRecoverableError(): () => void {
  let shouldThrow = true;
  const rootRoute = createRootRoute({
    component: () => <Outlet />,
    errorComponent: RootRoute.options.errorComponent,
  });
  const brokenRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => {
      if (shouldThrow) throw new Error("The Pokédex glitched");
      return <p>Recovered</p>;
    },
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([brokenRoute]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  render(<RouterProvider router={router} />);
  return () => {
    shouldThrow = false;
  };
}

function renderUnknownRoute(): void {
  const rootRoute = createRootRoute({
    component: () => <Outlet />,
    notFoundComponent: RootRoute.options.notFoundComponent,
  });
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <p>Pokédex home</p>,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute]),
    history: createMemoryHistory({ initialEntries: ["/bad-link"] }),
  });
  render(<RouterProvider router={router} />);
}
