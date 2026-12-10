// Node stub of the Roll20 Mod API for Spawn Default Token.
// Loads SpawnDefaultToken.js into a fresh VM context with fake Roll20 objects,
// fires "ready", and lets a test send chat commands and read what happened.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const here = path.dirname(fileURLToPath(import.meta.url));
export const MOD_FILE = path.join(here, '..', 'SpawnDefaultToken.js');

const IMG = 'https://files.d20.io/images/1/abc/thumb.png?1';

// A small seeded generator, so "random" placement and rotation repeat exactly.
const seeded = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

class FakeObj {
  constructor(store, type, attrs) {
    this.store = store;
    this.type = type;
    this.id = attrs._id || attrs.id || `-id${store.nextId++}`;
    this.attrs = { ...attrs, _type: type, _id: this.id };
  }

  get(key, callback) {
    const value = this.attrs[key] ?? this.attrs[`_${key}`] ?? this.attrs[key.replace(/^_/, '')];
    if (callback) {
      this.store.later(setImmediate, () => callback(value));
      return undefined;
    }
    return value;
  }

  set(key, value) {
    const changes = typeof key === 'object' ? key : { [key]: value };
    this.store.sets.push({ id: this.id, changes: { ...changes } });
    Object.assign(this.attrs, changes);
  }

  remove() {
    this.store.removed.push(this.id);
    this.store.objects.delete(this.id);
  }
}

const matches = (obj, filter, caseInsensitive) =>
  Object.entries(filter).every(([key, want]) => {
    const have = obj.get(key);
    if (caseInsensitive && typeof want === 'string' && typeof have === 'string') {
      return have.toLowerCase() === want.toLowerCase();
    }
    return have === want;
  });

/**
 * Builds a sandbox with one page, a GM, a player, a Goblin character and two tokens.
 * Options: page (page attributes), seed (random seed), source (script text),
 * extra (globals added to the context, such as `_` for underscore), state (Roll20's state object).
 */
export function createSandbox(options = {}) {
  const store = { nextId: 1, objects: new Map(), sets: [], removed: [], created: [] };
  // Timers and callbacks still to run, so settle() can wait for the Mod's async work to finish
  const pending = new Set();
  store.later = (schedule, fn, ...args) => {
    const entry = {};
    pending.add(entry);
    entry.handle = schedule(() => {
      pending.delete(entry);
      fn();
    }, ...args);
    return entry;
  };
  const cancel = (clear) => (entry) => {
    if (entry && pending.delete(entry)) {
      clear(entry.handle);
    }
  };
  const handlers = {};
  const chat = [];
  const errors = [];
  const logs = [];
  const fx = [];
  const order = [];
  const random = seeded(options.seed ?? 42);

  const add = (type, attrs) => {
    const obj = new FakeObj(store, type, attrs);
    store.objects.set(obj.id, obj);
    return obj;
  };

  const fire = (event, ...args) =>
    (handlers[event] || []).forEach((fn) => {
      try {
        fn(...args);
      } catch (e) {
        errors.push(e); // Roll20 would crash the whole sandbox here
      }
    });

  const ctx = {
    log: (text) => logs.push(String(text)),
    on: (event, fn) => {
      handlers[event] ||= [];
      handlers[event].push(fn);
    },
    getObj: (type, id) => {
      const obj = store.objects.get(id);
      return obj && obj.type === type ? obj : undefined;
    },
    findObjs: (filter, opts = {}) =>
      [...store.objects.values()].filter((o) => matches(o, filter, opts.caseInsensitive)),
    createObj: (type, attrs) => {
      const obj = add(type, attrs);
      store.created.push(obj);
      return obj;
    },
    playerIsGM: (id) => store.objects.get(id)?.attrs.gm === true,
    toFront: (obj) => order.push(['front', obj.id]),
    toBack: (obj) => order.push(['back', obj.id]),
    spawnFx: (x, y, type, pageId) => fx.push({ x, y, type, pageId }),
    randomInteger: (n) => 1 + Math.floor(random() * n),
    sendChat: (who, text) => {
      chat.push({ who, text });
      if (text.startsWith('!')) {
        store.later(setImmediate, () =>
          fire('chat:message', { type: 'api', who, playerid: 'API', content: text })
        );
      }
    },
    setTimeout: (fn, ms, ...args) => store.later(setTimeout, () => fn(...args), ms),
    clearTimeout: cancel(clearTimeout),
    setImmediate: (fn, ...args) => store.later(setImmediate, () => fn(...args)),
    // An installed Mod by default, so the first-start welcome card does not appear in every test
    state: options.state ?? { SpawnDefaultToken: { installed: true, showReadyMessage: false } },
    console,
    ...options.extra,
  };
  vm.createContext(ctx);
  vm.runInContext(options.source ?? fs.readFileSync(MOD_FILE, 'utf8'), ctx, {
    // The file's URL, so that npm run coverage finds the Mod in V8's report
    filename: options.source ? 'SpawnDefaultToken.js' : pathToFileURL(MOD_FILE).href,
  });
  fire('ready');

  const page = add('page', {
    _id: 'page1',
    name: 'Dungeon',
    width: 30,
    height: 20,
    snapping_increment: 1,
    dynamic_lighting_enabled: false,
    ...options.page,
  });
  add('player', { _id: 'gm1', _displayname: 'Game Master', gm: true });
  add('player', { _id: 'pl1', _displayname: 'Alice' });

  const character = (name, token = {}) => {
    const c = add('character', { name, controlledby: '' });
    c.attrs._defaulttoken = JSON.stringify({
      name,
      represents: c.id,
      width: 70,
      height: 70,
      imgsrc: IMG,
      ...token,
    });
    return c;
  };
  const token = (name, left, top, extra = {}) =>
    add('graphic', {
      _subtype: 'token',
      _pageid: 'page1',
      pageid: 'page1',
      layer: 'objects',
      name,
      left,
      top,
      width: 70,
      height: 70,
      ...extra,
    });

  const goblin = character('Goblin');
  const trap = token('Pit', 350, 350);
  const hero = token('Hero', 490, 350);

  // Waits at least ms, then until no timer or callback of the Mod's is left (up to 10 s)
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const settle = async (ms = 30) => {
    const end = Date.now() + 10_000;
    await sleep(ms);
    while (pending.size > 0 && Date.now() < end) {
      await sleep(5);
    }
    await sleep(1);
  };
  const spawned = (name) =>
    store.created.filter((o) => o.type === 'graphic' && (!name || o.attrs.name === name));
  const command = (content, playerid = 'gm1', selected = undefined, extra = {}) =>
    fire('chat:message', { type: 'api', playerid, who: playerid, content, selected, ...extra });
  const select = (...tokens) => tokens.map((t) => ({ _id: t.id, _type: 'graphic' }));
  const lastChat = () => chat.at(-1)?.text;
  // A chat message as the reader sees it: tags removed and entities decoded
  const textOf = (html) =>
    String(html ?? '')
      .replaceAll(/<[^>]*>/g, ' ')
      .replaceAll('&quot;', '"')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&')
      .replaceAll(/\s+/g, ' ')
      .trim();
  const lastText = () => textOf(lastChat());

  return {
    ctx,
    store,
    objects: store.objects,
    chat,
    errors,
    logs,
    fx,
    order,
    page,
    goblin,
    trap,
    hero,
    add,
    character,
    token,
    settle,
    spawned,
    command,
    select,
    lastChat,
    lastText,
    textOf,
    fire,
  };
}
