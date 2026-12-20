import { describe, expect, it } from 'vitest';
import { createGame, reducer } from './reducer';
import { loadGame, saveGame, STORAGE_KEY } from './storage';

function memoryStore() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const game = () =>
  reducer(
    createGame({
      edition: 'pok',
      players: ['a', 'b', 'c'].map((id) => ({ id, name: id, factionId: 'sol', colorId: 'red' })),
      speakerId: 'b',
      custodiansRemoved: false,
    }),
    { type: 'PICK_CARD', cardId: 3 },
  );

describe('storage', () => {
  it('round-trips a game', () => {
    const store = memoryStore();
    const state = game();
    saveGame(state, store);
    expect(loadGame(store)).toEqual(state);
  });

  it('removes the save for a new game', () => {
    const store = memoryStore();
    saveGame(game(), store);
    saveGame(null, store);
    expect(store.data.has(STORAGE_KEY)).toBe(false);
    expect(loadGame(store)).toBeNull();
  });

  it('ignores corrupt, foreign-version or malformed saves', () => {
    const store = memoryStore();
    store.setItem(STORAGE_KEY, '{not json');
    expect(loadGame(store)).toBeNull();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 999, state: game() }));
    expect(loadGame(store)).toBeNull();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state: { round: 2 } }));
    expect(loadGame(store)).toBeNull();
  });

  it('survives storage that throws', () => {
    const broken = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => { throw new Error('denied'); },
    };
    expect(loadGame(broken)).toBeNull();
    expect(() => saveGame(game(), broken)).not.toThrow();
  });
});
