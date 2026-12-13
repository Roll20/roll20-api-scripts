# CreatureGen

A Roll20 Mod that turns a **Pathfinder (first edition) statblock** into a combat-ready creature. Paste the statblock into a token's GM notes, select the token and type `!creaturegen`. The Mod makes a journal with the creature's attributes and abilities, and sets up its token: name, hit points, Armour Class, size and vision.

**Version 2.0.0 is a full rewrite of Ken L.'s CreatureGen 1.32** (2015, with Dan Power's and Riley D.'s later fixes) for today's Roll20 and Jumpgate. 1.32 crashed on every import in new games and could not read statblocks pasted into the rich-text GM notes. 2.0.0 reads them in any shape, and needs no extra scripts.

## How-To Video

[![CreatureGen how-to video](https://img.youtube.com/vi/QcqG7wHAWL8/hqdefault.jpg)](https://youtu.be/QcqG7wHAWL8)

[Watch the CreatureGen how-to video on YouTube](https://youtu.be/QcqG7wHAWL8) (6:54).

## Installation

1. Install **CreatureGen** from the Roll20 One-Click library, or upload `CreatureGen.js` to the game's Mod Scripts.
2. Save. CreatureGen creates two GM-only handouts in the Journal:
   - **CreatureGen - Help**: full instructions.
   - **CreatureGen - Command Deck**: buttons for every command.
3. The first time the Mod starts, the GM is whispered a welcome card with buttons for the menu, importing, the Help handout and the settings. To see a short ready card each time the API sandbox starts, turn on **Show the ready message at load** in Settings (`!creaturegen config showReadyMessage on`); its **Hide at load** button turns it off again.

If 1.32 is installed, remove `cgen.js`, `cgen_tmp.js` and `cgen_confirm.js` first. 2.0.0 replaces all three.

## Quick Start

1. Copy a statblock from the Archives of Nethys, a PDF or Hero Lab, from the name line down.
2. Put a token on the map, open its settings and paste the statblock into its GM notes.
3. Select the token and type `!creaturegen`.
4. Use the token's abilities: Init, Fort, Ref, Will, Attacks, Skills, Spells and Specials.

Select several tokens to import them all at once. Tokens for the same creature share one journal, and each keeps its own hit points. One statblock that cannot be read does not stop the rest.

### Shared Journals

New in 2.1.0. A token joins an existing journal instead of making a new one when:

- CreatureGen made that journal, for the same player (or for the GM), and it is not archived.
- The journal has the same name as the creature (or the name given with `--name`), ignoring case.
- With the default setting, the statblock is the same too.

The **Same-name tokens** setting (`shareJournals`) decides how journals are shared:

| Value   | What happens                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `match` | The default. Tokens share a journal when the name and the statblock match. A token whose statblock differs gets a journal of its own. |
| `name`  | One journal per name. The first journal is kept, and a token with a different statblock is set up from it: the import says so.        |
| `never` | A journal for each token, as in 2.0.0.                                                                                                |

A token that joins a journal is set up from that journal, with its own hit points (rolled for each token when `hitPoints` is `roll`). The journal's default token is not changed. Importing a token that already has a journal takes it back to that journal instead of making another.

Dragging a journal onto the map is still the quickest way to add more of a creature.

## Statblocks

- The statblock must start with the name line and its CR, for example `Troll CR 5`. Text above the name line is kept as the creature's description.
- Archives of Nethys, d20pfsrd, Paizo PDFs and Hero Lab layouts are read, in any case (`DEFENSE` or `Defense`).
- Lines wrapped by a PDF or Hero Lab are joined back together.
- GM notes can be plain text, rich text or formatted as code. Entities, dashes, `×` and fractions are all understood.
- A statblock can also come from a handout: `!creaturegen --from-handout <name>` reads the handout's notes, or else its GM notes.

## The Creature's Abilities

Each ability is a short Mod command that names the journal by its ID, so renaming the journal is safe. The Mod rolls the dice and draws the card.

- **Init** rolls initiative and adds the selected tokens to the turn order.
- **Fort**, **Ref** and **Will** roll saves, with any conditional bonuses shown below.
- **Attacks** lists each attack option. Picking one rolls every attack in it, with damage, critical threats, confirmation rolls and critical damage.
- **Skills** lists the skills and ability checks, and links the feats to the rules.
- **Spells** lists each spell block with rule links and DCs, with concentration and caster level checks.
- **Specials** lists auras, special attacks, defences and qualities, and each special ability's text.
- **Statblock** shows a summary; **Describe** shows the description to everyone.

Every journal also gets `CGen_` attributes (`CGen_AC`, `CGen_hp`, `CGen_Fort`, `CGen_Str` and so on), which work with any character sheet or none. Macros written for 1.32's attributes keep working.

Editing the statblock in the journal's GM notes and running `!creaturegen --update` with its token selected rebuilds the journal. Its name, its tokens' links and the abilities you added yourself are kept. A shared journal changes for all its tokens, but only the selected tokens' bars are refreshed.

## Sheet Templates

CreatureGen always writes its `CGen_` attributes. A **sheet template** also fills a character sheet's own fields. Choose one under **Sheet template** in Settings:

| Template             | Key             | What it does                                                                                                  |
| -------------------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| None                 | `none`          | Only the `CGen_` attributes (the default).                                                                    |
| Pathfinder by Roll20 | `pf1-roll20`    | Fills the NPC sheet directly and marks the journal as an NPC.                                                 |
| Pathfinder Community | `pf1-community` | Fills the NPC statblock import fields. Open the journal's NPC tab and press **Parse** to work out the totals. |

On the Pathfinder Community sheet, CreatureGen ticks **Manual Recalc after Parse**. Leave it ticked: the sheet's recalc works out hit points again at half dice and loses the statblock's total. Pressing the sheet's own Recalc button later does the same.

### Your own template

To change a template, or to fill another sheet, press **Customise a sheet template** in the menu, or type `!creaturegen template pf1-roll20 My sheet`. This makes a handout called `CreatureGen Template: My sheet` and chooses it in Settings. Each line is a creature field, an equals sign and the sheet's attribute:

```
extends pf1-roll20
hp = hp|max
"1" = npc
skill:Stealth = stealth
skip npc_dr
```

- `|max` writes an attribute's maximum.
- A value in quotes is written as it is.
- `extends` on the first line starts from a built-in template, and a later line for the same attribute replaces an earlier one.
- `skip` leaves an attribute out.
- `skill:Stealth` is one skill's bonus. A skill the creature does not have is left alone.
- Lines starting with `#` are notes.

**Creature fields:** `name`, `cr`, `mr`, `xp`, `alignment`, `size`, `sizeLower`, `type`, `classes`, `init`, `senses`, `darkvision`, `perception`, `aura`, `ac`, `touch`, `flatFooted`, `acDetails`, `acLine`, `hp`, `hpDice`, `hitDice`, `hpNotes`, `hpLine`, `fort`, `ref`, `will`, `saveNotes`, `defensiveAbilities`, `dr`, `sr`, `immune`, `resist`, `weaknesses`, `regeneration`, `fastHealing`, `speed`, `space`, `reach`, `specialAttacks`, `meleeText`, `rangedText`, `spellLikeText`, `spellsKnownText`, `spellsPreparedText`, `str`, `dex`, `con`, `int`, `wis`, `cha`, `strMod`, `dexMod`, `conMod`, `intMod`, `wisMod`, `chaMod`, `bab`, `cmb`, `cmd`, `feats`, `skills`, `racialModifiers`, `languages`, `sq`, `environment`, `organization`, `treasure`, `flavour`, `source`.

### Checking a template

To test a template before importing, press **Check the sheet template** in the menu, or type `!creaturegen check`. It writes nothing. It compares the template with the attributes on characters CreatureGen did not make, and points out:

- attribute names none of them have (a typo, or another sheet's names);
- fields the sheet works out with a formula, which a written value would replace;
- a template made for another sheet, or a built-in template that fits the game better.

Select tokens first to see every value their statblocks would write, and what an update would change. The full report goes in the **CreatureGen - Check** handout.

## Commands

| Command                                    | What it does                                                                                                                           |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `!creaturegen`                             | Imports the statblock in each selected token's GM notes: makes a journal and sets the token up. With nothing selected, shows the menu. |
| `!creaturegen --name <name>`               | Gives the new journal this name (one token only).                                                                                      |
| `!creaturegen --player <player>`           | Makes the creature for this player: it goes in their journal and they control it.                                                      |
| `!creaturegen --from-handout <handout>`    | Imports the statblock in a handout. A selected token is set up for it too.                                                             |
| `!creaturegen --update`                    | Rebuilds the selected tokens' journals from their edited statblocks, keeping each journal's name, links and your own abilities.        |
| `!creaturegen menu`                        | Shows the menu.                                                                                                                        |
| `!creaturegen config [setting value]`      | Shows the settings, or changes one.                                                                                                    |
| `!creaturegen template <sheet> [name]`     | Copies a built-in sheet template (`pf1-roll20` or `pf1-community`) into a handout you can change, and chooses it in the settings.      |
| `!creaturegen check`                       | Checks the sheet template without writing anything (see above).                                                                        |
| `!creaturegen deck`                        | Rebuilds the Help and Command Deck handouts.                                                                                           |
| `!creaturegen help`                        | Shows the command list.                                                                                                                |
| `!creaturegen act <character ID> <action>` | What a creature's abilities run. You do not need to type it.                                                                           |

The command word is not case-sensitive, so 1.32's `!CreatureGen` still works. Only the GM can import; players can use the abilities of creatures they control.

## Settings

Change a setting in the menu, or with `!creaturegen config <setting> <value>`.

| Setting            | Default | What it does                                                                                                                                       |
| ------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `language`         | en-US   | Language for cards, ability names and handouts.                                                                                                    |
| `hpBar`            | 1       | The bar that shows hit points (`1`, `2`, `3` or `none`).                                                                                           |
| `acBar`            | 3       | The bar that shows Armour Class (`1`, `2`, `3` or `none`).                                                                                         |
| `hitPoints`        | average | `average`: the statblock's hit points. `roll`: rolled for each token, including tokens dragged from the journal later.                             |
| `playersSeeHp`     | off     | Lets players see the hit points bar.                                                                                                               |
| `showName`         | on      | Shows the creature's name under its token.                                                                                                         |
| `resize`           | on      | Sizes the token from the creature's space or size.                                                                                                 |
| `vision`           | on      | Gives the token vision, with darkvision from its senses. Low-light vision sets its Light Multiplier to 200%, so it sees twice as far by any light. |
| `defaultToken`     | on      | Saves the token as the journal's default token.                                                                                                    |
| `shareJournals`    | match   | Whether tokens for the same creature share one journal: `match`, `name` or `never` (see Shared Journals).                                          |
| `rollsTo`          | gm      | `gm`: rolls are whispered to the GM. `public`: shown to everyone.                                                                                  |
| `cardStyle`        | full    | `full`: a block for each attack. `compact`: one line for each attack.                                                                              |
| `critConfirm`      | on      | Rolls a confirmation on a critical threat.                                                                                                         |
| `links`            | aon     | Where spell, feat and skill names link to: `aon` (Archives of Nethys), `d20pfsrd` or `off`.                                                        |
| `profile`          | none    | The sheet template: `none`, `pf1-roll20`, `pf1-community`, or the name of your own template handout.                                               |
| `showReadyMessage` | off     | Whispers the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.                                                |

## Upgrading from 1.32

- Journals made by 1.32 keep their `CGen_` attributes, so macros that use them still work.
- Select a 1.32 token and type `!creaturegen --update` to replace its old abilities with the new ones. Abilities you added yourself are kept.
- The old options still work: `-name`, `-player` and `-help`. `-set-design` and `-set-attack` now point to the settings.
- `cgen_tmp.js` and `cgen_confirm.js` are no longer needed: critical confirmation is built in.

## Troubleshooting

- **"No statblock was found":** the GM notes must start with the creature's name line and CR. Check that the paste kept its line breaks.
- **A section is missing from the cards:** the statblock may use a heading CreatureGen does not know. Run `!creaturegen check` with the token selected to see what was read.
- **The sheet's own fields stay empty:** choose a sheet template in Settings, then `--update` the journal. Run `!creaturegen check` to compare the template with your game's sheets.
- **Pathfinder Community sheet totals are wrong:** press **Parse** on the NPC tab with **Manual Recalc after Parse** ticked.

## Languages

Menus, cards, ability names and handouts come in 24 languages. Choose one with **Language** in the settings, `!creaturegen config language <code>`, or by clicking its code in the Languages table of the **CreatureGen - Help** handout. Statblocks are read in English. In Hebrew, cards and handouts read from right to left, with commands and bonuses kept left to right.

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

## Credits

- **Ken L.**: CreatureGen 1.0 to 1.32 (2015).
- **Dan Power**: the `CGen_` attribute prefix (2016).
- **Riley D.**: the 2017 bug fix.
- **MidNiteShadow7**: versions 2.0.0 and 2.1.0.

CreatureGen is free software under the GNU General Public License version 3 or later, as Ken L.'s original was; see `LICENSE`. Pathfinder statblocks are Open Game Content under the Open Game Licence; the statblocks used in the tests carry their notice in `tests/statblocks/OGL.md`. Pathfinder is a trademark of Paizo Inc.

For Mod authors, see `DEVELOPERS.md` for the public API.
