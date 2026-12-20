import { cardById } from '../data/strategyCards';
import { cardsOf, currentPicker, displayOrder, initiative } from '../game/selectors';
import { colorVars, factionName, type PhaseProps } from './util';

export function PlayerTable({ state, dispatch }: PhaseProps) {
  const onClock = state.phase === 'strategy' ? currentPicker(state)?.id : state.phase === 'action' ? state.actionTurnId : null;
  const orderLabel = state.phase === 'strategy' ? 'Pick order (from speaker, clockwise)' : 'Initiative order';

  return (
    <div>
      <h2 class="panel-title">{orderLabel}</h2>
      <ol class="players">
        {displayOrder(state).map((p) => {
          const cards = cardsOf(state, p.id);
          const passed = state.passed.includes(p.id);
          const init = initiative(state, p.id);
          return (
            <li
              key={p.id}
              class={['player', p.id === onClock && 'on-clock', passed && 'passed'].filter(Boolean).join(' ')}
              style={colorVars(p)}
            >
              <span class="swatch" aria-hidden="true" />
              <div class="who">
                <div class="name">
                  {p.name}
                  {p.id === state.speakerId && <span class="badge speaker">Speaker</span>}
                  {p.id === state.zeroTokenHolderId && <span class="badge zero">0 token</span>}
                  {passed && <span class="badge passed-badge">Passed</span>}
                  {p.id === onClock && <span class="badge clock">On the clock</span>}
                </div>
                <div class="faction">{factionName(p)}</div>
              </div>
              <div class="cards">
                {state.phase !== 'strategy' && Number.isFinite(init) && <span class="initiative" title="Initiative">{init}</span>}
                {cards.map((id) => {
                  const card = cardById(id);
                  const used = state.used.includes(id);
                  return (
                    <button
                      key={id}
                      class={['sc', used && 'used'].filter(Boolean).join(' ')}
                      style={{ '--sc': card.hex }}
                      disabled={state.phase !== 'action'}
                      aria-pressed={state.phase === 'action' ? used : undefined}
                      title={state.phase === 'action' ? (used ? 'Used: tap to undo' : 'Tap to mark as used') : card.name}
                      onClick={() => dispatch({ type: 'TOGGLE_CARD_USED', cardId: id })}
                    >
                      <span class="sc-num">{id}</span>
                      <span class="sc-name">{card.name}</span>
                      {state.phase !== 'strategy' && <span class="sc-state">{used ? '✓ used' : 'unused'}</span>}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
