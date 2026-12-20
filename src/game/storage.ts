import { EDITIONS } from '../data/editions';
import type { GameState } from './types';

/** Bump when GameState changes shape; saves with another version are ignored. */
const VERSION = 1;
export const STORAGE_KEY = 'ti4-companion:game';

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStore(): KeyValueStore | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    // Access can throw, e.g. when storage is disabled by the browser.
    return undefined;
  }
}

function looksLikeGame(value: unknown): value is GameState {
  const g = value as GameState;
  return (
    !!g &&
    typeof g === 'object' &&
    g.edition in EDITIONS &&
    typeof g.round === 'number' &&
    ['strategy', 'action', 'status', 'agenda'].includes(g.phase) &&
    Array.isArray(g.players) &&
    g.players.length >= 3 &&
    g.players.some((p) => p.id === g.speakerId) &&
    Array.isArray(g.picks) &&
    Array.isArray(g.used) &&
    Array.isArray(g.passed) &&
    Array.isArray(g.checklist) &&
    typeof g.tradeGoods === 'object'
  );
}

/** Saved game, or null when there is none or it cannot be read. */
export function loadGame(store: KeyValueStore | undefined = defaultStore()): GameState | null {
  try {
    const raw = store?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { version?: number; state?: unknown };
    return saved.version === VERSION && looksLikeGame(saved.state) ? saved.state : null;
  } catch {
    return null;
  }
}

/** Saves the game, or removes the save when `state` is null. Storage errors are ignored. */
export function saveGame(state: GameState | null, store: KeyValueStore | undefined = defaultStore()): void {
  try {
    if (state) store?.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, state }));
    else store?.removeItem(STORAGE_KEY);
  } catch {
    // Quota exceeded or storage disabled: the game keeps running, just unsaved.
  }
}
