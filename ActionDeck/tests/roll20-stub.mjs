// A small stand-in for the Roll20 API sandbox, enough to load the built
// ActionDeck.js and drive it from tests. Each call to createSandbox() gives an
// isolated game with its own clock.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE = process.env.AD_TEST_BUNDLE || path.join(__dirname, '..', 'ActionDeck.js');
const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {Record<string, string>} [options.sheetDefaults] What getAttrByName returns for attributes a character does not have.
 * @param {object} [options.globals] More globals, such as globalconfig for One-Click options.
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, sheetDefaults = {}, globals = {} } = {}) {
  let nextId = 1;
  let clock = 1_000_000;
  let nextTimer = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const timers = new Map();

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
      // Handout notes are read with a callback, as in Roll20.
      if (typeof callback === 'function') {
        callback(this.attrs[key] ?? '');
        return undefined;
      }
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
      Object.assign(this.attrs, typeof key === 'object' ? key : { [key]: value });
    }
    setWithWorker(changes) {
      this.workerSets = (this.workerSets || 0) + 1;
      Object.assign(this.attrs, changes);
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

  class FakeDate extends Date {
    static now() {
      return clock;
    }
  }

  const sandbox = {
    state,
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
      // Roll20 raises add:<type> for objects a Mod creates (but no change events).
      fire(`add:${type}`, obj);
      return obj;
    },
    getAttrByName: (charId, name) => sheetDefaults[name],
    sendChat: (who, text) => chat.push({ who, text }),
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    setTimeout: (fn, ms = 0) => {
      const id = nextTimer++;
      timers.set(id, { fn, due: clock + Math.max(0, Number(ms) || 0) });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    Date: FakeDate,
    console,
  };
  sandbox.globalThis = sandbox;

  // The journal's folders: Mods can read them but not change them.
  const campaign = new Obj('campaign', { _id: 'root', _journalfolder: '[]' });

  Object.assign(sandbox, globals);
  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    campaign,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Moves the clock forward, running timers that fall due, in order. */
    advance(ms) {
      const end = clock + ms;
      for (;;) {
        let next = null;
        for (const [id, timer] of timers) {
          if (timer.due <= end && (!next || timer.due < next[1].due)) {
            next = [id, timer];
          }
        }
        if (!next) {
          break;
        }
        timers.delete(next[0]);
        clock = Math.max(clock, next[1].due);
        next[1].fn();
      }
      clock = end;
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
    /** Delivers a chat message as Roll20 does once a sent message's rolls are made. */
    echo(msg) {
      fire('chat:message', msg);
    },
    /** Raises any Roll20 event. */
    fire,
    /** Raises add:<type> for an object, as Roll20 does when a sheet makes one. */
    fireAdd(obj) {
      fire(`add:${obj.attrs._type}`, obj);
    },
    /** Changes an attribute and raises change:attribute, as the sheet does. */
    editAttr(attr, current) {
      const prev = { ...attr.attrs };
      attr.attrs.current = current;
      fire('change:attribute', attr, prev);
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
    deckState() {
      return sandbox.state.ActionDeck;
    },
  };

  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('player', { _id: 'p2', displayname: 'Player Two' });
  api.add('page', { _id: 'page1', name: 'Town' });
  return api;
}
