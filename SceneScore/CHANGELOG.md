# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

First release, as 1.0.0: music and sounds from what happens in the game.

### Added

- **Playlists** of Syrinscape moods and elements, Roll20 Jukebox tracks and YouTube videos and playlists. Each sound has its own volume, a delay, and Play once or Loop. A playlist is background music or an effect, and plays all its sounds or one at random.
- **A volume for each source**: how loud Syrinscape, the Jukebox and YouTube each are for everyone, from the menu or the extension’s panel.
- **14 kinds of trigger**: the players' page, a split party's page, the turn tracker, a creature's turn, areas, new rounds, 0 HP, healing from 0 HP, damage, natural 20s and 1s, chat text and doors. Each can have a chance, a wait and a page.
- Background music has an order of priority, and goes back to what was playing when a trigger ends.
- **SceneScore for Roll20** browser extension support: Syrinscape and YouTube play inside Roll20 for everyone who joins, and the GM has a panel with everything in it. Players without it get a link.
- **SceneScore - Soundboard** handout, with a button for each playlist or the GM's own groups of buttons.
- **Export and import** through a handout, to use playlists, triggers and soundboard groups in another game.
- **SceneScore - Help** handout.
- **API for other Mods**: `globalThis.SceneScore` with `play`, `stop`, `stopAll`, `list` and `isReady`.
- Cards and handouts in 24 languages, marked for Mod Panel for Roll20 and readable in Roll20's light and dark themes.
