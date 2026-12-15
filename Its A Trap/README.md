# It's a Trap!

A Roll20 Mod that hides traps, secret doors and other surprises on the GM layer. When a token moves through a trap's trigger, the trap goes off: it stops the token, shows a message, plays sounds and effects, changes scenery, and hands each victim to a **trap theme** that rolls attacks, saves and damage for your game system. As tokens move, the theme also lets characters spot traps with passive searches.

**Version 4.1.0**. Version 4.0.0 was a rewrite of Ada Lindberg's It's a Trap! 3.13 for Jumpgate. Your 3.x traps, themes, macros and the Mods that call It's a Trap! keep working. See [Upgrading from 3.x](#upgrading-from-3x).

![It's a Trap! demo](ItsATrap.gif)

## How-To Video

[![It's a Trap! how-to video](https://img.youtube.com/vi/jM-ZzhphXTw/hqdefault.jpg)](https://youtu.be/jM-ZzhphXTw)

[Watch the It's a Trap! how-to video on YouTube](https://youtu.be/jM-ZzhphXTw) (7:10).

## Installation

1. Install **It's a Trap!** from the Roll20 One-Click library. One-Click also installs what it needs: Token Collisions, Path Math, Vector Math, Matrix Math, HTML Builder and Character Sheet Utils.
2. Choose your game's trap theme: **Trap theme** in the One-Click options, or later in the settings card (see [Trap themes](#trap-themes)). Without one, traps only show their message.
3. Save. It's a Trap! creates:
   - the **TrapMaker** macro for every GM (tick **In Bar** to show it),
   - **It's a Trap! - Help**: the full guide, GM only,
   - **It's a Trap! - Command Deck**: buttons for the main actions, GM only.

## Quick Start

1. Put a token on the map where the trap is.
2. Select it and click the **TrapMaker** macro. The token moves to the GM layer and gets the cobweb marker.
3. In TrapMaker set the message, the trigger area and what happens when it goes off.
4. Move a token over it to test it, or click **Activate**.
5. Click **Re-arm** to put everything back and try again.

Type `!itsatrap` for the menu.

## TrapMaker

TrapMaker is the trap's settings card. Each row's button asks for the new value.

- Buttons carry the trap's ID, so two GMs can edit two traps at once.
- Every change is checked before it is saved. A change that fails leaves the old settings in place and says why.
- If a trap's GM notes are damaged, TrapMaker says so and offers to put back the last settings that worked.
- Don't edit a trap's GM notes by hand: they hold its settings.

### Trap

| Setting      | What it does                                                                |
| ------------ | --------------------------------------------------------------------------- |
| Name         | The trap's name in chat and menus.                                          |
| Type         | trap, hazard or hidden enemy (used by themes and messages).                 |
| Message      | Shown when it goes off.                                                     |
| Disabled     | A disabled trap never goes off (the interdiction marker).                   |
| GM only      | The message and results go only to the GM, and visible effects are skipped. |
| Secret notes | Notes only the GM sees in TrapMaker.                                        |

### Trigger

| Setting        | What it does                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trigger area   | This token (rectangle or circle), selected lines, or none. A token crossing any selected line sets it off. **None** suits secret doors that are only spotted. |
| Stop tokens    | At the centre, at the edge of the trigger, or not at all. A trap with a delay never stops tokens.                                                             |
| Ignored tokens | Tokens that never set it off.                                                                                                                                 |
| Affects flying | Flying tokens (the fluffy-wing marker) are ignored unless this is on.                                                                                         |
| Delay          | It goes off after this many seconds. It is switched off while it waits, and the wait survives a sandbox restart.                                              |

### When it goes off

| Setting                | What it does                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Activation area        | This token, a burst of the given radius, or selected shapes. Shapes must be filled and closed. Every token inside is a victim. |
| Special FX             | A Roll20 effect, with an optional offset and direction.                                                                        |
| Sound                  | A jukebox track.                                                                                                               |
| Chained traps          | Other traps that go off with this one. A trap already in the chain is skipped, so loops stop.                                  |
| Delete after           | The trap token is deleted once it has gone off. Re-arm offers to make it again.                                                |
| Area of effect, KABOOM | Shown when those Mods are installed.                                                                                           |

Sound, FX, area of effect, KABOOM, reveals, scenery, chained traps and once-only commands run **once per activation**, however many tokens are caught.

### Detection and reveal

| Setting         | What it does                                                                       |
| --------------- | ---------------------------------------------------------------------------------- |
| Search distance | How close a character must be to spot it with a passive search. Walls block sight. |
| Spotted message | Shown when a character spots it.                                                   |
| Reveal          | Move it to a visible layer when it goes off, when it is spotted, or both.          |
| Reveal artwork  | Tokens shown in its place. The trap token stays hidden and armed.                  |

A spotted trap gets a circle and a ping, and its trigger lines and shapes are shown.

### Actions

TokenMod and API commands each have a target: each victim, once, the token that set it off, the trap token, or chosen tokens. Commands on each victim can wait for the theme's result: always, affected, hit, missed, failed the save or made the save. Separate several API commands with `;;`.

API commands can use these keywords:

| Keyword            | Replaced by                                    |
| ------------------ | ---------------------------------------------- |
| `TRAP_ID`          | The trap token's ID                            |
| `VICTIM_ID`        | The victim's token ID                          |
| `VICTIM_CHAR_ID`   | The victim's character ID                      |
| `VICTIM_CHAR_NAME` | The victim's character name                    |
| `TARGET_ID`        | The target token's ID                          |
| `TRIGGER_ID`       | The token that set it off                      |
| `ACTIVATION_ID`    | This activation's ID                           |
| `AFFECTED_IDS`     | Every affected token's ID, separated by commas |
| `PAGE_ID`          | The trap's page                                |

### Scenery

Scenery changes other tokens when the trap goes off: hide them, show them on the map or token layer, or turn them to another side (a rope bridge turns to its broken side). Select the scenery tokens, then click **Hide**, **Show** or **Side**. Mark an action "undone on re-arm" to put the token back when the trap is re-armed. Tokens with marketplace images can't change side; upload the images to your library first.

### Other Mods

| Mod                       | What It's a Trap! does with it                                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TokenMod                  | Changes the targets: markers, bars, light.                                                                                                                                      |
| TaskAutomation            | Starts a task once per activation, passing the trap, the token that set it off and the affected tokens. The task must run as a GM service.                                      |
| Condition Tracker         | Adds a condition to each affected token, with its Turn Tracker row and marker. Needs Condition Tracker 1.3.0 or later.                                                          |
| Combat Encounter Director | Reveals, hides or reinforces tokens: an API command such as `!ced reveal --ids TARGET_ID` with the target set to chosen tokens. Needs Combat Encounter Director 1.0.4 or later. |
| Locksmith                 | Links the trap to a locked door or window. A failed pick by at least the margin sets it off. Needs Locksmith 1.0.2 or later, which reports failed picks.                        |
| ScriptCards               | Call a script with an API command and pass IDs with the keywords.                                                                                                               |
| Spawn Default Token       | Spawns creatures at the targets: an API command such as `!Spawn --name\|Goblin --ids\|TARGET_ID`. Needs Spawn Default Token 0.27 or later.                                      |

### Theme

The theme's own settings, such as attack bonus, saving throw and damage. See [THEMES.md](THEMES.md).

## Trap themes

A trap theme adds your game system's rules. It rolls the trap's attacks and saving throws against each victim's character sheet, and lets characters spot traps with passive searches.

It's a Trap! has eight themes built in: **D&D 5E** (the 2014 and 2024 sheets, Community, Shaped or your own attribute names), **Pathfinder**, **Starfinder**, **D&D 3.5**, **Gamma World 7E**, **Roleplaying is Magic 4E**, **Burn Bryte** and **World of Darkness (classic)**. Choose yours with the **Trap theme** setting. The default, **Auto**, uses a theme Mod you installed yourself, so themes written for It's a Trap! 3 keep working, or without one the theme your game used in 3.x; **None** only shows the message.

Every built-in theme reports each victim's result, so actions can wait for a hit, a miss or a save (see [Actions](#actions)). Burn Bryte and World of Darkness don't roll against the victim, so their result is _affected_. Theme Mods written for It's a Trap! 3 don't report results: with them, set "Run it when" to _always_.

[THEMES.md](THEMES.md) describes each theme, its sheets and properties, the D&D 5E steps, and moving from a theme Mod.

## Re-arm and reset

- **Re-arm** hides again what the trap revealed when it went off, moves it back to the GM layer and switches it back on if the Mod switched it off. A trap you disabled stays disabled. Scenery marked "undone on re-arm" is put back.
- **Reset detection** removes the circle, hides what detection showed, and lets characters spot the trap again.
- **Re-arm and reset detection** does both.

## Commands

Only GMs can use these. A trap can be named by its token ID or its name; with no trap, the selected token is used.

| Command                               | What it does                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `!itsatrap`                           | Show the menu.                                                                              |
| `!itsatrap trapmaker`                 | Open TrapMaker on the selected token, making it a trap if it isn't one.                     |
| `!itsatrap traps`                     | List the traps on this page.                                                                |
| `!itsatrap check`                     | Check every trap on this page for missing lines, shapes and tokens.                         |
| `!itsatrap activate <trap>`           | Set off a trap now. `--now` skips its delay, `--force` sets off a disabled trap.            |
| `!itsatrap rearm <trap>`              | Re-arm a trap. `--detection` also resets detection, `--no-scenery` leaves scenery as it is. |
| `!itsatrap reset <trap>`              | Reset detection.                                                                            |
| `!itsatrap recreate <trap>`           | Make again a trap that was deleted after it went off.                                       |
| `!itsatrap pending`                   | List delayed traps still waiting.                                                           |
| `!itsatrap settings`                  | Show the settings.                                                                          |
| `!itsatrap set-setting <key> <value>` | Change a setting.                                                                           |
| `!itsatrap lang <code>`               | Change the language.                                                                        |
| `!itsatrap journal rebuild`           | Rebuild the Help and Command Deck handouts.                                                 |
| `!itsatrap help`                      | Show these commands.                                                                        |

Mods can send `!itsatrap activate`, `rearm` and `reset`.

## Settings

| Setting            | Default        | What it does                                                                                                                                      |
| ------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `language`         | `en-US`        | Language of chat cards and handouts.                                                                                                              |
| `theme`            | `auto`         | The [trap theme](#trap-themes): `auto`, `none`, `dnd5e`, `pathfinder`, `starfinder`, `dnd35`, `gammaworld7`, `rim4`, `burnbryte` or `wodclassic`. |
| `announcer`        | Admiral Ackbar | Name shown on trap messages.                                                                                                                      |
| `indicator`        | `circle`       | How a spotted trap is marked: `circle`, `ping` or `none`.                                                                                         |
| `indicatorColour`  | `#ffff00`      | Colour of the spotted-trap circle.                                                                                                                |
| `maxChainDepth`    | 10             | Most traps a chain sets off in a row (1 to 50).                                                                                                   |
| `outcomeTimeout`   | 10             | Seconds to wait for a theme's result before running actions that depend on it (1 to 120).                                                         |
| `diagnostics`      | `gm`           | `gm` whispers problems to the GM; `off` only logs them.                                                                                           |
| `restartDelayed`   | `ask`          | Delayed traps that fell due while the sandbox was down: `ask`, `activate` or `drop`.                                                              |
| `showReadyMessage` | `off`          | `on` whispers the GM a short card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts.                            |

The One-Click options set the language, trap theme, announcer, indicator, delayed traps, diagnostics and the ready message when the Mod is installed.

On its first start, and after an upgrade from 3.x, It's a Trap! whispers the GM a welcome card with Menu, TrapMaker, Help and Settings buttons. Later starts are quiet unless **Show the ready message at load** is on.

## Worked examples

[EXAMPLES.md](EXAMPLES.md) builds seven traps step by step: a collapsing rope bridge, a gas trap with a delay, a pressure plate that runs a TaskAutomation task, a trapped lock, a ScriptCards trap, an ambush that Combat Encounter Director brings onto the map, and lingering poison gas that adds a Condition Tracker condition.

## For Mod authors

These are on the `ItsATrap` object:

| Function                                               | What it does                                                                                                      |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `activate(trap, options)`                              | Sets off a trap. Options: `source`, `triggerToken`, `force`, `immediate`, `origin`. Returns `{ok, activationId}`. |
| `on(name, fn)`                                         | Listens for `activated` or `outcome`. Returns a function that stops listening.                                    |
| `rearm(trap, options)`                                 | Re-arms a trap. Options: `scenery`, `detection`.                                                                  |
| `resetDetection(trap)`                                 | Lets characters spot the trap again.                                                                              |
| `lockPickFailed({lockId, tokenId, total, dc, reason})` | Reports a failed pick and sets off the linked armed traps. Leave out `total` and `dc` when no roll was made.      |
| `getTrapsOnPage(pageId)`                               | The armed traps on a page.                                                                                        |
| `registerTheme(theme)`                                 | Registers a trap theme. It is used when the **Trap theme** setting is Auto.                                       |
| `checkDice(text)`                                      | Checks that a dice expression can be rolled.                                                                      |

The 3.x functions (`activateTrap`, `getSearchDistance`, `getTheme`, `getTrapCollisions`, `noticeTrap`, `revealTrap`, `Chat`) and globals (`TrapEffect`, `TrapTheme`, `D20TrapTheme`, `D20TrapTheme4E`, `ItsATrapCreationWizard`) are still there, so themes written for 3.x keep working.

Events:

- **activated** is sent once per activation, with the activation ID, trap, page, source, the token that set it off and the affected tokens.
- **outcome** is sent for each target when the theme reports a result: `hit`, `miss`, `saveFailed`, `savePassed`, `affected`, `unavailable` or `error`, with `steps` (every step's result), `damage` (a list of `{amount, type}`) and the rolls.

A theme reports a result by calling `effect.reportOutcome(result)` on the TrapEffect it was given; a theme that never calls it leaves the outcome `unavailable` after the outcome timeout. See [DEVELOPERS.md](DEVELOPERS.md) for the theme contract.

## Upgrading from 3.x

- Traps keep their settings: they stay in the GM notes, and the cobweb, interdiction, fluffy-wing and bleeding-eye markers mean what they did.
- Sound, FX, TokenMod and API commands and chained traps now run **once per activation**, not once per victim. API commands that use `VICTIM_ID` still run for each victim.
- The TrapMaker macro now sends `!itsatrap trapmaker`. The old macro is replaced; old chat buttons and Mods that send the 3.x commands still work.
- A trap with a delay no longer stops tokens, and its wait survives a sandbox restart.
- "ERROR: invalid TrapEffect JSON" no longer breaks the trap: it says which trap, and TrapMaker offers to restore the last good settings.
- Selected lines and shapes are checked when you pick them, on both the old and the Jumpgate drawing tools.
- The trap themes are built in, so you no longer need the separate theme Mods; they stay in One-Click, for It's a Trap! 3.x games only. Choose yours with the **Trap theme** setting and remove the theme Mod from your game; your traps and sheet choice carry over. The D&D 5E theme adds damage types, steps and the 2024 sheet, and every built-in theme reports its results. Under **Auto**, a 3.x theme Mod still installed keeps working, and once it is gone the matching built-in theme takes over. See [THEMES.md](THEMES.md#moving-from-a-theme-mod).

## Troubleshooting

- **ERROR: invalid TrapEffect JSON**: the GM notes were changed by hand or by another Mod. Open TrapMaker and click **Restore last good settings**, or set the trap up again.
- **Nothing happens when a token moves**: check the trap is on the GM layer, has the cobweb marker and isn't disabled, and that Token Collisions, Path Math and Vector Math are installed.
- **Selected lines or shapes are refused**: they must be drawings on the same page, and shapes must be filled and closed.
- `!itsatrap check` lists problems on the page.

## Languages

Chat cards and handouts are in 24 languages, and so are the trap themes' TrapMaker rows, choices and cards; choices are still saved in English, so traps work in any language. Choose one with **Language** in the settings, `!itsatrap lang <code>`, or by clicking its code in the Languages table of the **It's a Trap! - Help** handout. The handouts are rebuilt in the new language. A code It's a Trap! doesn't have is refused. Hebrew cards and handouts read from right to left.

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

## Credits

Written by Ada Lindberg. Jumpgate support by The Aaron. Version 4 by MidNiteShadow7.
