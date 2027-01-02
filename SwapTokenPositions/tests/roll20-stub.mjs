// A small stand-in for the Roll20 API sandbox, enough to load the built
// SwapTokenPositions.js and drive it from tests. Each call to createSandbox() gives an
// isolated game.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE =
  process.env.STP_TEST_BUNDLE || path.join(__dirname, '..', 'SwapTokenPositions.js');
const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.globalconfig] One-Click useroptions.
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, globalconfig = {} } = {}) {
  let nextId = 1;
  let clock = 1_000_000;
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
      this.attrs = JSON.parse(JSON.stringify({ ...attrs, _type: type }));
      if ('pageid' in this.attrs && !('_pageid' in this.attrs)) {
        this.attrs._pageid = this.attrs.pageid;
      }
      // New IDs skip any given to objects by hand (as after a restart).
      while (!this.attrs._id || (!attrs._id && objects.has(this.attrs._id))) {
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
      // Roll20 does not raise change events for API changes.
      const changes = typeof key === 'object' ? key : { [key]: value };
      Object.assign(this.attrs, JSON.parse(JSON.stringify(changes)));
    }
    toJSON() {
      return JSON.parse(JSON.stringify(this.attrs));
    }
    remove() {
      if (objects.delete(this.attrs._id)) {
        fire(`destroy:${this.attrs._type}`, this);
      }
    }
  }

  const matches = (obj, filter) =>
    Object.entries(filter).every(
      ([k, v]) => obj.get(k.replace(/^_/, '')) === v || obj.attrs[k] === v
    );

  const sandbox = {
    state,
    globalconfig,
    log: (msg) => logs.push(typeof msg === 'string' ? msg : JSON.stringify(msg)),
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
    createObj: (type, attrs) => {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text) => chat.push({ who, text }),
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    spawnFx: (x, y, type, pageId) => fx.push({ type, x, y, pageId }),
    spawnFxBetweenPoints: (from, to, type) => fx.push({ type, from, to }),
    setTimeout: (fn, ms = 0) => timers.push({ fn, at: clock + ms }),
    Date: { now: () => clock },
    Math,
    console,
  };
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', { _id: 'root', playerpageid: 'page1' });

  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    fx,
    campaign,
    /** Lets time pass, running whatever falls due on the way. */
    tick(ms) {
      const end = clock + ms;
      for (;;) {
        timers.sort((a, b) => a.at - b.at);
        if (!timers.length || timers[0].at > end) {
          break;
        }
        const { fn, at } = timers.shift();
        clock = Math.max(clock, at);
        fn();
      }
      clock = end;
    },
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    get(type, id) {
      return sandbox.getObj(type, id);
    },
    ready() {
      fire('ready');
    },
    command(content, selected = [], playerid = 'gm1') {
      fire('chat:message', {
        type: 'api',
        content,
        playerid,
        selected: selected.map((o) => ({ _id: o.id, _type: o.attrs._type })),
      });
    },
    ofType(type) {
      return [...objects.values()].filter((o) => o.attrs._type === type);
    },
    lastChat() {
      return chat.at(-1)?.text || '';
    },
    allChat() {
      return chat.map((c) => c.text).join('\n');
    },
    clearChat() {
      chat.length = 0;
    },
    saved() {
      return sandbox.state.SwapTokenPositions;
    },
  };

  // A GM, two players, and tokens on two pages.
  api.add('player', { _id: 'gm1', _displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', _displayname: 'Alice' });
  api.add('player', { _id: 'p2', _displayname: 'Bob' });
  const token = (name, left, top, page = 'page1') =>
    api.add('graphic', {
      _pageid: page,
      _subtype: 'token',
      name,
      left,
      top,
      layer: 'objects',
    });
  api.hero = token('Hero', 70, 70);
  api.goblin = token('Goblin A', 350, 210);
  api.far = token('Far', 70, 70, 'page2');
  return api;
}
