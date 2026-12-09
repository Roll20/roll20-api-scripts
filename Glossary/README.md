# Glossary

Glossary is a Roll20 Mod script for D&D 2024 (5.5e) games. It watches chat for rules terms such as Prone, Grappled, Difficult Terrain, Opportunity Attack or Topple, and keeps a short list of the ones that just came up. Anyone at the table can open that list and have a term's definition whispered to them.

The definitions come from a GM-only handout the script builds on first run from the System Reference Document 5.2.1: the Rules Glossary plus the weapon properties and weapon masteries. The GM can edit that handout, switch terms on or off, and add homebrew entries.

## For players

Type `!gloss` (or `!glossary`), or click a Glossary macro the GM sets up.

- The menu lists the latest terms that appeared in messages you could see, newest first. Hover a term to see its first sentence. Click it to get the full definition, whispered to you.
- References to other entries inside a definition are links, so you can follow one rule to the next.
- **A–Z** opens a dropdown of every term. **Find** lists every term whose name or other forms contain the text you type; if only one matches, its definition opens directly.
- Where a ruling in the Sage Advice Compendium on D&D Beyond clarifies a rule, the definition ends with a short Sage Advice note linking to that ruling. Roll20 asks for confirmation before opening an outside site.

## What it watches

All chat: players, other scripts, and character sheet roll templates, including spell and attack cards. Only visible text counts; HTML tags, button addresses, roll template field names, inline roll formulas and API commands are skipped.

By default a term is detected only when it starts with a capital letter, as the 2024 rules write them ("the Prone condition"). This avoids matches like "prone to anger". The GM can turn this off.

Whispers stay private. Each detected term is stored with who could see the message, and a player's menu only lists terms from messages that player could see. The GM sees all of them.

## For the GM

The GM's menu adds buttons to open the Glossary handout, reload it after editing, and clear the recent-terms list. In the title bar, **?** opens the help handout and the gear opens the configuration menu, which has:

- **Recent hits**: the latest terms detected, each with a button to stop detecting it.
- **Changed**: the terms you have switched from this menu, with buttons to switch them on or off, restore the default setting, or remove them from the list.
- **Capital letters**: the capital-letter rule described above.
- **Player access**: when off, only the GM can use Glossary. Detection continues.
- **Players can share**: adds a Share to chat button to players' definition cards.
- **List sizes**: how many terms the menu and Recent hits show (1 to 25, default 10).
- **Rebuild**: restores the Glossary handout to the default text, after a confirmation. All edits are lost.

Definition cards whispered to the GM have a **Share to chat** button that posts the definition for everyone.

If the Condefinition script is installed, the menu also has a **Conditions** button that runs its report on the selected tokens.

## The Glossary handout

On first run the script creates a GM-only handout named "Glossary". After that the handout is the source of the definitions. Each entry is:

1. A Heading 3 line with the term, and optionally its category in parentheses: `Grappled (Condition)`
2. Optionally, a line of other forms to detect, separated by commas: `Grapple, Grapples`
3. A line reading `on` or `off`: whether the term is detected in chat. If it is missing, the term is on.
4. The definition, up to the next Heading 3. A paragraph starting `Sage Advice:` followed by links is shown as the Sage Advice note.

The script reloads the handout when it changes. If it finds something it can't use (a heading with no text, the same term twice, a form listed under two terms, an entry with no text, or a Sage Advice paragraph with no links), it whispers the GM a list.

Generic terms such as Action, Attack, Creature and Target start off, because they appear in nearly every message. A term that is off still appears in the A–Z list.

**Tip:** every term has its own Heading 3, so you can drag a heading onto the map as a pin. For example, put the Breaking Objects rules beside a heavy door the party may need to batter down.

## Commands

- `!gloss` or `!glossary`: the recent-terms menu
- `!gloss --term Name`: whisper a definition
- `!gloss --index`: the A–Z menu
- `!gloss --find text`: list terms containing the text
- `!gloss --share Name`: post a definition to everyone (GM, or players if sharing is on)
- `!gloss --config`: the configuration menu (GM)
- `!gloss --reload`: re-read the handout (GM)
- `!gloss --clear`: empty the recent-terms history (GM)
- `!gloss --caps on|off`, `--players on|off`, `--playershare on|off`, `--menusize N`, `--hits N`: settings (GM)
- `!gloss --on Name`, `--off Name`, `--reset Name`, `--resetall`, `--remove Name`, `--removeall`: detection changes from the configuration menu (GM)
- `!gloss --rebuild`: restore the handout to the default text, after a confirmation (GM)
- `!gloss --help`: the help handout (GM)

## For Mod scripters

Other scripts can read definitions from the Glossary handout with `Glossary.getTerm(name)`. It returns the term's name, category, definition HTML, whether it is detected in chat, and its Sage Advice links, or `null` if the term isn't in the handout.

```js
if (typeof Glossary !== 'undefined') {
  const t = Glossary.getTerm('Prone');
  if (t) sendChat('', '/w gm ' + t.html);
}
```

## Attribution

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

Sage Advice links point to the Sage Advice Compendium on D&D Beyond. Only the link labels are included in the script; the rulings themselves are not.
