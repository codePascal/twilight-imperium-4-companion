import { EDITIONS } from '../data/editions';
import { emptyHistory, HISTORY_LIMIT, type History, type HistoryEntry } from './history';
import type { GameState } from './types';

/**
 * Save format version. 1 = game state only; 2 = game state plus undo/redo history.
 * Version 1 saves still load, with an empty history.
 */
const VERSION = 2;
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

function looksLikeEntries(value: unknown): value is HistoryEntry[] {
  return Array.isArray(value) && value.every((e) => e && typeof e.label === 'string' && looksLikeGame(e.state));
}

/** Saved game with its history, or an empty history when there is none or it cannot be read. */
export function loadSession(store: KeyValueStore | undefined = defaultStore()): History {
  try {
    const raw = store?.getItem(STORAGE_KEY);
    if (!raw) return emptyHistory();
    const saved = JSON.parse(raw) as { version?: number; state?: unknown; past?: unknown; future?: unknown };
    if ((saved.version !== 1 && saved.version !== VERSION) || !looksLikeGame(saved.state)) return emptyHistory();
    // A damaged history must not cost the game itself: keep the state and drop the history.
    if (saved.version === VERSION && looksLikeEntries(saved.past) && looksLikeEntries(saved.future)) {
      return { past: saved.past.slice(-HISTORY_LIMIT), present: saved.state, future: saved.future };
    }
    return emptyHistory(saved.state);
  } catch {
    return emptyHistory();
  }
}

/** Saves the game and its history, or removes the save when there is no game. Storage errors are ignored. */
export function saveSession(history: History, store: KeyValueStore | undefined = defaultStore()): void {
  try {
    if (!history.present) {
      store?.removeItem(STORAGE_KEY);
      return;
    }
    const record = { version: VERSION, state: history.present, past: history.past, future: history.future };
    try {
      store?.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Probably out of space: keep at least the game itself.
      store?.setItem(STORAGE_KEY, JSON.stringify({ ...record, past: [], future: [] }));
    }
  } catch {
    // Storage disabled or still full: the game keeps running, just unsaved.
  }
}
