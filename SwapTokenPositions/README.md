# SwapTokenPositions

A Roll20 Mod that makes two tokens on the same page change places with one command, with optional effects as they go. GMs and players can both use it.

## How-To Video

[![SwapTokenPositions how-to video](https://img.youtube.com/vi/h6vKrvqYICg/hqdefault.jpg)](https://youtu.be/h6vKrvqYICg)

[Watch the SwapTokenPositions how-to video on YouTube](https://youtu.be/h6vKrvqYICg) (recorded with an earlier version, so the cards look different).

## Installation

1. Install **SwapTokenPositions** from the Roll20 One-Click library, or upload `SwapTokenPositions.js` to the game's API Scripts. If an earlier version is installed, replace it (do not run both). Your settings are kept.
2. Save. On startup the Mod creates two GM-only handouts in the Journal:
   - **SwapTokenPositions - Help**: full instructions.
   - **SwapTokenPositions - Command Deck**: buttons for every action.

   Their names follow the Mod's language; changing the language renames them in place.

3. The first time 2.2.0 or later starts, it whispers the GM a welcome card. After that it says nothing at start-up unless **Show the ready message at load** is on; the ready card's **Hide at load** button turns it off again.

## Quick Start

1. Select two tokens on the same page.
2. Type `!swap-tokens` to swap them, or `!swap-tokens --menu` for buttons.
3. To choose how every swap looks, type `!swap-tokens --settings`.

## Commands

| Command                                                | What it does                                       |
| ------------------------------------------------------ | -------------------------------------------------- |
| `!swap-tokens`                                         | Swap the two selected tokens, with the saved look. |
| `!swap-tokens --instant`                               | Swap at once, with no effects or waiting.          |
| `!swap-tokens --preset <name>`                         | Use a preset for this swap.                        |
| `!swap-tokens --token1 <name\|id> --token2 <name\|id>` | Swap two tokens without selecting them.            |
| `!swap-tokens --menu`                                  | Open the menu.                                     |
| `!swap-tokens --help`                                  | List the commands.                                 |

### Options for one swap

Add these to a swap. They replace the saved settings, and a preset's own values, for that swap only.

| Option                            | What it sets                                         |
| --------------------------------- | ---------------------------------------------------- |
| `--origin-fx <effect>`            | Effect where both tokens start.                      |
| `--origin-time <0-10>`            | Seconds to wait after the origin effect.             |
| `--travel-fx <effect>`            | Beam between the tokens, such as `beam-magic`.       |
| `--travel-time <0-10>`            | Seconds the tokens take to travel.                   |
| `--travel-mode normal\|invisible` | Show or hide the tokens while they travel.           |
| `--swap-delay <0-10>`             | Seconds to wait after travelling, before the swap.   |
| `--destination-time <0-10>`       | Seconds to wait before the destination effect.       |
| `--destination-delay <0-10>`      | Extra seconds to wait before the destination effect. |
| `--destination-fx <effect>`       | Effect where both tokens arrive.                     |

Type an effect the Mod does not know, such as `--origin-fx list`, to see the ones it accepts.

### Presets

| Preset      | Look                                                       |
| ----------- | ---------------------------------------------------------- |
| `portal`    | A burst of magic, a beam, then a holy burst.               |
| `lightning` | A quick beam and a burst.                                  |
| `shadow`    | Smoke at both ends.                                        |
| `fire`      | Explosions at both ends.                                   |
| `magic`     | Magic at both ends.                                        |
| `transport` | The tokens shimmer, vanish and appear in their new places. |
| `none`      | No effects or waiting.                                     |

Hidden tokens, in `transport` or with `--travel-mode invisible`, stay hidden for at least 1.2 seconds after they move, so that players do not see them slide. The destination effect waits for them. A longer `--destination-time` plus `--destination-delay` is used as it is.

### GM commands

| Command                                                     | What it does                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| `--settings` or `--show-settings`                           | Show the settings card.                                                  |
| `--set <setting> <value>`                                   | Change one setting.                                                      |
| `--set preset <name>`                                       | Save a preset for every swap. It never swaps tokens.                     |
| `--save <options>`                                          | Save options or a preset for every swap. Also swaps two selected tokens. |
| `--check-settings`                                          | Check the saved settings.                                                |
| `--reset-settings`                                          | Put every setting back to its default.                                   |
| `--install-macro`                                           | Create a `SwapTokens` macro for everyone.                                |
| `--token-input-access gm-only\|all-players\|selected-users` | Choose who may use `--token1` and `--token2`.                            |
| `--token-input-users <name\|id,...>`                        | Replace the list of chosen players.                                      |
| `--token-input-users-remove <name\|id,...>`                 | Take players off the list.                                               |
| `--rebuild-handouts`                                        | Write both handouts again.                                               |

### Examples

```text
!swap-tokens --preset portal --travel-time 3
!swap-tokens --origin-fx nova-magic --travel-fx beam-fire --destination-fx explode-fire
!swap-tokens --save --preset transport
!swap-tokens --token1 "Goblin A" --token2 "Goblin B"
!swap-tokens --token1 @{selected|token_id} --token2 @{target|token_id} --preset portal
!swap-tokens --token-input-users "Alice","Bob"
```

## Swapping by Name or ID

`--token1` and `--token2` must be used together. Each is tried as a token ID first, then as a token name on the page the players are on. Put names with spaces in quotes. When several tokens share a name, use the ID.

At first only the GM may do this. The GM can allow all players, or chosen players, in the settings.

## Settings

Change these from the settings card, with `--set <setting> <value>`, or (apart from `tokenInputAccess`) on the Mod's page in the API Scripts screen.

| Setting                                                                        | Default   | What it does                                                         |
| ------------------------------------------------------------------------------ | --------- | -------------------------------------------------------------------- |
| `originFx`, `travelFx`, `destinationFx`                                        | `none`    | Effects of every swap.                                               |
| `originTime`, `travelTime`, `swapDelay`, `destinationTime`, `destinationDelay` | `0`       | Seconds each step takes (0 to 10).                                   |
| `travelMode`                                                                   | `normal`  | `normal` shows the tokens while they travel, `invisible` hides them. |
| `tokenInputAccess`                                                             | `gm-only` | Who may swap by name or ID.                                          |
| `language`                                                                     | `en-US`   | Language of cards and handouts.                                      |
| `showReadyMessage`                                                             | off       | Whisper the GM a ready card at each start.                           |

The options in the API Scripts screen are applied when you change them there; a later change in chat is kept until you change the option again.

## Upgrading

Options from version 1 still work, with a reminder:

| Old                | New                  |
| ------------------ | -------------------- |
| `--mode beams`     | `--preset lightning` |
| `--mode transport` | `--preset transport` |
| `--beam-fx`        | `--travel-fx`        |
| `--burst-fx`       | `--destination-fx`   |
| `--duration`       | `--swap-delay`       |

## Languages

Menus, cards and handouts come in 24 languages. Choose one in the settings, with `!swap-tokens --set language <code>`, or by clicking its code in the Languages table of the **SwapTokenPositions - Help** handout. Hebrew reads from right to left, with commands kept left to right.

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

## For Contributors

See [DEVELOPERS.md](DEVELOPERS.md), [MOD_FILE_MAP.md](MOD_FILE_MAP.md) and [TESTING.md](TESTING.md).

## Credits

Made by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).

If you find a bug or have an idea, post in the [forum thread](https://app.roll20.net/forum/permalink/12847872/) or open an issue on GitHub, and include any messages from the API console log.

## License

This script is licensed under the MIT License.
