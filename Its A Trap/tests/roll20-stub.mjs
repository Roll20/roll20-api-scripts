// A small stand-in for the Roll20 API sandbox, enough to load the built
// ItsATrap.js and drive it from tests. The real helper Mods It's a Trap!
// depends on (Vector Math, Matrix Math, Path Math, Token Collisions and HTML
// Builder) are loaded from this repository, with underscore, so movement and
// geometry are tested against the code games run. Each call to
// createSandbox() gives an isolated game with its own clock.

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const MOD_DIR = path.join(__dirname, '..');
const REPO = path.join(MOD_DIR, '..');
// npm run coverage tests a bundle with a source map instead; the file URL lets V8 report it.
const BUNDLE_FILE = process.env.IAT_TEST_BUNDLE || path.join(MOD_DIR, 'ItsATrap.js');
export const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');
const BUNDLE_NAME = process.env.IAT_TEST_BUNDLE ? pathToFileURL(BUNDLE_FILE).href : 'ItsATrap.js';
const UNDERSCORE = fs.readFileSync(require.resolve('underscore/underscore-umd.js'), 'utf8');
// Character Sheet Utils, which the 3.x themes use, is loaded on request.
const SHEET_UTILS = {
  name: 'CharSheetUtils/1.1/index.js',
  code: fs.readFileSync(path.join(REPO, 'CharSheetUtils/1.1/index.js'), 'utf8'),
};
const LIBS = [
  'Vector Math/1.0/VecMath.js',
  'MatrixMath/1.0/matrixMath.js',
  'PathMath/1.7.1/PathMath.js',
  'Token Collisions/1.7/TokenCollisions.js',
  'HtmlBuilder/1.0/script.js',
].map((p) => ({ name: p, code: fs.readFileSync(path.join(REPO, p), 'utf8') }));

/**
 * Evaluates a plain dice expression, rolling each die with the given function.
 *
 * @param {string} expr Expression such as "2d6+3".
 * @param {Function} die Returns a roll for a die with the given sides.
 * @returns {{total: number, rolls: object[]}} Result.
 */
function evaluateDice(expr, die) {
  const rolls = [];
  // Roll20's inline labels ("2d6 + 3 [STR]") and success pools ("5d10>6").
  const plain = String(expr)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/(\d*)d(\d+)>(\d+)/g, (_m, n, sides, target) => {
      const count = Number(n || 1);
      const results = [];
      for (let i = 0; i < count; i++) {
        results.push({ v: die(Number(sides)) });
      }
      rolls.push({ type: 'R', dice: count, sides: Number(sides), results });
      return `(${results.filter((r) => r.v >= Number(target)).length})`;
    });
  const js = plain.replace(/(\d*)d(\d+)/g, (_m, n, sides) => {
    const count = Number(n || 1);
    const results = [];
    for (let i = 0; i < count; i++) {
      results.push({ v: die(Number(sides)) });
    }
    rolls.push({ type: 'R', dice: count, sides: Number(sides), results });
    return `(${results.reduce((a, r) => a + r.v, 0)})`;
  });
  // Roll20's floor, ceil, round and abs.
  const fns = js.replace(/\b(floor|ceil|round|abs)\(/g, 'Math.$1(');
  if (!/^[\d\s+\-*/().]*$/.test(js.replace(/\b(floor|ceil|round|abs)\(/g, '('))) {
    throw new Error(`cannot roll ${expr}`);
  }
  // eslint-disable-next-line no-new-func
  const total = Function(`return (${fns || 0});`)();
  return { total, rolls };
}

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.globalconfig] One-Click useroptions.
 * @param {object} [options.globals] Other Mods' globals (TokenMod, TaskAutomation...).
 * @param {boolean} [options.jumpgate=false] Report the Jumpgate release.
 * @param {boolean} [options.libs=true] Load the helper Mods.
 * @param {boolean} [options.sheetUtils=false] Load Character Sheet Utils, with a
 *   getSheetItem that reads attributes.
 * @param {string[]} [options.scripts] Other Mods to load after It's a Trap! (paths from the repository root).
 * @param {string} [options.bundle] It's a Trap!'s code, when a test changes it (such as its locales).
 * @returns {object} Sandbox controls.
 */
export function createSandbox({
  state = {},
  globalconfig = {},
  globals = {},
  jumpgate = false,
  libs = true,
  sheetUtils = false,
  scripts = [],
  bundle = BUNDLE,
} = {}) {
  let nextId = 1;
  let clock = 1_000_000;
  let nextTimer = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const spawns = [];
  const pings = [];
  const timers = new Map();
  const rollQueue = [];
  const order = [];

  const fire = (event, ...args) => {
    for (const fn of handlers.get(event) || []) {
      fn(...args);
    }
  };

  class Obj {
    constructor(type, attrs) {
      this.attrs = { ...attrs, _type: type };
      if ('pageid' in this.attrs && !('_pageid' in this.attrs)) {
        this.attrs._pageid = this.attrs.pageid;
      }
      if (!this.attrs._id) {
        this.attrs._id = `-id${nextId++}`;
      }
    }
    get id() {
      return this.attrs._id;
    }
    get(key) {
      if (key === 'id' || key === '_id') {
        return this.attrs._id;
      }
      if (key === 'type' || key === '_type') {
        return this.attrs._type;
      }
      if (key.startsWith('status_')) {
        const marker = key.slice(7);
        return String(this.attrs.statusmarkers || '')
          .split(',')
          .some((m) => m.split('@')[0] === marker);
      }
      if (key in this.attrs) {
        return this.attrs[key];
      }
      return this.attrs[`_${key}`];
    }
    set(key, value) {
      // Roll20 does not raise change events for API changes.
      const changes = typeof key === 'object' ? key : { [key]: value };
      for (const [k, v] of Object.entries(changes)) {
        if (k.startsWith('status_')) {
          const marker = k.slice(7);
          const list = String(this.attrs.statusmarkers || '')
            .split(',')
            .filter((m) => m && m.split('@')[0] !== marker);
          if (v) {
            list.push(marker);
          }
          this.attrs.statusmarkers = list.join(',');
        } else {
          this.attrs[k] = v;
        }
      }
    }
    toJSON() {
      return { ...this.attrs };
    }
    remove() {
      // API removes raise no events either.
      objects.delete(this.attrs._id);
    }
  }

  const matches = (obj, filter) =>
    Object.entries(filter).every(([k, v]) => {
      if (k.startsWith('status_')) {
        return obj.get(k) === v;
      }
      return obj.get(k.replace(/^_/, '')) === v || obj.attrs[k] === v;
    });

  class FakeDate extends Date {
    static now() {
      return clock;
    }
  }

  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const die = (sides) => (rollQueue.length ? rollQueue.shift() : 1 + Math.floor(random() * sides));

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
    filterObjs: (fn) => [...objects.values()].filter(fn),
    createObj: (type, attrs) => {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text, callback) => {
      if (typeof callback === 'function') {
        const inline = [];
        // An inline roll ends at the last ]] of a run, so "[[2d6 [STR]]]" keeps its label.
        const content = String(text).replace(/\[\[(.+?)\]\](?!\])/g, (_m, expr) => {
          const results = evaluateDice(expr, die);
          inline.push({ expression: expr, results });
          return `$[[${inline.length - 1}]]`;
        });
        sandbox.setTimeout(
          () => callback([{ who, content, inlinerolls: inline, type: 'general' }]),
          0
        );
        return;
      }
      chat.push({ who, text });
    },
    getAttrByName: (charId, name, which = 'current') => {
      const attr = [...objects.values()].find(
        (o) =>
          o.attrs._type === 'attribute' && o.attrs._characterid === charId && o.attrs.name === name
      );
      return attr ? attr.attrs[which] : undefined;
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    spawnFx: (x, y, type, pageId) => spawns.push({ kind: 'point', x, y, type, pageId }),
    spawnFxBetweenPoints: (start, end, type, pageId) =>
      spawns.push({ kind: 'beam', start, end, type, pageId }),
    sendPing: (x, y, pageId) => pings.push({ x, y, pageId }),
    toFront: (obj) => order.push(['front', obj.id]),
    toBack: (obj) => order.push(['back', obj.id]),
    randomInteger: (max) => 1 + Math.floor(random() * max),
    setTimeout: (fn, ms = 0) => {
      const id = nextTimer++;
      timers.set(id, { fn, due: clock + Math.max(0, Number(ms) || 0) });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    Date: FakeDate,
    console,
    ...(sheetUtils
      ? {
          // Number fields come back as numbers, as in Roll20.
          getSheetItem: async (charId, name) => {
            const value = sandbox.getAttrByName(charId, name);
            return value !== undefined && value !== '' && !isNaN(Number(value))
              ? Number(value)
              : value;
          },
        }
      : {}),
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', {
    _id: 'root',
    playerpageid: 'page1',
    turnorder: '',
    _release: jumpgate ? 'jumpgate' : 'legacy',
  });

  vm.createContext(sandbox);
  vm.runInContext(UNDERSCORE, sandbox);
  if (libs) {
    for (const lib of LIBS) {
      vm.runInContext(lib.code, sandbox, { filename: lib.name });
    }
  }
  if (sheetUtils) {
    vm.runInContext(
      `${SHEET_UTILS.code}
;globalThis.CharSheetUtils = CharSheetUtils;`,
      sandbox,
      {
        filename: SHEET_UTILS.name,
      }
    );
  }
  vm.runInContext(bundle, sandbox, { filename: BUNDLE_NAME });
  for (const script of scripts) {
    vm.runInContext(fs.readFileSync(path.join(REPO, script), 'utf8'), sandbox, {
      filename: script,
    });
  }

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    spawns,
    pings,
    order,
    campaign,
    now: () => clock,
    pendingTimers: () => timers.size,
    /** Sets the next die results (each die takes one). */
    queueRolls(...values) {
      rollQueue.push(...values);
    },
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Adds a token as a user would: it exists, then add:graphic fires. */
    addToken(attrs) {
      const obj = api.add('graphic', {
        _subtype: 'token',
        _pageid: 'page1',
        layer: 'objects',
        width: 70,
        height: 70,
        rotation: 0,
        statusmarkers: '',
        ...attrs,
      });
      fire('add:graphic', obj);
      return obj;
    },
    /** Moves the clock forward, running timers that fall due, in order. */
    advance(ms = 0) {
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
    /** Lets promises settle and zero-delay timers run. */
    async settle(rounds = 5) {
      for (let i = 0; i < rounds; i++) {
        api.advance(0);
        await new Promise((r) => setImmediate(r));
      }
    },
    ready() {
      fire('ready');
    },
    fire,
    command(content, selected = [], playerid = 'gm1') {
      fire('chat:message', {
        type: 'api',
        content,
        playerid,
        who: playerid,
        selected: selected.map((o) => ({ _id: o.id, _type: o.attrs._type })),
      });
    },
    /**
     * Moves a token as a user would: left/top change, lastmove records where
     * it came from, and change events fire.
     */
    move(token, left, top) {
      const prev = { ...token.attrs };
      token.attrs.lastmove = `${prev.left},${prev.top}`;
      token.attrs.left = left;
      token.attrs.top = top;
      fire('change:graphic', token, prev);
      fire('change:graphic:lastmove', token, prev);
    },
    edit(obj, changes) {
      const prev = { ...obj.attrs };
      Object.assign(obj.attrs, changes);
      for (const key of Object.keys(changes)) {
        fire(`change:${obj.attrs._type}:${key}`, obj, prev);
      }
      fire(`change:${obj.attrs._type}`, obj, prev);
    },
    /** Deletes an object as a user would (destroy fires). */
    userDelete(obj) {
      objects.delete(obj.id);
      fire(`destroy:${obj.attrs._type}`, obj);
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
    iatState() {
      return sandbox.state.ItsATrap;
    },
    markers(token) {
      return String(token.get('statusmarkers') || '')
        .split(',')
        .filter(Boolean);
    },
  };

  // A GM, a player, and two pages (70 px squares, 5 ft).
  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true, _lastpage: 'page1' });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('page', {
    _id: 'page1',
    name: 'Dungeon',
    width: 30,
    height: 20,
    scale_number: 5,
    scale_units: 'ft',
  });
  api.add('page', {
    _id: 'page2',
    name: 'Cave',
    width: 30,
    height: 20,
    scale_number: 5,
    scale_units: 'ft',
  });
  return api;
}
