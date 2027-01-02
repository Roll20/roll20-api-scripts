// The GM's cards: menu, playlists, triggers, settings, status and commands.

import {
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildCommandHelp,
  buildNote,
  buildSecondaryButton,
  whisper,
} from './chat.js';
import { channelOf } from './channels.js';
import {
  CHANNELS,
  COLOR_MUTED,
  COMMAND,
  HANDOUT_HELP_NAME,
  HELP_COMMANDS,
  KINDS,
  OVERALL,
  ROWS_PER_CARD,
  SCRIPT_VERSION,
  SETTINGS,
  SOUNDS_PER_CARD,
  TRIGGERS,
} from './constants.js';
import { journalLink } from './handouts.js';
import { isRtl, LOCALE_DEFINITIONS } from './i18n.js';
import { findPlaylist } from './playlists.js';
import { groupButtons } from './soundboard.js';
import { extensionVersion, isConnected } from './signals.js';
import { getConfig, getState } from './state.js';
import { rich, tr } from './text.js';
import { describeTrigger } from './triggers.js';
import { escapeHtml, queryText } from './utils.js';

const PERCENTS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
const DELAYS = [0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120];
const LISTED_TRACKS = 150;
const LISTED_LEFT = 15;
const LONGEST_WORD = 11;
// Not <small>: Roll20 makes that a grey too dark for the cards.
const SOURCE_STYLE = `color:${COLOR_MUTED};font-size:0.85em`;

const line = (html) => `<div>${html}</div>`;
const go = (key, command, vars) => buildSecondaryButton(tr(`buttons.${key}`, vars), command);
const run = (key, command, vars) => buildButton(tr(`buttons.${key}`, vars), command);
/** A question, as Roll20 writes them, with the text it starts with or its choices. */
const query = (question, ...choices) => `?{${[queryText(question), ...choices].join('|')}}`;
const ask = (key, usual = '') => query(tr(`ask.${key}`), ...(usual === '' ? [] : [usual]));

/** A drop-down that starts at the value in use. */
function askFrom(key, values, current) {
  return query(tr(`ask.${key}`), ...new Set([current, ...values]));
}

const askYes = (key, vars) =>
  query(
    tr(`ask.${key}`, vars),
    `${queryText(tr('values.no'))},no`,
    `${queryText(tr('values.yes'))},yes`
  );

/** Lists the names of what is playing. */
function describePlaying() {
  const { scene, over, manual } = getState().playing;
  const rows = [];
  const playlist = findPlaylist(scene.playlist);
  if (playlist) {
    const key = manual === playlist.id ? 'menu.musicManual' : 'menu.music';
    rows.push(
      line(rich(key, { name: playlist.name })),
      ...scene.sounds.map((s) => buildNote(`${s.name} (${s.volume}%)`))
    );
  } else {
    rows.push(line(escapeHtml(tr('menu.noMusic'))));
  }
  if (over.length) {
    rows.push(line(rich('menu.effects', { names: over.map((s) => s.name).join(', ') })));
  }
  return rows;
}

/** Whether any playlist needs the extension, which is not connected. */
const lacksExtension = () =>
  !isConnected() &&
  getState().playlists.some((p) => p.sounds.some((s) => ['mood', 'element'].includes(s.source)));

/**
 * Sends the menu.
 *
 * @returns {void}
 */
export function sendMainMenu() {
  const { paused, playing } = getState();
  whisper(
    null,
    tr('titles.menu'),
    [
      ...describePlaying(),
      lacksExtension() ? buildNote(tr('menu.noExtension')) : '',
      paused ? buildNote(tr('menu.paused')) : '',
      buildButtonGrid([
        run('stopall', `${COMMAND} stopall`),
        paused ? run('resume', `${COMMAND} resume`) : go('pause', `${COMMAND} pause`),
        playing.manual ? go('auto', `${COMMAND} auto`) : null,
        go('playlists', `${COMMAND} playlists`),
        go('triggers', `${COMMAND} triggers`),
        buildSecondaryButton(tr('titles.volume'), `${COMMAND} volume`),
        go('board', `${COMMAND} board`),
        go('link', `${COMMAND} link ${ask('link')}`),
        go('status', `${COMMAND} status`),
        go('settings', `${COMMAND} set`),
        go('help', `${COMMAND} help`),
      ]),
    ],
    { key: 'menu' }
  );
}

/**
 * Sends the card with how loud each source is for everyone. Syrinscape's can
 * only be changed while the extension is connected.
 *
 * @returns {void}
 */
export function sendVolumes() {
  const s = getState();
  const rows = Object.entries(OVERALL)
    .filter(([source]) => source !== 'syrinscape' || isConnected())
    .map(([source, { key, max }]) => {
      const levels = [150, 140, 130, 120, 110, ...PERCENTS].filter((v) => v <= max);
      const choose = query(tr('titles.volume'), ...new Set([s[key], ...levels]));
      const change = `${COMMAND} volume ${source} ${choose}`;
      return {
        label: tr(`sources.${source}`),
        buttons: [go('percent', change, { volume: s[key] })],
      };
    });
  whisper(
    null,
    tr('titles.volume'),
    [
      buildNote(tr('volumes.body')),
      buildButtonRows(rows, { widths: [80] }),
      buildButtonGrid([go('menu', COMMAND)], 1),
    ],
    { key: 'volume' }
  );
}

const isPlaying = (playlist) => {
  const { scene, over } = getState().playing;
  return scene.playlist === playlist.id || over.some((e) => e.playlist === playlist.id);
};

const playButton = (playlist) =>
  isPlaying(playlist)
    ? go('stop', `${COMMAND} stop ${playlist.id}`)
    : run('play', `${COMMAND} play ${playlist.id}`);

/** The part of a long list to show, and the buttons to its other parts. */
function takePart(list, from, command) {
  const last = Math.max(0, list.length - 1);
  const first = Math.floor(Math.min(Math.max(0, from), last) / ROWS_PER_CARD) * ROWS_PER_CARD;
  return {
    shown: list.slice(first, first + ROWS_PER_CARD),
    pages:
      list.length > ROWS_PER_CARD ? buildPages(list.length, first, command, ROWS_PER_CARD) : '',
  };
}

/**
 * Sends the list of playlists.
 *
 * @param {number} [from] The place in the list of a playlist to show, as a long list has several cards.
 * @returns {void}
 */
export function sendPlaylists(from = 0) {
  const { playlists } = getState();
  const inOrder = KINDS.flatMap((kind) => playlists.filter((p) => p.kind === kind));
  const { shown, pages } = takePart(inOrder, from, `${COMMAND} playlists`);
  const rows = (kind) =>
    shown
      .filter((p) => p.kind === kind)
      .map((p) => ({
        label: p.name,
        buttons: [playButton(p), go('edit', `${COMMAND} playlist ${p.id}`)],
      }));
  const group = (kind) => {
    const found = rows(kind);
    return found.length
      ? line(rich(`playlists.${kind}`)) + buildButtonRows(found, { widths: [55, 55] })
      : '';
  };
  whisper(
    null,
    tr('titles.playlists'),
    [
      playlists.length ? '' : line(escapeHtml(tr('playlists.none'))),
      group('background'),
      group('effect'),
      pages,
      buildNote(tr('playlists.kinds')),
      buildButtonGrid([
        run('newBackground', `${COMMAND} new background ${ask('name')}`),
        run('newEffect', `${COMMAND} new effect ${ask('name')}`),
        go('triggers', `${COMMAND} triggers`),
        go('menu', COMMAND),
      ]),
    ],
    { key: 'playlists' }
  );
}

/** One sound of a playlist: its name, then its controls. */
function soundRow(playlist, sound) {
  const { scene, over } = getState().playing;
  const live = [...scene.sounds, ...over].some(
    (e) => e.playlist === playlist.id && e.sound === sound.id
  );
  const command = `${COMMAND} sound ${playlist.id} ${sound.id}`;
  const source = escapeHtml(tr(`sources.${sound.source}`));
  const channel = channelOf(playlist, sound);
  const choices = [...new Set([channel, ...CHANNELS])].map(
    (c) => `${queryText(tr(`channels.${c}`))},${c}`
  );
  const buttons = [
    live ? go('stop', `${command} stop`) : run('play', `${command} play`),
    go('percent', `${command} volume ${askFrom('volume', PERCENTS, sound.volume)}`, {
      volume: sound.volume,
    }),
    go(sound.loop ? 'loops' : 'once', `${command} loop ${sound.loop ? 'off' : 'on'}`),
    go('delay', `${command} delay ${askFrom('delay', DELAYS, sound.delay || 0)}`, {
      delay: sound.delay || 0,
    }),
    buildSecondaryButton(
      tr(`channels.${channel}`),
      `${command} channel ${query(tr('ask.channel'), ...choices)}`
    ),
    go('rename', `${command} name ${ask('name', queryText(sound.name))}`),
    go('remove', `${command} remove`),
  ];
  // A long word, such as Перейменувати, would break in a third of the card.
  const labels = [
    ...['play', 'stop', 'loops', 'once', 'rename', 'remove'].map((key) => tr(`buttons.${key}`)),
    ...CHANNELS.map((c) => tr(`channels.${c}`)),
  ];
  const words = labels.flatMap((label) => label.split(/\s/));
  const isNarrow = words.every((word) => word.length <= LONGEST_WORD);
  return [
    line(`${escapeHtml(sound.name)} <span style="${SOURCE_STYLE}">(${source})</span>`),
    buildButtonGrid(buttons, isNarrow ? 3 : 2),
  ].join('');
}

/** A button that adds a Jukebox track from a drop-down, when there are any. */
function trackButton(playlist) {
  const tracks = findObjs({ _type: 'jukeboxtrack' })
    .slice(0, LISTED_TRACKS)
    .map((t) => `${queryText(t.get('title'))},${t.id}`);
  return tracks.length
    ? go(
        'addJukebox',
        `${COMMAND} add ${playlist.id} jukebox ?{${queryText(tr('ask.track'))}|${tracks.join('|')}}`
      )
    : null;
}

/** Buttons to the other parts of a list too long for one card. */
function buildPages(count, from, command, size = SOUNDS_PER_CARD) {
  const pages = Array.from({ length: Math.ceil(count / size) }, (_, i) => i);
  const here = Math.floor(from / size);
  // Left-to-right marks, or 1–50 reads 50–1 in a right-to-left language.
  const dash = isRtl(getConfig().language) ? '\u200E–\u200E' : '–';
  return buildButtonGrid(
    pages.map((page) => {
      const first = page * size;
      const label = `${first + 1}${dash}${Math.min(count, first + size)}`;
      return (page === here ? buildButton : buildSecondaryButton)(label, `${command} ${first}`);
    }),
    3
  );
}

/**
 * Sends one playlist, with its sounds and their controls.
 *
 * @param {object} playlist Playlist.
 * @param {number} [from] The place in the list of a sound to show, as a long list has several cards.
 * @returns {void}
 */
export function sendPlaylist(playlist, from = 0) {
  const { id, name, kind, pick, volume, sounds } = playlist;
  const change = `${COMMAND} playlist ${id}`;
  const add = `${COMMAND} add ${id}`;
  const isLong = sounds.length > SOUNDS_PER_CARD;
  const first = Math.floor(from / SOUNDS_PER_CARD) * SOUNDS_PER_CARD;
  const shown = sounds.slice(first, first + SOUNDS_PER_CARD);
  whisper(
    null,
    name,
    [
      line(rich(`playlists.${kind}`)),
      sounds.length ? '' : line(escapeHtml(tr('playlists.empty'))),
      ...shown.map((s) => soundRow(playlist, s)),
      isLong ? buildPages(sounds.length, first, `${change} from`) : '',
      line(rich('playlists.add')),
      buildButtonGrid([
        go('addMood', `${add} mood ${ask('syrinscapeId')} ${ask('nameOptional')}`),
        go('addElement', `${add} element ${ask('syrinscapeId')} ${ask('nameOptional')}`),
        trackButton(playlist),
        go('addYoutube', `${add} youtube ${ask('youtube')} ${ask('nameOptional')}`),
      ]),
      line(rich('playlists.whole')),
      buildButtonGrid([
        playButton(playlist),
        go('volume', `${change} volume ${askFrom('volume', PERCENTS, volume)}`, { volume }),
        go(
          pick === 'all' ? 'pickAll' : 'pickOne',
          `${change} pick ${pick === 'all' ? 'one' : 'all'}`
        ),
        go(
          kind === 'background' ? 'toEffect' : 'toBackground',
          `${change} kind ${kind === 'background' ? 'effect' : 'background'}`
        ),
        go('addTrigger', `${COMMAND} trigger new any ${id}`),
        go('macro', `${COMMAND} macro ${id}`),
        go('rename', `${change} name ${ask('name', queryText(name))}`),
        go('delete', `${change} delete ${askYes('delete', { name })}`),
        go('playlists', `${COMMAND} playlists`),
      ]),
    ],
    { key: 'playlist', panelTitle: name }
  );
}

/**
 * Sends the list of triggers.
 *
 * @param {number} [from] The place in the list of a trigger to show, as a long list has several cards.
 * @returns {void}
 */
export function sendTriggers(from = 0) {
  const { triggers, playlists } = getState();
  const { shown, pages } = takePart(triggers, from, `${COMMAND} triggers`);
  const arrow = isRtl(getConfig().language) ? '←' : '→';
  const rows = shown.map((t) => ({
    label: `${describeTrigger(t)} ${arrow} ${findPlaylist(t.playlist)?.name || ''}`,
    buttons: [
      go(t.on ? 'on' : 'off', `${COMMAND} trigger ${t.id} on ${t.on ? 'off' : 'on'} list`),
      go('edit', `${COMMAND} trigger ${t.id}`),
    ],
  }));
  whisper(
    null,
    tr('titles.triggers'),
    [
      rows.length
        ? buildButtonRows(rows, { widths: [45, 45] })
        : line(escapeHtml(tr('triggers.none'))),
      pages,
      playlists.length ? '' : buildNote(tr('triggers.needPlaylist')),
      buildButtonGrid([
        playlists.length ? run('addTrigger', `${COMMAND} trigger new`) : null,
        go('playlists', `${COMMAND} playlists`),
        go('menu', COMMAND),
      ]),
    ],
    { key: 'triggers' }
  );
}

/**
 * Sends one trigger with its options.
 *
 * @param {object} trigger Trigger.
 * @returns {void}
 */
export function sendTrigger(trigger) {
  const change = `${COMMAND} trigger ${trigger.id}`;
  const cooldown = trigger.cooldown ?? getConfig().cooldown;
  const choices = getState()
    .playlists.map((p) => `${queryText(p.name)},${p.id}`)
    .join('|');
  const lasting = ['page', 'split', 'combat', 'turn', 'area'].includes(trigger.type);
  const hasOwnPage = ['page', 'split'].includes(trigger.type);
  whisper(
    null,
    tr('titles.trigger'),
    [
      line(`<strong>${escapeHtml(describeTrigger(trigger))}</strong>`),
      line(rich('triggers.plays', { name: findPlaylist(trigger.playlist)?.name || '' })),
      buildButtonGrid([
        go(trigger.on ? 'turnOff' : 'turnOn', `${change} on ${trigger.on ? 'off' : 'on'}`),
        run('test', `${change} test`),
        go('changePlaylist', `${change} playlist ?{${queryText(tr('ask.playlist'))}|${choices}}`),
        lasting
          ? null
          : go('chance', `${change} chance ${ask('chance', trigger.chance)}`, {
              chance: trigger.chance,
            }),
        lasting
          ? null
          : go('cooldown', `${change} cooldown ${ask('cooldown', cooldown)}`, { cooldown }),
        go('thisPage', `${change} page here`),
        hasOwnPage || !trigger.page ? null : go('anyPage', `${change} page any`),
        go('delete', `${change} delete`),
        go('triggers', `${COMMAND} triggers`),
      ]),
    ],
    { key: 'trigger' }
  );
}

/**
 * Asks which kind of trigger to add.
 *
 * @param {string} [playlistId] The playlist, when it is already chosen.
 * @returns {void}
 */
export function askKind(playlistId = '') {
  whisper(
    null,
    tr('titles.newTrigger'),
    [
      line(escapeHtml(tr('triggers.chooseKind'))),
      buildButtonGrid(
        TRIGGERS.map((type) =>
          buildSecondaryButton(
            tr(`triggerKinds.${type}`),
            `${COMMAND} trigger new ${type} ${playlistId}`.trim()
          )
        )
      ),
    ],
    { key: 'trigger' }
  );
}

/**
 * Asks which playlist a new trigger plays.
 *
 * @param {string} type Kind of trigger.
 * @returns {void}
 */
export function askPlaylist(type) {
  whisper(
    null,
    tr('titles.newTrigger'),
    [
      line(rich('triggers.choosePlaylist', { kind: tr(`triggerKinds.${type}`) })),
      buildButtonGrid(
        getState().playlists.map((p) =>
          buildSecondaryButton(p.name, `${COMMAND} trigger new ${type} ${p.id}`)
        )
      ),
    ],
    { key: 'trigger' }
  );
}

const whoButtons = (before = '') => [
  ['selected', `${before}who=selected`],
  ['byName', `${before}name=${ask('tokenName')}`],
  ['players', `${before}who=players`],
  ['others', `${before}who=others`],
  ['any', `${before}who=any`],
];
const pageButtons = () => [
  ['anyPage', ''],
  ['thisPage', 'page=here'],
];
const rollButtons = () => whoButtons().slice(2);

// The choices each kind of trigger needs. Kinds with one choice ask nothing.
const CHOICES = {
  page: () => [['thisPage', 'page=here']],
  split: () => [['thisPage', 'page=here']],
  combat: pageButtons,
  round: pageButtons,
  turn: () => whoButtons(),
  death: () => whoButtons(),
  revive: () => whoButtons(),
  damage: () => whoButtons(`amount=${ask('damage', 10)} `),
  crit: rollButtons,
  fumble: rollButtons,
  text: () => [['text', `text=${ask('text')}`]],
  area: () => [
    ['players', 'who=players'],
    ['any', 'who=any'],
  ],
  door: () => [
    ['doorOpens', 'moves=opens'],
    ['doorCloses', 'moves=closes'],
    ['lastOpens', 'moves=opens door=last'],
    ['lastCloses', 'moves=closes door=last'],
  ],
};
CHOICES.leave = CHOICES.area;

const HINTS = {
  page: 'pageHint',
  split: 'splitHint',
  area: 'areaHint',
  leave: 'areaHint',
  door: 'doorHint',
  text: 'textHint',
};

/**
 * Asks the last question about a new trigger; each answer adds it.
 *
 * @param {string} type Kind of trigger.
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function askChoices(type, playlist) {
  const add = `${COMMAND} trigger add ${type} ${playlist.id}`;
  whisper(
    null,
    tr('titles.newTrigger'),
    [
      line(rich('triggers.chooseWhat', { kind: tr(`triggerKinds.${type}`), name: playlist.name })),
      HINTS[type] ? buildNote(tr(`triggers.${HINTS[type]}`)) : '',
      buildButtonGrid(
        CHOICES[type]().map(([key, params]) =>
          buildButton(tr(`choices.${key}`), `${add} ${params}`.trim())
        )
      ),
    ],
    { key: 'trigger' }
  );
}

// ------------------------------------------------------------------ soundboard

/** A drop-down of every playlist. */
const playlistQuery = () =>
  `?{${queryText(tr('ask.playlist'))}|${getState()
    .playlists.map((p) => `${queryText(p.name)},${p.id}`)
    .join('|')}}`;

/**
 * Sends the soundboard's groups.
 *
 * @param {object|null} handout The Soundboard handout.
 * @returns {void}
 */
export function sendBoard(handout) {
  const { groups } = getState();
  const rows = groups.map((g) => ({
    label: g.name,
    buttons: [go('edit', `${COMMAND} board ${g.id}`)],
  }));
  whisper(
    null,
    tr('titles.board'),
    [
      line(journalLink(handout, tr('board.open'))),
      rows.length ? buildButtonRows(rows, { widths: [70] }) : buildNote(tr('board.none')),
      buildButtonGrid([
        run('newGroup', `${COMMAND} board new ${ask('name')}`),
        go('menu', COMMAND),
      ]),
    ],
    { key: 'board' }
  );
}

/**
 * Sends one of the soundboard's groups.
 *
 * @param {object} group Group.
 * @returns {void}
 */
export function sendGroup(group) {
  const command = `${COMMAND} board ${group.id}`;
  const rows = groupButtons(group).map((b, i) => ({
    label: b.name,
    buttons: [go('remove', `${command} remove ${i + 1}`)],
  }));
  const hasPlaylists = getState().playlists.length > 0;
  whisper(
    null,
    tr('titles.board'),
    [
      line(`<strong>${escapeHtml(group.name)}</strong>`),
      rows.length ? buildButtonRows(rows, { widths: [70] }) : buildNote(tr('board.noButtons')),
      buildButtonGrid([
        hasPlaylists ? run('addPlaylist', `${command} add ${playlistQuery()}`) : null,
        hasPlaylists ? run('addSounds', `${command} from ${playlistQuery()}`) : null,
        go('rename', `${command} name ${ask('name', queryText(group.name))}`),
        go('delete', `${command} delete ${askYes('deleteGroup', { name: group.name })}`),
        go('board', `${COMMAND} board`),
      ]),
    ],
    { key: 'board' }
  );
}

/**
 * Asks which of a playlist's sounds to put in a group.
 *
 * @param {object} group Group.
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function askSounds(group, playlist) {
  const add = `${COMMAND} board ${group.id} add ${playlist.id}`;
  whisper(
    null,
    tr('titles.board'),
    [
      line(rich('board.chooseSounds', { group: group.name, name: playlist.name })),
      buildButtonGrid(playlist.sounds.map((s) => buildSecondaryButton(s.name, `${add} ${s.id}`))),
      buildButtonGrid([
        playlist.sounds.length ? run('allSounds', `${add} all`) : null,
        go('back', `${COMMAND} board ${group.id}`),
      ]),
    ],
    { key: 'board' }
  );
}

// ------------------------------------------------------------------ moving to another game

/**
 * Says where the export is.
 *
 * @param {{handout: object|null, left: number}} result From exportAll().
 * @returns {void}
 */
export function sendExport({ handout, left }) {
  whisper(
    null,
    tr('titles.export'),
    [
      line(escapeHtml(tr('transfer.exported'))),
      line(journalLink(handout, tr('transfer.open'))),
      left ? buildNote(tr('transfer.tied', { count: left })) : '',
    ],
    { key: 'transfer', always: true }
  );
}

/**
 * Says what an import added, or how to start one.
 *
 * @param {object|null} handout The import handout.
 * @param {object|null} report What was added, from importAll().
 * @returns {void}
 */
export function sendImport(handout, report) {
  const left = report?.left ?? [];
  const more = left.length > LISTED_LEFT ? '…' : '';
  whisper(
    null,
    tr('titles.import'),
    [
      line(escapeHtml(tr(report ? 'transfer.imported' : 'transfer.paste', report ?? {}))),
      report?.same ? line(escapeHtml(tr('transfer.same', { count: report.same }))) : '',
      left.length
        ? line(escapeHtml(tr('transfer.left'))) +
          buildNote(`${left.slice(0, LISTED_LEFT).join('; ')}${more}`)
        : '',
      report ? '' : line(journalLink(handout, tr('transfer.open'))),
      buildButtonGrid([
        report ? go('playlists', `${COMMAND} playlists`) : run('import', `${COMMAND} import`),
        go('menu', COMMAND),
      ]),
    ],
    { key: 'transfer', always: true }
  );
}

// ------------------------------------------------------------------ settings, status and help

/** Returns the button that changes one setting. */
function settingButton(key, kind, value) {
  const set = `${COMMAND} set ${key}`;
  if (kind === 'language') {
    const names = LOCALE_DEFINITIONS.map((l) => `${queryText(l.nativeName || l.name)},${l.code}`);
    const query = `?{${queryText(tr('ask.language'))}|${names.join('|')}}`;
    return buildSecondaryButton(value, `${set} ${query}`);
  }
  if (kind === 'boolean') {
    return buildSecondaryButton(
      tr(value ? 'values.on' : 'values.off'),
      `${set} ${value ? 'off' : 'on'}`
    );
  }
  return kind === 'bar'
    ? buildSecondaryButton(value, `${set} ${askFrom('bar', ['1', '2', '3'], value)}`)
    : buildSecondaryButton(tr('values.seconds', { value }), `${set} ${ask('cooldown', value)}`);
}

/**
 * Sends the settings card.
 *
 * @returns {void}
 */
export function sendSettingsMenu() {
  const config = getConfig();
  const rows = SETTINGS.map(([key, kind]) => ({
    label: tr(`settings.${key}.label`),
    buttons: [settingButton(key, kind, config[key])],
  }));
  whisper(
    null,
    tr('titles.settings'),
    [
      buildButtonRows(rows, { widths: [80] }),
      buildButtonGrid([
        go('export', `${COMMAND} export`),
        go('import', `${COMMAND} import`),
        go('menu', COMMAND),
      ]),
    ],
    { key: 'settings' }
  );
}

/**
 * Sends what is connected, in plain words.
 *
 * @returns {void}
 */
export function sendStatus() {
  const { session, paused, triggers, playlists, notices } = getState();
  const connected = isConnected();
  whisper(
    null,
    tr('titles.status'),
    [
      line(rich('status.mod', { version: SCRIPT_VERSION })),
      line(
        connected
          ? rich('status.connected', { version: extensionVersion() || '?' })
          : rich('status.notConnected')
      ),
      line(escapeHtml(tr(session ? 'status.linkSet' : 'status.linkNotSet'))),
      line(
        rich('status.counts', {
          playlists: playlists.length,
          triggers: triggers.filter((t) => t.on).length,
        })
      ),
      paused ? line(escapeHtml(tr('menu.paused'))) : '',
      notices.lastProblem ? line(rich('status.problem', { problem: notices.lastProblem })) : '',
      buildButtonGrid([go('menu', COMMAND)], 1),
    ],
    { key: 'status' }
  );
}

/**
 * Sends the command list.
 *
 * @returns {void}
 */
export function sendHelp() {
  whisper(
    null,
    tr('titles.help'),
    [
      line(
        journalLink(findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0], tr('handout.open'))
      ),
      ...HELP_COMMANDS.map(([text, key]) =>
        buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
      ),
    ],
    { key: 'help' }
  );
}
