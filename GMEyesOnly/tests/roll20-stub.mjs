// A small stand-in for the Roll20 API sandbox, enough to load the built
// GMEyesOnly.js and drive it from tests. Each createSandbox() is a new game.
//
// sendChat('/sr …') and ('/ssr …') behave as found live on 23 Nov 2026: the
// roll is made and chat:message fires with type secretrollresult or
// supersecretrollresult, playerid "API" and the expression in origRoll.
// `secretRolls: false` makes Roll20 drop them (as if refused), to test the
// quiet fallback. Dice come from a queue (api.dice) and then from 10s.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE = process.env.EO_TEST_BUNDLE || path.join(__dirname, '..', 'GMEyesOnly.js');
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
 * Lets pending promises and short timers finish.
 *
 * @returns {Promise<void>}
 */
export async function settle() {
  for (let i = 0; i < 30; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

/**
 * Rolls a dice expression the way Roll20 reports it.
 *
 * @param {string} expr Expression with optional [labels].
 * @param {Function} next Returns the next die value for a number of sides.
 * @returns {object} Roll JSON ({type:'V', rolls, total}).
 */
export function rollExpression(expr, next) {
  const clean = expr.replaceAll(/\[[^\]]*\]/g, '').replaceAll(/\s+/g, '');
  const rolls = [];
  let total = 0;
  for (const m of clean.matchAll(/([+-]?)([^+-]+)/g)) {
    const sign = m[1] === '-' ? -1 : 1;
    const body = m[2];
    const d = /^(\d*)d(\d+|F)(k([hl])(\d+))?$/i.exec(body);
    if (d) {
      const count = d[1] === '' ? 1 : Number(d[1]);
      const sides = d[2].toUpperCase() === 'F' ? 3 : Number(d[2]);
      const values = Array.from({ length: count }, () => next(sides));
      const results = values.map((v) => ({ v }));
      let kept = values;
      if (d[3]) {
        const n = Number(d[5]);
        const order = [...values].sort((a, b) => (d[4] === 'h' ? b - a : a - b));
        const keep = order.slice(0, n);
        kept = [];
        results.forEach((r) => {
          const i = keep.indexOf(r.v);
          if (i >= 0) {
            keep.splice(i, 1);
            kept.push(r.v);
          } else {
            r.d = true;
          }
        });
      }
      rolls.push({ type: 'R', dice: count, sides, mods: {}, results });
      total += sign * kept.reduce((a, b) => a + b, 0);
    } else {
      rolls.push({ type: 'M', expr: `${m[1]}${body}` });
      total += sign * Number(body);
    }
  }
  return { type: 'V', rolls, resultType: 'sum', total };
}

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {boolean} [options.secretRolls] Whether /sr comes back (default true).
 * @param {Function} [options.setup] Called with the API before the bundle loads.
 * @param {object} [options.globals] Extra globals (other Mods' APIs).
 * @returns {object} Sandbox controls.
 */
export function createSandbox({ state = {}, secretRolls = true, setup, globals = {} } = {}) {
  let nextId = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  const sent = [];
  const dice = [];
  const sheets = new Map();

  const fire = (event, ...args) => {
    for (const fn of handlers.get(event) || []) {
      fn(...args);
    }
  };
  const nextDie = (sides) => {
    const v = dice.length ? dice.shift() : 10;
    return Math.min(sides, Math.max(1, v));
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
      if (objects.delete(this.attrs._id)) {
        fire(`destroy:${this.attrs._type}`, this);
      }
    }
  }

  const speakerName = (who) => {
    const m = /^(character|player)\|(.+)$/.exec(who);
    if (!m) {
      return who;
    }
    const obj = objects.get(m[2]);
    return m[1] === 'character' ? obj?.attrs.name : obj?.attrs.displayname;
  };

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
      const fixed = { ...attrs };
      if (type === 'attribute' && fixed.characterid) {
        fixed._characterid = fixed.characterid;
        delete fixed.characterid;
      }
      const obj = new Obj(type, fixed);
      objects.set(obj.id, obj);
      return obj;
    },
    sendChat: (who, text, callback) => {
      sent.push({ who, text });
      if (typeof callback === 'function') {
        const inline = /^\[\[(.+)\]\]$/.exec(text);
        if (inline) {
          const results = rollExpression(inline[1], nextDie);
          setImmediate(() => callback([{ type: 'general', inlinerolls: [{ results }] }]));
        }
        return;
      }
      const secret = /^\/(sr|ssr) (.+)$/.exec(text);
      if (secret) {
        if (!secretRolls) {
          return;
        }
        const content = rollExpression(secret[2], nextDie);
        setImmediate(() =>
          fire('chat:message', {
            type: secret[1] === 'sr' ? 'secretrollresult' : 'supersecretrollresult',
            who: speakerName(who),
            playerid: 'API',
            origRoll: secret[2],
            content: JSON.stringify(content),
            secret: true,
            secrecy: secret[1] === 'sr' ? 'secret' : 'super',
          })
        );
        return;
      }
      chat.push({ who, text });
    },
    playerIsGM: (id) => objects.get(id)?.attrs.gm === true,
    Campaign: () => campaign,
    getAttrByName: (charId, name) => {
      const attr = [...objects.values()].find(
        (o) =>
          o.attrs._type === 'attribute' && o.attrs._characterid === charId && o.attrs.name === name
      );
      return attr ? attr.attrs.current : undefined;
    },
    getSheetItem: async (charId, name) => sheets.get(charId)?.[name],
    setTimeout,
    clearTimeout,
    console,
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', { _id: 'root', playerpageid: 'page1', turnorder: '[]' });

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    sent,
    dice,
    campaign,
    sheets,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      return obj;
    },
    /** Adds a character with sheet values (read by getSheetItem) and a token. */
    character(
      name,
      { controlledby = '', sheet = {}, attrs = {}, page = 'page1', left = 70, top = 70 } = {}
    ) {
      const ch = api.add('character', { name, controlledby, archived: false });
      sheets.set(ch.id, sheet);
      for (const [k, v] of Object.entries(attrs)) {
        api.add('attribute', { _characterid: ch.id, name: k, current: v });
      }
      const token = api.add('graphic', {
        _subtype: 'token',
        _pageid: page,
        represents: ch.id,
        name,
        left,
        top,
        width: 70,
        height: 70,
        imgsrc: 'https://example.test/thumb.png',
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
    /** Someone typing /sr or /ssr in chat. */
    async typed(playerid, mode, expr) {
      const content = rollExpression(expr, nextDie);
      fire('chat:message', {
        type: mode === 'sr' ? 'secretrollresult' : 'supersecretrollresult',
        who: objects.get(playerid)?.attrs.displayname,
        playerid,
        origRoll: expr,
        content: JSON.stringify(content),
        secret: true,
        secrecy: mode === 'sr' ? 'secret' : 'super',
      });
      await settle();
    },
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
          .join('\n')
      );
    },
    secretSends() {
      return sent.filter((s) => /^\/(sr|ssr) /.test(s.text));
    },
    eoState() {
      return sandbox.state.GMEyesOnly;
    },
    handout(name) {
      return [...objects.values()].find(
        (o) => o.attrs._type === 'handout' && o.attrs.name === name
      );
    },
  };

  api.add('player', { _id: 'gm1', displayname: 'The GM', gm: true });
  api.add('player', { _id: 'p1', displayname: 'Player One' });
  api.add('player', { _id: 'p2', displayname: 'Player Two' });

  setup?.(api);
  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });
  return api;
}
