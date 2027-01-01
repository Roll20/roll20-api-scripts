# Customizable Roll Listener

Run chat commands automatically when a matching roll or message appears in chat. Play a sound on a critical hit, roll on a fumble table on a natural 1, post a reminder when a character uses a certain attack, react to a rollable table result, and so on.

- **Version:** 2.4.0
- **Authors:** Scott C. (original), The Aaron (version 1.1 fixes), MidNiteShadow7 (version 2)
- **Dependencies:** none
- **Command:** `!crl` (GM only; other Mods such as ScriptCards can send it too, and replies go to the GM; players can still click [hidden buttons](#buttons-in-commands))

Version 2 is a full rewrite. It reads roll templates, plain chat, emotes, `/roll` results, rollable table results and the output of other mods, and comes with an inspector that shows exactly what a message contains. Version 1 listeners are upgraded automatically, and the version 1 `!crl \\create` style commands still work.

## How-To Video

[![Customizable Roll Listener how-to video](https://img.youtube.com/vi/ZpboiqxKp4s/hqdefault.jpg)](https://youtu.be/ZpboiqxKp4s)

[Watch the Customizable Roll Listener how-to video on YouTube](https://youtu.be/ZpboiqxKp4s) (5:08). It shows version 2.1.0; since 2.2.0 the menus have the same buttons in the house colours, and 2.4.0 adds the button style and hide settings.

## Quick Start

1. Install the mod and type `!crl` in chat, or open the **Customizable Roll Listener - Command Deck** handout.
2. Click **New Listener** and give it a name, such as `Crit Sound`.
3. Click **Change** next to **Roll result** and choose **Critical**.
4. Click **Set Commands** and enter what to run, for example `!roll20AM --audio,play|Crit`.
5. Click **Test** to check the commands, then roll an attack. If nothing happens, click **Inspect Next Message** and roll again to see why.

The same listener in one line:

```
!crl new Crit Sound --results crit --commands !roll20AM --audio,play|Crit
```

## Examples

```
!crl new Fumble --natural 1 --commands /em fumbles! \\ /roll 1t[Fumbles]
!crl new Ambush --text Combat --commands !roll20AM --audio,play|Battle
!crl new Alice Crits --who Alice --results crit --speaker roller --commands /em grins wickedly
!crl new Big Hit --templates atkdmg --text dmg1=## --total >=20 --commands /desc ${character} hits for ${total}!
!crl new Narrator --results crit fumble --commands /desc ${who} rolled a ${result} on ${expression}
```

## What a Listener Checks

A listener triggers when **every** filter it has matches. Empty filters match everything.

| Filter                | Option        | Matches when…                                                                                                                                                                                                                                    |
| --------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Roll templates        | `--templates` | The message uses one of these templates (`none` = no template). See [Roll Template Names](#roll-template-names).                                                                                                                                 |
| Message types         | `--types`     | The message is one of: `general`, `rollresult`, `gmrollresult`, `emote`, `whisper`, `desc`, `advancedroll` (Beacon), `api`. Empty means every type except `api` commands.                                                                        |
| Text                  | `--text`      | Every piece of text (separated by `&&`) appears. Case is ignored. Roll totals, rollable table results and the message's raw content count as text (see [The Inspector](#the-inspector)). `##` stands for an inline roll.                         |
| Excluded text         | `--exclude`   | None of these pieces of text (separated by `&&`) appears. Searched like `--text`, so `--text sword --exclude dagger` skips daggers.                                                                                                              |
| Text mode             | `--regex`     | `on` reads the text, the excluded text, and what follows `~` or `!~` in a template field, as regular expressions.                                                                                                                                |
| Speakers / characters | `--who`       | The name shown in chat, or the character name in the roll, is listed (comma separated).                                                                                                                                                          |
| Players               | `--players`   | The sending player's display name is listed (comma separated).                                                                                                                                                                                   |
| Template fields       | `--fields`    | Every field condition (separated by `&&`) holds: `name=value` (is), `name!=value` (is not), `name~text` (contains), `name!~text` (does not contain). See [Template Fields](#template-fields).                                                    |
| Roll result           | `--results`   | `crit` (highest face or `cs` range), `fumble` (a 1 or `cf` range), `success` (a die meets the target written into the roll, such as `1d20>15`), `fail` (a roll with a target and no successes). See [Success and Failure](#success-and-failure). |
| Roll total            | `--total`     | A roll's total meets `15`, `>=15`, `<5` or `19-20`.                                                                                                                                                                                              |
| Natural die           | `--natural`   | A die landed on `20`, `<=2`, `19-20` and so on.                                                                                                                                                                                                  |
| Dice checked          | `--dice`      | `auto` (only d20s when a d20 was rolled, so damage dice do not count as crits), `any`, or a size such as `20` or `d100`.                                                                                                                         |

Roll checks look at every roll in the message, or only the rolls a `##` in the text found. Dropped dice (advantage and disadvantage) and rerolled dice are ignored. A listener triggers when at least one roll meets every roll check.

### Success and Failure

`success` and `fail` only work with Roll20's target rolls, where the target is written into the roll itself:

- `[[1d20>15]]`: a success when the die shows 15 or more.
- `[[5d6>4]]`: a dice pool counting the dice that show 4 or more.
- `[[1d20<10]]`: a roll-under target.

`success` triggers when at least one die meets the target, and `fail` when the roll has a target and no die meets it. A roll exactly on the target is a success.

D&D sheet attacks, saves and checks, on both the 2014 and the 2024 sheets, are plain rolls such as `1d20+5`. The sheet does not know the target's AC or the save's DC, so these rolls are never a success or a failure. To react to beating an AC or DC, use `--total`, such as `--total >=15`; for natural 20s and 1s, use `--results crit` or `fumble`.

### The Inspector

`!crl inspect` (or **Inspect Next Message**) whispers what CRL sees in the next chat message: its type, speaker, character, roll template and **Template fields**, every roll with its dice, the **Text (as listeners read it)**, the **Raw content**, and why each listener did or did not trigger.

`--text` searches both the readable text and the raw content. The raw content is the message as Roll20 sent it: a roll template's `{{field=value}}` source, or for a Beacon card its HTML, so text such as `data-rollSubcategory="Attack"` matches even though it is not shown in the readable text. In the inspector, embedded images (such as the weapon icon on a D&D 2024 attack card, `src="data:image/svg+xml,…"`) are shortened to their type, and long raw content is cut off after 3,000 characters; listeners still search all of it. To check one field, `--fields` is clearer.

The D&D 5E by Roll20 (2014) sheet always rolls two d20s (`r1` and `r2`). CRL checks the one the sheet keeps: `r1` on a normal roll (the sheet hides `r2`), the higher with advantage and the lower with disadvantage. When the sheet is set to always roll advantage, it shows both and the player chooses, so CRL checks both. A listener with `r2=##` in its text still checks `r2`, and the inspector marks the roll the sheet did not keep.

## Template Fields

The inspector's **Template fields** line lists the fields of a message, such as `title=Longsword (Two-Handed)` and `subcategory=Attack` on a D&D 2024 card, or `rname=Longsword` in a 5e 2014 `atkdmg` template. `--fields` checks them directly, so a listener is not fooled by the same word elsewhere in the card:

```
!crl new Sword Attacks --fields subcategory=Attack && title~sword --commands /em swings a sword!
```

- `=` and `!=` compare the whole value; `~` and `!~` look for text anywhere in it. Case is ignored.
- With `--regex on`, `~` and `!~` read the text as a regular expression, so `title~long|great` matches either word.
- Inline rolls in a field count as their result, so `r1=20` works.
- A field the message does not have counts as empty: `title=` matches messages without a title.

`--text` searches the readable text the inspector shows and the message's raw content, which for Beacon cards is the card's HTML. Use `--fields` when you mean a particular field.

## Roll Template Names

A roll template is the layout a character sheet uses for its roll cards. Its name is the part after `template:` in a macro, so `&{template:atkdmg}` uses the `atkdmg` template. Each sheet has its own templates, so `--templates` takes whatever names your game's sheet uses.

To find a name:

1. **Use the inspector.** Type `!crl inspect` (or click **Inspect Next Message**), make the roll from the sheet, and read the **Roll template** line CRL whispers back. This works for every sheet, including Beacon sheets.
2. **Read the macro.** A sheet button or macro that starts `&{template:NAME}` uses the `NAME` template.
3. **Read the sheet's source.** Community sheets are in the [Roll20 character sheets repository](https://github.com/Roll20/roll20-character-sheets), where each template is a `<rolltemplate class="sheet-rolltemplate-NAME">`.

Templates of common sheets:

| Sheet                       | Template names                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| Any game (built in)         | `default`                                                                                        |
| D&D 5E by Roll20 (2014)     | `simple`, `atk`, `dmg`, `atkdmg`, `spell`, `desc`, `npcaction`, `npcfullatk`, `npcatk`, `npcdmg` |
| D&D 2024 by Roll20 (Beacon) | `dnd-2024` (see [Beacon Sheets](#beacon-sheets-dd-2024-and-others) for its fields)               |

More about roll templates:

- [How to Make Roll Templates](https://help.roll20.net/hc/en-us/articles/360037257334-How-to-Make-Roll-Templates) (Roll20 Help Center): the built-in `default` template and how sheets define theirs.
- [D&D 5e OGL Roll Templates](https://help.roll20.net/hc/en-us/articles/360037257834-D-D-5e-OGL-Roll-Templates) (Roll20 Help Center): the D&D 5E by Roll20 (2014) templates and their fields, useful for `${field:name}`. NPC attacks use `npcfullatk`, which the article does not list.
- [Roll20 character sheets repository](https://github.com/Roll20/roll20-character-sheets): the source of community sheets and their templates.

## Other Options

| Option       | Meaning                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| `--cooldown` | Seconds before the listener can trigger again, up to 3600. `0` for none.                                       |
| `--stop`     | `on` stops later listeners from triggering on the same message.                                                |
| `--speaker`  | Send commands as `crl`, as the `roller`, or use the `default` setting.                                         |
| `--buttons`  | How buttons look: `default`, `roll20` (pink) or `crl` (dark). See [Buttons in Commands](#buttons-in-commands). |
| `--hide`     | `on` hides button commands from players, `off` leaves them, `default` uses the setting.                        |
| `--enabled`  | `on` or `off`.                                                                                                 |
| `--name`     | Rename the listener.                                                                                           |
| `--commands` | The commands to run, with lines separated by `\\`. Must be the last option.                                    |

Leave a filter empty, or use `-`, to clear it. Options that take a fixed word, such as `--speaker` or `--hide`, are put back with `default`, and on/off options with `off`. An empty `--dice` goes back to `auto`, and an empty `--cooldown` to none.

## Placeholders

These are replaced in a listener's commands when it triggers:

| Placeholder      | Replaced with                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `${who}`         | The name shown in chat.                                                                                                                                 |
| `${character}`   | The character name given in the roll, or the name in chat.                                                                                              |
| `${characterid}` | The ID of the character who rolled, for when characters share a name. Empty when the sheet gives only a name and it could mean more than one character. |
| `${player}`      | The player's display name.                                                                                                                              |
| `${playerid}`    | The ID of the player who rolled. Empty when another Mod made the roll.                                                                                  |
| `${rollid}`      | A code that is new each time the listener triggers, and the same in all of its commands.                                                                |
| `${template}`    | The roll template name.                                                                                                                                 |
| `${total}`       | The total of the roll that matched (or the first roll).                                                                                                 |
| `${natural}`     | The natural d20 (or first die) of that roll.                                                                                                            |
| `${result}`      | `crit`, `fumble`, `success` or `fail`, when one was asked for.                                                                                          |
| `${expression}`  | The roll expression, such as `1d20+5`.                                                                                                                  |
| `${table}`       | Rollable table results of that roll.                                                                                                                    |
| `${listener}`    | The listener's name.                                                                                                                                    |
| `${field:name}`  | A roll template field, such as `${field:rname}`.                                                                                                        |

## Buttons in Commands

A listener can answer a roll with a chat button, written `[label](!command)`:

```
!crl new Fireball --fields title=Fireball Damage --buttons crl --commands /w "${player}" [Place Fireball](!smartaoe spell fireball --damageFormula1|${total})
```

**Button style** chooses how these buttons look: Roll20's own pink, or CRL's dark style. Set it for every listener with `!crl config buttonStyle crl`, or for one with `--buttons`. It also applies to ability buttons, written `[label](~Character|Ability)`. Links to web pages keep Roll20's look, and a line that starts with `!` is left alone, because its text belongs to another Mod.

**Hide button commands** decides whether players can read what a button does. A player who looks closely at a button can find its command, with any damage total in it. With `!crl config hideButtonCommands on`, or `--hide on` for one listener, the button carries only a code and CRL keeps the command.

- The label still shows. Leave `${total}` out of it to keep the total secret.
- The sheet's own roll is not changed. If players should not see it, whisper that roll to the GM from the sheet.
- Whispers that start `/w gm` keep their commands.
- Only commands that start with `!` are hidden. An ability button still shows the ability's name.
- Players can click a hidden button although the other `!crl` commands are GM only. It runs `!crl press` and its code, and works more than once.
- CRL sends a hidden command itself, so other Mods see it as coming from the API, not from the player. For SmartAoE, add `--selectedID|${characterid} --playerID|${playerid}`.
- Queries and `@{selected|…}` or `@{target|…}` still work when they are written with `&#64;` in place of `@` and `&#63;` in place of `?`. They stay in the button, because Roll20 has to ask them when it is clicked.
- CRL keeps the last 200 hidden buttons. They still work after a sandbox restart. An older one says that it is too old.

When the player and the GM each get a button, both work. SmartAoE 1.5.0 and later can accept only the first click: add `--once|${rollid}` to both buttons, and whoever clicks later is told that the button is no longer available.

When the player who rolled is a GM, a whisper to `"${player}"` is left out if the listener also whispers `gm` the same text or the same buttons, so the GM gets it once.

## Commands

| Command                                 | What it does                                                        |
| --------------------------------------- | ------------------------------------------------------------------- |
| `!crl`                                  | List the listeners.                                                 |
| `!crl new <name> [--option value …]`    | Make a listener.                                                    |
| `!crl show <name>`                      | Show a listener with buttons to change each setting.                |
| `!crl edit <name> --option value …`     | Change a listener.                                                  |
| `!crl enable <name>` / `disable <name>` | Turn a listener on or off.                                          |
| `!crl up <name>` / `down <name>`        | Change the order listeners are checked in.                          |
| `!crl test <name>`                      | Run a listener's commands now, as if a natural 20 had been rolled.  |
| `!crl delete <name>`                    | Delete a listener (asks first).                                     |
| `!crl allowapi`                         | Let every listener that skips API commands check them (asks first). |
| `!crl inspect` / `inspect off`          | Explain the next chat message and which listeners it would trigger. |
| `!crl on` / `off`                       | Turn all listening on or off.                                       |
| `!crl config [setting value]`           | Show or change the settings.                                        |
| `!crl journal`                          | Rebuild the Help and Command Deck handouts.                         |
| `!crl help`                             | List the commands in chat.                                          |

## Settings

| Setting              | One-Click option               | Meaning                                                                                                                       |
| -------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `enabled`            | —                              | Listening on or off.                                                                                                          |
| `speaker`            | Send Commands As               | Send commands as `crl` (as version 1 did) or as the `roller`.                                                                 |
| `buttonStyle`        | Button Style                   | How [buttons in commands](#buttons-in-commands) look: `roll20` (pink) or `crl` (dark).                                        |
| `hideButtonCommands` | Hide button commands           | Off by default. Hides the commands behind buttons from players.                                                               |
| `listenToMods`       | Listen to Other Mods           | Whether chat sent by other mods can trigger listeners. CRL never reacts to its own chat.                                      |
| `language`           | Language                       | Language for menus, messages and handouts.                                                                                    |
| `showReadyMessage`   | Show the ready message at load | Off by default. When on, a short GM card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts. |

When CRL is first installed it whispers the GM a welcome card. After that it says nothing at start-up unless **Show the ready message at load** is on (`!crl config showReadyMessage on`, or the One-Click checkbox); the ready card's **Hide at load** button turns it off again. Start-up notices, such as listeners restored from the store character, are always whispered.

## How Commands Run

- Each line is sent as its own chat message, except that a `{{ … }}` block spread over several lines (a roll template or a ScriptCards script) is kept together.
- Commands can use inline rolls, roll templates, `@{Character|attribute}` and `%{Character|ability}`. `@{selected|…}` and `?{queries}` do not work, because nobody is there to answer them, except inside a button, where they are asked when it is clicked (see [Buttons in Commands](#buttons-in-commands)).
- When typed into `!crl`, Roll20 replaces `@{…}` and `%{…}` before CRL sees them. For those, edit the listener's ability in the Journal (the **Open in Journal** button). Inline rolls and roll templates typed into `!crl` are kept.
- CRL ignores its own messages. A listener that still triggers more than 20 times in 10 seconds is switched off and the GM is told.

## Where Listeners Are Kept

Each listener is an ability on the archived **Customizable Roll Listener** character, as in version 1. The ability holds the commands, so you can use the Journal's macro editor. The ability's description holds the listener's rules as JSON, which lets listeners survive copying the game (Roll20 does not copy mod state). Deleting an ability deletes its listener. An ability added by hand appears in the list switched off.

## Beacon Sheets (D&D 2024 and others)

Beacon sheets post roll cards (message type `advancedroll`) instead of roll templates. CRL reads them:

- The template is the card's first class, `dnd-2024` for the D&D 2024 sheet.
- The character comes from the card, and its title (such as `Dexterity Check`), subcategory (such as `Ability Check`) and mode become fields: `${field:title}`.
- Attacks and damage arrive as separate cards: the `subcategory` field is `Attack`, `Damage`, `Ability Check` and so on, and `action`/`args` say what was rolled (`args` ends in `dmg` for damage). With `--dice auto`, damage cards never count as crits or fumbles.
- Each roll in the card's breakdown is a roll, so `crit`, `fumble`, `--total` and `--natural` work. The total is the card's headline result.

Mods only see Beacon rolls in the newer (v1.5 / Experimental) Mod sandbox. Use `!crl inspect` to see exactly what a sheet sends.

## Upgrading from Version 1

- Listeners are converted on the first start and keep their commands.
- Text that only holds plain characters becomes plain text and now ignores case. Text using regular expression symbols stays a regular expression.
- Listeners with a roll result but no `##` used to fail with "not parseable"; they now check every roll in the message.
- `fail` now means a target roll with no successes; a roll exactly on the target counts as a success only.
- Version 1 checked every message, API commands such as `!splay fireballsound` included, so converted listeners check every message type. Listeners upgraded by versions 2.0.0 to 2.1.0 skip API commands; the first time one would have matched an API command, CRL whispers the GM a button that fixes it (the same as `!crl edit <name> --types general,rollresult,gmrollresult,emote,whisper,desc,advancedroll,api`). To fix them all at once, type `!crl allowapi` (or click **Fix All Listeners** on that message): it names the listeners that skip API commands and asks first, because listeners made in version 2 skip them too.
- The version 1 commands (`!crl \\create`, `\\edit`, `\\delete`, `\\config`, `\\set`) still work.

## For Other Mods

```js
CRL.version; // "2.4.0"
CRL.analyse(msg); // how listeners see a chat message
CRL.matches(msg); // names of the listeners a message would trigger
CRL.onMatch(({ id, listener, message, verdict }) => {}); // called when a listener triggers
```

## Languages

Menus, messages and handouts come in 24 languages. Choose one with **Language** in the settings, `!crl config language <code>`, or by clicking its code in the Languages table of the **Customizable Roll Listener - Help** handout. Commands, options and the values you type (such as `crit` or `on`) stay in English in every language. In Hebrew, chat cards and handouts read from right to left, with commands and other code kept left to right.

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

## Support

Report problems on the Roll20 forums or the GitHub repository. Original mod by [Scott C.](https://app.roll20.net/users/459831); version 2 by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).
