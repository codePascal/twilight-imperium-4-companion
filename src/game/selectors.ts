import { EDITIONS } from '../data/editions';
import { factionsForSets, NAALU_ID } from '../data/factions';
import { STRATEGY_CARDS } from '../data/strategyCards';
import type { GameState, Player } from './types';

/** With 3–4 players each player picks two strategy cards, otherwise one. */
export function cardsPerPlayer(playerCount: number): number {
  return playerCount <= 4 ? 2 : 1;
}

/** Players in clockwise seating order starting with the speaker. */
export function seatsFromSpeaker(state: GameState): Player[] {
  const start = state.players.findIndex((p) => p.id === state.speakerId);
  return [...state.players.slice(start), ...state.players.slice(0, start)];
}

/** Full picking sequence: speaker first, clockwise, repeated once per card each player takes. */
export function pickOrder(state: GameState): Player[] {
  const seats = seatsFromSpeaker(state);
  const laps = cardsPerPlayer(state.players.length);
  return Array.from({ length: laps }, () => seats).flat();
}

/** Player currently choosing a strategy card, or null once all picks are done. */
export function currentPicker(state: GameState): Player | null {
  return pickOrder(state)[state.picks.length] ?? null;
}

export function picksComplete(state: GameState): boolean {
  return state.picks.length >= pickOrder(state).length;
}

export function cardsOf(state: GameState, playerId: string): number[] {
  return state.picks
    .filter((p) => p.playerId === playerId)
    .map((p) => p.cardId)
    .sort((a, b) => a - b);
}

export function ownerOf(state: GameState, cardId: number): string | undefined {
  return state.picks.find((p) => p.cardId === cardId)?.playerId;
}

export function availableCards(state: GameState): number[] {
  return STRATEGY_CARDS.map((c) => c.id).filter((id) => ownerOf(state, id) === undefined);
}

/** Initiative value: 0 for the holder of the Naalu token, else the player's lowest card number. */
export function initiative(state: GameState, playerId: string): number {
  if (state.zeroTokenHolderId === playerId) return 0;
  const cards = cardsOf(state, playerId);
  return cards.length ? cards[0] : Number.POSITIVE_INFINITY;
}

export function initiativeOrder(state: GameState): Player[] {
  return [...state.players].sort((a, b) => initiative(state, a.id) - initiative(state, b.id));
}

/** Next player after `fromId` in initiative order who has not passed (may be `fromId` itself). */
export function nextActivePlayer(state: GameState, fromId: string | null): string | null {
  const order = initiativeOrder(state);
  const start = fromId ? order.findIndex((p) => p.id === fromId) : -1;
  for (let i = 1; i <= order.length; i++) {
    const p = order[(start + i + order.length) % order.length];
    if (!state.passed.includes(p.id)) return p.id;
  }
  return null;
}

/** A player may pass only once all of their strategy cards have been used. */
export function canPass(state: GameState, playerId: string): boolean {
  return cardsOf(state, playerId).every((c) => state.used.includes(c));
}

/** Order in which the player table is shown for the current phase. */
export function displayOrder(state: GameState): Player[] {
  return state.phase === 'strategy' ? seatsFromSpeaker(state) : initiativeOrder(state);
}

export function defaultZeroTokenHolder(players: Player[]): string | null {
  return players.find((p) => p.factionId === NAALU_ID)?.id ?? null;
}

export function factionsForEdition(edition: GameState['edition']) {
  return factionsForSets(EDITIONS[edition].factionSets);
}
