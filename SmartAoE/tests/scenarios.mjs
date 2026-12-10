// Recorded scenarios: whole command flows run in the Roll20 stub. Their
// results are kept in tests/golden/scenarios.json, made from the code before
// a refactor (npm run record-golden), and golden.test.mjs checks that the
// code still does exactly the same. Re-record only after a change that is
// meant to alter behaviour, and read the diff first.

import crypto from 'node:crypto';
import { createSandbox } from './roll20-stub.mjs';

const hash = (text) => crypto.createHash('sha1').update(String(text)).digest('hex').slice(0, 12);

/**
 * Summarises every object in the game, sorted by ID.
 *
 * @param {object} api Sandbox API.
 * @returns {object[]} One row per object.
 */
function objectSummary(api) {
  return [...api.objects.values()]
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((o) => {
      const { _id, _type, name, left, top, width, height, ...rest } = o.attrs;
      const where = left === undefined ? '' : ` ${left},${top} ${width}x${height}`;
      return `${_id} ${_type}${name ? ` "${name}"` : ''}${where} #${hash(JSON.stringify(rest))}`;
    });
}

/**
 * Summarises state.SmartAoE: each link's shape, tokens and squares, and a fingerprint of the rest.
 *
 * @param {object} state state.SmartAoE.
 * @returns {object} Summary.
 */
function stateSummary(state) {
  if (!state) {
    return state;
  }
  const { links = [], ...rest } = state;
  return {
    ...rest,
    links: links.map((l) => {
      const { aoeType, originTokID, controlTokID, pathIDs = [], cardParameters, ...more } = l;
      //the chat card style is hashed on its own, so a change of look shows apart from a change of behaviour
      return `${aoeType} ${originTokID} ${controlTokID} [${pathIDs.join(' ')}] #${hash(JSON.stringify(more))} card#${hash(JSON.stringify(cardParameters))}`;
    }),
  };
}

const AOE = '!smartaoe {{';
const END = '}}';
const SAVES = '--DC|14 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire';

/** Standard table: a caster, three goblins and an ogre in a row. */
function party(api, { caster = {}, extra = {} } = {}) {
  const t = {};
  t.caster = api.character('Wizard', {
    left: 315,
    top: 315,
    attrs: { hp: [20, 20], spell_save_dc: 15 },
    ...caster,
  }).token;
  t.gob1 = api.character('Goblin A', {
    left: 525,
    top: 315,
    bar1: [7, 7],
    attrs: { npc: 1, npc_dex_save: 2, dexterity_save_bonus: 2, npc_resistances: '', npc_immunities: '' },
  }).token;
  t.gob2 = api.character('Goblin B', {
    left: 595,
    top: 385,
    bar1: [7, 7],
    attrs: { npc: 1, npc_dex_save: 2, dexterity_save_bonus: 2, npc_resistances: 'fire', npc_immunities: '' },
  }).token;
  t.gob3 = api.character('Goblin C', {
    left: 455,
    top: 175,
    bar1: [7, 7],
    attrs: { npc: 1, npc_dex_save: 2, dexterity_save_bonus: 2, npc_vulnerabilities: 'fire', npc_immunities: 'cold' },
  }).token;
  t.ogre = api.character('Ogre', {
    left: 735,
    top: 525,
    size: 140,
    bar1: [59, 59],
    attrs: { npc: 1, npc_dex_save: -1, dexterity_save_bonus: -1, npc_immunities: 'fire' },
  }).token;
  Object.assign(t, extra);
  return t;
}

/** The newest control token (AoEControlToken or a named one). */
function controlToken(api, name = 'AoEControlToken') {
  return api
    .ofType('graphic')
    .filter((g) => g.attrs.name === name)
    .at(-1);
}

/** Adds a Jumpgate wall (pathv2 polyline on the walls layer) between two points. */
function wall(api, x1, y1, x2, y2) {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  return api.add('pathv2', {
    _pageid: 'page1',
    layer: 'walls',
    shape: 'pol',
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    points: JSON.stringify([
      [x1 - left, y1 - top],
      [x2 - left, y2 - top],
    ]),
    stroke: '#0000ff',
    rotation: 0,
    barrierType: 'wall',
  });
}

/**
 * Builds a scenario from a list of steps. Each step is a command string, a
 * function (api, tokens) => Promise, or ['move', tokenKey|'control', x, y].
 */
const flow =
  (steps, options = {}) =>
  async (api) => {
    const t = party(api, options);
    await api.ready();
    const record = [];
    for (const step of steps) {
      const chatAt = api.chat.length;
      const logAt = api.logs.length;
      const fxAt = api.fx.length;
      const orderAt = api.order.length;
      let label;
      if (typeof step === 'string') {
        const [cmd, ...sel] = step.split(' @');
        label = cmd.replaceAll('$control', controlToken(api)?.id).replaceAll('$gob1', t.gob1.id);
        await api.command(
          label,
          sel.map((k) => t[k]),
          options.playerid || 'gm1',
        );
      } else if (Array.isArray(step)) {
        const [, key, x, y] = step;
        const tok = key === 'control' ? controlToken(api, options.controlName) : t[key];
        label = `move ${key} ${x},${y}`;
        await api.move(tok, x, y);
      } else {
        label = step.label || 'custom';
        await step(api, t);
      }
      record.push({
        step: label,
        chat: api.chat.slice(chatAt).map((c) => `${c.who}: ${c.text}`),
        logs: api.logs.slice(logAt),
        fx: api.fx.slice(fxAt),
        order: api.order.slice(orderAt),
      });
    }
    return {
      steps: record,
      objects: objectSummary(api),
      state: stateSummary(api.aoeState()),
      sheets: Object.fromEntries(api.sheets),
    };
  };

const shapes = [
  'circle',
  'circle, float',
  'PFcircle',
  'PFcircle, float',
  'square',
  'square, float',
  'cone',
  'cone, 60',
  'cone, 30',
  'PFcone',
  '5econe',
  'line',
  'wall',
];

export const SCENARIOS = {};

for (const shape of shapes) {
  for (const radius of ['15ft', '30ft', '3u']) {
    SCENARIOS[`shape ${shape} r${radius}`] = flow([
      `${AOE} --aoeType|${shape} --radius|${radius} --title|Shape ${END} @caster`,
      ['move', 'control', 525, 455],
      ['move', 'control', 498, 401],
      ['move', 'caster', 280, 280],
      `!smarttrigger $control`,
    ]);
  }
}

Object.assign(SCENARIOS, {
  'fireball saves auto apply': flow([
    `${AOE} --aoeType|circle, float --radius|20ft --title|Fireball ${SAVES} --autoApply|1 ${END} @caster`,
    ['move', 'control', 595, 385],
    `!smarttrigger $control`,
  ]),
  'fireball buttons then apply': flow([
    `${AOE} --aoeType|circle, float --radius|20ft --title|Fireball ${SAVES} --zeroHPmarker|dead --conditionFail|red --conditionPass|blue ${END} @caster`,
    ['move', 'control', 595, 385],
    `!smarttrigger $control`,
    async (api) => {
      const buttons = [...api.allChat().matchAll(/href='(!smartapply[^']*)'/g)].map((m) => m[1]);
      for (const b of buttons) await api.command(b);
    },
  ]),
  'two damage types resist vulnerable immune': flow([
    `${AOE} --aoeType|circle, float --radius|30ft --DC|12 --saveFormula|5eDEX --damageFormula1|[[4d6]] --damageType1|fire --damageFormula2|[[3d6]] --damageType2|cold --damageSaveRule|*0 --resistanceRule|*0.5 --vulnerableRule|*2 --autoApply|1 --removeAtZero|1 --zeroHPmarker|dead ${END} @caster`,
    ['move', 'control', 595, 385],
    `!smarttrigger $control`,
  ]),
  'two AoEs on one caster count their own overlap': flow([
    `${AOE} --aoeType|cone, 60 --radius|20ft --title|First --minTokArea|0.6 --noSave|1 --damageFormula1|[[1d4]] ${END} @caster`,
    ['move', 'control', 525, 455],
    `${AOE} --aoeType|cone, 60 --radius|20ft --title|Second --minTokArea|0.6 --noSave|1 --damageFormula1|[[1d4]] ${END} @caster`,
    ['move', 'control', 525, 455],
    `!smarttrigger @caster`,
  ]),
  'healing no save': flow([
    `${AOE} --aoeType|circle, float --radius|20ft --title|Mass Cure --damageFormula1|-[[3d8+3]] --autoApply|1 --affectsCaster|1 --hideNames|1 ${END} @caster`,
    ['move', 'control', 455, 315],
    `!smarttrigger $control`,
  ]),
  'whisper all and results': flow([
    `${AOE} --aoeType|cone --radius|30ft --title|Cone of Cold --DC|13 --saveFormula|5eCON --damageFormula1|[[8d8]] --damageType1|cold --whisperAll|1 ${END} @caster`,
    ['move', 'control', 595, 315],
    `!smarttrigger $control`,
    `${AOE} --aoeType|line --radius|60ft --title|Lightning --DC|13 --saveFormula|[[1d20+@{selected|dexterity_save_bonus}]] --damageFormula1|[[8d6]] --whisperResults|1 --instant|1 ${END} @caster`,
    ['move', 'control', 735, 315],
    `!smarttrigger $control`,
  ]),
  'custom card style and desc': flow([
    `${AOE} --aoeType|square --radius|10ft --title|Web --leftSub|Conjuration --rightSub|Level 2 --desc|Sticky %br% webs --titleCardBackground|#333333 --titleFontColor|#ffffff --titleFontFace|Arial --titleFontSize|16px --titleFontLineHeight|18px --subtitleFontFace|Arial --subtitleFontColor|#111111 --subtitleFontSize|12px --bodyFontFace|Arial --bodyFontSize|12px --tableBGColor|#ffffff --tableBorder|1px solid red --tableBorderRadius|2px --tableShadow|none --titleCardBottomBorder|1px solid blue --evenRowBackground|#eeeeee --oddRowBackground|#dddddd --evenRowFontColor|#000000 --oddRowFontColor|#222222 --chatAvatarsEnabled|false --DC|12 --saveFormula|5eDEX --conditionFail|blue ${END} @caster`,
    ['move', 'control', 525, 315],
    `!smarttrigger $control`,
  ]),
  'origin offset forceIntersection min areas': flow([
    `${AOE} --aoeType|circle --radius|15ft --origin|nearest --offset|1,-2 --forceIntersection|true --minGridArea|0.5 --minTokArea|0.3 ${END} @caster`,
    ['move', 'control', 560, 420],
    `!smartquery @gob1`,
    `${AOE} --aoeType|cone, 90 --radius|20ft --origin|nearest, face --offset|0,-1 --forceIntersection|false ${END} @ogre`,
    ['move', 'control', 700, 300],
    `!smarttrigger $control`,
  ]),
  'origin offset on large token': flow([
    `${AOE} --aoeType|circle --radius|15ft --offset|0,-2 ${END} @ogre`,
    ['move', 'control', 735, 245],
    `${AOE} --aoeType|circle --radius|15ft --offset|-2,0 ${END} @ogre`,
    ['move', 'control', 595, 525],
    `${AOE} --aoeType|circle --radius|15ft --offset|2,2 ${END} @ogre`,
    ['move', 'control', 875, 665],
  ]),
  'colours layers drawing tooltip fx sounds': flow(
    [
      async (api) => {
        api.add('jukeboxtrack', { title: 'Boom', playing: false, softstop: false });
        api.add('jukeboxtrack', { title: 'Whoosh', playing: false, softstop: false });
      },
      `${AOE} --aoeType|circle, float --radius|10ft --aoeColor|player --aoeOutlineColor|#00ff00 --gridColor|#00000000 --outlineOnly|true --aoeLayer|map --isDrawing|1 --tooltip|Hot! --fx|burst-fire --spawnSound|Whoosh --moveSound|Whoosh --triggerSound|Boom --deleteSound|Boom --controlTokSize|2 ${END} @caster`,
      ['move', 'control', 525, 385],
      `!smarttrigger $control`,
      `${AOE} --aoeType|line --radius|30ft --fx|beam-acid --aoeLayer|gm --aoeColor|#0000ff80 ${END} @caster`,
      ['move', 'control', 525, 175],
      `!smarttrigger $control`,
    ],
    { playerid: 'p1' },
  ),
  'control token self and sides': flow([
    `${AOE} --aoeType|circle, float --radius|10ft --controlTokName|self ${END} @gob3`,
    `!smarttrigger $gob1`,
    `${AOE} --aoeType|circle, float --radius|10ft --controlTokName|Nobody ${END} @caster`,
    `${AOE} --aoeType|circle, float --radius|10ft --controlTokSide|3 ${END} @caster`,
  ]),
  'control token self needs a floating circle or square': flow([
    `${AOE} --aoeType|cone, float --radius|10ft --controlTokName|self ${END} @gob3`,
    `${AOE} --aoeType|line, float --radius|10ft --controlTokName|self ${END} @gob3`,
    `${AOE} --aoeType|square, float --radius|10ft --controlTokName|self ${END} @gob3`,
  ]),
  'walls block and spread': flow([
    async (api) => {
      wall(api, 455, 105, 455, 525);
    },
    `${AOE} --aoeType|circle, float --radius|25ft --blockedBy|walls ${END} @caster`,
    ['move', 'control', 385, 315],
    `${AOE} --aoeType|circle, float --radius|25ft --blockedBy|walls, spread ${END} @caster`,
    ['move', 'control', 385, 315],
    `${AOE} --aoeType|cone --radius|30ft --blockedBy|walls ${END} @caster`,
    ['move', 'control', 595, 315],
  ]),
  'turnorder resource caster condition': flow([
    async (api, t) => {
      api.sheets.set(t.caster.get('represents'), { lvl3_slots_expended: 0, lvl3_slots_total: 2 });
      api.add('attribute', { _characterid: t.caster.get('represents'), name: 'ki', current: 5, max: 5 });
    },
    `${AOE} --aoeType|circle, float --radius|10ft --turnorder|Fireball,10,+1,linked --resource|ki,2,Ki points --casterCondition|blue --DC|30 --saveFormula|5eDEX ${END} @caster`,
    ['move', 'control', 525, 315],
    `!smarttrigger $control`,
    `${AOE} --aoeType|circle, float --radius|10ft --turnorder|Cloud,0,-1 --resource|lvl3_slots_expended,1,Level 3,lvl3_slots_total --casterCondition|red, onFail --DC|1 --saveFormula|5eDEX ${END} @caster`,
    ['move', 'control', 525, 315],
    `!smarttrigger $control`,
    `${AOE} --aoeType|circle, float --radius|10ft --resource|ki,9,Ki points ${END} @caster`,
  ]),
  'ignore and bars': flow([
    async (api, t) => {
      api.add('attribute', { _characterid: t.gob2.get('represents'), name: 'type', current: 'undead' });
    },
    `${AOE} --aoeType|circle, float --radius|30ft --ignore|type,undead --bar|1,3 --damageFormula1|[[2d6]] --autoApply|1 --noSave|1 ${END} @caster`,
    ['move', 'control', 595, 385],
    `!smarttrigger $control`,
    `${AOE} --aoeType|circle, float --radius|30ft --ignore|bad ${END} @caster`,
  ]),
  'rotate a cone origin both ways': flow([
    `${AOE} --aoeType|cone, 60 --radius|20ft --origin|nearest ${END} @caster`,
    ['move', 'control', 525, 455],
    `!smartrotateorigin cw @caster`,
    `!smartrotateorigin cw @caster`,
    `!smartrotateorigin ccw @caster`,
    `!smartrotateorigin ccw @caster`,
    `!smartrotateorigin ccw @caster`,
  ]),
  'other commands': flow([
    `${AOE} --aoeType|circle, float --radius|20ft ${END} @caster`,
    ['move', 'control', 595, 385],
    `!smartquery @gob1`,
    `!smartquery`,
    `!smartrotateorigin @caster`,
    `!smartrotateorigin`,
    `!smartpinggm @gob1`,
    `!smartpingall`,
    `!smarttrigger $control $gob1`,
    `!smarttrigger -nope`,
    `!smarttrigger`,
    `!smartremove -nope`,
    async (api) => {
      await api.command(`!smartremove ${api.aoeState().links[0]?.controlTokID}`);
    },
    `!smartclearcache`,
    `!smarthelp`,
  ]),
  'delete control and origin tokens': flow([
    `${AOE} --aoeType|circle, float --radius|20ft ${END} @caster`,
    ['move', 'control', 595, 385],
    async (api) => {
      api
        .ofType('graphic')
        .find((g) => g.attrs.name === 'AoEControlToken')
        ?.remove();
    },
    `${AOE} --aoeType|cone --radius|20ft ${END} @caster`,
    ['move', 'control', 595, 315],
    async (api, t) => {
      t.caster.remove();
    },
  ]),
  'bad arguments': flow([
    `${AOE} --aoeType|blob --radius|20ft ${END} @caster`,
    `${AOE} --aoeType|circle --radius|20ft --offset|99,99 ${END} @caster`,
    `${AOE} --aoeType|circle --radius|20ft ${END}`,
    `${AOE} --aoeType|circle --radius|20ft --selectedID|-nope ${END}`,
    `${AOE} --aoeType|cone, abc --radius|20ft ${END} @caster`,
    `${AOE} --aoeType|wall --radius|20ft --width|10ft ${END} @caster`,
    ['move', 'control', 595, 455],
    `!smarttrigger $control`,
    `${AOE} --aoeType|line --radius|variable ${END} @caster`,
    ['move', 'control', 805, 105],
  ]),
});

/**
 * Runs one scenario in a fresh sandbox.
 *
 * @param {string} name Scenario name.
 * @returns {Promise<object>} Its record.
 */
export async function runScenario(name) {
  const api = createSandbox({ seed: 7 });
  return JSON.parse(JSON.stringify(await SCENARIOS[name](api)));
}
