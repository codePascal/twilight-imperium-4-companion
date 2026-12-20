import type { Phase } from '../game/types';
import { type PhaseProps, playerById } from './util';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'action', label: 'Action' },
  { id: 'status', label: 'Status' },
  { id: 'agenda', label: 'Agenda' },
];

interface Props extends PhaseProps {
  /** Label of the step undo would revert, if any. */
  undoLabel?: string;
  /** Label of the step redo would re-apply, if any. */
  redoLabel?: string;
  onUndo: () => void;
  onRedo: () => void;
  onChangeSpeaker: () => void;
  onNewGame: () => void;
}

export function Header({ state, dispatch, undoLabel, redoLabel, onUndo, onRedo, onChangeSpeaker, onNewGame }: Props) {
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
      <div class="history" role="group" aria-label="Undo and redo">
        <button class="history-button" disabled={!undoLabel} onClick={onUndo} title={undoLabel ? `Undo: ${undoLabel} (Ctrl+Z)` : 'Nothing to undo'}>
          <span class="label">↶ Undo</span>
          <span class="history-label">{undoLabel ?? 'Nothing to undo'}</span>
        </button>
        <button class="history-button" disabled={!redoLabel} onClick={onRedo} title={redoLabel ? `Redo: ${redoLabel} (Ctrl+Shift+Z)` : 'Nothing to redo'}>
          <span class="label">↷ Redo</span>
          <span class="history-label">{redoLabel ?? 'Nothing to redo'}</span>
        </button>
      </div>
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
