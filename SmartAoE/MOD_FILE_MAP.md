# SmartAoE — Mod File Map

Where each part of the Mod lives in `src/`.

## Entry Point & Commands

| File          | What it does                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| `index.js`    | The command table, the `chat:message` handler, `on('ready')` and the public API (`globalThis.SmartAoE`) |
| `create.js`   | `!smartaoe`: reads every parameter, spawns the control token and records the AoE                        |
| `once.js`     | `--once`: the IDs already used, so that only the first of several buttons places an AoE                 |
| `resource.js` | What an AoE costs its caster (`--resource`), and giving it back when it was never triggered             |
| `slots.js`    | `--slot` on a spell template: the question which spell slot to use, and its card                        |
| `trigger.js`  | `!smarttrigger`: finds the tokens in an AoE and rolls saves, damage and markers                         |
| `menu.js`     | `!smartaoe menu`, `set`, `spells`, `spell`, `shapes` and `help`, `!smarthelp` and `!smartclearcache`    |
| `commands.js` | The smaller commands: `!smartremove`, `!smartquery`, `!smartapply`, `!smartping…`, `!smartrotateorigin` |
| `events.js`   | Token moves (redraws the AoE) and token deletion (cleans up links)                                      |

## Drawing AoEs

| File          | What it does                                                                      |
| ------------- | --------------------------------------------------------------------------------- |
| `links.js`    | AoE links in `state.SmartAoE`: making, updating, finding and resetting them       |
| `paths.js`    | Spawning control tokens and building the outline paths of each shape              |
| `map.js`      | Redrawing an AoE's squares when its control or origin token moves                 |
| `layering.js` | Which layer an AoE is drawn on, and keeping the control tokens above the drawings |
| `geometry.js` | Grid maths: which squares a circle, cone, square, line or wall covers             |
| `walls.js`    | Dynamic lighting walls, doors and windows for `--blockedBy\|walls`                |
| `points.js`   | The point type                                                                    |

## Rolls, Damage and Output

| File            | What it does                                                                          |
| --------------- | ------------------------------------------------------------------------------------- |
| `options.js`    | Every `!smartaoe` parameter: its default and how its value is read (one table)        |
| `parsing.js`    | Arguments, inline rolls, sheet values, attribute replacement, each target's save roll |
| `rolls.js`      | Save names per game system, inline roll formatting and critical detection             |
| `damage.js`     | Applying damage to bars, status markers, math rules                                   |
| `linkedbars.js` | Passing a changed bar on to the 2024 sheet it is linked to                            |
| `modifiers.js`  | `--globalDamage`: the active Global Damage Modifiers of the D&D 5e (2014) sheet       |
| `applied.js`    | The stored results of each card: Apply, Apply all, changing the damage and Undo       |
| `npc.js`        | Who is a player character, for the Apply damage to setting and `--damageTo`           |
| `tokenmod.js`   | Changing tokens with `!token-mod` commands, for the Damage through TokenMod setting   |
| `removed.js`    | Tokens removed at 0 HP: Delete and Bring back                                         |
| `evasion.js`    | Evasion and Improved Evasion: who has it, when it counts, and the GM's card           |
| `explain.js`    | The hover text that says what changed a target's damage                               |
| `results.js`    | Collecting roll results and sending the results card                                  |
| `cards.js`      | Chat card HTML (title, rows, damage, description) and the card counters               |

## Setup, Help and Shared Code

| File           | What it does                                                                       |
| -------------- | ---------------------------------------------------------------------------------- |
| `install.js`   | `checkInstall`: state, the `AoEControlToken` character and `AoEGenerator` macro    |
| `help.js`      | The Help & Reference handout, in the chosen language                               |
| `spells.js`    | The spell templates: names, books, shapes and sizes, and the parameters each makes |
| `ready.js`     | The welcome card on first install and the optional ready card                      |
| `state.js`     | `state.SmartAoE`: settings (with the One-Click page's values) and notices          |
| `chat.js`      | House chat style: cards, buttons, message cards                                    |
| `text.js`      | Translated text helpers (`tr`, `rich`) and HTML escaping                           |
| `i18n.js`      | Locale lookup with English fallback; `src/locales/` holds the 24 languages         |
| `constants.js` | Name, version (filled in by the build), default card style, marker URLs            |
| `observers.js` | `ObserveTokenChange` hooks for other Mods                                          |
| `utils.js`     | Small helpers: numbers, jukebox, turn tracker                                      |
