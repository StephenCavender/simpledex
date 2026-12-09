import "../global.css";

import { ConvexProvider } from "convex/react";
import { Stack, ThemeProvider, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { MissingNoStateShell } from "@/components/missingno-state-shell";
import { convex } from "@/lib/convex";
import { useNavigationTheme } from "@/lib/navigation-theme";
import { restoreThemePreference } from "@/lib/theme-preference";

// Runs at import, before the first render, so the saved theme shows without a flash.
restoreThemePreference();

/** The root render-error screen; retry remounts the route that failed. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps): React.JSX.Element {
  return (
    <MissingNoStateShell
      title="Something went wrong"
      description="SimpleDex hit a glitch. You can try loading this screen again."
      errorMessage={error.message}
      actionLabel="Try again"
      onAction={() => void retry()}
    />
  );
}

export default function RootLayout(): React.JSX.Element {
  const theme = useNavigationTheme();
  return (
    <ConvexProvider client={convex}>
      <ThemeProvider value={theme}>
        <Stack>
          <Stack.Screen name="index" options={{ title: "SimpleDex" }} />
          <Stack.Screen name="about" options={{ title: "About" }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </ConvexProvider>
  );
}
