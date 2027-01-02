# SwapTokenPositions — Mod File Map

A quick reference for where to find each feature in the source.

| Task                                       | File               | Key function                                                 |
| ------------------------------------------ | ------------------ | ------------------------------------------------------------ |
| Startup                                    | `src/index.js`     | `start`                                                      |
| Handle chat input                          | `src/commands.js`  | `handleInput`                                                |
| GM commands                                | `src/commands.js`  | `GM_COMMANDS`, `handleManagement`                            |
| Swap command and `--save`                  | `src/commands.js`  | `handleSwap`, `saveLook`, `savePreset`                       |
| Who may swap by name or ID                 | `src/commands.js`  | `findTokens`                                                 |
| Read options                               | `src/parsers.js`   | `parseWordFlag`, `parseFreeStringFlag`, `parseCommaListFlag` |
| Look of a swap, presets, version 1 options | `src/config.js`    | `buildSwapConfig`                                            |
| Find the tokens                            | `src/swap.js`      | `getSelectedTokens`, `resolveExplicitTokenPair`              |
| Move the tokens                            | `src/swap.js`      | `executeSwapPipeline`, `performSwap`                         |
| Roll20 effects                             | `src/effects.js`   | `spawnPointFx`, `spawnTravelFx`                              |
| Settings and state                         | `src/state.js`     | `initialiseState`, `setSetting`, `findBadSettings`           |
| One-Click useroptions                      | `src/state.js`     | `applyGlobalConfig`                                          |
| Menu, settings and help cards              | `src/menu.js`      | `showMenu`, `showSettings`, `showHelp`                       |
| Welcome and ready cards                    | `src/ready.js`     | `sendStartMessage`                                           |
| Chat cards and buttons                     | `src/chat.js`      | `whisper`, `whisperLine`, `buildButton`                      |
| Aligned button grids and rows              | `src/buttons.js`   | `alignedGrid`, `alignedRows`                                 |
| Help and Command Deck                      | `src/journals.js`  | `buildHelpHtml`, `buildDeckHtml`, `installHandouts`          |
| Handout names and links                    | `src/handouts.js`  | `handoutName`, `findHandout`, `handoutTarget`                |
| Translations                               | `src/i18n.js`      | `t`, `tRaw`, `keepCodeLtr`                                   |
| Effects, presets, defaults, colours        | `src/constants.js` | `FX_PRESETS`, `DEFAULT_SETTINGS`                             |
