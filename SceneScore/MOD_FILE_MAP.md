# SceneScore: file map

| File                                             | What it holds                                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `SceneScore.js`, `1.0.0/SceneScore.js`           | The built Mod. Generated: do not edit.                                                    |
| `script.json`                                    | Roll20 One-Click details.                                                                 |
| `src/index.js`                                   | Start-up, chat messages and the public `SceneScore` object.                               |
| `src/constants.js`                               | Names, limits, settings, the command list and colours.                                    |
| `src/state.js`                                   | `state.SceneScore`: settings, playlists, triggers, soundboard groups and what is playing. |
| `src/commands.js`                                | `!scenescore` and its sub-commands, and the extension’s `ext` messages.                   |
| `src/menu.js`                                    | The GM’s chat cards.                                                                      |
| `src/playlists.js`                               | Playlists and their sounds, as data.                                                      |
| `src/triggers.js`                                | Triggers as data: adding, describing, and which tokens they are about.                    |
| `src/events.js`                                  | Turns Roll20’s events into triggers.                                                      |
| `src/conductor.js`                               | Decides which playlist plays.                                                             |
| `src/player.js`                                  | Starts, delays and stops sounds, and keeps the list of what is playing.                   |
| `src/signals.js`                                 | The hidden messages to the extension.                                                     |
| `src/channels.js`                                | The channel of each sound, and telling the extensions about them.                         |
| `src/panel.js`                                   | Sends the extension’s panel its data.                                                     |
| `src/soundboard.js`                              | The Soundboard handout and its groups.                                                    |
| `src/transfer.js`                                | Export and import.                                                                        |
| `src/help.js`                                    | The Help handout.                                                                         |
| `src/handouts.js`                                | The handouts’ shared look, and saving them.                                               |
| `src/ready.js`                                   | The welcome and ready cards.                                                              |
| `src/chat.js`, `src/buttons.js`, `src/marker.js` | Cards, aligned buttons and the Mod Panel marker.                                          |
| `src/text.js`, `src/i18n.js`, `src/locales/`     | Translations. `locale/en-US.js` is the source.                                            |
| `src/utils.js`                                   | Small helpers.                                                                            |
| `scripts/`                                       | Build, version, coverage and translation tools.                                           |
| `tests/roll20-stub.mjs`                          | A stand-in for the Roll20 sandbox, with a clock that tests move.                          |
| `tests/scenescore.test.mjs`                      | The Mod’s tests.                                                                          |
| `tests/coverage.test.mjs`                        | Tests of the coverage tool.                                                               |
