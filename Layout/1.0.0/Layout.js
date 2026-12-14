// Script:   Layout
// By:       Keith Curtis
// Contact:  https://app.roll20.net/users/162065/keithcurtis
// Changelog
// 1.0.0 First release. Layout replaces Handout Formatter and Image Editor with
//       one handout control panel: find a handout or character, preview it
//       with any style, apply or remove the style, and click images in the
//       preview to change their layout, size, frame and caption. Includes
//       player panels, Settings and in-panel Help.

const Layout = (() => {
  'use strict';

  // Config

  const COMMAND_NAME = 'layout';
  const STATE_KEY = 'Layout';
  const VERSION = '1.0.0';
  const LAST_UPDATE = 1797192000; // unix timestamp, seconds
  const SCHEMA_VERSION = 0.1;

  const DEBUG = false;

  const PROGRAM_NAME = 'Layout';
  const PANEL_NAME = 'Layout';
  const HELP_HANDOUT_NAME = 'Help: Layout';
  const STYLE_SUFFIX = '_css';
  // Shared with Handout Formatter so its style handouts and bindings carry over.
  const BUILTIN_TAG = 'formathandout-builtin';
  const HANDOUT_AVATAR = 'https://files.d20.io/images/470559564/QxDbBYEhr6jLMSpm0x42lg/original.png?1767857147';
  const STYLE_LIBRARY_URL = 'https://github.com/keithcurtis1/roll20-api-scripts/blob/master/HandoutFormatter/style-library.md';
  const DIGIT_BUCKET_KEY = '09';
  const RECENT_MAX = 5;
  const IMG_PANEL_H = 128; // px; the overlay panel's fixed height (button row + 3-row grid)
  const IMG_PANEL_W = 620; // px
  const UNDO_DEPTH = 10;
  const LARGE_FIELD_SIZE = 50000; // characters; saving a larger open handout can freeze the browser
  const OPEN_ICON_URL = 'https://files.d20.io/images/510229862/0rBOo1KwU0h97VH_PGggtw/original.webp?1797153873'; // light, for dark buttons
  const OPEN_ICON_HTML = `<img src="${OPEN_ICON_URL}" width="14" height="14" style="vertical-align:middle;" alt="Open in Roll20">`;
  const bindingTagPrefix = (field) => `formathandout-bound-${field}::`;

  // Scripts Layout replaces. present() reads the top-level name; an undeclared
  // name throws, which counts as absent.
  const OLD_SCRIPTS = [
    { name: 'Handout Formatter', present: () => { HandoutFormatter; return true; }, // eslint-disable-line no-unused-expressions
      handouts: ['Handout Formatter', 'Help: Handout Formatter'] },
    { name: 'Image Editor', present: () => { imageeditor; return true; }, // eslint-disable-line no-unused-expressions
      handouts: ['Image Editor - GM', 'Image Editor - Player', 'Help: Image Editor'] }
  ];
  let oldScriptsActive = []; // filled once at ready

  // A "target" is anything whose Notes/GM Notes (handout) or Bio/GM Notes
  // (character) can be styled. For a character, field 'notes' means its Bio.
  const getTarget = (id) => (id ? (getObj('handout', id) || getObj('character', id)) : null);
  const isCharacter = (obj) => !!obj && obj.get('_type') === 'character';
  const realField = (obj, field) => (isCharacter(obj) && field === 'notes' ? 'bio' : field);
  // Beacon (D&D 2024 by Roll20) and Demiplane ("nexus_...") sheets don't redraw
  // while open when the character's Bio or GM Notes change; classic sheets do.
  const sheetNeedsReopen = (obj) => {
    if (!isCharacter(obj)) return false;
    const sheet = String(obj.get('charactersheetname') || '').toLowerCase();
    return sheet.indexOf('dnd2024byroll20') !== -1 || sheet.indexOf('nexus_') === 0;
  };
  const targetKind = (obj) => (isCharacter(obj) ? 'character' : 'handout');
  const journalUrl = (kind, id) => `http://journal.roll20.net/${kind}/${id}`;

  const migrateStyleBindings = (oldName, newName) => {
    ['notes', 'gmnotes'].forEach(field => {
      const prefix = bindingTagPrefix(field);
      const oldTag = `${prefix}${oldName}`;
      const newTag = `${prefix}${newName}`;
      findObjs({ type: 'handout' }).concat(findObjs({ type: 'character' })).forEach(h => {
        let tags = [];
        try { tags = JSON.parse(h.get('tags') || '[]') || []; } catch (e) { /* ignore */ }
        const idx = tags.indexOf(oldTag);
        if (idx === -1) return;
        tags[idx] = newTag;
        try { h.set('tags', JSON.stringify(tags)); } catch (e) { /* ignore */ }
        Logger.log(`Migrated style binding on "${h.get('name')}" (${field}): "${oldName}" -> "${newName}"`);
      });
    });
  };
  const seedVersionTag = (seed) => `formathandout-seed-${seed.key}-v${seed.seedVersion}`;

  // Built-in styles ship as auto-created "<Name>_css" handouts so built-in
  // and custom styles share one code path (list, parse, apply).
  const BUILTIN_STYLE_SEEDS = [
    {
      key: 'parchment',
      name: 'Parchment',
      seedVersion: 2, // bump only this when Parchment's css text changes
      css:
`container {
  background-image: url('https://i.imgur.com/vjL1blE.jpg');
  color: #3b2c1a;
  font-family: Georgia, 'Palatino Linotype', serif;
  padding: 12px;
  border: 1px solid #c9b183;
}

h1 { color: #5c3a21; font-size: 28px; text-align: center; border-bottom: 2px double #8a6a3f; padding-bottom: 6px; margin: 16px 0 10px 0; }
h2 { color: #5c3a21; font-size: 22px; border-bottom: 1px solid #8a6a3f; padding-bottom: 4px; margin: 16px 0 8px 0; }
h3 { color: #6b4a26; font-size: 19px; font-style: italic; margin: 14px 0 6px 0; }
h4 { color: #6b4a26; font-size: 16px; margin: 12px 0 4px 0; }
h5 { color: #6b4a26; font-size: 14px; margin: 10px 0 4px 0; }
h6 { color: #6b4a26; font-size: 13px; font-variant: small-caps; margin: 10px 0 4px 0; }
p { font-size: 15px; line-height: 1.6; margin: 6px 0; }
blockquote { border-left: 3px dashed #8a6a3f; background-color: #ece0c4; padding: 8px 14px; margin: 10px 0; font-style: italic; color: #4a3820; }
pre { background-color: #e9dcb9; color: #3b2c1a; padding: 8px 10px; border: 1px solid #c9b183; font-family: 'Courier New', monospace; font-size: 13px; }
ol { margin: 6px 0 6px 22px; }
ul { margin: 6px 0 6px 22px; }
li { font-size: 15px; line-height: 1.6; margin: 2px 0; }
strong { color: #5c3a21; }

table { width: 100%; border-collapse: collapse; font-family: Georgia, 'Palatino Linotype', serif; font-size: 14px; color: #3b2c1a; }
tr:first-child { background-color: #e4d5b3; font-weight: bold; border-bottom: 2px solid #8a6a3f; }
tr:nth-child(odd) { background-color: #f4ecd8; }
tr:nth-child(even) { background-color: #ece0c4; }
td { padding: 4px 8px; border: 1px solid #c9b183; text-align: left; }`
    },
    {
      key: 'dnd5e',
      name: '5e',
      seedVersion: 6, // bump only this when 5e's css text changes
      css:
`bg {
    background-image: url('https://i.imgur.com/vjL1blE.jpg');
    padding: 30px;
    padding-top: 1px;
    margin: 0px;
}
p {
    font-family: Georgia;
    font-size: 13px;
    margin-bottom: 0px;
    text-indent: 10px;
    color: #111;
}
p.first-of-type {
    font-family: Georgia;
    font-size: 13px !important;
    margin-bottom: 0px;
    text-indent: 0px!important;
}
ul {
    font-family: Georgia;
    font-size: 13px;
    list-style-position: outside;
    padding-left: 18px;
    margin-bottom: 0px;
    text-indent: 0px;
    color: #111;
}
li {
    font-family: Georgia;
    font-size: 13px;
    list-style-position: outside;
    margin-bottom: 0px;
    text-indent: 0px;
    color: #111;
}
h1 {
    font-family: 'mrs eaves', 'times new roman', times, baskerville, garamond;
    color: #58170D !important;
    font-weight: bolder;
    font-variant: small-caps;
    font-synthesis: weight style small-caps;
    text-transform: capitalize;
    font-size: 42px;
    margin-top: 20px;
    margin-bottom: 4px;
    padding-top: 40px;
    clear: both;
}
h2 {
    font-family: 'mrs eaves', 'times new roman', times, baskerville, garamond;
    color: #58170D!important;
    font-weight: bolder;
    font-variant: small-caps;
    font-synthesis: weight style small-caps;
    text-transform: capitalize;
    line-height: 80%;
    margin-top: 10px;
    font-size: 28px;
}
h3 {
    font-family: 'mrs eaves', 'times new roman', times, baskerville, garamond;
    color: #58170D!important;
    font-weight: bolder;
    font-variant: small-caps;
    font-synthesis: weight style small-caps;
    text-transform: capitalize;
    font-size: 24px;
    margin-top: 10px;
    margin-bottom: 2px;
    line-height: 80%;
    border-bottom: 2px solid #c9ad6a;
    clear: both;
}
h4 {
    font-family: 'mrs eaves', 'times new roman', times, baskerville, garamond;
    color: #58170D!important;
    font-variant: small-caps;
    font-synthesis: weight style small-caps;
    text-transform: capitalize;
    font-size: 24px;
    margin-top: 10px;
    margin-bottom: 2px;
    line-height: 80%;
}
h5 {
    font-family: Verdana, sans-serif;
    color: black!important;
    font-variant: small-caps;
    font-size: 16px;
    margin-top: 10px;
    margin-bottom: 8px;
    line-height: 80%;
}
h6 {
    font-family: Verdana, sans-serif;
    color: black!important;
    font-variant: small-caps;
    font-style: italic;
    font-size: 14px;
    margin-top: 8px;
    margin-bottom: 6px;
    line-height: 80%;
}
pre {
    font-family: Verdana, sans-serif;
    text-align: left;
    float: right;
    margin-left: 6px;
    width: 40%;
    margin-top: 1em;
    margin-bottom: 1em;
    padding: 5px 10px;
    background-color: #e0e5c1;
    border-top: 2px solid;
    border-bottom: 2px solid;
    border-left: 0px solid;
    border-right: 0px solid;
    box-shadow: 1px 4px 14px #888;
    white-space: pre-wrap !important;
    overflow-wrap: break-word !important;
    word-break: normal !important;
}
blockquote {
    font-family: Verdana, sans-serif;
    text-align: left;
    margin-left: 15%;
    margin-right: 15%;
    margin-top: 1em;
    margin-bottom: 1em;
    padding: 5px 10px;
    background-color: #e0e5c1;
    border-top: 2px solid;
    border-bottom: 2px solid;
    border-left: 0px solid;
    border-right: 0px solid;
    box-shadow: 1px 4px 14px #888;
}
a:link {
    text-decoration: underline;
    color: #58170D;
}
table {
    width: 100%;
    border: none;
    border-spacing: 0;
    outline: none;
    color: #111;
}
tr {
    width: 100%;
    text-align: left;
    font-family: Verdana, sans-serif;
    font-size: 13px;
    border: 0px solid #ffffff;
}
tr:first-child {
    font-weight: bold;
    background: transparent;
}
tr:nth-child(even) {
    background: transparent;
}
tr:nth-child(odd) {
    background: #E0E5C1;
}
td {
    padding-top: 2px;
    padding-bottom: 2px;
    border: none;
    outline: none;
    text-align: left;
}`
    },
    {
      key: 'book',
      name: 'Book',
      seedVersion: 2, // bump only this when Book's css text changes
      css:
`container {
  background-image: url('https://files.d20.io/images/499387644/qnbekevImRbYAxPEmk1E1A/original.webp?1788122543');
  color: #3a2b18;
  font-family: 'Crimson Text', Georgia, 'Times New Roman', serif;
  padding: 20px 26px;
  border: 4px double #5b3d22;
  box-shadow: 0 0 16px rgba(0,0,0,0.35);
}

h1 {
  font-family: 'Della Respira', Georgia, serif;
  color: #4a2f1c;
  font-size: 30px;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 3px;
  border-bottom: 2px double #8a6a3f;
  padding-bottom: 10px;
  margin: 8px 0 14px 0;
}

h2 {
  font-family: 'Della Respira', Georgia, serif;
  color: #4a2f1c;
  font-size: 22px;
  text-align: center;
  letter-spacing: 1px;
  margin: 16px 0 8px 0;
}

h3, h4, h5, h6 {
  font-family: 'Merriweather', Georgia, serif;
  font-style: italic;
  color: #5b3d22;
  font-size: 16px;
  margin: 12px 0 5px 0;
}

p {
  font-family: 'Crimson Text', Georgia, 'Times New Roman', serif;
  font-size: 16px;
  line-height: 1.7;
  text-indent: 24px;
  margin: 2px 0;
  text-align: justify;
}

p.first-of-type {
  text-indent: 0px !important;
}

blockquote {
  font-family: 'Crimson Text', Georgia, serif;
  font-style: italic;
  font-size: 30px!important;
  line-height:1.4;
  color: #5b3d22;
  border-left: 3px solid #8a6a3f;
  border-right: 3px solid #8a6a3f;
  padding: 8px 16px;
  margin: 30px 8%;
}

pre, code {
  font-family: 'IM Fell DW Pica', Georgia, serif;
  background-color: rgba(0,0,0,0.12);
  color: #3a2b18;
  border: 1px solid #8a6a3f;
  padding: 6px 10px;
  font-size: 14px;
}

ol, ul { margin: 6px 0 6px 30px; }
li {
  font-family: 'Crimson Text', Georgia, 'Times New Roman', serif;
  font-size: 16px;
  line-height: 1.6;
}

strong { color: #4a2f1c; }
em { color: #5b3d22; }
s { color: #9c8a68; }

a { color: #6e4326; text-decoration: underline; }

table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Crimson Text', Georgia, serif;
  font-size: 15px;
  color: #3a2b18;
}
tr:first-child { background-color: rgba(0,0,0,0.12); font-weight: bold; border-bottom: 2px double #8a6a3f; }
tr:nth-child(odd) { background-color: rgba(0,0,0,0.05); }
tr:nth-child(even) { background-color: transparent; }
td, th {
  font-family: 'Crimson Text', Georgia, serif;
  padding: 5px 9px;
  border: 1px solid #8a6a3f;
  text-align: left;
}`
    },
    {
      key: 'computer',
      name: 'Computer',
      seedVersion: 1,
      css:
`container {
  background-color: #0a0f0a;
  background-image: repeating-linear-gradient(to bottom, rgba(255,255,255,0.02), rgba(255,255,255,0.02) 1px, transparent 2px, transparent 3px);
  color: #33ff66;
  font-family: 'Lucida Console', 'Courier New', monospace;
  padding: 16px 18px;
  border: 2px solid #1f5c33;
  box-shadow: 0 0 18px rgba(51,255,102,0.25);
}

h1 {
  font-family: 'Contrail One', 'Lucida Console', monospace;
  color: #9dffb8;
  font-size: 24px;
  text-transform: uppercase;
  letter-spacing: 3px;
  border-bottom: 1px solid #1f5c33;
  padding-bottom: 6px;
  margin: 4px 0 10px 0;
}

h2 {
  font-family: 'Contrail One', 'Lucida Console', monospace;
  color: #9dffb8;
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 2px;
  margin: 10px 0 6px 0;
}

h3, h4, h5, h6 {
  font-family: 'Lucida Console', 'Courier New', monospace;
  color: #9dffb8;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 8px 0 4px 0;
}

p {
  font-family: 'Lucida Console', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  margin: 6px 0;
}

blockquote {
  font-family: 'Lucida Console', 'Courier New', monospace;
  color: #ffcf5c;
  background-color: #1a1206;
  border-left: 3px solid #ffcf5c;
  padding: 6px 10px;
  margin: 10px 0;
  font-size: 13px;
}

pre, code {
  font-family: 'Lucida Console', 'Courier New', monospace;
  background-color: #001a08;
  color: #33ff66;
  border: 1px solid #1f5c33;
  padding: 8px 10px;
  font-size: 13px;
  line-height: 1.5;
}

ol, ul { margin: 6px 0 6px 26px; }
li {
  font-family: 'Lucida Console', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
}

strong { color: #9dffb8; }
em { color: #74e896; }
s { color: #4a7a5a; }

a { color: #6cf0ff; text-decoration: underline; }

table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Lucida Console', 'Courier New', monospace;
  font-size: 13px;
  color: #33ff66;
}
tr:first-child { background-color: #123c1e; color: #9dffb8; font-weight: bold; }
tr:nth-child(odd) { background-color: #0a0f0a; }
tr:nth-child(even) { background-color: #0f180f; }
td, th {
  font-family: 'Lucida Console', 'Courier New', monospace;
  padding: 4px 8px;
  border: 1px solid #1f5c33;
  text-align: left;
}`
    }
  ];

  // CSS (the panel's own chrome, not the "<Name>_css" styles)

  // One charcoal family for the header, sections and image panel; dark red
  // is the only accent (active choices and Apply).
  const Gray = {
    headerBg: '#2e2e2e',
    headerText: '#e6e6e6',
    sectionBg: '#383838',
    controlBg: '#4a4a4a',
    border: '#555555',
    text: '#dddddd',
    label: '#9a9a9a',
    textDisabled: '#6a6a6a',
    disabledBg: '#333333',
    disabledBorder: '#444444',
    active: '#822000'
  };

  const btnBase = 'display:inline-block; vertical-align:middle; text-decoration:none; border-radius:3px; line-height:14px;';
  const CSS = {
    wrapper: `border:1px solid ${Gray.border}; border-radius:4px; overflow:hidden; font-family:Arial,sans-serif;`,
    header: `background-color:${Gray.headerBg}; color:${Gray.headerText}; padding:4px 6px;`,
    headerRow: 'margin:3px 0 0 0;',
    headerTable: 'width:100%; border-collapse:collapse; border-spacing:0; border:0; margin:0;',
    headerLeft: 'width:1%; white-space:nowrap; text-align:left; vertical-align:middle; border:0; padding:0 8px 0 0;',
    headerMid: 'text-align:center; vertical-align:middle; border:0; padding:0;',
    headerRight: 'width:1%; white-space:nowrap; text-align:right; vertical-align:middle; border:0; padding:0 0 0 8px;',
    headerGap: 'display:inline-block; width:10px;',
    title: `display:inline-block; vertical-align:middle; font-size:15px; font-weight:bold; color:${Gray.headerText};`,
    // The loaded journal: a small kind label, then the name as the
    // brightest, largest text in the header.
    journalKind: `display:inline-block; vertical-align:middle; font-size:9px; letter-spacing:1px; text-transform:uppercase; color:${Gray.label}; margin-right:5px;`,
    journalName: 'display:inline-block; vertical-align:middle; font-size:16px; font-weight:bold; margin-right:4px; color:#ffffff; text-decoration:none;',
    headerLabel: `display:inline-block; vertical-align:middle; font-size:11px; margin:0 4px 0 0; color:${Gray.label};`,
    headerSep: `display:inline-block; vertical-align:middle; margin:0 8px; color:${Gray.border}; font-size:14px;`,
    headerLeftCell: 'text-align:left; vertical-align:middle; border:0; padding:0; white-space:nowrap;',
    headerRightCell: 'width:1%; text-align:right; vertical-align:middle; border:0; padding:0 0 0 8px; white-space:nowrap;',
    noJournal: `display:inline-block; vertical-align:middle; font-size:12px; font-style:italic; color:${Gray.headerText};`,
    openBtn: `${btnBase} padding:1px 2px; background-color:${Gray.controlBg}; border:1px solid ${Gray.border};`,

    btn: `${btnBase} padding:2px 6px; margin:1px 2px 1px 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px;`,
    btnOn: `${btnBase} padding:2px 6px; margin:1px 2px 1px 0; color:#ffffff; background-color:${Gray.active}; border:1px solid ${Gray.active}; font-size:11px; font-weight:bold;`,
    // Apply is the one accented action; the rest are plain buttons.
    btnApply: `${btnBase} padding:2px 7px; margin:1px 2px 1px 0; color:#ffffff; background-color:${Gray.active}; border:1px solid ${Gray.active}; font-size:11px; font-weight:bold;`,
    btnDanger: `${btnBase} padding:2px 6px; margin:1px 2px 1px 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px;`,
    btnWarn: `${btnBase} padding:2px 6px; margin:1px 2px 1px 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px;`,
    btnHelp: `${btnBase} width:14px; text-align:center; margin-left:4px; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; border-radius:50%; font-size:10px; font-weight:bold;`,

    // ⚙ and ? sit in round buttons of the same size; the glyph inside gets
    // a larger font but a small line-height, so the button doesn't grow.
    btnIconOn: `${btnBase} width:14px; text-align:center; margin-left:4px; color:#ffffff; background-color:${Gray.active}; border:1px solid ${Gray.active}; border-radius:50%; font-size:10px; font-weight:bold;`,
    iconGlyph: 'display:inline-block; font-size:14px; line-height:10px; vertical-align:top; margin-top:2px; font-weight:normal;',

    // Settings and Help views
    viewTitle: `display:inline-block; vertical-align:middle; font-size:13px; font-weight:bold; color:#ffffff;`,
    viewBar: `background-color:${Gray.sectionBg}; border-bottom:1px solid ${Gray.border}; padding:3px 6px; color:${Gray.text}; font-size:11px;`,
    settingsTable: `width:100%; border-collapse:collapse; border-spacing:0; border:0; margin:0; background-color:${Gray.sectionBg};`,
    settingsLabelCell: `width:110px; vertical-align:top; padding:5px 6px; border:0; border-top:1px solid ${Gray.border}; font-size:10px; font-weight:bold; text-transform:uppercase; color:${Gray.label};`,
    settingsCell: `vertical-align:top; padding:4px 6px; border:0; border-top:1px solid ${Gray.border}; color:${Gray.text}; font-size:11px;`,
    settingsLine: 'margin:0 0 3px 0;',
    settingsName: `display:inline-block; vertical-align:middle; min-width:90px; margin:0 6px 0 0; font-size:11px; color:${Gray.text};`,
    styleShown: `${btnBase} padding:1px 5px; margin:0 2px 2px 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px;`,
    styleHidden: `${btnBase} padding:1px 5px; margin:0 2px 2px 0; color:${Gray.textDisabled}; background-color:${Gray.disabledBg}; border:1px dashed ${Gray.disabledBorder}; font-size:11px; text-decoration:line-through;`,
    helpWrap: 'padding:8px 12px; background-color:#ffffff; color:#000000; font-size:13px;',

    sections: `width:100%; border-collapse:collapse; border-spacing:0; border:0; margin:0; background-color:${Gray.sectionBg};`,
    cellGrid: `width:130px; vertical-align:top; padding:4px; border:0; border-right:1px solid ${Gray.border};`,
    cellFound: `vertical-align:top; padding:4px; border:0; border-right:1px solid ${Gray.border}; color:${Gray.text};`,
    cellRight: `width:160px; vertical-align:top; padding:4px; border:0; color:${Gray.text};`,
    sectionLabel: `font-size:10px; font-weight:bold; text-transform:uppercase; color:${Gray.label}; margin:0 0 2px 0;`,
    foundHead: 'margin:0 0 3px 0;',
    foundLabel: `display:inline-block; vertical-align:middle; font-size:10px; font-weight:bold; text-transform:uppercase; color:${Gray.label}; margin:3px 4px 0 0;`,
    listControls: 'float:right; margin:0 0 0 8px;',
    listGap: 'display:inline-block; width:6px;',
    hint: `font-size:11px; font-style:italic; color:${Gray.label};`,

    gridRow: 'line-height:14px; margin:0 0 1px 0; white-space:nowrap;',
    letter: `${btnBase} width:15px; text-align:center; padding:1px 0; margin:0 1px 0 0; font-size:10px; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; border-radius:2px;`,
    letterOn: `${btnBase} width:15px; text-align:center; padding:1px 0; margin:0 1px 0 0; font-size:10px; color:#ffffff; background-color:${Gray.active}; border:1px solid ${Gray.active}; border-radius:2px; font-weight:bold;`,
    letterOff: `${btnBase} width:15px; text-align:center; padding:1px 0; margin:0 1px 0 0; font-size:10px; color:${Gray.textDisabled}; background-color:${Gray.disabledBg}; border:1px solid ${Gray.disabledBorder}; border-radius:2px;`,

    found: `${btnBase} padding:1px 5px; margin:0 2px 2px 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px;`,
    foundOn: `${btnBase} padding:1px 5px; margin:0 2px 2px 0; color:#ffffff; background-color:${Gray.active}; border:1px solid ${Gray.active}; font-size:11px; font-weight:bold;`,
    rightRow: 'margin:0 0 3px 0;',

    strip: `background-color:${Gray.sectionBg}; border-top:1px solid ${Gray.border}; padding:3px 4px 1px 4px; color:${Gray.text};`,
    thumbLink: 'display:inline-block; vertical-align:middle; margin:0 4px 3px 0; text-decoration:none; outline:none;',
    thumb: `display:block; height:40px; width:auto; max-width:90px; border:1px solid ${Gray.border}; background-color:#ffffff;`,
    thumbOn: 'display:block; height:40px; width:auto; max-width:90px; border:1px solid #822000; outline:2px solid #822000; background-color:#ffffff;',
    notice: 'background-color:#fff3cd; border-bottom:1px solid #b8860b; padding:4px 6px; color:#5c4400; font-size:11px;',
    charNote: `background-color:${Gray.sectionBg}; border-top:1px solid ${Gray.border}; padding:3px 6px; color:#cccccc; font-size:11px; font-style:italic;`,
    confirmText: 'margin-bottom:3px;',

    previewWrap: 'padding:8px;',
    emptyState: 'color:#000000; font-style:italic; padding:16px; text-align:center;',
    sourceBox: 'background-color:#1e1e1e; color:#d4d4d4; font-family:monospace; font-size:11px; white-space:pre-wrap; padding:8px; border-radius:3px;',

    // Image picking in the preview (tested in Layout Pick Test, Dec 2026).
    pickLink: 'text-decoration:none; outline:none;',
    pickMarker: 'outline:3px solid #822000; outline-offset:2px;',
    // Panel in a zero-size, positioned holder so it never reflows the text and
    // sits above Roll20's positioned headings; absolute, so floats can't push it.
    imgHolder: 'display:block; position:relative; width:0; height:0; overflow:visible; margin:0; padding:0; border:0;',
    imgHolderFull: 'display:block; position:relative; height:0; overflow:visible; margin:0; padding:0; border:0;',
    imgPanel: `display:block; position:absolute; top:0; left:0; z-index:100; height:${IMG_PANEL_H}px; padding:0 8px; width:${IMG_PANEL_W}px; ` +
      `overflow:hidden; background-color:${Gray.headerBg}; color:#ffffff; border-radius:6px;` + ' text-align:left; direction:ltr; ' +
      'font-family:Arial,sans-serif; font-size:11px; font-style:normal; font-weight:normal; line-height:20px; ' +
      'letter-spacing:normal; text-indent:0; text-transform:none; white-space:nowrap; opacity:0.99; margin:0;',
    imgPanelInner: 'display:block; padding-top:4px;',
    imgPanelRow: 'display:block; height:20px;',
    // Spans only: a table inside a <p> gets pulled out of the panel by the browser.
    imgGridRow: 'display:block; height:31px; margin:0; padding:0; white-space:nowrap;',
    imgGridCell: 'display:inline-block; vertical-align:top; width:112px; height:28px; padding:2px 4px 0 4px; margin:0; border-top:1px solid #444444; overflow:hidden; white-space:nowrap; line-height:14px; font-size:12px; color:#ffffff; font-family:Arial,sans-serif; text-align:left;',
    imgGridLabel: 'display:block; color:#a8a8a8; font-size:10px; line-height:12px;',
    imgGridValue: 'display:block; color:#ffffff; text-decoration:none; font-size:12px; line-height:16px; overflow:hidden;',
    imgGridValueInline: 'display:inline-block; vertical-align:middle; color:#ffffff; text-decoration:none; font-size:12px; line-height:16px; margin:0 3px;',
    imgStep: `display:inline-block; vertical-align:middle; width:14px; text-align:center; text-decoration:none; font-size:12px; line-height:14px; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; border-radius:2px;`,
    imgRow1: 'display:block; height:22px; margin:0 0 2px 0; padding:0; white-space:nowrap;',
    imgRow1Left: 'display:inline-block; vertical-align:middle; width:520px; white-space:nowrap; font-size:11px; line-height:20px; color:#ffffff;',
    imgRow1Right: 'display:inline-block; vertical-align:middle; width:84px; text-align:right; white-space:nowrap; font-size:11px; line-height:20px; color:#ffffff;',
    imgPanelBtn: `${btnBase} padding:0 5px; margin:0 2px 0 0; color:${Gray.text}; background-color:${Gray.controlBg}; border:1px solid ${Gray.border}; font-size:11px; line-height:16px;`,
    imgPanelPos: 'display:inline-block; vertical-align:middle; margin:0 4px; font-weight:bold; color:#ffffff; font-size:11px;',
    imgPanelClose: 'display:inline-block; vertical-align:middle; margin-left:16px;', // no float: it would leak out of the panel
    imgPropLabel: 'display:inline-block; vertical-align:middle; color:#bdbdbd; margin:0 3px 0 0;',
    imgPropValue: 'display:inline-block; vertical-align:middle; color:#ffffff; margin:0 12px 0 0;',
    imgPropLink: 'display:inline-block; vertical-align:middle; margin:0 12px 0 0; text-decoration:none; border-bottom:1px dotted #bdbdbd; line-height:14px;',
    imgPanelBtnOff: `${btnBase} padding:0 5px; margin:0 2px 0 0; color:${Gray.textDisabled}; background-color:${Gray.disabledBg}; border:1px solid ${Gray.disabledBorder}; font-size:11px; line-height:16px;`,
    imgPanelGap: 'display:inline-block; width:8px;',
    imgPanelLabel: 'display:inline-block; vertical-align:middle; color:#bdbdbd; margin:0 2px 0 2px; font-size:11px;',

    whisperCard: `display:block; max-width:280px; font-family:Arial,sans-serif; background-color:${Gray.sectionBg}; border:1px solid ${Gray.border}; border-radius:4px; padding:10px; color:${Gray.text};`,
    whisperTitle: `font-size:14px; font-weight:bold; margin-bottom:8px; color:${Gray.text};`,
    whisperText: `font-size:12px; margin-bottom:8px; color:${Gray.text};`,
    whisperBtn: `display:inline-block; padding:6px 12px; color:#ffffff; text-decoration:none; background-color:${Gray.active}; border:1px solid ${Gray.active}; border-radius:3px; font-size:13px; font-weight:bold;`
  };

  // Logger

  const Logger = {
    log: (msg) => log(`${PROGRAM_NAME} | ${msg}`),
    debug: (msg) => {
      if (DEBUG) log(`${PROGRAM_NAME} [DEBUG] | ${msg}`);
    },
    error: (msg) => log(`${PROGRAM_NAME} [ERROR] | ${msg}`)
  };

  // State Management

  const State = {

    initialize: () => {
      if (!state[STATE_KEY] || state[STATE_KEY].version !== SCHEMA_VERSION) {
        Logger.log(`Updating Schema to v${SCHEMA_VERSION}`);
        switch (state[STATE_KEY] && state[STATE_KEY].version) {
          case 0.0:
            /* falls through */
          default:
            state[STATE_KEY] = {
              version: SCHEMA_VERSION,
              config: { panelHandoutId: null },
              ui: {}
            };
            break;
        }
      }
      const s = state[STATE_KEY];
      if (!s.config) s.config = { panelHandoutId: null };
      if (!('panelHandoutId' in s.config)) s.config.panelHandoutId = null;
      if (!s.config.playerPanels) s.config.playerPanels = {}; // playerid -> that player's panel handout id
      if (!s.ui) s.ui = {};
      if (!s.undo) s.undo = {}; // per player: last image edits, as text fragments
      // Settings view (GM)
      const c = s.config;
      if (!Array.isArray(c.hiddenStyles)) c.hiddenStyles = []; // style names left out of the style row
      if (!Array.isArray(c.dismissedOld)) c.dismissedOld = []; // old-script names whose warning is dismissed
      if (c.playersEnabled === undefined) c.playersEnabled = true;
      if (!c.defaults) c.defaults = {};
      if (c.defaults.showImages === undefined) c.defaults.showImages = false; // thumbnail strip when the panel opens
      if (c.defaults.stylesOpen === undefined) c.defaults.stylesOpen = false; // style row when the panel opens
      if (c.defaults.widthStep !== 10) c.defaults.widthStep = 5; // % per width -/+ click
      if (!c.helpCopies) c.helpCopies = {}; // playerid (or 'gm') -> written help handout id
    },

    get: () => state[STATE_KEY],

    uiFor: (playerid) => {
      const s = state[STATE_KEY];
      if (!s.ui[playerid]) s.ui[playerid] = {};
      const u = s.ui[playerid];
      if (u.selectedHandoutId === undefined) u.selectedHandoutId = null;
      if (!u.selectedField) u.selectedField = 'notes';
      if (u.selectedStyleName === undefined) u.selectedStyleName = null;
      if (u.showSource === undefined) u.showSource = false;
      if (!u.listFilter) u.listFilter = 'all';
      if (!u.listType) u.listType = 'handouts';
      if (u.nameFilterQuery === undefined) u.nameFilterQuery = '';
      if (!u.recentIds) u.recentIds = [];
      if (u.confirmSanitize === undefined) u.confirmSanitize = false;
      if (u.pick === undefined) u.pick = null; // { id, field, index } of the selected image
      const d = s.config.defaults || {};
      if (u.showImages === undefined) u.showImages = !!d.showImages; // thumbnail strip
      if (u.stylesOpen === undefined) u.stylesOpen = !!d.stylesOpen; // full row of style buttons
      if (u.revertable === undefined) u.revertable = null; // { id, field } this user can revert (see FieldUndo)
      if (u.copiedStyle === undefined) u.copiedStyle = null; // image style copied in the image panel
      if (!u.view) u.view = 'edit'; // 'edit' | 'settings' | 'help'
      if (u.confirmRefreshAll === undefined) u.confirmRefreshAll = false; // Settings: update all built-ins asked
      return u;
    }

  };

  const Parser = {

    parse: (content) => {
      const tokens = content.trim().split(/\s+/);
      const command = tokens.shift();

      const args = {};
      let currentKey = null;

      tokens.forEach(token => {

        if (token.startsWith('--')) {
          currentKey = token.replace(/^--/, '');
          args[currentKey] = true;
          return;
        }

        if (currentKey) {
          if (token.includes('|')) {
            const [k, ...rest] = token.split('|');
            args[currentKey] = rest.join('|') || k;
          } else {
            if (args[currentKey] === true) {
              args[currentKey] = token;
            } else {
              args[currentKey] += ` ${token}`;
            }
          }
        }

      });

      return { command, args };
    }

  };

  const VOID_TAGS = ['br', 'img', 'hr', 'col', 'wbr', 'source', 'track', 'area', 'base', 'embed', 'param', 'input'];
  // hr is allowed through, like br.
  const ALLOWED_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'blockquote', 'pre', 'code',
    'ol', 'ul', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'sup', 'sub',
    'span', 'br', 'hr', 'a', 'img', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th'];

  const TAG_RE = /<(\/?)([a-zA-Z][a-zA-Z0-9:]*)((?:\s+[a-zA-Z:_-][a-zA-Z0-9:_.-]*(?:\s*=\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s"'=<>`]+))?)*)\s*(\/?)\s*>/g;
  const ATTR_RE = /([a-zA-Z:_-][a-zA-Z0-9:_.-]*)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s"'=<>`]+)/g;

  const HtmlUtil = {

    decodeEntities: (str) => {
      let prev = String(str == null ? '' : str);
      for (let i = 0; i < 10; i++) { // safety cap -- real content never nests this deep
        const next = prev
          .replace(/&amp;/gi, '&')
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .replace(/&quot;/gi, '"')
          .replace(/&#0*39;/gi, '\'')
          .replace(/&apos;/gi, '\'');
        if (next === prev) return next;
        prev = next;
      }
      return prev;
    },

    escapeHtml: (str) => HtmlUtil.decodeEntities(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;'),

    escapeAttr: (str) => HtmlUtil.decodeEntities(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;'),

    htmlToPlainText: (html) => String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, '\''),

    tokenize: (html) => {
      const tokens = [];
      let lastIndex = 0, m;
      TAG_RE.lastIndex = 0;
      while ((m = TAG_RE.exec(html))) {
        if (m.index > lastIndex) tokens.push({ type: 'text', value: html.slice(lastIndex, m.index) });
        const closing = m[1] === '/';
        const name = m[2].toLowerCase();
        const attrPart = m[3] || '';
        const selfClose = m[4] === '/';
        let type = closing ? 'close' : (selfClose ? 'self' : 'open');
        if (!closing && VOID_TAGS.includes(name)) type = 'self';
        tokens.push({ type, name, attrPart });
        lastIndex = TAG_RE.lastIndex;
      }
      if (lastIndex < html.length) tokens.push({ type: 'text', value: html.slice(lastIndex) });
      return tokens;
    },

    parseAttrs: (attrPart) => {
      const attrs = {};
      let am;
      ATTR_RE.lastIndex = 0;
      while ((am = ATTR_RE.exec(attrPart))) {
        let val = am[2];
        if ((val[0] === '"' && val[val.length - 1] === '"') || (val[0] === '\'' && val[val.length - 1] === '\'')) {
          val = val.slice(1, -1);
        }
        attrs[am[1].toLowerCase()] = val;
      }
      return attrs;
    },

    buildOpenTag: (name, attrs) => {
      const keys = Object.keys(attrs || {});
      const parts = keys.map(k => `${k}="${HtmlUtil.escapeAttr(attrs[k])}"`);
      return `<${name}${parts.length ? ' ' + parts.join(' ') : ''}>`;
    },

    parseStyleDeclarations: (styleStr) => {
      const result = {};
      (styleStr || '').split(';').forEach(decl => {
        const idx = decl.indexOf(':');
        if (idx === -1) return;
        const prop = decl.slice(0, idx).trim().toLowerCase();
        const val = decl.slice(idx + 1).trim();
        if (prop && val) result[prop] = val;
      });
      return result;
    },

    serializeStyleDeclarations: (obj) => Object.keys(obj || {})
      .map(k => `${k}: ${obj[k]}`)
      .join('; ')

  };

  const CssParser = {

    parse: (cssText) => {
      const rules = {};
      if (!cssText) return rules;

      const noComments = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
      const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
      let m;
      while ((m = ruleRe.exec(noComments))) {
        const selectorsPart = m[1].trim();
        const declsPart = m[2].trim();
        if (!selectorsPart) continue;

        const decls = {};
        declsPart.split(';').forEach(pair => {
          const idx = pair.indexOf(':');
          if (idx === -1) return;
          const prop = pair.slice(0, idx).trim().toLowerCase();
          let val = pair.slice(idx + 1).trim();
          // Roll20 reads "Georgia !important" in a font-family as one font
          // named "georgia important", so the font is lost; drop the flag.
          if (prop === 'font-family') val = val.replace(/\s*!\s*important\s*$/i, '').trim();
          if (prop && val) decls[prop] = val;
        });
        if (!Object.keys(decls).length) continue;

        selectorsPart.split(',').forEach(sel => {
          const selName = sel.trim().toLowerCase().replace(/^a:(link|visited|hover|active|focus)$/, 'a');
          if (!selName) return;
          rules[selName] = Object.assign(rules[selName] || {}, decls);
        });
      }

      return rules;
    }

  };

  const STYLE_WHITELIST = {
    p: ['text-align', 'margin-left'],
    span: ['color', 'background-color']
  };

  const NOOP_TRANSPARENT_BG = /rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/i;

  // hr is block-level: it closes any open heading or paragraph first.
  const CLEANER_BLOCK_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'table', 'blockquote', 'pre', 'hr'];

  const QUOTE_LIKE_CONTAINERS = ['blockquote', 'pre'];

  const STRIP_IF_EMPTY_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'blockquote'];

  const filterStyleForTag = (tagName, styleValue) => {
    const allowed = STYLE_WHITELIST[tagName];
    if (!allowed || !styleValue) return '';
    const kept = [];
    styleValue.split(';').forEach(decl => {
      const idx = decl.indexOf(':');
      if (idx === -1) return;
      const prop = decl.slice(0, idx).trim().toLowerCase();
      const val = decl.slice(idx + 1).trim();
      if (!val || allowed.indexOf(prop) === -1) return;
      if (prop === 'background-color' && NOOP_TRANSPARENT_BG.test(val)) return; // Roll20's own "no highlight" artifact
      kept.push(`${prop}: ${val}`);
    });
    return kept.join('; ');
  };

  // Image Editor's captioned image: layout div holding the img and an italic caption div.
  const IMAGE_UNIT_RE = /<div(?:\s+style="[^"]*")?\s*>\s*<img\b[^>]*>\s*<div\s+style="[^"]*font-style\s*:\s*italic[^"]*"\s*>(?:[^<]|<br\s*\/?>)*<\/div>\s*<\/div>/gi;

  const Cleaner = {

    clean: (rawHtml) => {
      if (!rawHtml) return '';
      let html = String(rawHtml);

      // Strip comments (also covers Word's conditional comments) and any
      // opaque blocks that shouldn't be unwrapped into visible text.
      html = html.replace(/<!--[\s\S]*?-->/g, '');
      html = html.replace(/<(script|style|head|meta|link|xml)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
      html = html.replace(/<(meta|link)\b[^>]*\/?>/gi, '');

      // Captioned images are set aside whole and put back verbatim.
      const imageUnits = [];
      html = html.replace(IMAGE_UNIT_RE, (unit) => {
        imageUnits.push(unit);
        return `[[IMGUNIT:${imageUnits.length - 1}]]`;
      });

      const tokens = HtmlUtil.tokenize(html);
      const stack = [];
      let out = '';

      const closeOpenHeadings = () => {
        while (stack.length && /^h[1-6]$/.test(stack[stack.length - 1].name)) {
          const top = stack.pop();
          if (top.keep) out += `</${top.name}>`;
        }
      };

      const closeSyntheticParaIfOpen = () => {
        const top = stack[stack.length - 1];
        if (top && top.openP) {
          out += '</p>';
          top.openP = false;
        }
      };

      tokens.forEach(tok => {
        if (tok.type === 'text') {
          const textTop = stack[stack.length - 1];
          if (textTop && QUOTE_LIKE_CONTAINERS.indexOf(textTop.name) !== -1 && !textTop.openP && /\S/.test(tok.value)) {
            out += '<p>';
            textTop.openP = true;
          }
          out += tok.value;
          return;
        }

        if (tok.type === 'close') {
          let matchIdx = -1;
          for (let i = stack.length - 1; i >= 0; i--) {
            if (stack[i].name === tok.name) { matchIdx = i; break; }
          }
          if (matchIdx === -1) return; // stray close tag, nothing to match -- ignore
          while (stack.length > matchIdx) {
            const top = stack.pop();
            if (QUOTE_LIKE_CONTAINERS.indexOf(top.name) !== -1 && top.openP) { out += '</p>'; top.openP = false; }
            if (top.keep) out += `</${top.name}>`;
          }
          return;
        }

        const name = tok.name;

        if (CLEANER_BLOCK_TAGS.indexOf(name) !== -1) {
          closeOpenHeadings();
          closeSyntheticParaIfOpen();
        } else {
          const openTop = stack[stack.length - 1];
          if (openTop && QUOTE_LIKE_CONTAINERS.indexOf(openTop.name) !== -1 && !openTop.openP) {
            out += '<p>';
            openTop.openP = true;
          }
        }

        if (ALLOWED_TAGS.indexOf(name) === -1) {
          if (tok.type === 'open') stack.push({ name, keep: false });
          return;
        }

        const rawAttrs = HtmlUtil.parseAttrs(tok.attrPart);

        if (name === 'img') {
          out += HtmlUtil.buildOpenTag(name, rawAttrs);
          return; // img is a void element (VOID_TAGS) -- always self-closing, never pushed onto the stack
        }

        const finalAttrs = {};

        if (rawAttrs.style) {
          const filtered = filterStyleForTag(name, rawAttrs.style);
          if (filtered) finalAttrs.style = filtered;
        }
        if (name === 'a' && rawAttrs.href) finalAttrs.href = rawAttrs.href;
        if (name === 'td' || name === 'th') {
          ['colspan', 'rowspan'].forEach(a => { if (rawAttrs[a]) finalAttrs[a] = rawAttrs[a]; });
        }

        const keep = !(name === 'span' && Object.keys(finalAttrs).length === 0);

        if (tok.type === 'self') {
          if (keep) out += HtmlUtil.buildOpenTag(name, finalAttrs);
          return;
        }

        if (keep) out += HtmlUtil.buildOpenTag(name, finalAttrs);
        stack.push({ name, keep, openP: false }); // openP only ever meaningful on a blockquote frame

      });

      let result = out;
      STRIP_IF_EMPTY_TAGS.forEach(tag => {
        result = result.replace(new RegExp(`<${tag}>\\s*</${tag}>`, 'g'), '');
      });

      result = result.replace(/[ \t]{3,}/g, '  ').trim();
      return result.replace(/\[\[IMGUNIT:(\d+)\]\]/g, (m, i) => imageUnits[+i] !== undefined ? imageUnits[+i] : m);
    },

    stripSpanTags: (html) => {
      const str = String(html || '');
      let out = '';
      let lastIndex = 0;
      let m;
      TAG_RE.lastIndex = 0;
      while ((m = TAG_RE.exec(str))) {
        if (m[2].toLowerCase() !== 'span') continue;
        out += str.slice(lastIndex, m.index);
        lastIndex = TAG_RE.lastIndex;
      }
      out += str.slice(lastIndex);
      return out;
    },

    hasSpanTags: (html) => /<span[\s/>]/i.test(String(html || ''))

  };

  const STYLED_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'blockquote', 'pre', 'code',
    'ol', 'ul', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'sup', 'sub', 'a'];
  const STYLE_RULE_ALIASES = { b: 'strong', i: 'em', strike: 's' };
  const CONTAINER_ALIASES = ['container', 'body', 'bg'];
  // Block tags that end a "just came from a heading" run, for the
  // p.first-of-type rule below.
  const NON_HEADING_BLOCK_TAGS = ['p', 'ul', 'ol', 'li', 'blockquote', 'pre', 'table'];

  const lookupStyleRule = (styleRules, name) => {
    if (styleRules[name]) return styleRules[name];
    const alias = STYLE_RULE_ALIASES[name];
    if (alias && styleRules[alias]) return styleRules[alias];
    return null;
  };

  const CONTAINER_TEXT_PROPS = ['color', 'font', 'font-family', 'font-size', 'font-style',
    'font-weight', 'font-variant', 'line-height', 'letter-spacing', 'word-spacing',
    'text-align', 'text-transform', 'text-shadow', 'text-decoration'];

  const containerTextProps = (rule) => {
    if (!rule) return null;
    const out = {};
    CONTAINER_TEXT_PROPS.forEach(prop => { if (rule[prop] !== undefined) out[prop] = rule[prop]; });
    return Object.keys(out).length ? out : null;
  };

  const resolveContainerRule = (styleRules) => {
    for (let i = 0; i < CONTAINER_ALIASES.length; i++) {
      if (styleRules[CONTAINER_ALIASES[i]]) return styleRules[CONTAINER_ALIASES[i]];
    }
    return null;
  };

  const mergeStyleAttrs = (rawAttrs, rule) => {
    const existing = HtmlUtil.parseStyleDeclarations(rawAttrs.style || '');
    const merged = Object.assign({}, rule, existing); // element's own props win
    return Object.assign({}, rawAttrs, { style: HtmlUtil.serializeStyleDeclarations(merged) });
  };

  const emitOpenTag = (name, rawAttrs, rule) => rule
    ? HtmlUtil.buildOpenTag(name, mergeStyleAttrs(rawAttrs, rule))
    : HtmlUtil.buildOpenTag(name, rawAttrs);

  const resolveRowRule = (styleRules, rowIndex) => {
    let rule = styleRules.tr ? Object.assign({}, styleRules.tr) : null;
    if (rowIndex === 0 && styleRules['tr:first-child']) {
      return Object.assign({}, rule || {}, styleRules['tr:first-child']);
    }
    const position = rowIndex + 1; // CSS nth-child is 1-based
    const parityKey = position % 2 === 0 ? 'tr:nth-child(even)' : 'tr:nth-child(odd)';
    if (styleRules[parityKey]) {
      return Object.assign({}, rule || {}, styleRules[parityKey]);
    }
    return rule;
  };

  const Styler = {

    applyStyle: (cleanHtml, styleRules, opts) => {
      if (!styleRules) return cleanHtml;
      const tokens = HtmlUtil.tokenize(cleanHtml);
      let out = '';
      let afterHeading = true;
      const tableStack = [];
      const containerRuleStack = [];

      tokens.forEach(tok => {
        if (tok.type === 'text') { out += tok.value; return; }

        if (tok.type === 'close') {
          if (tok.name === 'table') tableStack.pop();
          if (QUOTE_LIKE_CONTAINERS.indexOf(tok.name) !== -1 && containerRuleStack.length) containerRuleStack.pop();
          out += `</${tok.name}>`;
          return;
        }

        const name = tok.name;
        const rawAttrs = HtmlUtil.parseAttrs(tok.attrPart);

        // ---- table-aware handling ----
        if (name === 'table') {
          tableStack.push({ rowIndex: 0 });
          afterHeading = false;
          out += emitOpenTag(name, rawAttrs, styleRules.table || null);
          return;
        }
        if (QUOTE_LIKE_CONTAINERS.indexOf(name) !== -1) {
          const containerRule = lookupStyleRule(styleRules, name);
          afterHeading = false;
          out += emitOpenTag(name, rawAttrs, containerRule); // the container element itself still gets the FULL rule, border/padding/margin included
          if (tok.type === 'open') containerRuleStack.push(containerTextProps(containerRule)); // its inner <p> gets only the text-formatting subset -- see CONTAINER_TEXT_PROPS
          return;
        }
        if (name === 'tr' && tableStack.length) {
          const ctx = tableStack[tableStack.length - 1];
          const rule = resolveRowRule(styleRules, ctx.rowIndex);
          ctx.rowIndex++;
          out += emitOpenTag(name, rawAttrs, rule);
          return;
        }
        if ((name === 'td' || name === 'th') && tableStack.length) {
          const rule = (name === 'th' && styleRules.th) ? styleRules.th : (styleRules.td || null);
          out += emitOpenTag(name, rawAttrs, rule);
          return;
        }

        let rule = STYLED_TAGS.indexOf(name) !== -1 ? lookupStyleRule(styleRules, name) : null;

        if (name === 'p') {
          if (containerRuleStack.length) {
            rule = containerRuleStack[containerRuleStack.length - 1];
          } else if (afterHeading && styleRules['p.first-of-type']) {
            rule = Object.assign({}, rule || {}, styleRules['p.first-of-type']);
          }
          afterHeading = false;
        } else if (/^h[1-6]$/.test(name)) {
          afterHeading = true;
        } else if (NON_HEADING_BLOCK_TAGS.indexOf(name) !== -1) {
          afterHeading = false;
        }

        out += emitOpenTag(name, rawAttrs, rule);
      });

      const containerRule = resolveContainerRule(styleRules);
      if (containerRule) {
        // Bio: overflow:hidden keeps the container's background off the floated avatar.
        const finalRule = opts && opts.besideAvatar ? Object.assign({}, containerRule, { overflow: 'hidden' }) : containerRule;
        out = `<div style="${HtmlUtil.escapeAttr(HtmlUtil.serializeStyleDeclarations(finalRule))}">${out}</div>`;
      }
      return out;
    }

  };

  // Field text ('' if empty), or null if the read failed: never write based on null.
  const getHandoutField = (handout, field) => new Promise((resolve) => {
    if (!handout) { resolve(''); return; }
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      Logger.debug(`getHandoutField timed out for "${handout.get('name')}" [${field}]`);
      resolve(null);
    }, 3000);
    try {
      handout.get(realField(handout, field), (val) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        // Roll20 returns the text "null" for a field that was never written
        // (an empty character Bio, for one); treat it as empty.
        resolve(val && val !== 'null' ? val : '');
      });
    } catch (e) {
      if (!done) { done = true; clearTimeout(timer); resolve(null); }
    }
  });

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const TOUCH_MARKER = '​';

  const setHandoutFieldSafe = (handout, field, value) => {
    handout.set(realField(handout, field), value);
    if (field !== 'gmnotes') return Promise.resolve();
    const textField = realField(handout, 'notes'); // 'bio' on a character
    return getHandoutField(handout, 'notes').then(currentNotes => {
      if (currentNotes === null) return; // couldn't read it -- don't touch it, or the text would be lost
      const marked = currentNotes + TOUCH_MARKER;
      handout.set(textField, marked);
      return delay(150)
        .then(() => getHandoutField(handout, 'notes'))
        .then(stillMarked => {
          if (stillMarked === marked) handout.set(textField, currentNotes);
        });
    });
  };

  const computeStyledContent = (rawContent, rawStyleCss, target, field) => {
    const cleanHtml = Cleaner.clean(rawContent);
    const styleRules = rawStyleCss ? CssParser.parse(HtmlUtil.htmlToPlainText(rawStyleCss)) : null;
    const besideAvatar = isCharacter(target) && field === 'notes';
    const styledHtml = styleRules ? Styler.applyStyle(cleanHtml, styleRules, { besideAvatar }) : cleanHtml;
    return { rawContent, cleanHtml, styledHtml };
  };

  // HandoutUtils

  const HandoutUtils = {

    isStyleHandoutName: (name) => /_css$/i.test(String(name || '').trim()),
    styleNameFromHandoutName: (name) => String(name).replace(/_css$/i, '').trim(),

    getTags: (h) => {
      const raw = h.get('tags');
      if (Array.isArray(raw)) return raw.slice();
      try { return JSON.parse(raw || '[]') || []; } catch (e) { return []; }
    },

    setTagsRaw: (h, tags) => {
      try { h.set('tags', JSON.stringify(tags)); } catch (e) { /* ignore */ }
    },

    getBoundStyleName: (h, field) => {
      const prefix = bindingTagPrefix(field);
      const hit = HandoutUtils.getTags(h).find(t => typeof t === 'string' && t.indexOf(prefix) === 0);
      return hit ? hit.slice(prefix.length) : null;
    },

    setBindingTag: (h, field, styleName) => {
      const prefix = bindingTagPrefix(field);
      const tags = HandoutUtils.getTags(h).filter(t => !(typeof t === 'string' && t.indexOf(prefix) === 0));
      tags.push(`${prefix}${styleName}`);
      HandoutUtils.setTagsRaw(h, tags);
    },

    clearBindingTag: (h, field) => {
      const prefix = bindingTagPrefix(field);
      const tags = HandoutUtils.getTags(h).filter(t => !(typeof t === 'string' && t.indexOf(prefix) === 0));
      HandoutUtils.setTagsRaw(h, tags);
    },

    // GM panel "Layout"; each player gets an archived "Layout - <name>".
    getPanelHandout: (playerid) => {
      const s = State.get();
      if (!playerid || playerIsGM(playerid)) {
        let h = s.config.panelHandoutId && getObj('handout', s.config.panelHandoutId);
        if (!h) h = findObjs({ type: 'handout', name: PANEL_NAME })[0];
        if (!h) {
          h = createObj('handout', { name: PANEL_NAME, archived: false });
          Logger.log(`Created panel handout "${PANEL_NAME}"`);
        }
        if (s.config.panelHandoutId !== h.id) s.config.panelHandoutId = h.id;
        return h;
      }
      let h = s.config.playerPanels[playerid] && getObj('handout', s.config.playerPanels[playerid]);
      if (!h) {
        const name = `${PANEL_NAME} - ${whisperName(playerid)}`;
        h = createObj('handout', { name, archived: true, inplayerjournals: playerid, controlledby: playerid });
        s.config.playerPanels[playerid] = h.id;
        Logger.log(`Created player panel handout "${name}"`);
      } else if (h.get('inplayerjournals') !== playerid || h.get('controlledby') !== playerid) {
        h.set({ inplayerjournals: playerid, controlledby: playerid });
      }
      return h;
    },

    isPanelHandoutId: (id) => {
      const c = State.get().config;
      return id === c.panelHandoutId || id === c.undoHandoutId || Object.keys(c.playerPanels || {}).some(k => c.playerPanels[k] === id);
    },

    // GM: everything. Player: only journals they control (controlledby holds
    // their id or "all"); seeing a handout in the journal isn't enough.
    canEdit: (obj, playerid) => {
      if (!obj) return false;
      if (playerIsGM(playerid)) return true;
      const ctl = String(obj.get('controlledby') || '').split(',').map(x => x.trim());
      return ctl.includes(playerid) || ctl.includes('all');
    },

    // Handouts that are never styling targets: Layout's own, the style
    // handouts, and the old scripts' panels and help.
    isUtilityHandoutName: (name) => name === PANEL_NAME || name === HELP_HANDOUT_NAME || name === 'Layout Undo' ||
      String(name).indexOf(`${HELP_HANDOUT_NAME} - `) === 0 ||
      OLD_SCRIPTS.some(o => o.handouts.indexOf(name) !== -1),

    // Help copy on request: "Help: Layout" (GM) or "Help: Layout - <name>" (player only).
    writeHelpCopy: (playerid) => {
      const isGM = playerIsGM(playerid);
      const c = State.get().config;
      const key = isGM ? 'gm' : playerid;
      const name = isGM ? HELP_HANDOUT_NAME : `${HELP_HANDOUT_NAME} - ${whisperName(playerid)}`;
      let h = c.helpCopies[key] && getObj('handout', c.helpCopies[key]);
      if (!h && isGM) h = findObjs({ type: 'handout', name })[0];
      if (!h) {
        h = createObj('handout', isGM ? { name, archived: false }
          : { name, archived: false, inplayerjournals: playerid, controlledby: playerid });
        Logger.log(`Created help handout "${name}"`);
      }
      c.helpCopies[key] = h.id;
      h.set({ notes: buildHelpHtml(h.id, isGM, false), avatar: HANDOUT_AVATAR });
      return h;
    },

    isTargetHandout: (h) => !!h && h.get('_type') === 'handout' && !HandoutUtils.isPanelHandoutId(h.id) &&
      !HandoutUtils.isStyleHandoutName(h.get('name')) &&
      !HandoutUtils.isUtilityHandoutName(h.get('name')),

    describe: (o) => ({
      id: o.id,
      kind: targetKind(o),
      name: o.get('name') || '(unnamed)',
      boundNotes: HandoutUtils.getBoundStyleName(o, 'notes'),
      boundGmnotes: HandoutUtils.getBoundStyleName(o, 'gmnotes')
    }),

    getAllTargetHandouts: () => findObjs({ type: 'handout' })
      .filter(HandoutUtils.isTargetHandout)
      .map(HandoutUtils.describe)
      .sort((a, b) => a.name.localeCompare(b.name)),

    // Every character is listed, including those with empty Bio and GM Notes.
    getAllTargetCharacters: () => findObjs({ type: 'character' })
      .map(HandoutUtils.describe)
      .sort((a, b) => a.name.localeCompare(b.name)),

    getTargetsForList: (ui, playerid) => (ui.listType === 'characters'
      ? HandoutUtils.getAllTargetCharacters()
      : HandoutUtils.getAllTargetHandouts())
      .filter(t => !playerid || playerIsGM(playerid) || HandoutUtils.canEdit(getTarget(t.id), playerid)),

    // A target that may be loaded: an existing character, or a handout that
    // isn't a style or utility handout.
    isValidTarget: (obj) => !!obj && (isCharacter(obj) || HandoutUtils.isTargetHandout(obj)),

    getAllStyleHandouts: () => findObjs({ type: 'handout' })
      .filter(h => HandoutUtils.isStyleHandoutName(h.get('name')))
      .map(h => {
        const tags = HandoutUtils.getTags(h);
        const builtin = tags.indexOf(BUILTIN_TAG) !== -1;
        const styleName = HandoutUtils.styleNameFromHandoutName(h.get('name'));
        const matchingSeed = BUILTIN_STYLE_SEEDS.find(s => s.name === styleName);
        const stale = builtin && !!matchingSeed && tags.indexOf(seedVersionTag(matchingSeed)) === -1;
        return { handoutId: h.id, name: styleName, builtin, stale };
      })
      .sort((a, b) => a.name.localeCompare(b.name)),

    getOutOfSyncBindings: (targets, styles) => {
      const bindings = [];
      targets.forEach(t => {
        if (t.boundNotes) bindings.push({ handoutId: t.id, field: 'notes', styleName: t.boundNotes });
        if (t.boundGmnotes) bindings.push({ handoutId: t.id, field: 'gmnotes', styleName: t.boundGmnotes });
      });
      if (!bindings.length) return Promise.resolve([]);

      return Promise.all(bindings.map(b => {
        const handout = getTarget(b.handoutId);
        if (!handout) return Promise.resolve(null);
        const styleMeta = styles.find(s => s.name === b.styleName);
        if (!styleMeta) return Promise.resolve(null);
        const styleHandout = getObj('handout', styleMeta.handoutId);

        return Promise.all([
          getHandoutField(handout, b.field),
          getHandoutField(styleHandout, 'notes')
        ]).then(([rawContent, rawStyleCss]) => {
          if (rawContent === null || (styleHandout && rawStyleCss === null)) return null;
          const { styledHtml } = computeStyledContent(rawContent, rawStyleCss, handout, b.field);
          return styledHtml !== String(rawContent || '') ? b : null;
        });
      })).then(results => results.filter(Boolean));
    },

    ensureBuiltinStyles: () => {
      BUILTIN_STYLE_SEEDS.forEach(seed => {
        const handoutName = `${seed.name}${STYLE_SUFFIX}`;
        const existing = findObjs({ type: 'handout', name: handoutName })[0];
        if (existing) {
          const existingTags = HandoutUtils.getTags(existing);
          if (existingTags.indexOf(BUILTIN_TAG) === -1) {
            HandoutUtils.setTagsRaw(existing, existingTags.concat([BUILTIN_TAG, seedVersionTag(seed)]));
            Logger.log(`Adopted existing "${handoutName}" as a built-in style handout`);
          }
          return;
        }
        if (seed.renamedFrom) {
          const oldName = `${seed.renamedFrom}${STYLE_SUFFIX}`;
          const old = findObjs({ type: 'handout', name: oldName })[0];
          if (old && HandoutUtils.getTags(old).indexOf(BUILTIN_TAG) !== -1) {
            old.set('name', handoutName);
            migrateStyleBindings(seed.renamedFrom, seed.name);
            Logger.log(`Renamed built-in style handout "${oldName}" -> "${handoutName}"`);
            return;
          }
        }
        const h = createObj('handout', {
          name: handoutName,
          notes: `<pre style="white-space:pre-wrap;">${HtmlUtil.escapeHtml(seed.css)}</pre>`
        });
        HandoutUtils.setTagsRaw(h, [BUILTIN_TAG, seedVersionTag(seed)]);
        Logger.log(`Created built-in style handout "${handoutName}"`);
      });
    },

    refreshBuiltinStyle: (styleName) => {
      const seed = BUILTIN_STYLE_SEEDS.find(s => s.name === styleName);
      if (!seed) return false;
      const h = findObjs({ type: 'handout', name: `${seed.name}${STYLE_SUFFIX}` })[0];
      if (!h || HandoutUtils.getTags(h).indexOf(BUILTIN_TAG) === -1) return false;
      h.set('notes', `<pre style="white-space:pre-wrap;">${HtmlUtil.escapeHtml(seed.css)}</pre>`);
      HandoutUtils.setTagsRaw(h, [BUILTIN_TAG, seedVersionTag(seed)]);
      Logger.log(`Refreshed built-in style handout "${h.get('name')}" to ${seedVersionTag(seed)}`);
      return true;
    }

  };

  // Output

  const whisperName = (playerid) => {
    const p = playerid && getObj('player', playerid);
    return p ? p.get('_displayname') : 'gm';
  };

  const Output = {
    whisper: (playerid, message) => {
      if (/@\{/.test(message)) Logger.error('Outgoing whisper contains a raw @{ reference');
      sendChat(PROGRAM_NAME, `/w "${whisperName(playerid)}" ${message}`, null, { noarchive: true });
    },
    whisperGM: (message) => sendChat(PROGRAM_NAME, `/w gm ${message}`, null, { noarchive: true })
  };

  // Query-safe text: Roll20 query labels and defaults can't hold | , or }.
  const querySafe = (s) => String(s || '').replace(/[|}]/g, ' ').replace(/,/g, ' ').replace(/\s+/g, ' ').trim();

  // ImageEdit: Image Editor 1.1.7's image model. A unit is a bare <img> or a
  // captioned container; each records its position so identical tags edit separately.

  const ImageEdit = {

    LAYOUT_KEYS: ['float', 'display', 'width', 'margin', 'clear'], // on the container while captioned
    CAPTION_STYLE: 'font-size:0.85em; font-style:italic; text-align:center; margin-top:2px;',

    PROPS: {
      width: { type: 'size' },
      height: { type: 'size' },
      'border-radius': { type: 'size' },
      layout: { type: 'enum', values: ['left', 'right', 'center', 'none'] },
      margin: { type: 'margin' },
      clear: { type: 'enum', values: ['none', 'left', 'right', 'both'] },
      title: { type: 'string' },
      alt: { type: 'string' },
      url: { type: 'string' }
    },

    // A preset with styles:null removes all styling (title, alt, url and
    // caption stay).
    PRESETS: [
      { label: 'Remove Styling', styles: null },
      { label: 'Left 30%', styles: { width: '30%', float: 'left', display: 'inline', margin: '0 8px 8px 0' } },
      { label: 'Right 30%', styles: { width: '30%', float: 'right', display: 'inline', margin: '0 0 8px 8px' } },
      { label: 'Left 50%', styles: { width: '50%', float: 'left', display: 'inline', margin: '0 8px 8px 0' } },
      { label: 'Right 50%', styles: { width: '50%', float: 'right', display: 'inline', margin: '0 0 8px 8px' } },
      { label: 'Left 60%', styles: { width: '60%', float: 'left', display: 'inline', margin: '0 8px 8px 0' } },
      { label: 'Right 60%', styles: { width: '60%', float: 'right', display: 'inline', margin: '0 0 8px 8px' } },
      { label: 'Center', styles: { width: '100%', float: 'none', display: 'block', margin: '0 auto' } }
    ],

    // Frame looks (one dropdown in the panel). none clears them.
    FRAME_KEYS: ['border', 'padding', 'background-color', 'box-shadow'],
    FRAMES: [
      { key: 'none', styles: {} },
      { key: 'thin', styles: { border: '1px solid #555555' } },
      { key: 'mat', styles: { border: '1px solid #cccccc', padding: '6px', 'background-color': '#ffffff', 'box-shadow': '1px 2px 6px #888888' } },
      { key: 'rounded', styles: { 'border-radius': '10px' } }
    ],

    applyFrame: (style, key) => {
      const frame = ImageEdit.FRAMES.find(f => f.key === key);
      if (!frame) return style;
      ImageEdit.FRAME_KEYS.forEach(k => delete style[k]);
      return Object.assign(style, frame.styles);
    },

    detectFrame: (st) => {
      if (st.padding && st['background-color']) return 'mat';
      if (st.border && !st.padding) return 'thin';
      if (st['border-radius'] && !st.border && !st['box-shadow']) return 'rounded';
      if (st.border || st['box-shadow'] || st.padding) return 'custom';
      return 'none';
    },

    // Width -/+ in the panel: steps of `pct` (5 or 10, from Settings) for %
    // widths, 10px for px widths; an image with no width starts from 50%.
    stepWidth: (style, dir, pct) => {
      const p = pct === 10 ? 10 : 5;
      const m = String(style.width || '').match(/^(\d+(?:\.\d+)?)(%|px)$/);
      if (!m) style.width = '50%';
      else if (m[2] === '%') style.width = `${Math.min(100, Math.max(p, Math.round(parseFloat(m[1]) / p) * p + dir * p))}%`;
      else style.width = `${Math.max(10, Math.round(parseFloat(m[1]) + dir * 10))}px`;
      return ImageEdit.freeOtherDimension(style, 'width');
    },

    parseStyle: (str) => {
      const o = {};
      if (!str) return o;
      str.split(';').forEach(p => {
        const i = p.indexOf(':');
        if (i === -1) return;
        const k = p.slice(0, i).trim();
        const v = p.slice(i + 1).trim();
        if (k && v) o[k] = v;
      });
      delete o.layout; // an invalid property older Image Editor versions wrote
      return o;
    },

    serialize: (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join('; '),

    validateSize: (v) => /^\d+(\.\d+)?(px|%)$/.test(v) ? v : null,

    validateMargin: (v) => {
      v = v.trim().replace(/\s+/g, ' ');
      return /^((\d+(\.\d+)?(px|%))|0|auto)( ((\d+(\.\d+)?(px|%))|0|auto)){0,3}$/.test(v) ? v : null;
    },

    // Layout is derived from float/display/margin; it is never stored.
    detectLayout: (style) => {
      if (style.float === 'left') return 'left';
      if (style.float === 'right') return 'right';
      if (style.display === 'block' && /auto/.test(style.margin || '')) return 'center';
      return 'none';
    },

    applyLayout: (style, layout) => {
      delete style.float;
      delete style.display;
      if (layout === 'left') { style.float = 'left'; style.display = 'inline'; }
      if (layout === 'right') { style.float = 'right'; style.display = 'inline'; }
      if (layout === 'center') {
        style.float = 'none';
        style.display = 'block';
        const p = (style.margin || '').split(' ').filter(Boolean);
        if (p.length === 0) style.margin = '0 auto';
        else if (p.length <= 2) style.margin = `${p[0]} auto`;
        else style.margin = `${p[0]} auto ${p[2]}`;
      }
      return style;
    },

    htmlToText: (h) => String(h || '')
      .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim(),

    textToHtml: (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),

    // [{ tag, unit, pos, caption (null if uncaptioned), containerStyle, src, style, title, alt }]
    extract: (html) => {
      html = html || '';
      const out = [];
      const attr = (tag, a) => {
        const r = tag.match(new RegExp(`\\s${a}="([^"]*)"`, 'i'));
        return r ? r[1] : '';
      };
      const make = (tag, unit, pos, caption, containerStyle) => ({
        tag, unit, pos, caption, containerStyle,
        src: attr(tag, 'src'), style: attr(tag, 'style'),
        title: attr(tag, 'title'), alt: attr(tag, 'alt')
      });
      const wraps = [];
      const wrapRe = /<div(?:\s+style="([^"]*)")?\s*>\s*(<img\b[^>]*>)\s*<div\s+style="([^"]*)"\s*>([\s\S]*?)<\/div>\s*<\/div>/gi;
      let m;
      while ((m = wrapRe.exec(html)) !== null) {
        if (!/font-style\s*:\s*italic/i.test(m[3]) || /<div\b/i.test(m[4])) continue;
        wraps.push({ start: m.index, end: m.index + m[0].length, unit: m[0],
          containerStyle: m[1] || '', tag: m[2], caption: ImageEdit.htmlToText(m[4]) });
      }
      const imgRe = /<img\b[^>]*>/gi;
      while ((m = imgRe.exec(html)) !== null) {
        const w = wraps.find(x => m.index >= x.start && m.index < x.end);
        if (w) {
          if (!w.done) { w.done = true; out.push(make(w.tag, w.unit, w.start, w.caption, w.containerStyle)); }
          continue;
        }
        out.push(make(m[0], m[0], m.index, null, ''));
      }
      return out;
    },

    // The style being edited: one merged view of image + container.
    effectiveStyle: (img) => {
      const s = ImageEdit.parseStyle(img.style);
      if (img.caption === null) return s;
      ImageEdit.LAYOUT_KEYS.forEach(k => delete s[k]);
      const c = ImageEdit.parseStyle(img.containerStyle);
      // inline-block is added by buildUnit when nothing else positions the
      // container; it is not a user setting.
      if (c.display === 'inline-block' && !c.float && !c.width) delete c.display;
      ImageEdit.LAYOUT_KEYS.forEach(k => { if (c[k]) s[k] = c[k]; });
      return s;
    },

    rebuildTag: (img, styleStr) => {
      const t = img.tag
        .replace(/\sstyle="[^"]*"/i, '')
        .replace(/\stitle="[^"]*"/i, '')
        .replace(/\salt="[^"]*"/i, '')
        .replace(/\ssrc="[^"]*"/i, '');
      const q = (x) => String(x).replace(/"/g, '&quot;');
      const titleAttr = img.title ? ` title="${q(img.title)}"` : '';
      const altAttr = img.alt ? ` alt="${q(img.alt)}"` : '';
      const styleAttr = styleStr ? ` style="${styleStr}"` : '';
      return t.replace(/^<img/i, `<img${styleAttr}${titleAttr}${altAttr} src="${q(img.src || '')}"`);
    },

    // The HTML for a unit from the merged style and caption text.
    buildUnit: (img, style, caption) => {
      if (!caption) return ImageEdit.rebuildTag(img, ImageEdit.serialize(style));
      const outer = {};
      const inner = {};
      Object.keys(style).forEach(k => {
        (ImageEdit.LAYOUT_KEYS.includes(k) ? outer : inner)[k] = style[k];
      });
      if (outer.width) inner.width = '100%';
      else if (!outer.float && !outer.display) outer.display = 'inline-block';
      outer['text-align'] = 'center';
      const tag = ImageEdit.rebuildTag(img, ImageEdit.serialize(inner));
      return `<div style="${ImageEdit.serialize(outer)}">${tag}` +
        `<div style="${ImageEdit.CAPTION_STYLE}">${ImageEdit.textToHtml(caption)}</div></div>`;
    },

    // Replace oldText at pos (or, if the field has shifted, at its first
    // occurrence). pos is -1 if oldText is gone.
    replaceAt: (html, pos, oldText, newText) => {
      if (html.substr(pos, oldText.length) !== oldText) {
        pos = html.indexOf(oldText);
        if (pos === -1) return { html, pos: -1 };
      }
      return { html: html.slice(0, pos) + newText + html.slice(pos + oldText.length), pos };
    },

    // Setting one dimension frees the other and drops its own max/min limits.
    freeOtherDimension: (style, set) => {
      const other = set === 'width' ? 'height' : 'width';
      [other, `max-${other}`, `min-${other}`, `max-${set}`, `min-${set}`].forEach(k => delete style[k]);
      return style;
    },

    // After margin is set, drop leftover margin-top/-right/-bottom/-left.
    tidyMargins: (style) => {
      ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'].forEach(k => delete style[k]);
      return style;
    },

    // Values shown in the panel.
    describe: (img) => {
      const st = ImageEdit.effectiveStyle(img);
      const dec = (v) => HtmlUtil.decodeEntities(v || '');
      return {
        title: dec(img.title), caption: img.caption !== null, alt: dec(img.alt), url: dec(img.src),
        layout: ImageEdit.detectLayout(st), clear: st.clear || 'none',
        width: st.width || '', height: st.height || '', margin: st.margin || '', 'border-radius': st['border-radius'] || '',
        // a max limit, shown when the dimension itself isn't set
        maxWidth: (!st.width && st['max-width']) || '', maxHeight: (!st.height && st['max-height']) || '',
        frame: ImageEdit.detectFrame(st)
      };
    }

  };

  // Query text: | } and commas aren't allowed, colon and # break links; the last
  // two are sent as look-alikes (U+A789, U+FF03) and turned back here.
  const QUERY_COLON = '꞉';
  const QUERY_HASH = '＃';
  const queryDefault = (s) => String(s || '').replace(/\|/g, '/').replace(/}/g, ')')
    .replace(/:/g, QUERY_COLON).replace(/#/g, QUERY_HASH);
  const fromQuery = (s) => String(s || '').split(QUERY_COLON).join(':').split(QUERY_HASH).join('#');

  // Picker: in the preview only, turns each image unit into a pick link and draws
  // the panel under the selected one. Units are counted in document order.

  const UNIT_SCAN_RE = new RegExp(`(${IMAGE_UNIT_RE.source})|(<a\\b[^>]*>\\s*(<img\\b[^>]*>)\\s*<\\/a>)|(<img\\b[^>]*>)`, 'gi');
  const IMG_TAG_RE = /<img\b[^>]*>/i;
  const CAPTION_RE = /<div\s+style="[^"]*font-style\s*:\s*italic[^"]*"\s*>((?:[^<]|<br\s*\/?>)*)<\/div>\s*<\/div>\s*$/i;

  const Picker = {

    // [{ start, end, html, kind: 'caption'|'linked'|'bare', imgTag }]
    scan: (html) => {
      const units = [];
      const str = String(html || '');
      UNIT_SCAN_RE.lastIndex = 0;
      let m;
      while ((m = UNIT_SCAN_RE.exec(str))) {
        const kind = m[1] ? 'caption' : (m[2] ? 'linked' : 'bare');
        const imgTag = kind === 'caption' ? (m[1].match(IMG_TAG_RE) || [''])[0] : (kind === 'linked' ? m[3] : m[4]);
        units.push({ start: m.index, end: m.index + m[0].length, html: m[0], kind, imgTag });
      }
      return units;
    },

    // Values shown in the panel. While captioned, layout lives on the container.
    describe: (unit) => {
      const img = HtmlUtil.parseAttrs(unit.imgTag.replace(/^<img\b/i, '').replace(/\/?>$/, ''));
      const imgStyle = HtmlUtil.parseStyleDeclarations(img.style || '');
      let layoutStyle = imgStyle;
      let caption = null;
      if (unit.kind === 'caption') {
        const open = unit.html.match(/^<div(?:\s+style="([^"]*)")?\s*>/i);
        layoutStyle = HtmlUtil.parseStyleDeclarations(open && open[1] ? HtmlUtil.decodeEntities(open[1]) : '');
        const cap = unit.html.match(CAPTION_RE);
        caption = cap ? HtmlUtil.htmlToPlainText(cap[1]).trim() : '';
      }
      return {
        title: HtmlUtil.decodeEntities(img.title || ''),
        caption: caption !== null,
        alt: HtmlUtil.decodeEntities(img.alt || ''),
        url: HtmlUtil.decodeEntities(img.src || ''),
        layout: Picker.layoutName(layoutStyle),
        clear: layoutStyle.clear || 'none',
        width: layoutStyle.width || imgStyle.width || 'auto',
        height: imgStyle.height || 'auto',
        margin: layoutStyle.margin || 'none',
        radius: imgStyle['border-radius'] || '0'
      };
    },

    layoutName: (st) => {
      const fl = String(st.float || '').toLowerCase();
      if (fl === 'left') return 'Left float';
      if (fl === 'right') return 'Right float';
      if (String(st.display || '').toLowerCase() === 'block' && /auto/.test(st.margin || st['margin-left'] || '')) return 'Center';
      if (String(st.display || '').toLowerCase() === 'block') return 'Block';
      return 'Inline';
    },

    // Index the selected image, clamped/wrapped to the units present.
    selectedIndex: (ui, selected, count) => {
      const p = ui.pick;
      if (!p || !selected || p.id !== selected.id || p.field !== ui.selectedField || !count) return -1;
      return ((p.index % count) + count) % count;
    },

    pickHref: (i) => cmd(`--pick ${i}`),

    // The selected image's link closes the panel instead (click it again).
    wrapLink: (imgTag, i, block, selectedLink) =>
      `<a href="${selectedLink ? cmd('--pick-close') : Picker.pickHref(i)}" title="${selectedLink ? 'Close the image panel' : `Select image ${i + 1}`}" style="${CSS.pickLink}${block ? ' display:block;' : ''}">${imgTag}</a>`,

    addStyle: (tag, extra) => {
      if (/\sstyle="/i.test(tag)) return tag.replace(/\sstyle="([^"]*)"/i, (m, st) => ` style="${st}${/;\s*$/.test(st) || !st ? '' : ';'} ${extra}"`);
      return tag.replace(/^<img\b/i, `<img style="${extra}"`);
    },

    setStyle: (tag, styleObj) => {
      const st = HtmlUtil.escapeAttr(HtmlUtil.serializeStyleDeclarations(styleObj));
      if (/\sstyle="/i.test(tag)) return tag.replace(/\sstyle="[^"]*"/i, ` style="${st}"`);
      return tag.replace(/^<img\b/i, `<img style="${st}"`);
    },

    shortValue: (v, max) => {
      const s = String(v || '');
      if (s.length <= (max || 22)) return HtmlUtil.escapeHtml(s) || '&mdash;';
      return `<span title="${HtmlUtil.escapeAttr(s)}">${HtmlUtil.escapeHtml(s.slice(0, (max || 22) - 1))}&hellip;</span>`;
    },

    // The overlay panel. img is the stored field's image (ImageEdit.extract);
    // undoCount greys out Undo when there is nothing to undo.
    panel: (img, i, count, undoCount, copiedStyle) => {
      const d = img ? ImageEdit.describe(img) : {};
      const b = (href, label, title) => `<a href="${href}" style="${CSS.imgPanelBtn}"${title ? ` title="${title}"` : ''}>${label}</a>`;
      const gap = `<span style="${CSS.imgPanelGap}"></span>`;
      const label = (t) => `<span style="${CSS.imgPanelLabel}">${t}</span>`;
      // A property: label, then its value as a link that opens a prefilled query.
      const prop = (name, key, value, query, max) =>
        `<span style="${CSS.imgPropLabel}">${name}</span>` +
        `<a href="${HtmlUtil.escapeAttr(cmd(`--set-${key} ${query}`))}" style="${CSS.imgPropLink}" title="Change ${name.toLowerCase()}">` +
        `<span style="color:#ffffff;">${Picker.shortValue(value, max)}</span></a>`;
      const text = (name, key, value, max, shown) => prop(name, key, shown || value, `?{${name}|${queryDefault(value)}}`, max);
      const choice = (name, key, value, values) =>
        prop(name, key, value, `?{${name}|${[value].concat(values.filter(v => v !== value)).join('|')}}`);
      const preset = (n, lbl, title) => b(cmd(`--preset ${n}`), lbl, title);
      const captionCmd = d.caption ? cmd('--caption off')
        : (d.title ? cmd('--caption on') : cmd(`--caption on --set-title ?{Title and caption|}`));
      const undo = undoCount
        ? b(cmd('--img-undo'), '&#8630; Undo', 'Undo the last image change')
        : `<span style="${CSS.imgPanelBtnOff}">&#8630; Undo</span>`;

      // Row 1: navigation and presets left; Undo and close right (a table
      // cell, not a float, which would leak out of the panel).
      const row1 = `<span style="${CSS.imgRow1}">` +
        `<span style="${CSS.imgRow1Left}">` +
        b(cmd('--pick-prev'), '&lsaquo;', 'Previous image') +
        `<span style="${CSS.imgPanelPos}">Image ${i + 1} of ${count}</span>` +
        b(cmd('--pick-next'), '&rsaquo;', 'Next image') + gap +
        preset(0, 'Remove Styling', 'Remove all styling (title, alt, URL and caption stay)') + gap +
        label('Left') + preset(1, '30', 'Float left, 30% wide') + preset(3, '50', 'Float left, 50% wide') + preset(5, '60', 'Float left, 60% wide') + gap +
        label('Right') + preset(2, '30', 'Float right, 30% wide') + preset(4, '50', 'Float right, 50% wide') + preset(6, '60', 'Float right, 60% wide') + gap +
        preset(7, 'Center', 'Centered on its own line') + `</span>` +
        `<span style="${CSS.imgRow1Right}">${undo}${b(cmd('--pick-close'), '&#10005;', 'Close (or click the image again)')}</span>` +
        `</span>`;
      // Rows 2-3: a grid, each cell a small label over its value. The value
      // is a link that opens a prefilled query.
      const cell = (name, key, value, query, max) =>
        `<span style="${CSS.imgGridCell}"><span style="${CSS.imgGridLabel}">${name}</span>` +
        `<a href="${HtmlUtil.escapeAttr(cmd(`--set-${key} ${query}`))}" style="${CSS.imgGridValue}" title="Change ${name.toLowerCase()}">` +
        `<span style="color:#ffffff;">${Picker.shortValue(value, max)}</span></a></span>`;
      const tcell = (name, key, value, max, shown) => cell(name, key, shown || value, `?{${name}|${queryDefault(value)}}`, max);
      const ccell = (name, key, value, values) =>
        cell(name, key, value, `?{${name}|${[value].concat(values.filter(v => v !== value)).join('|')}}`);
      const captionCell = `<span style="${CSS.imgGridCell}"><span style="${CSS.imgGridLabel}">Caption</span>` +
        `<a href="${HtmlUtil.escapeAttr(captionCmd)}" style="${CSS.imgGridValue}" title="Also use the title as a caption">` +
        `<span style="color:#ffffff;">${d.caption ? '&#9745; on' : '&#9744; off'}</span></a></span>`;
      // Width cell with - and + steps beside the value.
      const step = (dir, sym, tip) => `<a href="${cmd(`--width-step ${dir}`)}" style="${CSS.imgStep}" title="${tip}"><span style="color:#ffffff;">${sym}</span></a>`;
      const widthCell = `<span style="${CSS.imgGridCell}"><span style="${CSS.imgGridLabel}">Width</span>` +
        step('down', '&minus;', 'Narrower') +
        `<a href="${HtmlUtil.escapeAttr(cmd(`--set-width ?{Width|${queryDefault(d.width)}}`))}" style="${CSS.imgGridValueInline}" title="Change width">` +
        `<span style="color:#ffffff;">${Picker.shortValue(d.width || (d.maxWidth ? `max ${d.maxWidth}` : ''), 9)}</span></a>` +
        step('up', '+', 'Wider') + `</span>`;
      const actionCell = (labelText, text2, href, tip, on) =>
        `<span style="${CSS.imgGridCell}"><span style="${CSS.imgGridLabel}">${labelText}</span>` +
        (on ? `<a href="${href}" style="${CSS.imgGridValue}" title="${tip}"><span style="color:#ffffff;">${text2}</span></a>`
          : `<span style="${CSS.imgGridValue} color:#6a6a6a;" title="${tip}">${text2}</span>`) + `</span>`;
      const copied = !!copiedStyle;
      const grid = `<span style="${CSS.imgGridRow}">` +
        tcell('Title', 'title', d.title, 14) + captionCell + tcell('Alt', 'alt', d.alt, 14) +
        tcell('URL', 'url', d.url, 14) + ccell('Layout', 'layout', d.layout, ImageEdit.PROPS.layout.values) +
        `</span><span style="${CSS.imgGridRow}">` +
        widthCell +
        tcell('Height', 'height', d.height, 14, d.maxHeight ? `max ${d.maxHeight}` : '') +
        tcell('Margin', 'margin', d.margin, 14) + tcell('Radius', 'border-radius', d['border-radius'], 14) +
        ccell('Clear', 'clear', d.clear, ImageEdit.PROPS.clear.values) +
        `</span><span style="${CSS.imgGridRow}">` +
        cell('Frame', 'frame-x', d.frame, `?{Frame|${[d.frame].concat(ImageEdit.FRAMES.map(f => f.key).filter(k => k !== d.frame)).join('|')}}`).replace('--set-frame-x ', '--frame ') +
        actionCell('Style', 'Copy', cmd('--img-copy'), 'Copy this image\'s layout, size, margin, radius, frame and clear', true) +
        actionCell('Paste', 'This image', cmd('--img-paste'), copied ? 'Paste the copied style onto this image' : 'Copy an image\'s style first', copied) +
        actionCell('Paste', 'All images', cmd('--img-paste-all'), copied ? 'Paste the copied style onto every image in this field (one undo step)' : 'Copy an image\'s style first', copied) +
        `<span style="${CSS.imgGridCell}"></span>` +
        `</span>`;
      return `<span style="${CSS.imgPanel}"><span style="${CSS.imgPanelInner}">${row1}${grid}</span></span>`;
    },

    // Selected unit: outline on the image, panel holder under it (or at paragraph end).
    decorateSelected: (unit, i, count, holderOut, rawImg, undoCount) => {
      const panel = Picker.panel(rawImg, i, count, undoCount, Picker.copiedStyle);
      // centered: under a centered image; right: extend left from the holder
      const holder = (full, centered, right) =>
        `<span style="${full ? CSS.imgHolderFull : CSS.imgHolder}">` +
        (centered ? panel.replace(`style="${CSS.imgPanel}`, `style="${CSS.imgPanel} right:0; margin-left:auto; margin-right:auto;`)
          : right ? panel.replace(`style="${CSS.imgPanel}`, `style="${CSS.imgPanel} left:auto; right:0;`) : panel) +
        `</span>`;
      if (unit.kind === 'caption') {
        const open = unit.html.match(/^<div(?:\s+style="([^"]*)")?\s*>/i);
        const cst = HtmlUtil.parseStyleDeclarations(open && open[1] ? HtmlUtil.decodeEntities(open[1]) : '');
        const right = String(cst.float || '').toLowerCase() === 'right';
        let html = unit.html.replace(IMG_TAG_RE, (t) => Picker.wrapLink(Picker.addStyle(t, CSS.pickMarker), i, false, true));
        if (right) {
          // rtl on the container makes the panel extend left; the caption stays ltr
          html = html.replace(/^<div(?:\s+style="([^"]*)")?\s*>/i, (m, st) => `<div style="${st || ''}${st && !/;\s*$/.test(st) ? ';' : ''} direction:rtl;">`);
          html = html.replace(/(<div\s+style="[^"]*font-style\s*:\s*italic[^"]*)(")/i, '$1; direction:ltr;$2');
        }
        return html.replace(/<\/div>\s*$/i, `${holder(false, false, right)}</div>`);
      }
      const attrs = HtmlUtil.parseAttrs(unit.imgTag.replace(/^<img\b/i, '').replace(/\/?>$/, ''));
      const st = HtmlUtil.parseStyleDeclarations(HtmlUtil.decodeEntities(attrs.style || ''));
      const fl = String(st.float || '').toLowerCase();
      const isBlock = String(st.display || '').toLowerCase() === 'block';
      const marked = Picker.addStyle(unit.imgTag, CSS.pickMarker);
      if (fl === 'left' || fl === 'right') {
        // Floated image: a wrapper span takes the float, margins, clear and any % size,
        // with the panel holder inside; the image gets 100% so its size doesn't change.
        const wrap = {};
        const img = Object.assign({}, st);
        ['float', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'clear'].forEach(k => {
          if (img[k] !== undefined) { wrap[k] = img[k]; delete img[k]; }
        });
        if (/%\s*$/.test(String(img.width || ''))) { wrap.width = img.width; img.width = '100%'; }
        if (/%\s*$/.test(String(img['max-width'] || ''))) { wrap['max-width'] = img['max-width']; img['max-width'] = '100%'; }
        wrap.display = 'block';
        img.display = 'block';
        const imgTag = Picker.addStyle(Picker.setStyle(unit.imgTag, img), CSS.pickMarker);
        const hold = `<span style="${CSS.imgHolderFull}">` +
          panel.replace(`style="${CSS.imgPanel}`, `style="${CSS.imgPanel} top:6px;${fl === 'right' ? ' left:auto; right:0;' : ''}`) +
          `</span>`;
        return `<span style="${HtmlUtil.escapeAttr(HtmlUtil.serializeStyleDeclarations(wrap))}">` +
          `${Picker.wrapLink(imgTag, i, true, true)}${hold}</span>`;
      }
      if (isBlock) {
        // Block image (e.g. centered): no wrapper, holder right after it.
        const centered = /auto/.test(String(st.margin || st['margin-left'] || ''));
        return Picker.wrapLink(marked, i, false, true) + holder(true, centered);
      }
      // Image in a line of text: a block here would break the line, so the
      // holder goes at the end of the enclosing paragraph.
      holderOut.html = holder(true);
      return Picker.wrapLink(marked, i, false, true);
    },

    // Preview HTML with every image a pick link, plus the panel if one is selected.
    decorate: (html, ui, selected, rawImages, undoCount) => {
      const units = Picker.scan(html);
      if (!units.length) return { html, count: 0 };
      const sel = Picker.selectedIndex(ui, selected, units.length);
      const holderOut = { html: '' };
      let holderAt = -1;
      let out = '';
      let last = 0;
      units.forEach((u, i) => {
        out += html.slice(last, u.start);
        if (i === sel) {
          out += Picker.decorateSelected(u, i, units.length, holderOut, rawImages[i], undoCount);
          if (holderOut.html) {
            const closer = /<\/(p|div|li|td|th|h[1-6]|blockquote|pre)\s*>/ig;
            closer.lastIndex = u.end;
            const m = closer.exec(html);
            holderAt = m ? m.index : html.length;
          }
        } else if (u.kind === 'caption') out += u.html.replace(IMG_TAG_RE, (t) => Picker.wrapLink(t, i));
        else out += Picker.wrapLink(u.imgTag, i);
        last = u.end;
        // insert the deferred holder once the copy reaches its spot
      });
      if (holderAt === -1) {
        out += html.slice(last);
        return { html: out, count: units.length };
      }
      // Rebuild with the holder inserted at holderAt (an offset in the original
      // html, at or after the selected unit's end).
      let out2 = '';
      last = 0;
      units.forEach((u, i) => {
        if (holderAt >= last && holderAt <= u.start) { out2 += html.slice(last, holderAt) + holderOut.html; last = holderAt; holderAt = Infinity; }
        out2 += html.slice(last, u.start);
        if (i === sel) out2 += Picker.decorateSelected(u, i, units.length, { html: '' }, rawImages[i], undoCount);
        else if (u.kind === 'caption') out2 += u.html.replace(IMG_TAG_RE, (t) => Picker.wrapLink(t, i));
        else out2 += Picker.wrapLink(u.imgTag, i);
        last = u.end;
      });
      if (holderAt !== Infinity) { out2 += html.slice(last, holderAt) + holderOut.html; last = holderAt; }
      out2 += html.slice(last);
      return { html: out2, count: units.length };
    }

  };

  // Renderer -- the panel handout: header / sections table / notices / preview

  const cmd = (args) => `!${COMMAND_NAME}${args ? ' ' + args : ''}`;

  // Set for the panel being drawn: players don't get GM Notes, style editing,
  // built-in refresh, Sync All, help or the old-script notice.
  let renderingForGM = true;
  let renderingPlayer = null;

  const Renderer = {

    journalLink: (obj) =>
      `<span style="${CSS.journalKind}">${isCharacter(obj) ? 'Character' : 'Handout'}</span>` +
      `<a href="${journalUrl(targetKind(obj), obj.id)}" style="${CSS.journalName}" title="Open in Roll20">` +
      `<span style="color:#ffffff;">${HtmlUtil.escapeHtml(obj.get('name') || '(unnamed)')}</span></a>` +
      `<a href="${journalUrl(targetKind(obj), obj.id)}" style="${CSS.openBtn}" title="Open in Roll20">${OPEN_ICON_HTML}</a>`,

    fieldToggle: (ui, selected) => {
      const notesLabel = isCharacter(selected) || (!selected && ui.listType === 'characters') ? 'Bio' : 'Notes';
      if (!renderingForGM) return `<span style="${CSS.btnOn}">${notesLabel}</span>`;
      return `<a href="${cmd('--select-field notes')}" style="${ui.selectedField === 'notes' ? CSS.btnOn : CSS.btn}" title="Work on the ${notesLabel} field">${notesLabel}</a>` +
        `<a href="${cmd('--select-field gmnotes')}" style="${ui.selectedField === 'gmnotes' ? CSS.btnOn : CSS.btn}" title="Work on the GM Notes field">GM Notes</a>`;
    },

    // Style row: collapsed shows (none), the current and applied styles; open shows
    // every style not hidden. Picking only previews; ✓ marks the applied style.
    styleRow: (ui, styles, selected) => {
      const btn = (on, href, label, title) =>
        `<a href="${href}" style="${on ? CSS.btnOn : CSS.btn}"${title ? ` title="${title}"` : ''}>${label}</a>`;
      const current = styles.find(s => s.name === ui.selectedStyleName);
      const hidden = State.get().config.hiddenStyles;
      const applied = selected ? HandoutUtils.getBoundStyleName(selected, ui.selectedField) : null;
      const label = `<span style="${CSS.headerLabel}">Preview style:</span>`;
      const styleBtn = (st, i, on) => {
        const isApplied = st.name === applied;
        const nm = HtmlUtil.escapeHtml(st.name);
        return btn(on, cmd(`--style-index ${i}`), nm + (isApplied ? ' &#10003;' : ''),
          `Preview with ${HtmlUtil.escapeAttr(st.name)}${isApplied ? ' (applied to this field now)' : ''}; Apply makes it stick`);
      };
      // (none), Roll20's default, stays visible so styling can be dropped or
      // restored in one click.
      const none = btn(!current, cmd('--style-index none'), '(none)', 'Preview with no style; Apply or Remove Styling makes it stick');
      if (!ui.stylesOpen) {
        const ci = current ? styles.indexOf(current) : -1;
        const ai = styles.findIndex(st => st.name === applied);
        return `<div style="${CSS.headerRow}">${label}${none}` +
          (current ? styleBtn(current, ci, true) : '') +
          (ai !== -1 && ai !== ci ? styleBtn(styles[ai], ai, false) : '') +
          btn(false, cmd('--toggle-styles'), '&#9662; change', 'Show all styles') + `</div>`;
      }
      const items = [none];
      styles.forEach((st, i) => {
        const on = ui.selectedStyleName === st.name;
        if (!on && st.name !== applied && hidden.indexOf(st.name) !== -1) return;
        items.push(styleBtn(st, i, on));
      });
      items.push(btn(false, cmd('--toggle-styles'), '&#9652; hide', 'Show only the current style'));
      return `<div style="${CSS.headerRow}">${label}${items.join('')}</div>`;
    },

    // Row 1: "Layout | journal ↗ [field]" on the left, actions on the right.
    // Row 2: styles.
    header: (ui, selected, styles, hasSpanTags) => {
      // ⚙ (GM) and ? switch views; clicking the lit one returns to editing.
      const icon = (view, href, glyph, tip) => `<a href="${href}" style="${ui.view === view ? CSS.btnIconOn : CSS.btnHelp}" title="${tip}">${glyph}</a>`;
      const help = (renderingForGM ? icon('settings', cmd('--settings'), `<span style="${CSS.iconGlyph}">&#9881;&#xFE0E;</span>`, `${PROGRAM_NAME} settings`) : '') +
        icon('help', cmd('--help'), '?', `${PROGRAM_NAME} help`);
      const editing = ui.view === 'edit';
      const journal = selected
        ? Renderer.journalLink(selected)
        : `<span style="${CSS.noJournal}">No journal loaded</span>`;
      const kind = selected && isCharacter(selected) ? 'Character' : 'Handout';
      const actions = !editing
        ? `<a href="${cmd('--view edit')}" style="${CSS.btn}" title="Back to editing">&larr; Back</a>`
        : selected
        ? `<a href="${cmd('--apply')}" style="${CSS.btnApply}" title="Apply the chosen style to this ${kind.toLowerCase()}'s field">Apply to ${kind}</a>` +
          `<a href="${cmd('--remove-styling')}" style="${CSS.btnDanger}" title="Take the style off this field, leaving plain HTML">Remove Styling</a>` +
          ((hasSpanTags && !ui.confirmSanitize)
            ? `<a href="${cmd('--confirm-sanitize')}" style="${CSS.btnWarn}" title="This field has &lt;span&gt; tags, often left over from pasted content. Sanitize removes just those tags.">Sanitize Spans</a>`
            : '') +
          (FieldUndo.canRevert(ui)
            ? `<a href="${cmd('--revert')}" style="${CSS.btn}" title="Put back the field as it was before your last Apply, Remove Styling or Sanitize">&#8630; Revert</a>`
            : '') +
          `<a href="${cmd('--toggle-source')}" style="${ui.showSource ? CSS.btnOn : CSS.btn}" title="${ui.showSource ? 'Back to the preview' : 'Show the HTML this field would have with the previewed style'}">${ui.showSource ? 'Preview' : 'HTML'}</a>` +
          `<a href="${cmd('--toggle-images')}" style="${ui.showImages ? CSS.btnOn : CSS.btn}" title="Show or hide thumbnails of this field's images">Images</a>`
        : '';
      const row1 = `<table style="${CSS.headerTable}"><tr>` +
        `<td style="${CSS.headerLeftCell}"><span style="${CSS.title}" title="v${VERSION}">${PROGRAM_NAME}</span>` +
        `<span style="${CSS.headerSep}">|</span>` +
        (editing
          ? `${journal}<span style="${CSS.headerGap}"></span>${Renderer.fieldToggle(ui, selected)}`
          : `<span style="${CSS.viewTitle}">${ui.view === 'settings' ? 'Settings' : 'Help'}</span>`) + `</td>` +
        `<td style="${CSS.headerRightCell}">${actions}${help}</td>` +
        `</tr></table>`;
      return `<div style="${CSS.header}">${row1}${editing ? Renderer.styleRow(ui, styles, selected) : ''}</div>`;
    },

    letterGrid: (ui, allTargets) => {
      const available = new Set();
      allTargets.forEach(t => {
        const first = String(t.name || '').trim().charAt(0).toUpperCase();
        if (/[0-9]/.test(first)) available.add(DIGIT_BUCKET_KEY);
        else if (/[A-Z]/.test(first)) available.add(first);
      });
      const btn = (key, label) => {
        if (!available.has(key)) return `<span style="${CSS.letterOff}">${label}</span>`;
        const on = ui.listFilter === 'letter' && ui.nameFilterQuery === key;
        return `<a href="${cmd(`--letter-filter ${key}`)}" style="${on ? CSS.letterOn : CSS.letter}" title="List names starting with ${label === '#' ? 'a digit' : label}">${label}</a>`;
      };
      const cells = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => btn(l, l));
      cells.push(btn(DIGIT_BUCKET_KEY, '#'));
      const q = ui.listFilter === 'search' ? querySafe(ui.nameFilterQuery) : '';
      cells.push(`<a href="${cmd(`--search ?{Search names|${q}}`)}" style="${ui.listFilter === 'search' ? CSS.letterOn : CSS.letter}" title="Search names (contains)">&#128269;</a>`);
      const rows = [`<div style="${CSS.sectionLabel}">Find a ${ui.listType === 'characters' ? 'character' : 'handout'}</div>`];
      for (let i = 0; i < cells.length; i += 7) rows.push(`<div style="${CSS.gridRow}">${cells.slice(i, i + 7).join('')}</div>`);
      return rows.join('');
    },

    foundSection: (ui, displayTargets, outOfSyncIds) => {
      const noun = ui.listType === 'characters' ? 'characters' : 'handouts';
      let label;
      if (ui.listFilter === 'letter') label = `Found (${ui.nameFilterQuery === DIGIT_BUCKET_KEY ? '#' : HtmlUtil.escapeHtml(ui.nameFilterQuery)})`;
      else if (ui.listFilter === 'search') label = `Found ("${HtmlUtil.escapeHtml(ui.nameFilterQuery)}")`;
      else if (ui.listFilter === 'styled') label = 'Styled';
      else if (ui.listFilter === 'outOfSync') label = 'Needs Sync';
      else label = 'Found';
      const clear = ui.listFilter !== 'all'
        ? ` <a href="${cmd('--list-filter all')}" style="${CSS.btn}" title="Clear the filter">&#10005;</a>` : '';
      const syncAll = (renderingForGM && ui.listFilter === 'outOfSync' && outOfSyncIds && outOfSyncIds.size)
        ? `<a href="${cmd('--sync-all')}" style="${CSS.btnDanger}" title="Re-apply each listed journal's style">Sync All (${outOfSyncIds.size})</a>` : '';
      let body;
      if (ui.listFilter === 'all') {
        body = `<span style="${CSS.hint}">Pick a letter or search.</span>`;
      } else if (!displayTargets.length) {
        body = `<span style="${CSS.hint}">${ui.listFilter === 'outOfSync' ? 'Nothing out of sync.' : `No ${noun} found.`}</span>`;
      } else {
        body = displayTargets.map(t => Renderer.foundButton(ui, t)).join('');
      }
      // List controls float right on the label's line (they drop below it
      // when the cell is narrow): Handouts | Characters, Styled, Needs Sync, ↻.
      const typeBtn = (key, txt) => `<a href="${cmd(`--list-type ${key}`)}" style="${ui.listType === key ? CSS.btnOn : CSS.btn}" title="Find and list ${txt.toLowerCase()}">${txt}</a>`;
      const filterBtn = (key, txt, title) => `<a href="${cmd(`--list-filter ${key}`)}" style="${ui.listFilter === key ? CSS.btnOn : CSS.btn}" title="${title}">${txt}</a>`;
      const controls = `<span style="${CSS.listControls}">` +
        typeBtn('handouts', 'Handouts') + typeBtn('characters', 'Characters') + `<span style="${CSS.listGap}"></span>` +
        filterBtn('styled', 'Styled', 'List journals with a style applied') +
        filterBtn('outOfSync', 'Needs Sync', `List styled journals edited since their style was applied${renderingForGM ? '; Sync All re-applies their styles' : ''}`) +
        `<a href="${cmd('--rescan')}" style="${CSS.btn}" title="Redraw the panel from the current game">&#8635;</a></span>`;
      return `<div style="${CSS.foundHead}">${controls}<span style="${CSS.foundLabel}">${label}</span>${clear}</div>` +
        `<div style="clear:both;"></div>` +
        `${syncAll ? `<div style="${CSS.rightRow}">${syncAll}</div>` : ''}${body}`;
    },

    foundButton: (ui, t) => {
      const on = ui.selectedHandoutId === t.id;
      const mark = (t.boundNotes || t.boundGmnotes) ? ' &#10003;' : '';
      const notesName = t.kind === 'character' ? 'Bio' : 'Notes';
      const styled = [t.boundNotes ? `${notesName} styled with ${t.boundNotes}` : '',
        (t.boundGmnotes && renderingForGM) ? `GM Notes styled with ${t.boundGmnotes}` : ''].filter(Boolean).join('; ');
      const tip = HtmlUtil.escapeAttr(on ? `${t.name} is loaded` : `Load ${t.name}`) + (styled ? ` (${HtmlUtil.escapeAttr(styled)})` : '');
      return `<a href="${cmd(`--select ${t.id}`)}" style="${on ? CSS.foundOn : CSS.found}" title="${tip}">${HtmlUtil.escapeHtml(t.name)}${mark}</a>`;
    },

    rightSection: (ui) => {
      const recent = (ui.recentIds || []).map(id => getTarget(id)).filter(o => HandoutUtils.isValidTarget(o) && (renderingForGM || HandoutUtils.canEdit(o, renderingPlayer)))
        .map(o => Renderer.foundButton(ui, HandoutUtils.describe(o))).join('');
      return `<div style="${CSS.sectionLabel}">Recent</div>` +
        (recent || `<span style="${CSS.hint}">None yet.</span>`);
    },

    oldScriptNotice: () => {
      const dismissed = State.get().config.dismissedOld;
      const active = oldScriptsActive.filter(o => dismissed.indexOf(o.name) === -1);
      if (!active.length || !renderingForGM) return '';
      const many = active.length > 1;
      const names = active.map(o => o.name).join(' and ');
      const handouts = active.reduce((a, o) => a.concat(o.handouts), []).map(n => `"${HtmlUtil.escapeHtml(n)}"`).join(', ');
      return `<div style="${CSS.notice}"><b>${HtmlUtil.escapeHtml(names)} ${many ? 'are' : 'is'} still active.</b> ` +
        `Layout replaces ${many ? 'them' : 'it'}; deactivate ${many ? 'them' : 'it'} on the Mod page. ` +
        `Afterwards these handouts can be deleted: ${handouts}. ` +
        `To keep ${many ? 'them' : 'it'} running anyway, this warning can be dismissed in Settings (&#9881;&#xFE0E;).</div>`;
    },

    // Settings view (GM only). Every button sends a command and the view
    // redraws; nothing is confirmed in chat.
    settingsView: (ui, styles) => {
      const c = State.get().config;
      const b = (on, href, label, title) => `<a href="${href}" style="${on ? CSS.btnOn : CSS.btn}"${title ? ` title="${title}"` : ''}>${label}</a>`;
      const row = (label, content) => `<tr><td style="${CSS.settingsLabelCell}">${label}</td><td style="${CSS.settingsCell}">${content}</td></tr>`;
      const line = (content) => `<div style="${CSS.settingsLine}">${content}</div>`;
      const name = (t) => `<span style="${CSS.settingsName}">${t}</span>`;

      // Styles: click a name to show or hide it in the style row.
      const chips = styles.map((st, i) => {
        const hidden = c.hiddenStyles.indexOf(st.name) !== -1;
        const nm = HtmlUtil.escapeHtml(st.name);
        return `<span style="display:inline-block; margin:0 6px 2px 0; white-space:nowrap;">` +
          `<a href="${cmd(`--style-vis ${i}`)}" style="${hidden ? CSS.styleHidden : CSS.styleShown}" title="${hidden ? 'Hidden from the style row; click to show' : 'Shown in the style row; click to hide'}">${nm}</a>` +
          `<a href="http://journal.roll20.net/handout/${st.handoutId}" style="${CSS.btn}" title="Open &quot;${nm}${STYLE_SUFFIX}&quot; to edit its CSS"><span style="color:${Gray.text};">&#9998;</span></a>` +
          (st.stale ? `<a href="${cmd(`--refresh-builtin ${st.handoutId}`)}" style="${CSS.btnWarn}" title="This built-in's saved CSS predates a script update. Clicking replaces its ENTIRE contents with the current default; hand edits are lost.">&#8635; update</a>` : '') +
          `</span>`;
      }).join('');
      const stale = styles.filter(st => st.stale);
      let builtins;
      if (ui.confirmRefreshAll && stale.length) {
        builtins = `<span style="${CSS.notice} display:inline-block;">Replace the contents of ${stale.length} built-in style handout${stale.length === 1 ? '' : 's'} ` +
          `(${HtmlUtil.escapeHtml(stale.map(st => st.name).join(', '))}) with the current defaults? Hand edits to them are lost.</span> ` +
          b(false, cmd('--refresh-all'), 'Yes, update') + b(false, cmd('--cancel-refresh-all'), 'Cancel');
      } else if (stale.length) {
        builtins = b(false, cmd('--confirm-refresh-all'), `&#8635; Update ${stale.length} out-of-date built-in${stale.length === 1 ? '' : 's'}`,
          'Replace each out-of-date built-in style handout with the current default (asks first)');
      } else {
        builtins = `<span style="${CSS.hint}">Built-in styles are up to date.</span>`;
      }
      const stylesRow = row('Styles',
        line(b(false, cmd('--style-vis all'), 'Show all', 'Show every style in the style row') + b(false, cmd('--style-vis none'), 'Hide all', 'Hide every style from the style row, then show just the ones you use') +
          ` <span style="${CSS.hint}">Click a name to show or hide it in the style row. &#9998; opens its CSS.</span>`) +
        line(chips || `<span style="${CSS.hint}">No styles.</span>`) + line(builtins));

      const d = c.defaults;
      const defaultsRow = row('When opened',
        line(name('Thumbnails') + b(d.showImages, cmd('--default-images on'), 'Shown', 'Show the thumbnail strip when the panel opens') + b(!d.showImages, cmd('--default-images off'), 'Hidden', 'Hide the thumbnail strip when the panel opens')) +
        line(name('Style row') + b(d.stylesOpen, cmd('--default-styles open'), 'Open', 'Show every style when the panel opens') + b(!d.stylesOpen, cmd('--default-styles closed'), 'Closed', 'Show only the current style when the panel opens')) +
        line(`<span style="${CSS.hint}">Applied each time !${COMMAND_NAME} opens the panel.</span>`));
      const imagesRow = row('Images',
        line(name('Width &minus; / +') + b(d.widthStep === 5, cmd('--step-size 5'), '5%', 'Width &minus; and + change a % width by 5%') + b(d.widthStep === 10, cmd('--step-size 10'), '10%', 'Width &minus; and + change a % width by 10%')));

      const panels = Object.keys(c.playerPanels || {}).map(pid => {
        const pl = getObj('player', pid);
        const h = getObj('handout', c.playerPanels[pid]);
        if (!pl || !h) return '';
        return `<a href="http://journal.roll20.net/handout/${h.id}" style="${CSS.btn}" title="Open ${HtmlUtil.escapeAttr(h.get('name'))}"><span style="color:${Gray.text};">${HtmlUtil.escapeHtml(pl.get('_displayname') || '(player)')}</span></a>`;
      }).join('');
      const playersRow = row('Players',
        line(name('Player use') + b(c.playersEnabled, cmd('--players on'), 'On', `Players can use !${COMMAND_NAME} on journals they control`) + b(!c.playersEnabled, cmd('--players off'), 'Off', `Players who type !${COMMAND_NAME} are told it isn't turned on`)) +
        line(name('Player panels') + (panels || `<span style="${CSS.hint}">No player has opened ${PROGRAM_NAME} yet.</span>`)));

      const oldLines = OLD_SCRIPTS.map((o, i) => {
        const active = oldScriptsActive.indexOf(o) !== -1;
        const dismissed = c.dismissedOld.indexOf(o.name) !== -1;
        let status;
        if (!active) status = `<span style="${CSS.hint}">Not active.</span>`;
        else if (dismissed) status = `<span style="${CSS.hint}">Active; warning dismissed.</span> ` + b(false, cmd(`--old-warning ${i} show`), 'Show warning again');
        else status = `<span style="${CSS.hint}">Active; warning shown.</span> ` + b(false, cmd(`--old-warning ${i} dismiss`), 'Dismiss warning', 'Stop showing the warning for this script');
        return line(name(HtmlUtil.escapeHtml(o.name)) + status);
      }).join('');
      const snapshots = Object.keys(State.get().ui).filter(k => State.get().ui[k].revertable).length;
      const upkeepRow = row('Upkeep',
        oldLines +
        line(name('Revert snapshots') + `<span style="${CSS.hint}">${snapshots} stored.</span> ` +
          b(false, cmd('--clear-snapshots'), 'Clear', `Empty the "Layout Undo" handout. Nobody can Revert their last Apply, Remove Styling or Sanitize afterwards.`)));

      return `<table style="${CSS.settingsTable}">${stylesRow}${defaultsRow}${imagesRow}${playersRow}${upkeepRow}</table>`;
    },

    // Help view: the help text, with a button that writes it to a handout.
    helpView: (ui) => {
      const c = State.get().config;
      const key = renderingForGM ? 'gm' : renderingPlayer;
      const copy = c.helpCopies[key] && getObj('handout', c.helpCopies[key]);
      const panelId = HandoutUtils.getPanelHandout(renderingPlayer).id;
      const bar = `<div style="${CSS.viewBar}">` +
        `<a href="${cmd('--write-help')}" style="${CSS.btn}" title="Write this help to ${copy ? 'the' : 'a'} handout${renderingForGM ? '' : ' that only you can see'}">${copy ? 'Rewrite' : 'Write'} help to handout</a>` +
        (copy ? `<a href="http://journal.roll20.net/handout/${copy.id}" style="${CSS.btn}" title="Open ${HtmlUtil.escapeAttr(copy.get('name'))}"><span style="color:${Gray.text};">${HtmlUtil.escapeHtml(copy.get('name'))} ${OPEN_ICON_HTML}</span></a>` : '') +
        `</div>`;
      return bar + `<div style="${CSS.helpWrap}">${buildHelpHtml(panelId, renderingForGM, true)}</div>`;
    },

    confirmBanner: (ui, selected, hasSpanTags, rawContent) => {
      if (!(ui.confirmSanitize && hasSpanTags)) return '';
      const spanCount = (String(rawContent || '').match(/<span[\s/>]/gi) || []).length;
      return `<div style="${CSS.notice}"><div style="${CSS.confirmText}">Remove ${spanCount} &lt;span&gt; tag${spanCount === 1 ? '' : 's'} from this ${targetKind(selected)}'s field? ` +
        `Colors and highlights hidden in them go too; everything else is left alone. This can't be undone.</div>` +
        `<a href="${cmd('--sanitize')}" style="${CSS.btnDanger}">Yes, remove spans</a>` +
        `<a href="${cmd('--cancel-sanitize')}" style="${CSS.btn}">Cancel</a></div>`;
    },

    // Thumbnails; clicking one selects that image.
    thumbStrip: (ui, selected, rawContent) => {
      if (!selected) return '';
      // Strip hidden: while the field has images and none is selected, a
      // one-line hint in the strip's place says the images can be clicked.
      if (!ui.showImages) {
        if (ui.showSource || ui.pick || !ImageEdit.extract(rawContent).length) return '';
        return `<div style="${CSS.strip}"><span style="${CSS.hint}">Click an image in the preview to change its layout, or click Images for thumbnails.</span></div>`;
      }
      const fieldName = ui.selectedField === 'gmnotes' ? 'GM Notes' : (isCharacter(selected) ? 'Bio' : 'Notes');
      const labelText = `Images in ${fieldName}`;
      const label = `<div style="${CSS.sectionLabel}">${labelText}</div>`;
      if (ui.showSource) return `<div style="${CSS.strip}">${label}<span style="${CSS.hint}">Switch back to Preview to pick images.</span></div>`;
      const images = ImageEdit.extract(rawContent);
      if (!images.length) return `<div style="${CSS.strip}">${label}<span style="${CSS.hint}">No images in this field.</span></div>`;
      const sel = Picker.selectedIndex(ui, selected, images.length);
      // Jump to Image links to the nearest h1-h4 above the image (Roll20 links only to those).
      let jump = '';
      if (sel !== -1) {
        const before = String(rawContent || '').slice(0, images[sel].pos);
        const re = /<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]\s*>/gi; // h5/h6 don't take handout links
        let m, heading = '';
        while ((m = re.exec(before))) heading = m[1];
        const text = HtmlUtil.decodeEntities(String(heading).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
        const panelId = HandoutUtils.getPanelHandout(renderingPlayer).id;
        jump = text
          ? ` <a href="http://journal.roll20.net/handout/${panelId}/#${encodeURIComponent(text)}" style="${CSS.btn}" title="Jump to &quot;${HtmlUtil.escapeAttr(text)}&quot;, the heading above this image"><span style="color:${Gray.text};">Jump to Image</span></a>`
          : ` <span style="${CSS.hint}">(no heading above this image to jump to)</span>`;
      }
      const thumbs = images.map((im, i) => {
        const on = i === sel;
        const tip = HtmlUtil.escapeAttr(`Image ${i + 1}${im.title ? ': ' + HtmlUtil.decodeEntities(im.title) : ''}`);
        return `<a href="${on ? cmd('--pick-close') : cmd(`--pick ${i}`)}" style="${CSS.thumbLink}" title="${tip}">` +
          `<img src="${HtmlUtil.escapeAttr(HtmlUtil.decodeEntities(im.src))}" style="${on ? CSS.thumbOn : CSS.thumb}" alt="Image ${i + 1}"></a>`;
      }).join('');
      const pickHint = sel === -1 ? ` <span style="${CSS.hint} text-transform:none; font-weight:normal;">Click a thumbnail, or an image in the preview, to change its layout.</span>` : '';
      return `<div style="${CSS.strip}"><div style="${CSS.sectionLabel}">${labelText}${jump}${pickHint}</div>${thumbs}</div>`;
    },

    body: (ui, allTargets, displayTargets, styles, selected, previewHtml, outOfSyncIds, rawContent) => {
      const hasSpanTags = !!(selected && Cleaner.hasSpanTags(rawContent));
      if (ui.view === 'settings' || ui.view === 'help') {
        const view = ui.view === 'settings' ? Renderer.settingsView(ui, styles) : Renderer.helpView(ui);
        return `<div style="${CSS.wrapper}">${Renderer.header(ui, selected, styles, hasSpanTags)}${Renderer.oldScriptNotice()}${view}</div>`;
      }
      const sections = `<table style="${CSS.sections}"><tr>` +
        `<td style="${CSS.cellGrid}">${Renderer.letterGrid(ui, allTargets)}</td>` +
        `<td style="${CSS.cellFound}">${Renderer.foundSection(ui, displayTargets, outOfSyncIds)}</td>` +
        `<td style="${CSS.cellRight}">${Renderer.rightSection(ui)}</td>` +
        `</tr></table>`;
      const largeNote = (selected && String(rawContent || '').length > LARGE_FIELD_SIZE)
        ? `<div style="${CSS.charNote}">This field is over ${LARGE_FIELD_SIZE.toLocaleString('en-US')} characters. Saving changes while it is open in the journal can freeze the browser; close it first.</div>`
        : '';
      const charNote = largeNote + (sheetNeedsReopen(selected)
        ? `<div style="${CSS.charNote}">This character uses a Beacon or Demiplane sheet, which doesn't redraw while it is open. Close and reopen the sheet to see the change.</div>`
        : '');
      let preview;
      if (!selected) {
        preview = `<div style="${CSS.emptyState}">Pick a letter, search, or use Recent to load a ${ui.listType === 'characters' ? 'character' : 'handout'}.</div>`;
      } else if (ui.showSource) {
        preview = `<div style="${CSS.sourceBox}">${HtmlUtil.escapeHtml(previewHtml)}</div>`;
      } else {
        // No text and no images: say so in words instead of showing a blank
        // (or a style's empty frame).
        const blank = !/<img\b/i.test(rawContent || '') &&
          !String(rawContent || '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|\u200B|\s/g, '');
        const fieldName = ui.selectedField === 'gmnotes' ? 'GM Notes' : (isCharacter(selected) ? 'Bio' : 'Notes');
        preview = (!blank && previewHtml) || `<div style="${CSS.emptyState}">This ${fieldName} field is empty.</div>`;
      }
      return `<div style="${CSS.wrapper}">${Renderer.header(ui, selected, styles, hasSpanTags)}${sections}${Renderer.thumbStrip(ui, selected, rawContent)}` +
        `${Renderer.oldScriptNotice()}${Renderer.confirmBanner(ui, selected, hasSpanTags, rawContent)}${charNote}` +
        // Extra space under the preview keeps a panel near the end visible.
        `<div style="${CSS.previewWrap}${ui.pick && selected && !ui.showSource ? ` padding-bottom:${IMG_PANEL_H + 24}px; overflow:hidden;` : ''}">${preview}</div></div>`;
    }

  };

  // Render / Apply / Remove pipelines

  const computeCleanAndStyled = (ui, targetHandout, styles) => {
    const styleMeta = ui.selectedStyleName && ui.selectedStyleName !== 'none'
      ? styles.find(s => s.name === ui.selectedStyleName) : null;
    const styleHandout = styleMeta ? getObj('handout', styleMeta.handoutId) : null;

    return Promise.all([
      getHandoutField(targetHandout, ui.selectedField),
      getHandoutField(styleHandout, 'notes')
    ]).then(([rawContent, rawStyleCss]) => {
      if (rawContent === null || (styleHandout && rawStyleCss === null)) {
        return { unknown: true, rawContent: rawContent || '', cleanHtml: '', styledHtml: '' };
      }
      return computeStyledContent(rawContent, rawStyleCss, targetHandout, ui.selectedField);
    });
  };

  const filterTargetsForDisplay = (targets, ui, outOfSyncIds) => {
    if (ui.listFilter === 'styled') return targets.filter(t => t.boundNotes || t.boundGmnotes);
    if (ui.listFilter === 'outOfSync') return targets.filter(t => outOfSyncIds && outOfSyncIds.has(t.id));
    if (ui.listFilter === 'letter' || ui.listFilter === 'search') {
      const q = ui.nameFilterQuery || '';
      if (!q) return targets;
      if (ui.listFilter === 'letter' && q === DIGIT_BUCKET_KEY) return targets.filter(t => /^[0-9]/.test(t.name));
      const qLower = q.toLowerCase();
      return targets.filter(t => {
        const n = t.name.toLowerCase();
        return ui.listFilter === 'letter' ? n.indexOf(qLower) === 0 : n.indexOf(qLower) !== -1;
      });
    }
    return targets;
  };

  const renderPanelForPlayer = (playerid) => {
    const ui = State.uiFor(playerid);
    const isGM = playerIsGM(playerid);
    const allTargets = HandoutUtils.getTargetsForList(ui, playerid);
    const styles = HandoutUtils.getAllStyleHandouts();

    const cur = getTarget(ui.selectedHandoutId);
    if (ui.selectedHandoutId && !(HandoutUtils.isValidTarget(cur) && HandoutUtils.canEdit(cur, playerid))) ui.selectedHandoutId = null;
    if (!isGM) ui.selectedField = 'notes'; // players never see GM Notes
    if (!isGM && ui.view === 'settings') ui.view = 'edit';
    if (ui.selectedStyleName && !styles.some(s => s.name === ui.selectedStyleName)) ui.selectedStyleName = null;

    const selected = getTarget(ui.selectedHandoutId);

    const styledWork = selected
      ? computeCleanAndStyled(ui, selected, styles)
      : Promise.resolve({ rawContent: '', cleanHtml: '', styledHtml: '' });

    const outOfSyncWork = ui.listFilter === 'outOfSync'
      ? HandoutUtils.getOutOfSyncBindings(isGM ? allTargets : allTargets.map(t => Object.assign({}, t, { boundGmnotes: null })), styles)
        .then(bindings => new Set(bindings.map(b => b.handoutId)))
      : Promise.resolve(null);

    return Promise.all([styledWork, outOfSyncWork]).then(([{ rawContent, styledHtml }, outOfSyncIds]) => {
      const displayTargets = filterTargetsForDisplay(allTargets, ui, outOfSyncIds);
      let previewHtml = styledHtml;
      if (selected && !ui.showSource) {
        const undoCount = (State.get().undo[playerid] || []).length;
        Picker.copiedStyle = ui.copiedStyle;
        const d = Picker.decorate(styledHtml, ui, selected, ImageEdit.extract(rawContent), undoCount);
        previewHtml = d.html;
        if (ui.pick && Picker.selectedIndex(ui, selected, d.count) === -1) ui.pick = null;
      }
      renderingForGM = isGM;
      renderingPlayer = playerid;
      const body = Renderer.body(ui, allTargets, displayTargets, styles, selected, previewHtml, outOfSyncIds, rawContent);
      renderingForGM = true;
      HandoutUtils.getPanelHandout(playerid).set('notes', body);
    }).catch(err => {
      Logger.error(`render failed: ${err && err.stack ? err.stack : err}`);
    });
  };

  // FieldUndo: per-user snapshot before Apply/Remove/Sanitize, kept as URI-encoded
  // JSON in the archived GM-only "Layout Undo" handout.

  const UNDO_HANDOUT_NAME = 'Layout Undo';

  const FieldUndo = {

    handout: () => {
      const c = State.get().config;
      let h = c.undoHandoutId && getObj('handout', c.undoHandoutId);
      if (!h) h = findObjs({ type: 'handout', name: UNDO_HANDOUT_NAME })[0];
      if (!h) h = createObj('handout', { name: UNDO_HANDOUT_NAME, archived: true, inplayerjournals: '', controlledby: '' });
      c.undoHandoutId = h.id;
      return h;
    },

    read: () => getHandoutField(FieldUndo.handout(), 'notes').then(raw => {
      if (raw === null) return null;
      const text = String(raw || '').replace(/<[^>]*>/g, '').trim();
      if (!text) return {};
      try { return JSON.parse(decodeURIComponent(text)) || {}; } catch (e) { return {}; }
    }),

    write: (data) => {
      FieldUndo.handout().set('notes', encodeURIComponent(JSON.stringify(data)));
    },

    // entry: { id, field, before, after, binding } -- binding is the style
    // bound to the field before the change (null for none)
    save: (playerid, entry) => FieldUndo.read().then(data => {
      if (data === null) return false;
      data[playerid] = entry;
      FieldUndo.write(data);
      State.uiFor(playerid).revertable = { id: entry.id, field: entry.field };
      return true;
    }),

    canRevert: (ui) => !!(ui.revertable && ui.revertable.id === ui.selectedHandoutId && ui.revertable.field === ui.selectedField),

    revert: (playerid) => {
      const ui = State.uiFor(playerid);
      const notice = (t) => Output.whisper(playerid, buildWhisperCard('', null, t));
      return FieldUndo.read().then(data => {
        const entry = data && data[playerid];
        if (!entry) { ui.revertable = null; return null; }
        const obj = getTarget(entry.id);
        if (!obj || !HandoutUtils.canEdit(obj, playerid)) {
          notice('That journal no longer exists or can no longer be edited, so the last change could not be reverted.');
          return null;
        }
        return getHandoutField(obj, entry.field).then(current => {
          if (current === null) { notice('Couldn\'t read the field in time; try Revert again.'); return null; }
          if (current !== entry.after) {
            notice(`<strong>${HtmlUtil.escapeHtml(obj.get('name'))}</strong> has been edited since, so the last change was not reverted.`);
            delete data[playerid];
            FieldUndo.write(data);
            ui.revertable = null;
            return null;
          }
          return setHandoutFieldSafe(obj, entry.field, entry.before).then(() => {
            if (entry.binding) HandoutUtils.setBindingTag(obj, entry.field, entry.binding);
            else HandoutUtils.clearBindingTag(obj, entry.field);
            delete data[playerid];
            FieldUndo.write(data);
            ui.revertable = null;
            Logger.log(`Reverted "${obj.get('name')}" [${entry.field}]`);
          });
        });
      }).then(() => renderPanelForPlayer(playerid));
    }

  };

  const applyStyleToHandout = (playerid) => {
    const ui = State.uiFor(playerid);
    if (!ui.selectedHandoutId) return renderPanelForPlayer(playerid);
    const targetHandout = getTarget(ui.selectedHandoutId);
    if (!targetHandout) return renderPanelForPlayer(playerid);
    const styles = HandoutUtils.getAllStyleHandouts();
    const field = ui.selectedField;
    const styleName = ui.selectedStyleName;

    return computeCleanAndStyled(ui, targetHandout, styles).then(({ rawContent, styledHtml, unknown }) => {
      if (unknown) {
        Logger.error(`Apply skipped for "${targetHandout.get('name')}" [${field}]: couldn't read the field or the style in time`);
        return false;
      }
      return FieldUndo.save(playerid, { id: targetHandout.id, field, before: rawContent, after: styledHtml,
        binding: HandoutUtils.getBoundStyleName(targetHandout, field) })
        .then(() => setHandoutFieldSafe(targetHandout, field, styledHtml)).then(() => true);
    }).then((written) => {
      if (!written) return renderPanelForPlayer(playerid);
      if (styleName && styleName !== 'none') {
        HandoutUtils.setBindingTag(targetHandout, field, styleName);
      } else {
        HandoutUtils.clearBindingTag(targetHandout, field);
      }
      Logger.log(`Applied style "${styleName || '(none)'}" to "${targetHandout.get('name')}" [${field}]`);
      return renderPanelForPlayer(playerid);
    });
  };

  const removeStylingFromHandout = (playerid) => {
    const ui = State.uiFor(playerid);
    if (!ui.selectedHandoutId) return renderPanelForPlayer(playerid);
    const targetHandout = getTarget(ui.selectedHandoutId);
    if (!targetHandout) return renderPanelForPlayer(playerid);
    const field = ui.selectedField;

    return getHandoutField(targetHandout, field).then(rawContent => {
      if (rawContent === null) {
        Logger.error(`Remove Styling skipped for "${targetHandout.get('name')}" [${field}]: couldn't read the field in time`);
        return false;
      }
      const cleanHtml = Cleaner.clean(rawContent);
      return FieldUndo.save(playerid, { id: targetHandout.id, field, before: rawContent, after: cleanHtml,
        binding: HandoutUtils.getBoundStyleName(targetHandout, field) })
        .then(() => setHandoutFieldSafe(targetHandout, field, cleanHtml)).then(() => true);
    }).then((written) => {
      if (!written) return renderPanelForPlayer(playerid);
      HandoutUtils.clearBindingTag(targetHandout, field);
      Logger.log(`Removed styling from "${targetHandout.get('name')}" [${field}]`);
      return renderPanelForPlayer(playerid);
    });
  };

  const sanitizeHandout = (playerid) => {
    const ui = State.uiFor(playerid);
    ui.confirmSanitize = false;
    if (!ui.selectedHandoutId) return renderPanelForPlayer(playerid);
    const targetHandout = getTarget(ui.selectedHandoutId);
    if (!targetHandout) return renderPanelForPlayer(playerid);
    const field = ui.selectedField;

    return getHandoutField(targetHandout, field).then(rawContent => {
      if (rawContent === null) {
        Logger.error(`Sanitize skipped for "${targetHandout.get('name')}" [${field}]: couldn't read the field in time`);
        return false;
      }
      const sanitized = Cleaner.stripSpanTags(rawContent);
      return FieldUndo.save(playerid, { id: targetHandout.id, field, before: rawContent, after: sanitized,
        binding: HandoutUtils.getBoundStyleName(targetHandout, field) })
        .then(() => setHandoutFieldSafe(targetHandout, field, sanitized)).then(() => true);
    }).then((written) => {
      if (!written) return renderPanelForPlayer(playerid);
      Logger.log(`Sanitized <span> tags from "${targetHandout.get('name')}" [${field}]`);
      return renderPanelForPlayer(playerid);
    });
  };

  const syncOneBinding = (binding, styles) => {
    const handout = getTarget(binding.handoutId);
    if (!handout) return Promise.resolve();
    const styleMeta = styles.find(s => s.name === binding.styleName);
    const styleHandout = styleMeta ? getObj('handout', styleMeta.handoutId) : null;

    return Promise.all([
      getHandoutField(handout, binding.field),
      getHandoutField(styleHandout, 'notes')
    ]).then(([rawContent, rawStyleCss]) => {
      if (rawContent === null || (styleHandout && rawStyleCss === null)) return; // unknown -- leave it alone
      const { styledHtml } = computeStyledContent(rawContent, rawStyleCss, handout, binding.field);
      return setHandoutFieldSafe(handout, binding.field, styledHtml);
    });
  };

  const syncAllOutOfSync = (playerid) => {
    const targets = HandoutUtils.getTargetsForList(State.uiFor(playerid), playerid);
    const styles = HandoutUtils.getAllStyleHandouts();
    return HandoutUtils.getOutOfSyncBindings(targets, styles).then(bindings => {
      if (!bindings.length) return renderPanelForPlayer(playerid);
      return bindings
        .reduce((chain, binding) => chain.then(() => syncOneBinding(binding, styles)), Promise.resolve())
        .then(() => {
          Logger.log(`Sync All: re-applied styling to ${bindings.length} out-of-sync field(s)`);
          return renderPanelForPlayer(playerid);
        });
    });
  };

  // Help text for the Help view and help copies. linkId: handout for section links;
  // forGM: include GM parts; inPanel: the in-panel copy.
  const buildHelpHtml = (linkId, forGM, inPanel) => {
    const builtinNames = BUILTIN_STYLE_SEEDS.map(s => s.name).sort((a, b) => a.localeCompare(b));
    const sectionLink = (heading) => `<a href="http://journal.roll20.net/handout/${linkId}/#${encodeURIComponent(heading)}">${heading}</a>`;
    const step = State.get().config.defaults.widthStep;
    const gear = '&#9881;&#xFE0E;';
    const sections = ['Quick start', 'The panel', 'Images'].concat(forGM ? ['Players', 'Styles are handouts', 'Keeping styled content in sync', 'Settings'] : ['Styles']);

    return `<div>` +
      `<h1>${PROGRAM_NAME}</h1>` +
      `<p>${PROGRAM_NAME} styles the text of handouts (Notes${forGM ? ' and GM Notes' : ''}) and characters (Bio${forGM ? ' and GM Notes' : ''}), ` +
      `and the images in them. Pick a look, such as an old letter, a book page or a computer readout, and apply it to text ` +
      `that is already written. ${PROGRAM_NAME} changes how the text looks, not what it says, and the styling can be swapped ` +
      `or removed at any time.</p>` +
      `<p>Jump to: ${sections.map(sectionLink).join(' &middot; ')}</p>` +

      `<h2>Quick start</h2>` +
      `<ol>` +
      `<li>Type <code>!${COMMAND_NAME}</code> in chat and click the button it whispers to open ` +
      `${forGM ? `the "${PANEL_NAME}" handout` : `your "${PANEL_NAME} - &lt;your name&gt;" handout`}.</li>` +
      `<li>Choose Handouts or Characters, then click a letter (or the search button) and click a name in the Found section.</li>` +
      (forGM ? `<li>Choose the field: Notes (Bio, for a character) or GM Notes.</li>` : '') +
      `<li>Click <b>&#9662; change</b> on the Preview style row and pick a style. The preview below the controls shows how the field would look with it.</li>` +
      `<li>Click Apply. Remove Styling, or applying a different style, changes or undoes it later.</li>` +
      `</ol>` +

      `<h2>The panel</h2>` +
      `<p>The dark header shows the loaded handout or character (click its name or the open icon to open it in Roll20)` +
      `${forGM ? ', the field toggle' : ''} and the actions: Apply, Remove Styling, Sanitize Spans, Revert, HTML and Images. ` +
      `${forGM ? `${gear} opens Settings and ` : ''}? opens this help; click it again, or &larr; Back, to return.</p>` +
      `<ul>` +
      `<li><b>Preview style row:</b> (none) and the style being previewed. Picking a style only changes the preview; Apply puts it on the field. ` +
      `The style already applied to the field is marked &#10003;. <b>&#9662; change</b> shows every style; <b>&#9652; hide</b> folds the row again.</li>` +
      `<li><b>A&ndash;Z grid:</b> lists the names starting with that letter in the Found section. # lists names starting with a digit; ` +
      `the magnifying glass searches for names containing some text. Greyed-out letters have no names.</li>` +
      `<li><b>Found:</b> click a name to load it. A check mark means a style is applied to it.</li>` +
      `<li><b>Handouts | Characters:</b> which kind of journal the grid and filters list.` +
      `${forGM ? ' Every character is listed, even one with an empty Bio.' : ' Only journals you control are listed.'}</li>` +
      `<li><b>Styled</b> and <b>Needs Sync</b> list journals with a style applied, or styled journals edited since; ` +
      `&#8635; redraws the panel.</li>` +
      `<li><b>Recent:</b> the last ${RECENT_MAX} journals you loaded.</li>` +
      `<li><b>Sanitize Spans</b> appears only when the field has &lt;span&gt; tags, often left over from pasted text. ` +
      `It removes just those tags, after asking.</li>` +
      `<li><b>Revert</b> appears after Apply, Remove Styling or Sanitize and puts the field back as it was before your ` +
      `last one of those, unless it has been edited since. Each user can revert only their own last change.</li>` +
      `<li><b>HTML</b> shows the HTML the field would have with the chosen style.</li>` +
      `<li><b>Images</b> shows thumbnails of the field's images (see Images, below).</li>` +
      `</ul>` +
      `<p>Classic character sheets update as soon as a style is applied. Beacon and Demiplane sheets don't redraw ` +
      `while open: close and reopen the sheet to see the result.</p>` +

      `<h2>Images</h2>` +
      `<p>Click an image in the preview to select it. A panel opens under it (or at the end of its paragraph) ` +
      `with &lsaquo; &rsaquo; to step through the images, the presets (Remove Styling, Left and Right at 30, 50 or 60%, ` +
      `Center), and every setting: title, caption, alt text, URL, layout, clear, width, height, margin and corner radius. ` +
      `Click a value to change it. Setting a width lets the height follow it (and the reverse), so the image keeps its ` +
      `proportions; &minus; and + beside the width change it in ${step}% steps. <b>Frame</b> picks a border look (thin, mat, rounded) ` +
      `or none. <b>Copy</b> remembers the image's look (layout, size, margin, radius, frame, clear, but not its title, alt ` +
      `text or URL); <b>Paste</b> puts it on another image, or on every image in the field at once. ` +
      `Undo reverses your last ${UNDO_DEPTH} image changes (a paste to all images counts as one). ` +
      `Click the image again, or &#10005;, to close the panel.</p>` +
      `<p>The <b>Images</b> button shows thumbnails of every image in the field; click one to select it. ` +
      `This helps with images that are too small or hidden to click in the preview. <b>Jump to Image</b> scrolls the panel ` +
      `to the heading above the selected image.</p>` +
      `<p>A caption always shows the image's title.</p>` +

      (forGM
        ? `<h2>Players</h2>` +
          `<p>Players can use <code>!${COMMAND_NAME}</code> too, unless Player use is turned off in Settings. Each player gets their ` +
          `own archived "${PANEL_NAME} - &lt;name&gt;" handout, opened from the link the command whispers. Players see and change only ` +
          `handouts and characters they control (their name, or All Players, in "Can be edited &amp; controlled by"), only Notes or ` +
          `Bio, never GM Notes. Settings, editing style handouts, updating built-in styles and Sync All are for the GM.</p>` +

          `<h2>Styles are handouts</h2>` +
          `<p>Every style is a handout named "&lt;Name&gt;${STYLE_SUFFIX}" holding plain CSS, for example "Parchment${STYLE_SUFFIX}". ` +
          `To add a style, create a handout named "YourStyleName${STYLE_SUFFIX}" and write CSS in its Notes; it appears in the ` +
          `style row. In Settings, &#9998; beside a style opens its handout. ` +
          `Layout ignores <code>!important</code> on <code>font-family</code>, because Roll20 would read it as part of the font's name; ` +
          `it is kept on every other property. Small caps show in character Bios but not in handouts, which Roll20 draws without them. ` +
          `Built in: ${HtmlUtil.escapeHtml(builtinNames.join(', '))}. When a script update changes a built-in style, Settings shows ` +
          `an update button for it; updating replaces that handout's whole contents.</p>` +
          `<p>More ready-made styles: <a href="${STYLE_LIBRARY_URL}">Style library</a>. New to CSS? ` +
          `<a href="https://www.codecademy.com/learn/learn-css">Learn CSS</a> is a free course.</p>` +

          `<h2>Keeping styled content in sync</h2>` +
          `<p>If a styled field is edited afterwards in Roll20's own editor, the text and its style can drift apart. ` +
          `Needs Sync lists every journal in that state, and Sync All re-applies each one's style.</p>` +

          `<h2>Settings</h2>` +
          `<ul>` +
          `<li><b>Styles:</b> click a style's name to show or hide it in the style row; Show all and Hide all do every style at once. ` +
          `A hidden style still works: fields already styled with it keep it, Sync All still updates them, and it appears in the ` +
          `row while it is the current style. New styles start shown. &#9998; opens a style's CSS; out-of-date built-ins can be ` +
          `updated one at a time or together.</li>` +
          `<li><b>When opened:</b> whether the thumbnails and the full style row show each time <code>!${COMMAND_NAME}</code> opens the panel.</li>` +
          `<li><b>Images:</b> the width &minus; / + step, 5% or 10%.</li>` +
          `<li><b>Players:</b> turn player use on or off, and open any player's panel.</li>` +
          `<li><b>Upkeep:</b> dismiss the warning about Handout Formatter or Image Editor still being active, and clear the ` +
          `Revert snapshots kept in the "Layout Undo" handout.</li>` +
          `</ul>`
        : `<h2>Styles</h2>` +
          `<p>The GM sets up which styles are offered. Ask the GM for a new one.</p>`) +

      `<h2>Commands</h2>` +
      `<p><code>!${COMMAND_NAME}</code> &mdash; opens the panel. Everything else is done by clicking in the panel.</p>` +
      (inPanel ? '' : `<p>This copy was written from the panel's Help view and isn't updated by itself; write it again after a ${PROGRAM_NAME} update.</p>`) +

      `<p><i>${PROGRAM_NAME} v${VERSION}</i></p>` +
      `</div>`;
  };

  const buildWhisperCard = (buttonLabel, handoutId, text) =>
    `<div style="${CSS.whisperCard}">` +
    `<div style="${CSS.whisperTitle}">${PROGRAM_NAME}</div>` +
    (text ? `<div style="${CSS.whisperText}">${text}</div>` : '') +
    (handoutId ? `<a href="http://journal.roll20.net/handout/${handoutId}" style="${CSS.whisperBtn}"><span style="color:#ffffff;">${HtmlUtil.escapeHtml(buttonLabel)}</span></a>` : '') +
    `</div>`;

  // Image edits (ported from Image Editor's handleEdit and handleUndo).
  // Every image change is one write of the selected unit, recorded for undo.

  const IMAGE_SET_KEYS = ['title', 'alt', 'url', 'layout', 'clear', 'width', 'height', 'margin', 'border-radius'];

  const pushUndo = (playerid, entry) => {
    const s = State.get();
    if (!s.undo[playerid]) s.undo[playerid] = [];
    const stack = s.undo[playerid];
    stack.push(entry);
    while (stack.length > UNDO_DEPTH) stack.shift();
  };

  // args: the parsed command (set-<prop>, caption, preset)
  const editSelectedImage = (playerid, args) => {
    const ui = State.uiFor(playerid);
    const obj = getTarget(ui.selectedHandoutId);
    if (!obj || !ui.pick || ui.pick.id !== obj.id || ui.pick.field !== ui.selectedField) return renderPanelForPlayer(playerid);
    const field = ui.selectedField;
    return getHandoutField(obj, field).then(text => {
      if (text === null) {
        Logger.error(`Image edit skipped for "${obj.get('name')}" [${field}]: couldn't read the field in time`);
        return null;
      }
      const images = ImageEdit.extract(text);
      if (!images.length) return null;
      const index = ((ui.pick.index % images.length) + images.length) % images.length;
      const img = images[index];
      let style;
      let caption = img.caption;

      const sets = IMAGE_SET_KEYS.filter(k => args[`set-${k}`] !== undefined)
        .map(k => ({ property: k, value: fromQuery(args[`set-${k}`] === true ? '' : String(args[`set-${k}`])) }));

      if (sets.length || args['caption'] !== undefined) {
        style = ImageEdit.effectiveStyle(img);
        let titleEdited = false;
        let marginSet = false;
        sets.forEach(x => {
          const conf = ImageEdit.PROPS[x.property];
          const value = x.value.trim();
          if (x.property === 'url') { if (value) img.src = value; return; }
          if (x.property === 'title') { img.title = value; titleEdited = true; return; }
          if (x.property === 'alt') { img.alt = value; return; }
          if (x.property === 'clear') {
            if (!value || value === 'none') delete style.clear;
            else if (conf.values.includes(value)) style.clear = value;
            return;
          }
          if (x.property === 'layout') {
            if (!value || value === 'none') style = ImageEdit.applyLayout(style, 'none');
            else if (conf.values.includes(value)) style = ImageEdit.applyLayout(style, value);
            if (value === 'center') marginSet = true;
            return;
          }
          if (!value) { delete style[x.property]; return; }
          if (conf.type === 'size') {
            const v = ImageEdit.validateSize(value);
            if (v) {
              style[x.property] = v;
              if (x.property === 'width' || x.property === 'height') ImageEdit.freeOtherDimension(style, x.property);
            }
          }
          if (conf.type === 'margin') { const v = ImageEdit.validateMargin(value); if (v) { style.margin = v; marginSet = true; } }
        });
        if (marginSet) ImageEdit.tidyMargins(style);
        // The caption always shows the title text.
        let captioned = img.caption !== null;
        if (args['caption'] === 'on') captioned = true;
        if (args['caption'] === 'off') captioned = false;
        if (titleEdited && !img.title) captioned = false; // a blank title removes the caption
        caption = null;
        if (captioned) {
          caption = img.title || img.caption || null;
          if (caption) img.title = caption;
        }
      } else if (args['frame'] !== undefined) {
        style = ImageEdit.applyFrame(ImageEdit.effectiveStyle(img), String(args['frame']).trim());
      } else if (args['width-step'] !== undefined) {
        style = ImageEdit.stepWidth(ImageEdit.effectiveStyle(img), String(args['width-step']).trim() === 'down' ? -1 : 1, State.get().config.defaults.widthStep);
      } else if (args['img-copy']) {
        ui.copiedStyle = ImageEdit.effectiveStyle(img);
        return null;
      } else if (args['img-paste']) {
        if (!ui.copiedStyle) return null;
        style = Object.assign({}, ui.copiedStyle);
      } else if (args['img-paste-all']) {
        if (!ui.copiedStyle) return null;
        // Every image in the field, in one write and one undo step. Parts are
        // recorded at their positions in the new text, left to right.
        let out = '';
        let last = 0;
        const parts = [];
        images.forEach(im => {
          const unit = ImageEdit.buildUnit(im, Object.assign({}, ui.copiedStyle), im.caption);
          out += text.slice(last, im.pos);
          if (unit !== im.unit) parts.push({ pos: out.length, before: im.unit, after: unit });
          out += unit;
          last = im.pos + im.unit.length;
        });
        out += text.slice(last);
        if (!parts.length) return null;
        pushUndo(playerid, { id: obj.id, field, parts });
        return setHandoutFieldSafe(obj, field, out);
      } else if (args['preset'] !== undefined) {
        const preset = ImageEdit.PRESETS[parseInt(args['preset'], 10)];
        if (!preset) return null;
        style = preset.styles === null ? {} : Object.assign(ImageEdit.effectiveStyle(img), preset.styles);
        if (preset.styles && preset.styles.width) ImageEdit.freeOtherDimension(style, 'width');
        if (preset.styles && preset.styles.margin) ImageEdit.tidyMargins(style);
      } else {
        return null;
      }

      const newUnit = ImageEdit.buildUnit(img, style, caption);
      if (newUnit === img.unit) return null;
      const r = ImageEdit.replaceAt(text, img.pos, img.unit, newUnit);
      if (r.pos === -1) return null;
      pushUndo(playerid, { id: obj.id, field, pos: r.pos, before: img.unit, after: newUnit });
      return setHandoutFieldSafe(obj, field, r.html);
    }).then(() => renderPanelForPlayer(playerid));
  };

  const undoImageEdit = (playerid) => {
    const s = State.get();
    const stack = s.undo[playerid] || [];
    const entry = stack[stack.length - 1];
    if (!entry) return renderPanelForPlayer(playerid);
    const obj = getTarget(entry.id);
    const notice = (t) => Output.whisper(playerid, buildWhisperCard('', null, t));
    if (!obj) {
      stack.pop();
      notice('The journal for the last image change no longer exists, so it could not be undone.');
      return renderPanelForPlayer(playerid);
    }
    if (!HandoutUtils.canEdit(obj, playerid)) {
      notice(`You don't control <strong>${HtmlUtil.escapeHtml(obj.get('name'))}</strong> any more, so the last image change there can't be undone.`);
      return renderPanelForPlayer(playerid);
    }
    return getHandoutField(obj, entry.field).then(text => {
      if (text === null) {
        notice(`Couldn't read <strong>${HtmlUtil.escapeHtml(obj.get('name'))}</strong> in time; try Undo again.`);
        return null;
      }
      let r;
      if (entry.parts) {
        // A Paste to all: undo right to left so earlier positions stay valid.
        r = { html: text, pos: 0 };
        for (let i = entry.parts.length - 1; i >= 0 && r.pos !== -1; i--) {
          const part = entry.parts[i];
          const step = ImageEdit.replaceAt(r.html, part.pos, part.after, part.before);
          r = step.pos === -1 ? { html: text, pos: -1 } : { html: step.html, pos: entry.parts[0].pos };
        }
      } else {
        r = ImageEdit.replaceAt(text, entry.pos, entry.after, entry.before);
      }
      stack.pop();
      if (r.pos === -1) {
        notice(`That part of <strong>${HtmlUtil.escapeHtml(obj.get('name'))}</strong> has changed since, so the last image change could not be undone.`);
        return null;
      }
      // Show the restored image: load its journal, field, and select it.
      const ui = State.uiFor(playerid);
      if (ui.selectedHandoutId !== obj.id) selectTarget(ui, obj.id);
      ui.selectedField = entry.field;
      const index = entry.parts ? (ui.pick && ui.pick.id === obj.id ? ui.pick.index : 0)
        : ImageEdit.extract(r.html).findIndex(im => im.pos === r.pos);
      ui.pick = index === -1 ? null : { id: obj.id, field: entry.field, index };
      return setHandoutFieldSafe(obj, entry.field, r.html);
    }).then(() => renderPanelForPlayer(playerid));
  };

  // Commands (Single Root)

  const selectTarget = (ui, id) => {
    const obj = getTarget(id);
    if (!HandoutUtils.isValidTarget(obj)) return false;
    ui.selectedHandoutId = obj.id;
    ui.confirmSanitize = false; // a confirmation never carries over to another journal
    ui.recentIds = [obj.id].concat((ui.recentIds || []).filter(r => r !== obj.id)).slice(0, RECENT_MAX);
    if (isCharacter(obj) && ui.selectedField !== 'notes' && ui.selectedField !== 'gmnotes') ui.selectedField = 'notes';
    const bound = HandoutUtils.getBoundStyleName(obj, ui.selectedField);
    if (bound) ui.selectedStyleName = bound;
    return true;
  };

  // Commands players can't use: Settings and its actions, built-in style
  // updates, Sync All.
  const GM_ONLY_ARGS = ['refresh-builtin', 'sync-all', 'settings', 'style-vis', 'confirm-refresh-all', 'refresh-all',
    'cancel-refresh-all', 'default-images', 'default-styles', 'step-size', 'players', 'old-warning', 'clear-snapshots'];

  const Commands = {

    root: (msg, parsed) => {
      const playerid = msg.playerid;
      if (!playerid || playerid === 'API' || !getObj('player', playerid)) return Promise.resolve();
      const isGM = playerIsGM(playerid);
      const { args } = parsed;
      const ui = State.uiFor(playerid);
      const rerender = () => renderPanelForPlayer(playerid);

      // Players: no GM Notes, no GM-only actions, and every command that
      // changes a journal re-checks that they control it.
      if (!isGM) {
        if (!State.get().config.playersEnabled) {
          Output.whisper(playerid, buildWhisperCard('', null, `${PROGRAM_NAME} isn't turned on for players in this game.`));
          return Promise.resolve();
        }
        if (GM_ONLY_ARGS.some(k => args[k] !== undefined)) return rerender();
        if (args['select-field'] === 'gmnotes') return rerender();
        const changes = args['apply'] || args['remove-styling'] || args['sanitize'] || args['confirm-sanitize'] ||
          args['caption'] !== undefined || args['preset'] !== undefined || IMAGE_SET_KEYS.some(k => args[`set-${k}`] !== undefined) ||
          args['frame'] !== undefined || args['width-step'] !== undefined || args['img-paste'] || args['img-paste-all'] || args['revert'];
        if (changes && !HandoutUtils.canEdit(getTarget(ui.selectedHandoutId), playerid)) {
          ui.selectedHandoutId = null;
          ui.pick = null;
          return rerender();
        }
      }

      if (args['select']) {
        if (HandoutUtils.canEdit(getTarget(String(args['select'])), playerid)) selectTarget(ui, String(args['select']));
        return rerender();
      }
      if (args['list-type']) {
        ui.listType = args['list-type'] === 'characters' ? 'characters' : 'handouts';
        ui.listFilter = 'all';
        ui.nameFilterQuery = '';
        return rerender();
      }
      if (args['select-field']) {
        ui.selectedField = args['select-field'] === 'gmnotes' ? 'gmnotes' : 'notes';
        ui.confirmSanitize = false;
        const h = getTarget(ui.selectedHandoutId);
        const bound = h ? HandoutUtils.getBoundStyleName(h, ui.selectedField) : null;
        if (bound) ui.selectedStyleName = bound;
        return rerender();
      }
      if (args['style-index'] !== undefined) {
        const v = String(args['style-index']).trim();
        if (v === 'none') ui.selectedStyleName = null;
        else {
          const style = HandoutUtils.getAllStyleHandouts()[parseInt(v, 10)];
          if (style) ui.selectedStyleName = style.name;
        }
        return rerender();
      }
      if (args['refresh-builtin']) {
        const h = getObj('handout', String(args['refresh-builtin']));
        const ok = h && HandoutUtils.refreshBuiltinStyle(HandoutUtils.styleNameFromHandoutName(h.get('name')));
        if (!ok) Logger.error(`Refresh requested for "${args['refresh-builtin']}" but it isn't a built-in style handout`);
        return rerender();
      }
      if (args['pick'] !== undefined) {
        const n = parseInt(args['pick'], 10);
        if (ui.selectedHandoutId && !isNaN(n)) ui.pick = { id: ui.selectedHandoutId, field: ui.selectedField, index: n };
        return rerender();
      }
      if (args['pick-next'] || args['pick-prev']) {
        if (ui.pick) ui.pick.index += args['pick-next'] ? 1 : -1;
        return rerender();
      }
      if (IMAGE_SET_KEYS.some(k => args[`set-${k}`] !== undefined) || args['caption'] !== undefined || args['preset'] !== undefined ||
        args['frame'] !== undefined || args['width-step'] !== undefined || args['img-copy'] || args['img-paste'] || args['img-paste-all']) {
        return editSelectedImage(playerid, args);
      }
      if (args['img-undo']) return undoImageEdit(playerid);
      if (args['revert']) return FieldUndo.revert(playerid);
      if (args['pick-close']) {
        ui.pick = null;
        return rerender();
      }
      if (args['toggle-styles']) {
        ui.stylesOpen = !ui.stylesOpen;
        return rerender();
      }
      if (args['toggle-images']) {
        ui.showImages = !ui.showImages;
        return rerender();
      }
      if (args['toggle-source']) {
        ui.showSource = !ui.showSource;
        return rerender();
      }
      if (args['list-filter']) {
        const f = args['list-filter'];
        const requested = f === 'outOfSync' ? 'outOfSync' : (f === 'styled' ? 'styled' : 'all');
        ui.listFilter = ui.listFilter === requested ? 'all' : requested;
        ui.nameFilterQuery = '';
        return rerender();
      }
      if (args['letter-filter']) {
        const raw = args['letter-filter'];
        const key = (raw === true || !raw) ? '' : String(raw).trim().toUpperCase();
        if (!key) return rerender();
        if (ui.listFilter === 'letter' && ui.nameFilterQuery === key) {
          ui.listFilter = 'all';
          ui.nameFilterQuery = '';
        } else {
          ui.listFilter = 'letter';
          ui.nameFilterQuery = key;
        }
        return rerender();
      }
      if (args['search'] !== undefined) {
        const q = args['search'] === true ? '' : String(args['search']).trim();
        ui.listFilter = q ? 'search' : 'all';
        ui.nameFilterQuery = q;
        return rerender();
      }
      if (args['apply']) return applyStyleToHandout(playerid);
      if (args['remove-styling']) return removeStylingFromHandout(playerid);
      if (args['confirm-sanitize']) {
        ui.confirmSanitize = true;
        return rerender();
      }
      if (args['cancel-sanitize']) {
        ui.confirmSanitize = false;
        return rerender();
      }
      if (args['sanitize']) return sanitizeHandout(playerid);
      if (args['sync-all']) return syncAllOutOfSync(playerid);
      if (args['rescan']) return rerender();

      // Views: ⚙ and ? toggle; --view edit is the Back button.
      if (args['settings'] || args['help'] || args['view']) {
        const want = args['settings'] ? 'settings' : (args['help'] ? 'help' : 'edit');
        ui.view = (want !== 'edit' && ui.view === want) ? 'edit' : want;
        ui.confirmRefreshAll = false;
        return rerender();
      }
      if (args['write-help']) {
        HandoutUtils.writeHelpCopy(playerid);
        return rerender();
      }

      // Settings (GM only; players were turned away above)
      const c = State.get().config;
      if (args['style-vis'] !== undefined) {
        const v = String(args['style-vis']).trim();
        const all = HandoutUtils.getAllStyleHandouts().map(st => st.name);
        if (v === 'all') c.hiddenStyles = [];
        else if (v === 'none') c.hiddenStyles = all.slice();
        else {
          const nm = all[parseInt(v, 10)];
          if (nm) {
            const at = c.hiddenStyles.indexOf(nm);
            if (at === -1) c.hiddenStyles.push(nm); else c.hiddenStyles.splice(at, 1);
          }
        }
        c.hiddenStyles = c.hiddenStyles.filter(n => all.indexOf(n) !== -1); // forget deleted styles
        return rerender();
      }
      if (args['confirm-refresh-all'] || args['cancel-refresh-all']) {
        ui.confirmRefreshAll = !!args['confirm-refresh-all'];
        return rerender();
      }
      if (args['refresh-all']) {
        ui.confirmRefreshAll = false;
        HandoutUtils.getAllStyleHandouts().filter(st => st.stale).forEach(st => HandoutUtils.refreshBuiltinStyle(st.name));
        return rerender();
      }
      if (args['default-images'] !== undefined) {
        c.defaults.showImages = String(args['default-images']).trim() === 'on';
        return rerender();
      }
      if (args['default-styles'] !== undefined) {
        c.defaults.stylesOpen = String(args['default-styles']).trim() === 'open';
        return rerender();
      }
      if (args['step-size'] !== undefined) {
        c.defaults.widthStep = String(args['step-size']).trim() === '10' ? 10 : 5;
        return rerender();
      }
      if (args['players'] !== undefined) {
        c.playersEnabled = String(args['players']).trim() !== 'off';
        return rerender();
      }
      if (args['old-warning'] !== undefined) {
        const [n, what] = String(args['old-warning']).trim().split(/\s+/);
        const o = OLD_SCRIPTS[parseInt(n, 10)];
        if (o) {
          c.dismissedOld = c.dismissedOld.filter(x => x !== o.name);
          if (what === 'dismiss') c.dismissedOld.push(o.name);
        }
        return rerender();
      }
      if (args['clear-snapshots']) {
        FieldUndo.write({});
        Object.keys(State.get().ui).forEach(k => { State.get().ui[k].revertable = null; });
        return rerender();
      }

      // Bare !layout: open the panel in the editing view, with the
      // thumbnail strip and style row as Settings says.
      ui.view = 'edit';
      ui.showImages = !!c.defaults.showImages;
      ui.stylesOpen = !!c.defaults.stylesOpen;
      return rerender().then(() => {
        const panel = HandoutUtils.getPanelHandout(playerid);
        Output.whisper(playerid, buildWhisperCard(`Open ${PROGRAM_NAME}`, panel.id));
      });
    }

  };

  // Input Handler

  const handleInput = (msg) => {
    if (msg.type !== 'api') return;
    const parsed = Parser.parse(msg.content);
    if (String(parsed.command).toLowerCase() !== `!${COMMAND_NAME}`) return;
    try {
      Promise.resolve(Commands.root(msg, parsed)).catch(err => {
        Logger.error(`${msg.content}: ${err && err.stack ? err.stack : err}`);
        Output.whisper(msg.playerid, `${PROGRAM_NAME} error: ${HtmlUtil.escapeHtml(String(err && err.message ? err.message : err))}`);
      });
    } catch (err) {
      Logger.error(`${msg.content}: ${err && err.stack ? err.stack : err}`);
      Output.whisper(msg.playerid, `${PROGRAM_NAME} error: ${HtmlUtil.escapeHtml(String(err && err.message ? err.message : err))}`);
    }
  };

  // Initialization

  // Runs at ready, when every active script has loaded, so reading another
  // script's top-level const can't hit it before it is initialized.
  const checkOldScripts = () => {
    oldScriptsActive = OLD_SCRIPTS.filter(o => {
      try { return o.present(); } catch (e) { return false; }
    });
    const dismissed = State.get().config.dismissedOld;
    const warn = oldScriptsActive.filter(o => dismissed.indexOf(o.name) === -1);
    if (!warn.length) return;
    const names = warn.map(o => o.name).join(' and ');
    Output.whisperGM(buildWhisperCard('', null,
      `${HtmlUtil.escapeHtml(names)} ${warn.length > 1 ? 'are' : 'is'} still active. ` +
      `${PROGRAM_NAME} replaces ${warn.length > 1 ? 'them' : 'it'}; deactivate ${warn.length > 1 ? 'them' : 'it'} on the Mod page.`));
  };

  const checkInstall = () => {
    Logger.log(`v${VERSION} [${new Date(LAST_UPDATE * 1000)}]`);
    State.initialize();
    HandoutUtils.ensureBuiltinStyles();
    HandoutUtils.getPanelHandout();
    checkOldScripts();
    return true;
  };

  on('ready', () => {
    if (checkInstall()) on('chat:message', handleInput);
  });

  return {
    version: VERSION
  };

})();
