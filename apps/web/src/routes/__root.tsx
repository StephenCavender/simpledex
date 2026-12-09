import { Toaster } from "@simpledex/ui/components/sonner";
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
import { MissingNoImage } from "@/components/missingno-image";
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

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <MissingNoImage />
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">
        SimpleDex hit a glitch. You can try loading this page again.
      </p>
      <p className="text-destructive">{message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground"
      >
        Try again
      </button>
    </main>
  );
}

function NotFoundComponent() {
  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <MissingNoImage />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">This link doesn't lead to a SimpleDex page.</p>
      <Link to="/" className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground">
        Back to Pokédex
      </Link>
    </main>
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
