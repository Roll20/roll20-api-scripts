// ————— BASIC TYPES —————

/**
 * Constructor for a simple 2D point. Use with new.
 *
 * @param {number} x - X coordinate.
 * @param {number} y - Y coordinate.
 */
export const pt = function (x, y) {
  this.x = x;
  this.y = y;
};

/**
 * Normalises a Roll20 library image URL to its 'thumb' size so the API can use it in createObj. Adds a random
 * cache-busting query string if the URL has none.
 *
 * @param {string} imgsrc - Image URL.
 * @returns {string|undefined} The cleaned thumb URL, or undefined if the URL is not a Roll20 library image.
 */
export const getCleanImgsrc = function (imgsrc) {
  const parts = splitImgsrc(imgsrc);
  if (parts) {
    return parts.base + 'thumb' + parts.rest + (parts.query || `?${Math.round(Math.random() * 9999999)}`);
  }
  return undefined;
};

const IMAGE_SIZES = ['thumb', 'med', 'original', 'max'];

/**
 * Splits a Roll20 library image URL round its size word (the last thumb, med, original or max after "/images/"), as
 * the regex /(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/ did, without its backtracking.
 *
 * @param {string} imgsrc - Image URL.
 * @returns {{base:string, size:string, rest:string, query:string}|null} The parts, or null if it is not a library
 *   image URL.
 */
export const splitImgsrc = function (imgsrc) {
  const images = imgsrc.indexOf('/images/');
  if (images === -1) {
    return null;
  }
  //every place a size word starts after "/images/", latest first (the regex's greedy first group)
  const starts = [];
  for (const word of IMAGE_SIZES) {
    for (let at = imgsrc.indexOf(word, images + 8); at !== -1; at = imgsrc.indexOf(word, at + 1)) {
      starts.push({ at, word });
    }
  }
  starts.sort((a, b) => b.at - a.at);
  for (const { at, word } of starts) {
    //after the size word: anything but "?", then optionally one "?" and at least one more character
    const tail = imgsrc.slice(at + word.length);
    const q = tail.indexOf('?');
    if (q === -1) {
      return { base: imgsrc.slice(0, at), size: word, rest: tail, query: '' };
    }
    if (q < tail.length - 1 && !tail.includes('?', q + 1)) {
      return { base: imgsrc.slice(0, at), size: word, rest: tail.slice(0, q), query: tail.slice(q) };
    }
  }
  return null;
};
