import { AGENDA_STEPS, STATUS_STEPS } from '../data/phaseSteps';
import { cardById } from '../data/strategyCards';
import { createGame, reducer } from './reducer';
import { currentPicker } from './selectors';
import type { Action, GameState } from './types';

/** Most undo steps kept; older ones are dropped. */
export const HISTORY_LIMIT = 100;

/**
 * A state next to the present, plus the label of the action between the two:
 * in `past`, the action that led from `state` to the next state; in `future`,
 * the action that leads to `state`.
 */
export interface HistoryEntry {
  state: GameState;
  label: string;
}

export interface History {
  past: HistoryEntry[];
  present: GameState | null;
  future: HistoryEntry[];
}

export type HistoryAction = Action | { type: 'NEW_GAME' } | { type: 'UNDO' } | { type: 'REDO' };

export const emptyHistory = (present: GameState | null = null): History => ({ past: [], present, future: [] });

const nameOf = (state: GameState, id: string | null | undefined) =>
  state.players.find((p) => p.id === id)?.name ?? 'nobody';

/** Short description of what `action` does to `state`, shown on the undo/redo buttons. */
export function describeAction(state: GameState, action: Action): string {
  switch (action.type) {
    case 'START_GAME':
      return 'Start game';
    case 'PICK_CARD':
      return `${currentPicker(state)?.name ?? '?'} picked ${cardById(action.cardId).name}`;
    case 'SET_ZERO_TOKEN':
      return `0 token to ${nameOf(state, action.playerId)}`;
    case 'START_ACTION_PHASE':
      return 'Start action phase';
    case 'TOGGLE_CARD_USED':
      return `${cardById(action.cardId).name} marked ${state.used.includes(action.cardId) ? 'unused' : 'used'}`;
    case 'ADVANCE':
      return `End of ${nameOf(state, state.actionTurnId)}'s turn`;
    case 'PASS':
      return `${nameOf(state, state.actionTurnId)} passed`;
    case 'SET_SPEAKER':
      return `${nameOf(state, action.playerId)} became speaker`;
    case 'DISMISS_SPEAKER_PROMPT':
      return 'Kept the speaker';
    case 'TOGGLE_CUSTODIANS':
      return state.custodiansRemoved ? 'Custodians put back' : 'Custodians removed';
    case 'TOGGLE_STEP': {
      const step = [...STATUS_STEPS, ...AGENDA_STEPS].find((s) => s.id === action.stepId);
      return `${state.checklist.includes(action.stepId) ? 'Unchecked' : 'Checked'} "${step?.title ?? action.stepId}"`;
    }
    case 'END_STATUS':
      return state.custodiansRemoved ? 'Start agenda phase' : `Start round ${state.round + 1}`;
    case 'END_AGENDA':
      return `Start round ${state.round + 1}`;
  }
}

export function historyReducer(history: History, action: HistoryAction): History {
  switch (action.type) {
    case 'NEW_GAME':
      return emptyHistory();

    // A new game starts with a clean history: there is no undo back into setup.
    case 'START_GAME':
      return emptyHistory(createGame(action.payload));

    case 'UNDO': {
      const prev = history.past.at(-1);
      if (!prev || !history.present) return history;
      return {
        past: history.past.slice(0, -1),
        present: prev.state,
        future: [{ state: history.present, label: prev.label }, ...history.future],
      };
    }

    case 'REDO': {
      const [next, ...rest] = history.future;
      if (!next || !history.present) return history;
      return {
        past: [...history.past, { state: history.present, label: next.label }].slice(-HISTORY_LIMIT),
        present: next.state,
        future: rest,
      };
    }

    default: {
      const present = history.present;
      if (!present) return history;
      const next = reducer(present, action);
      // Actions the reducer ignored leave no undo step and keep the redo steps.
      if (next === present) return history;
      return {
        past: [...history.past, { state: present, label: describeAction(present, action) }].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
      };
    }
  }
}
