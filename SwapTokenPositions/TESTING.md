# SwapTokenPositions — Testing

## Unit Tests

```bash
npm test
npm run coverage
```

The tests load the built `SwapTokenPositions.js` into a small Roll20 stand-in (`tests/roll20-stub.mjs`), so build first.

## Manual Checks in Roll20

Status for 2.2.0: **run in a live game on 2 January 2027, with a GM and one player.** Every check below passed, except where a note says otherwise. The hidden swaps, and deleting a token during one, were checked again after their last fix; the other checks were run on the build before it.

- **Simulated:** the options on the Mod's page in the API Scripts screen. A temporary script supplied their values. The real page needs a one-click install, so it is not tested.
- **Not tested:** access for a second player, because only one player was there. The same player was refused before being listed and after being removed.

You need a page with two named tokens, a third token on another page, one GM and one player. Paste `SwapTokenPositions.js` into the API Scripts screen and save.

### Start-up

- [x] First start: one welcome card with Menu, Command Deck, Help and Settings. The two handouts are in the Journal.
- [x] Restart the sandbox: no card.
- [x] Turn on **Show the ready message at load**, restart: one ready card. **Hide at load** turns it off; restart: no card.
- [x] Upgrade a game running 2.1.0 with saved settings: the settings are kept.
- [ ] Change an option on the Mod's page in the API Scripts screen: it is applied after the restart. _(Simulated only.)_

### Swaps

- [x] `!swap-tokens` with two tokens selected swaps them; with none, one or three it says how many are selected.
- [x] Two tokens on different pages (by ID) are refused.
- [x] Every preset button in the menu, and **Swap instantly**.
- [x] `--preset transport`, and `--travel-mode invisible` with nothing else: on the player's screen the tokens vanish and appear in their new places. They never come back in their old places or slide. Both come back to their own layer.
- [x] `--travel-mode invisible --destination-delay 3`, then delete one token while both are hidden: the other comes back.
- [x] `--travel-time 2`: the tokens glide for about two seconds.
- [x] `--travel-time 11`, `--travel-time -1` and `--origin-fx wrong` each give an error.
- [x] `--mode beams`, `--beam-fx beam-fire`, `--burst-fx burst-holy` and `--duration 2` work with a reminder.

### Names, players and the macro

- [x] `--token1 "Name A" --token2 "Name B"` works for the GM, and is refused for a player at first.
- [x] After `--token-input-access selected-users` and `--token-input-users "Player"`, that player can do it and another cannot. _(The other player is not tested.)_
- [x] `--install-macro`: the player sees the macro. A second run says it exists.
- [x] As a player, `--menu` and `--help` leave out the GM's parts, and `--settings` is refused.

### Settings and looks

- [x] Every button on the settings card changes its setting and shows the card again.
- [x] **Use a preset** on the settings card and the Command Deck, with none, one and two tokens selected: the preset is saved and nothing moves.
- [x] Delete one token during a visible glide, and during a hidden swap: the other goes back to where it started, on its own layer.
- [x] `--save --preset portal` with nothing selected, then `!swap-tokens`: the portal look.
- [x] `--reset-settings` puts everything back.
- [x] Cards and handouts in light and dark mode.
- [x] German, Hebrew and Japanese: cards and both handouts, no word broken in a button, Hebrew right to left.
