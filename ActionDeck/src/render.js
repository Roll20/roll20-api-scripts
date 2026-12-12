// Drawing a deck into its journal handout, and keeping the handout shared
// with the players who control the character.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  DRAW_GAP_MS,
  ENTRY_KIND,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  REDRAW_DELAY_MS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { entryButtons, entryLabel, groupedEntries, isStale, resourceValue } from './deck.js';
import { getDirectionStyle, keepCodeLtr, packWord, sideStyle, t } from './i18n.js';
import { controllers, getAttr } from './sheet.js';
import { getDeck, getLang, getSettings, getState } from './state.js';
import { ensureIcon, escapeHtml, escapeQueryLabel, toText } from './utils.js';

// One size for every deck button: a fixed width (a long label wraps inside),
// the same border and padding for both kinds, text centred.
const DECK_BUTTON = [
  'display:inline-block',
  'box-sizing:border-box',
  'width:4.4em',
  'min-height:1.9em',
  'padding:3px 4px',
  'margin:1px 2px',
  'border-radius:3px',
  'text-align:center',
  'vertical-align:middle',
  'white-space:normal',
  'line-height:1.3',
  'text-decoration:none',
  'font-size:0.9em',
].join(';');

// Roll20's handout styles draw a frame round every table and cell unless the
// style says border:none, so the deck's table and cells set it before their
// own row divider.
const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:12px 14px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:10px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:10px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.6em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.85em;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  table: 'width:100%;border-collapse:collapse;border:none;',
  name: `color:${COLOR_TEXT};padding:4px 6px;border:none;border-bottom:1px solid ${COLOR_BORDER};font-weight:bold;`,
  stale: `color:${COLOR_MUTED};padding:4px 6px;border:none;border-bottom:1px solid ${COLOR_BORDER};text-decoration:line-through;`,
  detail: `color:${COLOR_MUTED};font-size:0.85em;font-weight:normal;margin-left:6px;`,
  buttons: `padding:4px 6px;border:none;border-bottom:1px solid ${COLOR_BORDER};text-align:right;white-space:nowrap;`,
  // The count between a counter's buttons takes the width of a button, so the
  // buttons around it stay in their columns.
  value: `display:inline-block;width:3.9em;text-align:center;vertical-align:middle;color:${COLOR_HEADER_TEXT};font-weight:bold;font-size:1.1em;margin:0 2px;`,
  btn: `${DECK_BUTTON};background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};font-weight:bold;`,
  btnDark: `${DECK_BUTTON};background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};`,
  // The Create macro button at the foot: one wide button.
  btnWide: `display:inline-block;box-sizing:border-box;width:16em;padding:3px 8px;margin:1px 2px;border-radius:3px;text-align:center;text-decoration:none;font-size:0.9em;background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};`,
  empty: `color:${COLOR_MUTED};text-align:center;margin:14px 0;`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:14px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
};

const timers = new Map();

// Decks waiting to be drawn, by name, and whether the next draw is arranged.
const waiting = new Map();
let drawing = false;

/**
 * Returns the name of a character's deck handout.
 *
 * @param {object} character Roll20 character.
 * @returns {string} Handout name.
 */
export function deckTitle(character) {
  return getSettings().deckName.replace('{character}', character.get('name') || '?');
}

/**
 * Builds one button.
 *
 * @param {{label: string, command: string, primary: boolean}} button Button.
 * @returns {string} HTML anchor.
 */
export function deckButtonHtml(button) {
  return `<a href="${escapeHtml(button.command)}" style="${button.primary ? STYLE.btn : STYLE.btnDark}">${escapeHtml(button.label)}</a>`;
}

/**
 * Lists every button of a deck as "Section - Button description", for the
 * macro dialog.
 *
 * @param {string} charId Character ID.
 * @param {(entry: object) => object[]} [buttonsOf] Gives an entry's buttons, when they are known already.
 * @param {string} [lang] Locale code.
 * @returns {{label: string, ref: string}[]} Options; ref is "<entry id>:<button id>".
 */
export function macroOptions(
  charId,
  buttonsOf = (entry) => entryButtons(charId, entry),
  lang = getLang()
) {
  const options = [];
  for (const { group, entries } of groupedEntries(charId)) {
    for (const entry of entries) {
      const name = packWord(entryLabel(charId, entry), lang);
      for (const button of buttonsOf(entry)) {
        const suffix = button.id === 'main' ? '' : ` (${packWord(button.label, lang)})`;
        const prefix = group ? `${packWord(group, lang)} - ` : '';
        options.push({
          label: `${prefix}${name}${suffix}`,
          ref: `${entry.id}:${button.id}`,
        });
      }
    }
  }
  return options;
}

/**
 * Builds the command behind the "Create an Action Deck Macro" button: a
 * drop-down of every button on the deck, then what to create.
 *
 * @param {string} charId Character ID.
 * @param {string} lang Locale code.
 * @param {(entry: object) => object[]} [buttonsOf] Gives an entry's buttons, when they are known already.
 * @returns {string} Chat command, or an empty string when the deck has no buttons.
 */
export function macroCommand(charId, lang, buttonsOf) {
  const options = macroOptions(charId, buttonsOf, lang);
  if (options.length === 0) {
    return '';
  }
  const list = options.map((o) => `${escapeQueryLabel(o.label)},${o.ref}`).join('|');
  const kinds = [
    `${escapeQueryLabel(t('macro.kindMacro', lang))},macro`,
    `${escapeQueryLabel(t('macro.kindAction', lang))},action`,
  ].join('|');
  return `${COMMAND} macro ${charId} ?{${t('macro.promptButton', lang)}|${list}} ?{${t('macro.promptKind', lang)}|${kinds}}`;
}

/**
 * Builds the HTML of a deck.
 *
 * @param {string} charId Character ID.
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
export function buildDeckHtml(charId, lang) {
  const character = getObj('character', charId);
  const name = character?.get('name') || '?';
  const detailStyle = sideStyle(STYLE.detail, lang);
  const buttonsStyle = sideStyle(STYLE.buttons, lang);
  // Working out a button reads its whole roll, so each is done once.
  const known = new Map();
  const buttonsOf = (entry) => {
    if (!known.has(entry.id)) {
      known.set(entry.id, entryButtons(charId, entry));
    }
    return known.get(entry.id);
  };
  const buttonHtml = (button) => deckButtonHtml({ ...button, label: packWord(button.label, lang) });
  const sections = groupedEntries(charId).map(({ group, entries }) => {
    const rows = entries.map((entry) => {
      const label = escapeHtml(packWord(entryLabel(charId, entry), lang));
      if (isStale(charId, entry)) {
        return `<tr><td style="${STYLE.stale}">${label}</td><td style="${buttonsStyle}"><span style="${detailStyle}">${escapeHtml(t('deck.stale', lang))}</span></td></tr>`;
      }
      const buttons = buttonsOf(entry);
      if (entry.kind === ENTRY_KIND.RESOURCE) {
        const { value, max } = resourceValue(charId, entry);
        const shown = max === null ? `${value}` : `${value} / ${max}`;
        return `<tr><td style="${STYLE.name}">${label}</td><td style="${buttonsStyle}">${buttonHtml(buttons[0])}<span style="${STYLE.value}">${shown}</span>${buttonHtml(buttons[1])}</td></tr>`;
      }
      if (entry.kind === ENTRY_KIND.COMMAND) {
        return `<tr><td style="${STYLE.name}" colspan="2">${buttons.map(buttonHtml).join('')}</td></tr>`;
      }
      const ammo = entry.ammoAttr
        ? `<span style="${detailStyle}">${escapeHtml(entry.ammoLabel)} ${escapeHtml(toText(getAttr(charId, entry.ammoAttr)) || '0')}</span>`
        : '';
      return `<tr><td style="${STYLE.name}">${label}${ammo}</td><td style="${buttonsStyle}">${buttons.map(buttonHtml).join('')}</td></tr>`;
    });
    return { title: group ? packWord(group, lang) : t('deck.ungrouped', lang), rows };
  });
  const macro = macroCommand(charId, lang, buttonsOf);
  const footer = macro
    ? `<div><a href="${escapeHtml(macro)}" style="${STYLE.btnWide}">${escapeHtml(t('buttons.createMacro', lang))}</a></div>`
    : '';
  return deckFrame(
    name,
    sections,
    footer,
    lang,
    escapeHtml(t('deck.empty', lang, { command: COMMAND }))
  );
}

/**
 * Builds the outside of a deck handout: its title, its sections and its foot.
 *
 * @param {string} name Title (a character or a shared deck).
 * @param {{title: string, rows: string[]}[]} sections Sections with their table rows (trusted HTML).
 * @param {string} footerHtml Trusted HTML shown above the foot line.
 * @param {string} lang Locale code.
 * @param {string} emptyHtml Trusted HTML shown when there are no sections.
 * @returns {string} HTML string.
 */
export function deckFrame(name, sections, footerHtml, lang, emptyHtml) {
  const body =
    sections.length > 0
      ? sections
          .map(
            (s) =>
              `<div style="${STYLE.section}">${escapeHtml(s.title)}</div><table style="${STYLE.table}">${s.rows.join('')}</table>`
          )
          .join('')
      : `<p style="${STYLE.empty}">${emptyHtml}</p>`;
  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${escapeHtml(name)} ✦</h1>
      <p style="${STYLE.subtitle}">${SCRIPT_NAME} • v${SCRIPT_VERSION}</p>
    </div>
    ${body}
    <div style="${STYLE.footer}">
      ${footerHtml}
      <div>${escapeHtml(t('deck.footer', lang, { command: COMMAND }))}</div>
    </div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Draws a deck into its handout now, creating the handout when needed, and
 * shares it with the character's controlling players.
 *
 * @param {string} charId Character ID.
 * @returns {object|null} The handout, or null when there is no deck or character.
 */
export function drawDeck(charId) {
  const deck = getDeck(charId);
  const character = getObj('character', charId);
  if (!deck || !character) {
    return null;
  }
  const title = deckTitle(character);
  let handout = deck.handoutId ? getObj('handout', deck.handoutId) : null;
  if (!handout) {
    handout =
      findObjs({ _type: 'handout', name: title })[0] || createObj('handout', { name: title });
  }
  if (!handout) {
    return null;
  }
  deck.handoutId = handout.id;
  ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
  if (handout.get('name') !== title) {
    handout.set('name', title);
  }
  const settings = getSettings();
  const owners = controllers(character);
  let viewers = owners;
  if (settings.deckSharing === 'all') {
    viewers = ['all'];
  } else if (settings.deckSharing === 'journal') {
    const journal = toText(character.get('inplayerjournals')).split(',').filter(Boolean);
    viewers = journal.includes('all') ? ['all'] : [...new Set([...owners, ...journal])];
  }
  handout.set({
    inplayerjournals: viewers.join(','),
    controlledby: settings.handoutEdit === 'controllers' ? owners.join(',') : '',
  });
  handout.set('notes', buildDeckHtml(charId, getLang()));
  return handout;
}

/**
 * Lists the decks that are not in the journal folder the GM keeps decks in.
 * Roll20 lets a Mod read the journal folders but not change them.
 *
 * @returns {{folder: string, exists: boolean, outside: string[]}|null} The folder, whether it exists, and the names of decks outside it; null when no folder is set.
 */
export function folderReport() {
  const folder = toText(getSettings().deckFolder);
  if (!folder) {
    return null;
  }
  let tree = [];
  try {
    tree = JSON.parse(Campaign().get('_journalfolder') || '[]');
  } catch (e) {
    tree = [];
  }
  const inside = new Set();
  let exists = false;
  const walk = (items, within) => {
    for (const item of Array.isArray(items) ? items : []) {
      if (typeof item === 'string') {
        if (within) {
          inside.add(item);
        }
      } else if (item) {
        const match = toText(item.n).toLowerCase() === folder.toLowerCase();
        exists = exists || match;
        walk(item.i, within || match);
      }
    }
  };
  walk(tree, false);
  const outside = Object.entries(getState().decks)
    .filter(([, deck]) => deck.handoutId && getObj('handout', deck.handoutId))
    .filter(([, deck]) => !inside.has(deck.handoutId))
    .map(([charId]) => getObj('character', charId)?.get('name') || '?');
  return { folder, exists, outside };
}

/**
 * Draws a deck shortly, so a burst of sheet changes causes one redraw.
 *
 * @param {string} charId Character ID.
 * @returns {void}
 */
export function scheduleDraw(charId) {
  if (timers.has(charId)) {
    return;
  }
  timers.set(
    charId,
    setTimeout(() => {
      timers.delete(charId);
      try {
        drawDeck(charId);
      } catch (e) {
        log(`ActionDeck: could not draw the deck of ${charId}: ${e?.stack || e}`);
      }
    }, REDRAW_DELAY_MS)
  );
}

/**
 * Draws the deck that has waited longest, then arranges the next.
 *
 * @returns {void}
 */
function drawNext() {
  const [next] = waiting;
  if (!next) {
    drawing = false;
    return;
  }
  const [name, draw] = next;
  waiting.delete(name);
  try {
    draw();
  } catch (e) {
    log(`ActionDeck: could not draw the deck of ${name}: ${e?.stack || e}`);
  }
  setTimeout(drawNext, DRAW_GAP_MS);
}

/**
 * Draws decks one after another with a pause between them. Roll20 stops a
 * sandbox that does not answer for a while as a possible infinite loop, and
 * drawing every deck of a game in one go can take that long. A deck already
 * waiting is not drawn twice.
 *
 * @param {string[]} ids IDs to draw.
 * @param {(id: string) => *} draw Draws one.
 * @returns {void}
 */
export function queueDraws(ids, draw) {
  for (const id of ids) {
    waiting.set(id, () => draw(id));
  }
  if (!drawing && waiting.size > 0) {
    drawing = true;
    setTimeout(drawNext, DRAW_GAP_MS);
  }
}

/**
 * Removes a deck's handout.
 *
 * @param {string} charId Character ID.
 * @returns {void}
 */
export function removeDeckHandout(charId) {
  const id = getDeck(charId)?.handoutId;
  const handout = id ? getObj('handout', id) : null;
  if (handout) {
    handout.remove();
  }
}
