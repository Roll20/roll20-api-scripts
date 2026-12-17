# GMEyesOnly

Secret Rolls (`/sr`) and Super-Secret Rolls (`/ssr`) made easy, in any game system. Menus for saves, ability checks, skills and death saves read the modifier from the sheet, so nobody types attribute names. The GM sees pass or fail against a DC, can reveal any roll later, and keeps every secret roll in a log. Group rolls, dice trays and trap triggers are included.

GMEyesOnly is organised by tool so that more GM-only tools can be added later. Secret Rolls is the first.

Thanks to Hellion for the idea.

## How-To Video

[![GMEyesOnly how-to video](https://img.youtube.com/vi/mt64R7iyT3w/hqdefault.jpg)](https://youtu.be/mt64R7iyT3w)

[Watch the GMEyesOnly how-to video on YouTube](https://youtu.be/mt64R7iyT3w) (6:39).

## Installation

1. Add **GMEyesOnly** from the Mod Library, or paste `GMEyesOnly.js` into a new Mod script.
2. In chat, type `!eyesonly` and click **Check** (see [Which card the GM sees](#which-card-the-gm-sees)).
3. Open the **GMEyesOnly - Help** handout for the full guide, or the **GMEyesOnly - Command Deck** handout for buttons.

GMEyesOnly needs sandbox v1.5 (or Experimental) for D&D 2024 sheets, which are read with `getSheetItem`.

## Quick Start

- **GM:** select a token, type `!eyesonly`, click **Roll for selected**, then pick a kind of roll (Saves, Skills …), the roll, and the options (Normal, Advantage, Disadvantage, + modifier; Secret or Super-secret).
- **Players:** type `!eyesonly` and pick their character. A player who controls several characters gets a button for each.
- **Party roll:** `!eyesonly party` opens the Party handout: tick who takes part and click a roll.
- **Reveal:** click **Reveal** on a card when the moment comes.
- **Typed:** `!eyesonly roll skill stealth --dc 15 --ssr` rolls straight away.

## Which card the GM sees

Roll20's secret rolls only show in games served Roll20's new game client. Games still on the Legacy client answer `/sr` with "Unrecognized command" and show nothing, and a Mod cannot tell from the sandbox which client a game gets. GMEyesOnly therefore:

- Sends every roll as a real `/sr` or `/ssr`, so where they work the GM sees **Roll20's own secret card**.
- Adds one short GM line under it **only when there is something Roll20's card cannot show**: a DC with pass or fail, a group roll, a death save, or the **Reveal button on every roll** setting. A plain secret roll with no DC gets Roll20's card alone.
- Sends **its own card** with the roll when Roll20's cannot show: in Legacy-client games, and until the game's support is known.

The support is found two ways:

- **Passively:** a secret roll that anyone types by hand reaches GMEyesOnly only from a client that has secret rolls.
- **The check:** `!eyesonly check` makes a small macro, `/sr 1d1[GMEyesOnly check]`, and gives the GM a button for it. A macro runs in the clicker's own browser, so a client with secret rolls sends it and GMEyesOnly records **yes**. On the Legacy client Roll20 says "Unrecognized command" and sends nothing; click **Legacy client** to record **no**. The macro is removed again afterwards. The check can be run again at any time.

Only the GM is ever asked for a DC; a player's roll has none unless the roll itself needs a target. Players see what Roll20 itself gives them: "You have sent a secret roll to the GM" for a secret roll, nothing for a super-secret roll. Roll20 only shows that line to someone who typed the roll, so GMEyesOnly whispers it for its own rolls.

## Rolls by Game System

| System                       | Rolls                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D&D 5e, 2014 and 2024 sheets | 6 saves, 6 ability checks, 18 skills, passive Perception, Investigation and Insight, death save, initiative, concentration; advantage and disadvantage |
| Pathfinder 2e (Roll20 sheet) | Fortitude, Reflex, Will, Perception, 16 skills and every Lore row, flat checks (DC 5, 11, 15, any), recovery check; four degrees of success            |
| Generic (any game)           | d20 + modifier, d100 under a target, 2d6 + modifier, 3d6 under a target, X in 6                                                                        |

**Game system** set to Auto picks by each character's sheet. The D&D 2024 sheet answers the 2014 OGL sheet's names through `getSheetItem` (`dexterity_save_bonus`, `stealth_bonus`, `passive_wisdom`, `npc_dex_save` …), checked live on 23 November 2026, so one pack covers both. NPCs use their NPC values. A value the sheet does not have is rolled as +0 and the card says so.

Outcomes:

- **D&D 5e:** total against the DC; a natural 20 or 1 is flagged, not automatic.
- **Pathfinder 2e:** critical success at DC + 10, critical failure at DC − 10, a natural 20 or 1 moves one step.
- **Flat checks:** the die alone against the DC.
- **Generic:** at least the target, or at most it for "under" rolls.

## Group Rolls

The **GMEyesOnly - Party** handout (GM only) lists every player character (one a player controls, or one whose D&D sheet is a player character sheet rather than a stat block) with a tick box. Click a name to tick or untick it; **All**, **None** and **Players' page** set them all. Choose **Secret** or **Super-secret** and click any roll below to roll for everyone ticked. One group card shows each character's total and pass or fail, with **Reveal** per row, **Reveal to each player** and **Reveal to all**. **Reveal to each player** sends every player only their own character's roll, and gives the GM one summary of who was shown.

Group rolls are made quietly by default, so the chat does not fill with one Roll20 card per character. Turn on **Group rolls show Roll20's cards** to see them. Selecting several tokens and rolling also makes a group card. Death saves are not offered as group rolls; use **Death saves**.

## Reveal and the Log

**Reveal** shows a roll to the player who made it and the character's players, or to everyone (`!eyesonly reveal <roll> all`, or the **Reveal shows to** setting). **Show the DC on reveal** decides whether the DC and the outcome are included.

The **GMEyesOnly - Secret Rolls Log** handout (GM only) lists the newest rolls (50 by default) with time, who, roll, total, DC, outcome and a Reveal button. Rolls typed by hand, or made with Roll20's Dice Roller or token Reactions, are logged too. `!eyesonly log clear` empties it.

## Death Saves

- **D&D 5e:** 10 or more succeeds; a natural 1 counts as two failures; a natural 20 brings the character back with 1 hit point. Three successes: stable. Three failures: dead.
- **Record death saves** (on by default) ticks the sheet's boxes: the 2024 sheet's `store`, or the 2014 sheet's `deathsave_succ1–3` and `deathsave_fail1–3`. DeathTracker and HealthColors then count them as usual. The dying player can see those boxes on their sheet; choose **Card only** to keep the result on the GM's card instead.
- With **DeathTracker** installed:
  - The GM is whispered a death save button when a player character starts dying (**Prompt when a PC is dying**), and optionally when a dying character's turn comes up (**Prompt at the start of their turn**).
  - `!eyesonly deathsaves` rolls for everyone dying. Without DeathTracker it rolls for the selected tokens.
- **Pathfinder 2e:** the recovery check uses DC 10 + the sheet's Dying value. The card says what Dying becomes; change it on the sheet.

## Dice Trays

`!eyesonly tray` builds two handouts laid out like Roll20's Dice Roller: one click rolls 1 to 6 of any die (d4 to d100), plus Advantage, Disadvantage, d20 + modifier and other dice.

- **GMEyesOnly - Super-Secret Dice Tray** (GM only). Roll20's own Dice Roller has no Super-Secret tab.
- **GMEyesOnly - Secret Dice Tray**, in players' journals only when **Players get the Secret Dice Tray** is on. Handout links run as whoever clicks them, so the GM's card names the right player.

The buttons under each grid open the roll menu for the selected token.

## Trap Triggers

Select a token (a hidden one on the GM layer works well) and run:

```
!eyesonly trigger set save dex --dc 13 --once each
```

When a player character's token stops inside the trigger token's area, GMEyesOnly rolls super-secretly for them and whispers the GM the result.

| Option          | What it does                                                                           |
| --------------- | -------------------------------------------------------------------------------------- |
| `--once each`   | Each character rolls once (the default, from the **Triggers roll** setting)            |
| `--once first`  | Only the first character in rolls; the trigger is then spent                           |
| `--once always` | Every time a token enters                                                              |
| `--radius 2`    | A circle of 2 grid squares around the trigger, instead of the trigger token's own size |
| `--who all`     | NPCs set it off too                                                                    |
| `--sr`          | A secret roll instead of super-secret                                                  |

`!eyesonly trigger list` shows every trigger with **Reset** and **Remove** buttons; `trigger reset` makes them all ready again. Moves made with TokenMod are seen; moves made by other Mods raise no Roll20 events.

## Commands

| Command                                                                         | What it does                                               |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `!eyesonly`                                                                     | Open the menu                                              |
| `!eyesonly roll <group> <roll> [--dc N] [--adv\|--dis] [--mod N] [--sr\|--ssr]` | Roll for the selected token(s) or your character           |
| `!eyesonly roll … --ids <token,token>` / `--char <id>`                          | Roll for these tokens or that character                    |
| `!eyesonly dice <dice> [--sr\|--ssr] [--dc N]`                                  | Roll plain dice secretly, e.g. `dice 2d6+1 --ssr`          |
| `!eyesonly group <group> <roll> [--dc N]`                                       | GM: roll for every ticked party member                     |
| `!eyesonly party [toggle <id>\|all\|none\|page\|secret\|super]`                 | GM: open or change the Party handout                       |
| `!eyesonly deathsaves`                                                          | GM: death saves for everyone dying, or the selected tokens |
| `!eyesonly reveal <roll> [all]` / `reveal group <group> [all]`                  | GM: reveal a roll or a group roll                          |
| `!eyesonly reroll <roll>`                                                       | GM: roll it again with the same choices                    |
| `!eyesonly log [clear]`                                                         | GM: open (or empty) the log                                |
| `!eyesonly tray`                                                                | GM: build the dice tray handouts                           |
| `!eyesonly trigger set … / clear / list / reset`                                | GM: trap triggers                                          |
| `!eyesonly check` / `support yes\|no\|unknown`                                  | GM: check, or record, whether Roll20's secret cards show   |
| `!eyesonly set [<setting> <value>\|reset]`                                      | GM: settings menu, change one, or reset all to defaults    |
| `!eyesonly status` / `journal rebuild` / `help`                                 | GM: status, rebuild the handouts, command list             |

Groups and rolls are matched loosely: `save dex`, `saves dexterity`, `skill "sleight of hand"` and `skill sleight_of_hand` all work.

## Settings

| Setting                           | Default            | What it does                                                  |
| --------------------------------- | ------------------ | ------------------------------------------------------------- |
| Language                          | en-US              | Menus, cards and handouts (24 languages)                      |
| Game system                       | Auto               | Auto (by sheet), Generic, D&D 5e, Pathfinder 2e               |
| Default roll                      | Secret             | For rolls that do not say `--sr` or `--ssr`                   |
| Players may roll super-secret     | Off                | Players can only make secret rolls when off                   |
| Ask for a DC                      | Group rolls        | Every roll, group rolls only, or never (only the GM is asked) |
| Show the options step             | On                 | Off: rolls go at once from the roll buttons                   |
| Reveal button on every roll       | Off                | A GM line with Reveal even when there is no DC                |
| Reveal shows to                   | The roller         | The roller and the character's players, or everyone           |
| Show the DC on reveal             | On                 | Include DC and outcome when revealing                         |
| Group rolls show Roll20's cards   | Off                | One Roll20 card per character, as well as the group card      |
| Players get the Secret Dice Tray  | Off                | Share the Secret Dice Tray handout with players               |
| Log size                          | 50                 | Rolls shown in the log                                        |
| Record death saves                | On the sheet       | Tick the sheet's boxes, or keep the result on the GM's card   |
| Prompt when a PC is dying         | On                 | With DeathTracker                                             |
| Prompt at the start of their turn | Off                | With DeathTracker                                             |
| Triggers roll                     | Once per character | Default for new triggers                                      |
| Show the ready message at load    | Off                | A short GM card with Menu, Help and Settings at each start    |

Language, Game system, Players may roll super-secret, Players get the Secret Dice Tray and Show the ready message at load can also be set on the Mod's page in the API Scripts screen.

When GMEyesOnly is first installed it whispers the GM a welcome card. After that it says nothing at start-up unless **Show the ready message at load** is on; the ready card's **Hide at load** button turns it off again.

## Languages

Menus, cards and handouts come in 24 languages. Choose one with **Language** in the settings, `!eyesonly set language <code>`, or by clicking its code in the Languages table of the **GMEyesOnly - Help** handout. In Hebrew, chat cards and handouts read from right to left, while commands, dice and signed numbers keep their order. Each language uses one word for token, Command Deck, handout and GM, the same as MidNiteShadow7's other Mods.

| Code       | Language              | Native name          |
| ---------- | --------------------- | -------------------- |
| 🇿🇦 `af`    | Afrikaans             | Afrikaans            |
| 🇪🇸 `ca`    | Catalan               | Català               |
| 🇹🇼 `zh-TW` | Chinese (Traditional) | 正體中文             |
| 🇨🇿 `cs`    | Czech                 | Čeština              |
| 🇩🇰 `da`    | Danish                | Dansk                |
| 🇳🇱 `nl`    | Dutch                 | Nederlands           |
| 🇺🇸 `en-US` | English               | English              |
| 🇫🇮 `fi`    | Finnish               | Suomeksi             |
| 🇫🇷 `fr`    | French                | Français             |
| 🇩🇪 `de`    | German                | Deutsch              |
| 🇬🇷 `el`    | Greek                 | Ελληνικά             |
| 🇮🇱 `he`    | Hebrew                | עברית                |
| 🇭🇺 `hu`    | Hungarian             | Magyar               |
| 🇮🇹 `it`    | Italian               | Italiano             |
| 🇯🇵 `ja`    | Japanese              | 日本語               |
| 🇰🇷 `ko`    | Korean                | 한국어               |
| 🇵🇱 `pl`    | Polish                | Polski               |
| 🇵🇹 `pt-PT` | Portuguese (Portugal) | Português - Portugal |
| 🇧🇷 `pt-BR` | Portuguese (Brazil)   | Português - Brasil   |
| 🇷🇺 `ru`    | Russian               | Русский              |
| 🇪🇸 `es`    | Spanish               | Español              |
| 🇸🇪 `sv`    | Swedish               | Svenska              |
| 🇹🇷 `tr`    | Turkish               | Türkçe               |
| 🇺🇦 `uk`    | Ukrainian             | Українська           |

## Working with Other Mods

- **DeathTracker 1.0+:** death save buttons for the dying, `!eyesonly deathsaves` for everyone dying. After a death save is written to the sheet, GMEyesOnly calls `DeathTracker.check(token)` so the result counts at once (a Mod's own sheet change raises no event for other Mods). The death save owner shared by DeathTracker and HealthColors (`state.ModOwners.deathSaves`) is respected.
- **HealthColors 2.5+:** death saves written to the sheet are counted as usual.
- **TokenMod:** trigger tokens see moves made with TokenMod.
- **Customizable Roll Listener (CRL):** CRL sees secret rolls like any roll; a CRL listener that answers in public could give a secret roll away.

### API

```js
// Roll secretly for a token or character; resolves to the roll record (or null).
const record = await GMEyesOnly.roll({
  id: tokenId,
  group: 'save',
  roll: 'dex',
  dc: 15,
  secrecy: 'ssr',
});
// record.total, record.degree ('success', 'failure', 'critSuccess' …), record.pass, record.id

GMEyesOnly.onRoll((record) => {
  /* every secret roll GMEyesOnly sees */
});
GMEyesOnly.reveal(record.id, true);
GMEyesOnly.secretRollSupport(); // 'yes', 'no' or 'unknown'
GMEyesOnly.rolls(characterId); // the groups and rolls that character's pack offers
```

## Known Limits

- Roll20 may still play its chat notification sound when a super-secret roll arrives, which can give a trap away at a table that can hear the GM's computer.
- Roll templates and `@{…}` cannot go inside `/sr` (Roll20 drops them), so GMEyesOnly reads every modifier itself and sends plain numbers with a label, such as `1d20+7[Stealth]`.

## Credits

Written by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)). Thanks to Hellion for the idea.
