import { POLITICS, STRATEGY_CARDS } from '../data/strategyCards';
import {
  availableCards,
  canPass,
  currentPicker,
  defaultZeroTokenHolder,
  initiativeOrder,
  nextActivePlayer,
  picksComplete,
} from './selectors';
import type { Action, GameState, StartGamePayload } from './types';

export function createGame({ edition, players, speakerId, custodiansRemoved }: StartGamePayload): GameState {
  if (players.length < 3) throw new Error('At least 3 players are required');
  if (!players.some((p) => p.id === speakerId)) throw new Error('Speaker must be one of the players');
  return {
    edition,
    round: 1,
    phase: 'strategy',
    players,
    speakerId,
    custodiansRemoved,
    zeroTokenHolderId: defaultZeroTokenHolder(players),
    tradeGoods: Object.fromEntries(STRATEGY_CARDS.map((c) => [c.id, 0])),
    picks: [],
    actionTurnId: null,
    used: [],
    passed: [],
    checklist: [],
    speakerPrompt: false,
  };
}

function startNextRound(state: GameState): GameState {
  return {
    ...state,
    round: state.round + 1,
    phase: 'strategy',
    zeroTokenHolderId: defaultZeroTokenHolder(state.players),
    picks: [],
    actionTurnId: null,
    used: [],
    passed: [],
    checklist: [],
    speakerPrompt: false,
  };
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME':
      return createGame(action.payload);

    case 'PICK_CARD': {
      if (state.phase !== 'strategy') return state;
      const picker = currentPicker(state);
      if (!picker || !availableCards(state).includes(action.cardId)) return state;
      return {
        ...state,
        picks: [...state.picks, { playerId: picker.id, cardId: action.cardId }],
        // The player takes the trade goods lying on the card.
        tradeGoods: { ...state.tradeGoods, [action.cardId]: 0 },
      };
    }

    case 'UNDO_PICK':
      // Only the picks of the running strategy phase can be corrected. Trade goods
      // already taken are not restored here; the table puts them back by hand.
      if (state.phase !== 'strategy' || state.picks.length === 0) return state;
      return { ...state, picks: state.picks.slice(0, -1) };

    case 'SET_ZERO_TOKEN':
      if (state.phase !== 'strategy') return state;
      return { ...state, zeroTokenHolderId: action.playerId };

    case 'START_ACTION_PHASE': {
      if (state.phase !== 'strategy' || !picksComplete(state)) return state;
      // Each unpicked strategy card receives one trade good.
      const tradeGoods = { ...state.tradeGoods };
      for (const id of availableCards(state)) tradeGoods[id] = (tradeGoods[id] ?? 0) + 1;
      const next: GameState = { ...state, phase: 'action', tradeGoods };
      return { ...next, actionTurnId: initiativeOrder(next)[0].id };
    }

    case 'TOGGLE_CARD_USED': {
      if (state.phase !== 'action') return state;
      if (!state.picks.some((p) => p.cardId === action.cardId)) return state;
      const nowUsed = !state.used.includes(action.cardId);
      return {
        ...state,
        used: toggle(state.used, action.cardId),
        // Using Politics means choosing a new speaker.
        speakerPrompt: action.cardId === POLITICS ? nowUsed : state.speakerPrompt,
      };
    }

    case 'ADVANCE': {
      if (state.phase !== 'action' || !state.actionTurnId) return state;
      return { ...state, actionTurnId: nextActivePlayer(state, state.actionTurnId) };
    }

    case 'PASS': {
      const id = state.actionTurnId;
      if (state.phase !== 'action' || !id || !canPass(state, id)) return state;
      const passed = [...state.passed, id];
      if (passed.length === state.players.length) {
        return { ...state, passed, actionTurnId: null, phase: 'status', checklist: [] };
      }
      const next = { ...state, passed };
      return { ...next, actionTurnId: nextActivePlayer(next, id) };
    }

    case 'SET_SPEAKER':
      if (!state.players.some((p) => p.id === action.playerId)) return state;
      return { ...state, speakerId: action.playerId, speakerPrompt: false };

    case 'DISMISS_SPEAKER_PROMPT':
      return { ...state, speakerPrompt: false };

    case 'TOGGLE_CUSTODIANS':
      return { ...state, custodiansRemoved: !state.custodiansRemoved };

    case 'TOGGLE_STEP':
      if (state.phase !== 'status' && state.phase !== 'agenda') return state;
      return { ...state, checklist: toggle(state.checklist, action.stepId) };

    case 'END_STATUS':
      if (state.phase !== 'status') return state;
      return state.custodiansRemoved ? { ...state, phase: 'agenda', checklist: [] } : startNextRound(state);

    case 'END_AGENDA':
      if (state.phase !== 'agenda') return state;
      return startNextRound(state);
  }
}
