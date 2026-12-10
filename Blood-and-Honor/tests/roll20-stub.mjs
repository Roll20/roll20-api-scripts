// A small stand-in for the Roll20 API sandbox, enough to load the built
// BloodAndHonor.js and drive it from tests. Each call to createSandbox() gives
// an isolated game with its own clock. Pages keep a draw order (_zorder) that
// createObj, toFront and toBack change, as Roll20's do.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// npm run coverage passes a source-mapped test bundle, so coverage is
// reported against src/; otherwise the tests load the built Mod.
const BUNDLE_FILE = process.env.BH_TEST_BUNDLE || path.join(__dirname, '..', 'BloodAndHonor.js');
const BUNDLE = fs.readFileSync(BUNDLE_FILE, 'utf8');

/**
 * Creates an isolated Roll20-like sandbox with the bundle loaded.
 *
 * @param {object} [options] Options.
 * @param {object} [options.state] Initial persistent state.
 * @param {object} [options.globalconfig] One-Click useroptions.
 * @param {number} [options.seed] Seed for Math.random, so runs repeat.
 * @param {object} [options.globals] Other Mods' globals (DeathTracker, HealthColors, TokenMod, SmartAoE).
 * @param {string} [options.sandboxVersion] What Campaign().sandboxVersion reports.
 * @returns {object} Sandbox controls.
 */
export function createSandbox({
  state = {},
  globalconfig = {},
  seed = 1,
  globals = {},
  sandboxVersion = '1.5',
} = {}) {
  let nextId = 1;
  let clock = 1_000_000;
  let nextTimer = 1;
  const objects = new Map();
  const handlers = new Map();
  const chat = [];
  const logs = [];
  // Fixed dice: a function (max) => result, or undefined for the seeded roll.
  let fixedRoll = null;
  const timers = new Map();

  const created = [];
  const rolls = [];

  /**
   * Moves a graphic to the front or back of its page's draw order.
   *
   * @param {object} obj Graphic.
   * @param {'front'|'back'} where Where to put it.
   * @returns {void}
   */
  const reorder = (obj, where) => {
    if (!obj || obj.attrs._type !== 'graphic') {
      return;
    }
    const page = objects.get(obj.attrs._pageid);
    if (!page) {
      return;
    }
    const order = String(page.attrs._zorder || '')
      .split(',')
      .filter((id) => id && id !== obj.id);
    if (where === 'front') {
      order.push(obj.id);
    } else {
      order.unshift(obj.id);
    }
    page.attrs._zorder = order.join(',');
  };

  const fire = (event, ...args) => {
    for (const fn of handlers.get(event) || []) {
      fn(...args);
    }
  };

  // Small seeded generator (mulberry32) so random spawn points repeat.
  let s = seed >>> 0;
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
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
      if (key === 'id') {
        return this.attrs._id;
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
      Object.assign(this.attrs, typeof key === 'object' ? key : { [key]: value });
    }
    toJSON() {
      return { ...this.attrs };
    }
    remove() {
      if (objects.delete(this.attrs._id)) {
        // The ID is left in the page's draw order, as Roll20 can leave it.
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
  const FakeMath = Object.create(Math);
  FakeMath.random = random;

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
      created.push(obj);
      reorder(obj, 'front');
      return obj;
    },
    toFront: (obj) => reorder(obj, 'front'),
    toBack: (obj) => reorder(obj, 'back'),
    randomInteger: (max) => {
      const fixed = fixedRoll ? fixedRoll(max) : undefined;
      rolls.push(max);
      return fixed === undefined
        ? Math.floor(random() * max) + 1
        : Math.min(max, Math.max(1, fixed));
    },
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
    Math: FakeMath,
    console,
    ...globals,
  };
  sandbox.globalThis = sandbox;

  const campaign = new Obj('campaign', {
    _id: 'root',
    playerpageid: 'page1',
    playerspecificpages: false,
    turnorder: '',
  });
  campaign.sandboxVersion = sandboxVersion;

  vm.createContext(sandbox);
  vm.runInContext(BUNDLE, sandbox, { filename: pathToFileURL(BUNDLE_FILE).href });

  const api = {
    sandbox,
    objects,
    chat,
    logs,
    created,
    rolls,
    campaign,
    now: () => clock,
    pendingTimers: () => timers.size,
    add(type, attrs) {
      const obj = new Obj(type, attrs);
      objects.set(obj.id, obj);
      reorder(obj, 'front');
      return obj;
    },
    /** Fixes the dice: fn(max) gives a result, or undefined for the seeded roll. */
    fixRolls(fn) {
      fixedRoll = fn;
    },
    /** Fixes every d100 (the chance rolls) and leaves the rest seeded. */
    fixChance(result) {
      fixedRoll = (max) => (max === 100 ? result : undefined);
    },
    /** Changes a page's draw order as a client does, raising change:page. */
    setZorder(page, order) {
      const prev = { ...page.attrs };
      page.attrs._zorder = order.join(',');
      fire('change:page', page, prev);
    },
    zorder(page) {
      return String(page.attrs._zorder || '')
        .split(',')
        .filter(Boolean);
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
    /** Says something in ordinary chat. */
    say(content, playerid = 'gm1') {
      fire('chat:message', { type: 'general', content, playerid });
    },
    edit(obj, changes) {
      const prev = { ...obj.attrs };
      Object.assign(obj.attrs, changes);
      fire(`change:${obj.attrs._type}`, obj, prev);
    },
    /** Changes a campaign property and raises its specific event, as Roll20 does. */
    setCampaign(key, value) {
      const prev = { ...campaign.attrs };
      campaign.attrs[key] = value;
      fire(`change:campaign:${key}`, campaign, prev);
      fire('change:campaign', campaign, prev);
    },
    setPlayer(player, key, value) {
      const prev = { ...player.attrs };
      player.attrs[key] = value;
      fire(`change:player:${key}`, player, prev);
    },
    deleteObj(obj) {
      obj.remove();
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
    bhState() {
      return sandbox.state.BloodAndHonor;
    },
    /** The blood graphics that still exist, on one page or all. */
    blood(pageId) {
      return [...objects.values()].filter(
        (o) =>
          o.attrs._type === 'graphic' &&
          String(o.attrs.gmnotes || '').startsWith('BloodAndHonor:') &&
          (!pageId || o.attrs._pageid === pageId)
      );
    },
    /** Blood of one kind that still exists. */
    bloodOf(kind, pageId) {
      return api.blood(pageId).filter((o) => o.attrs.gmnotes === `BloodAndHonor:${kind}`);
    },
    /** Sets a token's hit point bar as a player would (a change event fires). */
    setHp(token, value, bar = 1) {
      api.edit(token, { [`bar${bar}_value`]: value });
    },
    /** Changes an attribute and raises change:attribute, as the sheet does. */
    editAttr(attr, current) {
      const prev = { ...attr.attrs };
      attr.attrs.current = current;
      fire('change:attribute', attr, prev);
    },
    /** Moves a token as a person does: lastmove gets the points before the end. */
    move(token, x, y, via = []) {
      const points = [[token.attrs.left, token.attrs.top], ...via];
      api.edit(token, { left: x, top: y, lastmove: points.flat().join(',') });
    },
    /** Changes a token as another Mod does: no event. */
    quietSet(obj, changes) {
      Object.assign(obj.attrs, changes);
    },
  };

  // A GM, a player, and two square pages (5 ft cells).
  api.add('player', {
    _id: 'gm1',
    displayname: 'The GM',
    gm: true,
    _lastpage: 'page1',
    _online: true,
  });
  api.add('player', { _id: 'p1', displayname: 'Player One', _online: true });
  api.add('page', {
    _id: 'page1',
    name: 'Town',
    width: 30,
    height: 20,
    scale_number: 5,
    snapping_increment: 1,
  });
  api.add('page', {
    _id: 'page2',
    name: 'Docks',
    width: 30,
    height: 20,
    scale_number: 5,
    snapping_increment: 1,
  });
  return api;
}
