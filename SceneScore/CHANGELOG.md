# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2027-01-02

Four sound channels, so that each listener can set how loud music, ambience, effects and voices are for them.

### Added

- **Channels**: each sound is on the Music, Ambience, Effects or Voice channel, which the GM can change on the playlist's card. Sounds in background playlists start on Music, and sounds in effect playlists on Effects. With version 1.2.0 of the extension, each listener can set how loud each channel is for them.
- Every voice recording of Parley is on the Voice channel, also when it is in no playlist. Parley is a separate, optional Roll20 Mod that the GM adds to the game. It is not a browser extension. This needs a version of Parley that lists its voices. A channel the GM chooses for the sound still comes first.
- The Help handout says what to do if YouTube shows adverts to someone with YouTube Premium.

### Fixed

- In Hebrew, chat cards and messages run right to left, as the handouts do, and commands and code stay left to right.
- `!scenescore set language` refuses words that are not languages, such as `constructor`.

## [1.1.0] - 2027-01-02

Room for bigger games, with more playlists and triggers.

### Changed

- **Room for bigger games**: a game can now hold 250 playlists (it was 100) and 500 triggers (it was 200).
- The playlists in a game can hold 2000 sounds in total, so that a big game still saves and loads well. A game that already has more keeps them all.
- A long list of playlists or triggers is shown 50 at a time in chat, with buttons for the rest.

## [1.0.0] - 2026-12-26

First release: music and sounds from what happens in the game.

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
