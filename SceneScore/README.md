# SceneScore

SceneScore plays music and sound effects from what happens in your game, such as the players moving to a page, combat starting or a creature dropping to 0 HP. You put sounds into playlists, then choose what plays each playlist.

Roll20 Jukebox tracks need only this Mod. Syrinscape and YouTube also need the SceneScore for Roll20 browser extension, and Syrinscape needs your own Syrinscape account.

SceneScore is unofficial. It is not made or supported by Roll20, Syrinscape or YouTube.

## How-to video

[![SceneScore how-to video](https://img.youtube.com/vi/RZ2sVxhoYJg/hqdefault.jpg)](https://youtu.be/RZ2sVxhoYJg)

[Watch the SceneScore how-to video on YouTube](https://youtu.be/RZ2sVxhoYJg) (10:58). It shows Mod version 1.0.0 with version 1.1.0 of the extension.

## Getting started

1. Add **SceneScore** from the Mod Library, or paste `SceneScore.js` into a new Mod script. On first start it whispers the GM a welcome card and makes two GM-only handouts: **SceneScore - Help** and **SceneScore - Soundboard**.
2. For Syrinscape or YouTube, install the [SceneScore for Roll20](https://midniteshadow.online/projects/roll20-mods/scenescore/) extension, then open this game again.
3. Click the SceneScore button at the top of Roll20’s sidebar and agree to the notice.
4. For Syrinscape, open the extension’s options and save your Syrinscape token there. Never put the token in Roll20.
5. On the Audio tab, click Join audio to hear the sound yourself.
6. Make a playlist, add sounds to it, then add a trigger that plays it. Use the extension’s panel, or type `!scenescore` for the menu in chat.

## What players need

Players hear Jukebox tracks as usual. For Syrinscape, send them the players’ link once: click Send the link to players on the panel’s Audio tab, or Players’ link in the menu.

- With the extension, players click Join audio once and hear everything inside Roll20. They need no token and no settings.
- Without the extension, they click the link in chat, which opens Syrinscape’s player in another tab. YouTube videos appear as a link in chat.
- Every player can set their own volume without changing anyone else’s.

## Playlists

A playlist is a small set of sounds. It can mix Syrinscape moods and elements, Jukebox tracks and YouTube.

- Background music plays one playlist at a time and stops when its trigger ends. Effects play over the top.
- Each sound has its own volume, and can loop or play once. The whole playlist has a volume too.
- Each sound has a channel: Music, Ambience, Effects or Voice. In the SceneScore extension, each listener can set how loud each channel is for them.
- Voices from Parley are on the Voice channel by themselves, unless you choose another for the sound. Parley is a separate, optional Roll20 Mod that the GM adds to the game. It is not a browser extension.
- Volume in the menu sets how loud Syrinscape, the Jukebox and YouTube each are for everyone. The Jukebox volume covers only tracks that SceneScore plays.
- A delay makes a sound start some seconds after the rest of its playlist, such as thunder after lightning.
- A playlist can play all its sounds, or one at random.
- Syrinscape repeats moods, music and SFX by itself until they are stopped, so Play once does nothing for those.
- Only one Syrinscape mood and one YouTube video can play at a time.

A game can hold 250 playlists of 40 sounds each. The playlists in a game can hold 2000 sounds in total.

## Triggers

A trigger plays a playlist when something happens. When more than one calls for background music, the first of these wins: your own choice, a creature’s turn, combat, an area, a split party’s page, the players’ page. When it ends, the next one takes over again.

| Trigger               | When it plays                                                                 | Kind    |
| --------------------- | ----------------------------------------------------------------------------- | ------- |
| Players on a page     | Plays while the players’ ribbon is on the page                                | Lasting |
| Split party on a page | Plays while a player moved apart from the others is on the page               | Lasting |
| Turn tracker open     | Plays while the turn tracker is open, on any page or one page                 | Lasting |
| Creature’s turn       | Plays while it is the turn of a token, a name, players or everyone else       | Lasting |
| Token in an area      | Plays while a token is inside the area that another token marks               | Lasting |
| New round             | The turn tracker comes back to the first creature, or a round counter goes up | Moment  |
| Drops to 0 HP         | A token’s hit points reach 0                                                  | Moment  |
| Healed from 0 HP      | A token’s hit points rise from 0                                              | Moment  |
| Takes damage          | A token loses at least the amount you choose in one go                        | Moment  |
| Natural 20            | A d20 that counts shows 20                                                    | Moment  |
| Natural 1             | A d20 that counts shows 1                                                     | Moment  |
| Chat text             | A public message or roll holds your words                                     | Moment  |
| Token leaves an area  | A token moves out of the area                                                 | Moment  |
| Door                  | Any door, or one door, opens or closes                                        | Moment  |

A **lasting** trigger plays background music for as long as it holds. A **moment** happens once.

- Page triggers use the page you are looking at when you add them, not the one the players are on.
- For an area, put a token over it, select that token, then add the trigger. The token can be on any layer.
- An area only plays while the players’ ribbon, or a player moved apart from the others, is on its page.
- For one door, open or close that door first, then choose Last door.
- Tokens on the GM layer play nothing unless you turn that on in Settings.
- Damage, healing and 0 HP follow the token bar chosen in Settings.
- Pause triggers stops them all. Playlists you play yourself still work.
- After Stop all, a trigger stays quiet until it next starts. Back to triggers plays what the game calls for now.

Each trigger can also have a chance of playing, a wait before it can play again, and one page it is limited to. A game can hold 500 triggers, and at most 6 effects start in one second.

## Soundboard

The SceneScore - Soundboard handout has a button for each playlist. To choose the buttons yourself, type `!scenescore board` and make groups of playlists and single sounds. Clicking the button of something that keeps playing stops it.

## The extension’s panel

- It shows what is playing, with a Stop for each sound, and holds your playlists and triggers.
- On the Audio tab, you can dock it beside the sidebar, or move its button to the top or bottom of the sidebar or over the map.
- Syrinscape’s player stays out of sight. Show Syrinscape’s player opens it, for its own notices and the choice of speakers or headphones.
- YouTube’s rules say its videos must stay in view, so a video has a small box of its own. You can move it and change its size.

## Using your playlists in another game

1. In this game, type `!scenescore export`. Open the handout it makes and copy its text.
2. In the other game, type `!scenescore import`. Paste the text into the handout it makes and save it.
3. Click Import on the card in chat.

Importing only adds: it changes and deletes nothing. Pages, characters and Jukebox tracks are found by their names. Triggers for one token, area or door are not exported.

## If you hear nothing

- Type `!scenescore status`. It shows whether the extension is connected and the last problem.
- Check that you have clicked Join audio, and that the tab is not muted.
- If the panel says Syrinscape has not started, click once inside its player.
- If the extension is not connected, reload the game.
- Some YouTube videos cannot be played on other sites, and some show adverts first.
- Still seeing adverts with YouTube Premium? The browser may be blocking third-party cookies, so YouTube cannot tell that you are signed in. Sign in to YouTube in the same browser, then allow third-party cookies for app.roll20.net in the browser’s settings.

## Privacy

Your Syrinscape token stays in the browser extension and is sent only to Syrinscape. This Mod saves playlists, triggers and the players’ link in this game, and never the token. The [SceneScore for Roll20 Privacy Statement](https://midniteshadow.online/privacy/scenescore/) covers the extension.

When a sound plays, Syrinscape or YouTube can see the listener’s internet address, as on their own sites. YouTube videos are covered by these terms: [YouTube Terms of Service](https://www.youtube.com/t/terms) and [Google Privacy Policy](https://policies.google.com/privacy).

## Commands

Only the GM can use these.

| Command                                                                           | What it does                                                                                                                                 |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `!scenescore`                                                                     | Open the menu.                                                                                                                               |
| `!scenescore play\|stop <playlist>`                                               | Play or stop a playlist, by its name or ID.                                                                                                  |
| `!scenescore auto`                                                                | Give the music back to the triggers.                                                                                                         |
| `!scenescore stopall`                                                             | Stop everything.                                                                                                                             |
| `!scenescore pause\|resume`                                                       | Pause or resume the triggers.                                                                                                                |
| `!scenescore volume [jukebox\|youtube] <0 to 150, or +10>`                        | Set how loud Syrinscape, the Jukebox or YouTube is for everyone, or change it by an amount. With nothing after it, it opens the Volume card. |
| `!scenescore playlists`                                                           | List the playlists.                                                                                                                          |
| `!scenescore new background\|effect <name>`                                       | Make a playlist of background music or effects.                                                                                              |
| `!scenescore add <playlist ID> mood\|element <Syrinscape ID> [name]`              | Add a Syrinscape mood or element to a playlist.                                                                                              |
| `!scenescore add <playlist ID> jukebox <track title>`                             | Add a Jukebox track to a playlist.                                                                                                           |
| `!scenescore add <playlist ID> youtube <link> [name]`                             | Add a YouTube video or playlist to a playlist.                                                                                               |
| `!scenescore sound <playlist ID> <sound ID> volume\|loop\|delay\|channel <value>` | Change one sound of a playlist. A delay is in seconds.                                                                                       |
| `!scenescore triggers`                                                            | List the triggers, or add one.                                                                                                               |
| `!scenescore board`                                                               | Choose the buttons of the Soundboard handout.                                                                                                |
| `!scenescore press <playlist ID> [sound ID]`                                      | Play a playlist or one of its sounds, or stop it. For macros and the soundboard.                                                             |
| `!scenescore export`                                                              | Put the playlists, triggers and soundboard in a handout, for another game.                                                                   |
| `!scenescore import`                                                              | Add what another game exported.                                                                                                              |
| `!scenescore handouts`                                                            | Write the Help and Soundboard handouts again.                                                                                                |
| `!scenescore link <players’ link>\|off`                                           | Save the players’ Syrinscape link and send it to them, or remove it.                                                                         |
| `!scenescore status`                                                              | Show whether the extension is connected.                                                                                                     |
| `!scenescore set [<setting> <value>]`                                             | Open the settings, or change one.                                                                                                            |
| `!scenescore help`                                                                | Show this command list.                                                                                                                      |

## Settings

| Setting                              | Key                | Default | What it does                                                         |
| ------------------------------------ | ------------------ | ------- | -------------------------------------------------------------------- |
| Language                             | `language`         | en-US   | The language of the cards and handouts.                              |
| Token bar with hit points            | `hpBar`            | 1       | The bar that the 0 HP, healing and damage triggers watch: 1, 2 or 3. |
| Wait before a trigger can play again | `cooldown`         | 3       | In seconds. Each trigger can also have its own.                      |
| Tokens on the GM layer count too     | `hiddenTokens`     | Off     | Off by default, so that a sound does not give an ambush away.        |
| Show the ready message at load       | `showReadyMessage` | Off     | A short card for the GM each time the API sandbox starts.            |

**Language** and **Show the ready message at load** can also be set on the Mod’s page in the API Scripts screen.

## For Mod authors

Other Mods can play playlists by name or ID. Each call returns false when there is no such playlist, except stopAll, which returns nothing.

```js
if (globalThis.SceneScore) SceneScore.play('Battle');
SceneScore.stop('Battle');
SceneScore.stopAll();
SceneScore.list(); // [{ id, name, kind }]
SceneScore.isReady(); // whether the GM's extension is connected
```

`globalThis.SceneScore` is frozen and published as soon as the script loads, with `version` and `apiVersion`. Before Roll20 is ready, `play` and `stop` return false.

Other Mods can also send SceneScore’s commands with `sendChat`.

## Languages

The cards and handouts come in 24 languages. Choose one with **Language** in the settings, `!scenescore set language <code>`, or by clicking its code in the **SceneScore - Help** handout. The browser extension’s own panel is in English.

| Code       | Language              | Native name          |
| ---------- | --------------------- | -------------------- |
| 🇿🇦 `af`    | Afrikaans             | Afrikaans            |
| 🇪🇸 `ca`    | Catalan               | Català               |
| 🇹🇼 `zh-TW` | Chinese (Traditional) | 正體中文             |
| 🇨🇿 `cs`    | Czech                 | Čeština              |
| 🇩🇰 `da`    | Danish                | Dansk                |
| 🇳🇱 `nl`    | Dutch                 | Nederlands           |
| 🇺🇸 `en-US` | English               | English              |
| 🇫🇮 `fi`    | Finnish               | Suomeksi             |
| 🇫🇷 `fr`    | French                | Français             |
| 🇩🇪 `de`    | German                | Deutsch              |
| 🇬🇷 `el`    | Greek                 | Ελληνικά             |
| 🇮🇱 `he`    | Hebrew                | עברית                |
| 🇭🇺 `hu`    | Hungarian             | Magyar               |
| 🇮🇹 `it`    | Italian               | Italiano             |
| 🇯🇵 `ja`    | Japanese              | 日本語               |
| 🇰🇷 `ko`    | Korean                | 한국어               |
| 🇵🇱 `pl`    | Polish                | Polski               |
| 🇵🇹 `pt-PT` | Portuguese (Portugal) | Português - Portugal |
| 🇧🇷 `pt-BR` | Portuguese (Brazil)   | Português - Brasil   |
| 🇷🇺 `ru`    | Russian               | Русский              |
| 🇪🇸 `es`    | Spanish               | Español              |
| 🇸🇪 `sv`    | Swedish               | Svenska              |
| 🇹🇷 `tr`    | Turkish               | Türkçe               |
| 🇺🇦 `uk`    | Ukrainian             | Українська           |

## Credits

Written by [MidNiteShadow7](https://app.roll20.net/users/16506286/midniteshadow7) ([GitHub](https://github.com/steverobertsuk)).
