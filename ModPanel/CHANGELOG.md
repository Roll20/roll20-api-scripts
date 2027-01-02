# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2027-01-02

Hebrew cards read the right way round.

### Fixed

- In Hebrew, chat cards and messages run right to left, as the Help handout does, and commands and code stay left to right.
- `!modpanel set language` refuses words that are not languages, such as `constructor`.

## [1.0.0] - 2026-12-26

First release: the companion Mod to the Mod Panel for Roll20 browser extension.

### Added

- **Test cards** (`!modpanel test`), whispered to whoever asks: a three-step wizard whose cards share one key (with Cancel), a status card that refreshes in place, notes that stack, two unmarked whispers from a second sender for the extension's any-Mod setting and sender lists, and a public message, which stays in chat unless the extension is set to include Mods' public messages. Players can send them to themselves while **Players may send test cards** is on (the default).
- **API for other Mods**: `globalThis.ModPanel` with `version`, `MARKER_PREFIX` and `tag(mod, key, title)`, which returns the hidden marker span with `mod` and `key` cleaned to letters, digits, `-` and `_`, and the title made safe (no `|`, HTML escaped, no inline rolls, links or italics).
- ModPanel's own cards (menu, settings, help, ready card and notices) carry its marker, so its menu and settings replace themselves in the panel.
- **ModPanel - Help** handout (GM only): what the extension does, how to install and use it, how Mod authors mark their cards (with a fallback helper for Mods that run without ModPanel), a short privacy note, commands, settings, and a Languages table whose codes switch the language.
- Settings card with aligned buttons; **Show the ready message at load** (off by default) with a welcome card on first install; One-Click settings for the language, player test cards and the ready message.
- Cards and handout in 24 languages, in the house look shared by MidNiteShadow7's Mods, readable in Roll20's light and dark themes, with the ModPanel icon in every card's header and as the Help handout's journal icon.
