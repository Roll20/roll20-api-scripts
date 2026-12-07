// Runs CreatureGen 1.32 (1.32/cgen.js, the version in Riley D.'s 2017 gist)
// over every statblock in tests/statblocks/ inside a small Roll20 stub, and
// writes what it made to tests/legacy/baseline-1.32/<name>.json.
//
// The output is a reference, not a test: it shows what 1.32 parsed from each
// statblock, so 2.0's parser can be compared with it. The statblock is given
// to 1.32 the way Roll20 stored token GM notes in 2015 (escape()d, lines joined
// with <br>), and new objects carry the `changed` property 1.32's Firebase
// workaround reads; today's Roll20 has neither, which is why 1.32 fails.
//
// Usage: npm run baseline

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import underscore from 'underscore';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const source = fs.readFileSync(path.join(root, '1.32', 'cgen.js'), 'utf8');
const corpusDir = path.join(root, 'tests', 'statblocks');
const outDir = path.join(here, 'baseline-1.32');
fs.mkdirSync(outDir, { recursive: true });

/**
 * Runs 1.32 over one statblock.
 *
 * @param {string} text Statblock text, one line per line.
 * @returns {object} What 1.32 made and said.
 */
function run(text) {
  let nextId = 1;
  const objects = [];
  const handlers = {};
  const chat = [];
  const logs = [];
  const timers = [];

  const makeObj = (type, attrs) => {
    const obj = {
      id: `-id${nextId++}`,
      type,
      attrs: { _id: '', _type: type, ...attrs },
      changed: {},
      get(key, cb) {
        const k = key in this.attrs ? key : `_${key}`;
        const v = this.attrs[k] ?? this.attrs[key];
        if (typeof cb === 'function') {
          cb(v);
          return undefined;
        }
        return v;
      },
      set(key, value) {
        if (typeof key === 'object') {
          Object.assign(this.attrs, key);
        } else {
          this.attrs[key] = value;
        }
      },
    };
    obj.attrs._id = obj.id;
    objects.push(obj);
    return obj;
  };

  const matches = (obj, query) =>
    Object.entries(query).every(([k, v]) => {
      const key = k.replace(/^_/, '');
      if (key === 'type') {
        return obj.type === v;
      }
      return obj.get(key) === v || obj.attrs[k] === v;
    });

  const page = makeObj('page', { snapping_increment: 1 });
  const token = makeObj('graphic', {
    _subtype: 'token',
    _pageid: page.id,
    name: '',
    imgsrc: 'https://files.d20.io/images/1/abc/thumb.png',
    gmnotes: escape(text.trim().split(/\r?\n/).join('<br>')),
    width: 70,
    height: 70,
  });

  const context = {
    _: underscore,
    state: {},
    log: (m) => logs.push(String(m)),
    on: (event, fn) => {
      (handlers[event] ||= []).push(fn);
    },
    createObj: (type, attrs) => makeObj(type, { ...attrs }),
    findObjs: (query) => objects.filter((o) => matches(o, query)),
    getObj: (type, id) => objects.find((o) => o.type === type && o.id === id),
    sendChat: (who, content) => chat.push(content),
    playerIsGM: () => true,
    setTimeout: (fn) => timers.push(fn),
    Date,
    escape,
    unescape,
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'cgen-1.32.js' });
  for (const fn of handlers.ready || []) {
    fn();
  }
  for (const fn of handlers['chat:message'] || []) {
    fn({
      type: 'api',
      content: '!CreatureGen',
      playerid: 'gm',
      selected: [{ _id: token.id, _type: 'graphic' }],
    });
  }
  while (timers.length) {
    timers.shift()();
  }

  const character = objects.find((o) => o.type === 'character');
  const charId = character?.id;
  const ofChar = (type) => objects.filter((o) => o.type === type && o.attrs.characterid === charId);
  return {
    character: character ? { name: character.attrs.name } : null,
    attributes: Object.fromEntries(
      ofChar('attribute').map((a) => [a.attrs.name, [a.attrs.current, a.attrs.max]])
    ),
    abilities: ofChar('ability').map((a) => ({
      name: a.attrs.name,
      tokenAction: a.attrs.istokenaction,
      // The art and styling are 1.32's look; only the text matters here.
      text: String(a.attrs.action)
        .replace(/<img[^>]*>/g, '')
        .replace(/ style="[^"]*"/g, '')
        .replace(/ class="[^"]*"/g, ''),
    })),
    token: {
      name: token.attrs.name,
      bar1: [token.attrs.bar1_value, token.attrs.bar1_max],
      bar3: token.attrs.bar3_value,
      size: [token.attrs.width, token.attrs.height],
    },
    feedback: chat.map((c) =>
      c
        .replace(/<img[^>]*>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    ),
    errors: logs.filter((l) => /error/i.test(l)),
  };
}

const files = fs.readdirSync(corpusDir).filter((f) => f.endsWith('.txt'));
for (const file of files) {
  const result = run(fs.readFileSync(path.join(corpusDir, file), 'utf8'));
  fs.writeFileSync(
    path.join(outDir, file.replace(/\.txt$/, '.json')),
    `${JSON.stringify(result, null, 2)}\n`
  );
  const status = result.errors.length ? `ERROR ${result.errors.join(' | ').slice(0, 120)}` : 'ok';
  console.log(
    `${file}: ${Object.keys(result.attributes).length} attributes, ${result.abilities.length} abilities, ${status}`
  );
}
