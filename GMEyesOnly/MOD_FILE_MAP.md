# GMEyesOnly — Mod File Map

Where each part of the Mod lives in `src/`.

## Entry Point & Startup

| File       | What it does                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `index.js` | `on('ready')`: state, useroptions, handouts, event handlers (chat, token moves, turn order, DeathTracker, TokenMod), the public API |

## Command Routing

| File          | What it does                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| `commands.js` | Parses `!eyesonly` words and flags, permissions, and every sub-command (roll, dice, group, reveal …) |
| `menu.js`     | Chat menus: main, player, kinds → pick → options, settings                                           |

## Rolling

| File            | What it does                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `roller.js`     | Sends `/sr`/`/ssr`, catches the result in `chat:message`, quiet inline fallback                       |
| `rolls.js`      | Makes a roll from a pack roll: modifier, expression, judging, keeping; dice and typed rolls; `onRoll` |
| `dice.js`       | Expressions (`2d20kh1+5[Stealth]`), checking typed dice, reading roll JSON                            |
| `outcomes.js`   | Pass/fail, PF2 degrees, flat checks, roll-under, D&D death saves                                      |
| `packs.js`      | Generic, D&D 5e and Pathfinder 2e packs; sheet detection; PF2 Lore rows                               |
| `sheet.js`      | Reading values (`getSheetItem`, `getAttrByName`), NPC test, death saves on both D&D sheets, PF2 Dying |
| `characters.js` | Controllers, player characters (by controller or sheet), targets from tokens and IDs                  |

## What People See

| File            | What it does                                                              |
| --------------- | ------------------------------------------------------------------------- |
| `cards.js`      | GM card or extras line (plan §4.4), player confirmation, reveal           |
| `support.js`    | Secret roll support: passive learning, the macro-button check, GM answers |
| `party.js`      | Party handout, group rolls, group card, group reveal                      |
| `deathsaves.js` | Counting and writing death saves, PF2 recovery, DeathTracker prompts      |
| `triggers.js`   | Trap triggers: set, clear, reset, area test, firing                       |
| `trays.js`      | Secret and Super-Secret Dice Tray handouts                                |
| `logbook.js`    | Secret Rolls Log handout                                                  |
| `journals.js`   | Help and Command Deck handouts, language buttons                          |
| `ready.js`      | Welcome card (first install) and ready card (setting)                     |
| `handouts.js`   | Shared handout styles, header with icon, and saving                       |
| `chat.js`       | Chat card builders (icon header, one-line box) and whispers               |
| `buttons.js`    | Lined-up buttons: `button()`, `buildButtonGrid`, `buildButtonRows`        |

## State, Settings and Text

| File                  | What it does                                                          |
| --------------------- | --------------------------------------------------------------------- |
| `state.js`            | `state.GMEyesOnly`, settings, support, party, rolls, groups, triggers |
| `constants.js`        | Names, defaults, settings list, colours                               |
| `integration.js`      | DeathTracker, HealthColors, death save owner, other Mods found        |
| `text.js`             | Translated text, roll and group names                                 |
| `i18n.js`, `locales/` | Locale lookup and the 24 language files                               |
| `utils.js`            | Small helpers                                                         |
