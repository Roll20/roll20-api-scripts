# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

TaskAutomation gets the house look shared by MidNiteShadow7's Mods: an optional ready message and the Mod icon on every chat card.

### Added

- **Ready message**: a new setting, **Show the ready message at load** (`showReadyMessage`, off by default, also a checkbox on the Mod page), whispers the GM a card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts. The first-install card now has Menu, Templates, Help and Settings buttons. With the setting off, a restart is quiet unless something was recovered or missed, which is still reported.
- The TaskAutomation icon in the header of every chat card. The handouts show it once, as their journal avatar.
- The how-to video in the README.

### Changed

- Buttons line up: every button in a chat card or handout has the same fixed width, and buttons in one group share one height, so a long label wraps inside its button instead of widening it. Menus and action buttons sit in grids of equal columns; lists keep their buttons in straight columns on the right; the Dashboard's action buttons stack in one column. The list cards use **Show**, **Inspect** and **Remove** in place of the ⋯ and × symbols.
- Chat cards and handouts use the dark slate colours shared by MidNiteShadow7's Mods, keeping TaskAutomation's amber accent.
- The code was tidied after a SonarQube scan: long functions are split into small ones, with no change in behaviour.
- The Mod's `script.json` lists each object field it reads and changes, in place of whole object types.
- Repairing the dashboard handout no longer passes an argument that `markDirty` ignored.

### Fixed

- The **Open Dashboard** links in the menu and `dashboard open` are now buttons, so they read well in Roll20's light and dark themes.
- `config set language` refuses names built into JavaScript, such as `constructor`. They were accepted as a language.
- Names built into JavaScript, such as `constructor`, `toString` and `__proto__`, are treated like any other unknown name in every command and in imported tasks. They could start a run with a parameter the task does not have, publish a step of an unknown type, pause or remove a schedule that does not exist, or end in "Something went wrong". Tasks, steps and other things with an ID can no longer use them, and the JSON Schema for editors (`schema/task-definition.schema.json`) refuses them too.
- Importing a task whose `triggers` is not a list names the problem. It said "Something went wrong". A target's alternate `ids`, and `from` in a parallel step's merge rules, are checked too; a wrong value there was accepted and failed later.
- A draft holding a step with a wrong kind of `steps` or `branches` can still be shown and put right, and `definition trigger add` refuses anything that is not a JSON object. Both could end in "Something went wrong".
- `schedule add` refuses a `--bind` name the task does not have, as `instance start` does. It was ignored, so a mistyped name made a schedule without those targets.
- A number parameter left empty (`--param n=`) is refused. It was taken as 0.
- The **Next** button of `instance list` keeps the `--status` and `--definition` filters, so the next page belongs to the same list. There is now a **Previous** button too.

## [1.0.0] - 2026-11-02

First release, by MidNiteShadow7.

### Added

- Tasks described as validated JSON, with drafts, numbered published revisions, import/export (including in parts), cloning, archiving and permanent deletion with a confirmation. Runs keep the revision they started with.
- Steps: waits for a duration or until a time, waits for events with a timeout, conditions, counted, `while`, `until` and GM-approved `forever` loops, calls to other tasks (awaited or detached), parallel branches joined by `all`, `anySuccess` or `race` with explicit merge rules, variables, signals and `stop`.
- Actions: chat (say, emote, describe, whisper, GM commands), token properties, multi-sided token sides, status markers (with counters), attributes (set, adjust, read; optional sheet workers), pings, visual effects, jukebox play/stop/volume, starting, pausing and cancelling other runs, commands to other Mods and trusted Mod adapters.
- Triggers: buttons and commands, one-off times, fixed-rate and fixed-delay intervals, daily and weekly times at a fixed UTC offset, token, attribute, turn order, turn tracker, player page and player presence events, task lifecycle events, signals and opt-in chat, with cooldown, debounce, burst caps and per-object coalescing.
- One timer for all work, with bounded draining; an idle game has no timer.
- Restart recovery: runs carry on from their saved step, interrupted actions are confirmed or sent for review instead of being repeated, observation gaps are recorded, and one summary is whispered.
- Missed-work handling with `skip`, `runOnce`, `catchUpBounded`, `review` and `expire`, counted without replaying every missed time, and incidents with previews and single-use confirmations.
- Concurrency policies (`allow`, `skipIfRunning`, `queue`, `replace`), a circuit breaker, ancestry limits and an emergency stop.
- A GM-only dashboard handout with pause, resume, cancel, decision and recovery buttons; an optional player view; a GM-only Help handout.
- GM-only by default; tasks can be shared with listed players, who can only use them on tokens they control.
- `TaskAutomation.registerAdapter`, `registerAction`, `registerTrigger`, `emit`, `signal` and `start` for other Mods, with a reference adapter.
- Seven worked examples plus the montage as templates and JSON files, a JSON Schema, and guides for authoring, operations and adapters.
