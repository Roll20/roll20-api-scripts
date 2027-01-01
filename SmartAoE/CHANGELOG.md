# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Dates for 0.25–0.30 are the dates each version was added to the Roll20 One-Click repository.

## [1.5.0] - 2027-01-01

### Added

- **Up to ten damage formulas in one AoE.** `--damageFormula3` to `--damageFormula10`, each with its own `--damageType3` to `--damageType10`, work like the first two. Every type meets the target's own resistances, vulnerabilities and immunities, and the results card shows two rolls to a row. Commands with one or two formulas work as before.
- **Spell templates can spend a spell slot.** `!smartaoe spell fireball --slot|3` marks a level 3 slot off the caster's D&D 2014 or 2024 sheet, and `--slot|ask` asks which level. With the new **Spell slots** setting on (`!smartaoe set spellSlots on`), every spell in the menu asks, with **No slot** as a choice. Cantrips, features and _Dragon's Breath_ never ask. Pact Magic slots on the 2024 sheet can't be spent, because the sheet gives Mods no name for them. The setting is off unless you change it.
- **Give back the slot.** When an area is removed before it was triggered, the caster is whispered a button that gives back its spell slot, or whatever its `--resource` spent. It works once, and nothing is given back without a click.
- **A "Damage through TokenMod" setting** (`!smartaoe set useTokenMod on`) applies damage, healing and markers with a `!token-mod` command, so that Mods which only listen to TokenMod see them, such as a ScriptCards `change:graphic` trigger. Each token gets one command, and a trigger that sets itself off is stopped. If TokenMod is missing or doesn't answer, SmartAoE applies the damage itself and tells the GM. It is off unless you change it. Thanks to Simon G. for the idea.
- **`--globalDamage`** adds the Global Damage Modifiers ticked on the caster's D&D 5e (2014) sheet, such as Rage, each with its own damage type. The 2024 sheet has no such list that SmartAoE can read. Thanks to spolebitski for the idea.
- **The results card can go to the GM alone.** `--whisperAll|gm` sends the GM one card with every target, and all its damage, Apply and Undo messages go to the GM too. Players see none of it and can't use its buttons. It works in the Default parameters setting. Thanks to Keith Curtis for the idea.
- **A "Results go to" setting** (`!smartaoe set resultsTo gm`, or on the Mod's page) chooses who sees results: everyone, the caster's player or the GM only. It covers every AoE, commands typed in full included, unless the AoE has its own `--whisperAll`. It is Everyone unless you change it.
- **An "Apply damage to" setting** (`!smartaoe set damageTo npcs`, or on the Mod's page) for players who take damage off their own hit points. With NPCs only, **Apply all** and `--autoApply` leave player characters' hit points alone. They still roll their saves, get their markers and see their damage on the card, and an Apply button of their own changes the hit points when you want it to. It covers healing and Damage through TokenMod too. The sheet says who is an NPC on the D&D 5e (2014 and 2024), Pathfinder by Roll20, Pathfinder Community and Pathfinder Second Edition sheets; elsewhere a character that no player controls is one. `--damageTo|npcs` or `--damageTo|everyone` chooses for one AoE. It is Everyone unless you change it. Thanks to Ed W. for the idea.
- **`--once`** lets only the first of several buttons place an AoE. Give the buttons the same ID, such as CRL 2.4.0's `--once|${rollid}`: whoever clicks later is told that the button is no longer available. A try that fails doesn't use the button up.

### Changed

- `--whisperAll` takes `gm`, `caster` and `everyone` as well as true and false, and refuses any other word. It used to take one for false, so `--whisperAll|gm` showed the card to everyone.
- An AoE that another Mod makes for a player (`--playerID`) whispers its messages to that player instead of posting them to everyone.
- A `--resource` with a cost of 0 spends nothing and says nothing. It used to whisper that 0 was used.
- An error while the results are rolled goes to whoever would have had the results.

### Fixed

- Another Mod's call with a `--playerID` that is blank or not a player's no longer posts "Cannot read properties of undefined" to everyone. The GM is whispered what is wrong, and so is the message about a missing `--selectedID` or `--playerID`.
- **Damage reaches the D&D 2024 sheet when a token's bar is linked to it.** Apply, healing and Undo changed the bar but left the sheet's hit points as they were, unless **Damage through TokenMod** was on. With it on, the bar often went back to its old value. Roll20 still can't change the sheet of a character whose hit points have never been changed on it: change them there once.
- **`--dc` adds up a sum.** `--dc|13+@{selected|intelligence_mod}` sends `13+4`, which was read as 13 without a word; it is now 17. Anything else that only starts with a number, such as `13*2`, is refused with a message instead of being cut short. Thanks to Jason H. for the report.
- **A save rolled with `[[…]]` passes or fails by the roll on the card.** With `--saveFormula|[[1d20+5]]` the card showed the roll, but it counted as 0, so nearly every save failed, whatever the roll. Half damage, the markers and Evasion now follow it too. It is still rolled once for every target: use a named save or `<<…>>` to roll for each.
- The README and the Help handout list the Pathfinder named saves, such as `pf1REF`, and the sheet each is for. They also say that `[[…]]` in `--saveFormula` is rolled once, so every target gets the same result.
- The README and the Help handout explain the lost link of a chat button correctly. Roll20 drops the link when a colon comes before any `/`, `?` or `#` in the command, not whenever the command has `://`.

## [1.4.1] - 2026-12-28

### Changed

- **`--aoeType|cone, float` says what is wrong.** The message now explains that a cone starts at the caster and can't float, and names `5econe` for the D&D cone; it used to say only that the cone width could not be worked out. A 90° cone is still drawn. With an angle as well, such as `cone, float, 60`, the angle is used.

## [1.4.0] - 2026-12-28

### Added

- **`--dc` can name a value on the caster's sheet**, such as `--dc|spell_save_dc`. It works on the D&D 2014 and 2024 sheets, and reads the DC of the token that casts, whichever token is selected.
- **Cast from a sheet's damage roll with nothing selected.** The README and the Help handout have new Customizable Roll Listener recipes that pass the caster by character ID, which still works when two characters share a name, or by name. Thanks to Keith Curtis for the idea.

### Changed

- **`--selectedID` with a character ID looks on your own page first**, not only on the page with the player ribbon. If the character has several tokens there, SmartAoE uses the selected one, or asks you to select one; it used to take the first it found. A blank `--selectedID` uses the selected token.
- **`--aoeImage` takes an address without its `https://`**, so it can be used in a chat button. Roll20 drops the link of any button that has `://` in its command.
- A Mod that calls SmartAoE can pass a character ID as `--selectedID` too.

### Fixed

- **A save DC that is blank, 0 or not a number is now refused with a message.** A blank DC made every target fail, and 0, which is what a D&D 2024 sheet gives for a creature with no spells, made every target pass.
- **`!smartremove` removes the control token too** when you select the control token or give its ID. It used to stay on the map.

## [1.3.0] - 2026-12-28

### Added

- **See why a target took less damage.** Hover over a target's damage on the results card to see what was rolled and each thing that changed it, in order, such as "32 fire → 16 (resistance) → 8 (save passed)". It covers vulnerability, resistance, immunity, the save and Evasion, explains each damage type, and works with `--autoApply` too.
- **`--size`: the full width of a circle or square.** `--aoeType|square, float --size|5ft` is an area of one square, for spells with a single target such as Inflict Wounds. `--radius` is half the width, so `--radius|5ft` makes a 10 ft square; the README and the Help handout now say so. An odd number of squares is centred on a square, and an even number on a grid intersection.
- **Choose the control token's colour.** The red control token was hard to see over red areas. The new **Control token colour** setting changes it for every AoE in the game, and `--controlTokColor` changes it for one: red, blue, cyan, green, yellow, orange, purple, pink, white or black. The new colours have solid rings and a pale edge, so they stand out on dark maps too. Nothing changes until you pick a colour.
- **AoE layer: creatures inside an area are easy to click in Jumpgate.** The new **AoE layer** setting chooses where every AoE is drawn: Automatic, Map, Tokens or Foreground. `--aoeLayer` still chooses for one AoE, and now takes `foreground` too, which draws the area above the tokens (Jumpgate only).

### Changed

- **In Jumpgate games, AoEs are now drawn on the map layer** (the AoE layer setting's Automatic). On the token layer the squares lay over the creatures, tinted them and were picked up instead of them. To go back, set **AoE layer** to Tokens. Legacy games still use the token layer, and an AoE already on the map stays where it is.

## [1.2.2] - 2026-12-26

### Fixed

- **The control token really is on top of the squares in Jumpgate.** 1.1.2 brought it to the front straight after drawing, but Jumpgate puts new drawings in the page's order a moment later, above the control token, and leaves the last one out of the order, which shows it on top of everything. So the first drag of a new AoE often picked up its square instead of the control token. SmartAoE now looks at the page's order again until the control tokens of all AoEs on the page are on top. This takes about half a second after a draw.
- The first square of a new AoE, and an `--aoeImage`, go under the caster in Jumpgate as they were meant to.
- **No more made-up zeros on the results card.** An AoE with no save showed a save roll of 0. It now shows a dash. An AoE with no save, damage or marker, such as a spell template or a plain shape with nothing added, shows dashes for the save and damage too, with a line that says how to add them. You can still click the damage to type an amount.

## [1.2.1] - 2026-12-25

### Fixed

- **The outline of a cone is drawn where the cone is.** On Jumpgate the outline of a 5e cone was drawn up and to the left of the squares it covers, by up to about one and a half squares for a 60 ft cone, and every kind of cone had a stray box and a diagonal line round it. The covered squares, the creatures hit and the damage were always right.

## [1.2.0] - 2026-12-23

### Added

- **Apply all.** One button on the results card applies every result that has not been applied yet. The GM's card for hidden targets has its own.
- **Change the damage before you apply it.** Click a target's damage on the card to type another amount, or `x` to leave the target out of Apply all.
- **Undo.** Every damage message has an Undo button for each target, and Undo all, with `--autoApply` too. It puts back the hit points in each bar, the markers and a token removed at 0 HP, and keeps any damage or healing that came later.
- **Evasion and Improved Evasion.** `!smartaoe evasion` sets who has it: a character, single tokens, or any token with a marker you choose. It counts for D&D 5e Dexterity saves and Pathfinder 1e Reflex saves that halve the damage. `--saveType` tells SmartAoE what a save formula of your own rolls, and `--evasion|true` or `false` decides it for one AoE. With Condition Tracker 1.3.0+, conditions that stop Evasion are taken into account.
- **`--aoeImage`** shows one image from your Roll20 library in place of the squares of a circle or square.
- **Default parameters** (`!smartaoe set defaultParameters`, or the Mod's page): parameters added to every spell template and every button of the shapes menu, such as `--aoeLayer|map`.
- An example of extra damage from several features in one roll, in the README and the Help handout.
- How to use a damage roll made on the character sheet, with the Customizable Roll Listener Mod, in the README and the Help handout.

### Changed

- **`--removeAtZero` no longer deletes the token at once.** It moves the token to the back of the map layer and asks the GM to delete it or bring it back. `!smartaoe removed` lists the tokens still waiting.
- Hits and effects are worked out from the AoE's calculated area instead of the squares drawn on the map, so deleting a square by hand no longer changes who is hit.
- Only the GM and the player who cast the AoE can use Apply all, Undo and change the damage. A single visible target's button still works for everyone.

### Fixed

- **`--outlineOnly|true` AoEs can be triggered.** They used to hit nobody, because no squares were drawn.
- **`--radius|variable` works when it is written out.** It used to be read as "not a number"; only leaving `--radius` out worked.
- A second `--radius` or `--wallWidth` with no unit no longer keeps the unit of the first one.
- `!smartquery` (Trigger-Target) finds AoEs on pages whose grid squares are two units or larger.

## [1.1.2] - 2026-12-21

### Fixed

- **"Cannot read properties of undefined (reading 'x')" when an AoE reaches far off a small page.** An AoE that reached more than about one page width or height past the page's edge, such as a 60 ft cone on a 10 x 10 page, stopped the sandbox and every Mod in the game. All cones, circles, squares and walls were affected. Such an AoE is now drawn, with any squares beyond that distance left out; the squares covered on the page are the same as before.
- **Squares off the grid on a page whose size is not a whole number of squares.** On a page 18.5 squares wide, for example, the covered squares were drawn half a square to the side of the map's grid, and creatures were checked against those. They now line up with the grid on every page.
- **The control token no longer gets stuck under the squares.** Roll20 puts new drawings on top, so each time an AoE was drawn again its squares covered the control token (the reticle), which could make it hard to pick up. The control tokens of all AoEs on the page, both ends of a wall included, are now brought back to the top after every draw, and a new one starts on top instead of at the back.

### Changed

- **Every chat message is the same card.** Notices, errors, damage lines and results now share the menu's card: the same width, position, text and header with the SmartAoE icon. Errors have a red line under the header and light red text instead of a pink box. The style parameters of the results card (`--titleCardBackground` and so on) still work, and a plain colour now works as `--titleCardBackground`.
- **Results whispered to the GM** (hidden targets, `--whisperResults`) have the AoE's title and column headings, instead of rows with no heading.
- `--chatAvatarsEnabled` is no longer needed, because the results card lines up whether chat avatars are on or off. Macros that send it still work.

## [1.1.1] - 2026-12-21

### Fixed

- **"Cannot read properties of undefined (reading 'get')" when a token is moved.** If an AoE's control token (or caster) was deleted while the API sandbox was stopped, SmartAoE never heard about it and kept the AoE, and the next move of the other token stopped the sandbox. Such an AoE is now removed, with its drawing, its turn and any control token left over, the next time it is moved, triggered, queried or rotated.
- **"Possible infinite loop detected" on a page with no grid.** On a page whose grid size is 0, SmartAoE stepped across the page 0 pixels at a time, so moving a control token never finished and Roll20 shut the sandbox down. Such a page is now treated as having 70 pixel squares, and the control token is made at its normal size instead of 0 pixels wide.
- **Snapping a control token to a grid intersection** works out the nearest one directly instead of listing every intersection on the page, which could take very long on a large page with a small grid. A control token dropped well off the page snaps to the page's edge instead of causing an error.
- **"Cannot set properties of null (setting 'pageid')" when making an AoE.** This happened when the control token's character had no default token, for example an `AoEControlToken` made by hand. SmartAoE now whispers the GM what is wrong and how to fix it, in all 24 languages, and tells a player that the GM knows.

## [1.1.0] - 2026-12-13

SmartAoE gets spell templates for common area spells, the house look shared by MidNiteShadow7's Mods, settings, a menu and 24 languages.

### Added

- **Spell templates.** Ready-made shapes for common area spells and attacks from the 2014 and 2024 _Player's Handbooks_ and _Tasha's Cauldron of Everything_ (names, shapes and sizes only; you add the save, damage and markers). `!smartaoe spells` whispers a menu (`2014`, `2024`, `tce` or `all` for another list), `!smartaoe spell <name> [--param|value …]` draws one for the selected token with your own parameters after it, and `!smartaoe spells macro` makes an **AoESpells** macro that opens the menu. Areas that last, such as _Spirit Guardians_ or _Cloudkill_, keep their control token for Trigger-Target; the others are removed once triggered.
- **Settings** (`!smartaoe set`, or the Mod's page in the API Scripts screen): **Language**, **Spell rules** (which _Player's Handbook_ the templates follow: its list, the sizes that changed, such as _Sleep_, and the grid rule) and **Show the ready message at load**.
- **`!smartaoe menu`**: spell templates, the plain shapes menu (`!smartaoe shapes`, the same shapes as the AoEGenerator macro, as a card of equal buttons in your language), Help and Settings, and for the GM a button to make the AoESpells macro and one to clear the AoE links (it asks you to type YES).
- **A welcome card** the first time SmartAoE starts, and an optional **ready card** at every start with Menu, Help, Settings and Hide at load buttons. It is off by default.
- **Languages.** Menus, messages, chat cards and the Help handout can be shown in 24 languages. Click a language's code in the Help handout's Languages table to switch; the handout's name follows the language. Every translation was read through and corrected: official game terms where a translation of the rules exists, one word for each thing, natural handout paragraphs, and labels short enough that no button breaks inside a word. Each language uses the same words for token, handout and GM as MidNiteShadow7's other Mods. Spell names, typed words and `--parameters` stay in English.

### Changed

- **Messages and chat cards use the house style**: dark slate with light text, so they read the same in Roll20's light and dark themes, SmartAoE's orange accent and the SmartAoE icon in the card header. Problems show in a red box. The results card's `--titleCardBackground`, `--tableBGColor` and other style parameters still work.
- **Buttons line up.** In every card and the Help handout, buttons in a grid or a column are the same width and height, whatever their label or language: long labels wrap inside the button, the settings buttons share one column, and the results card's P/F buttons fill their column. The results card's Roll, P/F and Damage columns are a little wider, taken from the name column, so their headings fit in every language.
- **The Help handout** is rebuilt in the same style and in the chosen language, with the spell templates, settings and languages.
- `--instant|false` now turns `--instant` off, so it can undo a template's `--instant|true`.
- Applying damage reads each bar with `forEach` instead of a `map` whose result was thrown away.
- A line with a fixed length no longer passes an extra, unused argument when placing its end point.
- **The script is now built from modules** in `src/` with Rollup (`npm run build`), like the other MidNiteShadow7 Mods, with `npm test` for the Node tests. The Mod still installs as one `SmartAoE.js`. Its public API (`SmartAoE.ObserveTokenChange`, `SmartAoE.ZeroHPMarkers`) is unchanged.
- Working variables that every function shared are now declared where they are used, so two AoEs redrawn at the same time can no longer mix up each other's squares.

### Fixed

- **Another AoE's control token is no longer a target.** An AoE whose caster is its own control token (`--controlTokName|self`, such as Spirit Guardians) used to list and damage a nearby AoE's reticle as if it were a creature.
- **A drawing in the selection** (such as an earlier AoE's template) is no longer taken for the caster. SmartAoE uses the first token selected; with none it whispers to select the caster, where it used to tell everyone in chat that it could not find the caster from `--selectedID`.
- **A plain `--aoeType|cone`** no longer whispers "Unable to determine cone width" every time. A cone with no width is a 90° cone, as documented; the warning is kept for a width that cannot be read, such as `cone, abc`.
- **`!smartpinggm` and `!smartpingall` typed with a token selected** ping that token instead of saying "TokenID undefined does not exist". With nothing selected and no id they say what to do.
- **`--offset` with a negative y value on a large token.** On a token bigger than one square, the y offset was moved by half the token's height in the direction of the x offset, not its own. An AoE offset straight up from a large token (`--offset|0,-2`) started half a token too low.
- **`--controlTokName|self` with a cone, line or wall** is now refused with the "Config Error" message, as documented. The check never looked at the shape, so any floating AoE with a radius was let through and drawn around the caster.
- **Triggering a caster with two or more AoEs** counts each AoE's cover on its own. The second AoE used to add its squares to the first one's total, so a token only partly in each could pass `--minTokArea` for the second AoE when it should not.
- **Nothing is left behind when Roll20 will not make the AoE drawing.** The control token stayed on the map and the AoE's turn stayed in the turn tracker, although the message said the AoE was not made.
- **An AoE that cannot be made costs nothing.** If Roll20 will not make the drawing, or the control token cannot be placed, the `--resource` (such as a spell slot) is no longer spent, the `--casterCondition` is not added and the `--spawnSound` does not play.
- **Two AoEs cast at the same moment cannot both use a resource's last use.** The second is told there is not enough, and its AoE is not made.
- **`!smartaoe set language` refuses built-in JavaScript names.** A word such as `constructor` used to be saved as the language, and menus and messages could then fail.
- **Hebrew reads from right to left** in every chat card, message and results card, as it already did in the Help handout. Commands, `--parameters`, names and damage such as `12 / 6` keep their own order inside it.

## [1.0.3] - 2026-11-02

A crash fix from user feedback. There are no breaking changes.

### Changed

- The README and help handout explain that SelectManager's `!forselected` drops inline rolls, so rolls in a `!forselected` command should be written as `<<…>>`.

### Fixed

- **Inline rolls lost by another Mod no longer crash SmartAoE.** SelectManager's `!forselected` sends the command on with `sendChat` but without the original message's inline rolls, so a roll such as `--damageFormula1|[[(5+?{Cast at what level?})d6]]` reached SmartAoE as `$[[0]]` with no result, and SmartAoE stopped with "Cannot read properties of undefined (reading 'total')". SmartAoE now whispers which roll has no result and suggests `<<…>>`, which SmartAoE rolls itself.
- **An argument with no `|value`**, such as a bare `--instant`, no longer stops with "Cannot read properties of undefined (reading 'match')". It is read as an empty value.

## [1.0.2] - 2026-10-31

AoEs can stop at walls, from user feedback. There are no breaking changes.

### Added

- **`--blockedBy|walls`** stops an AoE at dynamic lighting walls (Jumpgate `pathv2` and Legacy `path` drawings on the walls layer) and at closed doors and windows, so a fireball no longer reaches tokens in the next room just because they are inside its radius. A square is left out when no straight line from the point of origin reaches it past a wall, as the D&D 5e rules say; its centre and four points near its corners are tried, so a square seen through a doorway still counts. Open doors and windows let the AoE through. An origin on the caster's edge is measured from just inside the caster, so a caster standing against a wall is not blocked by it.
- **`--blockedBy|walls, spread`** also lets the AoE flow round corners from square to square, as the 2014 _Fireball_ does, as far as its reach. Without `--blockedBy`, walls are ignored as before.

## [1.0.1] - 2026-10-28

Further D&D 2024 (Beacon) sheet fixes from the [forum report](https://app.roll20.net/forum/post/12842711/script-update-smartaoe/?pageforid=12843906#post-12843906). There are no breaking changes.

### Added

- **Grid rules by game system**, in the README and the help handout — the `--minGridArea`, `--minTokArea`, shape and origin settings that match D&D 5e 2014 and 2024, Pathfinder 1e and 2e, Starfinder and other systems, with notes on how creature size affects hits (a Tiny creature in a counted square is hit).

### Changed

- The help handout's **2024 (Beacon) sheets** tip no longer says the `5eSTR`…`5eCHA` shortcuts need a custom `--saveFormula` on the 2024 sheet (they have worked there since 1.0.0); it now gives the Sandbox v1.5 and spell-slot notes.
- **2024-sheet spell slots count up without a limit.** On a 2024 sheet, `--resource|lvl3_slots_expended` (any level) now counts the slots used up to `lvl3_slots_total` when no limit is given. In 1.0.0 it counted down, so with no slots used it always said there weren't enough, and casting with one slot used took it back to 0. 2014 sheets, where `lvlN_slots_expended` holds the slots left, still count down.

### Fixed

- **Empty leftover attributes no longer hide 2024 sheet values.** A 2024 character can carry legacy attribute objects with the same names as its sheet values, for example after moving a 2014 character to the 2024 sheet or when another mod creates them. An empty `npc_immunities` (or `npc_resistances`, `npc_vulnerabilities`, `--ignore` or `--resource` attribute) was used as the value, so a Fire Giant took full fire damage even though a chat roll showed "Fire". An empty legacy attribute is now skipped and the sheet's value used.
- **`!smarttrigger` before the control token has moved** no longer stops with "Cannot read properties of undefined (reading 'x')". The AoE has no squares yet, so SmartAoE whispers to move the control token first.
- **Resistances to nonmagical attacks no longer apply to AoEs.** The damage-type check was a plain text search, so a 2014 stat block's "bludgeoning, piercing, and slashing from nonmagical attacks" (a Gargoyle, many devils and lycanthropes) halved or cancelled a bludgeoning AoE. AoEs count as magical, as they already did for Magic Resistance, so these damage types are now ignored. Other damage types on the same line still apply.
- **Magic Resistance is detected on 2024 sheets.** A creature with a Magic Resistance feature, such as a Yuan-ti, now rolls its save twice and keeps the higher, shown as **A** on the card, as on the 2014 sheet. The 2024 sheet keeps its features in one `store` object, which SmartAoE read as "[object Object]". Only feature names are checked, so text elsewhere on the sheet, such as an item's description, doesn't count.

## [1.0.0] - 2026-10-25

First 1.0 release: SmartAoE has been stable on the One-Click library since 0.25, so this version marks it as released. There are no breaking changes; existing macros and AoEs work as before.

The author's GitHub repository also has an unreleased **0.31 "Jumpgate compatibility beta"** (May 2025) that draws AoEs as `pathv2` objects on the Foreground layer. It never reached the One-Click library and is **not** included here: users reported it did not resolve their errors, and it contains unfinished code (debug logging, a Trigger-Target precision regression). The README's Jumpgate section describes the current workarounds.

### Added

- **Help handout** — a GM-only **SmartAoE — Help & Reference** handout is created in the Journal and rebuilt every time the script loads: overview, quick start, commands, all `!smartaoe` parameters (grouped), example macros, the integration API and tips. `!smarthelp` rebuilds it and whispers a link. Its colours read in both Roll20 light and dark mode.
- **`--resource` limit (count-up resources).** An optional fourth value, `--resource|attrName, cost, alias, limit`, makes the resource count uses up to the limit instead of counting down to 0. The limit is a number, `max` (the resource's own max) or another attribute. The D&D 2024 sheet needs this for spell slots: `lvl3_slots_expended` counts slots used, so use `--resource|lvl3_slots_expended, 1, Level 3 slots, lvl3_slots_total`. Without a limit `--resource` works as before.
- `TESTING.md` — a manual test checklist for live games, and a `.prettierrc` / `.gitignore` matching HealthColors.
- `SmartAoE.ZeroHPMarkers()` — public function returning the marker tags used as `--zeroHPmarker` this session (kept after an AoE is deleted, including `--instant` AoEs, which are removed before their damage is applied), so other scripts can recognise SmartAoE's 0 HP markers.
- Errors caught by the chat handler are also logged with their stack trace in the API console, so a line number is available for diagnosis.
- README: Jumpgate section (layering problem and the `--aoeLayer|map` workaround), 2024-sheet note, and more known limitations collected from the Roll20 forums.

### Changed

- **Code refactored to the HealthColors standard** (no change to how AoEs are drawn or resolved):
  - header banner with authors and a `/* global */` list; `'use strict'`; code grouped under section headers (Constants & state, Observers, Utilities, Chat card output, Saves & inline rolls, Install, AoE links, Tokens & paths, Geometry, Map updates, Event handlers, Roll parsing, Damage & markers, Results output, Help handout, Chat commands, Bootstrap);
  - a JSDoc block on every function;
  - the ~1,400-line chat handler split into one handler per command (`handleCreateAoeCommand`, `handleTriggerCommand`, `handleQueryCommand`, …) driven by a `COMMAND_HANDLERS` table;
  - 35 variables that were never declared, and so leaked into the shared Mod sandbox as globals (`pageGridIncrement`, `originX`, `i`, …), are now declared inside SmartAoE; `var` replaced by `let`/`const`;
  - about 600 lines of commented-out code and four functions that were never called removed; formatted with Prettier (the same `.prettierrc` as HealthColors).
  - The comment-only and formatting steps were checked to leave the parsed code identical; the structural steps were checked with ESLint (no undefined variables), the test suites and a live game.
- **Duplicate and dead code removed** (about 1,400 fewer lines, with no change in behaviour):
  - circles, squares, walls and cones share one cell-clipping routine (`getCoveredCells`) instead of four near-identical copies of about 300 lines each; each shape now only supplies its inside test and edge crossings;
  - the 56 abilities of the `AoEControlToken` character come from one table (`CONTROL_TOKEN_ABILITIES`) instead of 56 separate `createObj` blocks;
  - roll results for damage rolls and targets are formatted by one function (`attachRollResults`) instead of two inline copies;
  - the chat commands find the caller with one `getCaller` helper instead of seven copies of the same block;
  - the chat card's alternating row colours, P/F badge and damage cell are each built in one place;
  - `get5eConePt` (a copy of `getConeEndPt`), `processInlinerolls`, `sendChatNoarchive` and `processDamageMessages` (unused) removed, and `processInlinerolls2` renamed `substituteInlineRolls`;
  - `clearCache` only ever cleared everything, so it is now `resetLinks()`, which install also uses; `makeAoELink` takes the single path id it is always given; the flat-cone angle test spells out the short-way-round angle;
  - unused parameters, variables and return values removed throughout (for example the `obj` parameter of `updateMapWithAoE` and the `hideformula` flags of the chat-card rows).
  - Checked by comparing the old and new code: 28,500 random shape calculations give the same squares, and seven end-to-end scenarios in a mocked game (every shape, saves, resistances, apply buttons, markers, origin rotation, token moves, query, remove, clear-cache) give identical chat output, objects and state.

### Fixed

- **D&D 2024 (Beacon) sheets** ([forum report](https://app.roll20.net/forum/post/12842711/script-update-smartaoe/?pageforid=12843607#post-12843607)). SmartAoE only read legacy attribute objects (`findObjs` / `getAttrByName`), which Beacon sheets don't use, so on a 2024 sheet:
  - `--resource` always said the resource was not found;
  - `a{…}` / `@{…}` references in `--saveFormula` (and the `5eSTR`…`5eCHA` shorthands) became empty, so saves were a bare d20;
  - `--resistAttr` / `--vulnerableAttr` / `--immunityAttr` were never found, so targets took full damage;
  - `--ignore` never matched.

  These now fall back to Roll20's `getSheetItem` (and `user.<name>` for custom attributes) when no legacy attribute is found, and a Beacon resource is spent with `setSheetItem`. If the sheet refuses the change, the AoE isn't created and the GM is told why. 2014-sheet games keep using the attribute objects as before. Magic Resistance detection still needs legacy attributes.

- **Commands with nothing selected (or the wrong thing selected) no longer throw.** `!smarttrigger` on a token that isn't part of an AoE, `!smartquery` and `!smartrotateorigin` with nothing selected, and `!smartremove` with an unknown id now whisper what to do instead of "Cannot read properties of undefined". A target whose character no longer exists is skipped instead of breaking the whole trigger.
- **An AoE with no `--saveFormula` and no `--noSave` no longer does nothing when triggered.** Each target sent an empty roll that Roll20 never answered, so no card was posted and no damage applied, with no error. It is now treated as no save: every target takes full damage. Found during live testing.
- **`--noSave|false` no longer breaks saves.** The `noSave` option had no `break`, so it fell through into `saveFormula` and set the save formula to the text `false`.
- **Explicit colours from other scripts are kept.** When another script called SmartAoE with `--playerID`, `if (getFillColor = true)` (an assignment, not a comparison) always replaced the `--aoeColor` / `--aoeOutlineColor` it passed with the player's colour.
- Names containing a backtick no longer break the chat-card apply buttons (the escape used a regular expression as the replacement text).
- A zero-length wall segment no longer produces `NaN` distances (a lowercase `p` was used for the point `P`).
- `applyMathRule` with an unknown operator returns the value unchanged instead of the previous call's result.
- **`--damageFormula2` now works with plain numbers and in every combination.** A plain number in formula 2 overwrote formula 1's damage, and formula 2 was only rolled when _both_ formulas were inline rolls, so a number + roll, roll + number or number + number pair silently lost formula 2. Each formula is now rolled independently, whether it is a number or a roll.
- **Formula 2 shows on the chat card without formula 1.** The card only showed damage when formula 1 had a result; it now shows every damage roll with a non-zero result.
- **Negative plain-number damage (healing)**, e.g. `--damageFormula1|-5`, is now rolled as `[[0 - 5]]`, because Roll20 can't start an inline roll with a negative number. A non-numeric plain value counts as 0 instead of producing a broken `[[NaN]]` roll.
- **Arithmetic and grouping in inline damage rolls**, e.g. `--damageFormula1|[[2*13d6]]` ([forum report](https://app.roll20.net/forum/post/11924759/help-smartaoe-refuses-to-recognise-star-as-a-multiplier-any-ideas)). libInline HTML-encodes roll expressions, and SmartAoE only decoded `[` and `]`, so the formula was re-rolled as `[[2&#42;13d6]]` and dealt `2` damage. `*`, `{…}` groups, `>`/`<` comparisons and quotes now survive.
- **Trigger-Target no longer breaks because of a stale AoE.** If any AoE on the page referred to a square that had been deleted (by hand, by copying pages, etc.), `!smartquery` / Trigger-Target stopped with "Cannot read properties of undefined (reading 'get')" for every target ([reported several times](https://app.roll20.net/forum/post/10485883/script-smartaoe-graphical-interface-for-implementing-aoes-on-gridded-maps/?pagenum=16); the workaround was `!smartclearcache`). Missing squares are now skipped, and an unknown target token or page is handled cleanly.
- **`!smarttrigger` in Jumpgate:** the AoE squares sit on top of the control token in Jumpgate ([forum](https://app.roll20.net/forum/post/12193888/script-smartaoe-anyone-using-it-in-a-jumpgate-campaign-successfully), [forum](https://app.roll20.net/forum/post/12349884/smartaoe-controltoken-spawns-behind-its-colored-squares), [forum](https://app.roll20.net/forum/post/12400598/smartaoe-and-jumpgate)), so clicking the control token often selects one of the squares instead, and the trigger then failed with "Cannot read properties of undefined (reading 'get')". A selected AoE square now triggers its own AoE. Found in live testing.
- **`!smarttrigger <controlTokenID>`** without a target id crashed the same way; it now triggers everything in that AoE. An unknown target id, or nothing usable selected, now gets a clear message instead of an error.
- **`--removeAtZero` now removes tokens.** The 0 HP check compared the array of new bar values to `0`, which is never true, so no token was ever removed (broken since 0.25). It now checks the last bar in `--bar`, the same test `--zeroHPmarker` uses; a temporary-HP bar reaching 0 does not remove the token.
- **"(@Max)" healing note now appears.** The healed message compared two arrays (`newHP===maxHP`), so the note was never shown. It now appears when every healed bar is at its max.
- **Healing that cascades to a second or third bar** now passes on only the leftover healing; before, each later bar received the full heal amount. A heal also no longer lowers a bar that is already above its max (e.g. temporary HP) down to the max.
- **Adding status markers** (`--conditionPass`, `--conditionFail`, `--zeroHPmarker`, `--casterCondition`, chat-button markers):
  - markers in a list are no longer skipped (items were removed from the list while it was being looped over);
  - an existing marker is matched by its whole tag, so `red` no longer counts as present because of `red@2` or `redbeard`;
  - a marker repeated in the list is added once;
  - no stray leading or trailing comma is left in the token's `statusmarkers`;
  - observers (`ObserveTokenChange`) are only notified when a marker was actually added.
- **Removing status markers** now removes markers that carry a number badge (`skull@3` is removed by `skull`) and ignores spaces after commas; observers are only notified when something was removed.
- Adding or removing markers on a token that no longer exists no longer throws.
- **Squares at the edge of an AoE are no longer missed when the origin is off-centre.** For circles, squares and cones from a corner or face of a large token, the area searched for covered squares was shifted by the origin offset, and the vertical offset and size were ignored. Edge squares could be left out. The search now covers the whole shape.
- **A circle smaller than one square now covers that square.** A small circle sitting inside a square never crosses its edges, so no square was marked and the AoE was empty.
- **Two AoEs from the same caster post separate cards.** When a caster's AoEs were triggered together, each card also included the earlier AoEs' damage rows and targets.
- **`!smartrotateorigin` redraws only the AoE it rotates.** It redrew every AoE linked to the token with that AoE's offset, and it no longer throws if the caster token has been deleted.
- **Control token sides:** `--controlTokSide` accepted any number because of an `||` that should have been `&&`, then failed on a side that didn't exist. An invalid side is now reported, and the AoE stops instead of crashing.
- **Deleting old squares no longer clears the AoE being created.** `deleteLinkedPaths` reused the shared `path` variable that AoE creation was still using.
- **Damage maths uses numbers.** Roll results are arrays, so a rule such as `+2` joined them as text (`[5] + 2` gave `52`), and a line with two rolls compared as `NaN`. Damage now uses the line's total and a save uses its first roll. In normal use SmartAoE passes one roll per line, so this is a safeguard.
- `!smartpinggm` / `!smartpingall` are matched properly (the old pattern was a character class, not "gm or all"), and only one command runs per chat message.
- Smaller fixes: a direction between two identical points is 0 instead of `NaN`; control points at angles outside 0–360° are calculated instead of undefined; colours have every non-hex character stripped, not just the first; the collections macro is skipped with a log line if no GM is found, instead of throwing; whispers from token spawning quote the player's name; `&` used where `&&` was meant; and more variables are now local to their functions instead of shared.
- **Startup error reporting:** if creating the default `AoEControlToken` character or `AoEGenerator` macro failed, the error handler itself threw a `ReferenceError` (`charName` was declared inside the `try` block), hiding the real error. The real error is now logged.

## [0.30] - 2024-04-12

A fix to the names of two default control token abilities.

### Fixed

- Corrected the names of the `15ft-PF-Circle-Caster` and `20ft-PF-Circle-Caster` abilities on the default `AoEControlToken` character (previously `…-PF-PF-Circle-Caster`).

## [0.29] - 2023-11-20

New options for the AoE layer, the caster and an outline-only AoE.

### Added

- `--aoeLayer` — draw the AoE on the token (`objects`), GM or map layer.
- `--casterCondition` — apply a status marker to the caster, always or only when at least one target fails its save (`marker, onFail`).
- `--affectsCaster` — allow the caster's own token to be affected by the AoE.
- `--outlineOnly` — draw the AoE outline without a fill.

## [0.28] - 2022-11-21

Sound effects, whisper options, turn order entries and control token tooltips.

### Added

- Sound effects: `--spawnSound`, `--moveSound`, `--triggerSound` and `--deleteSound` play jukebox tracks when the AoE is spawned, moved, triggered or deleted.
- Whisper options: `--whisperAll` (whisper all output) and `--whisperResults` (whisper only save and damage results).
- `--turnorder` — add a turn-order entry for the AoE (`name, value, formula, linked`), optionally linked to the control token.
- `--tooltip` — set a tooltip on the control token.

### Fixed

- Bug fixes (not itemised in the release).

## [0.25] - 2022-02-14

First release on the Roll20 One-Click library.

### Added

- Initial Roll20 One-Click release.
- `--resource` — deduct a resource (e.g. a spell slot) when the AoE is cast, blocking the AoE if there is not enough.

Earlier versions (including 0.21, which began creating the `AoEControlToken` character automatically) were distributed through the [Roll20 forum thread](https://app.roll20.net/forum/post/10485883/script-smartaoe-graphical-interface-for-implementing-aoes-on-gridded-maps/?pageforid=10485883#post-10485883).
