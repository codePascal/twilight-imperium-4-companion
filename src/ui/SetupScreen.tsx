import { useState } from 'preact/hooks';
import { EDITION_LIST, EDITIONS, type EditionId } from '../data/editions';
import { factionsForSets } from '../data/factions';
import type { StartGamePayload } from '../game/types';
import { Footer } from './Footer';

interface Row {
  name: string;
  factionId: string;
  colorId: string;
}

interface Props {
  onStart: (payload: StartGamePayload) => void;
}

const emptyRow = (colorId = ''): Row => ({ name: '', factionId: '', colorId });

export function SetupScreen({ onStart }: Props) {
  const [edition, setEdition] = useState<EditionId>('pok');
  const [rows, setRows] = useState<Row[]>(() => EDITIONS.pok.colors.slice(0, 6).map((c) => emptyRow(c.id)));
  const [speaker, setSpeaker] = useState(0);
  const [custodians, setCustodians] = useState(false);

  const ed = EDITIONS[edition];
  const factions = factionsForSets(ed.factionSets);

  const changeEdition = (id: EditionId) => {
    const next = EDITIONS[id];
    const factionIds = new Set(factionsForSets(next.factionSets).map((f) => f.id));
    const colorIds = new Set(next.colors.map((c) => c.id));
    setEdition(id);
    setRows((rs) =>
      rs.slice(0, next.maxPlayers).map((r) => ({
        ...r,
        factionId: factionIds.has(r.factionId) ? r.factionId : '',
        colorId: colorIds.has(r.colorId) ? r.colorId : '',
      })),
    );
    setSpeaker((s) => Math.min(s, next.maxPlayers - 1));
  };

  const changeCount = (n: number) => {
    setRows((rs) => {
      if (n <= rs.length) return rs.slice(0, n);
      const used = new Set(rs.map((r) => r.colorId));
      const free = ed.colors.filter((c) => !used.has(c.id));
      return [...rs, ...Array.from({ length: n - rs.length }, (_, i) => emptyRow(free[i]?.id))];
    });
    setSpeaker((s) => Math.min(s, n - 1));
  };

  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  // Choosing a color another player already has swaps the two colors.
  const changeColor = (i: number, colorId: string) =>
    setRows((rs) =>
      rs.map((r, j) => {
        if (j === i) return { ...r, colorId };
        if (colorId && r.colorId === colorId) return { ...r, colorId: rs[i].colorId };
        return r;
      }),
    );

  const factionTaken = (factionId: string, self: number) => rows.some((r, j) => j !== self && r.factionId === factionId);

  const errors: string[] = [];
  if (rows.some((r) => !r.name.trim())) errors.push('Every player needs a name.');
  if (rows.some((r) => !r.factionId)) errors.push('Every player needs a faction.');
  if (rows.some((r) => !r.colorId)) errors.push('Every player needs a color.');
  if (new Set(rows.map((r) => r.name.trim().toLowerCase())).size !== rows.length) errors.push('Player names must be unique.');

  const start = () => {
    if (errors.length) return;
    const players = rows.map((r, i) => ({ id: `p${i + 1}`, name: r.name.trim(), factionId: r.factionId, colorId: r.colorId }));
    onStart({ edition, players, speakerId: players[speaker].id, custodiansRemoved: custodians });
  };

  return (
    <div class="setup">
      <h1>Twilight Imperium 4 Companion</h1>
      <div class="setup-grid">
        <label class="field">
          <span>Edition</span>
          <select value={edition} onChange={(e) => changeEdition(e.currentTarget.value as EditionId)}>
            {EDITION_LIST.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span>Players</span>
          <select value={rows.length} onChange={(e) => changeCount(Number(e.currentTarget.value))}>
            {Array.from({ length: ed.maxPlayers - ed.minPlayers + 1 }, (_, i) => ed.minPlayers + i).map((n) => (
              <option key={n} value={n}>
                {n}
                {n <= 4 ? ' (2 strategy cards each)' : ''}
              </option>
            ))}
          </select>
        </label>
        <label class="toggle">
          <input type="checkbox" checked={custodians} onChange={() => setCustodians(!custodians)} />
          Custodians already removed (agenda phase active)
        </label>
      </div>

      <h2 class="panel-title">Players in clockwise seating order</h2>
      <table class="setup-table">
        <thead>
          <tr>
            <th>Seat</th>
            <th>Name</th>
            <th>Faction</th>
            <th>Color</th>
            <th>Speaker</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const color = ed.colors.find((c) => c.id === r.colorId);
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>
                  <input
                    aria-label={`Player ${i + 1} name`}
                    value={r.name}
                    placeholder={`Player ${i + 1}`}
                    onInput={(e) => update(i, { name: e.currentTarget.value })}
                  />
                </td>
                <td>
                  <select aria-label={`Player ${i + 1} faction`} value={r.factionId} onChange={(e) => update(i, { factionId: e.currentTarget.value })}>
                    <option value="">Choose faction…</option>
                    {factions.map((f) => (
                      <option key={f.id} value={f.id} disabled={factionTaken(f.id, i)}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <div class="color-cell">
                    <span class="color-dot" style={{ background: color?.hex ?? 'transparent' }} />
                    <select aria-label={`Player ${i + 1} color`} value={r.colorId} onChange={(e) => changeColor(i, e.currentTarget.value)}>
                      <option value="">Choose color…</option>
                      {ed.colors.map((c) => {
                        const holder = rows.findIndex((x, j) => j !== i && x.colorId === c.id);
                        return (
                          <option key={c.id} value={c.id}>
                            {c.name}
                            {holder >= 0 ? ` (swap with ${rows[holder].name.trim() || `player ${holder + 1}`})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </td>
                <td>
                  <input
                    type="radio"
                    name="speaker"
                    aria-label={`Player ${i + 1} is speaker`}
                    checked={speaker === i}
                    onChange={() => setSpeaker(i)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div class="setup-actions">
        <button class="ghost" onClick={() => setSpeaker(Math.floor(Math.random() * rows.length))}>
          Random speaker
        </button>
        <button class="primary big" disabled={errors.length > 0} onClick={start}>
          Start game
        </button>
      </div>
      {errors.length > 0 && (
        <ul class="errors">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      <Footer />
    </div>
  );
}
