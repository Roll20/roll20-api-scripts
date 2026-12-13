# Combat Encounter Director

A Roll20 API Mod for rapid GM control over combat encounters.

## Overview

Combat Encounter Director gives Game Masters fast, journal-driven control over combat encounters — scaling enemy stats for party size, applying boss/minion presets, duplicating reinforcements, managing layers and visibility, saving encounter templates, and recovering all changes safely.

The mod is designed to support anything from solo adventures to large convention-style games (1–30 players).

[![Combat Encounter Director how-to video](https://img.youtube.com/vi/cTkjLgiaK7E/hqdefault.jpg)](https://youtu.be/cTkjLgiaK7E)

[Watch the Combat Encounter Director how-to video on YouTube](https://youtu.be/cTkjLgiaK7E) (recorded with 1.0.2).

## Installation

1. Upload `CombatEncounterDirector.js` to your Roll20 campaign's API Scripts.
2. Save the script. The Mod installs two handouts automatically:
   - **Combat Encounter Director - Command Deck** — the primary GM control panel.
   - **Combat Encounter Director - Status** — the encounter status report. Its name is in the GM's language (see [Languages](#languages)).
3. On first install the GM is whispered a welcome card with **Menu**, **Command Deck**, **Help** and **Settings** buttons. After that the sandbox starts quietly, unless you turn on **Show the ready message at load** (see [Configuration](#configuration)).

## Quick Start

Type `!ced` in chat for the quick-action menu, or open the **Combat Encounter Director - Command Deck** handout for the full control panel.

## Primary Command

```
!ced
```

Legacy `!director` is accepted for backward compatibility when no conflicting Director mod is detected. If a conflict is detected, the GM is warned to use `!ced`.

---

## Features

### Party Scaling

Scale enemy HP and AC for different party sizes.

**Presets:**

| Preset           | Party Size | HP   | AC  |
| ---------------- | ---------- | ---- | --- |
| Solo             | 1          | 25%  | −2  |
| Duo              | 2          | 50%  | −1  |
| Small Party      | 3          | 75%  | 0   |
| Standard Party   | 4          | 100% | 0   |
| Large Party      | 6          | 140% | +1  |
| Convention Table | 10         | 200% | +2  |
| Massive Table    | 20         | 300% | +3  |

Apply a preset to selected tokens:

```
!ced scale preset standard
!ced scale party 6
```

Set individual values:

```
!ced scale hp 150
!ced scale ac +2
!ced scale apply
```

### Boss Tools

Apply a boss-type preset to selected tokens:

```
!ced boss minion
!ced boss elite
!ced boss boss
!ced boss legendary
```

| Preset    | HP       | AC  |
| --------- | -------- | --- |
| Minion    | Set to 1 | −2  |
| Elite     | 150%     | +1  |
| Boss      | 300%     | +2  |
| Legendary | 500%     | +3  |

### Reinforcements

Duplicate selected tokens and auto-enumerate them:

```
!ced reinforce duplicate 3
!ced reinforce enumerate
```

Duplicate copies are placed 1 grid square to the right of the original.

### Layer & Visibility

```
!ced layer token
!ced layer gm
!ced layer map
!ced hide
!ced reveal
```

### Position Management

Save and restore token positions:

```
!ced position save
!ced position restore
```

### Encounter Templates

Save the full state of all tokens on the current page and restore them later:

```
!ced encounter save goblin-ambush
!ced encounter load goblin-ambush
!ced encounter delete goblin-ambush
!ced encounter list
```

### Reset & Recovery

Every modified token retains its original values. Reset at any time:

```
!ced reset selected
!ced reset page
!ced reset all
```

#### Clearing blood (with the Blood and Honor Mod)

If the **Blood and Honor** Mod (1.0 or later) is installed, a page reset, a full reset and a loaded encounter can also clear the blood it has laid on the map, so the fight starts again on a clean floor. Resetting selected tokens leaves blood alone, and a loaded encounter clears the page it was saved on.

The **Clear blood** setting chooses what happens:

- **Ask** (the default): the reset or load card gets a **Clear blood** button showing how much blood there is.
- **Always**: the blood is cleared and the card says how much was removed.
- **Never** (`off`): blood is left alone.

```
!ced config clear-blood ask
!ced config clear-blood always
!ced config clear-blood off
!ced blood clear page
!ced blood clear all
```

Without Blood and Honor none of this is shown.

### Reporting

Generate a status report in the **Combat Encounter Director - Status** handout:

```
!ced report refresh
!ced report selected
!ced report changed
!ced report clear
```

### Configuration

```
!ced config
!ced config hp-bar bar1
!ced config ac-bar bar2
!ced config ac-bar none
!ced config clear-blood ask
!ced config language fr
!ced config ready-message on
```

### Journal Management

Rebuild the Command Deck and Status handouts:

```
!ced journal rebuild
```

### Commands from Other Mods

Every command that works on selected tokens also takes `--ids` with token IDs, separated by commas or spaces. `--ids` replaces the selection:

```
!ced reveal --ids -Nabc123,-Ndef456
```

Other Mods (a trap, a TaskAutomation task, a ScriptCards card) can send the token commands: `scale`, `boss`, `reinforce`, `layer`, `hide`, `reveal`, `position`, `encounter`, `reset` and `blood`. A Mod has no selection, so it names the tokens with `--ids`. Replies are whispered to the GM. Settings, handouts and menus only answer a GM.

For example, an It's a Trap! trap whose API command is `!ced reveal --ids TARGET_ID`, with the target set to chosen goblin tokens, brings the ambush onto the map when the trap goes off.

---

## Configuration

| Setting                        | Default | Options                | Description                                                                                                                                 |
| ------------------------------ | ------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| HP Bar                         | bar1    | bar1, bar2, bar3       | Which token bar tracks HP                                                                                                                   |
| AC Bar                         | bar2    | bar1, bar2, bar3, none | Which token bar tracks AC                                                                                                                   |
| Clear blood                    | ask     | ask, always, off       | With the Blood and Honor Mod: what a page reset, a full reset or a loaded encounter does about blood                                        |
| Language                       | en-US   | see below              | Language of chat replies and handouts                                                                                                       |
| Show the ready message at load | off     | on, off                | Whisper the GM a short ready card (Menu, Command Deck, Help, Settings, Hide at load) each time the API sandbox starts. Key: `ready-message` |

Configure via Roll20 One-Click settings, the Config section of the Command Deck, or with `!ced config`. A One-Click option is applied when you change it there, so a setting you later change in chat stays as you set it after a restart.

### Languages

Combat Encounter Director speaks 24 languages: Afrikaans, Catalan, Chinese (Traditional), Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hebrew, Hungarian, Italian, Japanese, Korean, Polish, Portuguese (Portugal), Portuguese (Brazil), Russian, Spanish, Swedish, Turkish and Ukrainian.

To switch, click a code in the Languages table in the Config section of the Command Deck, use its **Language** drop-down, or type `!ced config language <code>`, such as `!ced config language fr`. Chat replies, the Command Deck and the Status handout switch straight away, and so do the preset names on the buttons, the Help card and the error cards. The Status handout takes its name in the new language too (for example **Combat Encounter Director - État** in French); the Command Deck keeps its name in every language. Both handouts are found again under any name they had before, so nothing is lost when you switch. Commands and preset words such as `!ced scale preset large` stay in English in every language. Hebrew cards and handouts read from right to left. The translations use the same word for token, Command Deck, handout and GM as MidNiteShadow7's other Mods, and the Command Deck's buttons are labelled in the GM's language although its handout keeps its English name.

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

---

## How Scaling Works

HP scaling modifies both `bar_value` (current HP) and `bar_max` (max HP) proportionally, preserving the token's damage state. For example, if a token is at 50% HP before scaling, it remains at 50% after.

AC scaling applies a flat modifier to the AC bar value.

CED changes only what it can set on the token, so it doesn't scale damage. Damage comes from dice rolls and character sheets, not the token. If you want a creature to hit harder or softer, adjust its damage rolls yourself.

---

## Preset Reference

What every scaling preset changes. The examples are worked for a monster with **40 HP** and **AC 15**. HP is rounded to the nearest whole number (never below 1), and a wounded monster keeps the same share of its HP: at 20/40 HP, Elite makes it 30/60. The same tables are at the end of the Command Deck handout, on its All and Scaling tabs.

### Party Presets

`!ced scale preset <name>` applies one by name. `!ced scale party <size>` picks the preset for that many players, as in the Players column (a size halfway between two presets takes the smaller one).

| Preset           | Players | Changes        | Example                 |
| ---------------- | ------- | -------------- | ----------------------- |
| Solo             | 1       | HP 25%, AC −2  | 40 HP → 10, AC 15 → 13  |
| Duo              | 2       | HP 50%, AC −1  | 40 HP → 20, AC 15 → 14  |
| Small Party      | 3       | HP 75%, AC 0   | 40 HP → 30, AC 15 → 15  |
| Standard Party   | 4–5     | HP 100%, AC 0  | No change               |
| Large Party      | 6–8     | HP 140%, AC +1 | 40 HP → 56, AC 15 → 16  |
| Convention Table | 9–15    | HP 200%, AC +2 | 40 HP → 80, AC 15 → 17  |
| Massive Table    | 16–30   | HP 300%, AC +3 | 40 HP → 120, AC 15 → 18 |

### Boss Presets

`!ced boss <name>` applies one to the selected tokens.

| Preset    | Changes            | Example                 |
| --------- | ------------------ | ----------------------- |
| Minion    | HP set to 1, AC −2 | 40 HP → 1, AC 15 → 13   |
| Elite     | HP 150%, AC +1     | 40 HP → 60, AC 15 → 16  |
| Boss      | HP 300%, AC +2     | 40 HP → 120, AC 15 → 17 |
| Legendary | HP 500%, AC +3     | 40 HP → 200, AC 15 → 18 |

Every preset works from the token's original values, so applying another one replaces the last instead of adding to it. `!ced reset selected` puts the original values back.

---

## Credits

Creator: [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7)

Maintainer: [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7)

---

## License

This script is licensed under the MIT License.
