// Works with the Blood and Honor Mod (1.0 or later) when it is installed, so a
// reset or a loaded encounter can start with a clean floor. Blood and Honor is
// not needed: without it every function here does nothing.

/**
 * Finds Blood and Honor. Mods are top-level constants in the sandbox, not
 * properties of globalThis, so it is looked up by name.
 *
 * @returns {object|null} The BloodAndHonor object, or null when not installed.
 */
function bloodMod() {
  try {
    /* global BloodAndHonor */
    if (
      typeof BloodAndHonor !== 'undefined' &&
      BloodAndHonor &&
      typeof BloodAndHonor.clear === 'function' &&
      typeof BloodAndHonor.count === 'function'
    ) {
      return BloodAndHonor;
    }
  } catch (e) {
    // Not installed.
  }
  return null;
}

/**
 * Says whether Blood and Honor is installed.
 *
 * @returns {boolean} True when it can be asked to clear blood.
 */
export function bloodInstalled() {
  return bloodMod() !== null;
}

/**
 * Counts the blood on a page, or on every page.
 *
 * @param {string} [pageId] Page ID; every page when left out.
 * @returns {number} How many blood graphics there are.
 */
export function countBlood(pageId) {
  const mod = bloodMod();
  if (!mod) {
    return 0;
  }
  const pages = pageId ? [pageId] : findObjs({ _type: 'page' }).map((p) => p.id);
  return pages.reduce((sum, id) => sum + (Number(mod.count(id)) || 0), 0);
}

/**
 * Removes the blood on a page, or on every page.
 *
 * @param {string} [pageId] Page ID; every page when left out.
 * @returns {number} How many blood graphics were removed.
 */
export function clearBlood(pageId) {
  const mod = bloodMod();
  if (!mod) {
    return 0;
  }
  return Number(mod.clear(pageId ? { pageId } : { all: true })) || 0;
}
