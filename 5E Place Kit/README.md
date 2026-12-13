# 5E Place Kit

A place name generator for Roll20, made for the moment a player asks "what's this village called?". Two clicks give you a name **and** a journal handout for the place: what players may see, plus a rumour, a secret and a current trouble that only the GM sees. You can also put the name on the map as a label.

## Contents
- **🏘️ Places** (the GM-only **Places** macro, or `!place`): one button per size: 🛖 hamlet, 🏡 village, 🏘️ town, 🏙️ city, 🏰 capital, 👑 kingdom, 🗺️ region, 🗿 landmark.
- **5 names** for the size you pick, as buttons, plus 🔄 5 more and ✏️ your own name.
  - Small places mostly get plain compound names (Stonefield, Gravewatch, Upper Foxcote); cities and kingdoms more often get "old" names whose meaning is lost (Thoria, Vraheim).
  - **⚙️ Options:** tone (plain, melodic, harsh, grim, whimsical, or any), a **shared ending** for a region (every new place ends in -oth, say), and a **first letter**.
  - Famous real and published fantasy places are never offered, and neither are names of places you've already made.
- **📜 Handout**, made as soon as you click a name, hidden from players:
  - **Notes** (what players may see): size and rough population, looks, what it's known for, an inn and its keeper, a landmark, a market (towns and up), and who rules it. Kingdoms and regions get a capital or chief town, banner, neighbours and exports; a capital gets the kingdom it rules; a landmark gets a legend and the nearest village.
  - **GM notes:** a rumour (marked true or false), a secret, a current trouble the party could be pulled into, and how locals treat strangers.
- **Result card:** 📜 Open handout · 📍 Label on map · 👁️ Show to players (and 🙈 Hide) · 🔁 New details · 🗑️ Delete (asks first; removes the label too).
  - With the **NPC Kit:** 🧑 The innkeeper and 👑 The ruler make that person as a Quick NPC with the handout's name.
  - With the **GM Kit:** 💰 Shop loot, and a 🏘️ Places row in GM Tools.
- **📍 Map label:** the place name as text on the map layer, above the selected token, or in the middle of the players' page if nothing is selected. Bigger places get bigger text. Switch to the map layer to move or resize it.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Add `PlaceKit.js` as a new mod script and save. The console shows `Place Kit ready`.
2. In chat, as GM, type `!place install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates the GM-only **Places** macro. Put it on your macro bar.

## Commands (GM only)
- `!place` — the menu. `!place <size>` — 5 names, e.g. `!place village`. `!place more` — 5 more of the last size.
- `!place make <size> [name]` — make the handout straight away, with your name or a random one, e.g. `!place make town Kesterford's Rest`.
- `!place card <handout id>` — the result card again. `!place label <handout id>`, `!place show <handout id>`, `!place hide <handout id>`, `!place details <handout id>`.
- `!place delete <handout id> Yes` — delete the handout and its label.
- `!place options`, `!place tone <plain|melodic|harsh|grim|whimsical|any>`, `!place ending <letters|clear>`, `!place letter <letter|clear>`.
- `!place install` — create or update the macro.

## Needs
- Roll20 Pro (mod scripts). Works with any character sheet.
- Pairs with the **NPC Kit** and the **GM Kit**, but doesn't need them.

## Limits
- The kit only changes handouts and labels it made itself.
- Names come from the kit's own word lists and syllable rules, so now and then one will sound odd. Click 🔄 for 5 more.
- Add your own word lists, tones, rumours, secrets or troubles from another script with `KitHooks.placeData` (see the comment at the top of PlaceKit.js).

## Changelog
### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.
This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd, licensed under the Creative Commons Attribution 4.0 International License (https://creativecommons.org/licenses/by/4.0/legalcode). All names, word lists and tables are the kit's own.
