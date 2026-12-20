# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0, a **minor** bump means new features or a change to the save format, and a **patch** bump means fixes only.

## [Unreleased]

## [0.1.0] - 2026-12-20

First release.

### Added

- **Game setup**: edition (Vanilla, Prophecy of Kings, Thunder's Edge), 3–6 or 3–8 players, names, factions and colors in clockwise seating order, starting speaker. Choosing a color another player has swaps the two.
- **Strategy phase**: picks start with the speaker and go clockwise, with two cards each for 3–4 players. Unpicked cards collect trade goods. The Naalu "0" token holder is set before the action phase.
- **Action phase**: turn order by initiative (lowest card; the 0 token goes first). *End turn* skips players who have passed. Each strategy card has a "used" toggle. *Pass* is only allowed once all of a player's cards are used. Using Politics asks for the new speaker.
- **Status and agenda phases**: step-by-step checklists with scoring and voting order. The agenda phase runs only once the custodians token is removed from Mecatol Rex.
- **Always visible**: round, phase, speaker, and the player order with colors, factions, strategy cards and whether each card was used.
- **Autosave**: the game is saved in the browser after every change, and a reload resumes it.
- **Undo/redo**: up to 100 labelled steps. Keyboard shortcuts are Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y. The history is saved with the game.
- Installable app (PWA) that works offline.
- GitHub Pages deployment with tests on every pull request.
- App version and build commit shown at the bottom of the screen.

### Known issues

- The Thunder's Edge faction names have not been checked against the official rulebook yet.

[Unreleased]: https://github.com/codePascal/twilight-imperium-4-companion/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/codePascal/twilight-imperium-4-companion/releases/tag/v0.1.0
