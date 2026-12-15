const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel Settings',
    help: 'ModPanel Commands',
    test: 'Mod Panel for Roll20 Test Cards',
    wizard: 'Set-up wizard',
    status: 'Party status',
    note: 'Note',
    publicCard: 'Public message',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** is installed. It is the companion to the Mod Panel for Roll20 browser extension: send the test cards to see the extension move Mod cards from chat into its side panel.',
  },
  ready: {
    body: '**ModPanel {version}** is ready.',
    hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
  },
  menu: {
    body: 'Send test cards to try the Mod Panel for Roll20 extension, or open the Help handout to learn what it does and how other Mods can use it.',
  },
  test: {
    intro:
      'Each button sends a kind of card. With the extension, marked cards move to its panel; without it, they stay in chat.',
    wizardStep: 'Step {step} of {steps}: {text}',
    wizardSize: 'pick a size.',
    wizardColour: 'pick a colour.',
    wizardConfirm: 'confirm.',
    wizardKeyNote: 'Every step has the same key, so each one replaces the one before.',
    wizardDone: '**Done.** All three steps are finished.',
    wizardCancelled: 'Cancelled.',
    status: 'Example hit points: **{value}** of {max} (refreshed {count} times).',
    statusNote: 'This card has a key, so Refresh replaces it in the panel.',
    note: 'Note {count}: notes have no key, so they stack.',
    plainFirst:
      'Plain whisper A, with no marker. The extension moves it as a whisper from a Mod, unless "{sender}" is in its list of senders never to move.',
    plainSecond: 'Plain whisper B, from the same sender, so Roll20 leaves out the name.',
    publicBody: 'A public message, sent to everyone with no marker. The extension never moves it.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Test cards',
    help: 'Help',
    settings: 'Settings',
    hideReady: 'Hide at load',
    wizard: 'Wizard',
    status: 'Status',
    note: 'Note',
    plain: 'Plain whispers',
    public: 'Public message',
    small: 'Small',
    large: 'Large',
    red: 'Red',
    blue: 'Blue',
    confirm: 'Confirm',
    cancel: 'Cancel',
    startAgain: 'Start again',
    refresh: 'Refresh',
  },
  values: {
    on: 'On',
    off: 'Off',
  },
  settings: {
    language: {
      label: 'Language',
      desc: 'Language for the cards and the Help handout.',
    },
    allowPlayerTest: {
      label: 'Players may send test cards',
      desc: 'Let players send the test cards to themselves. When off, only the GM can.',
    },
    showReadyMessage: {
      label: 'Show the ready message at load',
      desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
    },
  },
  help: {
    menu: 'Open the menu.',
    test: 'Open the test cards menu.',
    testParts:
      'Send one test card: the wizard, the status card, a note, two plain whispers or a public message.',
    set: 'Open the settings, or change one.',
    journal: 'Rebuild the Help handout.',
    help: 'Show this command list.',
    handout: 'The full guide is in the {handout} handout.',
  },
  journal: {
    rebuilt: 'The Help handout has been rebuilt.',
  },
  errors: {
    gmOnly: 'Only the GM can use that ModPanel command.',
    playerTestOff: 'The GM has not allowed players to send the test cards.',
    unknownCommand: 'Unknown ModPanel command: {command}',
    badSetting: 'Cannot set {key} to "{value}".',
    badSettingHint: 'Open the settings with !modpanel set and use the buttons.',
    internal: 'Something went wrong in ModPanel. The API console has the details.',
  },
  handout: {
    subtitle: 'Companion to the Mod Panel for Roll20 browser extension',
    versionLabel: 'Version',
    overview: {
      heading: 'What It Is',
      body: 'Mod Panel for Roll20 is a browser extension that moves Mod cards (menus, prompts, wizards and status cards) out of the chat into a side panel, so the chat is left for the players. It moves cards a Mod marks for it, whispers from any Mod, and whispers from senders you list; public messages and everything else stay in chat.',
      unchanged:
        'It changes only what your own browser shows. Nothing is removed from the game or its chat archive. Without the extension, or with it switched off, the chat shows every card exactly as before, so a table can mix players who use it with players who do not.',
    },
    install: {
      heading: 'Installing the Extension',
      stores:
        'Links to the Chrome Web Store, Microsoft Edge Add-ons and Firefox Add-ons will be added here when the extension is published. Until then, load it unpacked:',
      steps: [
        "Open your browser's extensions page (chrome://extensions in Chrome, edge://extensions in Edge).",
        'Switch on Developer mode.',
        "Click Load unpacked and choose the extension's folder.",
        'Open or reload your Roll20 game. The panel appears beside the chat.',
      ],
      firefox:
        "In Firefox, open about:debugging#/runtime/this-firefox, click Load Temporary Add-on and choose the manifest.json file in the extension's folder. It lasts until Firefox closes.",
      mod: 'This Mod is optional: the extension works without it. Install it to get the test cards and this guide, and so other Mods can mark their cards through its API.',
    },
    using: {
      heading: 'Using the Panel',
      points: [
        'Everyone installs the extension for themselves: the GM and each player see only the cards whispered to them.',
        "The panel follows Roll20's light or dark theme, or you can fix it to either one in its settings (⚙).",
        "In the settings, choose a floating window or a left side panel. Drag the floating window by its title bar and resize it from its corner. The left side panel sits at the left edge of the screen and moves Roll20's toolbar to the right.",
        '⧉ opens the panel in its own window, for example on a second monitor. Close that window, or click ⧉ again, to bring the panel back.',
        'The drop-down at the top shows cards from every Mod, or only from the Mods you tick.',
        'Buttons in the panel work as they do in chat: a click runs the Mod command as you.',
        '× on a card dismisses it; × on a Mod heading clears that Mod. – collapses the floating window to its title bar; « collapses the left side panel to a narrow strip. New cards are counted while it is collapsed.',
        'Move whispers from any Mod, in the settings (⚙), is on at first: every whisper a Mod sends moves to the panel, even from Mods that do not mark their cards. Below it, list senders whose whispers should always move, and senders whose cards should never move.',
        'Untick Move Mod cards out of chat to put every card back into chat at once, for example if Roll20 support asks you to switch extensions off.',
        'After a reload, the panel rebuilds from the chat history. Cards sent with noarchive are not in that history, so they are gone, as they are from chat.',
      ],
    },
    testing: {
      heading: 'Test Cards',
      intro:
        'Type !modpanel test, or click Test cards in the menu. The cards are whispered to whoever asks (players too, when the GM allows it):',
      points: [
        'Wizard: three steps that share one key, so the panel shows only the current step. Cancel ends it.',
        'Status: a card with a key that Refresh replaces in place.',
        'Note: notes have no key, so they stack.',
        'Plain whispers: two unmarked whispers from a second sender, for trying the any-Mod setting and the sender lists.',
        'Public message: sent to everyone, so it always stays in chat.',
      ],
    },
    authors: {
      heading: 'For Mod Authors',
      intro: 'To send a card to the panel, put a hidden marker span anywhere inside the card:',
      points: [
        'mod groups your cards in the panel. Use letters, digits, - and _ only.',
        'key is optional. A new card with the same mod and key replaces the earlier one, so a wizard shows only its current step. Cards without a key stack.',
        "title is optional and shown in the card's header. It must not contain |.",
        'Without the extension the span is invisible, because Roll20 keeps display:none spans, so the chat shows the card as usual.',
        'Never put double square brackets (an inline roll) in card HTML: Roll20 rolls them, and a bad one can hang the API sandbox.',
        'A pair of asterisks turns text into italics in chat. Send &#42; for a literal asterisk.',
      ],
      apiIntro:
        'With ModPanel installed, use ModPanel.tag(mod, key, title). It cleans mod and key, removes | from the title, escapes it, and returns the span:',
      fallbackIntro:
        'So your Mod still works without ModPanel, copy this helper into it. Without ModPanel it writes the span itself, so keep the values to the rules above:',
    },
    privacy: {
      heading: 'Privacy',
      body: 'Do not put secrets in cards. A card in the panel is no more private than a whisper in chat.',
    },
    commands: {
      heading: 'Commands',
      intro:
        'Players can use only the test cards, and only when the GM allows it. Every other command is for the GM.',
      colCommand: 'Command',
      colDesc: 'What it does',
    },
    settings: {
      heading: 'Settings',
      intro: 'Change them with !modpanel set, or on the Mod page in the API Scripts screen.',
      colKey: 'Setting',
      colName: 'Name',
      colDesc: 'What it does',
    },
    languages: {
      heading: 'Languages',
      body: 'The cards and this handout come in 24 languages.',
      switch: 'Click a code to switch to that language.',
      colCode: 'Code',
      colName: 'Language',
      colNative: 'Native name',
    },
    credits: {
      heading: 'Credits',
      maintainer: 'Written by',
    },
    footer: 'Type !modpanel for the menu.',
  },
};

export default TRANSLATION;
