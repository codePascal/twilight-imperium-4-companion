# TI4 Companion: Requirements & Implementation Plan

## Context
The repository is empty apart from LICENSE. The goal is a lightweight companion app for Twilight Imperium 4th Edition that runs on one shared tablet or laptop at the table. It runs the round flow: game setup, picking strategy cards, the action-phase turn order, and the checklists between rounds. Players then don't have to track speaker, initiative, used cards and phase steps by hand.

Decisions made with the user: cover the core rule gaps found in the review. Stack is Vite + TypeScript + Preact as a PWA. Target is a landscape tablet at the table. Thunder's Edge is standard mode only; Twilight's Fall is left out. Added later: autosave (the game is saved to localStorage after every change) and undo/redo (100 labelled steps, saved with the game, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y). Versioning: SemVer with a hand-written `CHANGELOG.md`, and the version is shown in the app (see README, "Releasing"). VP tracking and turn timers are not in scope for now. Game state stays plain serializable JSON so these can be added later.

### Rules review: corrections to the original use cases
- **Strategy picks set the order for the *current* round's action phase, not the next round's.** Picking always starts with the **speaker** and goes clockwise in seating order. Action-phase order is ascending initiative (the card number).
- With **3–4 players**, each player picks **2 cards** (two passes around the table). A player's initiative is their lower card number. They must use both cards before passing.
- A player can **pass** only after using all their strategy cards. Passed players are skipped. The action phase ends when everyone has passed.
- **Politics** (card 3) chooses a new speaker.
- Each strategy card left unpicked at the end of the strategy phase gets **+1 trade good**. The next player to pick it takes them.
- **Naalu "0" token**: its holder has initiative 0 and goes first. Usually that is the Naalu player, but the token can move to another player via the promissory note.
- The **agenda phase** happens only once the custodians token has been removed from Mecatol Rex.
- Round = Strategy → Action → Status → (Agenda).

## Requirements

**R1 Setup**
- Choose edition: Vanilla (3–6 players, 6 colors) / Prophecy of Kings (3–8 players, 8 colors) / Thunder's Edge (needs PoK; 3–8 players; adds TE factions; revised Construction and Warfare cards with the same numbers).
- Choose player count, limited by the edition.
- Enter players **in clockwise seating order**: name, faction (dropdown filtered by edition), color (filtered by edition). Faction and color must be unique.
- Choose the starting speaker.
- Optional: start with "custodians already removed" set to off.

**R2 Strategy phase**
- Show who is "on the clock": speaker first, then clockwise, two passes for 3–4 players.
- Tap a card to assign it to the current player. The next player is then on the clock. Picked cards are disabled.
- Unpicked cards show their trade-good count.
- When all picks are done: +1 TG on each remaining card, then confirm the 0-token holder (defaults to the Naalu player, can be changed or cleared), then go to the action phase.

**R3 Action phase**
- Order = ascending initiative (0-token holder = 0, otherwise the player's lowest card).
- The current player is highlighted. Actions:
  - **Advance**: next player who hasn't passed, wrapping around. If only one player remains, it stays on them.
  - **Use strategy card**: toggle per card. Using Politics opens a "choose new speaker" prompt.
  - **Pass**: disabled until all of the player's cards are used.
- When all players have passed, go to the status phase.

**R4 Display (always visible)**
- Header: current round number, phase, speaker, custodians toggle (can be switched any time; it activates the agenda phase from this round onward), manual "change speaker".
- Player table in the current phase's order. Columns: color swatch, name, faction, strategy card(s) with number and name, used/unused status, passed status, speaker badge, highlight for the player on the clock.

**R5 End of round: next steps**
- Status phase checklist, in rule order:
  1. Score objectives, in initiative order.
  2. Speaker reveals a public objective.
  3. Each player draws 1 action card.
  4. Remove command tokens from the board.
  5. Gain 2 command tokens and redistribute.
  6. Ready cards.
  7. Repair units.
  8. Return strategy cards.
- Then, if custodians are removed, the agenda phase checklist:
  - Agenda 1: speaker reveals; voting starts left of the speaker, speaker votes last; resolve.
  - Agenda 2: same.
  - Ready planets.
- "Start next round": round + 1, clear cards, used and passed flags, go to the strategy phase. Trade goods stay on cards.

## Architecture
- Single-page static app, no backend. The game logic is a **pure reducer** (`(state, action) => state`), separate from the UI so it can be unit-tested. Preact `useReducer` drives the views. The view is chosen by `state.phase`; no router.
- Static data lives in plain TS modules that are easy to edit. The TE faction list could not be checked against the official rulebook from this session, so it is marked for checking.

### File layout (new project)
- `package.json`, `vite.config.ts` (with `vite-plugin-pwa`), `tsconfig.json`, `index.html`, `README.md`
- `src/data/editions.ts`: editions, player ranges, colors, which faction sets are included
- `src/data/factions.ts`: Base 17 (Arborec … Yssaril Tribes); PoK 7 + Council Keleres; TE: Crimson Rebellion, Deepwrought Scholarate, Firmament/Obsidian, Last Bastion, Ral Nel Consortium (to check)
- `src/data/strategyCards.ts`: 1 Leadership … 8 Imperial
- `src/data/phaseSteps.ts`: status and agenda checklist text
- `src/game/types.ts`: `GameState { edition, round, phase, players[] (seat order), speakerId, custodiansRemoved, zeroTokenHolderId, cardTradeGoods, picks, pickCursor, actionCursor, used, passed, checklist }`
- `src/game/selectors.ts`: `cardsPerPlayer`, `pickOrder`, `initiative`, `initiativeOrder`, `nextActivePlayer`, `canPass`, `availableFactions/Colors`
- `src/game/reducer.ts`: actions `START_GAME`, `PICK_CARD`, `CONFIRM_ZERO_TOKEN`, `TOGGLE_CARD_USED`, `ADVANCE`, `PASS`, `SET_SPEAKER`, `TOGGLE_CUSTODIANS`, `TOGGLE_STEP`, `END_STATUS`, `END_AGENDA`/`NEXT_ROUND`
- `src/game/reducer.test.ts`: Vitest
- `src/ui/App.tsx`, `Header.tsx`, `PlayerTable.tsx`, `SetupScreen.tsx`, `StrategyPhase.tsx`, `ActionPhase.tsx`, `Checklist.tsx` (status and agenda), `SpeakerDialog.tsx`
- `src/styles.css`: landscape tablet layout, large touch targets, faction color swatches, dark theme

## Implementation steps
1. Scaffold the Vite + Preact + TS project, Vitest and the PWA plugin. Add npm scripts `dev`, `build`, `test`, `preview`.
2. Write the static data modules.
3. Write the types, selectors and reducer, test-first. Key tests:
   - pick order from the speaker, two passes for 3–4 players
   - TG accumulation on unpicked cards
   - initiative sorting, including the 0 token and the lower of two cards
   - Advance skips passed players and stays on the last one
   - Pass is blocked until all cards are used
   - all passed → status
   - Politics → speaker change
   - agenda phase only when custodians are removed
   - next round resets
4. Build the UI: Setup → Strategy → Action → Status checklist → Agenda checklist → next round. The header and player table are shared by all views.
5. Styling for a landscape tablet. PWA manifest and icons for offline use and installing.
6. README with run, build and deploy instructions. Optional: a GitHub Pages workflow.
7. Commit and push to `claude/optimistic-newton-oooxes`.

## Verification
- `npm test`: reducer/selector unit tests pass.
- `npm run build`: production build succeeds and the bundle stays small (target under 100 KB gzipped).
- Playwright run against `npm run preview` (preinstalled Chromium):
  - Script a 4-player PoK game: setup → 8 picks in speaker order → action order matches initiative → use cards, Advance, Pass → status checklist.
  - Toggle custodians → agenda checklist appears → next round starts at round 2 with the speaker kept or changed via Politics.
  - Take landscape tablet screenshots (deviceScaleFactor 2) to show the user.
