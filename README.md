# Twilight Imperium 4 Companion

A lightweight web app for one shared tablet or laptop at the table during a Twilight Imperium 4th Edition game. It keeps track of the round, the speaker, strategy card picks, the action-phase turn order and the steps at the end of each round, so the players don't have to.

Supports the base game, Prophecy of Kings and Thunder's Edge, for 3–8 players.

For the full description of goals, rules, use cases and requirements, see [docs/requirements.md](docs/requirements.md). Changes between versions are listed in [CHANGELOG.md](CHANGELOG.md).

## Features

- **Setup:** edition, number of players, and each player's name, faction and color in clockwise seating order, plus the starting speaker.
- **Strategy phase:** shows who is on the clock, starting with the speaker and going clockwise. With 3–4 players everyone picks two cards. Unpicked cards collect trade goods. The Naalu "0" token holder is confirmed before the action phase.
- **Action phase:** turn order by initiative (lowest card; the 0 token goes first). *End turn* moves to the next player who hasn't passed. Each strategy card can be marked as used, and *Pass* is only allowed once all of a player's cards are used. Using Politics asks for the new speaker.
- **Status and agenda phases:** step-by-step checklists with scoring and voting order. The agenda phase runs only once the custodians token has been removed from Mecatol Rex (a toggle in the header).
- **Always visible:** round, phase, speaker, and the player order with colors, factions, strategy cards and whether each card was used.
- **Undo and redo:** the header buttons name the step they revert or re-apply ("Undo: Cara picked Politics"). Keyboard: Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y to redo.
- **Autosave:** the game and its undo history are saved on the device after every change. Reloading or closing the app resumes where you left off. *New game* discards the save.
- **Offline:** can be installed to the home screen and works without internet.

## Using it on a tablet

Open the app's web address once on the tablet, then choose **Add to Home Screen** (Safari) or **Install app** (Chrome). The app then starts from its own icon, full screen, and works offline. Installed copies update themselves; the version and build shown at the bottom of the screen tell you which one is running.

The game is saved in that browser on that device only.

## Development

Requires Node.js 20 or newer.

```bash
npm install
```

Start a development server with live reload:

```bash
npm run dev
```

Run the tests:

```bash
npm test
```

Build the production site into `dist/`:

```bash
npm run build
```

Serve the built site, also to other devices on the local network:

```bash
npx vite preview --host
```

### Project layout

- `src/data/`: game data: editions, factions, colors, strategy cards, checklist steps.
- `src/game/`: game logic (reducer, selectors, undo/redo history, storage), with unit tests.
- `src/ui/`: Preact components.
- `docs/requirements.md`: goals, rules, use cases and requirements.

## Hosting on GitHub Pages

`.github/workflows/deploy.yml` runs the tests and the build on every pull request and every push to `main`. Pushes to `main` are then published to GitHub Pages.

One-time setup: in the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. The app is then available at `https://<owner>.github.io/twilight-imperium-4-companion/`.

The build uses relative paths, so `dist/` can also be served from any other static host.

## Releasing

The version is set in `package.json` and follows Semantic Versioning: before 1.0, a **minor** bump means new features or a change to the save format, and a **patch** bump means fixes only. A test fails if the version has no section in `CHANGELOG.md`.

1. While working, list each change under `## [Unreleased]` in `CHANGELOG.md`.
2. To release, bump the version:

   ```bash
   npm version minor --no-git-tag-version
   ```

   Then rename `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD`, add a new empty `## [Unreleased]` above it, and update the links at the bottom of the changelog.
3. Merge to `main`. GitHub Pages publishes the new version.
4. Tag the release by creating a GitHub Release in the web UI, or from the command line:

   ```bash
   git tag vx.y.z && git push origin vx.y.z
   ```

## Known limitations

- The Thunder's Edge faction names have not yet been checked against the official rulebook.
- Victory points, objectives and timers are not tracked.
