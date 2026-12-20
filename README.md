# Twilight Imperium 4 Companion

A lightweight web app for one shared tablet or laptop at the table during a Twilight Imperium 4th Edition game. It tracks the round, speaker, strategy-card picks, the action-phase turn order, and the checklists between rounds.

## Features

- **Setup**: edition (Vanilla, Prophecy of Kings, Thunder's Edge), 3–6 or 3–8 players, names, factions and colors entered in clockwise seating order, starting speaker.
- **Strategy phase**: picks start with the speaker and go clockwise. With 3–4 players everyone picks two cards. Shows trade goods on unpicked cards and sets the Naalu "0" token holder.
- **Action phase**: turn order by initiative (lowest card, 0 token first). *End turn* moves to the next player who hasn't passed. Each strategy card can be marked as used. *Pass* is only allowed once all of a player's cards are used. Using Politics asks for the new speaker.
- **Status / agenda phase**: step-by-step checklists. The agenda phase runs only once the custodians token has been removed from Mecatol Rex (a toggle in the header).
- Always visible: round number, current phase, speaker, and the player order with colors, factions, strategy cards and whether each card was used.

- **Undo / redo**: buttons in the header show what they will revert or re-apply ("Undo: Cara picked Politics"). Keyboard: Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y to redo. The last 100 steps are kept. Starting a new game clears the history.

The game and its undo history are saved automatically in the browser (localStorage) after every change. A reload or a closed tab resumes where you left off, and undo still works. *New game* deletes the save.

## Development

Requires Node.js 20+.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

`npm run build` writes a static site to `dist/`, which can be hosted on any static host. The asset paths are relative, so it also works from a sub-path.

## Hosting on GitHub Pages

`.github/workflows/deploy.yml` runs the tests and the build on every pull request and every push to `main`. Pushes to `main` are then published to GitHub Pages.

One-time setup: in the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. After the next push to `main`, or a manual run from the Actions tab, the app is live at `https://<owner>.github.io/twilight-imperium-4-companion/`.

## Releasing

The version lives in `package.json` and is shown at the bottom of the app with the build commit (for example `v0.1.0 · a31db97`), so you can see which build an installed copy is running. Changes are recorded by hand in [`CHANGELOG.md`](CHANGELOG.md). A test fails if `package.json` has a version with no section in the changelog.

1. While working, list each change under `## [Unreleased]` in `CHANGELOG.md`.
2. To release, bump the version (`minor` for features or a save-format change, `patch` for fixes):

   ```bash
   npm version minor --no-git-tag-version
   ```

   Then rename `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD`, add a new empty `## [Unreleased]` above it, and update the links at the bottom of the changelog.
3. Merge to `main`. GitHub Pages publishes the new version automatically.
4. Tag the release, either by creating a GitHub Release in the web UI (which creates the tag) or from the command line:

   ```bash
   git tag vx.y.z && git push origin vx.y.z
   ```

## Using it on a tablet

Open the Pages address once on the tablet, then choose **Add to Home Screen** (Safari) or **Install app** (Chrome). The app then starts from its own icon, full screen, and works offline. The game is saved on that device.

## Project layout

- `src/data/`: static game data: editions, factions, strategy cards, phase checklists.
- `src/game/`: pure game logic (`reducer.ts`, `selectors.ts`) with unit tests.
- `src/ui/`: Preact components.

The Thunder's Edge faction names in `src/data/factions.ts` still need checking against the official rulebook.
