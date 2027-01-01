// ————— SPELL TEMPLATES —————
// Ready-made AoE shapes for common area spells and attacks from the D&D 5e Player's Handbooks (2014 and 2024) and
// Tasha's Cauldron of Everything. Only names, shapes and sizes are stored, never rules text: the GM adds the save,
// damage and markers for their own game with extra --parameters (see the Help handout).

/**
 * Books a template comes from. `2014` and `2024` are the two Player's Handbooks; `tce` is Tasha's Cauldron of
 * Everything (usable with either).
 */
export const SPELL_BOOKS = ['2014', '2024', 'tce'];

/**
 * Shapes a template can have:
 * - sphere: a sphere or cylinder at range (radius);
 * - cube: a cube or square at range (side);
 * - cone: a cone from the caster (length);
 * - line: a 5-foot-wide line from the caster (length);
 * - wideLine: a wider line, drawn as a wall between two control tokens (length, width);
 * - emanation: an area round the caster that moves with them (distance from the caster's edge).
 */
export const SPELL_SHAPES = ['sphere', 'cube', 'cone', 'line', 'wideLine', 'emanation'];

/**
 * The templates. `size` is in feet: a number, or { 2014, 2024 } when the editions differ. `lasting` marks an area
 * that stays and affects creatures that enter it or start their turn in it (trigger it with Trigger-Target);
 * other templates are removed once triggered. `fx` is a Roll20 effect drawn on each square.
 * `level` is the spell's own level, for the spell slot it uses. Cantrips and features have none, and neither has
 * Dragon's Breath: the creature that breathes is often not the caster, and it breathes many times for one slot.
 */
export const SPELL_TEMPLATES = [
  // Cantrips and traits
  { key: 'swordBurst', name: 'Sword Burst', books: ['tce'], shape: 'emanation', size: 5, fx: 'burst-magic' },
  { key: 'wordOfRadiance', name: 'Word of Radiance', books: ['2024'], shape: 'emanation', size: 5, fx: 'burst-holy' },
  {
    key: 'breathCone',
    name: 'Dragonborn Breath Weapon (cone)',
    books: ['2014', '2024'],
    shape: 'cone',
    size: 15,
    fx: 'burn-fire',
  },
  {
    key: 'breathLine',
    name: 'Dragonborn Breath Weapon (line)',
    books: ['2014', '2024'],
    shape: 'line',
    size: 30,
    fx: 'burn-fire',
  },
  // Level 1
  {
    key: 'burningHands',
    name: 'Burning Hands',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cone',
    size: 15,
    fx: 'burn-fire',
  },
  {
    key: 'colorSpray',
    name: 'Color Spray',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cone',
    size: 15,
    fx: 'burst-magic',
  },
  {
    key: 'thunderwave',
    name: 'Thunderwave',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 15,
    fx: 'burst-smoke',
  },
  {
    key: 'faerieFire',
    name: 'Faerie Fire',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 20,
    fx: 'glow-magic',
  },
  {
    key: 'entangle',
    name: 'Entangle',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 20,
    fx: 'burst-slime',
    lasting: true,
  },
  {
    key: 'grease',
    name: 'Grease',
    level: 1,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 10,
    fx: 'burst-slime',
    lasting: true,
  },
  {
    key: 'fogCloud',
    name: 'Fog Cloud',
    level: 1,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-smoke',
    lasting: true,
  },
  {
    key: 'sleep',
    name: 'Sleep',
    level: 1,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: { 2014: 20, 2024: 5 },
    fx: 'glow-charm',
  },
  {
    key: 'armsOfHadar',
    name: 'Arms of Hadar',
    level: 1,
    books: ['2014', '2024'],
    shape: 'emanation',
    size: 10,
    fx: 'burst-death',
  },
  // Level 2
  {
    key: 'shatter',
    name: 'Shatter',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 10,
    fx: 'explode-magic',
  },
  {
    key: 'darkness',
    name: 'Darkness',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 15,
    fx: 'burst-smoke',
    lasting: true,
  },
  {
    key: 'silence',
    name: 'Silence',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'glow-magic',
    lasting: true,
  },
  {
    key: 'spikeGrowth',
    name: 'Spike Growth',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-blood',
    lasting: true,
  },
  {
    key: 'web',
    name: 'Web',
    level: 2,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 20,
    fx: 'burst-smoke',
    lasting: true,
  },
  {
    key: 'cloudOfDaggers',
    name: 'Cloud of Daggers',
    level: 2,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 5,
    fx: 'burst-blood',
    lasting: true,
  },
  {
    key: 'moonbeam',
    name: 'Moonbeam',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 5,
    fx: 'glow-holy',
    lasting: true,
  },
  {
    key: 'gustOfWind',
    name: 'Gust of Wind',
    level: 2,
    books: ['2014', '2024'],
    shape: 'wideLine',
    size: 60,
    width: 10,
    fx: 'burst-smoke',
    lasting: true,
  },
  {
    key: 'calmEmotions',
    name: 'Calm Emotions',
    level: 2,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'glow-charm',
  },
  { key: 'dragonsBreath', name: "Dragon's Breath", books: ['2024'], shape: 'cone', size: 15, fx: 'burn-fire' },
  {
    key: 'causticBrew',
    name: "Tasha's Caustic Brew",
    level: 1,
    books: ['tce'],
    shape: 'line',
    size: 30,
    fx: 'burn-acid',
  },
  // Level 3
  { key: 'fireball', name: 'Fireball', level: 3, books: ['2014', '2024'], shape: 'sphere', size: 20, fx: 'burst-fire' },
  {
    key: 'lightningBolt',
    name: 'Lightning Bolt',
    level: 3,
    books: ['2014', '2024'],
    shape: 'line',
    size: 100,
    fx: 'burn-holy',
  },
  {
    key: 'hypnoticPattern',
    name: 'Hypnotic Pattern',
    level: 3,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 30,
    fx: 'glow-charm',
  },
  { key: 'fear', name: 'Fear', level: 3, books: ['2014', '2024'], shape: 'cone', size: 30, fx: 'burst-death' },
  { key: 'slow', name: 'Slow', level: 3, books: ['2014', '2024'], shape: 'cube', size: 40, fx: 'glow-magic' },
  {
    key: 'stinkingCloud',
    name: 'Stinking Cloud',
    level: 3,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-slime',
    lasting: true,
  },
  {
    key: 'spiritGuardians',
    name: 'Spirit Guardians',
    level: 3,
    books: ['2014', '2024'],
    shape: 'emanation',
    size: 15,
    fx: 'glow-holy',
    lasting: true,
  },
  {
    key: 'sleetStorm',
    name: 'Sleet Storm',
    level: 3,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 40,
    fx: 'burst-frost',
    lasting: true,
  },
  {
    key: 'hungerOfHadar',
    name: 'Hunger of Hadar',
    level: 3,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-death',
    lasting: true,
  },
  {
    key: 'callLightning',
    name: 'Call Lightning',
    level: 3,
    books: ['2014'],
    shape: 'sphere',
    size: 5,
    fx: 'burst-holy',
    lasting: true,
  },
  {
    key: 'conjureBarrage',
    name: 'Conjure Barrage',
    level: 3,
    books: ['2014'],
    shape: 'cone',
    size: 60,
    fx: 'burst-blood',
  },
  {
    key: 'spiritShroud',
    name: 'Spirit Shroud',
    level: 3,
    books: ['tce'],
    shape: 'emanation',
    size: 10,
    fx: 'glow-death',
    lasting: true,
  },
  {
    key: 'eldritchCannonFlame',
    name: 'Eldritch Cannon: Flamethrower',
    books: ['tce'],
    shape: 'cone',
    size: 15,
    fx: 'burn-fire',
  },
  {
    key: 'eldritchCannonDetonate',
    name: 'Explosive Cannon: Detonate',
    books: ['tce'],
    shape: 'sphere',
    size: 20,
    fx: 'explode-fire',
  },
  // Level 4
  {
    key: 'iceStorm',
    name: 'Ice Storm',
    level: 4,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-frost',
  },
  {
    key: 'blackTentacles',
    name: "Evard's Black Tentacles",
    level: 4,
    books: ['2014', '2024'],
    shape: 'cube',
    size: 20,
    fx: 'burst-death',
    lasting: true,
  },
  {
    key: 'confusion',
    name: 'Confusion',
    level: 4,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 10,
    fx: 'glow-charm',
  },
  {
    key: 'vitriolicSphere',
    name: 'Vitriolic Sphere',
    level: 4,
    books: ['2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-acid',
  },
  {
    key: 'synapticStatic',
    name: 'Synaptic Static',
    level: 5,
    books: ['2024'],
    shape: 'sphere',
    size: 20,
    fx: 'explode-magic',
  },
  // Level 5
  {
    key: 'cloudkill',
    name: 'Cloudkill',
    level: 5,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-slime',
    lasting: true,
  },
  {
    key: 'coneOfCold',
    name: 'Cone of Cold',
    level: 5,
    books: ['2014', '2024'],
    shape: 'cone',
    size: 60,
    fx: 'burn-frost',
  },
  {
    key: 'insectPlague',
    name: 'Insect Plague',
    level: 5,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-blood',
    lasting: true,
  },
  {
    key: 'flameStrike',
    name: 'Flame Strike',
    level: 5,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 10,
    fx: 'explode-fire',
  },
  {
    key: 'massCureWounds',
    name: 'Mass Cure Wounds',
    level: 5,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 30,
    fx: 'glow-holy',
  },
  {
    key: 'destructiveWave',
    name: 'Destructive Wave',
    level: 5,
    books: ['2014', '2024'],
    shape: 'emanation',
    size: 30,
    fx: 'nova-holy',
  },
  {
    key: 'conjureVolley',
    name: 'Conjure Volley',
    level: 5,
    books: ['2014'],
    shape: 'sphere',
    size: 40,
    fx: 'burst-blood',
  },
  {
    key: 'jallarzisStorm',
    name: "Jallarzi's Storm of Radiance",
    level: 5,
    books: ['2024'],
    shape: 'sphere',
    size: 10,
    fx: 'glow-holy',
    lasting: true,
  },
  {
    key: 'yolandesPresence',
    name: "Yolande's Regal Presence",
    level: 5,
    books: ['2024'],
    shape: 'emanation',
    size: 10,
    fx: 'glow-charm',
    lasting: true,
  },
  // Level 6 and higher
  {
    key: 'circleOfDeath',
    name: 'Circle of Death',
    level: 6,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 60,
    fx: 'burst-death',
  },
  { key: 'sunbeam', name: 'Sunbeam', level: 6, books: ['2014', '2024'], shape: 'line', size: 60, fx: 'burn-holy' },
  {
    key: 'prismaticSpray',
    name: 'Prismatic Spray',
    level: 7,
    books: ['2014', '2024'],
    shape: 'cone',
    size: 60,
    fx: 'burst-magic',
  },
  {
    key: 'incendiaryCloud',
    name: 'Incendiary Cloud',
    level: 8,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 20,
    fx: 'burst-fire',
    lasting: true,
  },
  { key: 'sunburst', name: 'Sunburst', level: 8, books: ['2014', '2024'], shape: 'sphere', size: 60, fx: 'nova-holy' },
  {
    key: 'earthquake',
    name: 'Earthquake',
    level: 8,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 100,
    fx: 'burst-smoke',
    lasting: true,
  },
  {
    key: 'meteorSwarm',
    name: 'Meteor Swarm',
    level: 9,
    books: ['2014', '2024'],
    shape: 'sphere',
    size: 40,
    fx: 'explode-fire',
  },
];

/**
 * Finds a template by its key (case-insensitive), or by its name with spaces and punctuation ignored.
 *
 * @param {string} text - Key or name.
 * @returns {object|undefined} The template.
 */
export const findSpellTemplate = function (text) {
  const plain = (s) =>
    String(s ?? '')
      .toLowerCase()
      .replaceAll(/[^a-z0-9]/g, '');
  const wanted = plain(text);
  if (!wanted) return undefined;
  return SPELL_TEMPLATES.find((s) => plain(s.key) === wanted || plain(s.name) === wanted);
};

/**
 * The templates a rules edition offers: those in its Player's Handbook, plus Tasha's.
 *
 * @param {string} rules - '2014' or '2024'.
 * @returns {object[]} Templates, in list order.
 */
export const spellsForRules = (rules) =>
  SPELL_TEMPLATES.filter((s) => s.books.includes(rules) || s.books.includes('tce'));

/**
 * A template's size in feet under a rules edition.
 *
 * @param {object} spell - Template.
 * @param {string} rules - '2014' or '2024'.
 * @returns {number} Size in feet.
 */
export const spellSize = (spell, rules) =>
  typeof spell.size === 'number' ? spell.size : (spell.size[rules] ?? spell.size['2024']);

/**
 * The grid rule for a shape: 2024 rules count a square that is at least half covered; the 2014 DMG gives that rule
 * for circular areas only, so other 2014 shapes keep SmartAoE's default.
 *
 * @param {string} shape - Template shape.
 * @param {string} rules - '2014' or '2024'.
 * @returns {string[]} `--minGridArea` lines (none for the default).
 */
const gridRuleLines = function (shape, rules) {
  const round = shape === 'sphere' || shape === 'emanation';
  return rules === '2024' || round ? ['--minGridArea|0.5'] : [];
};

/** The `!smartaoe` lines that draw each shape, before the grid rule and effect. */
const SHAPE_LINES = {
  sphere: (size) => ['--aoeType|circle, float', `--radius|${size}ft`],
  cube: (size) => ['--aoeType|square, float', `--radius|${size / 2}ft`],
  cone: (size) => ['--aoeType|5econe', `--radius|${size}ft`, '--origin|nearest, face'],
  line: (size) => ['--aoeType|line', `--radius|${size}ft`],
  wideLine: (size, spell) => ['--aoeType|wall', `--width|${spell.width}ft`],
  emanation: (size) => [
    '--aoeType|circle, float',
    '--controlTokName|self',
    `--radius|${size}ft`,
    '--forceIntersection|0',
  ],
};

/**
 * Builds the `!smartaoe` parameter lines for a template: shape, size, grid rule, effect, card title, and
 * `--instant` for an area that does not last.
 *
 * @param {object} spell - Template.
 * @param {string} rules - '2014' or '2024'.
 * @returns {string[]} Parameter lines such as '--radius|20ft'.
 */
export const spellParameterLines = function (spell, rules) {
  const size = spellSize(spell, rules);
  return [
    ...SHAPE_LINES[spell.shape](size, spell),
    ...gridRuleLines(spell.shape, rules),
    `--fx|${spell.fx}`,
    `--title|${spell.name}`,
    ...(spell.lasting ? [] : ['--instant|true']),
  ];
};

/**
 * Builds the full `!smartaoe {{ … }}` command for a template, with the GM's extra parameters after it (later
 * parameters win, so an extra --radius or --fx replaces the template's).
 *
 * @param {object} spell - Template.
 * @param {string} rules - '2014' or '2024'.
 * @param {string} [extra=''] - More parameters, such as '--dc|15 --saveFormula|5eDEX'.
 * @returns {string} The command.
 */
export const spellCommand = function (spell, rules, extra = '') {
  const lines = spellParameterLines(spell, rules).map((l) => `  ${l}`);
  const more = String(extra).trim();
  return ['!smartaoe {{', ...lines, ...(more ? [`  ${more}`] : []), '}}'].join('\n');
};
