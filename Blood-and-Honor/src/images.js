// Blood images: the nine default slots (a red set and a dark-grey set to
// tint), the GM's replacements, and the GM's further images.

import {
  DEFAULT_COLOUR,
  DEFAULT_IMAGES,
  IMAGE_BASE,
  KIND,
  MAX_EXTRA_IMAGES,
  POOL_SLOTS,
  SPATTER_SLOTS,
} from './constants.js';
import { getState } from './state.js';
import { colourHex, greyTint, normaliseAddress } from './utils.js';

/**
 * Returns the address of one of our default images.
 *
 * @param {string} slot Slot name, such as 'spatter3'.
 * @param {'red'|'grey'} [set='red'] Image set.
 * @returns {string} Address.
 */
export function defaultAddress(slot, set = 'red') {
  return `${IMAGE_BASE}${DEFAULT_IMAGES[set][slot]}/thumb.png`;
}

/**
 * Returns the slots for a kind of blood. Trails use the spatters.
 *
 * @param {string} kind 'spatter', 'trail' or 'pool'.
 * @returns {string[]} Slot names.
 */
export function slotsFor(kind) {
  return kind === KIND.POOL ? POOL_SLOTS : SPATTER_SLOTS;
}

/**
 * Lists the images that can be used for a kind of blood.
 *
 * @param {string} kind 'spatter', 'trail' or 'pool'.
 * @returns {{slot?: string, address?: string}[]} A default slot, or a GM's own address.
 */
export function candidates(kind) {
  const images = getState().images;
  const out = [];
  for (const slot of slotsFor(kind)) {
    if (images[slot] === 'off') {
      continue;
    }
    out.push(images[slot] ? { address: images[slot] } : { slot });
  }
  for (const address of images.extra[kind === KIND.POOL ? 'pool' : 'spatter']) {
    out.push({ address });
  }
  return out;
}

/**
 * Picks an image and tint for blood of a colour. Red uses the red set with no
 * tint; every other colour uses the dark-grey set with a tint worked out for
 * it. A GM's own image is used for every colour, tinted as Roll20 does.
 *
 * @param {string} kind 'spatter', 'trail' or 'pool'.
 * @param {string} colour Colour name or #rrggbb.
 * @param {(max: number) => number} roll Returns a whole number from 1 to max.
 * @returns {{imgsrc: string, tint: string}|null} Image and tint, or null when every image is off.
 */
export function pickImage(kind, colour, roll) {
  const list = candidates(kind);
  if (!list.length) {
    return null;
  }
  const choice = list[roll(list.length) - 1];
  const red = colour === DEFAULT_COLOUR;
  if (choice.slot) {
    return red
      ? { imgsrc: defaultAddress(choice.slot, 'red'), tint: 'transparent' }
      : { imgsrc: defaultAddress(choice.slot, 'grey'), tint: greyTint(colourHex(colour)) };
  }
  return { imgsrc: choice.address, tint: red ? 'transparent' : colourHex(colour) };
}

/**
 * Adds a further image.
 *
 * @param {'spatter'|'pool'} kind Kind.
 * @param {*} raw Image address.
 * @returns {'added'|'duplicate'|'full'|'bad'} What happened.
 */
export function addExtraImage(kind, raw) {
  const address = normaliseAddress(raw);
  if (!address) {
    return 'bad';
  }
  const list = getState().images.extra[kind];
  // The number after ? changes each time Roll20 saves; the path is the image.
  const path = address.split('?')[0];
  if (list.some((a) => a.split('?')[0] === path)) {
    return 'duplicate';
  }
  if (list.length >= MAX_EXTRA_IMAGES) {
    return 'full';
  }
  list.push(address);
  return 'added';
}

/**
 * Removes a further image by its number in the list (from 1).
 *
 * @param {'spatter'|'pool'} kind Kind.
 * @param {number} n Number in the list.
 * @returns {boolean} True when one was removed.
 */
export function removeExtraImage(kind, n) {
  const list = getState().images.extra[kind];
  if (!Number.isInteger(n) || n < 1 || n > list.length) {
    return false;
  }
  list.splice(n - 1, 1);
  return true;
}

/**
 * Goes back to the nine default images and no further ones.
 *
 * @returns {void}
 */
export function resetImages() {
  getState().images = { extra: { spatter: [], pool: [] } };
}
