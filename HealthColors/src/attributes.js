import { handleToken } from './health.js';
import { deepClone } from './utils.js';

/**
 * Creates a cached attribute lookup function that auto-refreshes on attribute
 * change or destruction and re-triggers handleToken for affected tokens.
 * Creates the attribute with the default value if it does not exist yet.
 *
 * @param {string}   attribute          - The Roll20 attribute name to track (e.g. 'USECOLOR').
 * @param {object}   [options={}]        - Configuration options.
 * @param {string}   [options.default]   - Value to use when the attribute is missing or invalid.
 * @param {Function} [options.validation]- Predicate that returns true for valid values.
 * @returns {Function} Lookup function accepting a character object and returning the current value.
 */
export function makeSmartAttrCache(attribute, options = {}) {
  const cache = {};
  const defaultValue = options.default || 'YES';
  const validator = options.validation || (() => true);

  on('change:attribute', (attr) => {
    if (attr.get('name') !== attribute) return;
    if (!validator(attr.get('current'))) attr.set('current', defaultValue);
    cache[attr.get('characterid')] = attr.get('current');
    findObjs({ type: 'graphic' })
      .filter((o) => o.get('represents') === attr.get('characterid'))
      .forEach((obj) => {
        const prev = deepClone(obj);
        handleToken(obj, prev, 'YES');
      });
  });

  on('destroy:attribute', (attr) => {
    if (attr.get('name') === attribute) delete cache[attr.get('characterid')];
  });

  return function (character) {
    let attr =
      findObjs({ type: 'attribute', name: attribute, characterid: character.id }, { caseInsensitive: true })[0] ||
      createObj('attribute', {
        name: attribute,
        characterid: character.id,
        current: defaultValue,
      });

    if (!cache[character.id] || cache[character.id] !== attr.get('current')) {
      if (!validator(attr.get('current'))) attr.set('current', defaultValue);
      cache[character.id] = attr.get('current');
    }
    return cache[character.id];
  };
}
export const lookupUseBlood = makeSmartAttrCache('USEBLOOD', {
  default: 'DEFAULT',
  validation: (o) => String(o || '').trim() !== '',
});
export const lookupUseHeal = makeSmartAttrCache('USEHEAL', {
  default: 'DEFAULT',
  validation: (o) => String(o || '').trim() !== '',
});
export const lookupUseColor = makeSmartAttrCache('USECOLOR', {
  default: 'YES',
  validation: (o) => /^(YES|NO)$/i.test(String(o || '').trim()),
});
