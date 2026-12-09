import { fireEvent, render, screen } from "@testing-library/react-native";
import { Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { useState } from "react";
import { Text } from "react-native";

import NotFoundScreen from "@/app/+not-found";
import { ErrorBoundary } from "@/app/_layout";

jest.mock("../src/global.css", () => ({}));
jest.mock("@/lib/convex", () => ({ convex: {} }));
jest.mock("@/lib/theme-preference", () => ({ restoreThemePreference: jest.fn() }));

function RecoverableError(): React.JSX.Element {
  const [error, setError] = useState<Error | null>(new Error("The Pokédex glitched"));
  if (!error) return <Text>Recovered</Text>;
  return <ErrorBoundary error={error} retry={async () => setError(null)} />;
}

describe("MissingNo route states", () => {
  it("shows MissingNo for an unknown route and returns to the Pokédex", async () => {
    const router = await renderRouter(
      {
        _layout: () => <Stack />,
        index: () => <Text>Pokédex</Text>,
        "+not-found": NotFoundScreen,
      },
      { initialUrl: "/simpledex://bad-link" },
    );

    expect(screen.getByLabelText("MissingNo")).toBeOnTheScreen();
    expect(screen.getByText("Page not found")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Back to Pokédex" }));

    expect(router.getPathname()).toBe("/");
    expect(screen.getByText("Pokédex")).toBeOnTheScreen();
  });

  it("shows a render error and recovers when retried", async () => {
    await render(<RecoverableError />);

    expect(screen.getByLabelText("MissingNo")).toBeOnTheScreen();
    expect(screen.getByText("Something went wrong")).toBeOnTheScreen();
    expect(screen.getByText("The Pokédex glitched")).toHaveProp("selectable", true);

    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Recovered")).toBeOnTheScreen();
    expect(screen.queryByText("Something went wrong")).not.toBeOnTheScreen();
  });
});
