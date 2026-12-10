// A small stand-in for the Roll20 API sandbox, enough to load the built
// HealthColors.js and drive it from tests. Each createSandbox() is a new game.
// Adapted from GMEyesOnly's tests/roll20-stub.mjs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage points HC_TEST_BUNDLE at a bundle with a source map.
export const BUNDLE_PATH = process.env.HC_TEST_BUNDLE || path.join(__dirname, '..', 'HealthColors.js');
const BUNDLE = fs.readFileSync(BUNDLE_PATH, 'utf8');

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
 * Lets pending promises, setImmediate callbacks and zero-delay timers finish.
 *
 * @returns {Promise<void>}
 */
export async function settle() {
  for (let i = 0; i < 30; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

/**
 * Waits for real time to pass (for the Mod's 50 ms and 400 ms timers).
 *
 * @param {number} ms Milliseconds.
 * @returns {Promise<void>}
 */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.globals] Extra globals (other Mods' APIs, globalconfig).
 * @param {string} [options.sandboxVersion] Campaign().sandboxVersion ('' for none).
 * @param {object[]} [options.markers] Campaign token markers ({name, tag, url}).
 * @param {Function} [options.setup] Called with the API before the bundle loads.
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, globals = {}, sandboxVersion = '1.5', markers = [], setup } = {}) {
  let nextId = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const fx = [];
  const timers = [];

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
    get(key) {
      if (key === 'id') return this.attrs._id;
      if (key in this.attrs) return this.attrs[key];
      return this.attrs[`_${key}`];
    }
    set(key, value) {
      const updates = typeof key === 'object' ? key : { [key]: value };
      Object.assign(this.attrs, updates);
    }
    remove() {
      if (objects.delete(this.attrs._id)) fire(`destroy:${this.attrs._type}`, this);
    }
    toJSON() {
      const out = {};
      for (const [k, v] of Object.entries(this.attrs)) out[k.replace(/^_/, '')] = v;
      return out;
    }
  }

  const matches = (obj, filter, caseInsensitive) =>
    Object.entries(filter).every(([k, v]) => {
      const key = k.replace(/^_/, '');
      const actual = key === 'type' ? obj.attrs._type : obj.get(key);
      if (caseInsensitive && typeof v === 'string' && typeof actual === 'string') {
        return actual.toLowerCase() === v.toLowerCase();
      }
      return actual === v;
    });

  const campaign = new Obj('campaign', { _id: 'root', playerpageid: 'page1', turnorder: '[]' });
  campaign.attrs.token_markers = JSON.stringify(markers);
  if (sandboxVersion) campaign.sandboxVersion = sandboxVersion;

  const sandbox = {
    state,
    log: (msg) => logs.push(String(msg)),
    on: (event, fn) => {
      if (!handlers.has(event)) handlers.set(event, []);
      handlers.get(event).push(fn);
    },
    getObj: (type, id) => {
      const obj = objects.get(id);
      return obj && obj.attrs._type === type ? obj : undefined;
    },
    findObjs: (filter, options = {}) =>
      [...objects.values()].filter((obj) => matches(obj, filter, options.caseInsensitive)),
    createObj: (type, attrs) => {
      const fixed = { ...attrs };
      if (type === 'attribute' && fixed.characterid) {
        fixed._characterid = fixed.characterid;
        delete fixed.characterid;
      }
      const obj = new Obj(type, fixed);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text, callback, options) => {
      chat.push({ who, text, options });
      if (typeof callback === 'function') setImmediate(() => callback([{ content: text }]));
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    spawnFx: (left, top, type, pageId) => fx.push({ kind: 'spawnFx', left, top, type, pageId }),
    spawnFxBetweenPoints: (from, to, type, pageId) => fx.push({ kind: 'between', from, to, type, pageId }),
    spawnFxWithDefinition: (left, top, definition, pageId) =>
      fx.push({ kind: 'definition', left, top, definition, pageId }),
    setTimeout,
    clearTimeout,
    // The death-save poller runs every 3 s; keep it from holding the test process open.
    setInterval: (fn, ms) => {
      const timer = setInterval(fn, ms);
      timer.unref?.();
      timers.push(timer);
      return timer;
    },
    clearInterval,
    console,
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    fx,
    campaign,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Adds a page. */
    page(attrs = {}) {
      return api.add('page', { name: 'Page', scale_number: 5, snapping_increment: 1, grid_type: 'square', ...attrs });
    },
    /**
     * Adds a character (optional) and a token on the objects layer with HP in bar1.
     *
     * @returns {{ch: object|undefined, token: object}} The character and token.
     */
    token({
      name = 'Goblin',
      character = true,
      controlledby = '',
      hp = 10,
      max = 10,
      bar = 'bar1',
      page = 'page1',
      layer = 'objects',
      extra = {},
    } = {}) {
      const ch = character ? api.add('character', { name, controlledby }) : undefined;
      const token = api.add('graphic', {
        _subtype: 'token',
        _pageid: page,
        pageid: page,
        layer,
        represents: ch ? ch.id : '',
        name,
        left: 70,
        top: 70,
        width: 70,
        height: 70,
        [`${bar}_value`]: String(hp),
        [`${bar}_max`]: String(max),
        statusmarkers: '',
        ...extra,
      });
      return { ch, token };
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
      await settle();
    },
    /** Changes a token the way the Roll20 UI does: change:graphic with the previous values. */
    async change(token, updates) {
      const prev = token.toJSON();
      token.set(updates);
      fire('change:graphic', token, prev);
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
          .join('\n'),
      );
    },
    hcState() {
      return sandbox.state.HealthColors;
    },
    handout(name) {
      return [...objects.values()].find((o) => o.attrs._type === 'handout' && o.attrs.name === name);
    },
    handouts() {
      return [...objects.values()].filter((o) => o.attrs._type === 'handout');
    },
    stop() {
      timers.forEach((t) => clearInterval(t));
    },
  };

  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('page', { _id: 'page1', name: 'Page', scale_number: 5, snapping_increment: 1, grid_type: 'square' });

  setup?.(api);
  vm.createContext(sandbox);
  // Named by its file URL, so V8 coverage reports it
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_PATH).href });
  return api;
}
