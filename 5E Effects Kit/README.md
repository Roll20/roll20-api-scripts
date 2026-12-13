# 5E Effects Kit

Visual and sound effects for attacks and spells on Roll20 maps. A fire bolt leaves the caster, flies at the target and explodes on contact; an arrow that misses flies past and hits the wall behind. Everyone on the page sees it, automatically, every time the kits roll an attack or cast a spell.

## Contents
- **Ranged attacks and spells** fly from the attacker to the target, then hit:
  - 🔥 fire: a fireball and an explosion · ❄️ cold: icy shards and a frost burst · ⚡ lightning: a jagged bolt and sparks
  - 🧪 acid and ☠️ poison: green globs and a splash · 💀 necrotic: a dark bolt · ✨ radiant: a burst with a pillar of light on a big hit
  - 🔮 force (Eldritch Blast, Magic Missile: one dart each) · 🧠 psychic: a pink ripple · 🏹 arrows, bolts and thrown weapons
- **Hit or miss** comes from the card's own attack roll against the target's AC (token bar 2). A natural 20 is a bigger hit.
  - **A miss** flies on past the target. If it meets a wall (Dynamic Lighting walls), it explodes there; if not, it fizzles in a puff of smoke at the end of its range. It never flies through a wall or off the map.
- **Melee hits** burst on the target, with blood splatter on a critical hit. A melee miss only plays a sound.
- **Healing** glows gold on the target.
- **Area spells:** spheres and cylinders (Fireball) fly to the aimed point and explode in a ring the size of the area; cones and lines (Burning Hands, Lightning Bolt) sweep out from the caster; emanations and "cube from you" (Thunderwave) ring the caster.
- **Save spells with one target** land on the target.
- **✨ Effects card** (the GM-only **Effects** macro, or `!fx`): ✅/⬜ effects and sounds on or off, speed (slow · normal · fast), sound volume, 🧪 test buttons (pick two tokens), the Jukebox track list, and a wall count for the players' page.

## Where the effects come from
- **Monsters (GM Kit):** every attack from a Monster card plays its effect against the target you picked.
- **Player weapons (Core Kit)** and **player spells (Spell Kit):** each attack, spell and heal card sends one extra hidden line naming the attacker (the selected token) and the target. Players see nothing new, except:
  - **Save, area and healing spells** ask for one target ("Aim at" or "Heal who"), so the kit knows where the spell lands. Attack cards keep their single target click.
- Without the Effects Kit, those extra lines do nothing.

## Sounds
A mod script can't carry audio, so the kit plays tracks from your game's **Jukebox** by name. Add any sound you like to the Jukebox and give it exactly one of these names. Missing tracks are skipped, so add as many or as few as you want.

| Kind | Flying | Hitting |
|---|---|---|
| Fire | `fx-fire-travel` | `fx-fire-hit` |
| Cold | `fx-cold-travel` | `fx-cold-hit` |
| Lightning | `fx-lightning-travel` | `fx-lightning-hit` |
| Thunder | — | `fx-thunder-hit` |
| Acid | `fx-acid-travel` | `fx-acid-hit` |
| Poison | `fx-poison-travel` | `fx-poison-hit` |
| Necrotic | `fx-necrotic-travel` | `fx-necrotic-hit` |
| Radiant | `fx-radiant-travel` | `fx-radiant-hit` |
| Force | `fx-force-travel` | `fx-force-hit` |
| Psychic | `fx-psychic-travel` | `fx-psychic-hit` |
| Arrows, bolts, thrown weapons | `fx-arrow-travel` | `fx-arrow-hit` |
| Melee hit | — | `fx-melee-hit` |
| Melee miss | — | `fx-miss-hit` |
| Healing | — | `fx-heal-hit` |

The flying sound starts at launch and stops when the hit sound plays. **📋 Track names** on the Effects card shows ✅ or ❌ for each name.

**Tip:** Roll20's Jukebox has free sounds to start with: **Manage Audio → Tracks → BattleBards**, then **Add to... → Add to game**. In the Jukebox, double-click a track's title to rename it. Good matches: *Fireball Spell* (fire hit), *Ice Blast* (cold hit), *Sonic Blast* (thunder), *Acid Blast*, *Mind Damage Psi* (psychic), *Shortbow Pull* and *Shortbow Arrow Hits Chainmail* (arrows), *Longsword Strikes Wood Shield* (melee hit), *Cure Light Wounds Spell* (healing).

**Loudness:** each track's own Jukebox slider sets how loud it is, and the kit's volume scales all of them (a track at slider 80 with the kit at volume 50 plays at half its slider level). Turn loud sounds down and quiet ones up with their sliders. The slider dips while a sound plays and comes back about 4 s later; if you move it, the kit keeps your new setting.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Add `EffectsKit.js` as a new mod script and save. The console shows `Effects Kit ready`.
2. In chat, as GM, type `!fx install`. This creates the GM-only **Effects** macro.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.
3. If you use the Core Kit or Spell Kit, run `!kits install` (or `!corekit install` and `!spellkit install`) once more, so their cards get the extra line.
4. Optional: add Jukebox tracks with the names above.

## Commands (GM only)
- `!fx` — the Effects card.
- `!fx toggle on` / `!fx toggle sound` — switch effects or sounds on and off.
- `!fx speed <slow|normal|fast>`, `!fx volume <0-100>` (scales every track's own slider).
- `!fx test <fire|arrow|lightning|cold|melee|heal|fireball|cone> [miss] <from token id> <to token id>` — the test buttons do this for you.
- `!fx tracks` — the Jukebox track list. `!fx walls` — count the walls on the players' page.
- `!fx install` — create or update the macro.

## Needs
- Roll20 Pro (mod scripts). Effects need nothing else; sounds need Jukebox tracks.
- Pairs with the **GM Kit**, **Core Kit** and **Spell Kit**. On its own it only plays the test buttons.

## Limits
- The kit keeps its particle effects as custom FX named "Effects Kit …" (you'll see them in the FX list); it makes each one the first time it's needed. Don't rename or edit them. The very first time a look is used in a game, while Roll20 is still making it, that one effect may not show.
- An effect lasts about two seconds at most. Flight time grows with distance and depends on the speed setting, up to one second.
- Area spells explode where you aim; the kit doesn't check which tokens are inside the area.
- Change a look or add your own from another script with `KitHooks.fxData` (see the comment at the top of EffectsKit.js).

## Changelog
### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.
This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd, licensed under the Creative Commons Attribution 4.0 International License (https://creativecommons.org/licenses/by/4.0/legalcode). All effect definitions are the kit's own.
