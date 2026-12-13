# Spawn Default Token

Spawn Default Token places one or more copies of a character's **default token** on the map, at selected tokens, target tokens or tokens named by another Mod. You choose how many, how they are arranged, their size, light, bars and other token settings. You can also play an effect, animate the new tokens, or run an ability afterwards.

Uses include summoning creatures and conjured objects, filling a room with monsters, dropping spell effects (a Flaming Sphere or Dancing Lights) next to the caster, and letting a trap from It's a Trap! release its guardians.

Written by **David M.** (versions 0.0 to 0.26). Maintained by **MidNiteShadow7** from 0.27. This README describes version 0.28.

## Contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Help, settings and the ready message](#help-settings-and-the-ready-message)
- [How it works](#how-it-works)
- [Options](#options)
- [Placement](#placement)
- [Spawning at targets](#spawning-at-targets)
- [Using Spawn from other Mods](#using-spawn-from-other-mods)
- [Token properties](#token-properties)
- [Examples](#examples)
- [Tips and known limitations](#tips-and-known-limitations)
- [Version history](#version-history)
- [Credits](#credits)

## Installation

1. In your game, open **Settings → Mod (API) Scripts**.
2. Pick **Spawn Default Token** from the Roll20 Mod library and click **Add script**.

Spawn needs no other Mods. Its one setting is described in [Help, settings and the ready message](#help-settings-and-the-ready-message).

To install by hand, copy `SpawnDefaultToken.js` into a new script tab and save.

## Quick start

1. Give the character a default token: set up a token on the map, open the character's sheet, and on the **Edit** tab click **Use Selected Token**.
2. Select one or more tokens on the map.
3. Type in chat:

   ```
   !Spawn --name|Goblin
   ```

A Goblin token appears on each selected token.

## Help, settings and the ready message

- `!Spawn --help` whispers a short card with the common options and links to this README and the forum thread. It needs no selected token, and players can use it too.
- `!Spawn --settings` (GM only) shows Spawn's one setting, **Show the ready message at load**, with a button to turn it on or off. `!Spawn --settings|showReadyMessage on` or `off` changes it directly. The setting is kept in the game's state.
- The first time the API sandbox starts after Spawn is installed (or upgraded from 0.27 or earlier), the GM is whispered a welcome card with **Help** and **Settings** buttons. After that Spawn stays quiet at start-up, unless the setting is on: then the GM gets a short ready card with **Help**, **Settings** and **Hide at load** buttons.
- Errors are whispered in a red box and warnings (such as two characters with the same name) in an amber one. Every card and box has its own colours, so it reads the same in Roll20's light and dark themes.

## How it works

- `--name` is the only required option. It is the name of the character whose default token is spawned. Names are matched ignoring case. If two characters have the name, Spawn uses one of them and warns the GM.
- Tokens spawn at each **origin token**: the selected tokens, the target tokens (with `--targets`) or the tokens listed in `--ids`. `--qty` tokens spawn at each one.
- Tokens spawn on the origin token's page and layer, unless `--layer` says otherwise.
- Without `--size`, tokens take the default token's own size. Without a default token size they are 1×1.
- The default token's image must be in a Roll20 library (yours or the Marketplace). Images from other websites cannot be used by Mods.
- GMs and players can use Spawn. Only the GM and other Mods can use `--ids`.

Commands can be split over several lines with `{{` and `}}`:

```
!Spawn {{
  --name|Goblin
  --qty|3
  --placement|row
}}
```

## Options

Write each option as `--option|value`. Only `--name` is required. Values shown in `< >` are placeholders; do not type the `< >`.

### Where and how many

| Option | Default | Description |
|---|---|---|
| `--name\|<character>` | (required) | The character whose default token is spawned. |
| `--ids\|<tokenID,tokenID…>` | | GM and other Mods only. Spawn at these tokens instead of the selected ones. Separate IDs with commas or spaces. See [Using Spawn from other Mods](#using-spawn-from-other-mods). |
| `--targets\|<#>, <text>` | | Spawn at # target tokens instead of the selected ones. The text is optional and shown on the button. See [Spawning at targets](#spawning-at-targets). |
| `--qty\|<#>` | 1 | How many tokens to spawn at each origin token. Inline rolls work: `[[1d6]]`, or `[[1t[TableName]]]` for a rollable table. |
| `--offset\|<x,y>` | 0,0 | Move the spawn point this many squares from the origin token, 50 at most. A positive y is further down the map. Ignored by `surround`. |
| `--placement\|<option>` | stack | How the tokens are arranged. See [Placement](#placement). |
| `--force\|<true or false>` | false | Spawn in a whole square. Origin tokens bigger than 1×1 can otherwise put tokens between squares. |
| `--layer\|<objects, map or gm>` | origin's layer | The layer to spawn on. |

### The spawned tokens

| Option | Default | Description |
|---|---|---|
| `--size\|<w,h>` or `--size\|<#>` | default token's size | Width and height in squares. One number makes a square token. |
| `--side\|<# or random>` | 1 | The side of a rollable table token, or a random side for each token. |
| `--order\|<front or back>` | front | Bring the tokens to the front (`toFront`, `front`, `top`, `above`) or send them to the back (`toBack`, `back`, `bottom`, `below`). Roll20 always draws tokens with sight above tokens without it. |
| `--rotation\|<degrees or random>` | 0 | Turn the tokens. |
| `--light\|<bright,dim>` | | Light that all players can see. **Updated Dynamic Lighting:** bright light radius, then the extra dim light beyond it (`10,5` is 10 ft bright and 5 ft dim). **Legacy Dynamic Lighting:** total radius, then where dim light starts (`10,5` is 10 ft of light, dim from 5 ft). |
| `--tokenName\|<name>` | character's name | A different token name. |
| `--tooltip\|<text>` | | The token's tooltip. |
| `--bar1\|<value/max> KeepLink` | | Set bar 1's value and (optionally) its maximum. This unlinks the bar from the sheet unless `KeepLink` is added. `--bar2` and `--bar3` work the same. |
| `--mook\|<true or false>` | false | Unlink all three bars from the sheet, so each token keeps its own hit points. |
| `--isDrawing\|<true or false>` | false | Spawn the tokens as drawings. |
| `--tokenProps\|<prop:value,…>` | | Set other token properties. See [Token properties](#token-properties). |
| `--controlledby\|<+><players>` | | Set who controls the **character** being spawned: player display names or player IDs, separated by commas. Start with `+` to add to the current list instead of replacing it. |

### Effects and animation

| Option | Default | Description |
|---|---|---|
| `--fx\|<type-colour>` | | Play an effect at each origin point. Types: bomb, bubbling, burn, burst, explode, glow, missile, nova, splatter. Colours: acid, blood, charm, death, fire, frost, holy, magic, slime, smoke, water. Example: `--fx\|nova-fire`. |
| `--expand\|<frames,delay,delete>` | | Grow the tokens from nothing to full size over a number of frames, with a delay in milliseconds between frames (try `20,50`; less than 30 ms looks instant). Add `true` as a third value to delete the tokens when the animation ends, for spell effects. |
| `--resizeSource\|<w,h,frames,delay>` | frames 20, delay 50 | Animate the selected tokens to a new size in squares. A size of 0 deletes them when the animation ends. |
| `--resizeTarget\|<w,h,frames,delay>` | frames 20, delay 50 | The same for the target tokens. |
| `--deleteSource\|<true or false>` | false | Delete the selected tokens after spawning. |
| `--deleteTarget\|<true or false>` | false | Delete the target tokens after spawning. |

### Abilities

| Option | Default | Description |
|---|---|---|
| `--ability\|<ability>` | | Run this ability after spawning, for example to roll a spell's damage. |
| `--sheet\|<character>` | the selected token's character | The character that has the ability, for example a macro mule. |

The ability is sent to chat as the player who ran Spawn. When another Mod runs Spawn, it is sent as **SpawnAPI**.

## Placement

| `--placement` | Arrangement |
|---|---|
| `stack` | All tokens on top of each other (the default). |
| `row` | A row from left to right. |
| `column` or `col` | A column from top to bottom. |
| `surround` | A clockwise spiral around the origin token, starting above it. `--offset` is ignored. |
| `grid #` | A grid with # tokens in each row, filled left to right. |
| `burst #` | Diagonal lines out from the origin token's four corners, starting # squares away. Many tokens make an X. |
| `cross #` | Lines up, right, down and left, starting # squares from the origin. Many tokens make a +. |
| `random #` or `rand #` | Random squares of a # by # grid. `--qty` cannot be more than # × #. |

## Spawning at targets

Roll20 does not pass the selected tokens to a Mod when a command also asks for a target. To spawn at target tokens, Spawn works in two steps:

1. Select a token and run the command with `--targets|#` (the number of targets):

   ```
   !Spawn --name|Flaming Sphere --targets|1, Pick where the sphere appears
   ```

2. Spawn whispers a **Select Targets** button. Click it and pick the targets. Spawn then runs with both the selected token and the targets.

The text after the number is optional and is shown with the button. Write `%comma%` for a comma in the text.

`--deleteTarget` and `--resizeTarget` act on the targets; `--deleteSource` and `--resizeSource` on the selected token.

## Using Spawn from other Mods

A message from another Mod has no selected tokens. Use `--ids` to say where to spawn:

```
!Spawn --name|Goblin --ids|-OaBcDeFgHiJkLmNoP
```

- Separate several IDs with commas or spaces. Unknown IDs are skipped. If none are found, the GM is told.
- Only the GM and other Mods may use `--ids`. A player who tries is told so, and nothing is spawned.
- Messages and errors for commands from other Mods are whispered to the GM.

**It's a Trap!** A trap's **API Command** can use the victim's token ID. This spawns two goblins in a row one square below whoever triggers the trap:

```
!Spawn --name|Goblin --ids|TARGET_ID --qty|2 --placement|row --offset|0,1
```

**In a macro** or another chat command, `@{selected|token_id}` and `@{target|token_id}` give a token's ID.

## Token properties

`--tokenProps` sets any of these token properties, as `property:value` pairs separated by commas:

```
!Spawn --name|Goblin --tokenProps|showname:true,showplayers_name:false,tint_color:#ff0000
```

- **On/off properties** take `true`, `yes` or `1` for on, and `false`, `no`, `off` or `0` for off.
- **Commas:** write `%comma%` for a comma inside a value.
- **Colons** inside a value are kept, so `gmnotes:See http://example.com` and custom status markers (`name::12345`) work.

Properties that can be set:

`name`, `statusmarkers`, `bar1_value`, `bar1_max`, `bar2_value`, `bar2_max`, `bar3_value`, `bar3_max`, `top`, `left`, `width`, `height`, `rotation`, `layer`, `aura1_radius`, `aura1_color`, `aura2_radius`, `aura2_color`, `aura1_square`, `aura2_square`, `tint_color`, `light_radius`, `light_dimradius`, `light_angle`, `light_losangle`, `light_multiplier`, `light_otherplayers`, `light_hassight`, `flipv`, `fliph`, `bar1_link`, `bar2_link`, `bar3_link`, `represents`, `isdrawing`, `gmnotes`, `showname`, `showplayers_name`, `showplayers_bar1`, `showplayers_bar2`, `showplayers_bar3`, `showplayers_aura1`, `showplayers_aura2`, `playersedit_name`, `playersedit_bar1`, `playersedit_bar2`, `playersedit_bar3`, `playersedit_aura1`, `playersedit_aura2`, `lastmove`, `tooltip`, `show_tooltip`, `adv_fow_view_distance`, `has_bright_light_vision`, `has_night_vision`, `night_vision_distance`, `emits_bright_light`, `bright_light_distance`, `emits_low_light`, `low_light_distance`, `has_limit_field_of_vision`, `limit_field_of_vision_center`, `limit_field_of_vision_total`, `has_limit_field_of_night_vision`, `limit_field_of_night_vision_center`, `limit_field_of_night_vision_total`, `has_directional_bright_light`, `directional_bright_light_center`, `directional_bright_light_total`, `has_directional_dim_light`, `directional_dim_light_center`, `directional_dim_light_total`, `bar_location`, `compact_bar`, `light_sensitivity_multiplier`, `night_vision_effect`, `lightColor`.

## Examples

**Summon three wolves around the druid**, each with its own hit points:

```
!Spawn --name|Wolf --qty|3 --placement|surround --mook|true
```

**Dancing Lights:** four globes from a rollable table token called GenericSpellAoE, 1×1, side 7, giving light, in a burst two squares out:

```
!Spawn {{
  --name|GenericSpellAoE
  --qty|4
  --placement|burst 2
  --size|1
  --side|7
  --order|toFront
  --light|10,-5
}}
```

**Flaming Sphere** next to a target, then roll its damage with an ability on the GenericSpellAoE sheet:

```
!Spawn {{
  --name|GenericSpellAoE
  --targets|1
  --offset|1,0
  --size|1
  --side|2
  --light|40,20
  --sheet|GenericSpellAoE
  --ability|FlamingSphereDam
}}
```

**A random number of goblins** in rows of four, with a puff of smoke:

```
!Spawn --name|Goblin --qty|[[1d6+2]] --placement|grid 4 --offset|0,2 --fx|burst-smoke
```

**A shape-change:** shrink the selected token away and grow the new form in its place:

```
!Spawn --name|Brown Bear --resizeSource|0,0,20,50 --expand|20,50
```

**A summoned ally the players control**, named and with set hit points:

```
!Spawn --name|Spiritual Guardian --tokenName|Guardian --bar1|30/30 --controlledby|+Alice
```

More examples are in the [forum thread](https://app.roll20.net/forum/post/9649899/script-spawn-default-token-thread-2/?pageforid=9649899#post-9649899).

## Tips and known limitations

- **Upgrading from 0.26 or earlier:** tokens now spawn at the default token's size. Add `--size|1` to commands that relied on the old 1×1 size.
- **Pages without a grid** use 70-pixel squares (one Roll20 unit) for offsets, sizes and placement.
- **Tokens off the page** are not spawned; Spawn tells you how many were left out.
- **Updated Dynamic Lighting:** Roll20 does not always draw the light or vision of a token made by a Mod. After each spawn, Spawn turns the token's light and vision switches off and on again, which makes Roll20 draw them; you may see the light flicker once.
- **No default token:** Spawn tells you if the character has no default token, or if its image is not in a Roll20 library.
- **Linked bars:** without `--mook` or a `--bar` override, spawned tokens keep their links to the sheet, so damage to one changes them all. Use `--mook|true` for monsters that each need their own hit points.
- **Errors** are whispered to whoever ran the command, or to the GM for commands from other Mods.

## Version history

See [CHANGELOG.md](CHANGELOG.md).

## Development

Spawn is a single file, `SpawnDefaultToken.js`. Its tests run it in Node against a stub of the Roll20 Mod API, so no game is needed. The tests of the build scripts run them in a temporary folder, so they change nothing in the Mod.

```
npm install            # once, for Prettier, which the coverage report and formatting use
npm test               # run the tests
npm run coverage       # run the tests and write coverage/lcov.info for SonarQube
npm run build          # set the next version and copy the script into its version folder
npm run build -- --no-bump   # copy without changing the version
npm run format         # format with Prettier (run npm install first)
```

## Credits

- **David M.** wrote Spawn Default Token (versions 0.0 to 0.26). Support his work on [Patreon](https://www.patreon.com/djmoorehead).
- **The Aaron** devised the method for passing selected and target tokens to one command.
- **MidNiteShadow7** maintains it from version 0.27.
