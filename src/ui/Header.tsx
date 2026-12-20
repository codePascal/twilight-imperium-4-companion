import type { Phase } from '../game/types';
import { type PhaseProps, playerById } from './util';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'action', label: 'Action' },
  { id: 'status', label: 'Status' },
  { id: 'agenda', label: 'Agenda' },
];

interface Props extends PhaseProps {
  onChangeSpeaker: () => void;
  onNewGame: () => void;
}

export function Header({ state, dispatch, onChangeSpeaker, onNewGame }: Props) {
  const speaker = playerById(state, state.speakerId);
  return (
    <header class="header">
      <div class="round">
        <span class="label">Round</span>
        <span class="round-number">{state.round}</span>
      </div>
      <ol class="phases" aria-label="Phases">
        {PHASES.map((p) => (
          <li
            key={p.id}
            class={[
              'phase',
              state.phase === p.id && 'current',
              p.id === 'agenda' && !state.custodiansRemoved && 'skipped',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-current={state.phase === p.id ? 'step' : undefined}
            title={p.id === 'agenda' && !state.custodiansRemoved ? 'Skipped until custodians are removed from Mecatol Rex' : undefined}
          >
            {p.label}
          </li>
        ))}
      </ol>
      <div class="header-tools">
        <button class="chip-button" onClick={onChangeSpeaker} title="Change speaker">
          <span class="label">Speaker</span> {speaker?.name}
        </button>
        <label class="toggle" title="Once the custodians token is removed from Mecatol Rex, every round has an agenda phase">
          <input type="checkbox" checked={state.custodiansRemoved} onChange={() => dispatch({ type: 'TOGGLE_CUSTODIANS' })} />
          Custodians removed
        </label>
        <button class="ghost" onClick={onNewGame}>
          New game
        </button>
      </div>
    </header>
  );
}
