// The registered trap themes. The last theme registered is used, as in 3.x,
// so installing a system theme replaces the default one.

const themes = {};
let current = 'default';

/**
 * Registers a trap theme and makes it the one in use.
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
 * Returns the theme in use, or the default theme.
 *
 * @returns {object} Trap theme.
 */
export function getTheme() {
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
 * Returns the registered theme names.
 *
 * @returns {string[]} Names.
 */
export function themeNames() {
  return Object.keys(themes);
}
