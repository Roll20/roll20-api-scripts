# Blood and Honor — Developer Guide

## Project Layout

| Path                         | Purpose                                                             |
| ---------------------------- | ------------------------------------------------------------------- |
| `src/`                       | ES module source. `src/index.js` is the Rollup entry point.         |
| `src/locales/locale/*.js`    | Translations. `en-US.js` is the source; the others follow it.       |
| `tests/`                     | Node test runner suite (`*.test.mjs`), helpers and the Roll20 stub. |
| `scripts/`                   | Build, version bump and locale check/sync scripts.                  |
| `BloodAndHonor.js`           | Generated bundle for the One-Click library. Do not edit.            |
| `<version>/BloodAndHonor.js` | Generated snapshot for each released version.                       |
| `0.1/` … `0.8.2/`            | John C.'s and The Aaron's releases, as published. Never edit them.  |
| `script.json`                | One-Click metadata and useroptions.                                 |

## Building and Testing

```bash
npm install
npm run build -- --no-bump   # build without changing the version
npm test
npm run coverage             # tests with line coverage of src/, writes coverage/lcov.info for SonarQube
npm run format
node scripts/check-locale.mjs
```

`npm run build` with no arguments bumps the patch version first; pass `--no-bump` while working, or an explicit version to release. The build writes both `BloodAndHonor.js` and `<version>/BloodAndHonor.js`.

## Module Responsibilities

| Module           | Responsibility                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `index.js`       | Startup, event registration, guarded handlers, the global `BloodAndHonor` object.                                             |
| `ready.js`       | The welcome card (first install) and the ready card (each start, when `showReadyMessage` is on).                              |
| `triggers.js`    | The rules: `judgeHp` (spatter, pool), `judgeMove` (trail), levels, last-seen hit points, DeathTracker status.                 |
| `decals.js`      | Laying blood graphics and recording them; clearing, undo, page cap, lifetime, bringing blood to the front.                    |
| `watch.js`       | Finds hit point changes Roll20 never reports: re-checks after Mod commands, and linked attribute changes.                     |
| `hp.js`          | Which bar holds hit points, reading it, and the value before a change.                                                        |
| `rules.js`       | Who bleeds and in what colour: stored rules, GM-notes words, player or NPC.                                                   |
| `images.js`      | The nine default image slots, replacements, further images and picking one.                                                   |
| `integration.js` | Finding other Mods (DeathTracker, HealthColors, TokenMod, SmartAoE) and listening to them.                                    |
| `commands.js`    | `!blood` parsing and routing.                                                                                                 |
| `menu.js`        | Chat cards: menu, settings, levels, amounts, images, status, help; the command list.                                          |
| `journals.js`    | Help and Command Deck handouts.                                                                                               |
| `state.js`       | Persistent state, setting validation, levels and amounts parsing, One-Click options, rules, pages switched off.               |
| `dice.js`        | `randomInteger` helpers: a roll, a chance, a value in a range.                                                                |
| `chat.js`        | Chat cards, buttons, whispers and errors.                                                                                     |
| `i18n.js`        | Translation lookup (`t`, `tRaw`), locale normalisation and text direction (right-to-left cards, commands kept left to right). |
| `constants.js`   | Build placeholders, the command, defaults, choices, colours, image addresses and timings.                                     |
| `utils.js`       | Small helpers: escaping, number parsing, colours, GM notes, image addresses.                                                  |

## State

`state.BloodAndHonor`:

```js
{
  schemaVersion: 1,
  version: '1.1.0',
  settings: { /* DEFAULT_SETTINGS keys */ },
  images: { spatter1: 'address' | 'off', /* … only slots that were changed */ extra: { spatter: [], pool: [] } },
  levels: [{ percent: 50, amount: 'light' }, /* one to five, highest first */],
  amounts: { light: { min, max, size, hit, move }, moderate: {…}, heavy: {…} },
  rules: { [characterId or tokenId]: { bleed?: boolean, colour?: string } },
  pages: { [pageId]: { off: true } },
  decals: { [pageId]: [{ id, kind, at, g }] }, // the record of blood laid, oldest first; g is the undo group
  last: { pageId, group }, // what undo removes
  nextGroup: 1,
  notices: { useroptions: {}, noImages: false },
}
```

There is nothing to migrate from 0.8, which kept no state.

## Public API

Other Mods are top-level `const`s in the sandbox, so look Blood and Honor up by name and check it is there:

```js
if (typeof BloodAndHonor !== 'undefined' && BloodAndHonor.clear) {
  BloodAndHonor.clear({ pageId });
}
```

No call throws. A bad argument gives `null`, an empty list or 0, and one line in the log.

| Call                                     | What it does                                                                                                                                 | Returns         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `BloodAndHonor.version`                  | The version, as text.                                                                                                                        | `'1.1.0'`       |
| `spatter(token, { size, colour })`       | Lays a spatter at a token now. `size` is a percentage of the token's width (up to 300); `colour` a name or hex colour. Both may be left out. | graphic or null |
| `pool(token, { colour })`                | Lays a pool under a token now.                                                                                                               | graphic or null |
| `trail(token, points)`                   | Lays a trail along `[{x, y}, …]` in pixels; the token's last move when left out.                                                             | graphics        |
| `check(token, previousHp)`               | Judges a token after your Mod changed its hit points with `set` (Roll20 raises no event for that). `previousHp` may be left out.             | graphics        |
| `clear({ pageId, all, tokenId, sweep })` | Removes blood on a page, everywhere (`all: true`) or around a token. `sweep` also removes unrecorded blood on the page.                      | number removed  |
| `count(pageId)`                          | How much blood is recorded on a page.                                                                                                        | number          |
| `isEnabled(pageId)`                      | Whether blood is laid, for the game or for one page.                                                                                         | boolean         |

`token` is a Roll20 graphic or its ID. The by-hand calls (`spatter`, `pool`, `trail`) ignore the Who bleeds setting and the levels, as the GM's buttons do; `check` follows them.

### Telling Blood and Honor about your changes

A Mod that sets a hit point bar with `token.set(…)` raises no `change:graphic` event. Any one of these is enough:

1. Call `BloodAndHonor.check(token, previousHp)` after the change.
2. Offer `ObserveTokenChange(fn)` as TokenMod does and call each `fn(token, prev)`. Blood and Honor registers with TokenMod and SmartAoE at start-up.
3. Do nothing: with **Watch** on, bars on the pages someone is on are re-read 0.4, 1.5 and 4 seconds after every `!` command.

A change reported by more than one route is handled once (the last hit points handled for each token are remembered).

## Integration Notes

- **DeathTracker 1.0:** `sharedHpBar` reads its `bar` setting from `state.DeathTracker`; `deathTrackerBloodied` reads `bloodiedPercent`; `listenToDeathTracker` registers with `DeathTracker.onStatusChange` and lays the pool on a change to `dead` when `poolOn` is `dead`.
- **HealthColors:** its bar is read from `state.HealthColors` when DeathTracker is absent.
- **Combat Encounter Director 1.0.3:** calls `BloodAndHonor.clear` on reset and encounter load. Nothing here knows about CED.

## Platform Notes (Jumpgate, sandbox v1.5, December 2026)

- A graphic made by `createObj` lands at the back of the page's `_zorder`, behind the map image, so every decal is followed by `toFront`. `toBack` is never used on blood: it would put it under the map.
- On a page nobody has opened, the map image is not in the page's `_zorder` and is drawn over everything that is, so `toFront` on the blood does not help. `anchorMapImages` (once for each page in a sandbox session, and on `!blood front`) calls `toBack` on Map-layer graphics that are missing from `_zorder` and are not blood. `_zorder` read straight after `toBack` is stale.
- `lastmove` is a flat list `x0,y0,x1,y1,…` of the points before the current position; the token's `left`/`top` end the path.
- Image addresses must be in a Roll20 library and in `thumb` form. `normaliseAddress` converts `max`/`med`/`original` and refuses Marketplace and outside addresses.
- The handouts' journal icon (`HANDOUT_ICON_PATH` in `constants.js`) is a 100 px copy of the Mod's icon in MidNiteShadow7's Roll20 library. Roll20 stores a handout's icon as `max.webp` with a number added and shows it at its own size above the text, so the check for an icon already set matches the `/images/<id>/<key>/` path, and the file must stay small.
- Buttons line up (house rule): describe each with `button()` and lay them out with `buildButtonGrid` (equal columns; a single leftover button spans the row) or `buildButtonRows` (a label, then buttons in fixed-pixel columns at the right-hand edge). The table cell draws the button, so the cells of a row share one height, and the height is set from the longest label (`buttonLines`, a guess from the label length and the column width), so a wrapped label does not leave its neighbours short. The settings card works the height out once for all its sections. There is no inline button helper: a button sitting in running text would break the rule.
- The default images were drawn for this Mod and uploaded to MidNiteShadow7's Roll20 library; their addresses are in `constants.js` (`DEFAULT_IMAGES`). The image files and the script that drew them are kept outside the repository.
- Colour: red uses the red image set untinted. Other colours use the dark-grey set with tint `clamp(2 × wanted − 55)` per channel, which lands close to the wanted colour. A GM's own image is tinted with the colour itself.
- Removing many graphics at once stalls the sandbox, so removals are queued 25 at a time, 200 ms apart.
- `Campaign().get('playerspecificpages')` is `false`, not an object, when no player has a page of their own.
- A GM's current page is `player.get('_lastpage')`; it is what the watch and the page commands use.

## Translations

`en-US.js` is the source. After changing English text, translate the changed keys in every other locale and run `node scripts/check-locale.mjs`, which checks that every key is present and that placeholders (`{name}`), flags (`--sweep`) and `!blood` are kept. `node scripts/sync-locales.mjs --keys <key,…>` fills in reworded keys; `--dry-run` shows what it would send.

Translations use the shared glossary (`mod-standardisation/shared-glossary.md`): one word for token, Command Deck, handout and GM in each language, the same in every Mod. `tests/locales.test.mjs` fails when a language uses one of the words it replaced, when a text is left in English by mistake (texts that are rightly the same as English are listed there), or when a narrow button's label would break inside a word. The handout names `Blood and Honor - Help` and `Blood and Honor - Command Deck` stay in English in every language, because the Mod finds its handouts by them. README changes must be carried into the `handout` section, which builds the Help handout.
