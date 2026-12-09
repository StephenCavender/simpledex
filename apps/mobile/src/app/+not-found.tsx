import { Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { MissingNoImage } from "@/components/missingno-image";

/** A bad deep link or another route SimpleDex doesn't recognise. */
export default function NotFoundScreen(): React.JSX.Element {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background p-6">
      <Stack.Screen options={{ title: "Not found" }} />
      <MissingNoImage />
      <Text accessibilityRole="header" className="text-center text-2xl font-bold text-foreground">
        Page not found
      </Text>
      <Text className="text-center text-base text-muted-foreground">
        This link doesn't lead to a SimpleDex screen.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace("/")}
        className="rounded-lg bg-primary px-5 py-3"
      >
        <Text className="text-base font-medium text-primary-foreground">Back to Pokédex</Text>
      </Pressable>
    </View>
  );
}
