# SceneScore: developer notes

## Build and test

```bash
npm install
npm run build -- --no-bump
npm test
npm run coverage
```

`SceneScore.js` and `1.0.0/SceneScore.js` are generated from `src/` by Rollup. `npm run build` with no arguments bumps the patch version first, so use `--no-bump` until 1.0.0 is released. The tests run the built file: build first.

## How it fits together

1. `events.js` watches Roll20 and tells `conductor.js` what has happened. Roll20 raises no event when another Mod moves the players or the turn, so it also looks once a second.
2. `conductor.js` picks the background playlist, highest first: the GM's choice, a creature's turn, combat, an area, a split party's page, the players' page. Moments and effects play over the top.
3. `player.js` starts and stops the sounds. The Mod plays Jukebox tracks itself. For Syrinscape and YouTube, `signals.js` sends a hidden message that the browser extension reads.
4. `panel.js` sends the extension's panel the playlists, the triggers and what is playing. The panel answers with the same commands a GM can type, as `!scenescore ext do …`, which send no cards.

## The signals

They are laid out at the top of `src/signals.js`. They hold IDs, names and volumes only. The Mod never sees the Syrinscape token, and the extension accepts signals only from this Mod.

## Delays

A sound with a delay joins the list of what is playing at once, with `due` set to the time it starts. `startDue()` starts whatever is due, so a sound that was stopped, or whose playlist has gone, is never started by an old timer. A restarted sandbox sets the timers again.

## Export

The export is JSON, percent-encoded so that Roll20's editor cannot change it: `SCENESCORE-EXPORT|1|<text>|END`. It holds no IDs of the game. Pages, characters and Jukebox tracks go by name. Import runs every part through the same checks as typed commands, and only adds.

## Things learned from Syrinscape

- One-shots never appear in its list of what is playing, so the extension times them by their longest recording.
- Moods, music and SFX repeat until they are stopped, whatever Loop says.
- A mood has no volume of its own. The extension turns down each sound in it.

## Translations

`src/locales/locale/en-US.js` is the source. After changing it, change the other 23 files too, then run:

```bash
node scripts/check-locale.mjs
```

Keep README.md and the Help handout (`handout` in the locale files) in step.
