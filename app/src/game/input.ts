import { match } from "ts-pattern";

export interface MoveDelta {
  x: number;
  z: number;
}

const STEP = 1;

/** Maps a key to a ground-plane delta, or null if it isn't a movement key. */
function deltaForKey(key: string): MoveDelta | null {
  return match(key)
    .with("ArrowUp", "w", "W", () => ({ x: 0, z: STEP }))
    .with("ArrowDown", "s", "S", () => ({ x: 0, z: -STEP }))
    .with("ArrowLeft", "a", "A", () => ({ x: -STEP, z: 0 }))
    .with("ArrowRight", "d", "D", () => ({ x: STEP, z: 0 }))
    .otherwise(() => null);
}

/**
 * Translates keyboard input into discrete move deltas. Discrete steps keep the
 * controls usable without a mouse and predictable for screen-reader users.
 */
export function bindKeyboard(onMove: (delta: MoveDelta) => void): () => void {
  const handler = (e: KeyboardEvent) => {
    const delta = deltaForKey(e.key);
    if (!delta) return;
    e.preventDefault();
    onMove(delta);
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}
