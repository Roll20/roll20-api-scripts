# RowForge

Build a row once, make it anywhere. You type a **master row** into any repeating section of a template character's sheet, exactly as you would on a normal sheet. One button then copies it to another character as a new row and asks only for what differs.

> **Status: 1.0.0, not yet released.** Tested on the Pathfinder Second Edition by Roll20 sheet (Jumpgate, Mod sandbox v1.5). The engine knows no game system. Menus and the Help handout are in English.

## Why

Some sheets are driven by text typed into their fields: roll-template text, attribute references, inline rolls and chat buttons. Setting those fields from a chat command does not work, because Roll20 expands or mangles the codes in chat before any Mod sees them:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$0_traits}
[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|20 feet}
```

RowForge reads the master straight from the sheet and writes the new row straight to the sheet. The text never passes through chat, so every character arrives as typed and nothing needs escaping.

## Quick start

1. **Choose a template character.** This is a character that exists only to hold masters. Select its token, type `!rowforge` and press **Use the selected token as the template character**.
2. **Build a master.** Open the template character's sheet and add a row where new rows should go, for example an attack. Name it so it starts with `Master`, such as `Master Melee`, and fill in every field the way new rows should start.
3. **Make a row.** Select the token of the character that needs the row and type `!rowforge`. Press **Create** beside the master. Roll20 asks for the new row's name and for anything else the master asks.
4. The row is on the character's sheet. Made one by mistake? Press **Undo: delete this row**.

## Placeholders

A placeholder is a marker typed into any field of a master. When a row is made, RowForge swaps it for the real thing.

| You type                 | The new row gets                                                          |
| ------------------------ | ------------------------------------------------------------------------- |
| `%%row%%`                | Its own row ID. Use it where a row has to refer to itself.                |
| `%%name%%`               | Its own name.                                                             |
| `%%character%%`          | The name of the character it is made on.                                  |
| `%%characterid%%`        | The ID of the character it is made on.                                    |
| `%%ask:Label%%`          | What you type when asked "Label". Asked once, however many fields use it. |
| `%%ask:Label\|20%%`      | The same, with 20 already filled in.                                      |
| `%%ask:Label\|a\|b\|c%%` | What you choose from the list a, b, c.                                    |
| `%%pick:bombs%%`         | The ID of a row you choose by name from that character's `bombs` section. |
| `%%pick:bombs\|traits%%` | What the `traits` field of that chosen row holds.                         |
| `%%pick:bombs\|name%%`   | The name of that chosen row.                                              |
| `%%attr:level%%`         | What the character's `level` attribute holds when the row is made.        |
| `%%calc:level+2%%`       | The answer to a sum. See **Calculations** below.                          |
| `%%field:name%%`         | What another field of the new row will hold, such as its traits.          |

- A row ID does the same job as `$0`, `$1` and so on, and does not break when rows are moved or deleted.
- The answers you give are sent through chat, so keep them to plain words and numbers.
- For a second, separate choice from the same section write `%%pick:bombs#2%%`.

The full format is in [TEMPLATE_FORMAT.md](TEMPLATE_FORMAT.md).

## Worked example: a bomb attack

In Pathfinder Second Edition by Roll20, a bomb is thrown with a ranged strike whose fields point at the bomb's own row in the Bombs section. Typed by hand, each attack points at its bomb by position, so the second bomb's attack has this in its Traits field:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$1_traits}
```

To make a master for bomb attacks:

1. On the template character add a ranged strike called `Master Bomb` and fill in every field as you would for a bomb.
2. Wherever a field points at the bomb (`repeating_bombs_$1_...`), type `%%pick:bombs%%` in place of `$1`:

   ```text
   }} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}
   ```

3. Where the Attack #2 and Attack #3 buttons in the notes point at the strike itself (`repeating_ranged-strikes_$2_...`), type `%%row%%` in place of `$2`:

   ```text
   [ATTACK #2](~@{character_name}|repeating_ranged-strikes_%%row%%_ATTACK-DAMAGE2)
   ```

4. Type `!rowforge`, press **Details** beside Master Bomb, then **Name it after the chosen bombs row**. New attacks then take the bomb's own name and you are not asked for one.

To give a character a bomb attack:

1. Add the bomb itself to the character's Bombs section in the usual way.
2. Select the character's token, type `!rowforge` and press **Create** beside Master Bomb.
3. Choose the bomb from the list.

The new attack carries the bomb's name, and its Traits field reads:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_-P-SbnGXnZsSHj6QiZWq_traits}
```

### Do not want to retype it?

If a character already has a bomb attack that works, let RowForge build the master from it:

```text
!rowforge adopt --row Ophilia|ranged-strikes|Glue Bomb --as Master Bomb --link bombs
```

This copies the row to the template character, turns its references to itself into `%%row%%` and its references to rows in the sections after `--link` into `%%pick:section%%`. Other references by position are left as they are and listed, because some are meant ("the first condition"). The original row is not changed. Look the new master over on the template character's sheet before using it.

## Changing a master later

Every row RowForge makes remembers its master and the answers it was given.

1. Change the master on the template character's sheet, for example to correct a range or a typing mistake.
2. Type `!rowforge`, press **Details** beside the master, then **Preview re-apply** to see what would change, or **Re-apply to all** to do it.

Every row made from that master gets the new text. Nothing is asked again.

- A field changed on a row since it was made, by you or by the sheet, is **left alone and listed**. **Overwrite hand-made changes too** replaces those as well.
- **Rows made** lists every row with its own **Re-apply**, **Forget** and **Delete** buttons. Forget unlinks a row from its master and leaves the row as it is.
- Rows that were typed by hand before RowForge can be linked to a master with `!rowforge attach`, and then corrected by a re-apply. RowForge never deletes a row it did not make.

What a row remembers is kept on the row itself, so it goes with the character to another game and is removed when the row is deleted on the sheet.

## Fields the sheet calculates

RowForge copies **every** field of a master, including the ones the sheet filled in itself, such as the text of a roll. That way a new row rolls exactly as the master would, straight away.

Some of those fields are numbers the sheet works out for each character, such as a total attack bonus. Copied as they stand, they would carry the master's number, and on the sheet this was tested with the sheet cannot recalculate when a Mod writes a row (its calculations fail inside the Mod sandbox, which has no translations loaded). So let the master work the number out itself:

### Calculations

Tell the master which fields it works out, with one command per field:

```text
!rowforge master --master Actions mule|ranged-strikes|Master Bomb --calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item+weapon_temporary%%
```

When a row is made, RowForge works the sum out for that character and writes the answer to that field, whatever the master's own row holds there.

The calculations are kept in the master's options, not in its row. That matters: the sheet has no box to type an attack total into, and it puts the template character's own numbers back into those fields every time you edit the master. Kept in the options, the calculations are safe, and you can go on editing the master on the sheet as usual. The master's **Details** card lists them under **Fields the master works out**.

- `--calc field|text` sets one field. Give it several times in one command for several fields. `--calc field|` with nothing after the bar removes it.
- `--calc-from <master>` copies every calculation from another master, which is the quick way to set up a new master of the same kind.
- `--calc-store` moves calculations that were typed straight into the master's row into its options.

- A name such as `weapon_item` is a field of the new row itself (as it will be once made), or failing that an attribute of the character, such as `level`. Write names bare in a chat command: Roll20 tries to fill in `@{name}` itself when it is typed in chat. In a field on the sheet, `@{name}` works too, and `@{name|max}` is the attribute's max value.
- You can use `+ - * /` and brackets, the comparisons `< > <= >= == !=` (which give 1 or 0), and `floor`, `ceil`, `round`, `abs`, `min` and `max`.
- A name that is not stored counts as 0. A name that holds text which is not a number stops the row being made and says which name.
- A calculation can sit inside other text, and `%%field:name%%` brings in another field of the new row: `T +%%calc:weapon_strike%% (%%field:weapon_traits%%)`.

For a Pathfinder Second Edition by Roll20 strike, these four give a new row the right attack total and display line:

```text
--calc weapon_ability|%%calc:dexterity_modifier%%
--calc weapon_proficiency|%%calc:min(1,weapon_rank)*level+weapon_rank%%
--calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item+weapon_temporary%%
--calc weapon_display|T +%%calc:weapon_strike%% (%%field:weapon_traits%%)
```

The answer is right on the day the row is made. Later changes, such as a new level, are the sheet's job, and a Mod cannot make the sheet do it: on the sheet this was tested with, the sheet's calculation fails whichever field a Mod changes. After a level-up, do one of these:

- On the sheet, change one field of the row and change it back, for example its proficiency. The sheet recalculates the row in the browser.
- Delete the row and make it again from its master.

A re-apply does not help here, because the calculated fields are best kept on the written-once list:

- **Written once.** List such fields in the `onceFields` setting, or for one master with `!rowforge master --master <master> --once field1, field2`. They are written when the row is made and a re-apply never touches them again, so the sheet's own sums are safe.
- **Never copied.** The `skipFields` setting, or `--skip` for one master, lists fields that are not copied at all. Use it only on a sheet that fills those fields in by itself when a Mod makes a row.

`*` stands for any run of characters, so `*_display` means every field whose name ends in `_display`.

For Pathfinder Second Edition by Roll20 strikes, a good written-once list is:

```text
weapon_strike, weapon_proficiency, weapon_proficiency_display, weapon_ability, damage_ability, weapon_display, damage_display, damage_bonus_display, toggles
```

## Commands

The menu does everything. The commands are for macros and for other Mods. A master or a row is written `Character|section|Row name`, for example `Actions mule|ranged-strikes|Master Bomb`. IDs work in place of names.

| Command                                                     | What it does                                                                                                                                                                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `!rowforge`                                                 | The menu. Select a token first to get a Create button for each master.                                                                                                                                          |
| `!rowforge masters --to <character>`                        | The same menu for a named character, with no token selected.                                                                                                                                                    |
| `!rowforge master --master <master>`                        | One master: what it copies and asks. Add `--name <pattern>`, `--once <fields>`, `--skip <fields>` or `--calc <field>\|<text>` to change its options. See **Calculations** for `--calc-from` and `--calc-store`. |
| `!rowforge create --master <master> --to <character>`       | Makes a row. Add `--name`, `--a Label\|answer` for each typed answer and `--p section\|row` for each chosen row.                                                                                                |
| `!rowforge rows`                                            | Lists every row made from a master. Add `--master` for one master's rows.                                                                                                                                       |
| `!rowforge reapply --master <master>`                       | Pushes a changed master to every row made from it. Also `--row <row>` or `--all`.                                                                                                                               |
| `!rowforge reapply ... --preview`                           | Shows what a re-apply would change, without changing anything.                                                                                                                                                  |
| `!rowforge reapply ... --force`                             | Overwrites fields that were changed on the sheet as well.                                                                                                                                                       |
| `!rowforge adopt --row <row> --as <name> --link <sections>` | Copies an existing row to the template character as a new master, with placeholders.                                                                                                                            |
| `!rowforge attach --master <master> --row <row>`            | Links an existing row to a master. Give `--a` and `--p` as for create.                                                                                                                                          |
| `!rowforge forget --row <row>`                              | Unlinks a row from its master. The row is not changed.                                                                                                                                                          |
| `!rowforge delete --row <row> --confirm yes`                | Deletes a row that RowForge made.                                                                                                                                                                               |
| `!rowforge settings`, `!rowforge set <setting> <value>`     | Shows or changes the settings.                                                                                                                                                                                  |
| `!rowforge help`                                            | The command list, with a link to the Help handout.                                                                                                                                                              |

Only the GM can use RowForge. Other Mods can send its commands.

## Settings

| Setting            | What it does                                                                                                | Starts as                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `template`         | The character whose sheet holds your master rows.                                                           | (not set)                                                                  |
| `masterPrefix`     | Rows on the template character are listed as masters when their name starts with this. Empty lists all.     | `Master`                                                                   |
| `nameFields`       | The fields that can hold a row's name, most likely first.                                                   | `name, weapon, spellname, itemname, atkname, title, label, *_name, *_item` |
| `skipFields`       | Fields that are never copied.                                                                               | (empty)                                                                    |
| `onceFields`       | Fields written when a row is made and never by a re-apply.                                                  | (empty)                                                                    |
| `showReadyMessage` | Whisper the GM a card with Menu, Help and Settings buttons each time the API sandbox starts. `on` or `off`. | `off`                                                                      |

When RowForge is first installed it whispers the GM a welcome card with **Menu**, **Use selected as template**, **Help** and **Settings** buttons. After that the API sandbox starts quietly, unless **Show the ready message at load** is on: then the GM gets a short ready card with **Menu**, **Help**, **Settings** and **Hide at load**. The setting is also a checkbox in Roll20's One-Click install options.

## For other Mods

`RowForge` is a global object:

```js
RowForge.masters(); // [{ character, section, row, name }]
RowForge.requirements('Actions mule|ranged-strikes|Master Bomb'); // { asks, picks, unknown }
RowForge.create('Actions mule|ranged-strikes|Master Bomb', 'Kon', {
  name: "Alchemist's Fire",
  ask: { Range: '20' },
  pick: { bombs: '-P-SbnGXnZsSHj6QiZWq' },
}); // { ok, rowId, name, written }
RowForge.reapply("Kon|ranged-strikes|Alchemist's Fire", { preview: true });
RowForge.rows(); // every row made from a master
```

## Good to know

- A new row goes at the end of its section.
- Sheets built for Roll20's newer Beacon system, such as the D&D 2024 sheet, do not keep their rows where a Mod can write them. RowForge cannot make rows on those.
- Pressing a Create button asks its questions one after another in Roll20's own prompt boxes.

## Credits

Written and maintained by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).
