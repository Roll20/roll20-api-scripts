/* globals on findObjs getObj playerIsGM log sendChat state PathMath Plugger */
var API_Meta = API_Meta || {};
API_Meta.checkLightLevel = { offset: Number.MAX_SAFE_INTEGER, lineCount: -1 };
{ try { throw new Error(''); } catch (e) { API_Meta.checkLightLevel.offset = (parseInt(e.stack.split(/\n/)[1].replace(/^.*:(\d+):.*$/, '$1'), 10) - (13)); } }

const checkLightLevel = (() => { //eslint-disable-line no-unused-vars

  const scriptName = 'checkLightLevel',
    scriptVersion = '0.6.1',
    minimumPathMathVersion = 1.7,  // first PathMath release that can read pathv2 objects
    wallObjectTypes = ['path', 'pathv2'],
    debugLogging = false,
    consolePassthrough = true;  // set to false if you want debug logs sent to the Roll20 API console (yuck)

  const debug = (() => {
    const send = (logLevel, ...msgs) => {
      if (!debugLogging) return;
      if (consolePassthrough) {
        console[logLevel](...msgs);
      }
      else {
        msgs.forEach(msg => log(msg));
      }
    }
    return {
      log: (...msgs) => send('log', ...msgs),
      info: (...msgs) => send('info', ...msgs),
      warn: (...msgs) => send('warn', ...msgs),
      error: (...msgs) => send('error', ...msgs)
    }
  })();

  /**
   * @returns {boolean} PathMath is installed, and recent enough to understand Jumpgate walls
   */
  const hasRequiredPathMath = () => typeof(PathMath) === 'object'
    && parseFloat(API_Meta.PathMath && API_Meta.PathMath.version) >= minimumPathMathVersion;

  /**
   * @param {object[]} selected array of simple selected objects - may include walls, text & drawings
   * @returns {object[] | null} array of actual token objects, null if no tokens were selected
   */
  const getSelectedTokens = (selected) => {
    const tokens = (selected || [])
      .filter(sel => sel._type === 'graphic')
      .map(sel => getObj('graphic', sel._id))
      .filter(token => token);
    return tokens.length ? tokens : null;
  }

  /**
   * @param {object} token token object
   * @returns {object|null} page object
   */
  const getPageOfToken = (token) => token && token.id ? getObj('page', token.get('_pageid')) : null;

  /**
   * @param {object} point1 { x: number, y: number }
   * @param {object} point2 { x: number, y: number }
   * @returns 
   */
  const getSeparation = (point1, point2) => {
    const delta = { x: point1.x - point2.x, y: point1.y - point2.y },
    distance = Math.sqrt(delta.x**2 + delta.y**2);
    return distance;
  }

  /**
   * @param {object} token1 token object
   * @param {object} token2 token object
   * @returns {number} separation in pixels
   */
  const getTokenSeparation = (token1, token2) => {
    if (!token1 || !token2) return;
    const pos1 = { x: parseInt(token1.get('left')), y: parseInt(token1.get('top')) },
      pos2 = { x: parseInt(token2.get('left')), y: parseInt(token2.get('top')) };
    if (![pos1.x, pos1.y, pos2.x, pos2.y].reduce((valid, val) => (valid === true && Number.isSafeInteger(val)) ? true : false, true)) return null;
    return getSeparation(pos1, pos2);
  }

  /**
   * @param {number} feetValue distance in feet
   * @param {object} page map page object
   * @returns {number|null} pixel distance
   */
  const feetToPixels = (feetValue, page) => {
    if (!page) return null;
    const gridPixelMultiplier = page.get('snapping_increment'),
      gridUnitScale = page.get('scale_number');
    const pixelValue = feetValue/gridUnitScale*(gridPixelMultiplier*70);
    debug.info(`Pixel distance: ${pixelValue}`);
    return pixelValue;
  }

  /**
   * @param {object} page map page object
   * @returns {boolean}
   */
  const checkGlobalIllumination = (page) => {
    if (!page || !page.id) return false;
    return page.get('daylight_mode_enabled') ? parseFloat(page.get('daylightModeOpacity')) : false;
  }

  /**
   * Check if a one way wall is allowing light through in the correct direction
   * @param {object} segment path segment
   * @param {number} lightFlowAngle 
   * @param {boolean} oneWayReversed 
   * @returns {boolean}
   */
  const isOneWayAndTransparent = (segment, lightFlowAngle, oneWayReversed) => {
    if (!segment || segment.length < 2) return;
    const delta = { x: segment[1][0] - segment[0][0], y: segment[0][1] - segment[1][1] }
    const segmentAngle = getAngleFromX(delta.x, delta.y);
    debug.info(`Segment angle is ${segmentAngle}`);
    const transparencyAngle = oneWayReversed
      ? segmentAngle - 90
      : segmentAngle + 90;
    // Both angles wrap at 360, so compare them the short way round the circle
    const angleDifference = Math.abs(((transparencyAngle - lightFlowAngle + 540) % 360) - 180);
    debug.warn(`Transparency diff ${angleDifference}`);
    return angleDifference < 90 ? true : false;
  }

  /**
   * @param {number} rads radians
   * @returns {number} degrees
   */
  const toDegrees = (rads) => rads*180/Math.PI;

  /**
   * Get the angle from the x axis to the line drawn to (x,y) from origin
   * @param {number} x 
   * @param {number} y 
   * @returns {number} radians
   */
  const getAngleFromX = (x, y) => toDegrees(Math.atan2(y, x));

  /**
   * Walls are 'path' objects on the classic tabletop and 'pathv2' objects on Jumpgate.
   * Asking for both avoids a release check: the type a game doesn't use just returns nothing.
   * @param {object} page map page object
   * @returns {object[]} light-blocking path & pathv2 objects on the dynamic lighting layer
   */
  const getBlockingPaths = (page) => wallObjectTypes
    .flatMap(type => findObjs({ type, pageid: page.id, layer: 'walls' }))
    .filter(path => path.get('barrierType') !== 'transparent');

  /**
   * Doors and windows are their own object types, not paths. A closed door blocks light.
   * A window blocks light only when it is shuttered: opening a window lets tokens through, and does nothing to the light.
   * @param {object} page map page object
   * @returns {object[]} the door & window objects on the page that block light
   */
  const getClosedDoorsAndShutteredWindows = (page) => [
    ...findObjs({ type: 'door', pageid: page.id }).filter(door => !door.get('isOpen')),
    ...findObjs({ type: 'window', pageid: page.id }).filter(pane => pane.get('isShuttered')),
  ];

  /**
   * A door or window's y axis points up, the opposite way to every other object's. That holds for its own y
   * and for the y offsets of its two handles, so both are negated to give page coordinates.
   * Negating only its own y mirrors a diagonal door about its centre.
   * @param {object} doorOrWindow door or window object
   * @returns {Array[]} the door or window as one segment, in the form PathMath uses
   */
  const toPageSegment = (doorOrWindow) => {
    const x = doorOrWindow.get('x'), y = doorOrWindow.get('y'), { handle0, handle1 } = doorOrWindow.get('path');
    return [handle0, handle1].map(handle => [x + handle.x, -(y + handle.y), 1]);
  }

  /**
   * Check for LOS blocking walls, closed doors and shuttered windows between token and light source
   * @param {object} token1 token object
   * @param {object} token2 token object
   * @param {number} range pixel range
   * @param {object} page map page object
   * @returns {null|object} returns null if no LOS block, or the first wall, door or window which blocks the light source
   */
  const checkLineOfSight = (token1, token2, range, page) => {
    const pos1 = { x: parseInt(token1.get('left')), y: parseInt(token1.get('top')) },
      pos2 = { x: parseInt(token2.get('left')), y: parseInt(token2.get('top')) },
      losSegment = [[pos1.x, pos1.y, 1], [pos2.x, pos2.y, 1]],
      lightFlowAngle = getAngleFromX(pos1.x - pos2.x, pos2.y - pos1.y);
    for (const wall of getBlockingPaths(page)) {
      const isOneWayWall = wall.get('barrierType') === 'oneWay',
        oneWayReversed = isOneWayWall ? wall.get('oneWayReversed') : null;
      // PathMath resolves position, scale & rotation for both path types, and flattens curves & shapes into segments
      for (const wallSegment of PathMath.toSegments(wall)) {
        if (isOneWayWall && isOneWayAndTransparent(wallSegment, lightFlowAngle, oneWayReversed)) {
          debug.info('Skipping segment due to one-way transparency');
          continue;
        }
        if (PathMath.segmentIntersection(wallSegment, losSegment)) {
          debug.info(`Found intersect, skipping light source`, wall);
          return wall;
        }
      }
    }
    for (const doorOrWindow of getClosedDoorsAndShutteredWindows(page)) {
      if (PathMath.segmentIntersection(toPageSegment(doorOrWindow), losSegment)) {
        debug.info(`Found closed door or shuttered window in the way, skipping light source`, doorOrWindow);
        return doorOrWindow;
      }
    }
    return null;
  }

  /**
   * Use cubic fade out to approximate the light level in dim light at different ranges
   * @param {number} tokenSeparation - pixel distance, center to center
   * @param {number} dimLightRadius - pixel radius of dim light from the emitter
   * @param {number} brightLightRadius - pixel radius of bright light from the emitter
   * @returns {number} - light level multiplier, 0 - 1
   */
  const getDimLightFalloff = (tokenSeparation, dimLightRadius, brightLightRadius, gridPixelSize) => {
    const dimLightOnlyRadius = (dimLightRadius - brightLightRadius) + gridPixelSize/2,
      tokenDimLightDistance = tokenSeparation - brightLightRadius;
    const lightLevelWithFalloff = (1-(tokenDimLightDistance/dimLightOnlyRadius)**3) * 0.5;
    return lightLevelWithFalloff;
  }

  /**
   * @param {object} token token object
   * @returns {number} average radius in pixels
   */
  const getTokenAverageRadius = (token) => {
    return (parseInt(token.get('height'))||0 + parseInt(token.get('width'))||0)*0.66;
  }

  /**
   * @param {object} token token object
   * @returns {LitBy}
   */
  const checkLightLevelOfToken = (token) => {
    if (!hasRequiredPathMath()) return { err: `Aborted - This script requires PathMath v${minimumPathMathVersion} or later.` };
    const tokenPage = getPageOfToken(token);
    if (!tokenPage || !tokenPage.id) return { err: `Couldn't find token or token page.` };
    const litBy = { bright: false, dim: [], daylight: false, total: 0, partial: true };
    const gridPixelSize = tokenPage.get('snapping_increment') * 70;
    const tokenAverageRadius = getTokenAverageRadius(token);
    litBy.daylight = checkGlobalIllumination(tokenPage);
    if (litBy.daylight) litBy.total += litBy.daylight;
    const allTokens = findObjs({ type: 'graphic', _pageid: tokenPage.id }),
      allLightTokens = allTokens.filter(token => (token.get('emits_bright_light') || token.get('emits_low_light')) && token.get('layer') !== 'gmlayer');
    for (let i=0; i<allLightTokens.length; i++) {
      if (litBy.bright || litBy.total >= 1) break;
      const tokenSeparation = getTokenSeparation(token, allLightTokens[i]),
        losBlocked = checkLineOfSight(token, allLightTokens[i], tokenSeparation, tokenPage);
      if (losBlocked) {
        continue;
      }
      const brightRangeFeet = allLightTokens[i].get('emits_bright_light')
        ? allLightTokens[i].get('bright_light_distance')
        : 0;
      const dimRangeFeet = allLightTokens[i].get('emits_low_light')
          ? allLightTokens[i].get('low_light_distance')
          : 0;
      const brightRange = feetToPixels(brightRangeFeet, tokenPage),
        dimRange = feetToPixels(dimRangeFeet, tokenPage),
        brightRangePartial = brightRange + tokenAverageRadius,
        dimRangePartial = dimRange + tokenAverageRadius;
      if (brightRange == null && dimRange == null) continue;
      if (brightRange && tokenSeparation <= brightRangePartial) {
        litBy.bright = true;
        litBy.total = 1;
        if (tokenSeparation <= brightRange) litBy.partial = false;
        break;
      }
      else if (dimRange && tokenSeparation <= dimRangePartial) {
        litBy.dim.push(allLightTokens[i]);
        litBy.total += getDimLightFalloff(tokenSeparation, dimRangePartial, brightRangePartial, gridPixelSize);
        if (tokenSeparation <= dimRange) litBy.partial = false;
      }
    }
    litBy.total = Math.min(litBy.total, 1);
    return { litBy };
  }
    
  /**
   * @returns {{ dmOnly: boolean }} persisted settings, created with defaults on first use
   */
  const settings = () => {
    state[scriptName] = state[scriptName] || {};
    if (typeof(state[scriptName].dmOnly) !== 'boolean') state[scriptName].dmOnly = true;
    return state[scriptName];
  }

  /**
   * @param {boolean} isGM whether the sender is a GM
   * @param {string} sender whisper target for the sender
   */
  const toggleDmOnly = (isGM, sender) => {
    if (!isGM) return postChat(`Only the GM can change who may use !checkLight.`, sender);
    settings().dmOnly = !settings().dmOnly;
    postChat(`!checkLight can now be used by ${settings().dmOnly ? 'the GM only' : 'all players'}.`);
  }

  const handleInput = (msg) => {
    if (msg.type === 'api' && /!checklight/i.test(msg.content)) {
      const isGM = playerIsGM(msg.playerid),
        sender = getPlayerName(msg.playerid),
        replyTo = isGM ? 'gm' : sender;
      if (/--dmonly\b/i.test(msg.content)) return toggleDmOnly(isGM, sender);
      if (!isGM && settings().dmOnly) return postChat(`!checkLight is currently GM only.`, sender);
      const tokens = getSelectedTokens(msg.selected || []);
      if (!tokens || !tokens.length) return postChat(`Must have a token selected for !checkLight`, sender);
      if (!tokenPageHasDynamicLighting) return postChat(`Token's page does not have dynamic lighting.`);
      tokens.forEach(token => {
        const { litBy, err } = checkLightLevelOfToken(token),
          tokenName = token.get('name') || 'Nameless Token';
        if (err) {
          postChat(err, replyTo);
          return;
        }
        let messages = [];
        const partialString = litBy.daylight || !litBy.partial
          ? ''
          : 'partially ';
        if (litBy.daylight) messages.push(`${tokenName} is in ${(litBy.daylight*100).toFixed(0)}% global light.`);
        if (litBy.bright) messages.push(`${tokenName} is ${partialString}in direct bright light.`);
        else if (litBy.dim.length) messages.push(`${tokenName} is ${partialString}in ${litBy.total >= 1 ? `at least ` : ''}${litBy.dim.length} source${litBy.dim.length === 1 ? '' : 's'} of dim light.`);
        else if (!litBy.daylight) messages.push(`${tokenName} is in darkness.`);
        if (!litBy.bright && litBy.total > 0) messages.push(`${tokenName} is ${partialString}in ${parseInt(litBy.total*100)}% total light level.`)
        if (messages.length) {
          let opacity = litBy.bright ? 1
            : litBy.total > 0.2 ? litBy.total
            : 0.2;
          if (typeof(litBy.daylight) === 'number') opacity = Math.max(litBy.daylight.toFixed(2), opacity);
          const chatMessage = createChatTemplate(token, messages, opacity);
          postChat(chatMessage, replyTo);
        }
      });
    }
  }

  /**
   * @param {object[]} tokens array of token objects
   * @returns {boolean}
   */
  const tokenPageHasDynamicLighting = (tokens) => {
    const page = getPageOfToken(tokens[0]);
    return page.get('dynamic_lighting_enabled');
  }

  const createChatTemplate = (token, messages, opacity) => {
    return `
      <div class="light-outer" style="background: black; border-radius: 1rem; border: 2px solid #4c4c4c; white-space: nowrap; padding: 0.5rem 0.2rem">
        <div class="light-avatar" style="	display: inline-block!important; width: 20%; padding: 0.5rem;">
          <img src="${token.get('imgsrc')}" style="opacity: ${opacity};"/>
        </div>
        <div class="light-text" style="display: inline-block; color: whitesmoke; vertical-align: middle; width: 75%; white-space: normal;">
          ${messages.reduce((out, msg) => out += `<p>${msg}</p>`, '')}
        </div>
      </div>
      `.replace(/\n/g, '');
  }

  /**
   * @param {string} playerId
   * @returns {string} whisper target for that player, falling back to all GMs
   */
  const getPlayerName = (playerId) => {
    const player = getObj('player', playerId);
    return player ? player.get('_displayname') : 'gm';
  }

  const postChat = (chatText, whisper = 'gm') => {
    const whisperText = whisper ? `/w "${whisper}" ` : '';
    sendChat(scriptName, `${whisperText}${chatText}`, null, { noarchive: true });
  }

  /**
   * @typedef {object} LitBy
   * @property {?boolean} bright - token is lit by bright light, null on error
   * @property {?array} dim - dim light emitters found to be illuminating selected token, null on error
   * @property {?float} daylight - token is in <float between 0 and 1> daylight, false on no daylight, null on error
   * @property {?float} total - total light multiplier from adding all sources, max 1, null on error
   * @property {boolean} partial - token's grid square is not fully lit by any light source
   * @property {?string} err - error message, only on error
   * 
   * @param {string | object} tokenOrTokenId - Roll20 Token object, or token UID string
   * @returns {LitBy}
   */
  const isLitBy = (tokenOrTokenId) => {
    const output = { bright: null, dim: null, daylight: null, total: null }
    const token = tokenOrTokenId && typeof(tokenOrTokenId) === 'object' && tokenOrTokenId.id ? tokenOrTokenId
      : typeof(tokenOrTokenId) === 'string' ? getObj('graphic', tokenOrTokenId)
      : null;
    const { litBy, err } = token && token.id
      ? checkLightLevelOfToken(token)
      : { err: `Could not find token from supplied ID.` };
    Object.assign(output,
      litBy || { err }
    );
    return output;
  }

  // Meta toolbox plugin
  const checklight = (msg) => {
    const errors = [];
    const tokens = getSelectedTokens(msg.selected),
      token = tokens ? tokens[0] : null;
    if (!token || !token.id) errors.push(`Checklight plugin: No selected token`);
    else {
      const { litBy, err } = checkLightLevelOfToken(token);
      if (litBy) {
        return typeof(litBy.total) === 'number'
          ? parseFloat(litBy.total).toFixed(4)
          : 0;
      }
      else errors.push(err);
    }
    if (errors.length) errors.forEach(e => log(e));
    return '';
  }
  const registerWithMetaToolbox = () => {
    try {
      Plugger.RegisterRule(checklight);
      debug.info(`Registered with Plugger`);
    }
    catch (e) { log(`ERROR Registering ${scriptName} with PlugEval: ${e.message}`); }
  }

  on('ready', () => {
    if (typeof(Plugger) === 'object') registerWithMetaToolbox();
    settings();
    on('chat:message', handleInput);
    log(`${scriptName} v${scriptVersion}`);
  });

  return { isLitBy }

})();
{ try { throw new Error(''); } catch (e) { API_Meta.checkLightLevel.lineCount = (parseInt(e.stack.split(/\n/)[1].replace(/^.*:(\d+):.*$/, '$1'), 10) - API_Meta.checkLightLevel.offset); } }
/* */