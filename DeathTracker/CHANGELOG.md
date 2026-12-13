# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) from version 1.0.0 on.

Dates for 0.1.4 to 0.1.8 are the dates of the commits that added each version to the Roll20 Mod repository.

## [1.1.0] - 2026-12-13

DeathTracker gets the house look shared by MidNiteShadow7's Mods (an optional ready message, language buttons in the Help handout and the DeathTracker icon on every card), every translation reviewed by hand, Hebrew cards that read from right to left, and a `stable` command that lasts.

### Added

- **Show the ready message at load** (`showReadyMessage`, off by default, also a One-Click option). When it is on, the GM gets a short card at every sandbox start with **Menu**, **Help** (opens the Help handout), **Settings** and **Hide at load** buttons.
- A welcome card on a new install, with **Menu**, **Check page**, **Help** and **Settings** buttons and a note on how to turn the ready message on. Games upgraded from 1.0 do not get it.
- In the **DeathTracker - Help** handout, each language code in the Languages table is a button that switches DeathTracker to that language.
- The DeathTracker icon in the header of every chat card.
- A **How-To Video** and a **Languages** section in the README.

### Changed

- Cards and handouts use the shared dark-slate colours of MidNiteShadow7's Mods, keeping DeathTracker's purple accent. Buttons sit in equal-width grids (in the Command Deck too), the settings card's buttons share one width and one height and line up, long values wrap inside the button instead of being cut short, the menu's Tools buttons are in two columns so that **Decide automatically** fits, the command list uses the shared layout, and the handout headers lose their ✦ decoration.
- The Languages table starts with the code (with its flag), then the language and its native name.
- The start-up message on a new install or an upgrade from 0.1 is now the welcome card.
- Every translation reviewed and corrected by hand: each language uses its own D&D terms (such as token, handout and death saving throw), one word for each thing, and the exact button and setting names wherever the text mentions them; Help handout paragraphs were rewritten where they read word for word from English. Restore and Reset no longer share a word in German, Czech and Hungarian.
- The Command Deck handout's heading is translated; it was always in English.
- Each language now uses the same word for token, Command Deck, handout and GM as the other Mods (for example žeton in Czech, token in Finnish and Turkish, токен in Russian and Ukrainian, מנחה for GM in Hebrew).

### Fixed

- An unticked One-Click checkbox did not turn its setting off, because Roll20 sends it as an empty string.
- `!deathtracker stable` did not last for a PC that had already failed a death save: it was Dying again within seconds. Now only a save failed after becoming stable ends it, and the PC also stays stable while death saves are turned off or HealthColors handles them.
- `!deathtracker set language` with a language DeathTracker does not have switched the game to English. It is now refused, and the language stays as it was.
- In Hebrew, chat cards, warnings and errors now read from right to left, as the handouts did. Before, sentences mixing Hebrew with numbers or English came out in the wrong order. Commands shown in the text, in chat and in the Help handout, stay left to right, and the Help handout's table headings line up with their columns.
- A long word in a narrow button, such as German "Einstellungen", is drawn a little smaller so that it stays whole; before, it broke in the middle. Chinese, Japanese and Korean labels, which wrap between letters, are unchanged.
- The settings card's death save field lists broke in the middle of a field name in their narrow buttons. They are now shown with a space after each comma, so they wrap between fields; the setting itself is unchanged.
- The locale check (`scripts/check-locale.mjs`) never compared `!dt` between languages, because its pattern held a stray backspace character where a word boundary was meant.

## [1.0.0] - 2026-11-10

A full rewrite by MidNiteShadow7 of Robin Kuiper's DeathTracker 0.1.8, which had not changed since 2018. Version 0.1 settings are carried over and `!dead` still works.

### Added

- **Death saves** for player characters, as in HealthColors: a PC at 0 is **Dying**; three successes make it **Stable**, three failures **Dead**. On the D&D 2024 sheet they are read from the sheet as boxes are ticked or saves rolled; on the 2014 sheet and others, from checkbox fields set in Settings. A **DeathSaves** token action (`!deathtracker macro`) covers sheets that cannot be read. Saves are counted from the drop to 0, because sheets keep old ticks; **Clear sheet boxes** clears them at the drop and on healing, and on the D&D 2024 sheet shows the death save boxes when a PC drops to 0 from the token bar (the sheet only shows them by itself after its own Damage box).
- **Who is a PC**: player-controlled tokens or characters, or (by default) characters whose sheet is not an NPC sheet, plus **Make PC** / **Make NPC** per character.
- **Bloodied** threshold setting (50% by default, 0.1's "half dead").
- **When a token dies** (each off by default): move it to the GM layer or the Map layer, and remove it from the turn order, for NPCs or for everyone. **Restore** puts selected tokens back, into the turn order with the initiative they had.
- **Massive damage** option for PCs.
- Announcements to the GM and the PC's players when a PC goes down, becomes stable, dies or gets back up.
- A chat menu, a settings card with buttons for every setting, `status`, `check`, `stable`, `clear`, `restore`, `markers` and `--ids`.
- **DeathTracker - Help** and **DeathTracker - Command Deck** handouts, in 24 languages, with the DeathTracker icon in the Journal (also added to handouts from earlier versions).
- One-Click options for every setting.
- A public API: `check`, `getStatus`, `onStatusChange`, `isManagingDeathSaves`, `ownersChanged`, alongside 0.1's `ObserveTokenChange`.
- Commands from other Mods (player "API") are accepted.

### Changed

- The main command is `!deathtracker` (also `!dt`); `!dead`, `!dead config key|value` and `!dead reset` still work.
- Settings live in `state.DeathTracker`; 0.1's `state.DEATHTRACKER` is read once and left in place.
- The PC Unconscious marker is now the Dying marker.
- **Who handles what**, shared with HealthColors 2.5 and later: Settings chooses DeathTracker, HealthColors or Off for death saves (with the dying, stable and dead markers), health colours and hurt/heal effects (`deathSavesBy`, `coloursBy`, `effectsBy`). The choice is stored once (`state.ModOwners`), HealthColors' `!aura` menu shows and changes the same values, and a change in either Mod refreshes both. At first DeathTracker handles death saves and HealthColors the colours and effects; without HealthColors, DeathTracker handles all three.

### Fixed

- Clearing a token's hit point bar marked it dead (an empty bar was read as 0). Empty bars, and bars that do not hold a number, are now left alone.
- A token with no maximum hit points got a broken tint (`#NaNNaNNaN`). Tint now needs a maximum, and a linked bar with no maximum reads it from the linked attribute.
- Tokens controlled by more than one player, or by "all", were wrongly treated as NPCs or PCs, because the whole `controlledby` list was checked as one player.
- Only Roll20's old built-in markers could be chosen. Any marker in the game can now be used, including custom marker sets and the D&D 2024 sheet's condition markers, found by name or tag.
- Changing the hit point bar said the sandbox had to be restarted. It does not, and the message is gone.
- The "half dead" marker set to none wrote a junk `status_none` property onto tokens.
- At full hit points the tint was set to transparent, wiping a tint the GM (or another Mod) had set. The token's own tint now comes back.
- Settings typed in chat were stored without checking (`bar|7`, `true` as text). Bad values are now refused with a message.
- One Mod's failing `ObserveTokenChange` handler stopped DeathTracker and every later handler. Handlers are now called one at a time, and failures are logged.

## [0.1.8] - 2018-10-10

### Changed

- Tint config expanded.

## [0.1.7] - 2018-09-21

### Added

- TokenMod support by The Aaron.

## [0.1.6] - 2018-05-11

### Added

- Optionally FX on HP gain (heal).

## [0.1.5]

Released between 0.1.4 (2018-04-24) and 0.1.6; the repository has no copy of it, so its date is not known.

### Added

- Optionally adjust tint colour on HP loss/gain.
- Optionally FX on HP loss.
