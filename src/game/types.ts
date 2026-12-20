import type { EditionId } from '../data/editions';

export type Phase = 'strategy' | 'action' | 'status' | 'agenda';

export interface Player {
  id: string;
  name: string;
  factionId: string;
  colorId: string;
}

export interface Pick {
  playerId: string;
  cardId: number;
}

export interface GameState {
  edition: EditionId;
  round: number;
  phase: Phase;
  /** Players in clockwise seating order. */
  players: Player[];
  speakerId: string;
  custodiansRemoved: boolean;
  /** Holder of the Naalu "0" initiative token this round, if any. */
  zeroTokenHolderId: string | null;
  /** Trade goods lying on each unpicked strategy card, by card id. */
  tradeGoods: Record<number, number>;
  /** Strategy card picks of the current round, in pick order. */
  picks: Pick[];
  /** Player whose turn it is during the action phase. */
  actionTurnId: string | null;
  /** Strategy cards whose strategic action was used this round. */
  used: number[];
  /** Players who passed this action phase. */
  passed: string[];
  /** Completed checklist step ids of the current status/agenda phase. */
  checklist: string[];
  /** Politics was just used: the new speaker should be chosen. */
  speakerPrompt: boolean;
}

export interface StartGamePayload {
  edition: EditionId;
  players: Player[];
  speakerId: string;
  custodiansRemoved: boolean;
}

export type Action =
  | { type: 'START_GAME'; payload: StartGamePayload }
  | { type: 'PICK_CARD'; cardId: number }
  | { type: 'UNDO_PICK' }
  | { type: 'SET_ZERO_TOKEN'; playerId: string | null }
  | { type: 'START_ACTION_PHASE' }
  | { type: 'TOGGLE_CARD_USED'; cardId: number }
  | { type: 'ADVANCE' }
  | { type: 'PASS' }
  | { type: 'SET_SPEAKER'; playerId: string }
  | { type: 'DISMISS_SPEAKER_PROMPT' }
  | { type: 'TOGGLE_CUSTODIANS' }
  | { type: 'TOGGLE_STEP'; stepId: string }
  | { type: 'END_STATUS' }
  | { type: 'END_AGENDA' };
