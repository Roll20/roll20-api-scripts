# 5E Table Helper

Turn Tracker help for Roll20 games: it sorts the tracker, says whose turn it is, counts rounds, clears each creature's action dots when its turn starts, asks for concentration checks, and keeps a session log. It works with any character sheet, and pairs with the Core Kit's **End-Turn** button.

## Contents
- **⏱️ Turns** (the GM-only **Turns** macro, or `!th`): one menu for everything below.
- **Combat:**
  - **⚔️ Start:** opens the Turn Tracker, clears leftover action dots and asks everyone to roll initiative.
  - **➕ Add selected:** puts the selected tokens in the tracker at the initiative you type (for monsters). Added mid-fight, the current turn stays on top.
  - **⏭️ Next:** the first press sorts the tracker and starts Round 1; after that it moves to the next creature. Each turn is announced with who is up next; hidden (GM layer) tokens are announced to the GM only.
  - At the start of each creature's turn, its 🔵 Action, 🟤 Bonus Action, 🟣 Reaction and 🟡 Action Surge dots are cleared.
  - **End-Turn:** a player clicks the Core Kit's **End-Turn** button (or types `!th endturn`) with their token selected. It moves on only when that token is the current one and the player controls it.
  - **🏁 Stop:** clears the tracker and every action dot on the page.
- **🧠 Concentration:** when a token with the ⏱️ stopwatch marker (set by the Spell Kit) loses HP, the GM and the token's owner get a card with the CON save DC (10, or half the damage if higher). With the Core Kit installed the CON save rolls itself from the 2024 sheet, and a failure ends the spell and takes its markers off the targets; without it, the card has a **💨 Drop concentration** button. At 0 HP concentration ends by itself. Damage from the kits' Deduct buttons is checked too.
- **Rests:** ☕ Short Rest and 🛏️ Long Rest clear the action dots on the page; a Long Rest also ends concentration. Class resources are the Class Kits' job.
- **Sessions:**
  - **📜 Session start:** shows last session's recap to everyone, ends any leftover combat, tidies dots, and whispers the GM a checklist with each player token's HP and AC.
  - **🏁 Session end:** asks for a recap (for players) and GM-only notes, and saves both, newest first, in a **Session Log** handout.
  - **📖 Recap:** posts the last recap again.

## Install
1. Add `TableHelper.js` as a new mod script and save. The console shows `Table Helper ready`.
2. In chat, as GM, type `!th install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates the GM-only **Turns** macro. Put it on your macro bar.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all the kits.

## Commands
- GM: `!th` (menu), `!th install`, `!th start`, `!th add [initiative]`, `!th next`, `!th stop`, `!th rest short|long`.
- GM: `!th session-start`, `!th session-end --recap <text> --notes <text>`, `!th recap`, `!th session-number <n>` (the number the next session start will use).
- Anyone: `!th endturn` (selected token must be the current one, and yours), `!th conc-drop <token id>` (your own token, or any as GM).

## Needs
- Roll20 Pro (mod scripts). Works with any character sheet; no other scripts required.
- Pairs with the **Core Kit** (End-Turn button, action dots) and the **Spell Kit** (concentration marker). TokenMod is optional: with it, HP changes made by TokenMod also trigger concentration checks.

## Limits
- Concentration watches bar 1 as HP. Tokens whose HP is elsewhere aren't checked.
- Initiative comes from the tracker itself: players roll with their sheet or the Core Kit's ⏱️ Initiative button; monsters need ➕ Add selected or Roll20's own Add Turn.
- The Session Log handout is visible to players; GM notes go in its GM-only notes.

## Changelog
### 2.0.0 (2026-12-13)
- **New: concentration saves roll themselves** when the Core Kit is installed: the CON save comes from the 2024 sheet, and a failure ends the spell and takes its markers off the targets.
- **New:** damage from the kits' Deduct buttons triggers the check too (scripts' HP changes don't fire Roll20 events on their own).
- The 💨 Drop concentration button, 0 HP and a Long Rest also end the spell's markers.

### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.
This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd, licensed under the Creative Commons Attribution 4.0 International License (https://creativecommons.org/licenses/by/4.0/legalcode).
