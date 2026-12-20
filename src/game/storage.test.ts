import { describe, expect, it } from 'vitest';
import { emptyHistory, historyReducer, type History } from './history';
import { createGame } from './reducer';
import { loadSession, saveSession, STORAGE_KEY } from './storage';
import type { Action } from './types';

function memoryStore() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const newGame = () =>
  createGame({
    edition: 'pok',
    players: ['a', 'b', 'c'].map((id) => ({ id, name: id, factionId: 'sol', colorId: 'red' })),
    speakerId: 'b',
    custodiansRemoved: false,
  });

/** A game with two picks made and one of them undone: both past and future are non-empty. */
const session = (): History =>
  (
    [{ type: 'PICK_CARD', cardId: 3 }, { type: 'PICK_CARD', cardId: 5 }, { type: 'UNDO' }] as (Action | { type: 'UNDO' })[]
  ).reduce(historyReducer, emptyHistory(newGame()));

describe('storage', () => {
  it('round-trips the game with its undo and redo history', () => {
    const store = memoryStore();
    const h = session();
    expect(h.past).toHaveLength(1);
    expect(h.future).toHaveLength(1);
    saveSession(h, store);
    expect(loadSession(store)).toEqual(h);
  });

  it('removes the save when there is no game', () => {
    const store = memoryStore();
    saveSession(session(), store);
    saveSession(emptyHistory(), store);
    expect(store.data.has(STORAGE_KEY)).toBe(false);
    expect(loadSession(store)).toEqual(emptyHistory());
  });

  it('loads version 1 saves (game only) with an empty history', () => {
    const store = memoryStore();
    const state = newGame();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state }));
    expect(loadSession(store)).toEqual(emptyHistory(state));
  });

  it('keeps the game but drops a damaged history', () => {
    const store = memoryStore();
    const h = session();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 2, state: h.present, past: [{ label: 'x', state: { round: 1 } }], future: [] }));
    expect(loadSession(store)).toEqual(emptyHistory(h.present));
  });

  it('ignores corrupt, unknown-version or malformed saves', () => {
    const store = memoryStore();
    store.setItem(STORAGE_KEY, '{not json');
    expect(loadSession(store)).toEqual(emptyHistory());
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 999, state: newGame() }));
    expect(loadSession(store)).toEqual(emptyHistory());
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 2, state: { round: 2 }, past: [], future: [] }));
    expect(loadSession(store)).toEqual(emptyHistory());
  });

  it('saves the game without history when the full save does not fit', () => {
    const store = memoryStore();
    const setItem = store.setItem;
    store.setItem = (k, v) => {
      // Simulated quota: only a save without history fits.
      if (JSON.parse(v).past.length > 0) throw new Error('quota');
      setItem(k, v);
    };
    const h = session();
    saveSession(h, store);
    expect(loadSession(store)).toEqual(emptyHistory(h.present));
  });

  it('survives storage that throws', () => {
    const broken = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => { throw new Error('denied'); },
    };
    expect(loadSession(broken)).toEqual(emptyHistory());
    expect(() => saveSession(session(), broken)).not.toThrow();
  });
});
