import { cardById } from '../data/strategyCards';
import { canPass, cardsOf } from '../game/selectors';
import { colorVars, factionName, type PhaseProps, playerById } from './util';

export function ActionPhase({ state, dispatch }: PhaseProps) {
  const current = playerById(state, state.actionTurnId);
  if (!current) return null;
  const cards = cardsOf(state, current.id);
  const passAllowed = canPass(state, current.id);
  const remaining = state.players.length - state.passed.length;

  return (
    <div class="action">
      <h2 class="clock-title" style={colorVars(current)}>
        <span class="label">Current turn</span>
        <span class="clock-name">{current.name}</span>
        <span class="muted">{factionName(current)}</span>
      </h2>

      <div class="sc-toggles">
        {cards.map((id) => {
          const card = cardById(id);
          const used = state.used.includes(id);
          return (
            <label key={id} class={['sc-toggle', used && 'used'].filter(Boolean).join(' ')} style={{ '--sc': card.hex }}>
              <input type="checkbox" checked={used} onChange={() => dispatch({ type: 'TOGGLE_CARD_USED', cardId: id })} />
              <span class="sc-num">{id}</span>
              <span>
                <strong>{card.name}</strong>
                <br />
                <small>{used ? 'Strategic action used' : 'Strategic action used this turn?'}</small>
              </span>
            </label>
          );
        })}
      </div>

      <div class="action-buttons">
        <button class="primary big" onClick={() => dispatch({ type: 'ADVANCE' })}>
          {remaining === 1 ? 'End turn (last player)' : 'End turn → next player'}
        </button>
        <button class="danger big" disabled={!passAllowed} onClick={() => dispatch({ type: 'PASS' })}>
          Pass
        </button>
      </div>
      {!passAllowed && <p class="muted">A player can pass only after using the strategic action of every strategy card they hold.</p>}
      <p class="muted">
        {remaining} of {state.players.length} players still active. The status phase starts when everyone has passed.
      </p>
    </div>
  );
}
