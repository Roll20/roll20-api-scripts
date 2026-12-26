# Condition Tracker Manual Testing

This checklist validates `ConditionTracker.js` in a live Roll20 VTT game before submission.

## Setup

1. Run `npm test`, then `npm run build -- --no-bump` from `ConditionTracker` (plain `npm run build` bumps the patch version first).
2. Paste `ConditionTracker.js` into Roll20 Mod scripts.
3. Restart the API sandbox.
4. Prepare at least two tokens on the active page and add the target token to the Turn Tracker.
5. Open chat as GM and, if possible, as a non-GM player.

## Baseline

1. Restart sandbox.
   - Expected: API console logs readiness. In a game that never had the Mod, the GM gets one welcome message with Menu, Open Wizard, Help and Settings buttons; after that, restarts are quiet.
   - Run `!condition-tracker --config showReadyMessage true` and restart: the GM gets a ready message with Menu, Help, Settings and **Hide at Load** buttons. **Hide at Load** turns it off again.
   - In both Roll20 themes (light and dark), every card is readable.
   - In every card, the buttons are the same size as their neighbours and line up; long labels wrap inside the button.
2. Run `!condition-tracker --help`.
   - Expected: Help is whispered, no token selection is required, and the available translations table is present without a translation-file column.
   - In the Help handout, the Available Translations table has Code, Language and Native name columns; clicking a code switches the language and rebuilds the handout.
3. Confirm all five macros exist: `ConditionTrackerWizard`, `ConditionTrackerMultiTarget`, `ConditionTrackerReportToken`, `ConditionTrackerSaved`, and `ConditionTrackerClassify`.
4. Run `!condition-tracker --reinstall-macro`.
   - Expected: All five macros are recreated and a confirmation whisper is sent to the GM.
5. Confirm the localized help handout exists and opens.
   - Expected: A single `Condition Tracker — Help & Reference` handout is present and reflects the current configured language.
6. Run `!condition-tracker --reinstall-handout`.
   - Expected: The handout is recreated or updated, duplicates are cleaned up if present, and a confirmation whisper is sent to the GM.

## Apply Conditions

1. Run the macro, choose Grappled, choose a source token, then choose a target token.
   - Expected: Target gets the configured marker, a Turn Tracker row appears below target, and public chat announces the application.
2. Run the macro, choose Advantage or Disadvantage, choose who has it, choose who granted it (or None), choose the creature being attacked, choose Every attack, then a duration.
   - Expected: The row reads `<source> has advantage against <target> (<granter>)`, is grouped under the source token row, and the marker is on the source token.
3. Apply Other with `Booming Blade`.
   - Expected: Turn Tracker text is target-first and chat says the source applies the effect to the target.
4. Apply Other with empty text.
   - Expected: GM receives a warning and no row is added.
5. Repeat the exact same source, target, condition, and custom text.
   - Expected: The existing row is replaced (still one row) and its duration restarts.
6. Apply the same condition from a different source.
   - Expected: A separate row is allowed.
7. Run `!condition-tracker --config subjectPromptBypass true`, then launch the prompt UI for Spell, Ability, or Other.
   - Expected: The Subject step is skipped, Subject is treated as None, and the apply flow continues without prompting for a subject token.
8. Run `!condition-tracker --prompt --condition Spell --subjectPromptBypass false`.
   - Expected: The one-off override restores the Subject step for that command even if the saved config bypass is enabled.
9. Run the wizard for Spell, pick a subject, source, and target, then click the details button.
   - Expected: The command shown in the query flow includes `--subject`, and macros created from the apply summary keep it.

## Advantage, Help, and Single-Use Effects

1. Run `!condition-tracker --prompt` and click the **Help** preset, then pick the helper and the creature being attacked.
   - Expected: A row `Next attack vs <target> has advantage — Help (<helper>)` appears under the target with `1×` in the pr column, the marker is on the target, chat announces that the helper grants advantage on the next attack, and the GM summary has a **Mark as Used** button.
2. Click **Mark as Used**.
   - Expected: The row and marker are removed and chat announces the advantage has been used.
3. Apply the Help preset again during the helper's turn and advance the Turn Tracker through a full round.
   - Expected: The row survives the end of the helper's current turn and is removed when the helper's next turn starts.
4. Apply the Help preset twice for the same helper and target.
   - Expected: One row only; no duplicate warning.
5. In the wizard choose Advantage, **Any attacker**, a granter, a target, **Add a reason label** (`Faerie Fire`), **Every attack**, and `10 rounds`.
   - Expected: Row `Attacks vs <target> have advantage — Faerie Fire (<granter>)` under the target with `10` in the pr column and no **Mark as Used** button.
6. Run `!condition-tracker --source <token> --target <same token> --condition Disadvantage --attacker any --reason Dodge --duration Start of source next turn`.
   - Expected: Row `Attacks vs <token> have disadvantage — Dodge` with `⏳` in the pr column.
7. Run `!condition-tracker --source A --target B --condition Grappled --reason Test`.
   - Expected: Warning that `--attacker`, `--once`, and `--reason` are only valid for Advantage and Disadvantage.
8. Run `!condition-tracker --preset help --source @{selected|token_id}` with the helper selected.
   - Expected: The wizard skips straight to **Against whom?**.
9. Check the Turn Tracker pr column renders `1×` and `⏳` legibly and that sorting the tracker does not disturb the rows.

## Custom Conditions and Exhaustion

1. In D&D 5e, run `!condition-tracker --prompt`.
   - Expected: **Deafened** is among the conditions, **Exhaustion** among the custom effects, and a **Custom Conditions** button is at the end.
2. Click **Exhaustion**, then a creature.
   - Expected: The creature gains a level of Exhaustion as a saved effect; no source or duration is asked for.
3. Run `!condition-tracker --custom`, click **Add Condition** and enter `Hunter's Mark`.
   - Expected: Its card opens, with no marker and **Ask each time** as its duration.
4. Use **Change Emoji**, **Pick Marker**, **Default Duration** and **Number of Rounds**.
   - Expected: `--custom edit Hunter's Mark` shows each change.
5. Click **Apply Condition**, then a source and a target.
   - Expected: It is applied without asking for a duration, with its emoji in the row and its marker on the target.
6. Add it as a saved effect, and make a trigger for it with **New Trigger**.
   - Expected: It is offered in both, and the trigger runs when it is applied.
7. Switch `gameSystem` and back, then run `--config reset`.
   - Expected: It is still there, with its marker.
8. Click **Delete Condition** while a creature has it.
   - Expected: It is gone from the wizards; the creature keeps its row and marker until it is removed.
9. Try to add `Prone`, `[Trap]` and an empty name.
   - Expected: A warning each time, and nothing added.

## Removal

1. Run `!condition-tracker --menu remove`.
   - Expected: GM sees remove buttons for active conditions.
2. Click a remove button.
   - Expected: Row is removed, public chat announces removal, and GM receives cleanup details.
3. Confirm a marker remains when another active condition on the same target still uses it.

## Duration

1. Apply `End of target's next turn`.
   - Expected: Condition expires when the target's next tracked turn ends.
2. Apply `End of source's next turn`.
   - Expected: Condition expires when the source's next tracked turn ends.
   - Apply `Start of source's next turn`. Expected: Condition expires as soon as the source's next tracked turn begins.
3. Apply `2 rounds`.
   - Expected: Condition expires after two target turn endings.
4. In the wizard choose **Spell**, then a source and target, and click **Enter effect details (Number of rounds)**. Type a description and `100`.
   - Expected: The effect is applied and its row shows 100 rounds (101 if it is the target's turn).
5. Change Turn Tracker values without advancing the first token.
   - Expected: Duration does not over-trigger.

## HP Cleanup

1. Apply multiple conditions to one target.
2. Set the configured health bar to 0 or below.
   - Expected: A zero-HP prompt appears for the GM instead of silently mutating state.
3. Use a player-controlled target and choose **Remove All Conditions**.
   - Expected: All target conditions are removed, rows are removed, markers are cleaned safely, public removal messages appear, and GM receives cleanup whispers.
4. Use a player-controlled target and choose **Mark as Incapacitated**.
   - Expected: An Incapacitated condition is applied once, inserted into the Turn Tracker, and duplicate Incapacitated applications are prevented.
5. Use an NPC target and choose **Remove from Turn Order**.
   - Expected: The NPC token row is removed from initiative and the GM receives the follow-up move-to-map-layer prompt.
6. Click the move-to-map-layer button for that NPC.
   - Expected: The token moves to the map layer and a confirmation whisper is sent.
7. Change the HP value while it is already 0 or below.
   - Expected: No repeated cleanup noise.
8. Run `!condition-tracker --config moveDefeatedNpcsToMap true`, give an NPC in the Turn Tracker a condition, then set its health bar to 0.
   - Expected: No prompt. The NPC's conditions end, its row leaves the Turn Tracker, it moves to the map layer, and the GM gets a **Defeated** whisper with a **Turn This Off** button.
9. Set a PC's health bar to 0 with the setting still on.
   - Expected: The usual PC prompt; the PC is not moved.
10. Click **Turn This Off**.
    - Expected: `moveDefeatedNpcsToMap` is `false` and the next NPC at 0 HP gets the prompt again.

## Multi-Target Wizard

1. Select two or more named tokens on the board.
2. Run `!condition-tracker --multi-target`.
   - Expected: GM receives a confirmation card listing the selected tokens.
3. Click **Confirm target list**, then choose a condition and duration.
   - Expected: The condition is applied to every token in the list, each with its own chat announcement and GM summary whisper.

## Report Token

1. Select one or more tokens with active conditions on the board.
2. Run `!condition-tracker --report-token`.
   - Expected: GM receives a whisper for each selected token listing conditions applied to that token and conditions sourced by that token.
3. Run the same command with no token selected.
   - Expected: GM receives a warning to select at least one token first.

## Saved Effects

1. Select a token and run `!condition-tracker --saved`.
   - Expected: Saved-effects card opens for that token, with an **Add Saved Effect** action.
2. Run `!condition-tracker --saved add` and create one `public`, one `masked`, and one `gm` effect.
   - Expected: Each effect is stored and shown with the correct visibility label.
3. Promote the `public` effect with `!condition-tracker --saved promote <id> --visibility public`.
   - Expected: A visible Turn Tracker row is added and normal apply messaging appears.
4. Promote the `masked` effect with `!condition-tracker --saved promote <id> --visibility masked`.
   - Expected: A visible row uses the masked/public label while full details remain in GM-only summaries.
5. Promote the `gm` effect with `!condition-tracker --saved promote <id> --visibility gm`.
   - Expected: No Turn Tracker row is created; GM receives confirmation that GM-only tracking is active.
6. Advance initiative until the affected token reaches top of order.
   - Expected: GM reminder whisper appears for `gm`/`masked` effects with action buttons.
7. Use snooze actions (turn, rounds, combat), then advance turns.
   - Expected: Reminders are suppressed for the selected scope and resume when scope expires or snooze is cleared.
8. Delete a token that has only token-scoped saved effects and no active tracked conditions.
   - Expected: Its saved effects end immediately. Effects on its character stay.

## Persistent Saved Effects

1. Add a saved effect to a player character's token without `--scope`.
   - Expected: The card shows it on the character. On an NPC's token it is on the token.
2. With combat running, add a public effect to a creature in the Turn Tracker.
   - Expected: A row appears under the creature and the GM is whispered a summary of the rows added.
3. Empty the Turn Tracker, then add the creatures back.
   - Expected: The rows leave with the combat and come back; the effect is unchanged. Rerolling initiative keeps one row per effect and token.
4. Delete a saved effect's row by hand, change the Turn Tracker, then run `--saved sync`.
   - Expected: The row stays away for the combat until Sync brings it back. No end trigger runs.
5. Drop a character's token on another page and add it to the Turn Tracker.
   - Expected: The character's effect comes with it.
6. Add an effect with `--outside on --marker <marker>` outside combat.
   - Expected: The marker goes on the token and comes off when the effect ends. A condition that uses the same marker keeps it.
7. Add a GM-only effect with a marker.
   - Expected: No row and no marker.
8. In D&D 5e, add Exhaustion twice, then use `--saved level <id> -1` and `0`.
   - Expected: One record, level 1 then 2, then 1; the row and a numbered marker show the level; the card shows the 2024 rules. Level 0 ends it as recovered.
9. Set `--config exhaustionRules 2014`, then `homebrew` with `--config exhaustionHomebrew "Level {level}: ..."`.
   - Expected: The card shows the matching rules.
10. Restart the sandbox during combat.
    - Expected: Still one row per effect and token.

## Triggers

1. Install, then open the **Condition Tracker: Triggers** handout.
   - Expected: GM-only, with commented-out examples that do nothing.
2. Run `!condition-tracker --triggers`, add a trigger for Prone with a start and an end line (for example `!token-mod --api-as {gm} --ids {target.token} --set tooltip|Prone`).
   - Expected: The lines appear in the handout; applying and removing Prone runs them, with the placeholders filled in.
3. Use **Test** on a selected token.
   - Expected: The commands run on that token and the GM sees what was sent.
4. Add `[Spell: Bless]` lines that tick Bless with ChatSetAttr, then cast Bless twice on one creature and end them one at a time.
   - Expected: The box is ticked once and unticked when the second ends (`triggersLastOut`).
5. Write a line that is not a trigger, an unknown condition and a chat line (not `!`).
   - Expected: The GM is told each line and why it was not read.
6. Share the handout with players.
   - Expected: It is not read, and the GM is told why. Unshare it and the triggers work again.
7. Delete a token with a condition whose end line needs `{target.token}`.
   - Expected: That line is skipped and the GM is told; lines using `{target.char}` still run.
8. Write a trigger that applies a condition which triggers again, in a loop.
   - Expected: The chain stops after 3 steps and the GM is told once.
9. Run `--config triggers off`.
   - Expected: Nothing runs until it is turned on again.

## Config and Cleanup

1. Run `!condition-tracker --config`.
   - Expected: Current settings and marker mappings are shown.
2. Run `!condition-tracker --config useMarkers false` and apply a condition.
   - Expected: No marker is added.
3. Run `!condition-tracker --config icons true` and apply a condition.
   - Expected: Chat and Turn Tracker output include simple icon prefixes.
4. Run `!condition-tracker --config healthBar bar2_value`.
   - Expected: HP cleanup uses `bar2_value`.
5. Run `!condition-tracker --config language fr`.
   - Expected: Confirmation whisper is sent in French; subsequent messages arrive in French.
6. Run `!condition-tracker --config language en`.
   - Expected: The language is accepted and saved as `en-US`.
7. Run `!condition-tracker --config language zh`.
   - Expected: The language is accepted and saved as `zh-TW`; help/menu/handout text uses Traditional Chinese.
8. Run `!condition-tracker --config language pt`.
   - Expected: The language is accepted and saved as `pt-PT`.
9. Run `!condition-tracker --config language he`.
   - Expected: Chat/help output uses Hebrew labels and right-to-left layout; commands such as `!condition-tracker --menu` read left to right.
10. Open the generated handout after switching to Hebrew.
    - Expected: The handout uses right-to-left layout, options inside sentences (such as `--classify auto`) show their `--` before the word, and the translations list shows accessible flag images.
11. Run `!condition-tracker --config language made-up-locale`.
    - Expected: A warning is whispered with the same two-column available-translations table used by help.
12. Run `!condition-tracker --config language en-US` to restore defaults.
13. Apply a condition with `--lang fr` appended.

- Expected: Two public announcements appear — one in English and one in French.

14. Run `!condition-tracker --config reset` after changing multiple settings.

- Expected: Config values and marker mappings return to defaults, and the help handout is regenerated in the default language.

15. Delete a source or target token with active tracked conditions.

- Expected: Related active conditions are removed immediately and corresponding custom Turn Tracker rows disappear without running cleanup.

16. Manually delete a custom Condition Tracker row from the Turn Tracker without using the remove menu, then cause a turn-order change.

- Expected: The stale state entry is reconciled automatically, its marker is cleaned up when safe, and the removal menu no longer lists the missing row.

17. Run `!condition-tracker --cleanup` after deletion.

- Expected: No additional stale entries remain for the deleted token; summary should not report newly discovered orphaned conditions from that deletion.

## Permissions

1. Run apply, remove, cleanup, and config commands as a non-GM.
   - Expected: Access denied whisper.
2. Run help as a non-GM.
   - Expected: Help is whispered.
