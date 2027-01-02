# SwapTokenPositions — Testing

## Unit Tests

```bash
npm test
npm run coverage
```

The tests load the built `SwapTokenPositions.js` into a small Roll20 stand-in (`tests/roll20-stub.mjs`), so build first.

## Manual Checks in Roll20

Status for 2.2.0: **not yet run in a live game.**

You need a page with two named tokens, a third token on another page, one GM and one player. Paste `SwapTokenPositions.js` into the API Scripts screen and save.

### Start-up

- [ ] First start: one welcome card with Menu, Command Deck, Help and Settings. The two handouts are in the Journal.
- [ ] Restart the sandbox: no card.
- [ ] Turn on **Show the ready message at load**, restart: one ready card. **Hide at load** turns it off; restart: no card.
- [ ] Upgrade a game running 2.1.0 with saved settings: the settings are kept.
- [ ] Change an option on the Mod's page in the API Scripts screen: it is applied after the restart.

### Swaps

- [ ] `!swap-tokens` with two tokens selected swaps them; with none, one or three it says how many are selected.
- [ ] Two tokens on different pages (by ID) are refused.
- [ ] Every preset button in the menu, and **Swap instantly**.
- [ ] `--preset transport`: the player does not see the tokens move, and both come back to their own layer.
- [ ] `--preset transport --destination-delay 5`, then delete one token while both are hidden: the other comes back.
- [ ] `--travel-time 2`: the tokens glide for about two seconds.
- [ ] `--travel-time 11`, `--travel-time -1` and `--origin-fx wrong` each give an error.
- [ ] `--mode beams`, `--beam-fx beam-fire`, `--burst-fx burst-holy` and `--duration 2` work with a reminder.

### Names, players and the macro

- [ ] `--token1 "Name A" --token2 "Name B"` works for the GM, and is refused for a player at first.
- [ ] After `--token-input-access selected-users` and `--token-input-users "Player"`, that player can do it and another cannot.
- [ ] `--install-macro`: the player sees the macro. A second run says it exists.
- [ ] As a player, `--menu` and `--help` leave out the GM's parts, and `--settings` is refused.

### Settings and looks

- [ ] Every button on the settings card changes its setting and shows the card again.
- [ ] `--save --preset portal` with nothing selected, then `!swap-tokens`: the portal look.
- [ ] `--reset-settings` puts everything back.
- [ ] Cards and handouts in light and dark mode.
- [ ] German, Hebrew and Japanese: cards and both handouts, no word broken in a button, Hebrew right to left.
