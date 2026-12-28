# ModPanel

The companion Mod to **Mod Panel for Roll20**, a browser extension that moves Mod cards (menus, prompts, wizards and status cards) out of the Roll20 chat into a side panel, so the chat is left for the players.

ModPanel gives you test cards to try the extension, a Help handout that explains it, and an API that other Mods use to mark their cards for the panel. The extension works without this Mod, and the Mod's cards read normally in chat without the extension.

## How-To Video

[![Mod Panel for Roll20 how-to video](https://img.youtube.com/vi/q_uaD0IYRG0/hqdefault.jpg)](https://youtu.be/q_uaD0IYRG0)

[Watch the Mod Panel for Roll20 how-to video on YouTube](https://youtu.be/q_uaD0IYRG0) (6:31). It covers the extension 1.1.0 and this Mod.

## The Extension

Mod Panel for Roll20 watches the chat in your own browser. Cards that a Mod marks for it, cards whispered by any Mod, and cards from senders you list in its settings leave the chat and appear in its panel. Public messages and everything else stay in chat. A setting can move Mods' public messages too.

It changes only what your browser shows. Nothing is removed from the game or its chat archive. Without the extension, or with it switched off, the chat shows every card exactly as before, so a table can mix players who use it with players who do not.

### Installing it

The extension is free. Get it from your browser's store:

- Chrome: [Chrome Web Store](https://chromewebstore.google.com/detail/mod-panel-for-roll20/opkeelgblgfeianjifppgbolfennkooi)
- Microsoft Edge: [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mod-panel-for-roll20/elbpdnkepndneekifepkopcikbakbgpn)
- Firefox 140 or later: [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/mod-panel-for-roll20/)

1. Open the link for your browser and install the extension.
2. Open or reload your Roll20 game.
3. Read the notice, then click **Agree and start**. The panel appears beside the chat.

The store keeps it up to date.

### Using it

- Everyone installs the extension for themselves: the GM and each player see only the cards whispered to them.
- The panel follows Roll20's light or dark theme, or you can fix it to either one in its settings (⚙).
- In the settings, choose a floating window or a left side panel. Drag the floating window by its title bar and resize it from its corner. The left side panel sits at the left edge of the screen and moves Roll20's toolbar to the right.
- ⧉ opens the panel in its own window, for example on a second monitor. Close that window, or click ⧉ again, to bring the panel back.
- The drop-down at the top shows cards from every Mod, or only from the Mods you tick.
- Buttons in the panel work as they do in chat: a click runs the Mod command as you.
- `×` on a card dismisses it; `×` on a Mod heading clears that Mod. `–` collapses the floating window to its title bar; `«` collapses the left side panel to a narrow strip. New cards are counted while it is collapsed.
- **Move cards from any Mod**, in the settings (⚙), is on at first: every card a Mod whispers moves to the panel, even from Mods that do not mark their cards. Below it, list senders whose cards should always move, and senders whose cards should never move. Tick **Include public messages from Mods** to move the cards Mods send to everyone too.
- Untick **Move Mod cards out of chat** to put every card back into chat at once, for example if Roll20 support asks you to switch extensions off.
- After a reload, the panel rebuilds from the chat history. Cards sent with `noarchive` are not in that history, so they are gone, as they are from chat.

## Installation

1. Add **ModPanel** from the Mod Library, or paste `ModPanel.js` into a new Mod script.
2. On first start ModPanel whispers the GM a welcome card and makes the **ModPanel - Help** handout (GM only).
3. Type `!modpanel` for the menu.

## Test Cards

`!modpanel test` (or **Test cards** in the menu) opens the test cards menu. Every card is whispered to whoever asked for it: `/w gm` for the GM, `/w "Display Name"` for a player. Players can use them too while **Players may send test cards** is on.

| Card           | What it shows                                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wizard         | Three steps and a Cancel button. Every step has the key `wizard`, so the panel shows only the current step.                                          |
| Status         | A card with the key `status`: **Refresh** replaces it in place.                                                                                      |
| Note           | Notes have no key, so they stack.                                                                                                                    |
| Plain whispers | Two unmarked whispers from a second sender, **ModPanel Test Sender**, kept in the chat archive: for trying the any-Mod setting and the sender lists. |
| Public message | Sent to everyone with no marker. It stays in chat, unless you tick **Include public messages from Mods** in the extension's settings (⚙).            |

ModPanel's own cards (menu, settings, help, ready card and notices) are marked too, with the mod id `modpanel`, so its menu and settings replace themselves in the panel.

## Commands

| Command                                                      | What it does                                 |
| ------------------------------------------------------------ | -------------------------------------------- |
| `!modpanel`                                                  | Open the menu (players: the test cards menu) |
| `!modpanel test`                                             | Open the test cards menu                     |
| `!modpanel test wizard \| status \| note \| plain \| public` | Send one test card                           |
| `!modpanel set [<setting> <value>]`                          | GM: open the settings, or change one         |
| `!modpanel journal rebuild`                                  | GM: rebuild the Help handout                 |
| `!modpanel help`                                             | GM: the command list                         |

## Settings

| Setting                        | Key                | Default | What it does                                                |
| ------------------------------ | ------------------ | ------- | ----------------------------------------------------------- |
| Language                       | `language`         | en-US   | Language for the cards and the Help handout (24 languages)  |
| Players may send test cards    | `allowPlayerTest`  | On      | Let players send the test cards to themselves; off: GM only |
| Show the ready message at load | `showReadyMessage` | Off     | A short GM card with Menu, Help and Settings at each start  |

All three can also be set on the Mod's page in the API Scripts screen.

When ModPanel is first installed it whispers the GM a welcome card. After that it says nothing at start-up unless **Show the ready message at load** is on; the ready card's **Hide at load** button turns it off again.

## For Mod Authors

To send a card to the panel, put a hidden marker span anywhere inside the card:

```html
<span style="display:none">MODPANEL|<mod>|<key>|<title></span>
```

- `mod` groups your cards in the panel. Use letters, digits, `-` and `_` only.
- `key` is optional. A new card with the same `mod` and `key` replaces the earlier one, so a wizard shows only its current step. Cards without a key stack.
- `title` is optional and shown in the card's header. It must not contain `|`.
- Without the extension the span is invisible (Roll20 keeps `display:none` spans), so the chat shows the card as usual.
- Never put `[[…]]` in card HTML: Roll20 parses it as an inline roll, and a bad one can hang the API sandbox.
- A pair of `*` becomes italics in chat; send `&#42;` for a literal asterisk.

### API

With ModPanel installed, `globalThis.ModPanel` is a frozen object, published as soon as the script loads:

```js
ModPanel.version; // '1.0.0'
ModPanel.MARKER_PREFIX; // 'MODPANEL'
const marker = ModPanel.tag('mymod', 'turn-prompt', 'Turn prompt');
sendChat('MyMod', '/w gm <div style="…">' + marker + '…card…</div>');
```

`tag(mod, key, title)` keeps `mod` and `key` to `[A-Za-z0-9_-]` (40 characters at most), turns the title into one line without `|`, HTML-escapes it and writes `[`, `]` and `*` as entities, so it can never become an inline roll, a link or italics. It returns an empty string when nothing is left of `mod`, so the card simply stays in chat.

So your Mod still works without ModPanel, copy this helper into it. Without ModPanel it writes the span itself, so keep the values to the rules above:

```js
const panelTag = (mod, key = '', title = '') =>
  globalThis.ModPanel
    ? globalThis.ModPanel.tag(mod, key, title)
    : '<span style="display:none">MODPANEL|' + mod + '|' + key + '|' + title + '</span>';
```

## Privacy

Do not put secrets in cards. A card in the panel is no more private than a whisper in chat.

## Languages

The cards and the Help handout come in 24 languages. Choose one with **Language** in the settings, `!modpanel set language <code>`, or by clicking its code in the Languages table of the **ModPanel - Help** handout.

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
