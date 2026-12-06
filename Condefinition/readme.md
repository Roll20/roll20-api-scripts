## Condefinition

### What it does

Condefinition reads incoming roll templates and looks for imposed conditions and saving throws. It displays button(s) in chat that allow you to:

- Quickly apply a corresponding token marker
- Define the condition
- Track concentration
- Roll saving throws
- Apply damage from spells or effects triggered by saving throws

- If the roll template contains a saving throw, it gives a button for the saving throw. Press the button and click on a target to roll the appropriate save. With **GroupCheck** installed, it runs a groupcheck save. If you have [**Apply Damage**](https://app.roll20.net/forum/post/3631602/script-groupcheck-roll-checks-saves-et-cetera-for-many-tokens-at-once/?pageforid=4359153#post-4359153) installed, it also applies damage.

- If the roll template contains an imposed condition, it creates a button to define the condition. If there's a cross-reference in the definition, it creates an inline link. You can hover or whisper/broadcast the text to players.

- You can toggle that condition on selected tokens. Assigning token markers requires **TokenMod**, and for improved function, **LibTokenMarkers**. Default status markers are included, and the configuration handout allows you to customize these.

- If installed via One-Click, this Mod will also auto-install **GroupCheck**, **TokenMod**, and **LibTokenMarkers** if they’re missing. **[Apply Damage](https://app.roll20.net/forum/post/3631602/script-groupcheck-roll-checks-saves-et-cetera-for-many-tokens-at-once/?pageforid=4359153#post-4359153)** must be installed manually.

- In addition to official conditions, it tracks many common features that benefit from markers (e.g., Raging, Hunter's Mark, Hexblade's Curse).

- The Concentration condition marker also tracks concentration and prompts for a Constitution Save when damaged.

- Works with the 2014 or 2024 D&D sheets.
  
- Supports the 2024 sheet's condition markers (`sheet-blinded` and so on) or any other marker set


### What it can't do

There are some limitations:

- Primarily designed for GMs and NPCs. Players may see buttons, but full use is GM-facing.
- Conditions are matched to tokens, not character sheets (intentional, for individual instances like multiple goblins).
- Some condition wordings may be missed, especially in non-WotC content.
- Buttons and definitions are whispered to whoever made the roll, and to the GM.

### Helper Scripts

- **Required:** `TokenMod`, `libTokenMarkers`
- **Optional/Recommended:** `GroupCheck`, [`Apply Damage`](https://app.roll20.net/forum/post/3631602/script-groupcheck-roll-checks-saves-et-cetera-for-many-tokens-at-once/?pageforid=4359153#post-4359153)

---

## Operation

### **Buttons**

Whenever a condition is implied in chat, or the report function is used on a token, a button is created. Each button has three parts:

- **Middle:** Sends the condition definition to the GM. Some include cross-links to related conditions (e.g., *Unconscious* also includes *Incapacitated*).
- **Left side:** Word balloon icon that sends the condition to all players.
- **Right side:** Toggles the token marker for selected tokens.

![Condition Button Example](https://files.d20.io/images/442935594/yOS7eoRAux8WyT5rvSFaLg/original.png?1748567284)

---

### **List All Common Condition Definitions**

Type `!condef --all` in chat to display all official condition buttons. This does not include extras like *Raging* or *Marked*, just the official conditions.

![All Conditions Screenshot](https://files.d20.io/images/442933995/z7UHtU9JRZgfR0p0vx_H4g/original.png?1748566537)

---

### **Concentration**

When a token takes damage and has a concentration marker, Condefinition calculates and prompts a Constitution Save.

Example: "Morrigan" takes 30 damage while concentrating. The script detects the marker and produces a save button.

The DC is half the damage taken, minimum 10, maximum 30. The hit point bar it watches (bar 1, 2 or 3) is set in Configure mode.

Note: This requires **GroupCheck** configured for both 2014 and 2024 sheets.

![Concentration Save Screenshot](https://files.d20.io/images/442936255/oTJKREx0B8Dwp5TQ6VGxyg/original.png?1748567553)

---

### **Report**

Select tokens and run `!condef --report`. The script creates condition buttons for each selected token's tracked conditions. These buttons only affect the associated token.

![Report Screenshot](https://files.d20.io/images/442937172/myYkaSLzPA8hqYG9xKlu_g/original.png?1748568068)

---

### **Automation of Abilities that Force Saving Throws**

Requires both **GroupCheck** and manually installed [`Apply Damage`](https://app.roll20.net/forum/post/3631602/script-groupcheck-roll-checks-saves-et-cetera-for-many-tokens-at-once/?pageforid=4359153#post-4359153). The spell or ability must be sent to chat with its Description turned on to trigger automation.

![Apply Damage Automation](https://files.d20.io/images/442940114/kWl_PCGDYV8f_9cs_jw_Yw/original.png?1748569736)

The button works like the concentration check: left half rolls saves for all selected tokens, and optionally applies damage.

![Save and Apply Damage Button](https://files.d20.io/images/442941123/VzdgD5qvSLHRqwKBX2rXNw/original.png?1748570402)

---

## Configuration

Type `!condef --config` (or click **Configure** at the top of the help handout). Each condition is shown as a row:

- **Marker:** click the marker image to choose from every marker in the game: Roll20's defaults, your custom sets, and the 2024 sheet markers.
- **Name:** click to rename. Names are one word (letters, numbers, `-` and `_`).
- **Description:** edit these in the **Condefinitions** handout; Roll20's prompt box is too small for long text.
- **Search code:** the regular expression that finds the condition in chat. Click to edit; invalid code is rejected.
- **Duplicate** and **Delete** each entry, or **Add Entry** at the bottom.

Changes take effect immediately. Problems in the configuration (a missing marker, invalid search code, a duplicate name) are listed at the top of Configure mode.

### Presets

Presets replace the configuration with the 2014 or 2024 definitions, using Roll20's default markers or the author's "Easy to Read" Marketplace markers (shown only if that set is installed). Before any preset, the current configuration is copied to an archived handout, **Condefinitions (backup)**. **Restore Backup** swaps it back.

### 2024 sheet condition markers

The D&D 2024 sheet supplies its own set of condition markers, named `sheet-blinded`, `sheet-charmed` and so on. They appear in a separate group in the token marker menu. Condefinition can use either these or any other markers, including Roll20's defaults or your own sets.

- To switch to the sheet's markers, use the **Condition Sync marker names** preset in Configure mode. It changes the marker for each standard condition to the matching `sheet-` name and leaves everything else alone. A backup is kept, as with any preset.
- To use different markers, pick them in Configure mode, or apply one of the default-marker presets.

Roll20 briefly offered a feature that kept these markers in step with the conditions on the sheet. It has since been withdrawn, so the markers are now ordinary markers. Toggling one does not change the sheet, and changing a condition on the sheet does not change the token.

### The Condefinitions Handout

Advanced users can still edit the **Condefinitions** handout directly. Each entry is four lines, separated by an empty line:

1. **Line 1:** Condition name  
2. **Line 2:** Regex to match keywords (e.g., "poisoned|toxic")  
3. **Line 3:** One-line definition (can include simple HTML)  
4. **Line 4:** Name of the token marker

Use the **Code** style when pasting definitions. Changes are picked up when the handout is saved; if not, click **Reload from Handout** in Configure mode.

**Tip:** Duplicate the handout before large edits, in case you need to roll back.

If you use a custom marketplace set for token markers, feel free to share your config. Just ensure clean, plain text and wrap it in the `Code` style.

### Commands

- `!condef --help` / `!condef --config`: open the help handout in Help or Configure mode
- `!condef <name>`: whisper a definition; `!condef --define <name> --public` posts it to everyone
- `!condef --all`: buttons for all official conditions
- `!condef --report`: condition buttons for the selected tokens
- `!condef --toggle <marker> [--ids id,id]`: toggle a marker on the given or selected tokens
- `!condef --reload`: reload from the Condefinitions handout

Commands from version 1.0 (`!pcondef`, `!condef-all`, `!condef-report`, `!condef-toggle`, `!condef-config`, `!condef-help`, the reset commands, `!condef-sheetmarkers`, `!condef-loadconditions`) still work.

![Configuration Screenshot](https://files.d20.io/images/442943259/dwGOgHA6nb3a8fRJIat8Dw/original.png?1748571846)
