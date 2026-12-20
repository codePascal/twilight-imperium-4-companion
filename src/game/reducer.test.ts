import { describe, expect, it } from 'vitest';
import { createGame, reducer } from './reducer';
import {
  canPass,
  cardsOf,
  currentPicker,
  initiativeOrder,
  pickOrder,
} from './selectors';
import type { Action, GameState, Player } from './types';

const mkPlayers = (n: number, factions: string[] = []): Player[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    name: `P${i + 1}`,
    factionId: factions[i] ?? `f${i + 1}`,
    colorId: `c${i + 1}`,
  }));

const start = (n: number, speakerId = 'p1', factions: string[] = []) =>
  createGame({ edition: 'pok', players: mkPlayers(n, factions), speakerId, custodiansRemoved: false });

const run = (state: GameState, ...actions: Action[]) => actions.reduce(reducer, state);
const picks = (...cardIds: number[]): Action[] => cardIds.map((cardId) => ({ type: 'PICK_CARD', cardId }));
const ids = (players: Player[]) => players.map((p) => p.id);

describe('strategy phase', () => {
  it('picks start with the speaker and go clockwise, one lap for 5+ players', () => {
    const s = start(6, 'p3');
    expect(ids(pickOrder(s))).toEqual(['p3', 'p4', 'p5', 'p6', 'p1', 'p2']);
  });

  it('3–4 players pick two cards each in two laps', () => {
    const s = start(4, 'p2');
    expect(ids(pickOrder(s))).toEqual(['p2', 'p3', 'p4', 'p1', 'p2', 'p3', 'p4', 'p1']);
    const done = run(s, ...picks(5, 1, 8, 2, 3, 4, 6, 7));
    expect(cardsOf(done, 'p2')).toEqual([3, 5]);
    expect(cardsOf(done, 'p1')).toEqual([2, 7]);
    expect(currentPicker(done)).toBeNull();
  });

  it('advances the clock and rejects taken cards', () => {
    let s = run(start(5), ...picks(3));
    expect(currentPicker(s)?.id).toBe('p2');
    s = run(s, ...picks(3));
    expect(currentPicker(s)?.id).toBe('p2');
    expect(s.picks).toHaveLength(1);
  });

  it('undo removes the last pick', () => {
    const s = run(start(5), ...picks(3, 4), { type: 'UNDO_PICK' });
    expect(s.picks).toEqual([{ playerId: 'p1', cardId: 3 }]);
  });

  it('cannot start action phase before all picks are done', () => {
    const s = run(start(5), ...picks(1, 2), { type: 'START_ACTION_PHASE' });
    expect(s.phase).toBe('strategy');
  });

  it('places a trade good on every unpicked card and the picker takes them', () => {
    let s = run(start(5), ...picks(1, 2, 3, 4, 5), { type: 'START_ACTION_PHASE' });
    expect(s.tradeGoods).toMatchObject({ 1: 0, 5: 0, 6: 1, 7: 1, 8: 1 });
    s = toNextRound(s);
    s = run(s, ...picks(1, 2, 3, 4, 6), { type: 'START_ACTION_PHASE' });
    expect(s.tradeGoods).toMatchObject({ 5: 1, 6: 0, 7: 2, 8: 2 });
  });
});

describe('initiative', () => {
  it('orders by lowest card number', () => {
    const s = run(start(4), ...picks(8, 2, 5, 6, 1, 7, 3, 4), { type: 'START_ACTION_PHASE' });
    // p1: 1,8  p2: 2,7  p3: 3,5  p4: 4,6
    expect(ids(initiativeOrder(s))).toEqual(['p1', 'p2', 'p3', 'p4']);
    expect(s.actionTurnId).toBe('p1');
  });

  it('defaults the 0 token to the Naalu player, who goes first', () => {
    let s = start(5, 'p1', ['sol', 'hacan', 'naalu', 'yin', 'winnu']);
    expect(s.zeroTokenHolderId).toBe('p3');
    s = run(s, ...picks(1, 2, 8, 3, 4), { type: 'START_ACTION_PHASE' });
    expect(ids(initiativeOrder(s))[0]).toBe('p3');
  });

  it('the 0 token can be given to another player or cleared', () => {
    const base = run(start(5, 'p1', ['sol', 'hacan', 'naalu']), ...picks(1, 2, 8, 3, 4));
    const given = run(base, { type: 'SET_ZERO_TOKEN', playerId: 'p5' }, { type: 'START_ACTION_PHASE' });
    expect(given.actionTurnId).toBe('p5');
    const cleared = run(base, { type: 'SET_ZERO_TOKEN', playerId: null }, { type: 'START_ACTION_PHASE' });
    expect(cleared.actionTurnId).toBe('p1');
  });
});

describe('action phase', () => {
  const action5 = () => run(start(5), ...picks(1, 2, 3, 4, 5), { type: 'START_ACTION_PHASE' });

  it('advance cycles through players in initiative order', () => {
    const s = action5();
    const seq = [s.actionTurnId];
    let t = s;
    for (let i = 0; i < 5; i++) {
      t = reducer(t, { type: 'ADVANCE' });
      seq.push(t.actionTurnId);
    }
    expect(seq).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p1']);
  });

  it('cannot pass before the strategy card is used', () => {
    const s = run(action5(), { type: 'PASS' });
    expect(s.passed).toEqual([]);
    expect(canPass(s, 'p1')).toBe(false);
  });

  it('passing skips the player afterwards', () => {
    let s = run(action5(), { type: 'TOGGLE_CARD_USED', cardId: 1 }, { type: 'PASS' });
    expect(s.passed).toEqual(['p1']);
    expect(s.actionTurnId).toBe('p2');
    s = run(s, ...Array<Action>(4).fill({ type: 'ADVANCE' }));
    expect(s.actionTurnId).toBe('p2');
  });

  it('a player with two cards must use both before passing', () => {
    let s = run(start(3), ...picks(1, 2, 3, 4, 5, 6), { type: 'START_ACTION_PHASE' });
    // p1: 1,4
    s = run(s, { type: 'TOGGLE_CARD_USED', cardId: 1 }, { type: 'PASS' });
    expect(s.passed).toEqual([]);
    s = run(s, { type: 'TOGGLE_CARD_USED', cardId: 4 }, { type: 'PASS' });
    expect(s.passed).toEqual(['p1']);
  });

  it('the last remaining player keeps the turn', () => {
    let s = action5();
    for (const card of [1, 2, 3, 4]) s = run(s, { type: 'TOGGLE_CARD_USED', cardId: card }, { type: 'PASS' });
    expect(s.actionTurnId).toBe('p5');
    s = run(s, { type: 'ADVANCE' });
    expect(s.actionTurnId).toBe('p5');
  });

  it('when everyone has passed the status phase starts', () => {
    const s = passAll(action5());
    expect(s.phase).toBe('status');
    expect(s.actionTurnId).toBeNull();
  });

  it('using Politics prompts for a new speaker', () => {
    let s = run(action5(), { type: 'ADVANCE' }, { type: 'ADVANCE' }, { type: 'TOGGLE_CARD_USED', cardId: 3 });
    expect(s.speakerPrompt).toBe(true);
    s = run(s, { type: 'SET_SPEAKER', playerId: 'p4' });
    expect(s.speakerId).toBe('p4');
    expect(s.speakerPrompt).toBe(false);
  });
});

describe('end of round', () => {
  const toStatus = () => passAll(run(start(5), ...picks(1, 2, 3, 4, 5), { type: 'START_ACTION_PHASE' }));

  it('skips the agenda phase while custodians are on Mecatol Rex', () => {
    const s = run(toStatus(), { type: 'END_STATUS' });
    expect(s.phase).toBe('strategy');
    expect(s.round).toBe(2);
  });

  it('runs the agenda phase once custodians are removed', () => {
    let s = run(toStatus(), { type: 'TOGGLE_CUSTODIANS' }, { type: 'TOGGLE_STEP', stepId: 'score' }, { type: 'END_STATUS' });
    expect(s.phase).toBe('agenda');
    expect(s.checklist).toEqual([]);
    s = run(s, { type: 'END_AGENDA' });
    expect(s.phase).toBe('strategy');
    expect(s.round).toBe(2);
  });

  it('next round clears picks, used and passed, keeps speaker and trade goods', () => {
    let s = run(toStatus(), { type: 'SET_SPEAKER', playerId: 'p3' }, { type: 'END_STATUS' });
    expect(s).toMatchObject({ picks: [], used: [], passed: [], speakerId: 'p3', checklist: [] });
    expect(s.tradeGoods[8]).toBe(1);
    expect(currentPicker(s)?.id).toBe('p3');
  });
});

function passAll(state: GameState): GameState {
  let s = state;
  while (s.phase === 'action' && s.actionTurnId) {
    for (const c of cardsOf(s, s.actionTurnId)) if (!s.used.includes(c)) s = reducer(s, { type: 'TOGGLE_CARD_USED', cardId: c });
    s = reducer(s, { type: 'DISMISS_SPEAKER_PROMPT' });
    s = reducer(s, { type: 'PASS' });
  }
  return s;
}

function toNextRound(state: GameState): GameState {
  return reducer(passAll(state), { type: 'END_STATUS' });
}
