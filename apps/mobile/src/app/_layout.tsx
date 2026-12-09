import "../global.css";

import { ConvexProvider } from "convex/react";
import { Stack, ThemeProvider, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, Text } from "react-native";

import { MissingNoImage } from "@/components/missingno-image";
import { convex } from "@/lib/convex";
import { useNavigationTheme } from "@/lib/navigation-theme";
import { restoreThemePreference } from "@/lib/theme-preference";

// Runs at import, before the first render, so the saved theme shows without a flash.
restoreThemePreference();

/** The root render-error screen; retry remounts the route that failed. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps): React.JSX.Element {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="grow items-center justify-center gap-4 p-6"
    >
      <MissingNoImage />
      <Text accessibilityRole="header" className="text-center text-2xl font-bold text-foreground">
        Something went wrong
      </Text>
      <Text className="text-center text-base text-muted-foreground">
        SimpleDex hit a glitch. You can try loading this screen again.
      </Text>
      <Text selectable className="text-center text-base text-destructive">
        {error.message}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        className="rounded-lg bg-primary px-5 py-3"
      >
        <Text className="text-base font-medium text-primary-foreground">Try again</Text>
      </Pressable>
    </ScrollView>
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
