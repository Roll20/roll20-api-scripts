// A small stand-in for the Roll20 API sandbox, enough to load the built
// SmartAoE.js and drive whole command flows from tests. Each createSandbox()
// is a new game with one 25 x 25 page (70 px squares, 5 ft each).
//
// Dice come from a queue (api.dice) and then from a seeded generator, so a
// scenario gives the same results every run. sendChat with a callback rolls
// every [[...]] in the text the way Roll20 does: the text comes back with
// $[[n]] placeholders and the rolls in inlinerolls.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const underscore = require('underscore');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
// scripts/coverage.mjs points this at a bundle with a source map
const BUNDLE_FILE = process.env.SMARTAOE_TEST_BUNDLE || path.join(__dirname, '..', 'SmartAoE.js');
const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');

/**
 * Decodes the HTML entities the Mod's output uses.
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
 * Lets pending promises and short timers finish.
 *
 * @returns {Promise<void>}
 */
export async function settle() {
  for (let i = 0; i < 60; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

/**
 * A small seeded generator (mulberry32), so dice are repeatable.
 *
 * @param {number} seed Seed.
 * @returns {Function} Returns a number in [0, 1).
 */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rolls a simple dice expression (NdS, numbers, + - * and brackets) the way
 * Roll20 reports it.
 *
 * @param {string} expr Expression with optional [labels].
 * @param {Function} next Returns the next die value for a number of sides.
 * @returns {object} Roll JSON ({type:'V', rolls, total}).
 */
export function rollExpression(expr, next) {
  const rolls = [];
  const clean = expr.replaceAll(/\[[^\]]*\]/g, '').replaceAll(/(d\d+)(?:c[sf]\d+)+/gi, '$1');
  const arithmetic = clean.replaceAll(/(\d*)d(\d+)/gi, (whole, count, sides) => {
    const n = count === '' ? 1 : Number(count);
    const values = Array.from({ length: n }, () => next(Number(sides)));
    rolls.push({ type: 'R', dice: n, sides: Number(sides), mods: {}, results: values.map((v) => ({ v })) });
    return `(${values.reduce((a, b) => a + b, 0)})`;
  });
  let total;
  try {
    total = /^[\d\s+\-*/().]*$/.test(arithmetic) ? Function(`return (${arithmetic || 0});`)() : 0;
  } catch {
    total = 0;
  }
  rolls.push({ type: 'M', expr: clean.replaceAll(/\d*d\d+/gi, '').trim() });
  return { type: 'V', rolls, resultType: 'sum', total: Math.floor(total) };
}

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {number} [options.seed] Dice seed.
 * @param {Function} [options.setup] Called with the API before the bundle loads.
 * With jumpgate, the page gives its order (_zorder) and new objects join it late, as measured in Roll20 on 2026-12-26:
 * after 50 ms, and at 300 ms the order is written again with the new objects last, which loses any toFront or toBack
 * made meanwhile; the last new object is left out of the order, which shows it above everything. Timers then run only
 * when advance(ms) is called.
 *
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, seed = 1, setup, jumpgate = false } = {}) {
  let nextId = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const fx = [];
  const order = [];
  const stack = []; //ids of everything on the pages, bottom first: new objects go on top
  const dice = [];
  const sheets = new Map();
  const random = seeded(seed);

  const fire = (event, ...args) => {
    for (const fn of handlers.get(event) || []) {
      fn(...args);
    }
  };
  const nextDie = (sides) => {
    const v = dice.length ? dice.shift() : 1 + Math.floor(random() * sides);
    return Math.min(sides, Math.max(1, v));
  };

  //jumpgate: the clock, its timers, and the objects made since the order was last written
  let now = 0;
  let timers = [];
  let nextTimer = 1;
  let fresh;
  const later = (fn, ms = 0) => {
    timers.push({ id: nextTimer, at: now + ms, fn });
    return nextTimer++;
  };
  const advance = async (ms) => {
    const end = now + ms;
    for (;;) {
      const next = timers.filter((t) => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
      if (!next) break;
      timers = timers.filter((t) => t !== next);
      now = next.at;
      next.fn();
      await settle();
    }
    now = end;
  };
  const joinLate = (id) => {
    if (!fresh) {
      fresh = { before: [...stack], ids: [] };
      later(() => {
        const alive = (list) => list.filter((one) => objects.has(one));
        const made = alive(fresh.ids);
        unlisted = made.pop();
        stack.splice(0, stack.length, ...alive(fresh.before), ...made, ...(unlisted ? [unlisted] : []));
        fresh = undefined;
      }, 300);
    }
    fresh.ids.push(id);
  };
  let unlisted;
  const zorder = () => stack.filter((id) => id !== unlisted && !fresh?.ids.includes(id)).join(',');

  const restack = (id, end) => {
    if (id === unlisted) unlisted = undefined;
    const at = stack.indexOf(id);
    if (at >= 0) stack.splice(at, 1);
    if (end === 'front') stack.push(id);
    if (end === 'back') stack.unshift(id);
  };

  class Obj {
    constructor(type, attrs) {
      this.attrs = { ...attrs, _type: type };
      if (!this.attrs._id) {
        this.attrs._id = `-id${String(nextId++).padStart(4, '0')}`;
      }
      restack(this.attrs._id, 'front');
    }
    get id() {
      return this.attrs._id;
    }
    get(key, callback) {
      if (typeof callback === 'function') {
        const value = this.get(key);
        setImmediate(() => callback(value ?? ''));
        return undefined;
      }
      if (key === 'id') {
        return this.attrs._id;
      }
      if (key === '_zorder' && jumpgate) {
        return zorder();
      }
      const bare = key.replace(/^_/, '');
      if (bare in this.attrs) {
        return this.attrs[bare];
      }
      return this.attrs[`_${bare}`];
    }
    set(key, value) {
      const updates = typeof key === 'object' ? key : { [key]: value };
      const prev = { ...this.attrs };
      Object.assign(this.attrs, updates);
      return prev;
    }
    remove() {
      if (objects.delete(this.attrs._id)) {
        restack(this.attrs._id);
        fire(`destroy:${this.attrs._type}`, this);
      }
    }
  }

  const matches = (obj, filter) =>
    Object.entries(filter).every(([k, v]) => {
      const have = obj.get(k);
      return (
        have === v ||
        (typeof v === 'string' && typeof have === 'string' && have.toLowerCase() === v.toLowerCase() && k !== '_id')
      );
    });

  const rollInline = (text) => {
    const inlinerolls = [];
    //as in Roll20, a label may come last: [[1d20+5[bonus]]]
    const content = text.replaceAll(/\[\[(.+?)\]\](?!\])/g, (whole, expr) => {
      inlinerolls.push({
        expression: expr,
        results: rollExpression(expr, nextDie),
        signature: false,
        rollid: `r${inlinerolls.length}`,
      });
      return `$[[${inlinerolls.length - 1}]]`;
    });
    return { content, inlinerolls };
  };

  const sandbox = {
    state,
    _: underscore,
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
    getAllObjs: () => [...objects.values()],
    createObj: (type, attrs) => {
      const fixed = {};
      for (const [k, v] of Object.entries(attrs)) {
        if (k === '_id' || k === 'id' || k === '_type') {
          continue;
        }
        fixed[['characterid', 'pageid', 'subtype', 'path'].includes(k) ? `_${k}` : k] = v;
      }
      const obj = new Obj(type, fixed);
      objects.set(obj.id, obj);
      if (jumpgate && ['path', 'graphic'].includes(type)) joinLate(obj.id);
      return obj;
    },
    sendChat: (who, text, callback) => {
      if (typeof callback === 'function') {
        const { content, inlinerolls } = rollInline(text);
        setImmediate(() => callback([{ type: 'general', who, content, inlinerolls }]));
        return;
      }
      if (/^!/.test(text)) {
        setImmediate(() => fire('chat:message', { type: 'api', who, playerid: 'API', content: text }));
        return;
      }
      chat.push({ who, text });
    },
    sendPing: (...args) => fx.push({ ping: args }),
    spawnFx: (...args) => fx.push({ fx: args }),
    spawnFxBetweenPoints: (...args) => fx.push({ fxBetween: args }),
    toBack: (obj) => {
      order.push(['back', obj?.id]);
      restack(obj?.id, 'back');
    },
    toFront: (obj) => {
      order.push(['front', obj?.id]);
      restack(obj?.id, 'front');
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    randomInteger: (n) => 1 + Math.floor(random() * n),
    setDefaultTokenForCharacter: (ch, tok) => {
      const { _id, _type, ...json } = tok.attrs;
      ch.set('_defaulttoken', JSON.stringify(json));
    },
    getAttrByName: (charId, name, type = 'current') => {
      const attr = [...objects.values()].find(
        (o) => o.attrs._type === 'attribute' && o.attrs._characterid === charId && o.attrs.name === name,
      );
      return attr ? attr.attrs[type] : undefined;
    },
    getSheetItem: async (charId, name) => sheets.get(charId)?.[name],
    setSheetItem: async (charId, name, value) => {
      sheets.set(charId, { ...sheets.get(charId), [name]: value });
    },
    libInline: {
      getRollData: (msg) => (msg.inlinerolls || []).map((r) => ({ total: r.results.total, expression: r.expression })),
    },
    //a timer still waiting does not keep the test run going
    setTimeout: jumpgate ? later : (fn, ms) => setTimeout(fn, ms).unref(),
    clearTimeout: jumpgate ? (id) => (timers = timers.filter((t) => t.id !== id)) : clearTimeout,
    setInterval: () => 0,
    clearInterval: () => {},
    console,
  };
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', {
    _id: 'root',
    playerpageid: 'page1',
    ...(jumpgate && { _release: 'jumpgate' }),
    turnorder: '[]',
    token_markers: JSON.stringify([
      { tag: 'dead', name: 'dead', url: 'https://example.test/dead.png' },
      { tag: 'blue', name: 'blue', url: 'https://example.test/blue.png' },
      { tag: 'red', name: 'red', url: 'https://example.test/red.png' },
    ]),
  });

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    fx,
    order,
    stack,
    advance,
    /** How many timers are waiting (jumpgate). */
    waiting: () => timers.length,
    dice,
    campaign,
    sheets,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Adds a character with attributes, sheet values (read by getSheetItem) and a token. */
    character(
      name,
      { controlledby = '', sheet = {}, attrs = {}, page = 'page1', left = 315, top = 315, size = 70, bar1 } = {},
    ) {
      const ch = api.add('character', { name, controlledby, archived: false });
      sheets.set(ch.id, sheet);
      for (const [k, v] of Object.entries(attrs)) {
        const [current, max] = Array.isArray(v) ? v : [v, ''];
        api.add('attribute', { _characterid: ch.id, name: k, current, max });
      }
      const token = api.add('graphic', {
        _subtype: 'token',
        _pageid: page,
        represents: ch.id,
        name,
        left,
        top,
        width: size,
        height: size,
        rotation: 0,
        layer: 'objects',
        statusmarkers: '',
        imgsrc: 'https://files.d20.io/images/1/abc/thumb.png?1',
        controlledby: '',
        bar1_value: bar1 ? bar1[0] : '',
        bar1_max: bar1 ? bar1[1] : '',
        bar2_value: '',
        bar2_max: '',
        bar3_value: '',
        bar3_max: '',
      });
      return { ch, token };
    },
    async ready() {
      fire('ready');
      await settle();
    },
    /** Sends an API chat command as a player, with tokens selected. */
    async command(content, selected = [], playerid = 'gm1', extra = {}) {
      const { content: rolled, inlinerolls } = rollInline(content);
      fire('chat:message', {
        type: 'api',
        content: inlinerolls.length ? rolled : content,
        playerid,
        who: objects.get(playerid)?.attrs.displayname || 'API',
        ...(selected.length ? { selected: selected.map((t) => ({ _id: t.id, _type: 'graphic' })) } : {}),
        ...(inlinerolls.length ? { inlinerolls } : {}),
        ...extra,
      });
      await settle();
      await settle();
    },
    /** Moves a token as a person dragging it would, firing change:graphic. */
    async move(token, left, top) {
      const prev = { ...token.attrs };
      token.attrs.left = left;
      token.attrs.top = top;
      fire('change:graphic', token, prev);
      await settle();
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
    ofType(type) {
      return [...objects.values()].filter((o) => o.attrs._type === type);
    },
    aoeState() {
      return sandbox.state.SmartAoE;
    },
    handout(name) {
      return [...objects.values()].find((o) => o.attrs._type === 'handout' && o.attrs.name === name);
    },
  };

  api.add('page', {
    _id: 'page1',
    name: 'Battle',
    width: 25,
    height: 25,
    snapping_increment: 1,
    scale_number: 5,
    scale_units: 'ft',
    diagonaltype: 'foure',
  });
  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true, color: '#ff0000' });
  api.add('player', { _id: 'p1', displayname: 'Player One', color: '#00ff00' });

  setup?.(api);
  vm.createContext(sandbox);
  sandbox.__random = random;
  vm.runInContext('Math.random = __random;', sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });
  return api;
}
