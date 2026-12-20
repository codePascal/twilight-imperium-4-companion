import { EDITIONS } from '../data/editions';
import { STRATEGY_CARDS } from '../data/strategyCards';
import { currentPicker, ownerOf, pickOrder, picksComplete } from '../game/selectors';
import { colorVars, type PhaseProps, playerById } from './util';

export function StrategyPhase({ state, dispatch }: PhaseProps) {
  const picker = currentPicker(state);
  const total = pickOrder(state).length;
  const complete = picksComplete(state);
  const revised = EDITIONS[state.edition].revisedStrategyCards;

  return (
    <div class="strategy">
      <div class="phase-head">
        {complete ? (
          <h2>All strategy cards chosen</h2>
        ) : (
          <h2 class="clock-title" style={picker ? colorVars(picker) : undefined}>
            <span class="label">On the clock</span>
            <span class="clock-name">{picker?.name}</span>
            <span class="muted">
              pick {state.picks.length + 1} of {total}
            </span>
          </h2>
        )}
        <button class="ghost" disabled={state.picks.length === 0} onClick={() => dispatch({ type: 'UNDO_PICK' })}>
          Undo last pick
        </button>
      </div>

      <div class="card-grid">
        {STRATEGY_CARDS.map((card) => {
          const owner = playerById(state, ownerOf(state, card.id));
          const tg = state.tradeGoods[card.id] ?? 0;
          return (
            <button
              key={card.id}
              class={['big-card', owner && 'taken'].filter(Boolean).join(' ')}
              style={{ '--sc': card.hex, ...(owner ? colorVars(owner) : {}) }}
              disabled={!!owner || complete}
              onClick={() => dispatch({ type: 'PICK_CARD', cardId: card.id })}
            >
              <span class="big-num">{card.id}</span>
              <span class="big-name">
                {card.name}
                {revised.includes(card.id) && <small> (revised)</small>}
              </span>
              {owner ? <span class="owner">{owner.name}</span> : tg > 0 && <span class="tg">+{tg} TG</span>}
            </button>
          );
        })}
      </div>

      {complete && (
        <div class="finish">
          <label class="field">
            <span>Naalu "0" token holder (goes first)</span>
            <select
              value={state.zeroTokenHolderId ?? ''}
              onChange={(e) => dispatch({ type: 'SET_ZERO_TOKEN', playerId: e.currentTarget.value || null })}
            >
              <option value="">Nobody</option>
              {state.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <p class="muted">Each unpicked card gets 1 trade good when the action phase starts.</p>
          <button class="primary big" onClick={() => dispatch({ type: 'START_ACTION_PHASE' })}>
            Start action phase
          </button>
        </div>
      )}
    </div>
  );
}
