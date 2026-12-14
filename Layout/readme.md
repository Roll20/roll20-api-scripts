# Layout

Layout styles the text and images of Roll20 handouts (Notes and GM Notes) and characters (Bio and GM Notes) from one control panel in a handout. It changes how content looks, not what it says, and any styling can be swapped or removed later.

Layout replaces two earlier scripts, **Handout Formatter** (text styling) and **Image Editor** (image styling). If either is still active, Layout shows a reminder in its panel to deactivate it. The reminder can be dismissed in Settings.

## Getting started

1. Type `!layout` in chat and click the button it whispers to open the **Layout** handout.
2. Under **Find a handout** (or **Find a character**), click a letter or the search button, then click a name in the Found list.
3. GM only: choose the field with **Notes** (or **Bio**) and **GM Notes**.
4. Click **▾ change** on the **Preview style** row and pick a style. The preview below the controls shows how the field would look. Nothing changes yet.
5. Click **Apply**. The style applied to a field is marked with ✓ in the style row.

Every button in the panel has a tooltip.

## The panel

- **Header:** the loaded handout or character (click its name to open it), the field toggle, and the actions: **Apply**, **Remove Styling**, **Sanitize Spans** (appears when the field has `<span>` tags, often left from pasted text), **Revert** (puts the field back as it was before your last Apply, Remove Styling or Sanitize), **HTML** (shows the HTML the field would have) and **Images**.
- **Find a handout / Find a character:** an A–Z grid, # for names starting with a digit, and a search button.
- **Found:** the names matching the letter or search. ✓ means a style is applied. The buttons on this line switch between **Handouts** and **Characters**, list **Styled** journals or those that **Need Sync** (styled, then edited in Roll20's editor), and **↻** redraws the panel. **Sync All** re-applies every style that needs it.
- **Recent:** the last journals you loaded.

## Styles

Each style is a handout named `<Name>_css` holding plain CSS. For example, the Parchment style lives in `Parchment_css`. To add a style, create a handout named `YourStyle_css` and write CSS in its Notes. It appears in the style row.

Layout comes with four built-in styles: **5e**, **Book**, **Computer** and **Parchment**. More are in the [Style library](https://github.com/keithcurtis1/roll20-api-scripts/blob/master/HandoutFormatter/style-library.md).

When a script update changes a built-in style, Settings shows an update button for it. Updating replaces that style handout's whole contents.

Notes on CSS:

- Layout ignores `!important` on `font-family`, because Roll20 reads it as part of the font's name. It is kept on every other property.
- Small caps show in character Bios but not in handouts, which Roll20 draws without them.

## Images

Click an image in the preview to select it. A panel opens below it with:

- **‹ ›** to step through the images
- **Presets:** Remove Styling, Left or Right at 30, 50 or 60%, and Center
- **Settings:** title, caption, alt text, URL, layout, clear, width, height, margin and corner radius. Click a value to change it. Setting the width frees the height (and the reverse), so the image keeps its proportions. **−** and **+** change the width in steps of 5% or 10%.
- **Frame:** none, thin, mat or rounded
- **Copy / Paste / Paste to all:** copy an image's look (layout, size, margin, radius, frame, clear) and put it on another image, or on every image in the field
- **Undo:** reverses your last 10 image changes. A paste to all images counts as one.

Click the image again, or ✕, to close the panel.

The **Images** button shows thumbnails of every image in the field. This helps with images too small or hidden to click in the preview. **Jump to Image** scrolls the panel to the heading (h1–h4) above the selected image.

## Players

Players can run `!layout` too. Each player gets their own archived panel, "Layout - <name>". Players see and change only the handouts and characters they control, only Notes or Bio, never GM Notes. Settings, editing style handouts and Sync All are for the GM.

## Settings (GM)

Click **⚙** in the panel header.

- **Styles:** show or hide each style in the style row, with Show all and Hide all. A hidden style still works on fields that already use it. ✎ opens a style's CSS, and out-of-date built-ins can be updated.
- **When opened:** whether the thumbnails and the full style row show each time `!layout` opens the panel.
- **Images:** the width step, 5% or 10%.
- **Players:** turn player use on or off, and open any player's panel.
- **Upkeep:** dismiss the warning about Handout Formatter or Image Editor, and clear the Revert snapshots kept in the "Layout Undo" handout.

## Help

Click **?** in the panel header to read help inside the panel. **Write help to handout** saves it to a handout: "Help: Layout" for the GM, or a copy only that player can see.

## Commands

`!layout` opens the panel. Everything else is done by clicking in the panel.

## Notes

- Classic character sheets update as soon as a style is applied. Beacon and Demiplane sheets don't redraw while open; close and reopen the sheet to see the change.
