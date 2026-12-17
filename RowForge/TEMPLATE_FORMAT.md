# Row template format

Version 1. This is the format RowForge reads and writes. Another Mod that creates rows from masters should follow it, so that rows made by one can be re-applied by the other.

## 1. What a master is

A **master** is an ordinary row in a repeating section of a character sheet, typed into the sheet in the usual way. The character that holds masters is the **template character**. Nothing about a master is kept anywhere else: copy the character to another game and its masters go with it.

A master is addressed by three things:

| Part      | Example          | Notes                                                                                |
| --------- | ---------------- | ------------------------------------------------------------------------------------ |
| Character | `Actions mule`   | Name or ID.                                                                          |
| Section   | `ranged-strikes` | The repeating section, without `repeating_`. Compared without regard to case.        |
| Row       | `Master Bomb`    | The row's name (see below) or its row ID. Names are compared without regard to case. |

Written as one piece of text the parts are joined with `|`: `Actions mule|ranged-strikes|Master Bomb`.

### The name field

A row's name is the value of its **name field**: the first of `name`, `weapon`, `spellname`, `itemname`, `atkname`, `title`, `label`, `*_name`, `*_item` that the row has (`*` stands for any run of characters; the list is a setting). The master's own name field holds the master's name (`Master Bomb`). In a new row the name field gets the new row's name instead.

## 2. Placeholders

Every other field of the master is copied to the new row as it is, except that placeholders are replaced. A placeholder is written `%%…%%`. That pair was chosen because `{{ }}`, `< >`, `@{ }`, `?{ }`, `[[ ]]`, `%{ }` and single `%NEWLINE%` all occur in real field values and `%%` followed by a letter does not.

| Placeholder               | Replaced with                                                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `%%row%%`                 | The new row's ID.                                                                                                                                                 |
| `%%name%%`                | The new row's name.                                                                                                                                               |
| `%%character%%`           | The target character's name, as it is when the row is made or re-applied.                                                                                         |
| `%%characterid%%`         | The target character's ID.                                                                                                                                        |
| `%%ask:Label%%`           | A value typed by the GM. Asked once per label, however many fields use it.                                                                                        |
| `%%ask:Label\|default%%`  | The same, with a starting value.                                                                                                                                  |
| `%%ask:Label\|a\|b\|c%%`  | A value chosen from a list. An option may be written `shown,value` as in a Roll20 query.                                                                          |
| `%%pick:section%%`        | The ID of a row the GM chooses by name from the target character's `section`.                                                                                     |
| `%%pick:section\|field%%` | The value of `field` in that chosen row, read when the row is made or re-applied. `name` gives the row's name whatever its name field is called.                  |
| `%%pick:section#tag%%`    | A second, separate choice from the same section. `#tag` is any letters or digits; it also works with `\|field`.                                                   |
| `%%attr:name%%`           | The value of the target character's attribute `name`, read when the row is made or re-applied. `%%attr:name\|max%%` gives its max value.                          |
| `%%field:name%%`          | The value another field of the new row itself will have, after its own placeholders. For building one field from another, such as a display line from the traits. |
| `%%calc:sum%%`            | The answer to a calculation (section 2.1).                                                                                                                        |

Rules:

1. Placeholder words (`row`, `ask`, …) are not case sensitive. Labels are kept as written and matched exactly. Sections are matched without regard to case, and a pick is stored under its section in lower case (`bombs`, `bombs#2`).
2. A label or section cannot contain `%`, `|`, `{`, `}` or `,`. The text of a calculation may contain all of these except `%`.
3. The first `%%ask:Label…%%` found for a label (fields in the order Roll20 lists them) supplies its options. Later ones may be written as plain `%%ask:Label%%`.
4. `%%…%%` text that is not one of the forms above is left exactly as it is and reported as a warning.
5. Placeholders are replaced in one pass. An answer that itself contains `%%…%%` is not read again.
6. Placeholders are replaced in a field's `max` value as well as its current value.
7. Field values are read and written through the Mod API and never pass through chat, so nothing in them needs escaping. **Answers do pass through chat** (they come from a chat button), so an answer should be plain text: Roll20 will expand `@{…}`, `[[…]]` and similar in an answer before the Mod sees it.

### 2.1 Calculations

`%%calc:…%%` is replaced with a number worked out when the row is made or re-applied. It exists because a sheet's own sums may not run for a row a Mod makes (section 4), so a master must be able to give a new row the right number for its character.

A calculation is made of:

| Part                               | Meaning                                                                                                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Numbers                            | `2`, `0.5`                                                                                                                                                                                     |
| `+ - * /` and brackets             | The usual sums. A minus sign in front of a value negates it. Dividing by zero is an error.                                                                                                     |
| `< > <= >= == !=`                  | Comparisons. They give `1` when true and `0` when false, and are worked out after the sums on either side.                                                                                     |
| `floor( ) ceil( ) round( ) abs( )` | One value each.                                                                                                                                                                                |
| `min( , ) max( , )`                | Two or more values, with commas between them.                                                                                                                                                  |
| `@{name}`, `@{name\|max}`          | A reference, as below.                                                                                                                                                                         |
| `name`                             | The same as `@{name}`: a name of letters, digits and `_`, not followed by a bracket. Roll20 tries to fill in `@{name}` when it is typed in chat, so this is the form to use in a chat command. |

What `@{name}` stands for, in this order:

1. A field of the row itself, as a sheet reads a name inside a row: when a row is being **made**, what the master gives that field after its own placeholders (so one calculation can read another, or an answer); when a row is being **re-applied**, the value the row holds at that moment.
2. An attribute of the target character with that name, or the sheet's default for it.

`@{name|max}` is always the character's attribute. The value found must be a plain number. Nothing found, or an empty value, counts as `0`. A value that is itself one reference, such as `@{dexterity_modifier}`, is followed (up to five times). Anything else is an error, as is a field that refers to itself; an error stops the row being made or re-applied and is reported. Names are matched without regard to case.

The answer is written as a whole number when it is one, otherwise to four decimal places. Text after `%%calc:` that is not a calculation is left as typed and reported, like any other unknown placeholder.

Example, for a Pathfinder Second Edition by Roll20 strike:

```text
weapon_proficiency = %%calc:min(1,@{weapon_rank})*@{level}+@{weapon_rank}%%
weapon_strike      = %%calc:@{weapon_ability}+@{weapon_proficiency}+@{weapon_item}+@{weapon_temporary}%%
weapon_display     = T +%%calc:@{weapon_strike}%% (…)
```

Such fields normally belong in the `once` list (section 3) as well, so that the sheet's own sums take over once someone edits the row.

**Where a calculation is kept.** A calculation may be typed into the field of the master row, but a sheet can make that impossible or unsafe: the field may have no input box, and the sheet may overwrite it with the template character's own number whenever the master is edited (the Pathfinder Second Edition by Roll20 sheet does both for a strike's attack total). So a calculation is normally kept in the master's `calc` option (section 3), which the sheet never touches.

### Example

A bomb attack's `weapon_traits` on Ophilia, typed by hand, refers to her second bomb by position:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$1_traits}
```

In the master it reads:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}
```

and in a row made from it, after the GM chose Alchemist's Fire:

```text
}} {{info10_name=Traits}} {{info10=@{repeating_bombs_-P-SbnGXnZsSHj6QiZWq_traits}
```

A row ID in that place works the same as `$1` and does not break when rows are reordered or deleted.

## 3. Master options

Options are kept on the master row itself, in an extra attribute the sheet does not show:

```text
repeating_<section>_<master row id>_rowforge_master
```

Its value is JSON. Every key is optional.

| Key    | Type            | Meaning                                                                                                                                                                                                                                                                                                                                              |
| ------ | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v`    | number          | Format version: `1`.                                                                                                                                                                                                                                                                                                                                 |
| `name` | string          | How a new row is named. May hold `%%ask:…%%`, `%%pick:…%%`, `%%character%%`. Default `%%ask:Name%%`. `%%name%%` and `%%row%%` are empty here.                                                                                                                                                                                                        |
| `once` | array of string | Field patterns written when a row is made and **never by a re-apply**, instead of the Mod's own default list: numbers the sheet goes on to calculate for itself. `*` stands for any run of characters.                                                                                                                                               |
| `calc` | object          | Field name to text. When a row is made or re-applied, each field named is given this text (after its placeholders) **in place of what the master row holds** in that field. A field the master row does not store is added. The text may hold any placeholder, not only `%%calc:…%%`. Ignored for the name field and for a field in the `skip` list. |
| `skip` | array of string | Field patterns that are never written for this master, instead of the Mod's own default list.                                                                                                                                                                                                                                                        |

Example: `{"v":1,"name":"%%pick:bombs|name%%","once":["weapon_strike","*_display"]}` names each new attack after the chosen bomb, and lets the sheet keep its own attack total once the row exists.

Example with calculations: `{"v":1,"calc":{"weapon_strike":"%%calc:weapon_ability+weapon_proficiency+weapon_item+weapon_temporary%%","weapon_display":"T +%%calc:weapon_strike%% (%%field:weapon_traits%%)"}}`. The master row's own `weapon_strike` and `weapon_display` can hold anything; new rows get the worked-out values.

A name given when the row is made (`--name`) is used instead of the `name` option.

## 4. Fields that are not copied

1. Any field whose name starts with `rowforge` (the option and tracking attributes).
2. Fields matching the skip patterns: the master's `skip` option when it has one, otherwise the Mod's `skipFields` setting.

Patterns are matched against the field name (the part after the row ID), without regard to case.

**The default is to skip nothing.** Every stored field of the master is copied, including the ones the sheet filled in itself, such as the text of a roll. This matters: tested in a live game on the Pathfinder Second Edition by Roll20 sheet (Jumpgate, 2026-11-11), the sheet's workers do start when a Mod sets an attribute with `setWithWorker`, but they stop with an error before writing anything: `TypeError: Cannot read properties of undefined (reading 'trained')` inside Roll20's own `getTranslationByKey`, called from the sheet's `calcProficiencyDisplay`. The Mod sandbox (v1.5) has no translations loaded for the sheet, so any worker that asks for a translated word fails. The error is in the Mod console. ChatSetAttr is affected in the same way. That sheet's built-in roll text also differs from what its workers write. A row made without its worker-written fields rolled a different card. So a row must arrive complete. Skipping is for sheets known to fill those fields in by themselves.

Numbers the sheet calculates per character (a total attack bonus, a display line) arrive as they stand in the master, unless the master works them out with `%%calc:…%%` (section 2.1). They are the reason for `once`: written when the row is made, then left to the sheet.

## 5. Writing a row

1. Make a new row ID: `-` followed by 19 characters from `0-9 A-Z a-z - _` in Roll20's usual time-ordered form, with no `_` (Roll20 splits attribute names on it).
2. For each copied field, create the attribute `repeating_<section>_<row id>_<field>` empty, then set its value **with `setWithWorker`**, so the sheet's own workers run where the platform runs them. Do not rely on it (section 4).
3. Write the tracking attribute (section 6) with a plain `set`.

A new row goes at the end of its section. `_reporder_repeating_<section>` is not changed.

## 6. Tracking attribute

Each row made from a master carries what made it:

```text
repeating_<section>_<row id>_rowforge
```

Its value is JSON:

```json
{
  "v": 1,
  "by": "RowForge 1.0.0",
  "master": {
    "character": "Actions mule",
    "characterId": "-OxxV1gcYI7OPTrdEAay",
    "section": "ranged-strikes",
    "row": "-PAbCdEfGhIjKlMnOpQr",
    "name": "Master Bomb"
  },
  "name": "◆ Alchemist's Fire",
  "ask": { "Range": "20" },
  "pick": { "bombs": "-P-SbnGXnZsSHj6QiZWq" },
  "applied": { "weapon_traits": "q1x9f3a", "weapon_other": "q8k2m1" },
  "attached": false
}
```

| Key        | Meaning                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `master`   | Where the master was. To find it again: the character by `characterId`, then by `character` (IDs change when a game is copied; names and row IDs do not). The row by `row`, then by `name`. |
| `name`     | The new row's name as text, after placeholders.                                                                                                                                             |
| `ask`      | The answer given for each label.                                                                                                                                                            |
| `pick`     | The row ID chosen for each `section` or `section#tag`.                                                                                                                                      |
| `applied`  | For each field written, a short hash of the value written (section 8). The key is `field` for the current value and `field\|max` for a max value.                                           |
| `by`       | The Mod and version that last wrote the record. For information only.                                                                                                                       |
| `attached` | `true` when the row existed before and was only linked to the master. Such a row is never deleted by the Mod.                                                                               |

Because this lives on the row, it is deleted with the row, travels with the character to another game, and no Mod state is needed. Any Mod that follows this format can re-apply a row another Mod made (checked live: a row ActionDeck made from a RowForge master is listed and re-applied by RowForge).

## 7. Re-applying a master

To push a changed master to a row made from it:

1. Read the row's tracking attribute and find the master.
2. Work out every copied field again with the stored `name`, `ask` and `pick`. Nothing is asked. `%%pick:section|field%%` and `%%character%%` are read afresh. Fields matching the `once` patterns are left out altogether.
3. For each field:
   - the row already has that value: nothing to do;
   - the row's value is the one last written (its hash equals `applied`), or the row has no such field or an empty one: write the new value;
   - otherwise the field was **changed on the sheet** since, by hand or by the sheet itself: leave it and report it, unless the GM asked to overwrite.
4. Fields the row has that the master no longer has are left alone.
5. Store the new hashes.

A placeholder that has no stored answer (the master gained a new `%%ask:…%%` since the row was made) stops that row from being re-applied until the answer is given.

## 8. The hash

The hash of a value is `q` followed by a base-36 number, from the djb2 algorithm run over the value with `codePointAt` at each UTF-16 index (as ActionDeck and RowForge do). For text without emoji or other characters outside the Basic Multilingual Plane this is the same as hashing the code units; for such a character the first step takes the whole code point and the next step its second half.

```js
function hashKey(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) {
    h = ((h << 5) + h + text.codePointAt(i)) >>> 0;
  }
  return `q${h.toString(36)}`;
}
```

Until 2026-12-09 the format used `charCodeAt`. A row written before then whose field holds such a character reads as changed on the sheet at its next re-apply, so that field is kept unless the re-apply is forced.

## 9. Turning an existing row into a master

A row that was typed by hand usually refers to itself and to linked rows by position (`$n`). To make a master from it, copy it to the template character and swap, in every copied value:

| Found in a value                                                      | Becomes                                                 |
| --------------------------------------------------------------------- | ------------------------------------------------------- |
| `repeating_<own section>_$<the row's own position>_`                  | `repeating_<own section>_%%row%%_`                      |
| The row's own ID                                                      | `%%row%%`                                               |
| `repeating_<linked section>_$<n>_`, for each section the GM names     | `repeating_<linked section>_%%pick:<linked section>%%_` |
| The ID of a row in a linked section                                   | `%%pick:<linked section>%%`                             |
| The row's own name (three characters or more), outside the name field | `%%name%%`                                              |

When one value set refers to two different rows of the same linked section, the second becomes `%%pick:section#2%%`, the third `#3`, and so on.

A row's position is counted the way Roll20 counts it: rows listed in `_reporder_repeating_<section>` first, in that order, then the rest in the order they were created. `$n` references to sections the GM did not name are left as they are and listed, since some are meant ("the first condition row").

## 10. Limits

- Sheets built for Roll20's Beacon system (for example the D&D 2024 sheet) do not keep their rows as attributes a Mod can write; this format does not cover them.
- A section name cannot contain `_`.
- Roll20's chat reads `*text*` as italics. A Mod that shows a pattern such as `*_display` in chat must send the asterisk as `&#42;`. Patterns typed into a command arrive unchanged.
- Roll20 shows a query with one option as a text box. When a pick has only one row to choose from, use that row without asking.
