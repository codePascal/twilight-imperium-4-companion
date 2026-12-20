# TI4 Companion: Requirements

## 1. Purpose

Twilight Imperium 4th Edition is a long game with a lot of bookkeeping between player turns: who is speaker, who picks the next strategy card, who acts next, which strategy cards have been used, who has passed, and which steps come at the end of a round. The TI4 Companion takes over this bookkeeping so the players can concentrate on the game.

The app runs on one shared device on the table. It is a guide and record of the round flow, not a rules engine. The board state (units, planets, objectives, cards in hand) stays on the physical table.

## 2. Scope

**In scope**
- Game setup: edition, players, factions, colors, seating order, speaker.
- Strategy phase: pick order and strategy card selection.
- Action phase: turn order, strategy card usage, passing.
- Status and agenda phases: checklists of the steps to carry out.
- Always-visible overview of round, phase, speaker and players.
- Correcting mistakes, and resuming an interrupted game.

**Out of scope** (possible later additions)
- Victory point and objective tracking.
- Turn timers.
- Tracking units, planets, technologies, trade goods held by players, or action cards.
- The *Twilight's Fall* game mode from Thunder's Edge.
- Several saved games at once, or syncing a game between devices.

## 3. Context of use

- **Device:** one tablet in landscape orientation, or a laptop, placed where all players can see it. A phone works, but is not the main target.
- **Users:** any player at the table, usually the host. No accounts or roles.
- **Environment:** often without reliable internet. Games last several hours and may be paused overnight.

## 4. Game rules the app follows

### 4.1 Editions

| Edition | Players | Colors | Factions |
|---|---|---|---|
| Vanilla (base game) | 3–6 | Red, Blue, Green, Yellow, Purple, Black | 17 base factions |
| Prophecy of Kings (PoK) | 3–8 | Base colors + Orange, Pink | Base + 7 PoK factions + Council Keleres |
| Thunder's Edge (requires PoK) | 3–8 | As PoK | As PoK + 5 Thunder's Edge factions |

Thunder's Edge uses revised versions of the Construction (4) and Warfare (6) strategy cards. Their numbers and names are unchanged.

### 4.2 Round structure

Each round consists of the **Strategy**, **Action** and **Status** phases. The **Agenda** phase follows only once the custodians token has been removed from Mecatol Rex; from then on it is part of every round.

### 4.3 Strategy phase

- The eight strategy cards are numbered 1–8: Leadership, Diplomacy, Politics, Construction, Trade, Warfare, Technology, Imperial. The number is the card's **initiative**.
- Picking starts with the **speaker** and continues **clockwise** in seating order.
- With **3–4 players**, every player picks **two** cards (two laps around the table); with 5–8 players, one card each.
- At the end of the phase, each card nobody picked receives **one trade good**. The trade goods add up over rounds and go to the player who next picks that card.
- The holder of the **Naalu "0" token** has initiative 0. That is normally the Naalu player, but the token can be given to another player (Gift of Prescience).

### 4.4 Action phase

- Players take turns in **initiative order**: the 0 token holder first, then ascending by each player's lowest strategy card number.
- Each turn a player performs one action, then the next player who has not passed takes a turn. When only one player remains, that player keeps taking turns.
- A player may **pass** only after performing the strategic action of **every** strategy card they hold. Passed players are skipped for the rest of the phase.
- The phase ends when all players have passed.
- Performing the strategic action of **Politics** (3) means choosing a new speaker.

### 4.5 Status phase

Steps, in order:
1. Score objectives, in initiative order (up to 1 public and 1 secret objective per player).
2. The speaker reveals the next public objective.
3. Each player draws 1 action card.
4. Remove command tokens from the board.
5. Gain 2 command tokens and redistribute.
6. Ready cards.
7. Repair units.
8. Return strategy cards.

### 4.6 Agenda phase

1. First agenda: the speaker reveals an agenda; voting starts with the player to the speaker's left and goes clockwise; the speaker votes last; resolve the outcome.
2. Second agenda: the same again.
3. Ready planets.

## 5. Use cases

**UC-1 Start a game.** The host chooses the edition and number of players, enters each player's name, faction and color in clockwise seating order, and marks the starting speaker. If the custodians token is already removed (for example when continuing a game started elsewhere), the host can say so. The game starts in round 1, strategy phase.

**UC-2 Select strategy cards.** The app shows which player is *on the clock*. That player picks a card on the screen, and the next player in pick order is on the clock. After the last pick, the host confirms who holds the Naalu "0" token, and the action phase starts.

**UC-3 Play the action phase.** The app shows whose turn it is. At the end of a turn, the host marks whether the player used the strategic action of a strategy card, then either ends the turn or records that the player passed. When everyone has passed, the status phase begins.

**UC-4 Change the speaker.** After the Politics card is used, the app asks for the new speaker. The speaker can also be changed manually at any time, for example because of an agenda or action card.

**UC-5 Finish the round.** The app lists the status-phase steps, and then the agenda-phase steps if the agenda phase is active. The table works through them and ticks them off, then starts the next round.

**UC-6 Correct a mistake.** A wrong tap (wrong card picked, turn ended too early, wrong player passed) is reverted with undo; an undo can itself be reverted with redo.

**UC-7 Resume a game.** After the browser is reloaded or closed, or the device restarts, the game continues exactly where it stopped.

**UC-8 Use the app offline and keep it up to date.** The app is installed on the tablet from its web address, starts from its own icon and works without internet. The players can see which version is running.

## 6. Functional requirements

### Setup
- **FR-S1** The edition determines the allowed player count, colors and factions (section 4.1).
- **FR-S2** Players are entered in clockwise seating order with a name, faction and color. Names, factions and colors must each be unique. The game cannot start until every field is filled in.
- **FR-S3** Choosing a color that another player already has swaps the two players' colors.
- **FR-S4** One player is marked as the starting speaker; a random choice is available.
- **FR-S5** It can be set whether the custodians token is already removed.

### Strategy phase
- **FR-ST1** The app shows the player on the clock and their position in the pick sequence, following the rules in section 4.3.
- **FR-ST2** Tapping an available card assigns it to the player on the clock. Cards already picked show their owner and cannot be picked again.
- **FR-ST3** Unpicked cards show the trade goods lying on them. Trade goods are added and taken as described in section 4.3.
- **FR-ST4** After all picks, the 0 token holder is confirmed before the action phase starts. It defaults to the Naalu player, and can be changed to any player or to nobody.

### Action phase
- **FR-A1** The app shows the current player with their faction and strategy cards.
- **FR-A2** Each strategy card can be marked as used or unused.
- **FR-A3** *End turn* moves to the next player who has not passed, in initiative order, wrapping around.
- **FR-A4** *Pass* is available only when all of the current player's strategy cards are used, and explains why otherwise.
- **FR-A5** When the last player passes, the status phase starts.
- **FR-A6** Marking Politics as used asks for the new speaker. The current speaker can be kept.

### Always-visible overview
- **FR-D1** The current round number and phase are always shown. The agenda phase is shown as skipped while the custodians token is on Mecatol Rex.
- **FR-D2** The speaker is always shown and can be changed at any time.
- **FR-D3** The custodians status can be changed at any time; it decides whether the agenda phase follows the status phase.
- **FR-D4** A player list shows, for each player: color, name, faction, strategy card(s) with number and name, whether each card was used, initiative, and badges for speaker, 0 token, passed and on the clock.
- **FR-D5** The player list is ordered by pick order (from the speaker, clockwise) during the strategy phase, and by initiative in all other phases.

### End of round
- **FR-E1** The status phase shows the steps of section 4.5 as a checklist, together with the scoring order.
- **FR-E2** If the agenda phase is active, it follows with the steps of section 4.6 and the voting order.
- **FR-E3** Starting the next round increases the round number and clears the strategy cards, used markers and passes. The speaker and the trade goods on cards are kept.

### Corrections and persistence
- **FR-H1** Every change to the game can be undone and redone. At least the last 100 steps are kept.
- **FR-H2** The undo and redo controls name the step they would revert or re-apply (for example "Cara picked Politics").
- **FR-H3** Undo and redo are also available by keyboard: Ctrl/Cmd+Z, and Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y.
- **FR-H4** The game, including its undo history, is saved on the device after every change and restored when the app is opened again.
- **FR-H5** *New game* asks for confirmation, then discards the current game and its history.

### Version
- **FR-V1** The app shows its version and the build it was made from, with a link to the changelog.

## 7. Non-functional requirements

- **NFR-1 Lightweight.** A static web app with no backend and no accounts. The download stays small (well under 100 KB compressed).
- **NFR-2 Offline and installable.** After the first visit, the app works without internet and can be installed to the home screen (PWA). Installed copies update themselves.
- **NFR-3 Table usability.** Designed for a landscape tablet: on screens 1180 pixels wide or more, the header fits on one line; touch targets are at least 44 pixels; important information is readable from across the table. Player colors are always accompanied by names, so nothing relies on color alone.
- **NFR-4 Privacy.** All game data stays on the device. The app sends no game data anywhere.
- **NFR-5 Robustness.** A save is written immediately after each change, so closing the app straight away loses nothing. Missing, outdated or damaged saved data never stops the app from starting. If storage is full or unavailable, the game continues without saving.
- **NFR-6 Maintainability.** The game rules are implemented separately from the user interface and covered by automated tests. Game data (editions, factions, colors, strategy cards, checklist texts) lives in plain data files that are easy to edit.
- **NFR-7 Hosting.** The built app can be served from any static host, including from a sub-path such as GitHub Pages.

## 8. Open points

- The Thunder's Edge faction names need to be checked against the official rulebook.
- The revised Thunder's Edge strategy cards are only labelled as revised; their changed texts are not shown, since the app does not show any card texts.

## 9. Solution overview

- **Technology:** Preact and TypeScript, built with Vite as an installable PWA. Tests use Vitest.
- **Layers:**
  - `src/data/`: static game data (editions, factions, strategy cards, checklist steps).
  - `src/game/`: the game logic. A pure reducer turns the current game state and an action into the next state (`reducer.ts`). Derived values such as pick order, initiative order and whether a player may pass are computed in `selectors.ts`. `history.ts` wraps the reducer with labelled undo/redo, and `storage.ts` saves and loads the game in the browser's local storage, with a format version.
  - `src/ui/`: Preact components. The game screen is chosen by the current phase.
- **State:** a single plain, serializable object holding the edition, players in seating order, round, phase, speaker, custodians status, 0 token holder, trade goods per card, picks, used cards, passed players and checklist progress.
- **Versioning:** Semantic Versioning, with changes recorded in `CHANGELOG.md`. The version and build commit are added at build time.
