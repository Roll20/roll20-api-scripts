// A small stand-in for the Roll20 API sandbox, enough to load the built
// ModPanel.js and drive it from tests. Each createSandbox() is a new game.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE = process.env.MP_TEST_BUNDLE || path.join(__dirname, '..', 'ModPanel.js');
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
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.globals] Extra globals (globalconfig, other Mods' APIs).
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, globals = {} } = {}) {
  let nextId = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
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
    get(key) {
      if (key === 'id') {
        return this.attrs._id;
      }
      if (key in this.attrs) {
        return this.attrs[key];
      }
      return this.attrs[`_${key}`];
    }
    set(key, value) {
      const updates = typeof key === 'object' ? key : { [key]: value };
      Object.assign(this.attrs, updates);
    }
    remove() {
      objects.delete(this.attrs._id);
    }
  }

  const sandbox = {
    state,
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
    findObjs: (filter) =>
      [...objects.values()].filter((obj) =>
        Object.entries(filter).every(
          ([k, v]) => obj.get(k.replace(/^_/, '')) === v || obj.attrs[k] === v
        )
      ),
    createObj: (type, attrs) => {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text, callback, options = {}) => {
      chat.push({ who, text, options: options || {} });
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    randomInteger: (max) => Math.min(max, 17),
    setTimeout,
    clearTimeout,
    console,
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    ready() {
      fire('ready');
    },
    command(content, playerid = 'gm1') {
      fire('chat:message', {
        type: 'api',
        content,
        playerid,
        who: objects.get(playerid)?.attrs.displayname || 'API',
      });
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
    mpState() {
      return sandbox.state.ModPanel;
    },
    handout(name) {
      return [...objects.values()].find(
        (o) => o.attrs._type === 'handout' && o.attrs.name === name
      );
    },
  };

  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('player', { _id: 'p2', displayname: 'Player "Two"' });

  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });
  return api;
}
