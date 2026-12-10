// A small stand-in for the Roll20 API sandbox, enough to load the built
// ADAM.js and drive it from tests. Each createSandbox() is a new game.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage tests its own source-mapped bundle; the script's name lets
// V8 report the coverage of it.
const BUNDLE_FILE = process.env.ADAM_TEST_BUNDLE || path.join(__dirname, '..', 'ADAM.js');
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
    .replaceAll('&#39;', "'")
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
 * @param {object} [options.globalconfig] One-Click useroptions.
 * @param {number} [options.random] Value Math.random returns (default 0.5).
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, globalconfig, random = 0.5 } = {}) {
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
      if (key.startsWith('_') && key.slice(1) in this.attrs) {
        return this.attrs[key.slice(1)];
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

  const math = Object.create(Math);
  math.random = () => random;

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
    sendChat: (who, text, callback, options) => {
      chat.push({ who, text, options });
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    Math: math,
    console,
  };
  if (globalconfig) {
    sandbox.globalconfig = globalconfig;
  }
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', { _id: 'root', playerpageid: 'page1' });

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
    /** Adds a token on page1 (10 x 10 squares unless given). */
    token(name, attrs = {}) {
      return api.add('graphic', {
        _subtype: 'token',
        _pageid: 'page1',
        name,
        left: 105,
        top: 105,
        width: 70,
        height: 70,
        rotation: 0,
        currentSide: 0,
        controlledby: '',
        represents: '',
        ...attrs,
      });
    },
    ready() {
      fire('ready');
    },
    command(content, selected = [], playerid = 'gm1') {
      fire('chat:message', {
        type: 'api',
        content,
        playerid,
        who: objects.get(playerid)?.attrs.displayname || 'API',
        selected: selected.map((t) => ({ _id: t.id, _type: 'graphic' })),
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
    adam() {
      return sandbox.state.ADAM;
    },
    handout(name) {
      return [...objects.values()].find(
        (o) => o.attrs._type === 'handout' && o.attrs.name === name
      );
    },
  };

  api.add('page', { _id: 'page1', width: 10, height: 10, snapping_increment: 1 });
  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('player', { _id: 'p2', displayname: 'Player Two' });

  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });
  return api;
}
