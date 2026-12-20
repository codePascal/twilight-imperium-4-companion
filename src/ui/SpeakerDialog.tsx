import type { GameState } from '../game/types';
import { colorVars } from './util';

interface Props {
  state: GameState;
  reason: string;
  onChoose: (playerId: string) => void;
  onCancel: () => void;
}

export function SpeakerDialog({ state, reason, onChoose, onCancel }: Props) {
  return (
    <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="speaker-title">
      <div class="dialog">
        <h2 id="speaker-title">New speaker</h2>
        <p>{reason}</p>
        <div class="speaker-choices">
          {state.players.map((p) => (
            <button key={p.id} class="player-choice" style={colorVars(p)} onClick={() => onChoose(p.id)}>
              {p.name}
              {p.id === state.speakerId && <small> (current)</small>}
            </button>
          ))}
        </div>
        <button class="ghost" onClick={onCancel}>
          Keep current speaker
        </button>
      </div>
    </div>
  );
}
