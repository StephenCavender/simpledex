import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const ENCOUNTER_DURATION = 1400;
const STRIPES = Array.from({ length: 10 }, (_, index) => index);
const EncounterContext = createContext<React.RefObject<boolean> | null>(null);

/** Remembers the encounter for the lifetime of the app's root route. */
export function EncounterProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const encountered = useRef(false);
  return <EncounterContext.Provider value={encountered}>{children}</EncounterContext.Provider>;
}

/** A short battle-intro wipe over content that renders normally underneath. */
export function EncounterScene({ children }: { children: React.ReactNode }): React.ReactElement {
  const encountered = useContext(EncounterContext);
  if (!encountered) throw new Error("EncounterScene must be inside EncounterProvider");
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !encountered.current && !reducedMotion);

  useEffect(() => {
    encountered.current = true;
  }, [encountered]);

  useEffect(() => {
    if (reducedMotion) setVisible(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(() => setVisible(false), ENCOUNTER_DURATION);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  return (
    <>
      {children}
      {visible && (
        <button
          type="button"
          aria-label="Skip encounter"
          data-testid="encounter-scene"
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-50 cursor-pointer overflow-hidden border-0 bg-transparent p-0"
        >
          <span className="encounter-stripes absolute inset-0 flex flex-col" aria-hidden>
            {STRIPES.map((stripe) => (
              <span
                key={stripe}
                className={`flex-1 ${stripe % 2 === 0 ? "bg-foreground" : "bg-background"}`}
              />
            ))}
          </span>
        </button>
      )}
    </>
  );
}
