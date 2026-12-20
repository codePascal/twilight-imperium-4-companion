import { useEffect, useLayoutEffect, useReducer, useState } from 'preact/hooks';
import { historyReducer } from '../game/history';
import { loadSession, saveSession } from '../game/storage';
import { ActionPhase } from './ActionPhase';
import { Checklist } from './Checklist';
import { Footer } from './Footer';
import { Header } from './Header';
import { PlayerTable } from './PlayerTable';
import { SetupScreen } from './SetupScreen';
import { SpeakerDialog } from './SpeakerDialog';
import { StrategyPhase } from './StrategyPhase';

/** Ctrl/Cmd+Z undoes; Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y redo. */
function shortcut(e: KeyboardEvent): 'UNDO' | 'REDO' | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null;
  const key = e.key.toLowerCase();
  if (key === 'z') return e.shiftKey ? 'REDO' : 'UNDO';
  if (key === 'y' && !e.shiftKey) return 'REDO';
  return null;
}

export function App() {
  // Resume the game (and its undo history) saved in this browser, and save after every change.
  const [history, dispatch] = useReducer(historyReducer, null, () => loadSession());
  const [changingSpeaker, setChangingSpeaker] = useState(false);
  // Layout effect, not useEffect: it runs right after rendering, so a reload or a
  // closed tab straight after an action cannot outrun the save.
  useLayoutEffect(() => saveSession(history), [history]);

  const state = history.present;
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      const type = shortcut(e);
      if (!type) return;
      e.preventDefault();
      setChangingSpeaker(false);
      dispatch({ type });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [!state]);

  if (!state) return <SetupScreen onStart={(payload) => dispatch({ type: 'START_GAME', payload })} />;

  const newGame = () => {
    if (confirm('Abandon the current game and start a new one?')) dispatch({ type: 'NEW_GAME' });
  };

  return (
    <div class="app">
      <Header
        state={state}
        dispatch={dispatch}
        undoLabel={history.past.at(-1)?.label}
        redoLabel={history.future[0]?.label}
        onUndo={() => {
          setChangingSpeaker(false);
          dispatch({ type: 'UNDO' });
        }}
        onRedo={() => {
          setChangingSpeaker(false);
          dispatch({ type: 'REDO' });
        }}
        onChangeSpeaker={() => setChangingSpeaker(true)}
        onNewGame={newGame}
      />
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
      <Footer />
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
