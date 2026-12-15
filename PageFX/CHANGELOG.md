# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/). From 2.0.0 this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html); Ada Lindberg's 1.x releases used two-part numbers.

## [2.1.0] - 2026-12-13

Beam-like effects can be aimed at tokens, areas and players, a reticle token marks where new effects go, and PageFX gets the house look shared by MidNiteShadow7's Mods.

### Added

- **Aiming**: a beam-like layer can end at a chosen token, anywhere in a chosen token's Aura 1, at the nearest player token, or at the token that set off one of the effect's triggers (`!pagefx target token|area <id> | nearest | trigger | none`, and **Aim at a token** and **Aim** buttons on the effect card). When the target is not on the page the layer uses its direction. Other Mods can call `PageFX.setTarget()` or pass a `target` to `PageFX.create()`.
- **Reticle anchors**: `!pagefx create` (or **New effect**) with nothing selected puts a reticle token on the GM layer in the middle of the GM's page, and `!pagefx icon` (**Reticle image** on the card) gives effect tokens the reticle.
- A welcome card on the first install, and a **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click checkbox) for a ready card with Menu, Help, Settings and Hide at load buttons at each sandbox start.
- Language buttons in the Help handout: click a code in the Languages table to switch language.
- The Help handout and README link the how-to video and the [recipes folder](recipes/README.md): ready-made effects grouped by setting (fantasy, science fiction, horror and modern), and a guide to effects that cross the map.

### Changed

- Chat cards and handouts use the shared dark-slate layout with PageFX's violet accent, and every card header shows the PageFX icon.
- Buttons line up: menu buttons sit in equal columns of the same height (a lone button takes the whole row), each setting's button is the same width at the right-hand edge, and long words wrap inside a button instead of widening it or being cut short. The buttons of a card share one height, set by its longest label. The Command Deck and the language codes in the Help handout follow suit.
- Confirmations are short one-line messages, and the spawn-limit and "cannot run" notices use the warning box.
- The start-up card no longer appears at every sandbox start (see Show the ready message at load). Version 1 tokens taken over are still reported.
- The Languages tables list Code, Language and Native name, in that order.

### Fixed

- The One-Click library and the Command Deck listed the Mod as "Page FX" (a name kept from version 1.0); it is PageFX everywhere now. The library's description is brought up to date with 2.1.0.
- The in-game Help handout did not mention the recipes folder.
- The One-Click library's Language option said `!pagefx set language` lists the language codes; it does not. It now points to the Languages table in the Help handout.
- `!pagefx constructor`, or another word every JavaScript object knows, resumed every effect; it is now an unknown command.
- Those words were also taken for token IDs, so `!pagefx off --ids __proto__` could change an object every Mod in the game shares. They are now refused, in commands and in the PageFX object other Mods use.
- In Hebrew, chat cards, one-line messages, warnings and errors now read from right to left, as the handouts did, with values and buttons on the left. Before, sentences mixing Hebrew with numbers or English came out in the wrong order. Commands and English in the text, in chat and in the handouts, stay left to right. Translated words in a command, such as `<across>` and `<down>`, now stay in the order you type them.
- A trigger added to several effects at once with `area=selected` now watches the selected token's area in all of them. Before, if that token was itself one of the effects, the ones after it watched their own areas instead.
- `!pagefx set language` with a language PageFX does not have switched the game to English. It is now refused, and the language stays as it was.
- Some text was still in English in every language: the words in the command syntax (such as `<radius>` and `[name]`) in the help card and Help handout, and the Command Deck's name under its heading. They are now translated; the words you type stay the same.
- The translations in all 23 languages were read through and corrected: wrong words for firing an effect (several read as shooting, summoning or executing), aiming, spawning and the Command Deck, Help handout paragraphs that read word for word from English, and the same thing called by different names. Labels too long for a narrow button were shortened.
- Each language now uses the same word for token, Command Deck, handout and GM as the other Mods do. For example, Finnish and Turkish now say token, Afrikaans, Danish and Dutch say GM, German and Dutch call it the Command Deck, and Spanish handouts are documentos. Handout names in the Journal are unchanged.
- A long word in a narrow button, such as a Hungarian preset name, broke in the middle. Such a label is now drawn a little smaller so the word stays whole.
- An error from Roll20 while PageFX checked which pages players are on stopped its regular check for the rest of the session. It is now logged, and the check carries on.

## [2.0.0] - 2026-11-07

A full rewrite by MidNiteShadow7 of Ada Lindberg's PageFX 1.3, which had not changed since 2017. Version 1 tokens keep working, and `!pageFX on` and `!pageFX off` still work.

### Added

- **Chat menus**: a main menu of the effects on your page, a card per effect with buttons for every setting, a presets card, settings and status.
- Effects made from any token: `create`, `preset`, `fx`, `interval`, `direction`, `area`, `name`, `delete`, and no-effect areas with `null create`.
- **Layers**: one effect can spawn several things, each with its own timing.
- Built-in FX in any type and colour, saved custom FX, and custom FX definitions pasted as JSON. Missing values in a definition are filled in, and PageFX saves its definitions as its own custom FX so Jumpgate draws them in colour.
- **Per-effect on/off, pause and intensity**, plus pause all, resume all and global intensity.
- **23 presets** in four packs: weather, fire and heat, water, and magic. Other Mods can add more.
- **Triggers**: start, stop, switch, fire or burst an effect each round or on a round, on a token's turn, or when a token enters or leaves an area, for player tokens, any token or named tokens, once or every time.
- **GM Page Preview** setting: also run effects on the page a GM is looking at.
- **PageFX - Help** and **PageFX - Command Deck** handouts, in 24 languages, and a Language option on the Mod's settings page.
- Commands from other Mods are accepted, and a public API: `start`, `stop`, `pause`, `resume`, `setIntensity`, `fire`, `create`, `remove`, `getEffect`, `listEffects`, `isRunning`, `registerPreset`, `listPresets` and `checkToken`, alongside version 1's functions.
- `status`, `rescan` (take over copied tokens and forget deleted ones) and `journal rebuild`.

### Changed

- The main command is `!pagefx` (`!page-fx` too). `!pageFX on` and `!pageFX off` now resume and pause every effect.
- Settings live in `state.PageFX`, keyed by the effect token's ID. Version 1 tokens are taken over on the first start; their GM Notes, bars and interdiction marker drive them until they are changed from chat.
- Random points are spread evenly over the area, where version 1 bunched them towards the middle.

### Fixed

- **Effects only ran on the page with the player ribbon.** Players moved to their own page (split party) saw nothing, because effects were spawned without a page and only ribbon-page tokens were started. Effects now run on every page with players on it, each drawn on its own page.
- The area and page edges were worked out from the ribbon page, not the effect's own page.
- Aura radii assumed 70 px cells (`radius × 70 / scale`), so areas were wrong on pages with a different snapping increment.
- A NullFX area grew or shrank with the size of the PageFX token being checked, not its own.
- Saved custom FX were spawned twice each time.
- A `random` direction never worked for saved beam-like custom FX.
- Bar values were used as text in the interval maths.
- Moving or selecting a PageFX token restarted its timer.
- Effects did not start when the sandbox started, only when the ribbon next moved.
- A debug message was logged on every beam spawn.
- Errors, such as a saved FX that could not be found, only reached the API console; the GM is now told.
- Effects had no limit, which made games lag with fast effects. Each page now gets at most 30 spawns a second (a setting).

## [1.3] - 2017-05-16

By Ada Lindberg.

### Changed

- A PageFX token's Bar 1 value and max set a range, and each wait between spawns is picked at random from it.

## [1.2] - 2016-06-24

By Ada Lindberg.

### Added

- Beam-like effects can fire in a random direction (`random` in Bar 2).
- Saved custom FX can be beam-like.

## [1.1] - 2016-05-03

By Ada Lindberg.

### Added

- Saved custom FX and custom FX definitions in a token's GM Notes.
- **NullFX** areas: tokens named NullFX, where no effect spawns.

## [1.0] - 2016-04-17

By Ada Lindberg. The first release.

### Added

- A token named PageFX spawns the built-in effect in its GM Notes at random points within its Aura 1, every Bar 1 milliseconds, on the page with the player ribbon. Beam-like effects take their end point from Bar 2. The interdiction marker turns an effect off, and `!pageFX on` and `!pageFX off` start and stop them all.
