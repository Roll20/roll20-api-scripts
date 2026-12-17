// Builders shared by the tests: traps, creatures, lines and shapes.

import { createSandbox } from './roll20-stub.mjs';

/**
 * Starts a sandbox and fires ready.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
export function start(options = {}) {
  const api = createSandbox(options);
  api.ready();
  api.clearChat();
  return api;
}

/**
 * Adds a trap token on the GM layer with the cobweb marker.
 *
 * @param {object} api Sandbox.
 * @param {object} [o] Options.
 * @param {string} [o.name='Pit'] Name.
 * @param {number} [o.left=350] Centre x.
 * @param {number} [o.top=350] Centre y.
 * @param {object|string} [o.config] Settings (an object, or raw GM notes).
 * @param {string[]} [o.markers] Extra markers.
 * @param {object} [o.attrs] Other token attributes.
 * @returns {object} Trap token.
 */
export function addTrap(
  api,
  { name = 'Pit', left = 350, top = 350, config = {}, markers = [], attrs = {} } = {}
) {
  return api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'gmlayer',
    name,
    left,
    top,
    width: 70,
    height: 70,
    rotation: 0,
    aura1_square: true,
    statusmarkers: ['cobweb', ...markers].join(','),
    gmnotes: typeof config === 'string' ? config : JSON.stringify(config),
    imgsrc: 'https://files.d20.io/images/1/trap/thumb.png',
    ...attrs,
  });
}

/**
 * Adds a creature token on the token layer.
 *
 * @param {object} api Sandbox.
 * @param {object} [o] Options.
 * @returns {object} Token.
 */
export function addCreature(
  api,
  { name = 'Hero', left = 70, top = 350, markers = [], attrs = {} } = {}
) {
  return api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'objects',
    name,
    left,
    top,
    width: 70,
    height: 70,
    rotation: 0,
    statusmarkers: markers.join(','),
    imgsrc: 'https://files.d20.io/images/2/hero/thumb.png',
    ...attrs,
  });
}

/**
 * Adds a Legacy path through the given points.
 *
 * @param {object} api Sandbox.
 * @param {number[][]} points Points [[x, y], ...] in page pixels.
 * @param {object} [attrs] Other attributes (fill, layer, _pageid).
 * @returns {object} Path.
 */
export function addPath(api, points, attrs = {}) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;
  const path = points.map((p, i) => [i ? 'L' : 'M', p[0] - minX, p[1] - minY]);
  return api.add('path', {
    _pageid: 'page1',
    layer: 'gmlayer',
    _path: JSON.stringify(path),
    left: minX + width / 2,
    top: minY + height / 2,
    width,
    height,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    fill: 'transparent',
    stroke: '#000000',
    ...attrs,
  });
}

/**
 * Adds a closed, filled rectangle.
 *
 * @param {object} api Sandbox.
 * @param {number} x1 Left.
 * @param {number} y1 Top.
 * @param {number} x2 Right.
 * @param {number} y2 Bottom.
 * @param {object} [attrs] Other attributes.
 * @returns {object} Path.
 */
export function addRect(api, x1, y1, x2, y2, attrs = {}) {
  return addPath(
    api,
    [
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [x1, y2],
      [x1, y1],
    ],
    { fill: '#ff0000', ...attrs }
  );
}

/**
 * Registers a test theme that records each effect and reports the given
 * outcome for each target.
 *
 * @param {object} api Sandbox.
 * @param {Function|string|null} [outcome] Outcome name, a function (effect) → result, or null to report nothing.
 * @returns {{effects: object[]}} What the theme saw.
 */
export function useTestTheme(api, outcome = 'affected') {
  const seen = { effects: [] };
  api.sandbox.ItsATrap.registerTheme({
    name: 'test',
    activateEffect(effect) {
      seen.effects.push(effect);
      effect.announce(
        `<div>${effect.message || 'boom'} → ${effect.victim ? effect.victim.get('name') : 'nobody'}</div>`
      );
      if (outcome && effect.victim) {
        const result = typeof outcome === 'function' ? outcome(effect) : { outcome };
        effect.reportOutcome(result);
      }
    },
    passiveSearch() {},
    getThemeProperties() {
      return [];
    },
    modifyTrapProperty() {},
  });
  return seen;
}

/**
 * Collects events from ItsATrap.on.
 *
 * @param {object} api Sandbox.
 * @returns {{activated: object[], outcome: object[]}} Events.
 */
export function listen(api) {
  const events = { activated: [], outcome: [] };
  api.sandbox.ItsATrap.on('activated', (e) => events.activated.push(e));
  api.sandbox.ItsATrap.on('outcome', (e) => events.outcome.push(e));
  return events;
}

/**
 * Returns the chat commands sent to other Mods (lines starting with !).
 *
 * @param {object} api Sandbox.
 * @returns {string[]} Commands.
 */
export function sentCommands(api) {
  return api.chat.map((c) => c.text).filter((t) => t.startsWith('!'));
}

/**
 * Starts a game with a built-in theme chosen and one character.
 *
 * @param {string} theme Trap theme setting.
 * @param {object} [o] Options.
 * @param {object} [o.attrs] Character attributes.
 * @param {object} [o.state] Initial state.
 * @param {object} [o.globals] Extra globals.
 * @returns {object} Sandbox and token.
 */
export function startWith(theme, { attrs = {}, state = {}, globals = {} } = {}) {
  const api = createSandbox({
    sheetUtils: true,
    globalconfig: { itsatrap: { theme } },
    state,
    globals,
  });
  const character = api.add('character', { name: 'Vex' });
  for (const [name, current] of Object.entries(attrs)) {
    api.add('attribute', { _characterid: character.id, name, current: String(current) });
  }
  api.ready();
  api.clearChat();
  const token = addCreature(api, {
    name: 'Vex',
    left: 350,
    top: 350,
    attrs: { represents: character.id },
  });
  return { api, character, token };
}

/**
 * Sets a trap off on the token and waits for its result.
 *
 * @param {object} api Sandbox.
 * @param {object} token Victim.
 * @param {object} config Trap settings.
 * @param {number[]} rolls Die results to use.
 * @returns {Promise<object>} Events.
 */
export async function fire(api, token, config, rolls = []) {
  const events = listen(api);
  const trap = addTrap(api, { config: { message: 'Click!', ...config } });
  api.queueRolls(...rolls);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await api.settle(60);
  return events;
}
