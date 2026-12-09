import type { ReactNode } from "react";

import { MissingNoImage } from "@/components/missingno-image";

interface MissingNoStateShellProps {
  title: string;
  description: string;
  action: ReactNode;
  errorMessage?: string;
}

/** Shared layout for the root MissingNo error and not-found states. */
export function MissingNoStateShell({
  title,
  description,
  action,
  errorMessage,
}: MissingNoStateShellProps): React.JSX.Element {
  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <MissingNoImage />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
      {errorMessage !== undefined && <p className="text-destructive">{errorMessage}</p>}
      {action}
    </main>
  );
}
