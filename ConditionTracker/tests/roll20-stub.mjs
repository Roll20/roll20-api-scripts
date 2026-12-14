// A small stand-in for the Roll20 API sandbox, enough to load the built
// ConditionTracker.js and drive it from tests. Each createSandbox() is a new
// game with one GM, two players, a page and an empty Turn Tracker.
//
// Changes made through the API fire no change events in Roll20, so set()
// stays quiet here too; tests call api.fire('change:graphic', …) themselves to
// act as the GM editing a token by hand.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// The coverage run (scripts/coverage.mjs) tests its own bundle, which has a source map.
const BUNDLE_FILE = process.env.CT_TEST_BUNDLE || path.join(__dirname, '..', 'ConditionTracker.js');
const BUNDLE = new vm.Script(fs.readFileSync(BUNDLE_FILE, 'utf8'), {
  filename: pathToFileURL(BUNDLE_FILE).href,
});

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
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

/**
 * Lets pending promises and short timers finish.
 *
 * @returns {Promise<void>}
 */
export async function settle() {
  for (let i = 0; i < 20; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.useroptions] One-Click useroptions for the Mod.
 * @param {Function} [options.setup] Called with the API before the bundle loads.
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, useroptions, setup } = {}) {
  let nextId = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const fronted = [];
  const logs = [];

  const fire = (event, ...args) => {
    for (const fn of handlers.get(event) || []) {
      fn(...args);
    }
  };

  class Obj {
    constructor(type, attrs) {
      this.attrs = { ...attrs, _type: type };
      if (!this.attrs._id) {
        this.attrs._id = `-id${nextId++}`;
      }
    }
    get id() {
      return this.attrs._id;
    }
    get(key, callback) {
      // Roll20 hands over notes, gmnotes and bio asynchronously.
      if (typeof callback === 'function') {
        const value = this.attrs[key];
        setImmediate(() => callback(value === undefined ? '' : value));
        return undefined;
      }
      if (key === 'id') {
        return this.attrs._id;
      }
      if (key in this.attrs) {
        return this.attrs[key];
      }
      return this.attrs[`_${key.replace(/^_/, '')}`] ?? this.attrs[key.replace(/^_/, '')];
    }
    set(key, value) {
      const updates = typeof key === 'object' ? key : { [key]: value };
      Object.assign(this.attrs, updates);
    }
    remove() {
      if (objects.delete(this.attrs._id)) {
        fire(`destroy:${this.attrs._type}`, this);
      }
    }
  }

  const campaign = new Obj('campaign', {
    _id: 'root',
    playerpageid: 'page1',
    turnorder: '[]',
    token_markers: JSON.stringify([
      { id: 1, name: 'Grabbed', tag: 'grab' },
      { id: 2, name: 'Sleepy', tag: 'sleepy::123' },
    ]),
  });

  const matches = (obj, filter) =>
    Object.entries(filter).every(([k, v]) => {
      const bare = k.replace(/^_/, '');
      const actual = obj.attrs[k] ?? obj.attrs[`_${bare}`] ?? obj.attrs[bare];
      return actual === v;
    });

  const sandbox = {
    state,
    globalconfig: useroptions ? { conditiontracker: useroptions } : {},
    log: (msg) => logs.push(String(msg)),
    on: (event, fn) => {
      if (!handlers.has(event)) {
        handlers.set(event, []);
      }
      handlers.get(event).push(fn);
    },
    getObj: (type, id) => {
      const obj = objects.get(id);
      return obj && obj.attrs._type === type ? obj : undefined;
    },
    findObjs: (filter) => [...objects.values()].filter((obj) => matches(obj, filter)),
    filterObjs: (fn) => [...objects.values()].filter(fn),
    createObj: (type, attrs) => {
      const fixed = { ...attrs };
      for (const key of ['characterid', 'pageid', 'playerid']) {
        if (key in fixed) {
          fixed[`_${key}`] = fixed[key];
          delete fixed[key];
        }
      }
      const obj = new Obj(type, fixed);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text, callback, options) => {
      chat.push({ who, text, options });
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    toFront: (obj) => fronted.push(obj.id),
    Campaign: () => campaign,
    getAttrByName: () => undefined,
    setTimeout,
    clearTimeout,
    console,
  };
  sandbox.globalThis = sandbox;

  const api = {
    sandbox,
    fronted,
    objects,
    chat,
    logs,
    campaign,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Adds a character and its token on the player page. */
    character(name, { controlledby = '', bar1 = 10, page = 'page1', layer = 'objects' } = {}) {
      const ch = api.add('character', { name, controlledby, archived: false });
      const token = api.add('graphic', {
        _subtype: 'token',
        _pageid: page,
        represents: ch.id,
        name,
        layer,
        statusmarkers: '',
        bar1_value: bar1,
        bar1_max: bar1,
        left: 70,
        top: 70,
      });
      return { ch, token };
    },
    turnorder() {
      return JSON.parse(campaign.attrs.turnorder || '[]');
    },
    setTurnorder(rows) {
      campaign.attrs.turnorder = JSON.stringify(rows);
    },
    async ready() {
      fire('ready');
      await settle();
    },
    async command(content, selected = [], playerid = 'gm1') {
      fire('chat:message', {
        type: 'api',
        content,
        playerid,
        who: objects.get(playerid)?.attrs.displayname || 'API',
        selected: selected.map((t) => ({ _id: t.id, _type: 'graphic' })),
      });
      await settle();
    },
    /** The GM changing a token by hand (fires change:graphic). */
    async edit(token, changes) {
      const prev = { ...token.attrs };
      Object.assign(token.attrs, changes);
      fire('change:graphic', token, prev);
      await settle();
    },
    /** The GM changing the Turn Tracker (fires change:campaign:turnorder). */
    async turn(rows) {
      const prev = { ...campaign.attrs };
      campaign.attrs.turnorder = JSON.stringify(rows);
      fire('change:campaign:turnorder', campaign, prev);
      await settle();
    },
    async fire(event, ...args) {
      fire(event, ...args);
      await settle();
    },
    allChat() {
      return decode(chat.map((c) => c.text).join('\n'));
    },
    chatSince(n) {
      return decode(
        chat
          .slice(n)
          .map((c) => c.text)
          .join('\n')
      );
    },
    ctState() {
      return sandbox.state.ConditionTracker;
    },
    handout(name) {
      return [...objects.values()].find(
        (o) => o.attrs._type === 'handout' && o.attrs.name === name
      );
    },
    handouts() {
      return [...objects.values()].filter((o) => o.attrs._type === 'handout');
    },
  };

  api.add('page', { _id: 'page1', name: 'Battle' });
  api.add('player', { _id: 'gm1', _displayname: 'The GM', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', _displayname: 'Player One', displayname: 'Player One' });
  api.add('player', { _id: 'p2', _displayname: 'Player Two', displayname: 'Player Two' });

  setup?.(api);
  vm.createContext(sandbox);
  BUNDLE.runInContext(sandbox);
  return api;
}
