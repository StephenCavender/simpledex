import { Pressable, ScrollView, Text } from "react-native";

import { MissingNoImage } from "@/components/missingno-image";

interface MissingNoStateShellProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  errorMessage?: string;
}

/** Shared layout for the root MissingNo error and not-found states. */
export function MissingNoStateShell({
  title,
  description,
  actionLabel,
  onAction,
  errorMessage,
}: MissingNoStateShellProps): React.JSX.Element {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="grow items-center justify-center gap-4 p-6"
    >
      <MissingNoImage />
      <Text accessibilityRole="header" className="text-center text-2xl font-bold text-foreground">
        {title}
      </Text>
      <Text className="text-center text-base text-muted-foreground">{description}</Text>
      {errorMessage !== undefined && (
        <Text selectable className="text-center text-base text-destructive">
          {errorMessage}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        className="rounded-lg bg-primary px-5 py-3"
      >
        <Text className="text-base font-medium text-primary-foreground">{actionLabel}</Text>
      </Pressable>
    </ScrollView>
  );
}
