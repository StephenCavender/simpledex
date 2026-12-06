/** Maximum time the encounter may conceal artwork that never reports an outcome. */
export const ENCOUNTER_FALLBACK_MS = 1400;

/** Once-per-root-session policy shared by the platform-specific encounter scenes. */
export class EncounterSession {
  #played = false;

  shouldPlay(reducedMotion: boolean): boolean {
    return !this.#played && !reducedMotion;
  }

  markPlayed(): void {
    this.#played = true;
  }
}
