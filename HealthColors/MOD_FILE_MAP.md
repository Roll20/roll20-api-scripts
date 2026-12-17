# HealthColors — Mod File Map

Where each part of the Mod lives in `src/`.

## Entry Point & Startup

| File          | What it does                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| `index.js`    | `on('ready')`: install check, handout icon and Help handout, event handlers, ready card; the public API |
| `install.js`  | State set-up and migrations, default effects, reset and reset-all                                       |
| `ready.js`    | Welcome card on first start, ready card when `showReadyMessage` is on                                   |
| `oneclick.js` | One-Click options: reading `globalconfig`, the per-setting checks (also used by `!aura set`)            |

## Commands & Menus

| File          | What it does                                                                             |
| ------------- | ---------------------------------------------------------------------------------------- |
| `commands.js` | `!aura` parsing, GM check, option tables, `!aura set`, the special options               |
| `menu.js`     | The GM settings menu and the read-only `!aura settings` snapshot (one panel builder)     |
| `handout.js`  | The GM-only Help handout, its styles, the Languages table and the journal icon           |
| `owners.js`   | Who handles what with DeathTracker (`state.ModOwners`), `!aura owner`, `ownersChanged()` |

## Health Colours

| File          | What it does                                                                     |
| ------------- | -------------------------------------------------------------------------------- |
| `health.js`   | `handleToken`: reads the bar, picks the colour, applies aura or tint and markers |
| `tokens.js`   | Writing the aura, tint and nameplates to a token; releasing Aura 1               |
| `shapes.js`   | The six Roll20 aura shapes plus Auto, Auto Border and Keep                       |
| `refresh.js`  | Refreshing every token or the selected ones; switching aura and tint mode        |
| `defaults.js` | `DEFAULTS`, colour palettes, built-in effect names, default effect definitions   |

## Effects

| File            | What it does                                                                    |
| --------------- | ------------------------------------------------------------------------------- |
| `fx.js`         | Heal and hurt effects (colour, built-in or custom), death sound, `!aura listfx` |
| `attributes.js` | The per-character `USECOLOR`, `USEBLOOD` and `USEHEAL` attributes               |

## Death Save Integration

| File                  | What it does                                                                 |
| --------------------- | ---------------------------------------------------------------------------- |
| `deathsaves.js`       | `!aura deathsaves`, the dying/stable/dead markers, sync                      |
| `deathsave-fields.js` | Field-name aliases and counting checked boxes                                |
| `deathsave-probe.js`  | Reading the fields (legacy attributes, `getSheetItem`, chat probe), watching |
| `deathsave-debug.js`  | `debug`, `attrs`, `watch` and `watchstatus`                                  |
| `markers.js`          | Checking marker tags, `!aura deathsaves markers`                             |
| `sandbox.js`          | The Mod Script Sandbox version and the Beacon-sheet notice                   |

## Events & Other Mods

| File           | What it does                                                                    |
| -------------- | ------------------------------------------------------------------------------- |
| `events.js`    | Chat, token, attribute and new-token listeners; the death-save poll; `update()` |
| `observers.js` | TokenMod and SmartAoE token-change hooks, SmartAoE 0 HP markers                 |

## Text & Look

| File           | What it does                                                                  |
| -------------- | ----------------------------------------------------------------------------- |
| `chat.js`      | Chat cards, one-line messages, warnings, errors, buttons, grids, rows, tables |
| `constants.js` | Name, version, command, timings, icon and the `COLOR_*` roles                 |
| `text.js`      | `tr`, `rich`, `richList` in the GM's chosen language                          |
| `i18n.js`      | Locale lookup, fallback to en-US, text direction                              |
| `locales/`     | `metadata.js` (24 languages, flags), `index.js`, one file per language        |
| `normalize.js` | Checking setting values                                                       |
| `refusals.js`  | The "cannot set" message for a bad setting value                              |
| `utils.js`     | Colours, escaping for chat and HTML, query-safe text                          |
