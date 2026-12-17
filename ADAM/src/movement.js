import { PAGE_UNIT_PX } from './constants.js';
import { getSettings, getTokenState, recordTokenMove } from './state.js';
import {
  getMovementDelta,
  getRotationForDirection,
  getAnimationSetForDirection,
} from './direction.js';
import { applyAnimationSide } from './animation.js';

/**
 * Clamps a value between a low and a high bound.
 *
 * @param {number} value Value.
 * @param {number} low Lowest value.
 * @param {number} high Highest value.
 * @returns {number} Clamped value.
 */
function clamp(value, low, high) {
  return Math.min(Math.max(value, low), Math.max(low, high));
}

/**
 * Keeps a token's new centre inside its page, so a move never pushes it off
 * the map. Pages are measured in 70 px units.
 *
 * @param {object} token Roll20 graphic token object.
 * @param {{left:number, top:number}} position Proposed centre.
 * @returns {{left:number, top:number}} Position inside the page.
 */
export function keepOnPage(token, position) {
  const page = getObj('page', token.get('_pageid'));
  const pageWidth = Number(page?.get('width')) * PAGE_UNIT_PX;
  const pageHeight = Number(page?.get('height')) * PAGE_UNIT_PX;
  if (!Number.isFinite(pageWidth) || pageWidth <= 0) return position;
  if (!Number.isFinite(pageHeight) || pageHeight <= 0) return position;
  const halfWidth = (Number(token.get('width')) || 0) / 2;
  const halfHeight = (Number(token.get('height')) || 0) / 2;
  return {
    left: clamp(position.left, halfWidth, pageWidth - halfWidth),
    top: clamp(position.top, halfHeight, pageHeight - halfHeight),
  };
}

/**
 * Moves a token one step in the given direction.
 * Also updates token rotation (when autoFace is enabled) and animation side.
 *
 * @param {object} token Roll20 graphic token object.
 * @param {string} direction Canonical direction ('n', 'ne', etc.).
 * @returns {{moved:boolean, moveHistory:string[]}} Result object.
 */
export function moveToken(token, direction) {
  const settings = getSettings();
  const pixelsPerMove = settings.gridSize * settings.moveDistance;
  const delta = getMovementDelta(direction, pixelsPerMove);
  if (!delta) return { moved: false, moveHistory: [] };

  token.set(
    keepOnPage(token, {
      left: token.get('left') + delta.dx,
      top: token.get('top') + delta.dy,
    })
  );

  if (settings.autoFace) {
    token.set({ rotation: getRotationForDirection(direction) });
  }

  const tokenId = token.get('_id');
  const moveHistory = recordTokenMove(tokenId, direction);

  const tokenState = getTokenState(tokenId);
  const animSet = getAnimationSetForDirection(direction);
  applyAnimationSide(tokenId, token, tokenState.currentState, animSet);

  return { moved: true, moveHistory };
}
