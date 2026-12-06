const PLACEHOLDER_CARDS = Array.from({ length: 8 }, (_, index) => index);
const FACTS = Array.from({ length: 4 }, (_, index) => index);
const STATS = Array.from({ length: 4 }, (_, index) => index);

function SkeletonFrame({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div
      role="status"
      aria-label={label}
      className={`motion-safe:animate-pulse motion-reduce:animate-none ${className}`}
    >
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function Block({ className }: { className: string }): React.ReactElement {
  return <div className={`rounded bg-muted ${className}`} />;
}

/** Grid-shaped placeholders shown while the Pokédex query is loading. */
export function PokedexSkeleton(): React.ReactElement {
  return (
    <SkeletonFrame label="Loading" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {PLACEHOLDER_CARDS.map((card) => (
        <div key={card} className="rounded-lg border bg-card p-4 text-center">
          <Block className="mx-auto mb-3 h-24 w-24" />
          <Block className="mx-auto mb-2 h-3 w-12" />
          <Block className="mx-auto mb-2 h-5 w-24" />
          <Block className="mx-auto h-4 w-20" />
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Detail-shaped placeholders shown while the Pokémon query is loading. */
export function PokemonSkeleton(): React.ReactElement {
  return (
    <SkeletonFrame label="Loading" className="rounded-lg border bg-card p-6">
      <div className="mb-6 text-center">
        <Block className="mx-auto mb-3 h-4 w-12" />
        <Block className="mx-auto mb-4 h-9 w-48" />
        <Block className="mx-auto h-6 w-32" />
      </div>
      <div className="mb-8 flex justify-center">
        <Block className="h-48 w-48" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {FACTS.map((fact) => (
          <div key={fact} className="rounded-lg bg-muted p-4">
            <Block className="mx-auto mb-2 h-4 w-16 bg-background/50" />
            <Block className="mx-auto h-6 w-24 bg-background/50" />
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-3">
        <Block className="h-6 w-28" />
        {STATS.map((stat) => (
          <div key={stat} className="flex items-center gap-2">
            <Block className="h-3 w-24" />
            <Block className="h-3 flex-1" />
            <Block className="h-3 w-8" />
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}

/** Evolution-chain-shaped placeholders shown inside a loaded detail screen. */
export function EvolutionsSkeleton(): React.ReactElement {
  return (
    <SkeletonFrame label="Loading evolutions" className="flex gap-4 py-2">
      {[0, 1, 2].map((stage) => (
        <div key={stage} className="flex-1 rounded-lg border p-3 text-center">
          <Block className="mx-auto mb-2 h-12 w-12" />
          <Block className="mx-auto h-4 w-16" />
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** A small generic page placeholder for router-level pending states. */
export function PageSkeleton(): React.ReactElement {
  return (
    <SkeletonFrame label="Loading" className="mx-auto w-full max-w-4xl space-y-4 p-6">
      <Block className="h-8 w-48" />
      <Block className="h-48 w-full" />
      <Block className="h-6 w-3/4" />
      <Block className="h-6 w-1/2" />
    </SkeletonFrame>
  );
}
