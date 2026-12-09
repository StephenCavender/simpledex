import { buttonVariants } from "@simpledex/ui/components/button";
import { Toaster } from "@simpledex/ui/components/sonner";
import { cn } from "@simpledex/ui/lib/utils";
import {
  HeadContent,
  Link,
  Outlet,
  createRootRouteWithContext,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeProvider } from "@/components/theme-provider";

import Header from "@/components/header";
import { MissingNoStateShell } from "@/components/missingno-state-shell";
import "../index.css";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";

export interface RouterAppContext {}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  errorComponent: ErrorComponent,
  notFoundComponent: NotFoundComponent,
  head: () => ({
    meta: [
      {
        title: "SimpleDex",
      },
      {
        name: "description",
        content: "SimpleDex is a web application",
      },
      {
        name: "apple-mobile-web-app-capable",
        content: "yes",
      },
      {
        name: "apple-mobile-web-app-status-bar-style",
        content: "black-translucent",
      },
    ],
    // Icon links are injected into index.html by vite-plugin-pwa (pwa-assets.config.ts).
  }),
});

const stateActionClassName = cn(
  buttonVariants(),
  "h-auto rounded-lg px-5 py-3 text-base hover:bg-primary/80",
);

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <MissingNoStateShell
      title="Something went wrong"
      description="SimpleDex hit a glitch. You can try loading this page again."
      errorMessage={message}
      action={
        <button type="button" onClick={reset} className={stateActionClassName}>
          Try again
        </button>
      }
    />
  );
}

function NotFoundComponent() {
  return (
    <MissingNoStateShell
      title="Page not found"
      description="This link doesn't lead to a SimpleDex page."
      action={
        <Link to="/" className={stateActionClassName}>
          Back to Pokédex
        </Link>
      }
    />
  );
}

function RootComponent() {
  return (
    <>
      <HeadContent />
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        disableTransitionOnChange
        storageKey="vite-ui-theme"
      >
        <div className="grid grid-rows-[auto_1fr] h-svh">
          <Header />
          <Outlet />
        </div>
        <Toaster richColors />
        <PWAInstallPrompt />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-left" />
    </>
  );
}
