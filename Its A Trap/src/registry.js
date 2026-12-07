// The trap themes. The Theme setting chooses one:
// - auto: the last theme a Mod registered, as in 3.x, so a separately
//   installed theme Mod is used; with none, the built-in theme whose 3.x
//   saved settings the game has (its theme Mod was removed), else the
//   default theme;
// - none: the default theme, which only shows the message;
// - a built-in theme's ID: that theme. Built-in themes are installed the
//   first time they are chosen, so an unused one adds no events or state.

import { getSettings } from './state.js';

const themes = {};
let current = 'default';
const builtins = new Map();

/**
 * Registers a trap theme. Under Auto it becomes the one in use.
 *
 * @param {object} theme Trap theme with a name.
 * @returns {void}
 */
export function registerTheme(theme) {
  if (!theme || !theme.name) {
    throw new TypeError("It's a Trap!: a trap theme needs a name.");
  }
  log(`It's A Trap!: Registered TrapTheme - ${theme.name}.`);
  themes[theme.name] = theme;
  current = theme.name;
}

/**
 * Adds a built-in theme.
 *
 * @param {string} id Setting value.
 * @param {Function} install Installs it: install({ on, ItsATrap, globalconfig }).
 * @param {object} [needs] Global names it needs, mapped to the Mod that provides them.
 * @param {string} [stateKey] The state key its 3.x theme Mod saved settings under.
 * @returns {void}
 */
export function addBuiltinTheme(id, install, needs = {}, stateKey = null) {
  builtins.set(id, { install, needs, stateKey, theme: null });
}

/**
 * Finds the built-in theme whose 3.x theme Mod left settings in this game.
 *
 * @returns {string|null} Built-in theme ID.
 */
export function legacyThemeId() {
  for (const [id, entry] of builtins) {
    if (entry.stateKey && typeof state !== 'undefined' && state[entry.stateKey]) {
      return id;
    }
  }
  return null;
}

/**
 * The built-in theme IDs, in the order they were added.
 *
 * @returns {string[]} IDs.
 */
export function builtinThemeIds() {
  return [...builtins.keys()];
}

/**
 * Lists the Mods a built-in theme needs that are not installed.
 *
 * @param {string} id Built-in theme ID.
 * @returns {string[]} Mod names.
 */
export function missingThemeMods(id) {
  const entry = builtins.get(id);
  if (!entry) {
    return [];
  }
  return Object.entries(entry.needs)
    .filter(([name]) => typeof globalThis[name] === 'undefined')
    .map(([, mod]) => mod);
}

/**
 * Installs a built-in theme once and returns it. Its code runs with an `on`
 * that runs its ready handler straight away (Roll20 is already ready) and an
 * API whose registerTheme hands the theme back instead of making it current.
 *
 * @param {string} id Built-in theme ID.
 * @returns {object|null} Theme, or null when it could not be installed.
 */
export function loadBuiltinTheme(id) {
  const entry = builtins.get(id);
  if (!entry) {
    return null;
  }
  if (entry.theme) {
    return entry.theme;
  }
  const readies = [];
  let made = null;
  const env = {
    on: (event, fn) => (event === 'ready' ? readies.push(fn) : on(event, fn)),
    ItsATrap: {
      ...globalThis.ItsATrap,
      registerTheme: (theme) => {
        made = theme;
      },
    },
    globalconfig: typeof globalconfig !== 'undefined' ? globalconfig : undefined,
  };
  try {
    entry.install(env);
    for (const fn of readies) {
      fn();
    }
  } catch (e) {
    log(`It's A Trap!: the built-in ${id} theme failed to start: ${e?.stack || e}`);
    return null;
  }
  entry.theme = made;
  if (made) {
    log(`It's A Trap!: Using the built-in TrapTheme - ${made.name}.`);
  }
  return made;
}

/**
 * Returns the theme in use (see the top of this file).
 *
 * @returns {object} Trap theme.
 */
export function getTheme() {
  const choice = getSettings().theme;
  if (choice === 'none') {
    return themes.default;
  }
  if (choice && choice !== 'auto') {
    const theme = loadBuiltinTheme(choice);
    if (theme) {
      return theme;
    }
  }
  if (current === 'default' && choice !== 'none') {
    const legacy = legacyThemeId();
    const theme = legacy && loadBuiltinTheme(legacy);
    if (theme) {
      return theme;
    }
  }
  return themes[current] || themes.default;
}

/**
 * Returns a registered theme by name.
 *
 * @param {string} name Theme name.
 * @returns {object|undefined} Trap theme.
 */
export function getThemeByName(name) {
  return themes[name];
}

/**
 * Returns the names of the themes Mods registered.
 *
 * @returns {string[]} Names.
 */
export function themeNames() {
  return Object.keys(themes);
}
