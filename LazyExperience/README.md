# LazyExperience

LazyExperience collects the experience points (XP) a party earns during a session, splits them fairly and writes them to the character sheets. It works with the D&D 2024 sheet and many other sheets.

- **Many sheets, tested in Roll20.** D&D 5E 2024 (Beacon), D&D 5E Classic and Shaped, Pathfinder 1E, Community and 2E, Starfinder, Old School Essentials, Dungeon Crawl Classics, Dungeon World, Shadowrun 5E and 6E (karma) and Cypher. WFRP 4E is partly supported. Other sheets work through common field names, or fields you name yourself. See **Supported sheets**.
- **Roll20's own party.** Characters ticked as **Party Member** share the XP. Without a party, the characters controlled by players do.
- **Defeated creatures.** A creature dropping to 0 HP, getting the defeated marker, or being marked dead by DeathTracker adds its XP to the session. By default you're asked first. The XP comes from the sheet's XP value or challenge rating.
- **Fair splits.** Absent players can get nothing or part of a share, and characters can have their own share. There's bonus XP for one character and extra shares for companions. XP that doesn't divide evenly carries over to the next session.
- **Familiars, pets and followers.** Party members marked **No XP**, or tagged as a familiar, pet, steed or follower in the Journal, stay in the party but take no share. See **Characters that gain no XP**.
- **Two ways to pay.** XP can be paid at the end of the session (the default) or straight away.
- **Level-ups** are announced when a character has enough XP.
- **Session Log handout.** Every session is recorded, newest first.
- Help and Command Deck handouts, in 24 languages.

[![LazyExperience how-to video](https://img.youtube.com/vi/FGBmwf5H2Fw/hqdefault.jpg)](https://youtu.be/FGBmwf5H2Fw)

[Watch the LazyExperience how-to video on YouTube](https://youtu.be/FGBmwf5H2Fw) (5:14).

## Quick start

1. Install LazyExperience. A **LazyExperience - Help** and a **LazyExperience - Command Deck** handout appear in the journal.
2. In Jumpgate, tick **Party Member** on each player character (open the character, then its settings). You can also select their tokens and use **Add Selected to Party** on the Party card. Without a party, every character controlled by a player shares the XP.
3. Type `!lazyxp` to open the menu.
4. When a creature's HP bar reaches 0, you are asked whether to add its XP. **Ignore** adds none; if you change your mind, **Add** and **Other Amount** still work until the session ends. You can also select defeated tokens and press **Defeated: Selected**.
5. Use **Add XP** for anything else (quests, role-play), and **Bonus: Selected** for one character.
6. Mark players who missed the session as **Absent**.
7. Press **End Session**. Each character's XP is written to their sheet, announced, whispered to its player and added to the **LazyExperience - Session Log** handout.

## Commands

Every command starts with `!lazyxp`. `!lazyexperience` also works, and so does `!xp` unless EasyExperience or ExperienceTracker is installed (both use it). Only the GM can use the commands. Other Mods, such as ScriptCards, can send them too.

Commands for characters use the selected tokens, or `--ids` followed by character or token IDs separated by commas.

| Command                               | What it does                                                         |
| ------------------------------------- | -------------------------------------------------------------------- |
| `!lazyxp`                             | Main menu.                                                           |
| `!lazyxp add <xp> [reason]`           | Add XP to the session.                                               |
| `!lazyxp bonus <xp> [reason] [--ids]` | Bonus XP for the selected characters, on top of their share.         |
| `!lazyxp give <xp> [reason] [--ids]`  | Pay XP to the selected characters now. A negative amount corrects.   |
| `!lazyxp kill [--xp <n>]`             | Count the selected tokens as defeated and add their XP.              |
| `!lazyxp kill confirm <token> [xp]`   | Add a defeated creature's XP (the prompt's buttons).                 |
| `!lazyxp absent` / `present`          | Mark the selected characters absent (this session) or present.       |
| `!lazyxp share <n>`                   | Give the selected characters a different share, such as 0.5 or 0,5.  |
| `!lazyxp exclude` / `include`         | Leave characters out of the party, or include them again.            |
| `!lazyxp noxp` / `earn`               | Keep characters in the party but give them no XP, or XP again.       |
| `!lazyxp undo`                        | Take back the latest award, if it hasn't been paid.                  |
| `!lazyxp end`                         | End the session: pay, announce and log.                              |
| `!lazyxp reset session`               | Clear the session XP without paying it.                              |
| `!lazyxp reset campaign`              | Start a new campaign at session 1. Asks first.                       |
| `!lazyxp show`                        | Each party member's XP and level from the sheet, and the next level. |
| `!lazyxp roster`                      | The Party card: who shares, shares, absence.                         |
| `!lazyxp party add` / `remove`        | Tick or untick Roll20's Party Member for the selected characters.    |
| `!lazyxp settings`                    | Settings card.                                                       |
| `!lazyxp set <setting> <value>`       | Change a setting.                                                    |
| `!lazyxp lang [code]`                 | Choose the language.                                                 |
| `!lazyxp status`                      | Sandbox, commands and game systems in use.                           |
| `!lazyxp log`                         | Link to the Session Log handout.                                     |
| `!lazyxp journal`                     | Rebuild the handouts.                                                |
| `!lazyxp help`                        | Short help.                                                          |

## Settings

| Setting            | Default                                       | What it does                                                                                       |
| ------------------ | --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `language`         | `en-US`                                       | Language for chat cards and handouts.                                                              |
| `showReadyMessage` | `false`                                       | Whisper the GM a short ready card, with Menu, Help and Settings buttons, each time the Mod starts. |
| `payout`           | `end`                                         | `end`: pay when the session ends. `instant`: split and pay every award at once.                    |
| `updateSheets`     | `true`                                        | Write XP to the sheets. When off, the totals are only announced.                                   |
| `system`           | `auto`                                        | Game-system profile. `auto` picks one per character from its sheet; `custom` uses your fields.     |
| `pf1Track`         | `medium`                                      | Pathfinder 1E XP track: `fast`, `medium`, `slow`, tracks by level, or `sheet`.                     |
| `roster`           | `auto`                                        | `auto`, `party` (Roll20 party), `players` (characters controlled by players) or `manual`.          |
| `absentShare`      | `0`                                           | Part of a share an absent character still gets, from 0 to 1 (or 0% to 100%).                       |
| `extraShares`      | `0`                                           | Shares for companions not on a sheet. Their XP isn't paid to anyone.                               |
| `nonEarnerTags`    | `noxp, familiar, pet, steed, mount, follower` | Characters with one of these journal tags gain no XP. Blank turns tags off.                        |
| `killMode`         | `prompt`                                      | `prompt` asks before adding a defeated creature's XP; `auto` adds it; `off` stops watching.        |
| `killBar`          | `true`                                        | A creature is defeated when its HP bar drops to 0 or below.                                        |
| `hpBar`            | `1`                                           | The token bar (1, 2 or 3) that holds hit points.                                                   |
| `killMarker`       | `true`                                        | A creature is defeated when the defeated marker goes on.                                           |
| `marker`           | `dead`                                        | The defeated marker: a built-in name, or a custom marker's name.                                   |
| `killDeathTracker` | `true`                                        | Use DeathTracker 1.0's dead status.                                                                |
| `announce`         | `public`                                      | Who sees XP awards and the session summary: `public`, `whisper`, `gm` or `off`.                    |
| `levelNotice`      | `public`                                      | Who sees level-up notices: `public`, `whisper` (player and GM), `gm` or `off`.                     |
| `customXp` …       | (see Help)                                    | With `system custom`: XP, level, creature XP and challenge fields, and an optional level table.    |

Every setting except the language can also be set on install from the One-Click options.

## Starting a new campaign

To start again at session 1 in the same game, for example after testing, press **New Campaign** on the Command Deck or type `!lazyxp reset campaign`. A card explains what will change, and nothing happens until you press its **New Campaign** button.

- The session number goes back to 1. Unpaid XP, bonuses, XP carried over and absences are cleared.
- The old Session Log is kept as a handout with the date in its name, such as **LazyExperience - Session Log to 2026-12-19**. Delete it if you don't need it. A new Session Log is made when the first session ends.
- Level-up notices start again, so characters who go back to level 1 are announced at each level.
- The settings, the party, shares and **No XP** marks stay. XP already on the character sheets isn't changed, so set it by hand if it should start again.

## Characters that gain no XP

Familiars, pets, steeds, followers and other companions with their own sheet can be in the party without gaining XP. Select their tokens and press **No XP** on the Party card or the Command Deck, or type `!lazyxp noxp`. They stay in the party (so they are never taken for defeated creatures), take no share of creature or session XP, aren't counted for the average party level, and are skipped by `bonus`, `give` and `add` with a warning. The Party card shows them as **(no XP)**. Press **Earns XP**, or type `!lazyxp earn`, to give them XP again.

Tags work too. A character with one of the **No-XP tags** (`nonEarnerTags`) in its journal tags gains no XP without being marked. The default tags are `noxp, familiar, pet, steed, mount, follower`, and case doesn't matter. Tag a character in the Journal (open the character, then its tags), or change the list on the settings card or with `!lazyxp set nonEarnerTags familiar, animal companion`. Tags are separated by commas and may contain spaces. **Earns XP** on one character overrides its tag. Set the list to blank to turn tags off.

The `extraShares` setting is different: it takes shares for companions that have no sheet, and that XP isn't paid to anyone.

## Supported sheets

LazyExperience picks a game-system profile for each character from the sheet the game uses. That is the **Character Sheet Template** in the game's Settings. Every sheet below was tested in a Jumpgate game on 5 November 2026. Each test filled in a PC and a creature through the sheet itself, then:

- paid XP with **End Session**;
- checked the value saved on the sheet and that the sheet's own calculations ran;
- dropped the creature's HP to 0;
- checked for the level-up notice.

| Sheet in Roll20's settings                          | Sheet name (Mods)        | XP written to                                                      | Level-up notice from                              | Defeated creature's XP                       | Result                                                  |
| --------------------------------------------------- | ------------------------ | ------------------------------------------------------------------ | ------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- |
| D&D Fifth Edition (5E & 5.5E)                       | `dnd2024byroll20`        | `experience` (Beacon)                                              | 5e table; the sheet shows its own Level Up button | `npc_xp` (450 for an Ogre), else CR          | Tested                                                  |
| D&D 5E (Classic)                                    | `ogl5e`                  | `experience`                                                       | 5e table; the sheet turns on its Level Up button  | `npc_xp`, which the sheet fills from CR      | Tested                                                  |
| D&D 5E (Shaped)                                     | `dnd5eshaped2`           | `xp`                                                               | `xp_next_level`, else the 5e table                | `xp`, which the sheet fills from `challenge` | Tested                                                  |
| Pathfinder                                          | `pathfinderofficial`     | `xp`                                                               | `pf1Track` (medium); written to `xp_max`          | `npc_cr` (CR ½ = 200)                        | Tested                                                  |
| Pathfinder Community                                | `pathfinderneceros`      | `experience`                                                       | `pf1Track` (medium); written to `experience_max`  | `npc-xp`, else `npc-cr` (CR 1 = 400)         | Tested                                                  |
| Pathfinder 2e (Demiplane Optional)                  | `pathfinder2eofficial`   | `xp`                                                               | 1,000 XP (take 1,000 off when levelling)          | creature level vs party level (+2 = 80)      | Tested                                                  |
| Starfinder                                          | `starfinder`             | `xp`                                                               | `xp_max`, else the Starfinder table               | CR in `character_level` (CR ½ = 200)         | Tested                                                  |
| Old School Essentials by Necrotic Gnome             | `oldschoolessentialsaac` | `XP`                                                               | `Next`                                            | —                                            | Tested                                                  |
| Dungeon Crawl Classics by Goodman Games             | `dccofficial`, `dcc`     | `xp`                                                               | DCC table (level 0 funnel to level 1 at 10 XP)    | —                                            | Tested                                                  |
| Dungeon World by Roll20                             | `dungeonworldofficial`   | `xp`                                                               | level + 7                                         | —                                            | Tested                                                  |
| Shadowrun 5th Edition                               | `shadowrun5thedition`    | `karma` and `total karma`                                          | —                                                 | —                                            | Tested                                                  |
| Shadowrun, Sixth World                              | `shadowrun6world`        | `karma` and `total_karma`                                          | —                                                 | —                                            | Tested                                                  |
| Cypher Systems                                      | `cypherstemsr20`         | `xp`                                                               | —                                                 | —                                            | Tested                                                  |
| Warhammer Fantasy Roleplay 4e Official by Cubicle 7 | `wfrp4official`          | a new row in the Experience list                                   | —                                                 | —                                            | Partly: the sheet did not recalculate its XP totals     |
| Official Savage Worlds by Pinnacle                  | `savageworldsofficial`   | nothing: the sheet counts Advances                                 | —                                                 | —                                            | Tested (XP refused with a warning)                      |
| 13th Age                                            | `official13thage`        | nothing: no XP on the sheet                                        | —                                                 | —                                            | Tested (XP refused with a warning)                      |
| Call of Cthulhu 7th Edition                         | `coc7e`, `callofcthulu`  | nothing: no XP on the sheet                                        | —                                                 | —                                            | Tested (XP refused with a warning)                      |
| Cosmere RPG (Demiplane Optional)                    | `cosmereofficial`        | nothing: no XP on the sheet                                        | —                                                 | —                                            | Not tested: Roll20 would not switch the test game to it |
| Any other sheet                                     | —                        | `experience`, `xp`, `exp` or `experience_points`, whichever exists | custom level table                                | `npc_xp`, `xp` or `experience`, else CR      | Use **Game system: custom** to name the fields          |

Notes:

- Sheets that aren't listed but are copies of a listed one are recognised by attributes only that sheet has.
- Characters made by another Mod (not in the journal) report no sheet name, so the game's sheet is used.
- Legacy sheets get XP as text through the sheet's own workers, as if a player had typed it.
- Beacon sheets (D&D 2024) need **Mod sandbox v1.5**, and a Mod can't set them to 0 XP.
- Sheets offered through Demiplane (`nexus_…`), such as Daggerheart and Starfinder 2e, keep their data outside Roll20's attributes. They aren't supported.

## Pathfinder 1E tracks

Pathfinder 1E has three XP tracks: fast, medium and slow. The **Pathfinder 1E track** setting (`pf1Track`) picks one for level-up notices, and it is medium unless you change it. Each time XP is written, the XP for the next level on that track is written to the sheet's next-level box too (the number after the slash beside XP), so the sheet and the notices agree.

The track can change by level. List each track with the level it starts at:

```
!lazyxp set pf1Track fast 1-3, medium 4-13, slow 14+
```

A character advances on the track for the level they are on now, using that track's table. In the example, a level 4 character needs 15,000 XP for level 5 (medium), and a level 14 character needs 955,000 XP for level 15 (slow). Change the setting at any time; the next award uses it. On the settings card, the track button picks fast, medium, slow or the sheet's box, and **Mixed** asks for tracks by level.

`sheet` uses the next-level box as you type it, and the Mod doesn't change it. When the box is blank, the medium track is used.

## Upgrading from 0.1

Settings, session XP and each character's extra XP are brought across the first time 1.0 starts. Players or characters that weren't active are left out of the party. A custom command name keeps working, and so do the old subcommands: `add session <xp>`, `add <characterid> <xp>`, `end`, `resetxp`, `config`, `refresh`.

## Languages

Menus, cards and handouts come in 24 languages. Choose one with **Language** in the settings, `!lazyxp lang <code>`, or by clicking its code in the Languages table of the **LazyExperience - Help** handout.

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

## For other Mods

`LazyExperience.addToPool(xp, reason)`, `award(character, xp, reason)`, `give(character, xp)`, `recordKill(token, xp?)`, `confirmKill(tokenId, xp?)`, `getSession()`, `getSystem(character)`, `onAward(fn)` and `onLevelUp(fn)`.

## Credits

Created by [Robin Kuiper](https://app.roll20.net/users/1226016/robin) ([GitHub](https://github.com/RobinKuiper/Roll20APIScripts), [Patreon](https://www.patreon.com/robinkuiper)), with bug fixes by The Aaron. Rewritten and maintained by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).
