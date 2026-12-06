import { useReducedMotion } from "@/lib/use-reduced-motion";

interface PokeBallProps {
  label?: string;
  size?: "sm" | "md";
}

/** A Poké Ball that arcs in, wobbles three times, and clicks shut on repeat. */
export function PokeBall({ label = "Loading", size = "md" }: PokeBallProps): React.ReactElement {
  const reducedMotion = useReducedMotion();
  const dimensions = size === "sm" ? "h-8 w-8" : "h-12 w-12";

  return (
    <div
      role="status"
      aria-label={label}
      className={`${dimensions} ${reducedMotion ? "" : "poke-ball-animated"}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-foreground bg-card">
        <div className="h-1/2 bg-poke-ball" />
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-foreground" />
        <div className="absolute left-1/2 top-1/2 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-foreground bg-card">
          <div className="h-1.5 w-1.5 rounded-full border border-foreground bg-card" />
        </div>
      </div>
    </div>
  );
}
