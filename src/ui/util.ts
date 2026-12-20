import { colorById } from '../data/editions';
import { factionById } from '../data/factions';
import type { Action, GameState, Player } from '../game/types';

export type Dispatch = (action: Action) => void;

export interface PhaseProps {
  state: GameState;
  dispatch: Dispatch;
}

export function playerById(state: GameState, id: string | null | undefined): Player | undefined {
  return state.players.find((p) => p.id === id);
}

export function factionName(player: Player): string {
  return factionById(player.factionId)?.name ?? player.factionId;
}

/** Inline style variables for a player's color. */
export function colorVars(player: Player): Record<string, string> {
  const c = colorById(player.colorId);
  return { '--pc': c?.hex ?? '#888', '--pc-ink': c?.ink ?? '#fff' };
}
