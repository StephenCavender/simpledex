import { createContext } from "react";

/** Settles the surrounding encounter when its primary artwork loads or fails. */
export const EncounterArtworkContext = createContext<(() => void) | null>(null);
