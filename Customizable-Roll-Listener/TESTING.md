# Customizable Roll Listener — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
```

These cover message analysis and matching (crits, fumbles, dropped dice, custom ranges, success targets, totals, natural results, text, `##` at any index, rollable tables, `/roll` results, filters), command and version 1 parsing, placeholders, and end-to-end scenarios against a stubbed Roll20 API: startup, the version 1 upgrade, restoring after a game copy, creating, editing and triggering listeners, bad input, permissions, delete, order and stop, cooldown, loop protection, listening to other mods, the inspector, `test`, Journal edits, useroptions, the public API, `${characterid}`, button styles, hidden buttons and the single whisper to a GM.

They cannot check what real sheets and Beacon send, chat rendering, or Roll20's handling of `@{}` and `%{}`, so run the checklist below in real games before release.

---

## Test Games

| Game         | Engine / sandbox               | Needed for                                    |
| ------------ | ------------------------------ | --------------------------------------------- |
| **Jumpgate** | Jumpgate, Experimental sandbox | Everything below, including the Beacon tests  |
| **Legacy**   | Legacy, Default sandbox        | The version 1 upgrade, classic roll templates |

Each game needs:

- A character using **D&D 5E by Roll20 (2014)**, with an attack and a skill.
- In the Jumpgate game, a character using **D&D 2024** (Beacon).
- A rollable table **Encounters** with an item **Combat**.
- Optionally a player account and **Roll20 Audio Master** or another mod to call.

For the upgrade test, install version **1.1** in the Legacy game first (paste `1.1/CRL.js`), then:

```
!crl \\create,name=Crit,template=atkdmg,roll=critical \\/em CRIT!
!crl \\create,name=Named,text=Longsword \\/em swings
!crl \\create,name=Fumble,text=r1=##,roll=fumble \\/em fumble
```

Roll a few attacks and note which listeners fire (expect "not parseable" in the API console). Then replace the script with version 2.

---

## Setup

- [ ] Install `CRL.js` and save. The API console shows `-=> Customizable Roll Listener v2.4.0 … <=-` with no errors.
- [ ] A `!crl` command sent by another Mod (for example a ScriptCards `--@crl|list`) works, and its reply is whispered to the GM.
- [ ] On a fresh install the GM receives the welcome card (Menu, New Listener, Help, Settings); each button works.
- [ ] Restart the sandbox: no card. Turn on **Show the ready message at load** (Settings or the One-Click checkbox) and restart: the ready card appears; **Hide at load** turns it off.
- [ ] In the Help handout, clicking a language code switches menus and handouts to that language.
- [ ] Every chat card and handout reads well in Roll20's light and dark modes, and buttons side by side line up with the same height.
- [ ] In Hebrew, chat cards and handouts read from right to left, and commands such as `!crl` and `--commands` stay left to right.
- [ ] The Journal has **Customizable Roll Listener - Help** and **Customizable Roll Listener - Command Deck**, neither visible to players.
- [ ] The **Customizable Roll Listener** character exists, is archived, and its bio explains what it is.
- [ ] Every button in the Command Deck works.

## Upgrade from Version 1

- [ ] A whisper says the listeners were upgraded, and the main menu is shown.
- [ ] Crit, Named and Fumble appear in `!crl`, switched on, with their commands.
- [ ] Each ability's description now starts with `{"crl":2`.
- [ ] Crit fires on a natural 20 attack and not on a 19. No "not parseable" in the console.
- [ ] Named fires on Longsword attacks only, whatever the case of the text.
- [ ] Fumble fires on a natural 1 on the attack roll only.
- [ ] `!crl \\set,listen=off` turns listening off; `!crl \\config` shows the menu.
- [ ] A converted listener fires on an API command such as `!splay fireballsound`. In a game upgraded by 2.0.0 to 2.1.0, a listener that skips API commands whispers a fix button the first time it would have matched one; `!crl allowapi` names every such listener and asks before changing them.

## Menus and Commands

- [ ] **New Listener** asks for a name and shows the new listener's card.
- [ ] Every **Change** button on the card prompts and saves; empty answers clear the field.
- [ ] **Set Commands** with `!roll20AM --audio,play|Crit \\ /em crits` saves two lines.
- [ ] **Open in Journal** opens the store character.
- [ ] **Test** runs the commands. **Rename** renames the ability too.
- [ ] **Delete** asks first, then removes the listener and its ability.
- [ ] ▲ / ▼ change the order; **Turn Off** / **Turn On** switch a listener.
- [ ] Settings: each setting changes; language shows a list of languages.
- [ ] `!crl new X --commands /em finds [[1t[Encounters]]]` keeps the inline roll in the ability.
- [ ] Bad input (`!crl edit X --total abc`, `!crl frobnicate`, `!crl \\foo`) whispers an error and the sandbox keeps running.
- [ ] A player typing `!crl` is told it is GM only.
- [ ] Names built into JavaScript are refused as unknown: `!crl show constructor`, `--results constructor`, `!crl config language constructor`.

## Matching (D&D 5E 2014)

- [ ] `--results crit`: fires on a natural 20 attack, not on maximum damage dice; not on a 20 dropped by disadvantage; fires on a kept 20 with advantage.
- [ ] `--results fumble`: fires on a natural 1.
- [ ] A normal 2014 roll whose hidden second d20 (`r2`) is a 20 or a 1 does not fire crit or fumble listeners; the inspector marks that roll as not kept.
- [ ] `--templates atkdmg` vs `--templates simple`: only the matching rolls fire. The inspector shows each template's name.
- [ ] `--who Alice`: fires for Alice's rolls, including NPC-style templates showing the character name.
- [ ] `--text Combat`: fires on `/r 1t[Encounters]` and on a template showing the table result.
- [ ] `--total >=20 --text dmg1=##`: fires only when damage is 20 or more.
- [ ] `/r 1d20>15` with `--results success` and `--results fail`.
- [ ] `/em waves` with `--types emote --text waves`.
- [ ] `--speaker roller`: `/em` lines appear as the character who rolled.
- [ ] Placeholders: `/em ${character} rolled ${total} with ${field:rname}`.
- [ ] D&D 2014 sheet, speaking as the player: click an attack on the sheet, then roll it with `%{Name|repeating_attack_$0_attack}`. `${character}` is the character, not the player, and `${characterid}` is its ID both times.
- [ ] A listener with `[Go](!crl help)`: pink by default, dark with `--buttons crl`, readable in light and dark themes, in a plain whisper and in a `{{…}}` roll template field. The **Button Style** setting and One-Click option do the same for every listener.
- [ ] With `--hide on`, the button's link is `!crl press` and a code, for a player and for the GM. Clicking it runs the command; so does clicking after a sandbox restart. A `&#63;{query}` in the command is asked, and its answer used.
- [ ] As the GM, set off a listener that whispers the same button to `"${player}"` and to `gm`: one whisper arrives. As a player: the player and the GM get one each.
- [ ] `${rollid}` is the same in every command of one trigger and new for the next. With SmartAoE 1.5.0 and `--once|${rollid}` in the player's and the GM's button, only the first click places the AoE, and the other person is told.
- [ ] `--cooldown 10` waits ten seconds between triggers. `--stop on` stops later listeners.
- [ ] A ScriptCards or Group Check output triggers listeners with **Listen to Other Mods** on, and not with it off.
- [ ] A listener whose commands trigger itself (`--text hello --speaker roller --commands /em hello`) is switched off with a warning.

## Beacon (D&D 2024, Jumpgate, Experimental sandbox)

- [ ] **Inspect Next Message**, then roll an attack, a save and a skill from the 2024 sheet. Record what the inspector shows (type, speaker, template, fields, rolls, text) in the results below.
- [ ] `--results crit` fires on a natural 20 attack from the 2024 sheet.
- [ ] `--who <character>` and `--text <attack name>` match 2024 rolls.
- [ ] `--fields subcategory=Attack && title~sword` fires on a 2024 sword attack, not on its damage card or on other weapons; the inspector says "template field does not match" for the others.
- [ ] `--text sword --exclude dagger` fires on a sword attack and not on a dagger attack; the inspector says "excluded text found".
- [ ] The inspector's raw content for a 2024 attack shows `src="data:image/svg+xml,…"` instead of the icon's data, and `data-rollSubcategory` is visible.
- [ ] Note anything the 2024 sheet sends that CRL cannot see.

## Copying a Game

- [ ] Copy the Jumpgate game. In the copy, start the sandbox: a whisper says the listeners were restored, and they fire as before.

## Results

| Date       | Game                                   | Engine / sandbox | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-29 | Steve's CRL Test 1                     | Jumpgate, v1.5   | Startup, main menu, help, settings, `!crl new`, inspector on `/r`, `test` and `delete … confirm` work. Listener card was dropped by Roll20: its hint text contained `@{...}`/`%{...}`, which `sendChat` tries to resolve. Fixed by encoding Roll20 syntax in all chat text; needs rechecking.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-10-29 | Steve's CRL Test 1                     | Jumpgate, v1.5   | Listener card now arrives whole after the escaping fix. D&D 2024 STR and DEX checks inspected: type `advancedroll`, no inline rolls, HTML card (`<rolltemplate class="dnd-2024 dnd-2024--roll">`) with character, title, `data-result` total and `rt-formula` natural die. Beacon parsing added (tests/fixtures/dnd2024-check.html); attacks, damage and advantage not yet captured — sheet attack clicks did not roll from the browser pane.                                                                                                                                                                                                                                                                                               |
| 2026-10-29 | Steve's CRL Test 1                     | Jumpgate, v1.5   | 2024 checks read live (template `dnd-2024`, character, total, natural). Messages also carry `msg.rolls` (inline-roll shaped, with `isCrit`/`isFumble`), `characterId`, `action`, `secrecy`; CRL now uses `msg.rolls`. Attack/advantage/damage cards still not captured.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-10-29 | Steve's CRL Test 1                     | Jumpgate, v1.5   | 2024 attack (Kekha Greataxe: subcategory Attack, Base 1d20, `action.args` [id, attack]) and damage cards (subcategory Damage, roll named by ID, `1d12+3`, args end `dmg`) read correctly. Damage cards excluded from auto crits. Advantage still not captured (sheet mode buttons could not be clicked from the browser pane).                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-10-29 | Steve's CRL Test 1                     | Jumpgate, v1.5   | Advantage captured: `2d20kh1`, dropped die `d: true`, card mode `Advantage`; CRL uses the kept die. Listener `--templates dnd-2024 --text attack` fired on a live Greataxe attack with placeholders filled (`total 10, natural 5, Advantage`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-10-29 | Curse of Strahd Copy                   | Legacy, v1.5     | Real version 1 upgrade: 47 listeners (sounds, crit/fumble tables, weather, saves, conditions) converted with templates, text, `##` + crit/fumble and multi-line `%{…}` commands intact. Found: cards whose commands or inspector data spanned lines leaked every line after the first into public chat (Roll20 whispers only the first line); fixed and rechecked. D&D 5E 2014 (sheet 4.21): NPC attacks are `npcfullatk`, PC attacks `atkdmg` (advantage as separate `r1`/`r2` rolls), spells `spell`, slot use `simple`. Crit via `cs` range, damage dice ignored by `--dice auto`, `--who`, `dmg1=##` + `--total`, placeholders, `--speaker roller` (character from the template name), cooldown, `/r` success/fail and emotes all work. |
| 2026-12-09 | Mod Demo - CRL                         | Jumpgate, v1.5   | 2.2.0: house look, welcome and ready cards, language buttons and aligned buttons checked in light and dark modes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-12-12 | Mod Demo - CRL                         | Jumpgate, v1.5   | 2.2.0 translations: menu, settings, help, error, listener card, confirm and both handouts in de, he, ja, fr, pl and ru (Hebrew right to left); shared-glossary words in de, he and pl.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-29 | Mod Test Lab - PageFX                  | 2024 sheet       | 2.4.0 with SmartAoE 1.5.0, a GM and a separate player: 22 of 22 checks passed, including the second click refused in both orders with `--once`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-12-29 | Mod Test Lab - InspirationTracker 2014 | 2014 sheet       | 2.4.0 with SmartAoE 1.5.0, as GM only: 17 of 17 checks passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-31 | Mod Test Lab - InspirationTracker 2014 | 2014 sheet       | 2.4.0 with SmartAoE 1.5.0, a GM and a separate player, rolling Fireball from the sheet: placeholders, button style, hidden commands, one whisper each, `--once` and `--whisperAll\|gm` all passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
