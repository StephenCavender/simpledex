import { Stack, useRouter } from "expo-router";

import { MissingNoStateShell } from "@/components/missingno-state-shell";

/** A bad deep link or another route SimpleDex doesn't recognise. */
export default function NotFoundScreen(): React.JSX.Element {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <MissingNoStateShell
        title="Page not found"
        description="This link doesn't lead to a SimpleDex screen."
        actionLabel="Back to Pokédex"
        onAction={() => router.replace("/")}
      />
    </>
  );
}
