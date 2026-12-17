# Blood and Honor

A Roll20 Mod that leaves blood on the map as the fight goes on: a **spatter** when a wounded token is hit, a **trail** when it moves, and a **pool** when it drops to 0 hit points. No commands are needed, and nothing has to be edited.

**Version 1.0.0 is a full rewrite of John C.'s Blood and Honor 0.8** (2015, patched by The Aaron) for Jumpgate. Blood images are now included, the hit point bar is a setting, and `!blood clear` really removes the blood.

## How-To Video

[![Blood and Honor how-to video](https://img.youtube.com/vi/2HiDnADUBUU/hqdefault.jpg)](https://youtu.be/2HiDnADUBUU)

[Watch the Blood and Honor how-to video on YouTube](https://youtu.be/2HiDnADUBUU) (6:17).

## Installation

1. Install **Blood and Honor** from the Roll20 One-Click library, or upload `BloodAndHonor.js` to the game's Mod Scripts.
2. Save. Blood and Honor creates two GM-only handouts in the Journal:
   - **Blood and Honor - Help**: full instructions.
   - **Blood and Honor - Command Deck**: buttons for every command.
3. On a first install the GM is whispered a welcome card with buttons for the menu, the status, the Help handout and the settings. Later starts are quiet, unless **Show the ready message at load** is on in Settings (`!blood config showReadyMessage on`): then a short ready card with the version and Menu, Help, Settings and **Hide at load** buttons is whispered each time the Mod starts.

## Quick Start

1. Install the Mod. Default blood images are included, so there is nothing to edit.
2. Keep hit points in a token bar with a maximum. On **Auto**, the bar DeathTracker or HealthColors uses is followed; otherwise bar 1.
3. Damage a token to half its hit points or less and blood appears. Move it and it leaves a trail. Drop it to 0 and it leaves a pool.
4. Type `!blood` for the menu: clear blood, change who bleeds, the levels, the colours and the images.

The blood is ordinary graphics on the Map layer, so it stays where it fell until you clear it.

## What Bleeds, and When

- Only tokens on the Token layer with a hit point value and a maximum bleed. An empty bar is never read as 0.
- **Spatter:** hit points fell and the token is inside a blood level. A bigger hit makes a bigger spatter.
- **Trail:** the token moved while inside a blood level. Drops follow the path it took, waypoints included.
- **Pool:** hit points went from above 0 to 0 or below, once for each fall. With DeathTracker, the pool can wait until the token is dead.
- **Who bleeds** is a setting: everyone, players only, NPCs only, or only the tokens you choose.
- A token healed above the first level stops bleeding. A token at 0 leaves no trail.
- Blood sizes follow the token: a Large creature leaves larger blood.

## Blood Levels and Amounts

A level is a share of maximum hit points and an amount of blood. The lowest level a token has reached sets the amount.

| Hit points   | Default amount |
| ------------ | -------------- |
| 50% or below | Light          |
| 30% or below | Moderate       |
| 10% or below | Heavy          |
| 0            | Pool           |

Change, add or remove levels (one to five) from the **Levels** card or with `!blood level`. With DeathTracker installed, the first level can start at DeathTracker's Bloodied threshold.

Light, Moderate and Heavy are settings too. See the **Amounts** card or `!blood amount`.

| Amount   | Spatters on a hit | Size (% of token width) | Chance on a hit | Chance of a trail on a move |
| -------- | ----------------- | ----------------------- | --------------- | --------------------------- |
| Light    | 1                 | 50                      | 50%             | 25%                         |
| Moderate | 1 to 2            | 100                     | 75%             | 50%                         |
| Heavy    | 2 to 3            | 150                     | 100%            | 100%                        |

## Clearing Blood

- **Clear page** removes the blood on the page you are on. **Clear around selected** removes the blood near the selected tokens. **Clear all pages** removes everything.
- **Undo last** removes the blood from the last hit or move.
- Each page has a cap (150 by default). Over the cap, the oldest trail drops go first, then spatters, then pools.
- A lifetime in minutes can be set, after which blood is removed on its own.
- Blood you delete by hand is forgotten cleanly. Blood can be moved, resized and rotated like any map graphic.
- Players cannot clear blood unless you allow it in the settings; then `!blood clear` works for the page they are on.
- If a new map image covers the blood, **Bring to front** (`!blood front`) puts it back on top.
- Combat Encounter Director 1.0.3 and later can clear blood when it resets a page or loads an encounter.

## Colours and Rules for a Character

- The default blood colour is a setting: red, green, black, blue, purple, orange, yellow, white or any hex colour such as `#3a7d2c`.
- Select tokens and use **Blood colour**, **Bleeds** or **Never bleeds** to set a rule. The rule is kept for the character, so every copy of a monster follows it. A token with no character keeps its own rule.
- Version 0.8's words in a token's GM notes still work: `noblood`, and `bloodcolor_` followed by a colour name (`bloodcolor_green`).
- Switch a page off to stop blood there, for a town or a world map.
- A trail shows where a wounded creature went. If that would give away a hidden monster, set **Who bleeds** to _Players only_ or switch the page off.

## Images

- Six spatter images and three pool images are included. Trails use the spatters.
- Every mark is turned to a random angle as it is laid, so the same image looks different each time.
- Each of the nine can be replaced with your own image, restored or switched off, from the **Images** card or with `!blood image set`.
- To use your own art: drop it on the map, select it, and press **Replace** with the address left empty. Further images can be added in the same way with **Add selected**.
- Only images uploaded to a Roll20 library can be used. Roll20 does not let Mods place Marketplace art.
- Red blood uses the red images as they are. Other colours use a dark-grey set that is tinted. An image of your own is used for every colour, with the colour as its tint.

## Working with Other Mods

None of these is needed. Each is used when it is found.

| Mod                                         | What happens                                                                                                                                                                                                   |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DeathTracker 1.0 or later                   | On Auto the same hit point bar is used; the first blood level can follow its Bloodied threshold; and the pool can be laid when it marks a token dead (for a player character, after three failed death saves). |
| HealthColors                                | On Auto its hit point bar is used when DeathTracker is not installed. HealthColors colours the token, DeathTracker marks it, Blood and Honor marks the floor.                                                  |
| TokenMod, SmartAoE                          | Hit points and moves they change are seen at once.                                                                                                                                                             |
| AlterBars and others that set a bar quietly | Hit points of tokens on the pages players or the GM are on are looked at again shortly after every Mod command. This can be switched off in the settings (**Watch other Mods' hit point changes**).            |
| Combat Encounter Director 1.0.3 or later    | Reset and encounter load can clear the blood.                                                                                                                                                                  |

## Commands

All commands start with `!blood` and are for the GM (a player may run `!blood clear` when **Players may clear blood** is on). Every button in the menu runs one of these.

| Command                                                                      | What it does                                                                                                                                                                  |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `!blood`                                                                     | Open the menu.                                                                                                                                                                |
| `!blood on \| off`                                                           | Switch blood on or off for the whole game.                                                                                                                                    |
| `!blood page on \| off`                                                      | Switch blood on or off for the page you are on.                                                                                                                               |
| `!blood clear [page \| selected \| all] [--sweep]`                           | Remove blood: on your page (the default), around the selected tokens, or on every page. `--sweep` also removes blood the record has lost and blood left by version 0.8.       |
| `!blood undo`                                                                | Remove the blood from the last hit or move.                                                                                                                                   |
| `!blood front`                                                               | Bring your page's blood back in front of the map image.                                                                                                                       |
| `!blood spatter [light \| moderate \| heavy]`                                | Lay a spatter at each selected token.                                                                                                                                         |
| `!blood pool`                                                                | Lay a pool under each selected token.                                                                                                                                         |
| `!blood trail`                                                               | Lay a trail along each selected token's last move.                                                                                                                            |
| `!blood set colour <colour \| default>`                                      | Set the blood colour of the selected tokens' characters: a colour name or a hex colour.                                                                                       |
| `!blood set bleed on \| off`                                                 | Make the selected tokens' characters bleed or never bleed. With **Who bleeds** set to _Chosen tokens only_, this is how they are chosen.                                      |
| `!blood set clear`                                                           | Remove the colour and bleed rules of the selected tokens' characters.                                                                                                         |
| `!blood level <n> <percent> <light \| moderate \| heavy \| off>`             | Change a blood level: its percentage of maximum hit points and its amount.                                                                                                    |
| `!blood level add \| remove <n> \| reset`                                    | Add a level, remove one, or go back to the default levels.                                                                                                                    |
| `!blood amount <light \| moderate \| heavy> <min> <max> <size> <hit> <move>` | Set what an amount means: fewest and most spatters on a hit (1-5), size as a percentage of the token width (25-300), chance on a hit and chance of a trail on a move (0-100). |
| `!blood amount reset`                                                        | Go back to the default amounts.                                                                                                                                               |
| `!blood image set <slot> [address \| default \| off]`                        | Replace one of the nine default images (`spatter1` to `spatter6`, `pool1` to `pool3`), restore it, or switch it off. With no address, the selected graphic is used.           |
| `!blood image add <spatter \| pool> [address]`                               | Add further images from an address or from the selected graphics.                                                                                                             |
| `!blood image list \| remove <spatter \| pool> <n> \| reset`                 | Show the images, remove a further image, or go back to the nine defaults.                                                                                                     |
| `!blood config [setting value]`                                              | Show the settings, or change one.                                                                                                                                             |
| `!blood config reset`                                                        | Put every setting back to its default.                                                                                                                                        |
| `!blood status`                                                              | Show the blood on each page, the levels, the hit point bar and the other Mods found.                                                                                          |
| `!blood journal rebuild`                                                     | Rebuild the Help and Command Deck handouts.                                                                                                                                   |
| `!blood help`                                                                | Show the command list.                                                                                                                                                        |

Add `--ids id1,id2` to a command to name tokens instead of selecting them.

## Settings

Change settings from the **Settings** card, or with `!blood config` followed by the name and a value. They can also be set on the Mod page before the game starts.

| Setting            | Default | What it does                                                                                                                                                            |
| ------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `language`         | `en-US` | Language of menus, messages and handouts.                                                                                                                               |
| `enabled`          | on      | Master switch for all automatic blood.                                                                                                                                  |
| `hpBar`            | `auto`  | The bar that holds hit points: auto, 1, 2 or 3. Auto follows DeathTracker, then HealthColors, then bar 1.                                                               |
| `followBloodied`   | off     | On: the first blood level starts at DeathTracker's Bloodied threshold. Needs DeathTracker.                                                                              |
| `bleeders`         | `all`   | Who bleeds: all, players, npcs or selected (only tokens marked with `set bleed on`).                                                                                    |
| `spatter`          | on      | Spatters when a token inside a blood level is hit.                                                                                                                      |
| `trail`            | on      | Trails when a token inside a blood level moves.                                                                                                                         |
| `pool`             | on      | A pool when a token drops to 0 hit points.                                                                                                                              |
| `trailSpacing`     | 2       | Cells between drops along a move (1 to 10). Heavy bleeding halves it.                                                                                                   |
| `trailMax`         | 6       | Most drops from one move (1 to 20).                                                                                                                                     |
| `poolOn`           | `zero`  | When the pool is laid: zero (at 0 hit points) or dead (when DeathTracker marks the token dead).                                                                         |
| `pageCap`          | 150     | Most blood graphics on one page (10 to 500). The oldest are removed first.                                                                                              |
| `lifetime`         | 0       | Minutes before blood is removed on its own (0 to 1440). 0 keeps it until cleared.                                                                                       |
| `colour`           | `red`   | Default blood colour: a colour name or a hex colour.                                                                                                                    |
| `playersClear`     | off     | Whether players may clear the blood on their page.                                                                                                                      |
| `watch`            | on      | Look for hit point changes made by Mods that do not report them.                                                                                                        |
| `showReadyMessage` | off     | Whether a card is whispered to the GM each time the Mod starts, with buttons for the menu, Help, Settings and Hide at load. A first install always gets a welcome card. |

Levels, amounts and images have their own cards and commands (`!blood level`, `!blood amount`, `!blood image`).

## Coming from 0.8

- No script editing: images are included, and your own are added by selecting them on the map.
- The hit point bar is a setting (0.8 was fixed to bar 3). Set **Hit point bar** to 3 to keep your tokens as they are.
- `!clearblood` is now `!blood clear`, and it deletes the blood instead of moving it to the corner of the map.
- `!blood clear all --sweep` removes blood left by 0.8.
- Pools are laid once for each fall, not on every change at 0.
- `noblood` and `bloodcolor_…` in GM notes still work, now with the true colours and five more of them.
- Players could clear blood in 0.8 unless a setting in the script was changed. Now they cannot unless you allow it.

## Troubleshooting

- **No blood:** check that Blood is on and the page is on, that the token has a value and a maximum in the hit point bar, and that Who bleeds includes it. `!blood status` shows which bar is read.
- **Blood was laid but cannot be seen:** press **Bring to front**. The map image can be drawn over blood made before anyone opened the page.
- **Too much blood:** lower the cap, set a lifetime, or lower the chances on the Amounts card.
- **Damage from another Mod leaves no blood:** make sure **Watch other Mods' hit point changes** is on, and that the token is on a page that you or the players are on.
- **Your own image is refused:** it must be uploaded to your Roll20 library. Marketplace art cannot be used by Mods.

## Languages

Menus, messages and handouts come in 24 languages, with one word for token, Command Deck, handout and GM in each language, the same in every MidNiteShadow7 Mod. In Hebrew, chat cards and handouts read from right to left. Choose one with **Language** in Settings, `!blood config language <code>`, or by clicking its code in the Languages table of the **Blood and Honor - Help** handout.

| Code       | Language              | Own name             |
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

## Credits

- **John C.** (SplenectomY): the original Blood and Honor, 0.1 to 0.8.
- **The Aaron**: the 0.8.1 and 0.8.2 patches.
- **MidNiteShadow7**: versions 1.0.0 and 1.1.0, and the blood images.

For Mod authors, see `DEVELOPERS.md` for the public API.
