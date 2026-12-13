# PageFX

A Roll20 Mod that fills an area of the map with effects that keep going: rain, snow, embers, steam, fireflies and more. A token marks each effect's place, and its Aura 1 is the area. Effects run on **every page that has players on it**, including pages a split party has been sent to, and stop when the players leave. Everything is set from chat menus, and triggers can start or stop effects as combat rounds pass or tokens move.

**Version 2 is a full rewrite of Ada Lindberg's PageFX 1.3** for Jumpgate. Your version 1 tokens keep working, and `!pageFX on` and `!pageFX off` still do what they did. Version 2.1 aims beams at tokens and players, and adds a reticle token to mark where effects go.

[![PageFX how-to video](https://img.youtube.com/vi/_Y1FTAT8_As/hqdefault.jpg)](https://youtu.be/_Y1FTAT8_As)

[Watch the PageFX how-to video on YouTube](https://youtu.be/_Y1FTAT8_As) (7:35, version 2.0).

![PageFX demo (version 1)](PageFX.gif)

## Installation

1. Install **PageFX** from the Roll20 One-Click library, or upload `PageFX.js` to the game's Mod Scripts.
2. Save. PageFX creates two GM-only handouts in the Journal:
   - **PageFX - Help**: full instructions.
   - **PageFX - Command Deck**: buttons for the main actions.
3. On the first start PageFX whispers the GM a welcome card with Menu, Presets, Help and Settings buttons. After that it starts quietly; turn on **Show the ready message at load** to get a ready card each time.

## Quick Start

1. Put a token where the effect should be (the GM layer keeps it hidden from players) and select it.
2. Type `!pagefx presets`, or open the Command Deck and click **Presets**, then click a preset such as **Heavy rain**.
3. Resize the token's Aura 1 to set the area the effect fills. The aura is hidden from players.
4. Move players to the page. The effect starts, and stops again when they leave.
5. Type `!pagefx` to open the menu, and click **Edit** on an effect to change it.

## Effects

- An effect is a token plus settings PageFX keeps. Move the token to move the effect, and change its Aura 1 to change the area. Deleting the token deletes the effect.
- Each effect has one or more **layers**. Each layer spawns one thing, again and again, with a random wait between its shortest and longest time.
- A layer can spawn a built-in Roll20 effect (type and colour, such as `burn-fire`), a custom FX saved in the game, or a custom FX definition pasted as JSON. Missing values in a definition are filled in, so a short definition still draws.
- Beam-like effects (beam, breath, splatter, and custom FX with angle -1) are drawn between two points. Their direction is random, or a fixed number of cells across and down, or they can be aimed (see below).
- **Intensity** multiplies how often an effect spawns. The intensity setting multiplies every effect.
- **Off** stops an effect until it is turned on. **Pause** holds it until it is resumed. **Pause all** holds every effect without changing them.
- Jumpgate draws custom FX definitions in white unless they are saved as custom FX, so PageFX saves its own as custom FX named "PageFX: …". They are removed when no effect uses them. Leave them in place.

## Aiming and Anchors

- A beam-like layer can be **aimed** instead of given a direction: at a token (its centre), anywhere in a token's Aura 1, at the **nearest player token**, or at the token that set off one of the effect's triggers (enter, leave or turn). Use **Aim at a token** (it asks you to click the token) and **Aim** on the effect's card, or `!pagefx target`.
- When the target is not on the effect's page, or there is no player token or trigger token yet, the layer uses its direction instead.
- Particle effects are not steered: Roll20 takes a few seconds to send a changed custom FX to the players, so a steered missile would fly the wrong way. The [recipes](recipes/README.md) show fixed-direction missiles.
- Press **New effect** with nothing selected (or type `!pagefx create`) to put a **reticle** token on the GM layer in the middle of your page, ready to move where the effect should be. **Reticle image** on an effect's card (or `!pagefx icon`) gives effect tokens you already have the same look.

## Which Pages Run

- Effects run on the page with the player ribbon and on every page a player has been moved to on their own (split party).
- Turn on **GM Page Preview** to also run effects on the page each GM is looking at, to try them out with no players there.
- Each page gets at most **Max Spawns Per Second** (30 by default). If effects ask for more, some spawns are skipped, and the GM is told once.
- When another Mod moves the ribbon or splits the party, Roll20 tells no one, so PageFX looks every few seconds and catches up.

## Presets

A preset gives an effect a set of ready-made layers. Changing a layer afterwards makes the effect your own. Other Mods can add presets with `PageFX.registerPreset`.

| Pack            | Presets (ID)                                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Weather         | Light rain (`light-rain`), Heavy rain (`heavy-rain`), Thunderstorm (`thunderstorm`), Snow (`snow`), Blizzard (`blizzard`), Hail (`hail`), Sandstorm (`sandstorm`), Fog wisps (`fog`) |
| Fire and heat   | Embers (`embers`), Falling ash (`ash`), Bubbling magma (`magma`), Lava spurts (`lava-spurts`), Sparks (`sparks`)                                                                     |
| Water           | Cave drips (`drips`), Steam vents (`steam`), Geyser (`geyser`), Waterfall spray (`spray`), Bubbles (`bubbles`)                                                                       |
| Magic and eerie | Fireflies (`fireflies`), Arcane motes (`arcane-motes`), Necrotic mist (`necrotic-mist`), Holy glimmer (`holy-glimmer`), Swamp gas (`swamp-gas`)                                      |

## Recipes

The [recipes folder](recipes/README.md) has ready-made effects to copy, grouped by setting: a ballista bolt or a dart trap for fantasy, two starships firing at each other for science fiction, a haunted room for horror, tracer fire for modern games, and more. It also explains how to make effects that cross the map.

## Triggers

A trigger starts, stops, switches or fires an effect when something happens. Add them from the effect's card, or with `!pagefx trigger add`.

- **Each round**: Roll20 keeps no round number, so a round begins when the turn order is advanced from its last entry back to the top. A custom turn order entry named "Round" is used instead when there is one. Choose every so many rounds, or one round. The first round of a combat does not count as a change.
- **On a turn**: when a chosen token reaches the top of the turn order. Select the token on the map before clicking the button.
- **Token enters** or **leaves**: when a token moves into or out of the effect's area, or the Aura 1 of another token you select. By default only tokens a player controls count; choose any token, or give names.
- **Fire a burst** spawns the effect several times at once. **First time only** makes a trigger go off once.
- Roll20 tells Mods nothing when another Mod moves a token. Mods that move tokens can call `PageFX.checkToken(token)` afterwards.

## No-Effect Areas

- A no-effect area is a token where no effect ever spawns, such as the inside of a house in a storm. Its area is the token and its Aura 1.
- Select the token and click **No-effect area** in the menu or Command Deck. Tokens named `NullFX`, as in version 1, are no-effect areas too.

## Commands

Only GMs can use these commands. They act on the selected tokens, or on the tokens given with `--ids id1,id2`. Layer commands act on layer 1 unless `--layer n` says otherwise. Other Mods can send them too; replies go to the GM.

| Command                                                         | What it does                                                                                                                                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `!pagefx`                                                       | Open the menu: the effects on your page, and buttons for everything else.                                                                                                                                          |
| `!pagefx create [name]`                                         | Make the selected tokens effects. Their Aura 1 is the area; one is added if they have none. With nothing selected, a reticle token is put in the middle of your page.                                              |
| `!pagefx edit`                                                  | Show the card for each selected effect, with buttons to change it.                                                                                                                                                 |
| `!pagefx preset <id>`                                           | Give the selected tokens a preset, making them effects first if needed.                                                                                                                                            |
| `!pagefx presets`                                               | List the presets, by pack.                                                                                                                                                                                         |
| `!pagefx on \| off \| pause \| resume \| toggle`                | Turn the selected effects on or off, or pause and resume them. With nothing selected, `on` and `resume` start everything again and `off` and `pause` hold everything (as `!pageFX on` and `off` did in version 1). |
| `!pagefx fire [count]`                                          | Spawn the selected effects now, once or a few times, to try them out.                                                                                                                                              |
| `!pagefx fx <effect>`                                           | Set what a layer spawns: a built-in effect such as `burn-fire`, the name of a saved custom FX, or a custom FX definition in JSON.                                                                                  |
| `!pagefx interval <shortest> [longest]`                         | Set the time between spawns of a layer, in milliseconds. Each wait is picked between the two.                                                                                                                      |
| `!pagefx direction random \| <across> <down>`                   | For beam-like effects, set where each spawn ends: random, or cells across and down from where it starts.                                                                                                           |
| `!pagefx target token\|area <id> \| nearest \| trigger \| none` | Aim a beam-like layer at a token, anywhere in a token's Aura 1, the nearest player token or the token that set off a trigger; `none` goes back to the direction.                                                   |
| `!pagefx icon`                                                  | Give the selected effect tokens the PageFX reticle image.                                                                                                                                                          |
| `!pagefx area <radius> [circle\|square]`                        | Set the area: the token's Aura 1 radius in page units, and its shape.                                                                                                                                              |
| `!pagefx intensity <n> \| intensity global <n>`                 | Multiply how often the selected effects spawn (0.1 to 5). With `global`, change it for every effect.                                                                                                               |
| `!pagefx name <text>`                                           | Rename the selected effects.                                                                                                                                                                                       |
| `!pagefx layer add [effect] \| layer remove <n>`                | Add a layer, so one effect spawns several things, or remove one.                                                                                                                                                   |
| `!pagefx trigger add <event> <action> [options]`                | Add a trigger: on `round`, `turn`, `enter` or `leave`, do `start`, `stop`, `toggle`, `fire` or `burst`. Options: `every=2`, `round=3`, `count=5`, `who=players\|all\|named`, `names=A;B`, `area=selected`, `once`. |
| `!pagefx trigger remove <n> \| trigger clear`                   | Remove one trigger, or all of them, from the selected effects.                                                                                                                                                     |
| `!pagefx null create \| null remove`                            | Make the selected tokens no-effect areas, where no effect ever spawns, or stop them being one.                                                                                                                     |
| `!pagefx delete`                                                | Take the effect off the selected tokens. The tokens stay on the map.                                                                                                                                               |
| `!pagefx status`                                                | List every effect, its page, and whether it is running.                                                                                                                                                            |
| `!pagefx settings`                                              | Show the settings.                                                                                                                                                                                                 |
| `!pagefx set <setting> <value>`                                 | Change a setting: `language`, `gmPagePreview`, `intensity`, `maxSpawnsPerSecond` or `showReadyMessage`.                                                                                                            |
| `!pagefx rescan`                                                | Take over new tokens named PageFX or NullFX, and forget effects whose tokens were deleted.                                                                                                                         |
| `!pagefx journal rebuild`                                       | Rebuild the Help and Command Deck handouts.                                                                                                                                                                        |
| `!pagefx help`                                                  | Show the command list.                                                                                                                                                                                             |

## Settings

Change settings from the Settings card, or with `!pagefx set`. Language and the ready message can also be set on the Mod's settings page.

| Setting              | What it does                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `language`           | The language of PageFX's menus, messages and handouts.                                            |
| `gmPagePreview`      | Also run effects on the page each GM is looking at (off by default).                              |
| `intensity`          | Multiplies how often every effect spawns (1 by default).                                          |
| `maxSpawnsPerSecond` | The most spawns on one page each second, 1 to 60 (30 by default).                                 |
| `showReadyMessage`   | Whisper a ready card with Menu, Help and Settings buttons at each sandbox start (off by default). |

## For Other Mods

PageFX publishes a `PageFX` object. Where a function takes a token, the token's ID works too.

```js
PageFX.activateAllEffects(); // resume every effect (version 1)
PageFX.deactivateAllEffects(); // pause every effect (version 1)
PageFX.activateEffect(token); // also deactivateEffect and toggleEffect (version 1)
PageFX.start(token); // also stop, pause and resume
PageFX.setIntensity(token, 2);
PageFX.setTarget(token, 'nearest', 1); // aim layer 1: 'nearest', 'trigger', { token: id }, { area: id } or null
PageFX.fire(token, 3); // spawn now
PageFX.create(token, { name, fx, interval, direction, target, intensity }); // PageFX.remove(token) takes it off
PageFX.getEffect(token); // also listEffects(pageId) and isRunning(token)
PageFX.registerPreset(id, definition); // for this session; listPresets() lists them
PageFX.checkToken(token); // after your Mod moves a token, for enter and leave triggers
```

## Upgrading From Version 1

- Tokens named `PageFX` and `NullFX` are taken over on the first start and keep working as before.
- Until you change an effect from chat, its token's GM Notes, Bar 1 (time between spawns) and Bar 2 (beam direction) still drive it, and the interdiction marker still turns it off. Once you change it from chat, the GM Notes and bars are yours again.
- Version 1 only ever drew effects on the player ribbon page, and spawned saved custom FX twice. Both are fixed.
- The version 1 commands still work: `!pageFX on` is `!pagefx resume`, and `!pageFX off` is `!pagefx pause`.

## Troubleshooting

- **An effect does not run**: open its card. The State line says why: off, paused, no effect chosen, cannot run (with the reason), or not on a live page (no players there; turn on GM Page Preview to try it).
- **You see nothing**: very small or short-lived particles are hard to see on a busy map. Try a preset, raise the intensity, or make the area smaller.
- **Effects look thin**: the page may be at Max Spawns Per Second. Lower some intensities, or raise the limit.
- **Effects stopped after copying a page or game**: run **Rescan**.
- For anything else, check the API console log and include its messages when asking for help.

## Languages

Menus, cards and handouts come in 24 languages. Choose one from the Settings card, with `!pagefx set language <code>`, on the Mod's settings page, or by clicking its code in the Languages table of the **PageFX - Help** handout. In Hebrew, cards and handouts read from right to left, and commands stay left to right.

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

Original Mod by [Ada Lindberg](https://app.roll20.net/users/46544/ada-l) ([art packs on the Roll20 Marketplace](https://marketplace.roll20.net/browse/publisher/165/ada-lindberg)).
Version 2 rewritten and maintained by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).

If you find a bug or have an idea, post in the Roll20 Mod forum or open an issue on GitHub, and include any messages from the API console log.
