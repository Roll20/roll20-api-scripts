# GMEyesOnly — Developer Guide

## Project Layout

```
GMEyesOnly/
├── GMEyesOnly.js          built bundle (do not edit)
├── 1.0.0/, 1.1.0/        the build of each version (the newest matches GMEyesOnly.js)
├── script.json            Mod Library metadata (version written by the build)
├── src/                   source modules (see MOD_FILE_MAP.md)
│   └── locales/locale/    one file per language; en-US.js is the source
├── tests/                 Node tests and the Roll20 stub
└── scripts/               build, version bump, locale sync and check
```

## How Secret Rolls Work Here

Found live on 23 November 2026 (sandbox v1.5, Mod Test Lab games):

- `sendChat(speaker, '/sr <expr>')` and `/ssr` work from a Mod. Roll20 shows the GM its own card **only in games served the new client** (`cdn.roll20.net/vtt/jumpgate/…`). Games still on the Legacy client (`vtt/legacy/…`) show nothing, and say "Unrecognized command" when someone types it.
- In both clients the sandbox gets `chat:message` with `type` `secretrollresult` or `supersecretrollresult`, `playerid` `API`, `origRoll` (the expression) and `content` (roll JSON with `total`). `secret` and `secrecy` (`secret`, `super`, `public`) are set too.
- `Campaign().get('_release')` is "jumpgate" in both clients, so the sandbox cannot tell them apart. The check in `support.js` uses a macro button instead: a macro runs in the clicker's browser, so only a client with secret rolls sends its `/sr`.
- Roll20 only shows "You have sent a secret roll to the GM" to someone who typed the roll, so `cards.confirmToPlayer` whispers it for the Mod's rolls.
- `/sr` drops roll templates and `@{…}` silently, and an inline roll inside it is rolled first. GMEyesOnly sends `1d20+7[Stealth]`: dice, plain numbers, a label.
- The D&D 2024 sheet answers the 2014 OGL names through `getSheetItem` (`strength_save_bonus`, `stealth_bonus`, `strength_mod`, `initiative_bonus`, `passive_wisdom`, `death_save_bonus`, `npc`, `npc_dex_save`, `npc_stealth` …), so `packs.js` has one D&D pack.

`roller.sendSecretRoll` sends the visible roll, waits for its `chat:message` (matched by the expression and mode, oldest first), and falls back to a quiet inline roll if nothing comes back within `ROLL_TIMEOUT_MS`. `cards.sendGmCard` then decides what the GM gets (plan §4.4):

| Support | Roll20 card showed | GM gets                                                                                                       |
| ------- | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| yes     | yes                | Nothing more, or one extras line when there is a DC, a group, a death save or **Reveal button on every roll** |
| unknown | maybe              | The Mod's own card, with a Check button                                                                       |
| no      | no                 | The Mod's own card                                                                                            |

Group rolls roll quietly (`rollQuietly`) unless **Group rolls show Roll20's cards** is on. **Reveal to each player** calls `revealRoll(record, false, { gmCopy: false })` for each row and then whispers the GM one summary (`group.revealedTo`, `group.revealedNobody`).

A player character is one a non-GM player controls, or one whose D&D sheet says so (`characters.sheetSaysPc`: the 2024 sheet's `store.settings.layoutState` is not `Stat Block`, or the 2014 sheet's `npc` is not 1), as DeathTracker decides. The party's pack is that of the first ticked character with a pack other than Generic, so a sheetless helper token does not decide it. A DC is only asked of the GM (`menu.asksDc`), unless the roll itself needs a target.

## State Structure

`state.GMEyesOnly`:

| Key        | What it holds                                                                 |
| ---------- | ----------------------------------------------------------------------------- |
| `config`   | Settings (`DEFAULT_CONFIG` in constants.js)                                   |
| `support`  | `{status: 'unknown' \| 'yes' \| 'no', at, by: 'passive' \| 'check' \| 'gm'}`  |
| `party`    | `{ticked: {charId: bool}, mode}`; characters not seen yet count as ticked     |
| `rolls`    | Roll records, newest last, capped at `max(200, logSize)`                      |
| `groups`   | Group rolls by ID (`label`, `dc`, `secrecy`, `rollIds`), the newest 30        |
| `triggers` | Trigger records by trigger token ID                                           |
| `check`    | `{madeMacro}`: whether the check macro was made by GMEyesOnly (removed after) |
| `notices`  | One-off flags (installed, handout version, applied useroptions)               |

## Packs

A pack is `{ id, label, modes, groups: [{ id, rolls: [...] }] }`. A roll is `{ id, label, dice, mod, npc, fallback, outcome, dc, passive, death, recovery, ask }` (see the header of `packs.js`). To add a system:

1. Add the pack object to `packs.js` and its ID to `PACK_IDS` (automatic) and `PACK_OPTIONS` in constants.js.
2. Teach `detectPack` how to recognise its sheet.
3. Add roll names to `rollNames` in en-US.js (`<group>_<id>` for names only used in one group), and the option label under `settings.pack.options`.
4. Add a test with that sheet's attribute names.

## Build and Tests

```
npm install
npm run build -- --no-bump   # bundle into GMEyesOnly.js and 1.1.0/GMEyesOnly.js
npm test                     # node --test tests/*.test.mjs
npm run coverage             # tests with line coverage of src/, writes coverage/lcov.info for SonarQube
node scripts/check-locale.mjs   # every translation against en-US
```

`tests/roll20-stub.mjs` loads the built bundle in a `vm` context and fakes Roll20, including the `/sr` echo found live, a dice queue (`api.dice`), `getSheetItem` per character, and handouts. Build before testing.

## Internationalisation

All text is in `src/locales/locale/en-US.js`. Translations were made with Claude, as for the other MidNiteShadow7 Mods: translate only changed keys, then run `node scripts/check-locale.mjs` (same keys, array lengths, `{placeholders}`, `--flags`, `!eyesonly`, `**bold**`, `/sr`; no `| , { }` in `prompts.*`). `scripts/sync-locales.mjs` is the house Google-translate fallback; it also drops texts English no longer has, even when there is nothing to translate.

`tests/locales.test.mjs` fails when a language is missing a text, changes a placeholder, leaves a text in English that is not listed as rightly the same (`SAME_AS_ENGLISH`), or uses another word than the shared glossary's for token, Command Deck, handout or GM (`OTHER_WORDS`; the glossary is `mod-standardisation/shared-glossary.md`).

Hebrew reads from right to left: `isRtl`, `getDirectionStyle` and `keepCodeLtr` in i18n.js set the direction of cards and handouts and keep commands, dice and signed numbers in their order. Handout names stay English in every language, so the Mod always finds its own handouts.

## Journal Icon

`HANDOUT_ICON` / `HANDOUT_ICON_PATH` in constants.js point at the 100 px purple GMEyesOnly icon in Roll20's file store (`thumb.webp`; an existing handout is matched by path, as Roll20 stores the avatar as `max.webp?<number>`). Every handout the Mod makes gets it, and older handouts are given it when the Mod next starts. The same icon sits at the left of every chat card header (`buildCard` in chat.js). Handout headers (`handoutHeader` in handouts.js) do not repeat it: Roll20 shows the avatar above the notes and in the Journal list.

The start-up message is in ready.js: the welcome card on first install (`state.GMEyesOnly.notices.installed`), then the ready card only when `showReadyMessage` is on (off by default). Every chat message and handout sets its own background and text colour so it reads in Roll20's light and dark themes; a unit test checks this. These are the house patterns other Mods copy (see `mod-standardisation/STANDARDS.md`).

## Coding Standards

Prettier (single quotes, 100 columns), JSDoc on every function, no `@{}` or templates inside `/sr`, every chat card whispered with `noarchive`, and every other Mod looked up at use time through `globalThis`.

## Buttons

Every button in a chat card or handout is the same size as its neighbours and lines up with them (house rule shared by MidNiteShadow7's Mods). `src/buttons.js` is a port of Blood and Honor's helpers:

- `button(label, command, { primary, prefixHtml, href })` describes a button. `buildButton`, `buildSecondaryButton` (chat.js) and `handoutButton` (handouts.js) return one; they are not HTML.
- `buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX)` lays buttons out in equal columns; a single leftover button takes the whole row. Handouts pass `HANDOUT_BODY_PX`.
- `buildButtonRows(rows, { widths, valuePx, lines })` puts a label on the left and buttons in fixed-width columns (120 px) on the right, as in the settings menu.
- The table cell draws the button, so a row's buttons share one height, and the height comes from the longest label, so a wrapped value never leaves its neighbours short. Labels wrap; they are never cut short.
- A button inside another table (the Help handout's language codes, the log's Reveal column, the group card's Reveal column) is a one-button grid: `buildButtonGrid([b], 1, columnPx)`.
- `href` is for a trusted link that must not be escaped: the check macro's `!&#13;#EyesOnlyCheck`.
