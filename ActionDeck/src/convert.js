// Row conversions, for people who want the sheet's own roll buttons to post
// a changed card. A recipe from the pack writes text into a row's fields;
// what was there before is kept so the row can be put back.

import { packFor } from './packs.js';
import { rowAttrName, rowField, setAttr } from './sheet.js';
import { getState } from './state.js';

/**
 * Lists the recipes that can be used on an entry's row.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {{id: string, label: string}[]} Recipes.
 */
export function recipesFor(charId, entry) {
  return Object.entries(packFor(charId).recipes || {})
    .filter(([, recipe]) => (recipe.sections || []).includes(entry.section))
    .map(([id, recipe]) => ({ id, label: recipe.label || id }));
}

/**
 * Says whether a row has been converted and can be put back.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {boolean} True when it has.
 */
export function isConverted(charId, entry) {
  return !!getState().converted[`${charId}|${entry.section}|${entry.rowId}`];
}

/**
 * Converts an entry's row with a recipe. A row already converted is left as
 * it is, so a recipe is never applied on top of itself.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @param {string} recipeId Recipe ID.
 * @returns {string[]|null} The fields written, or null when nothing was done.
 */
export function convertRow(charId, entry, recipeId) {
  const recipe = packFor(charId).recipes?.[recipeId];
  if (!recipe || !(recipe.sections || []).includes(entry.section) || isConverted(charId, entry)) {
    return null;
  }
  const character = getObj('character', charId);
  const before = {};
  for (const [field, text] of Object.entries(recipe.fields || {})) {
    const old = rowField(charId, entry.section, entry.rowId, field);
    before[field] = old ?? null;
    const value = text
      .replace(/<<old:([\w-]+)>>/g, (_, name) =>
        name === field ? (old ?? '') : (rowField(charId, entry.section, entry.rowId, name) ?? '')
      )
      .replaceAll('<<row>>', entry.rowId)
      .replaceAll('<<section>>', entry.section)
      .replaceAll('<<character>>', character?.get('name') || '');
    setAttr(charId, rowAttrName(entry.section, entry.rowId, field), value.trim());
  }
  getState().converted[`${charId}|${entry.section}|${entry.rowId}`] = { recipe: recipeId, before };
  return Object.keys(before);
}

/**
 * Puts a converted row's fields back as they were.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {boolean} True when the row was put back.
 */
export function revertRow(charId, entry) {
  const key = `${charId}|${entry.section}|${entry.rowId}`;
  const saved = getState().converted[key];
  if (!saved) {
    return false;
  }
  for (const [field, value] of Object.entries(saved.before)) {
    setAttr(charId, rowAttrName(entry.section, entry.rowId, field), value ?? '');
  }
  delete getState().converted[key];
  return true;
}
