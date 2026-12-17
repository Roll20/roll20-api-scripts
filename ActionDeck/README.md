# ActionDeck

A Stream Deck for your character sheet. Each character gets a journal handout, its **deck**, with a button for each thing the character can do. One press rolls and posts the card. A chat wizard adds and edits the buttons, and any button can be turned into a macro or token action.

> **Status: 1.0.0, not yet released.** Built for the Pathfinder Second Edition by Roll20 sheet, with an engine that knows no game system. Menus and handouts are in 24 languages.

## What a deck button can be

| Kind           | What it does                                                                                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| From the sheet | A strike, spell, cantrip, focus spell, bomb, elixir, poison, action, lore skill or item on the sheet. It posts a card built by ActionDeck from the live sheet, or fires the sheet's own roll. Extra buttons give the second and third attack, damage on its own, and critical damage. |
| Check or save  | A skill, save, ability or Perception roll. Initiative is always the sheet's own roll, because only that can add a token to the turn order.                                                                                                                                            |
| Counter        | A number on the sheet with − and + buttons, such as Hero Points or arrows.                                                                                                                                                                                                            |
| Command        | Any chat text, macro or Mod command.                                                                                                                                                                                                                                                  |

A button can use one piece of ammunition on every press, or count down its own item, as a bomb does.

## Quick start

1. Select a character's token and type `!actiondeck`.
2. Press **Create deck**. ActionDeck adds a button for every strike on the sheet, and a Hero Points counter.
3. Press **Open deck**. Keep the handout open beside the map and press its buttons to roll.
4. Press **Add a button** to add spells, alchemy items, actions, checks, counters and command buttons. **Add all** takes a whole section at once.
5. Press **Edit** beside a button to rename it, move it, change its section, choose its ammunition, or switch it between an ActionDeck card and the sheet's own roll.
6. Removed a button by mistake? Press **Undo remove**.

## Targets

An attack button can ask for a target. Open the button with **Edit** and set **Ask for a target** to Yes. Pressing it then asks you to click a token, and ActionDeck says how the roll went against that token's defence: critical miss, miss, hit or critical hit. The defence itself is never shown. The GM chooses who is told: the GM and the roller, everyone, or nobody.

The rule comes from the pack. For Pathfinder it is Armor Class, ten over or under for a critical result, and a natural 20 or 1 moving the result one step.

## Copying decks and settings

- **Copy to...** on a deck's menu copies its buttons to another character. Attacks, spells and items are matched by name, so a button is only copied when the other sheet has a row called the same. Anything with no match is listed.
- **Use these settings for the whole section** on a button's Edit card gives every other button from the same sheet section its heading, way of rolling, target choice and ammunition.

## Shared decks

A shared deck is a handout of command buttons that belongs to no character: a GM deck of tools, or a party deck everyone can see. Type `!actiondeck shared` (GM) to make one, add buttons, and choose whether only the GM or all players see it.

## Who sees a deck

A deck is shared with the GM and the players who control the character, so a player with several minions or familiars sees only their own decks. Players cannot edit the handout. The GM can widen who sees decks in the settings.

Only the wizard changes a deck. The handout is redrawn from it, so typing in the handout changes nothing. A player can only press buttons, change counters and make macros for characters they control.

### Journal folders

Roll20 lets a Mod read the journal's folders but not change them, so ActionDeck cannot file its handouts for you. Make a folder (named **Action Decks** by default), drag the decks in once, and they stay there: a deck keeps the same handout for life. The main menu tells the GM which decks are still outside the folder.

## Macros

Press **Create an Action Deck Macro** at the foot of a deck. A list shows every button as "Section - Button description". Pick one, then choose:

- **Macro**: a macro of your own, for the macro bar (tick In Bar in the Collection tab).
- **Token action**: appears when the character's token is selected.

The macro runs the deck button, so it keeps working when the button is renamed or moved, and it asks the same questions the button asks.

## How cards are built

A pack holds the text of each of the sheet's own roll buttons. ActionDeck resolves that text itself, at the moment a button is pressed:

- every `@{...}` reference is read from the row first, then the character, including other characters and rows given by number (`$0`);
- a field the row has not stored yet gets the sheet's starting value;
- every `?{...}` prompt is moved into the button, so the player is asked when they press it. A prompt is asked once per name, as Roll20 does;
- roll-template text typed into sheet fields (`}} {{info10_name=Traits}} ...`) is honoured exactly as the sheet's own roll honours it, or stripped, as the GM chooses.

So a card from ActionDeck is the card the sheet would post, with live numbers, and it works from a handout, a macro or a token action.

## Game systems and packs

The engine knows nothing about any game. Everything specific to a character sheet lives in a **pack**: its sections, the text of its roll buttons, the starting values of its row fields, its checks, its counters and its row recipes.

| Pack          | Covers                                                                                                                                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pf2e-roll20` | Pathfinder Second Edition by Roll20: strikes, spells, cantrips, focus spells, bombs, elixirs, poisons, actions, lore, readied items, skills, saves, abilities, Perception, Initiative, Hero Points, Focus Points. Player characters and NPCs. |
| `generic`     | Any other sheet: counters for attributes you name, and command buttons.                                                                                                                                                                       |

To change a pack or support another sheet, type `!actiondeck pack list` (GM):

1. **Write to handout** puts a pack into a handout named `ActionDeck Pack - <id>` as JSON.
2. Change the JSON, or write a new pack with its own `id`.
3. **Load from handout** reads it back. A loaded pack with the same ID as a built-in pack replaces it until you remove it.

## Converting sheet rows

ActionDeck's cards need no changes to the sheet. For people who also roll from the sheet, a pack can hold **recipes** that rewrite a row's fields so the sheet's own roll button posts a changed card. Open a button with **Edit** and press **Convert row** (GM). **Put row back** restores the fields exactly.

## Row templates

A row template makes a new row on a character sheet from a **master** row, with every field filled in. Build a strike, a bomb attack or a spell once, then make it on any character with one button. It works on any sheet that keeps its rows as attributes; the engine knows no game system.

### Set up

1. Pick a character to hold your masters (a spare "mule" character is ideal). On its sheet, add a row in any repeating section and fill it in as you want new rows to be.
2. Give the row a name that starts with `Master`, for example `Master Bomb`.
3. Type `!actiondeck templates` (GM) and choose that character: select its token and press **Use the selected token's character**, or type its name.

### Make a row

Select the token of the character that should get the row and type `!actiondeck templates`, or press **New sheet row from a master** on a deck's menu. Press **Create** beside a master. You are asked once for each thing the master needs, then the row is on the sheet. If the character has a deck you are also asked whether to give the new row a deck button straight away.

From a macro:

```text
!actiondeck template create --master Actions mule|ranged-strikes|Master Bomb --to Kon --name Acid Flask --a Range|20 feet --p bombs|Acid Flask --deck yes
```

A master or a row is named as `Character|section|Row`, by names or IDs. `--a Label|answer` answers an `%%ask%%`, `--p section|row` chooses the row for a `%%pick%%` by its name or ID, `--name` names the row, and `--deck yes` gives it a deck button.

### Placeholders

Every field of the master is copied as typed, except that placeholders are replaced:

| In a master               | Becomes                                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| `%%row%%`                 | The new row's ID.                                                      |
| `%%name%%`                | The new row's name.                                                    |
| `%%character%%`           | The character's name.                                                  |
| `%%characterid%%`         | The character's ID.                                                    |
| `%%ask:Label%%`           | A value you type. Asked once per label, however many fields use it.    |
| `%%ask:Label\|default%%`  | The same, with a starting value.                                       |
| `%%ask:Label\|a\|b\|c%%`  | A value you choose from a list.                                        |
| `%%pick:section%%`        | The ID of a row you choose from that section of the character's sheet. |
| `%%pick:section\|field%%` | The value of a field in that chosen row.                               |
| `%%pick:section#2%%`      | A second, separate choice from the same section.                       |
| `%%attr:name%%`           | The value of that attribute of the character when the row is made.     |
| `%%calc:@{level}+2%%`     | The answer to a sum, worked out when the row is made.                  |
| `%%field:name%%`          | What another field of the new row will hold.                           |

A calculation lets a master give a new row a number the sheet would normally work out, such as an attack total. Inside it `@{name}`, or the name on its own (`level`), is a field of the new row itself or, failing that, an attribute of the character. It can use `+ - * /` and brackets, the comparisons `< > <= >= == !=` (which give 1 or 0), and `floor`, `ceil`, `round`, `abs`, `min` and `max`. A name that is not stored counts as 0; a name that holds text stops the row being made and is named in the reply.

### Calculations kept in a master's options

A calculation typed into a field of the master row is not safe on every sheet. The Pathfinder Second Edition by Roll20 sheet has no input box for a strike's attack total, and when a master is edited in the browser the sheet writes the template character's own numbers back into its calculated fields. So a master can keep such text in its options instead, where the sheet cannot reach it:

```text
!actiondeck template master --master Actions mule|ranged-strikes|Master Bomb --calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item%% --calc weapon_display|T +%%calc:weapon_strike%% (%%field:weapon_traits%%)
```

- `--calc field|text` gives a field its text, and can be given several times in one command. When a row is made or re-applied, the field gets that text, with its placeholders replaced, in place of what the master row holds. A field the master row does not store is added to the new row. It is ignored for the name field and for fields left to the sheet.
- `--calc field|` with nothing after the bar removes one.
- `--calc-from <master>` copies another master's whole set.
- `--calc-store` moves every calculation typed into the master row itself (a field holding `%%calc:` or `%%field:`) into the options.
- **Details** on a master lists them under **Fields the master works out**.

In a chat command write the names bare, as above: Roll20 tries to fill in `@{name}` itself before the Mod sees it. A function name with no bracket after it (`max`) is read as an ordinary name. `%%field:name%%` is the value another field of the new row itself will have, so a display line can repeat the traits without holding a second copy of them; when re-applying it is the value the row holds now.

Calculations typed straight into a master's fields still work as before.

A master can also list fields that are written when a row is made and never by a re-apply, so the sheet's own sums are safe once the row exists: `!actiondeck template master --master <master> --once field1, field2`.

So a bomb attack that used to point at "the second bomb" by position:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$1_traits}
```

reads like this in the master, and gets the chosen bomb's row ID in each new row, which keeps working when rows are reordered or deleted:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}
```

### Roll20 codes are safe

Fields are read and written by the Mod and never pass through chat, so nothing in them needs escaping. Template text (`}} {{info10_name=Traits}}`), attribute calls (`@{Actions mule|20 feet}`), inline rolls (`[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]]`) and the `>` sign arrive exactly as typed. Only your **answers** pass through chat, so keep those to plain text.

### What is copied

Each field is written so that the sheet's own calculations run (`setWithWorker`). A pack lists the fields that are left for the sheet to fill in; a sheet with no pack leaves out `*_roll`, `*_roll2`, `*_roll3` and `*_display`.

The Pathfinder Second Edition by Roll20 sheet does **not** recalculate a row that a Mod has written (checked in a live game, with ChatSetAttr as well), and the roll formulas it keeps in a row differ from the ones built into the sheet. So on that sheet the pack leaves nothing out: a new row gets every field of its master, roll formulas included, and rolls the same as the master would.

A master can have its own list: press **Details** beside it, or use `!actiondeck template master --master <master> --skip *_roll, weapon_display` (`--skip default` goes back to the usual list, `--skip none` copies everything).

### Naming new rows

By default you are asked for a name. **Details** on a master has buttons to name each new row after the row you pick instead (a bomb attack named after its bomb). The same from a command: `--name ask`, `--name from bombs`, or any text with placeholders.

### Re-applying a changed master

Each new row remembers its master and your answers, in a hidden field on the row itself, so it travels with the character and is removed with the row. Change the master, then press **Details** and **Re-apply to all rows**, or use `!actiondeck template reapply --master <master>`. **Preview** shows what would change first.

A field you have changed by hand since the row was made is left alone and listed; **Overwrite hand changes** (`--force`) replaces it. `!actiondeck template rows` lists every row made from a master, with **Re-apply** and **Delete** beside each. Delete only ever removes a row a master made, and takes its deck button with it.

### Making a master from a row you already have

```text
!actiondeck template adopt --row Ophilia|ranged-strikes|◆ Acid Flask --as Master Bomb --link bombs
```

copies the row to the template character as a master. References to the row itself (`$3`, or its ID) become `%%row%%`, and references to rows in the sections you name with `--link` become `%%pick:…%%`. References to other sections are left as written and listed, since some are meant ("the first condition row").

### Shared format

The format is shared with the RowForge Mod, so a master, its options and the rows made from it work in both. Sheets built for Roll20's Beacon system (the D&D 2024 sheet, for example) do not keep their rows as attributes a Mod can write, so row templates do not cover them.

## Commands

One command word, `!actiondeck`. Everything can be done from the menu; the sub-commands are for macros.

| Command                                                                                     | Use                                                                                                                        |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `!actiondeck`                                                                               | Main menu.                                                                                                                 |
| `!actiondeck help`                                                                          | The command list in chat; the GM also gets a link to the **ActionDeck - Help** handout, which is in the GM's journal only. |
| `!actiondeck settings`                                                                      | Settings (GM).                                                                                                             |
| `!actiondeck create [character]`                                                            | Create a deck for the named character or the selected tokens.                                                              |
| `!actiondeck deck <character>`                                                              | A character's deck menu.                                                                                                   |
| `!actiondeck show <character>`                                                              | Show a deck's buttons in chat.                                                                                             |
| `!actiondeck scan <character> [section\|all]`                                               | Add a button for every strike, or every row of a section.                                                                  |
| `!actiondeck add <character>`                                                               | Add a button.                                                                                                              |
| `!actiondeck undo <character>`                                                              | Put back the button most recently removed.                                                                                 |
| `!actiondeck rebuild [character]`                                                           | Redraw deck handouts.                                                                                                      |
| `!actiondeck use <character> <entry> [--v <button>]`                                        | Run a deck button.                                                                                                         |
| `!actiondeck adjust <character> <entry> <+1\|-1\|=n>`                                       | Change a counter.                                                                                                          |
| `!actiondeck macro <character> <entry:button> <macro\|action>`                              | Create a macro or token action.                                                                                            |
| `!actiondeck macros`                                                                        | List the macros ActionDeck made (GM).                                                                                      |
| `!actiondeck convert <character> <entry> <recipe>`                                          | Convert a sheet row (GM).                                                                                                  |
| `!actiondeck revert <character> <entry>`                                                    | Put a converted row back (GM).                                                                                             |
| `!actiondeck pack list\|export\|load\|remove <id>`                                          | Manage packs (GM).                                                                                                         |
| `!actiondeck copy <character> --to <character>`                                             | Copy a deck's buttons to another character.                                                                                |
| `!actiondeck shared`                                                                        | Shared decks (GM).                                                                                                         |
| `!actiondeck templates [character]`                                                         | Row templates: masters, with Create buttons (GM).                                                                          |
| `!actiondeck template create --master <master> --to <character>`                            | Make a row from a master (GM).                                                                                             |
| `!actiondeck template master --master <master>`                                             | Show a master; `--name`, `--skip`, `--once`, `--calc`, `--calc-from` and `--calc-store` change its options (GM).           |
| `!actiondeck template rows [--master <master>]`                                             | List the rows made from masters (GM).                                                                                      |
| `!actiondeck template reapply --master <master>`                                            | Push a changed master to its rows (GM).                                                                                    |
| `!actiondeck template reapply --row <row>\|--all [--preview] [--force]`                     | Re-apply to one row or all; preview; overwrite hand changes (GM).                                                          |
| `!actiondeck template adopt --row <row> --as <name> [--link <sections>] [--to <character>]` | Make a master from an existing row (GM).                                                                                   |
| `!actiondeck template delete --row <row> --confirm yes`                                     | Delete a row a master made (GM).                                                                                           |
| `!actiondeck template character <character>\|selected`                                      | Choose the character that holds masters (GM).                                                                              |

## Settings

Only the GM can change settings.

| Setting                               | Choices                                            | Default                    |
| ------------------------------------- | -------------------------------------------------- | -------------------------- |
| Language                              | 24 languages                                       | English                    |
| Who may change decks                  | GM only; GM and controlling players                | GM only                    |
| Who may create macros                 | GM only; GM and controlling players                | GM and controlling players |
| Who sees cards                        | As the sheet says; everyone; GM only               | As the sheet says          |
| Cards are posted as                   | The character; the player                          | The character              |
| Template text typed into sheet fields | Honour it; strip it                                | Honour it                  |
| Character sheet                       | Detect; any pack                                   | Detect                     |
| New rows on the sheet                 | Ask the GM; add a button; do nothing               | Ask the GM                 |
| Who sees a deck                       | Controllers; as the character journal; all players | Controllers                |
| Who can edit the deck handout         | Nobody; controllers                                | Nobody                     |
| Who is told how a targeted roll went  | GM and the roller; everyone; nobody                | GM and the roller          |
| Deck handout name                     | Any text containing `{character}`                  | `ActionDeck - {character}` |
| Journal folder for decks              | A folder name, or empty                            | `Action Decks`             |
| Character that holds master rows      | A character name or ID, or empty                   | Empty                      |
| Master row names start with           | Any text, or empty for every row                   | `Master`                   |
| Show the ready message at load        | On; off                                            | Off                        |

When ActionDeck is first installed it whispers the GM a welcome card with **Menu**, **Create deck**, **Help** and **Settings** buttons. After that the API sandbox starts quietly, unless **Show the ready message at load** is on: then the GM gets a short ready card with **Menu**, **Help**, **Settings** and **Hide at load**. The setting is also a checkbox in Roll20's One-Click install options.

## Languages

Menus, cards and handouts come in 24 languages. Choose one with **Language** in the settings, `!actiondeck set language <code>`, or by clicking its code in the Languages table of the **ActionDeck - Help** handout (GM). The built-in packs' button, section and skill names are translated too; names from the sheet and from a GM's own pack are shown as they are. Hebrew reads from right to left, with commands and sums kept left to right.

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

## Other Mods

- **ChatSetAttr**: changes it makes are picked up, so counters on a deck stay right.
- Other Mods can call `ActionDeck.redraw(characterId)` and `ActionDeck.hasDeck(characterId)`.

## Development

See [DEVELOPERS.md](DEVELOPERS.md), [MOD_FILE_MAP.md](MOD_FILE_MAP.md) and [TESTING.md](TESTING.md).

## Credits

Written by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7). Built for Gauss's Pathfinder game.
