// Shared decks: a handout of command buttons that belongs to no character,
// such as a GM deck or a party deck. The GM makes and changes them.

import {
  buildButton,
  buildButtonGrid,
  buildDivider,
  buildRows,
  buildSecondaryButton,
  whisper,
} from './chat.js';
import {
  COMMAND,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HANDOUT_URL,
  SHARED_PREFIX,
} from './constants.js';
import { t } from './i18n.js';
import { deckFrame, deckButtonHtml } from './render.js';
import { getLang, getState } from './state.js';
import { ensureIcon, escapeHtml, ownValue, shortId, toText } from './utils.js';

/**
 * Returns a shared deck.
 *
 * @param {string} id Shared deck ID.
 * @returns {object|null} Deck.
 */
export function getShared(id) {
  return ownValue(getState().shared, id) || null;
}

/**
 * Draws a shared deck into its handout.
 *
 * @param {string} id Shared deck ID.
 * @returns {object|null} The handout.
 */
export function drawShared(id) {
  const deck = getShared(id);
  if (!deck) {
    return null;
  }
  const title = `${SHARED_PREFIX}${deck.name}`;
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
  const groups = new Map();
  for (const entry of deck.entries) {
    const key = entry.group || '';
    groups.set(key, [...(groups.get(key) || []), entry]);
  }
  const lang = getLang();
  const sections = [...groups].map(([group, entries]) => ({
    title: group || t('deck.ungrouped', lang),
    rows: entries.map(
      (e) =>
        `<tr><td colspan="2">${deckButtonHtml({ label: e.label, command: e.command, primary: true })}</td></tr>`
    ),
  }));
  handout.set({
    name: title,
    inplayerjournals: deck.audience === 'all' ? 'all' : '',
    controlledby: '',
  });
  handout.set(
    'notes',
    deckFrame(
      deck.name,
      sections,
      '',
      lang,
      escapeHtml(t('shared.empty', lang, { command: COMMAND }))
    )
  );
  return handout;
}

/**
 * Shows the shared decks, or one of them with its buttons (GM).
 *
 * @param {string} playerId Player ID.
 * @param {string} [id] Shared deck to show.
 * @returns {void}
 */
export function showShared(playerId, id) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const deck = id ? getShared(id) : null;
  if (!deck) {
    const rows = buildRows(
      Object.entries(getState().shared).map(([key, d]) => [
        d.name,
        buildSecondaryButton(tr('buttons.manage'), `${COMMAND} shared show ${key}`),
      ])
    );
    whisper(playerId, tr('titles.shared'), [
      `<div>${tr('shared.intro')}</div>`,
      ...rows,
      buildDivider(),
      buildButtonGrid([
        buildButton(
          tr('buttons.sharedCreate'),
          `${COMMAND} shared create --name ?{${tr('prompts.sharedName')}}`
        ),
      ]),
    ]);
    return;
  }
  const parts = [];
  const top = [];
  if (deck.handoutId) {
    top.push(buildButton(tr('buttons.open'), `${HANDOUT_URL}${deck.handoutId}`));
  }
  top.push(
    buildSecondaryButton(
      tr('buttons.commandButton'),
      `${COMMAND} shared add ${id} --label ?{${tr('prompts.label')}} --cmd ?{${tr('prompts.command')}} --group ?{${tr('prompts.group')}|}`
    ),
    buildSecondaryButton(
      tr(deck.audience === 'all' ? 'shared.forAll' : 'shared.forGm'),
      `${COMMAND} shared audience ${id} ${deck.audience === 'all' ? 'gm' : 'all'}`
    ),
    buildSecondaryButton(
      tr('buttons.deleteDeck'),
      `${COMMAND} shared delete ${id} ?{${tr('prompts.deleteDeck')}|${tr('prompts.no')},no|${tr('prompts.yes')},yes}`
    )
  );
  parts.push(
    buildButtonGrid(top),
    ...buildRows(
      deck.entries.map((entry) => [
        entry.label,
        buildSecondaryButton(tr('buttons.remove'), `${COMMAND} shared remove ${id} ${entry.id}`),
      ])
    )
  );
  if (deck.entries.length === 0) {
    parts.push(`<div style="font-size:0.9em">${tr('shared.empty', { command: COMMAND })}</div>`);
  }
  whisper(playerId, deck.name, parts);
}

/**
 * Handles `!actiondeck shared ...` (GM).
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after "shared".
 * @param {Record<string, string>} flags Flags.
 * @returns {void}
 */
export function handleShared(msg, words, flags) {
  const [action, id, arg] = words;
  const shared = getState().shared;
  const deck = id ? ownValue(shared, id) : null;
  if (action === 'create' && toText(flags.name)) {
    const key = shortId();
    shared[key] = {
      name: toText(flags.name).slice(0, 60),
      handoutId: '',
      audience: 'gm',
      entries: [],
    };
    drawShared(key);
    showShared(msg.playerid, key);
    return;
  }
  if (!deck) {
    showShared(msg.playerid);
    return;
  }
  if (action === 'delete') {
    if (arg === 'yes') {
      const handout = deck.handoutId ? getObj('handout', deck.handoutId) : null;
      handout?.remove();
      delete shared[id];
      showShared(msg.playerid);
    }
    return;
  }
  if (Object.hasOwn(SHARED_CHANGES, action)) {
    SHARED_CHANGES[action](deck, arg, flags);
  }
  drawShared(id);
  showShared(msg.playerid, id);
}

// Changes to one shared deck, by the word after `shared`.
const SHARED_CHANGES = {
  add: (deck, arg, flags) => {
    if (toText(flags.cmd)) {
      deck.entries.push({
        id: shortId(),
        label: toText(flags.label) || toText(flags.cmd),
        command: toText(flags.cmd),
        group: toText(flags.group),
      });
    }
  },
  remove: (deck, arg) => {
    deck.entries = deck.entries.filter((e) => e.id !== arg);
  },
  audience: (deck, arg) => {
    deck.audience = arg === 'all' ? 'all' : 'gm';
  },
};
