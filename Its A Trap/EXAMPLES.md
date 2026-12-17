# It's a Trap! — Worked Examples

Each example starts from a token on the map. Select it and click the **TrapMaker** macro to make it a trap, then set the rows named below. The D&D examples use the built-in **D&D 5E** trap theme (the **Trap theme** setting set to D&D 5E).

## 1. The collapsing rope bridge

A rope bridge snaps when someone heavy walks to its middle. The bridge art turns to its broken side, everyone on it falls, and Re-arm puts the bridge back.

You need: a bridge token with two sides (whole and broken, uploaded to your library, not marketplace art), and a trap token covering the middle of the bridge.

1. **Message**: `The ropes snap!`
2. **Trigger area**: _This token (rectangle)_. **Stop tokens**: _At the centre_.
3. **Activation area**: draw a filled, closed shape over the whole bridge, select it, then choose _Selected shapes_. Everyone on the bridge is a victim, not only the one who stepped on the middle.
4. **Scenery**: select the bridge token, click **Side**, enter `2`, and answer _Yes_ to "Undo when the trap is re-armed?".
5. **Theme** (5E): **Add Step** `save`, `always`, `12`, `dex`, `3d6 bludgeoning`, `none`, `no`.
6. **Sound**: a jukebox track such as `Rope Snap`.

Test it by moving a token onto the middle. Click **Re-arm** in TrapMaker (or `!itsatrap rearm Bridge`): the bridge turns back to its whole side and the trap is armed again.

## 2. The gas trap with a delay

A pressure plate starts a hiss. Six seconds later the room fills with gas; whoever is still inside makes a Constitution save.

1. **Message**: `Green gas pours from the vents!`
2. **Trigger area**: _This token (circle)_.
3. **Delay**: `6`. A trap with a delay never stops tokens, so the players can run. The wait survives a sandbox restart: when the sandbox comes back late, the **restartDelayed** setting says whether the trap goes off, is dropped, or asks you.
4. **Activation area**: _Burst_, **Burst radius** `20` (feet, in the page's units). Victims are the tokens in the burst when the gas comes out, not when the plate was pressed.
5. **Special FX**: `bubbling-acid`.
6. **Theme** (5E): **Add Step** `save`, `always`, `13`, `con`, `2d8 poison`, `half`, `no`.
7. **Reveal**: _Yes_ when it goes off, layer _Map_, so the vents show afterwards.

`!itsatrap pending` lists the trap while it waits; its card has **Go off now** and **Drop** buttons.

## 3. The pressure plate that starts a task

A pressure plate drops a portcullis behind the party and sends a patrol, using a **TaskAutomation** task called `Portcullis`.

1. **Message**: `Click. Something heavy moves above you.`
2. **Trigger area**: _This token (rectangle)_. **Stop tokens**: _Do not stop_.
3. **Task**: `Portcullis`.

The task starts once per activation, however many tokens are on the plate. It's a Trap! passes it:

| Params                                                                                     | Bindings                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `trapId`, `activationId`, `triggerTokenId`, `affectedTokenIds` (comma-separated), `pageId` | `trap`, `trigger`, `affected` (token lists) |

The task must run as a GM service, or TaskAutomation won't start it from a Mod. In the task, close the door and move the patrol tokens. If TaskAutomation isn't installed, the trap's other effects still run and the GM is told.

## 4. The trapped lock

A poison needle in a chest's lock jabs anyone who fails to pick it by 5 or more.

1. Put a door or window (the chest's lid) on the map with Roll20's door tool.
2. Make a trap token near it. **Trigger area**: _None_ (only the lock sets it off).
3. **Message**: `A needle springs from the keyhole!`
4. **Linked locks**: select the door, choose _Selected doors and windows_, and enter `5` for "Goes off when the pick fails by at least".
5. **Theme** (5E): **Add Step** `attack`, `always`, `8`, `con`, `1 piercing`, `none`, `no`, then **Add Step** `save`, `hit`, `15`, `con`, `2d10 poison`, `half`, `no`.

Locksmith 1.0.2 or later tells It's a Trap! when a pick fails, with the roll and the lock's DC, so nothing more is needed. With an earlier Locksmith, or for a lock of your own, report the failure from a script or another Mod:

```js
ItsATrap.lockPickFailed({ lockId: '<door id>', tokenId: '<picker token id>', total: 9, dc: 15 });
```

A pick that fails by 6 sets the trap off with the picker as the token that set it off. A pick that fails by 3 doesn't. A margin of `0` sets it off on any failure. An attempt with no roll (an unpickable or magic-sealed lock) leaves out `total` and `dc`, and only sets off traps with a margin of `0`. Once the trap has gone off and been revealed, later failures do nothing until you re-arm it.

## 5. A ScriptCards trap

A dart trap that hands each victim to a ScriptCards script, so your own card does the rolling and the damage.

1. **Message**: `Darts fly from the walls!`
2. **API commands**: `!scriptcard {{ --#title|Dart Trap --=Damage|1d4+2 --+Hit|[*VICTIM_ID:t-name] takes [$Damage] piercing damage. }}` with target _Each victim_ and "Run it when" _Always_.

Commands on _Each victim_ run once per victim with `VICTIM_ID` filled in. Commands on _Once_ run once per activation, and `AFFECTED_IDS` lists every victim. With a theme, set "Run it when" to _Hit_ or _Failed the save_ so the script only runs for those victims.

## 6. The ambush

Goblins wait hidden on the GM layer. When a character steps on the tripwire, they appear, using **Combat Encounter Director** 1.0.4 or later.

1. Put the goblin tokens on the GM layer.
2. **Message**: `Goblins drop from the rafters!`
3. **Trigger area**: select the tripwire line, then choose _Selected lines_.
4. **API commands**: select the goblins, then enter `!ced reveal --ids TARGET_ID` with target _Chosen tokens_.

The command runs once for each goblin and moves it to the token layer. Combat Encounter Director whispers the GM what it revealed. Use `!ced reinforce duplicate 2 --ids TARGET_ID` instead to bring in copies, or `!ced hide --ids TARGET_ID` on another trap to hide them again.

## 7. Poison gas that lingers

To mark the gas trap's victims as poisoned for three rounds, set its **Condition** to `Poisoned`, **Rounds** `3`, and "Run it when" _Failed the save_. Condition Tracker 1.3.0 or later adds the condition, its Turn Tracker row and its marker to each victim that fails, and removes it when the rounds run out.

## Tips

- `!itsatrap check` lists traps whose lines, shapes or tokens are missing.
- Turn on **GM only** while you build, so tests don't show in the players' chat.
- Chained traps run once each per activation, so a loop of chained traps stops on its own.
