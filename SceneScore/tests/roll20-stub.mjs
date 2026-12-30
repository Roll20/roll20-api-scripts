// A small stand-in for the Roll20 API sandbox, enough to load the built
// SceneScore.js and drive it from tests. Each createGame() is a new game.
// Its clock moves only when a test moves it.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE = process.env.SS_TEST_BUNDLE || path.join(__dirname, '..', 'SceneScore.js');
const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');

/**
 * Decodes the HTML entities the Mod's escaping produces.
 *
 * @param {string} text HTML text.
 * @returns {string} Decoded text.
 */
export function decode(text) {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#039;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

/**
 * Creates an isolated Roll20-like game with the Mod loaded and started.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Saved state, to restart a game with.
 * @param {Map} [options.objects] Objects from an earlier game, to restart it.
 * @param {object} [options.globals] Extra globals (globalconfig, other Mods).
 * @param {string} [options.before] Code of another Mod, run first as Roll20 does.
 * @param {number} [options.now] Clock at the start.
 * @returns {object} Game controls.
 */
export function createGame({
  state = {},
  objects = new Map(),
  globals = {},
  before = '',
  now = 1e12,
} = {}) {
  let nextId = objects.size + 1;
  let clock = now;
  let timers = [];
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const random = { next: null };

  const fire = (event, ...args) => {
    const parts = event.split(':');
    for (let n = parts.length; n >= 2 || n === parts.length; n -= 1) {
      for (const fn of handlers.get(parts.slice(0, n).join(':')) || []) {
        fn(...args);
      }
      if (n === 1) {
        break;
      }
    }
  };

  class Obj {
    constructor(type, attrs) {
      this.attrs = { ...attrs, _type: type };
      this.attrs._id ||= `-id${nextId++}`;
    }
    get id() {
      return this.attrs._id;
    }
    get(key, callback) {
      const plain = key.replace(/^_/, '');
      const value = this.attrs[plain] ?? this.attrs[`_${plain}`];
      // Roll20 gives a handout's notes to a callback.
      return callback ? callback(value ?? '') : value;
    }
    set(key, value) {
      Object.assign(this.attrs, typeof key === 'object' ? key : { [key]: value });
    }
    remove() {
      objects.delete(this.id);
    }
  }

  class FakeDate extends Date {
    static now() {
      return clock;
    }
  }

  const addTimer = (fn, ms, every) => {
    const timer = { fn, at: clock + ms, every };
    timers.push(timer);
    return timer;
  };

  const sandbox = {
    state,
    log: (msg) => logs.push(String(msg)),
    on: (event, fn) => handlers.set(event, [...(handlers.get(event) || []), fn]),
    getObj: (type, id) => {
      const obj = objects.get(id);
      return obj?.attrs._type === type ? obj : undefined;
    },
    findObjs: (filter) =>
      [...objects.values()].filter((obj) =>
        Object.entries(filter).every(([k, v]) => obj.get(k) === v)
      ),
    createObj: (type, attrs) => {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    Campaign: () => objects.get('campaign'),
    sendChat: (who, text, callback, options) =>
      chat.push({ who, text, archived: !options?.noarchive }),
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    randomInteger: (max) => Math.min(max, random.next ?? max),
    setTimeout: (fn, ms = 0) => addTimer(fn, ms, 0),
    setInterval: (fn, ms) => addTimer(fn, ms, ms),
    clearTimeout: (timer) => {
      timers = timers.filter((t) => t !== timer);
    },
    Date: FakeDate,
    console,
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const add = (type, attrs) => sandbox.createObj(type, attrs);

  const game = {
    sandbox,
    objects,
    chat,
    logs,
    random,
    add,
    /** The Mod's saved state. */
    get saved() {
      return sandbox.state.SceneScore;
    },
    /** Moves the clock on, running what falls due. */
    wait(ms) {
      const end = clock + ms;
      for (;;) {
        const due = timers.filter((t) => t.at <= end).sort((a, b) => a.at - b.at)[0];
        if (!due) {
          break;
        }
        clock = due.at;
        if (due.every) {
          due.at += due.every;
        } else {
          timers = timers.filter((t) => t !== due);
        }
        due.fn();
      }
      clock = end;
    },
    now: () => clock,
    /** Types a command, as the GM unless another player is given. */
    run(content, { playerid = 'gm1', selected } = {}) {
      fire('chat:message', {
        type: 'api',
        content: `!scenescore ${content}`.trim(),
        playerid,
        who: objects.get(playerid)?.attrs.displayname || 'API',
        selected: selected && [{ _type: 'graphic', _id: selected.id }],
      });
    },
    /** Sends a chat message that is not a command. */
    talk(msg) {
      fire('chat:message', { type: 'general', content: '', playerid: 'p1', who: 'Ada', ...msg });
    },
    /** Changes the campaign, telling Mods unless another Mod did it. */
    campaign(changes, { silent = false } = {}) {
      const c = objects.get('campaign');
      const prev = { ...c.attrs };
      c.set(changes);
      if (!silent) {
        Object.keys(changes).forEach((key) => fire(`change:campaign:${key}`, c, prev));
      }
    },
    /** Changes an object as a person at the table would. */
    change(obj, changes) {
      const prev = { ...obj.attrs };
      obj.set(changes);
      fire(`change:${obj.attrs._type}`, obj, prev);
    },
    /** All chat since a point, decoded. */
    said: (from = 0) =>
      decode(
        chat
          .slice(from)
          .map((c) => c.text)
          .join('\n')
      ),
    /** The sounds ordered from Syrinscape since a point: "play mood 12 80 loop". */
    orders: (from = 0) =>
      chat.slice(from).flatMap(({ text }) => {
        const cue = /SCENESCORE\|1\|\w+\|\d+\|\d+\|([^<]*)</.exec(text);
        return (cue?.[1] || '')
          .split(';')
          .filter((i) => i && !i.startsWith('ready'))
          .map((i) => {
            const [action, type, ref, volume, loop] = i.split(',');
            const again = { 1: 'loop', 0: 'once' }[loop];
            return [action, type, ref, volume, again].filter(Boolean).join(' ');
          });
      }),
    /** The YouTube signals since a point, split into fields. */
    tubes: (from = 0) =>
      chat.slice(from).flatMap(({ text }) => {
        const found = /SCENESCORETUBE\|([^<]*)</.exec(text);
        return found ? [found[1].split('|')] : [];
      }),
    /** The newest panel data of one part. */
    panel(part) {
      const found = chat
        .map(({ text }) => new RegExp(`SCENESCORESTATE\\|1\\|\\w+\\|${part}\\|([^<]*)<`).exec(text))
        .filter(Boolean)
        .at(-1);
      return found && JSON.parse(decodeURIComponent(found[1]));
    },
    /** The channels sent since a point: who to, which part, and the sounds of each. */
    channels: (from = 0) =>
      chat.slice(from).flatMap(({ text }) => {
        const found = /^\/w ("[^"]*"|gm) .*SCENESCORECHANNELS\|1\|\w+\|(\w+)\|([^<]*)</.exec(text);
        return found ? [[found[1], found[2], JSON.parse(decodeURIComponent(found[3]))]] : [];
      }),
    /** Titles of the Jukebox tracks that are playing. */
    jukebox: () =>
      [...objects.values()]
        .filter((o) => o.attrs._type === 'jukeboxtrack' && o.attrs.playing)
        .map((o) => o.attrs.title),
    /** A handout's notes, decoded. */
    notes: (name) => {
      const [handout] = sandbox.findObjs({ _type: 'handout', name });
      return handout && decode(handout.get('notes'));
    },
    connect: () => game.run('ext hello 1.0.0'),
    /** Starts the same game again, as after the sandbox restarts. */
    restart: (later = 1000) =>
      createGame({
        state: JSON.parse(JSON.stringify(sandbox.state)),
        objects,
        now: clock + later,
      }),
  };

  if (!objects.has('campaign')) {
    add('campaign', {
      _id: 'campaign',
      playerpageid: 'page1',
      initiativepage: false,
      turnorder: '',
      playerspecificpages: false,
    });
    add('page', { _id: 'page1', name: 'Market' });
    add('page', { _id: 'page2', name: 'Druid Site' });
    add('player', {
      _id: 'gm1',
      displayname: 'The GM',
      gm: true,
      _lastpage: 'page1',
      online: true,
    });
    add('player', { _id: 'p1', displayname: 'Ada', online: true });
    add('character', { _id: 'hero', name: 'Hero', controlledby: 'p1' });
    add('character', { _id: 'boss', name: 'Winter King', controlledby: '' });
  }

  vm.createContext(sandbox);
  vm.runInContext(before, sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });
  fire('ready');
  return game;
}
