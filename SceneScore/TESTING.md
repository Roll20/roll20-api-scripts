# SceneScore: testing

## Automated tests

```bash
npm run build -- --no-bump
npm test
```

The extension's `npm run test:browser` runs this Mod's built file with the real extension in Chromium.

## Checks in a live game

Use a copy of a game with nobody else online: sounds are heard by everyone.

1. Type `!scenescore`: the menu opens. Open Help from its link and switch to German, Hebrew and Japanese, then back.
2. Make a background playlist with a Jukebox track. Play it, change its volume, stop it.
3. Type `!scenescore volume` and turn the Jukebox down: the playing track gets quieter at once. Do the same with YouTube while a video plays.
4. Give a second sound a delay of 5 seconds: it starts 5 seconds after the first. Stop the playlist before then: it never starts.
5. With the extension and a Syrinscape token, add a mood and a one-shot. Both are heard inside Roll20 with Syrinscape's player out of sight.
6. Add a YouTube video: it plays in a small box that stays in view.
7. Add each kind of trigger and cause it. For damage, change the bar by hand and with TokenMod.
8. Move the players' ribbon between two pages with music: each plays its own, and a page with none is silent.
9. Open and close the turn tracker: combat music starts, then the page's music comes back.
10. As a player with the extension, click Join audio: everything is heard. Without it, click the link in chat.
11. Open the Soundboard handout and click its buttons. Make a group of your own: the handout changes.
12. Export, then import in another game: playlists, triggers and groups arrive. Import again: nothing is added twice.
13. Restart the sandbox: the music carries on or starts afresh, and no effect plays.
