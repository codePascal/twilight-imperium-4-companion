import { useEffect, useReducer, useState } from 'preact/hooks';
import { reducer } from '../game/reducer';
import { loadGame, saveGame } from '../game/storage';
import type { Action, GameState } from '../game/types';
import { ActionPhase } from './ActionPhase';
import { Checklist } from './Checklist';
import { Header } from './Header';
import { PlayerTable } from './PlayerTable';
import { SetupScreen } from './SetupScreen';
import { SpeakerDialog } from './SpeakerDialog';
import { StrategyPhase } from './StrategyPhase';

type AppAction = Action | { type: 'NEW_GAME' };

function appReducer(state: GameState | null, action: AppAction): GameState | null {
  if (action.type === 'NEW_GAME') return null;
  if (action.type === 'START_GAME') return reducer(state as GameState, action);
  return state ? reducer(state, action) : state;
}

export function App() {
  // Resume a game saved in this browser, and save after every change.
  const [state, dispatch] = useReducer(appReducer, null, () => loadGame());
  const [changingSpeaker, setChangingSpeaker] = useState(false);
  useEffect(() => saveGame(state), [state]);

  if (!state) return <SetupScreen onStart={(payload) => dispatch({ type: 'START_GAME', payload })} />;

  const newGame = () => {
    if (confirm('Abandon the current game and start a new one?')) dispatch({ type: 'NEW_GAME' });
  };

  return (
    <div class="app">
      <Header state={state} dispatch={dispatch} onChangeSpeaker={() => setChangingSpeaker(true)} onNewGame={newGame} />
      <main class="layout">
        <section class="panel table-panel">
          <PlayerTable state={state} dispatch={dispatch} />
        </section>
        <section class="panel phase-panel">
          {state.phase === 'strategy' && <StrategyPhase state={state} dispatch={dispatch} />}
          {state.phase === 'action' && <ActionPhase state={state} dispatch={dispatch} />}
          {(state.phase === 'status' || state.phase === 'agenda') && <Checklist state={state} dispatch={dispatch} />}
        </section>
      </main>
      {(state.speakerPrompt || changingSpeaker) && (
        <SpeakerDialog
          state={state}
          reason={state.speakerPrompt ? 'Politics was used: choose the new speaker.' : 'Choose the new speaker.'}
          onChoose={(playerId) => {
            dispatch({ type: 'SET_SPEAKER', playerId });
            setChangingSpeaker(false);
          }}
          onCancel={() => {
            dispatch({ type: 'DISMISS_SPEAKER_PROMPT' });
            setChangingSpeaker(false);
          }}
        />
      )}
    </div>
  );
}
