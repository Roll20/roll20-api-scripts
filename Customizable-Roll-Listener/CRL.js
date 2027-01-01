/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: Customizable Roll Listener
 * Script: CRL.js
 * Version: 2.4.0
 * Built: 2027-01-01T16:41:47.672Z
 */
const CustomizableRollListenerMod = (() => {
  'use strict';

  /**
   * Returns true when a value is a plain non-null, non-array object.
   *
   * @param {*} value Value to test.
   * @returns {boolean} True when the value is a record.
   */
  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Converts a value to trimmed text, treating null and undefined as empty.
   *
   * @param {*} value Value to convert.
   * @returns {string} Trimmed string.
   */
  function toText(value) {
    return value === null || value === undefined ? '' : String(value).trim();
  }

  const CODE_LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';
  const CODE_LENGTH = 10;

  /**
   * Makes a random code, for a hidden button or a roll.
   *
   * @returns {string} Ten letters and digits.
   */
  function newCode() {
    return Array.from({ length: CODE_LENGTH }, () =>
      CODE_LETTERS.charAt(randomInteger(CODE_LETTERS.length) - 1)
    ).join('');
  }

  /**
   * Escapes text for an HTML attribute, such as a button's command. Roll20
   * syntax is left alone so ?{queries} in buttons still work.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeAttr(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  /**
   * Escapes text for display. Roll20 syntax characters are encoded too:
   * sendChat resolves @{...} and %{...} and rolls [[...]] even in a mod's
   * whispers, and drops the whole message when a reference cannot be found.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeHtml(text) {
    return escapeAttr(text)
      .replaceAll('@', '&#64;')
      .replaceAll('%', '&#37;')
      .replaceAll('[', '&#91;')
      .replaceAll(']', '&#93;')
      .replaceAll('{', '&#123;')
      .replaceAll('}', '&#125;');
  }

  /**
   * Escapes text for use inside a regular expression.
   *
   * @param {string} text Literal text.
   * @returns {string} Escaped pattern.
   */
  function escapeRegExp(text) {
    return String(text).replaceAll(/[\\^$.*+?()[\]{}|]/g, String.raw`\$&`);
  }

  /**
   * Decodes the handful of HTML entities Roll20 puts into chat content.
   *
   * @param {string} text Text with entities.
   * @returns {string} Decoded text.
   */
  function decodeEntities(text) {
    return String(text)
      .replaceAll(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
      .replaceAll(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
      .replaceAll('&quot;', '"')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&nbsp;', ' ')
      .replaceAll('&amp;', '&');
  }

  /**
   * Parses a whole number, rejecting anything that is not entirely digits
   * (with an optional leading minus sign).
   *
   * @param {*} raw Raw input.
   * @returns {number|null} Parsed integer, or null when invalid.
   */
  function parseStrictInt(raw) {
    const text = toText(raw);
    return /^-?\d+$/.test(text) ? Number(text) : null;
  }

  /**
   * Parses a yes/no style value.
   *
   * @param {*} raw Raw input.
   * @returns {boolean|null} Parsed boolean, or null when not recognised.
   */
  function parseBoolean(raw) {
    if (typeof raw === 'boolean') {
      return raw;
    }
    const text = toText(raw).toLowerCase();
    if (['on', 'true', 'yes', '1', 'regex'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0', 'plain', 'text'].includes(text)) {
      return false;
    }
    return null;
  }

  /**
   * Splits a list typed by the GM on commas or whitespace, dropping blanks
   * and duplicates.
   *
   * @param {*} raw Raw input.
   * @param {RegExp} [separator] Separator pattern.
   * @returns {string[]} Items.
   */
  function splitList(raw, separator = /[\s,]+/) {
    return [
      ...new Set(
        toText(raw)
          .split(separator)
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  /**
   * Returns the IDs of every GM in the game.
   *
   * @returns {string[]} GM player IDs.
   */
  function getGmPlayerIds() {
    return findObjs({ _type: 'player' })
      .filter((player) => playerIsGM(player.id))
      .map((player) => player.id);
  }

  /**
   * Removes the " (GM)" suffix Roll20 adds to the speaker name of GM messages.
   *
   * @param {*} who Speaker name.
   * @returns {string} Name without the suffix.
   */
  function stripGmSuffix(who) {
    const name = toText(who);
    return name.endsWith('(GM)') ? name.slice(0, -4).trimEnd() : name;
  }

  /**
   * Replaces every HTML tag (from "<" to the next ">") with some text, in one
   * pass with no regular expression backtracking.
   *
   * @param {string} html HTML.
   * @param {string} [replacement=' '] Text put where each tag was.
   * @returns {string} Text without tags.
   */
  function stripTags(html, replacement = ' ') {
    const text = String(html);
    let out = '';
    let from = 0;
    for (let open = text.indexOf('<'); open >= 0; open = text.indexOf('<', from)) {
      const close = text.indexOf('>', open + 1);
      if (close < 0) {
        break;
      }
      out += text.slice(from, open) + replacement;
      from = close + 1;
    }
    return out + text.slice(from);
  }

  // Reads the roll cards Beacon sheets (such as D&D 2024) post to chat. They
  // arrive as 'advancedroll' messages whose content is HTML inside a
  // <rolltemplate class="..."> element, with no inline rolls and no roll
  // template name, so the rolls are read from the HTML itself. Pure functions
  // only.

  /**
   * Returns the text inside the first element carrying a class.
   *
   * @param {string} html HTML.
   * @param {string} className Class name.
   * @returns {string} Text, or an empty string.
   */
  function textOfClass(html, className) {
    const pattern = new RegExp(
      String.raw`<([a-z0-9]+)[^>]*class="[^"]*\b${className}\b[^"]*"[^>]*>([\s\S]*?)</\1>`,
      'i'
    );
    const match = pattern.exec(html);
    return match ? cleanText(match[2]) : '';
  }

  /**
   * Strips tags and collapses whitespace.
   *
   * @param {string} html HTML fragment.
   * @returns {string} Text.
   */
  function cleanText(html) {
    return decodeEntities(stripTags(html)).replaceAll(/\s+/g, ' ').trim();
  }

  /**
   * Returns the single die a formula rolls and keeps, such as 1d20, d20 or
   * 2d20kh1, or null when it rolls several (2d6) or none.
   *
   * @param {string} formula Roll formula.
   * @returns {number|null} Die size.
   */
  function singleDie(formula) {
    const terms = [...String(formula).matchAll(/(\d{0,6})d(\d{1,6})(k[hl]?(\d{1,6}))?/gi)];
    if (terms.length !== 1) {
      return null;
    }
    const [, count, sides, keep, kept] = terms[0];
    const counted = keep ? Number(kept || 1) : Number(count || 1);
    return counted === 1 ? Number(sides) : null;
  }

  /**
   * Returns true when content is a Beacon roll card.
   *
   * @param {string} content Message content.
   * @returns {boolean} True for <rolltemplate class="..."> HTML.
   */
  function isBeaconCard(content) {
    return /<rolltemplate\s[^>]*class="/i.test(String(content));
  }

  /**
   * Reads a Beacon roll card.
   *
   * @param {string} content Message content.
   * @returns {{template: string, character: string, fields: object, rolls: object[]}}
   *          What the card shows.
   */
  function parseBeaconCard(content) {
    const html = String(content);
    const classes = toText(/<rolltemplate\s[^>]*class="([^"]*)"/i.exec(html)?.[1]).split(/\s+/);
    const fields = cardFields(html);
    return {
      template: classes[0] || '',
      character: textOfClass(html, 'meta__character-name'),
      fields,
      rolls: cardRolls(html, fields),
    };
  }

  /**
   * Reads a Beacon card's title, roll subcategory and advantage mode.
   *
   * @param {string} html Card HTML.
   * @returns {object} Fields (title, subcategory, mode) the card has.
   */
  function cardFields(html) {
    const fields = {};
    const title = textOfClass(html, 'header__title');
    if (title) {
      fields.title = title;
    }
    const subcategory = /data-rollsubcategory="([^"]*)"/i.exec(html)?.[1];
    if (subcategory) {
      fields.subcategory = decodeEntities(subcategory).trim();
    }
    const mode = /result__mode-indicator--([A-Za-z]+)/.exec(html)?.[1];
    if (mode) {
      fields.mode = mode;
    }
    return fields;
  }

  /**
   * Reads every roll on a Beacon card, and adds each named roll's total to the
   * fields (so base=17 can be matched).
   *
   * @param {string} html Card HTML.
   * @param {object} fields Card fields (changed in place).
   * @returns {object[]} Roll descriptions.
   */
  function cardRolls(html, fields) {
    // The card's headline result (the total, including bonuses).
    const headline = /die__total--preferred[^>]*data-result="(-?\d+)"/.exec(html);
    const rolls = [];
    for (const block of html.split(/<div class="rt-formula"/i).slice(1)) {
      const expression = textOfClass(block, 'rt-formula__raw');
      const values = [
        ...block.matchAll(/class="rt-formula__evaluated-string[^"]*"([^>]*)>([\s\S]*?)<\/span>/gi),
      ];
      for (const [, attrs, inner] of values) {
        const roll = cardRoll(rolls.length, expression, attrs, inner, headline);
        if (roll) {
          rolls.push(roll);
          if (roll.name) {
            fields[roll.name.toLowerCase()] = String(roll.total);
          }
        }
      }
    }
    return rolls;
  }

  /**
   * Describes one evaluated roll on a Beacon card.
   *
   * @param {number} index Roll index.
   * @param {string} expression The formula's raw expression, such as 1d20+5.
   * @param {string} attrs Attributes of the evaluated-string element.
   * @param {string} inner Its content (the rolled value).
   * @param {Array|null} headline The card's headline result match, if any.
   * @returns {object|null} Roll description, or null when the value is not a number.
   */
  function cardRoll(index, expression, attrs, inner, headline) {
    const name = /data-rollname="([^"]*)"/i.exec(attrs)?.[1] || '';
    const value = Number(cleanText(inner));
    if (!Number.isFinite(value)) {
      return null;
    }
    const sides = singleDie(expression);
    const isBase = name.toLowerCase() === 'base';
    return {
      index,
      expression,
      total: isBase && headline ? Number(headline[1]) : value,
      dice: sides
        ? [{ sides, value, crit: value === sides, fumble: value === 1, success: null }]
        : [],
      tableItems: [],
      hasTarget: false,
      name,
    };
  }

  // Turns a Roll20 chat message into a plain description of what it contains:
  // who sent it, its roll template and fields, its text, and every roll with
  // its dice. Pure functions only, so the matcher and tests need no Roll20.

  // Marker Roll20 leaves in message content where each inline roll was.
  const INLINE_MARKER = /\$\[\[(\d+)\]\]/g;

  // Roll message types whose content is a JSON description of a /roll.
  const ROLL_RESULT_TYPES = new Set([
    'rollresult',
    'gmrollresult',
    'secretrollresult',
    'supersecretrollresult',
  ]);

  // Message properties every chat message may carry; anything else is shown
  // by the inspector as extra data.
  const STANDARD_KEYS = new Set([
    'who',
    'playerid',
    'type',
    'content',
    'origRoll',
    'inlinerolls',
    'rolltemplate',
    'target',
    'target_name',
    'selected',
    'avatar',
  ]);

  // Template fields that hold the rolling character's name on common sheets.
  const CHARACTER_FIELDS = ['charname', 'character_name', 'character', 'actor'];

  /**
   * Reads the character name the D&D 5E by Roll20 (2014) sheet writes after its
   * template fields (`… {{range=150 feet}} charname=Alice`). Chat doesn't show
   * it, and the roll is sent under the player's name unless they speak as the
   * character.
   *
   * @param {string} content Message content with a roll template.
   * @returns {string} Name, or ''.
   */
  function trailingCharacterName(content) {
    const tail = content.slice(content.lastIndexOf('}}') + 2);
    const at = ` ${tail}`.indexOf(' charname=');
    return at < 0 ? '' : tail.slice(at + 'charname='.length).trim();
  }

  /**
   * Compares two numbers with a Roll20 comparison operator.
   *
   * @param {number} value Value to test.
   * @param {string} comp Operator ('>=', '<=', '==', '=', '>', '<').
   * @param {number} point Value to compare against.
   * @returns {boolean} Result.
   */
  function compare(value, comp, point) {
    switch (comp) {
      case '>=':
        return value >= point;
      case '<=':
        return value <= point;
      case '>':
        return value > point;
      case '<':
        return value < point;
      case '=':
      case '==':
        return value === point;
      default:
        return false;
    }
  }

  /**
   * Returns true when a value meets any of Roll20's custom crit/fumble ranges.
   *
   * @param {number} value Die value.
   * @param {*} ranges Roll20 ranges ([{comp, point}]).
   * @returns {boolean} True when it meets one.
   */
  function meetsAny(value, ranges) {
    return Array.isArray(ranges) && ranges.some((r) => compare(value, r?.comp, Number(r?.point)));
  }

  /**
   * Collects the dice and table results of one roll part, recursing into groups.
   *
   * @param {object} part Roll20 roll part (type R, G, M, C or L).
   * @param {object} out Accumulator: {dice, tableItems, targets}.
   * @returns {void}
   */
  function collectPart(part, out) {
    if (!isRecord(part)) {
      return;
    }
    if (part.type === 'G' && Array.isArray(part.rolls)) {
      // A group's rolls are lists of parts (or single parts).
      for (const inner of part.rolls.flat()) {
        collectPart(inner, out);
      }
    } else if (part.type === 'R' && Array.isArray(part.results)) {
      if (part.table) {
        collectTableItems(part, out);
      } else {
        collectDice(part, out);
      }
    }
  }

  /**
   * Collects the item names a rollable table roll drew.
   *
   * @param {object} part Roll20 roll part with a table.
   * @param {object} out Accumulator: {dice, tableItems, targets}.
   * @returns {void}
   */
  function collectTableItems(part, out) {
    for (const result of part.results) {
      const name = toText(result?.tableItem?.name);
      if (name && !result.d) {
        out.tableItems.push(name);
      }
    }
  }

  /**
   * Returns the value of a die that still counts: dropped (kh/kl, d) and
   * rerolled dice do not.
   *
   * @param {*} result Roll20 die result.
   * @returns {number|null} Value, or null when the die does not count.
   */
  function keptValue(result) {
    if (!isRecord(result) || result.d || result.r) {
      return null;
    }
    const value = Number(result.v);
    return Number.isFinite(value) ? value : null;
  }

  /**
   * Decides whether a die is a crit or a fumble. Beacon rolls mark that
   * themselves; otherwise Roll20's cs/cf ranges or the plain face decide.
   *
   * @param {*} marked The die's own isCrit/isFumble flag, if any.
   * @param {boolean} numeric Whether the die has numbered faces.
   * @param {number} value Die value.
   * @param {*} ranges Roll20 custom ranges (customCrit/customFumble).
   * @param {number} face The face that counts without ranges.
   * @returns {boolean} True when it is.
   */
  function judgeFace(marked, numeric, value, ranges, face) {
    if (typeof marked === 'boolean') {
      return marked;
    }
    if (!numeric) {
      return false;
    }
    return ranges ? meetsAny(value, ranges) : value === face;
  }

  /**
   * Collects the dice of a plain roll part.
   *
   * @param {object} part Roll20 roll part (type R, not a table).
   * @param {object} out Accumulator: {dice, tableItems, targets}.
   * @returns {void}
   */
  function collectDice(part, out) {
    const mods = isRecord(part.mods) ? part.mods : {};
    const sides = Number(part.sides);
    // Fate dice and other non-numeric dice have no crit or fumble face.
    const numeric = Number.isFinite(sides) && sides > 1 && !part.fate;
    const success = isRecord(mods.success) ? mods.success : null;
    if (success) {
      out.targets.push({ comp: success.comp, point: Number(success.point) });
    }
    for (const result of part.results) {
      const value = keptValue(result);
      if (value === null) {
        continue;
      }
      out.dice.push({
        sides: numeric ? sides : null,
        value,
        crit: judgeFace(result.isCrit, numeric, value, mods.customCrit, sides),
        fumble: judgeFace(result.isFumble, numeric, value, mods.customFumble, 1),
        success: success ? compare(value, success.comp, Number(success.point)) : null,
      });
    }
  }

  /**
   * Describes one Roll20 roll result object.
   *
   * @param {number} index Inline roll index (0 for /roll messages).
   * @param {string} expression Roll expression as typed.
   * @param {object} results Roll20 results object ({total, rolls}).
   * @returns {object} Roll description.
   */
  function describeRoll(index, expression, results) {
    const out = { dice: [], tableItems: [], targets: [] };
    for (const part of Array.isArray(results?.rolls) ? results.rolls : []) {
      collectPart(part, out);
    }
    const total = Number(results?.total);
    return {
      index,
      expression: toText(expression),
      total: Number.isFinite(total) ? total : null,
      dice: out.dice,
      tableItems: out.tableItems,
      hasTarget: out.targets.length > 0,
    };
  }

  /**
   * Parses the {{key=value}} fields of a roll template message.
   *
   * @param {string} content Message content.
   * @returns {object} Fields keyed by lower-case name.
   */
  function parseTemplateFields(content) {
    // No prototype, so a field may have any name, such as "constructor".
    const fields = Object.create(null);
    const text = String(content);
    let from = 0;
    for (let open = text.indexOf('{{'); open >= 0; open = text.indexOf('{{', from)) {
      const close = text.indexOf('}}', open + 2);
      if (close < 0) {
        break;
      }
      const inner = text.slice(open + 2, close);
      const equals = inner.indexOf('=');
      const name = equals < 0 ? inner : inner.slice(0, equals);
      // A name is at least one character and never contains "}".
      if (!name || name.includes('}')) {
        from = open + 1;
        continue;
      }
      const key = (name.trim() || name).toLowerCase();
      if (!(key in fields)) {
        fields[key] = equals < 0 ? '' : toText(inner.slice(equals + 1));
      }
      from = close + 2;
    }
    return { ...fields };
  }

  /**
   * Replaces inline roll markers with each roll's visible result: table item
   * names for table rolls, otherwise the total.
   *
   * @param {string} text Text with $[[n]] markers.
   * @param {object[]} rolls Roll descriptions.
   * @returns {string} Text with results.
   */
  function expandMarkers(text, rolls) {
    return String(text).replaceAll(INLINE_MARKER, (marker, index) => {
      const roll = rolls.find((r) => r.index === Number(index));
      if (!roll) {
        return marker;
      }
      if (roll.tableItems.length > 0) {
        return roll.tableItems.join(', ');
      }
      return roll.total === null ? marker : String(roll.total);
    });
  }

  /**
   * Returns the roll a template field holds when the field is just one inline
   * roll, such as {{r1=$[[0]]}}.
   *
   * @param {string|undefined} value Field value.
   * @param {object[]} rolls Roll descriptions.
   * @returns {object|null} Roll description, or null.
   */
  function soleRollIn(value, rolls) {
    const match = /^\s{0,20}\$\[\[(\d{1,4})\]\]\s{0,20}$/.exec(toText(value));
    return match ? rolls.find((r) => r.index === Number(match[1])) || null : null;
  }

  /**
   * Marks the r2 roll the D&D 5E by Roll20 (2014) sheet did not keep. That
   * sheet always rolls the d20 twice ({{r1}} and {{r2}}) and says which counts
   * with {{normal=1}} (r1 only; r2 is hidden), {{advantage=1}} (the higher) or
   * {{disadvantage=1}} (the lower). With {{always=1}} both are shown and the
   * player chooses, so both count.
   *
   * @param {object} fields Template fields.
   * @param {object[]} rolls Roll descriptions (changed in place).
   * @returns {void}
   */
  function markUnkeptRolls(fields, rolls) {
    const r1 = soleRollIn(fields.r1, rolls);
    const r2 = soleRollIn(fields.r2, rolls);
    if (!r1 || !r2 || r1 === r2 || r1.total === null || r2.total === null) {
      return;
    }
    if ('normal' in fields) {
      r2.unkept = 'normal';
    } else if ('advantage' in fields) {
      (r2.total > r1.total ? r1 : r2).unkept = 'advantage';
    } else if ('disadvantage' in fields) {
      (r2.total < r1.total ? r1 : r2).unkept = 'disadvantage';
    }
  }

  /**
   * Converts message HTML to searchable plain text.
   *
   * @param {string} text Content.
   * @returns {string} Plain text.
   */
  function toPlainText(text) {
    // Each line trimmed, blank lines dropped, runs of spaces made one.
    return decodeEntities(stripTags(String(text).replaceAll(/<br\s*\/?>/gi, '\n')))
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .join('\n')
      .replaceAll(/[ \t]+/g, ' ');
  }

  /**
   * Returns a template field of an analysed message as readable text, with its
   * inline rolls replaced by their results. Field names ignore case.
   *
   * @param {object} message Analysed message.
   * @param {string} name Field name.
   * @returns {string} Field text, or an empty string when the field is missing.
   */
  function readField(message, name) {
    const fields = message?.fields || {};
    const wanted = toText(name).toLowerCase();
    const key = Object.keys(fields).find((k) => k.toLowerCase() === wanted);
    return key === undefined ? '' : toPlainText(expandMarkers(fields[key], message.rolls || []));
  }

  /**
   * Parses JSON, or returns null.
   *
   * @param {string} text JSON text.
   * @returns {*} Parsed value, or null when it is not JSON.
   */
  function parseJson(text) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  /**
   * Reads the classic rolls of a message: a /roll result, or inline rolls.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} type Message type.
   * @param {string} content Message content.
   * @returns {{rolls: object[], raw: string}} Rolls, and the content with a
   *          $[[0]] marker for a /roll result.
   */
  function readRolls(msg, type, content) {
    if (ROLL_RESULT_TYPES.has(type)) {
      const parsed = parseJson(content);
      return isRecord(parsed)
        ? {
            rolls: [describeRoll(0, msg.origRoll, parsed)],
            raw: `${toText(msg.origRoll)} = $[[0]]`,
          }
        : { rolls: [], raw: content };
    }
    const rolls = Array.isArray(msg?.inlinerolls)
      ? msg.inlinerolls.map((roll, index) => describeRoll(index, roll?.expression, roll?.results))
      : [];
    return { rolls, raw: content };
  }

  /**
   * Reads the rolls Beacon sheets send as msg.rolls, keyed by roll name.
   *
   * @param {object} rolls msg.rolls.
   * @returns {object[]} Roll descriptions.
   */
  function readNamedRolls(rolls) {
    return Object.values(rolls)
      .filter(isRecord)
      .map((roll, index) => ({
        ...describeRoll(index, roll.expression, roll.results),
        name: toText(roll.rollName),
      }));
  }

  /**
   * Adds what a Beacon sheet says was rolled, such as
   * {action: 'repeating_attack', args: [id, 'attack', 'dmg']}, as the fields
   * "action" and "args".
   *
   * @param {object} msg Roll20 chat message.
   * @param {object} fields Template fields (changed in place).
   * @returns {void}
   */
  function addActionFields(msg, fields) {
    if (!isRecord(msg?.action)) {
      return;
    }
    fields.action = toText(msg.action.action);
    if (Array.isArray(msg.action.args)) {
      fields.args = msg.action.args.map(toText).join(' ');
    }
  }

  /**
   * Combines a message's rolls with those read from its Beacon card. The
   * card's headline result includes the sheet's bonuses; the Base roll's own
   * total is only the dice.
   *
   * @param {object[]} rolls Rolls from the message.
   * @param {object[]} cardRolls Rolls read from the card.
   * @returns {object[]} Rolls to use.
   */
  function mergeCardRolls(rolls, cardRolls) {
    if (rolls.length === 0) {
      return cardRolls;
    }
    const isBase = (roll) => toText(roll.name).toLowerCase() === 'base';
    const base = cardRolls.find(isBase);
    if (base) {
      for (const roll of rolls.filter(isBase)) {
        roll.total = base.total;
      }
    }
    return rolls;
  }

  /**
   * Describes a chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @param {object} [extra] Facts only Roll20 can supply.
   * @param {string} [extra.playerName] Display name of the sending player.
   * @returns {object} Message description.
   */
  function analyseMessage(msg, extra = {}) {
    const type = toText(msg?.type);
    const content = typeof msg?.content === 'string' ? msg.content : '';
    const read = readRolls(msg, type, content);
    const raw = read.raw;
    let rolls = read.rolls;

    let template = toText(msg?.rolltemplate);
    let fields = template ? parseTemplateFields(content) : {};
    if (template) {
      markUnkeptRolls(fields, rolls);
    }
    const who = stripGmSuffix(msg?.who);
    const characterField =
      CHARACTER_FIELDS.map((key) => fields[key]).find(Boolean) ||
      (template && trailingCharacterName(content));
    let character = characterField ? toPlainText(expandMarkers(characterField, rolls)) : who;

    if (rolls.length === 0 && isRecord(msg?.rolls)) {
      rolls = readNamedRolls(msg.rolls);
    }
    addActionFields(msg, fields);
    if (isBeaconCard(content)) {
      const card = parseBeaconCard(content);
      template = template || card.template;
      fields = { ...card.fields, ...fields };
      character = card.character || character;
      rolls = mergeCardRolls(rolls, card.rolls);
    }

    return {
      type,
      who,
      playerId: toText(msg?.playerid),
      playerName: toText(extra.playerName),
      characterId: toText(msg?.characterId || msg?.rolledByCharacterId),
      character,
      template,
      fields,
      // Content with $[[n]] markers, used to find which rolls a text matched.
      raw,
      // Readable text: markers replaced by results, HTML removed.
      text: toPlainText(expandMarkers(raw, rolls)),
      rolls,
      // Every property Roll20 sent, so the inspector can show unexpected ones.
      keys: Object.keys(msg || {}).sort(),
      // Properties beyond the classic ones (Beacon sends rolls, action, …), for the inspector.
      extras: Object.fromEntries(
        Object.entries(msg || {}).filter(([key]) => !STANDARD_KEYS.has(key))
      ),
    };
  }

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'Customizable Roll Listener';
  const SCRIPT_VERSION = '2.4.0';
  const SCRIPT_LAST_UPDATED = '2027-01-01T16:41:47.672Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'CRL';
  const SCHEMA_VERSION = 2;
  const COMMAND = '!crl';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  // Name listener commands are sent as when they are not sent as the roller.
  // Version 1 used the same name, so existing macros and filters still see it.
  const CRL_SPEAKER = 'CRL';

  // The character whose abilities hold each listener's commands. Version 1
  // created it with this name, so existing games keep the same character.
  const STORE_CHARACTER_NAME = 'Customizable Roll Listener';

  const HANDOUT_HELP_NAME = 'Customizable Roll Listener - Help';
  const HANDOUT_DECK_NAME = 'Customizable Roll Listener - Command Deck';
  // Journal icon (the handouts' avatar): the plain Customizable-Roll-Listener icon in Roll20's
  // file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
  // on its image path. Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991606/UTz70uZOd3kYSr77efXgxg/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: {
      name: 'Scott C.',
      profile: 'https://app.roll20.net/users/459831',
      wiki: 'https://wiki.roll20.net/CRL',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Where to read about roll templates and find a sheet's template names.
  const TEMPLATE_LINKS = {
    builtIn: 'https://help.roll20.net/hc/en-us/articles/360037257334-How-to-Make-Roll-Templates',
    dnd5e2014: 'https://help.roll20.net/hc/en-us/articles/360037257834-D-D-5e-OGL-Roll-Templates',
    sheets: 'https://github.com/Roll20/roll20-character-sheets',
  };

  // Template names of common sheets, shown in the Help handout. A sheet without
  // a product name has a translation key (handout.templates.*) instead.
  const COMMON_TEMPLATES = [
    { key: 'anyGame', names: 'default' },
    {
      sheet: 'D&D 5E by Roll20 (2014)',
      names: 'simple, atk, dmg, atkdmg, spell, desc, npcaction, npcfullatk, npcatk, npcdmg',
    },
    { sheet: 'D&D 2024 by Roll20 (Beacon)', names: 'dnd-2024' },
  ];

  // Marks a v2 listener's rules when they are mirrored into its ability description.
  const RULES_MARKER = 'crl';

  // Other names accepted for roll results, including the ones version 1 used.
  const RESULT_ALIASES = {
    crit: 'crit',
    critical: 'crit',
    criticals: 'crit',
    fumble: 'fumble',
    fumbles: 'fumble',
    success: 'success',
    successes: 'success',
    fail: 'fail',
    failure: 'fail',
    failures: 'fail',
  };

  // Chat message types. Listeners ignore 'api' messages unless they ask for them.
  // Beacon sheets (such as D&D 2024) post their rolls as 'advancedroll'.
  const MESSAGE_TYPES = [
    'general',
    'rollresult',
    'gmrollresult',
    'emote',
    'whisper',
    'desc',
    'advancedroll',
    'api',
  ];

  // Template value that matches messages without a roll template.
  const TEMPLATE_NONE = 'none';

  const SPEAKER_OPTIONS = ['crl', 'roller'];
  const LISTENER_SPEAKER_OPTIONS = ['default', 'crl', 'roller'];

  // How buttons in listener commands are drawn, and whether their commands are
  // hidden from players.
  const BUTTON_OPTIONS = ['roll20', 'crl'];
  const LISTENER_BUTTON_OPTIONS = ['default', ...BUTTON_OPTIONS];
  const LISTENER_HIDE_OPTIONS = ['default', 'on', 'off'];

  // Hidden buttons CRL remembers; older ones stop working.
  const MAX_HIDDEN_BUTTONS = 200;

  // Default configuration for new installs.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    enabled: true,
    speaker: 'crl',
    buttonStyle: 'roll20',
    hideButtonCommands: false,
    listenToMods: true,
    showReadyMessage: false,
  };

  // Global settings, in the order the settings card and Help handout list them.
  const SETTING_KEYS = [
    'enabled',
    'speaker',
    'buttonStyle',
    'hideButtonCommands',
    'listenToMods',
    'language',
    'showReadyMessage',
  ];

  // Settings the One-Click install page can set, and which of them are checkboxes.
  const USEROPTION_KEYS = SETTING_KEYS.filter((key) => key !== 'enabled');
  const CHECKBOX_USEROPTIONS = new Set(['hideButtonCommands', 'showReadyMessage']);

  // A new listener matches everything until filters are added.
  const DEFAULT_LISTENER = {
    name: '',
    enabled: true,
    templates: [],
    types: [],
    text: [],
    exclude: [],
    regex: false,
    who: [],
    players: [],
    fields: [],
    results: [],
    total: '',
    natural: '',
    dice: 'auto',
    cooldown: 0,
    stop: false,
    speaker: 'default',
    buttons: 'default',
    hide: 'default',
  };

  // Limits on what a listener may hold.
  const MAX_NAME_LENGTH = 60;
  const MAX_COOLDOWN_SECONDS = 3600;
  const MAX_TEXT_TERMS = 20;
  const MAX_LIST_ITEMS = 50;

  // Loop protection: a listener that fires this many times within the window
  // is switched off, because it is almost certainly triggering itself.
  const LOOP_LIMIT = 20;
  const LOOP_WINDOW_MS = 10000;

  // The inspector shows at most this many characters of a message's content.
  const INSPECT_CONTENT_LIMIT = 3000;

  // Colour palette for chat cards and handouts: the dark-slate house style
  // shared by MidNiteShadow7's Mods, with CRL's own gold accent and blue buttons.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#f2b134';
  const COLOR_BUTTON_BG = '#2f6fd6';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_SUCCESS = '#5fd38d';
  const COLOR_FAILURE = '#ff7b7b';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  // Placeholders in a listener's commands, such as ${total} and ${field:key}.

  /**
   * Replaces ${name} and ${field:key} placeholders in a command. Unknown
   * placeholders are left alone, so roll template text is never changed.
   *
   * @param {string} command Command text.
   * @param {object} values Placeholder values.
   * @param {Function} [encode] Applied to each value, such as an HTML escape.
   * @returns {string} Command with values filled in.
   */
  function fillPlaceholders(command, values, encode = String) {
    const clean = (value) => encode(toText(value).replaceAll(/[\r\n]+/g, ' '));
    return String(command).replaceAll(/\$\{(\w+)(?::([^}]*))?\}/g, (match, name, arg) => {
      const key = name.toLowerCase();
      if (key === 'field') {
        const fields = values.fields || {};
        const wanted = toText(arg).toLowerCase();
        return Object.hasOwn(fields, wanted)
          ? clean(expandMarkers(fields[wanted], values.rolls || []))
          : '';
      }
      if (arg !== undefined || !Object.hasOwn(values, key) || key === 'fields' || key === 'rolls') {
        return match;
      }
      return clean(values[key]);
    });
  }

  const TRANSLATION$m = {
    titles: {
      settings: 'CRL-instellings',
      languages: "Kies 'n taal",
      help: 'CRL-bevele',
      confirm: 'Bevestig asseblief',
      inspect: 'CRL-inspekteur',
      listener: 'Luisteraar: {name}',
      listenerCommands: 'Bevele: {name}',
    },
    menu: {
      listening: 'Luister',
      listeners: 'Luisteraars (in hierdie volgorde nagegaan)',
      noListeners: 'Nog geen luisteraars nie. Klik Nuwe luisteraar om een te maak.',
      noCommands: 'Nog geen bevele nie.',
      commandsHint:
        'Skei reëls met \\\\ wanneer jy bevele in die klets tik. Vir @{...}- of %{...}-verwysings, wysig eerder die vermoë in die Joernaal, want die klets vervang hulle voordat CRL hulle sien.',
    },
    buttons: {
      back: 'Terug',
      change: 'Verander',
      confirmDelete: 'Ja, skrap dit',
      delete: 'Skrap',
      edit: 'Wysig',
      help: 'Hulp',
      inspect: 'Inspekteer volgende boodskap',
      inspectOff: 'Staak inspeksie',
      new: 'Nuwe luisteraar',
      openJournal: 'Open in Joernaal',
      rebuildJournal: 'Herbou uitdeelstukke',
      rename: 'Hernoem',
      setCommands: 'Stel bevele',
      settings: 'Instellings',
      test: 'Toets',
      enable: 'Skakel aan',
      disable: 'Skakel af',
      menu: 'Luisteraars',
      turnOn: 'Luister aan',
      turnOff: 'Luister af',
      hideReady: 'Versteek by laai',
      allowApi: 'Gaan API-bevele na',
      allowApiAll: 'Herstel alle luisteraars',
      confirmAllowApi: 'Ja, verander hulle',
    },
    prompts: {
      newName: 'Naam vir die nuwe luisteraar',
      name: 'Nuwe naam',
      target: 'Luisteraar se naam',
      commands: 'Bevele - skei reëls met twee trustrepe',
      templates:
        "Rolsjablone geskei deur spasies - none vir geen sjabloon - leeg vir enige - Inspekteer wys 'n rol se sjabloon",
      types: 'Boodskaptipes geskei deur spasies - leeg vir enige behalwe api',
      text: 'Teks om na te soek - sien die Hulp-uitdeelstuk - leeg vir enige',
      exclude: 'Teks wat die luisteraar keer - skei stukke met && - leeg vir geen',
      regex: 'Hoe om die teks te lees',
      who: 'Spreker- of karaktername geskei deur kommas - leeg vir enigiemand',
      players: 'Spelername geskei deur kommas - leeg vir enigiemand',
      fields: 'Sjabloonvelde soos subcategory=Attack && title~sword - leeg vir enige',
      results: 'Rolresultaat',
      total: 'Roltotaal soos 15 of 19-20 - sien die Hulp-uitdeelstuk - leeg vir enige',
      natural: 'Natuurlike dobbelsteenresultaat soos 20 of 1-2 - leeg vir enige',
      dice: 'Watter dobbelstene die toetse nagaan',
      cooldown: 'Sekondes om te wag voordat dit weer afgaan - 0 vir geen',
      speaker: 'Stuur bevele as',
      buttons: 'Knoppiestyl',
      hide: 'Versteek knoppiebevele vir spelers',
    },
    choices: {
      critOrFumble: 'Kritiek of flater',
    },
    values: {
      on: 'Aan',
      off: 'Af',
      none: 'Geen',
      any: 'Enige',
      allButApi: 'Enige (nie API-bevele nie)',
      plain: 'Gewone teks',
      regex: 'Gereelde uitdrukking',
      diceAuto: "Outo (d20's indien gegooi)",
      diceAny: 'Enige dobbelsteen',
      seconds: '{seconds} s',
      speaker: {
        default: 'Verstekinstelling',
        crl: 'CRL',
        roller: 'Die gooier',
      },
      buttons: { roll20: 'Roll20 (pienk)', crl: 'CRL (donker)' },
    },
    results: {
      crit: 'Kritiek',
      fumble: 'Flater',
      success: 'Sukses',
      fail: 'Mislukking',
    },
    fields: {
      enabled: 'Aan',
      templates: 'Rolsjablone',
      types: 'Boodskaptipes',
      text: 'Teks',
      exclude: 'Uitgeslote teks',
      regex: 'Teks is',
      who: 'Sprekers / karakters',
      players: 'Spelers',
      fields: 'Sjabloonvelde',
      results: 'Rolresultaat',
      total: 'Roltotaal',
      natural: 'Natuurlike dobbelsteen',
      dice: 'Dobbelstene nagegaan',
      cooldown: 'Afkoeltyd',
      stop: 'Stop ná hierdie een',
      speaker: 'Stuur as',
      buttons: 'Knoppiestyl',
      hide: 'Versteek knoppiebevele',
      commands: 'Bevele',
    },
    settings: {
      enabled: {
        label: 'Luister',
        desc: 'Skakel elke luisteraar gelyk aan of af.',
      },
      speaker: {
        label: 'Stuur bevele as',
        desc: "As wie luisteraarbevele gestuur word, tensy 'n luisteraar anders sê: CRL, of die karakter (of speler) wie se boodskap dit laat afgaan het.",
      },
      buttonStyle: {
        label: 'Knoppiestyl',
        desc: "Hoe [label](!command)-knoppies in luisteraarbevele lyk, tensy 'n luisteraar anders sê: Roll20 se eie pienk, of CRL se donker styl.",
      },
      hideButtonCommands: {
        label: 'Versteek knoppiebevele',
        desc: "Hou die bevel agter 'n knoppie, en enige skadetotaal daarin, buite sig van die spelers. Fluisterboodskappe aan die GM word nie verander nie.",
      },
      listenToMods: {
        label: 'Luister na ander mods',
        desc: 'Of klets wat deur ander mods gestuur word luisteraars kan laat afgaan. CRL reageer nooit op sy eie boodskappe nie.',
      },
      language: {
        label: 'Taal',
        desc: 'Taal vir kieslyste, boodskappe en uitdeelstukke.',
      },
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister die GM 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandbox begin.",
      },
    },
    inspect: {
      type: 'Tipe',
      who: 'Spreker',
      character: 'Karakter',
      player: 'Speler',
      template: 'Rolsjabloon',
      keys: 'Boodskap-eienskappe',
      extras: 'Ekstra boodskapdata',
      fields: 'Sjabloonvelde',
      rolls: 'Rolle',
      dice: 'dobbelstene',
      table: 'tabel',
      target: "het 'n suksesteiken",
      notKept: 'nie deur die blad behou nie, dus nie nagegaan nie',
      crit: 'kritiek',
      fumble: 'flater',
      text: 'Teks (soos luisteraars dit lees)',
      raw: 'Rou inhoud',
      listeners: 'Luisteraars',
      matched: 'sou afgaan: {result}',
      reasons: {
        disabled: 'afgeskakel',
        type: 'boodskaptipe pas nie',
        template: 'rolsjabloon pas nie',
        who: 'spreker of karakter pas nie',
        player: 'speler pas nie',
        field: 'sjabloonveld pas nie',
        text: 'teks nie gevind nie',
        exclude: 'uitgeslote teks gevind',
        roll: 'geen rol voldoen aan die rolvoorwaardes nie',
      },
    },
    messages: {
      upgraded:
        'Opgegradeer vanaf weergawe 1. {count} luisteraar(s) is omgeskakel en hul bevele is behou.',
      restored: '{count} luisteraar(s) vanaf die stoorkarakter herstel.',
      adopted:
        '{count} vermoë(ns) sonder luisteraarreëls op die stoorkarakter gevind. Hulle is afgeskakel bygevoeg; stel hulle vanuit die kieslys op.',
      removed: '{count} luisteraar(s) verwyder waarvan die vermoë geskrap is.',
      listeningOff: 'Luister is afgeskakel. Tik !crl on om dit aan te skakel.',
      readyHint: '{count} luisteraar(s). Tik !crl vir die kieslys of !crl help vir elke bevel.',
      apiSkipped:
        'Die luisteraar "{name}" sou by hierdie API-bevel pas, maar dit slaan API-bevele oor. Weergawe 1-luisteraars het hulle nagegaan; opgraderings voor 2.2.0 het dit laat vaar.',
      confirmAllowApi:
        '{count} luisteraar(s) slaan API-bevele oor: {names}. Laat hulle almal API-bevele nagaan, soos weergawe 1-luisteraars gedoen het? Luisteraars wat in weergawe 2 gemaak is, slaan API-bevele ook oor, so gaan net voort as elkeen hiervan op opdragte soos !splay moet reageer.',
      allowApiDone: '{count} luisteraar(s) gaan nou API-bevele na.',
      allowApiNone: 'Elke luisteraar gaan reeds API-bevele na.',
      loopStopped:
        'Die luisteraar "{name}" het te dikwels in \'n kort tyd afgegaan, waarskynlik omdat sy bevele dit weer laat afgaan, en is dus afgeskakel.',
      noCommands: 'Die luisteraar "{name}" het geen bevele om uit te voer nie.',
      tested: 'Die bevele van "{name}" is uitgevoer ({count} boodskap(pe)).',
      confirmDelete:
        'Skrap die luisteraar "{name}" en sy bevele? Dit kan nie ongedaan gemaak word nie.',
      deleted: 'Die luisteraar "{name}" is geskrap.',
      inspectOn:
        'Die volgende kletsboodskap sal geïnspekteer word en die resultaat sal vir jou gefluister word.',
      inspectOff: 'Die inspekteur is afgeskakel.',
      journalRebuilt: 'Die uitdeelstukke "{help}" en "{deck}" is herbou.',
    },
    errors: {
      gmOnly: "Slegs 'n GM kan Customizable Roll Listener-bevele gebruik.",
      unexpected: 'Iets het skeefgeloop: {message}',
      unknownCommand: 'Onbekende bevel "{command}".',
      badOption: 'Onbekende opsie --{option}.',
      notFound: 'Daar is geen luisteraar genaamd "{name}" nie.',
      nameRequired: "Gee asseblief 'n luisteraarnaam.",
      nameInvalid: 'Die naam "{name}" kan nie gebruik word nie.',
      nameTaken: 'Daar is reeds \'n luisteraar genaamd "{name}".',
      badOnOff: 'Die waarde "{value}" is nie geldig vir --{option} nie.',
      badType: 'Onbekende boodskaptipe(s): {value}.',
      badRegex: 'Die gereelde uitdrukking "{term}" is nie geldig nie: {error}',
      tooManyTerms: "'n Luisteraar kan na hoogstens {max} stukke teks soek.",
      badField: 'Die sjabloonveldvoorwaarde "{term}" kan nie gelees word nie.',
      tooManyFields: "'n Luisteraar kan hoogstens {max} sjabloonvelde nagaan.",
      badResult: 'Onbekende rolresultaat/-resultate: {value}.',
      badComparison: 'Die waarde "{value}" is nie geldig vir --{option} nie.',
      badDice: 'Die waarde "{value}" is nie geldig vir --dice nie.',
      badCooldown: 'Die waarde "{value}" is nie geldig vir --cooldown nie.',
      badSpeaker: 'Die waarde "{value}" is nie geldig vir --speaker nie.',
      badButtons: 'Die waarde "{value}" is nie geldig vir --buttons nie.',
      badHide: 'Die waarde "{value}" is nie geldig vir --hide nie.',
      buttonGone: 'Hierdie knoppie is te oud om te gebruik.',
      noStore: 'Die stoorkarakter kon nie geskep word nie.',
      badSetting: 'Onbekende instelling "{key}".',
      badSettingValue: 'Die waarde "{value}" is nie geldig vir {key} nie.',
    },
    hints: {
      gmOnly: 'Vra jou GM om luisteraars vir jou op te stel.',
      unknownCommand: 'Tik !crl help om elke bevel te sien.',
      badOption:
        'Opsies is --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name en --commands.',
      notFound: 'Tik !crl om die lys luisteraars te sien.',
      nameInvalid:
        'Gebruik hoogstens {max} karakters, sonder hierdie: | { } [ ] \\ @ % # ? ~ of "--", en moenie met "-" begin nie.',
      badOnOff: 'Gebruik on of off.',
      badField:
        "Gebruik 'n veldnaam, dan = (is), != (is nie), ~ (bevat) of !~ (bevat nie), dan die waarde, soos subcategory=Attack. Inspekteer wys 'n rol se velde.",
      badType: 'Boodskaptipes is: {types}.',
      badResult: 'Gebruik crit, fumble, success of fail.',
      badComparison: "Gebruik 'n getal, 'n vergelyking soos >=15 of <3, of 'n reeks soos 19-20.",
      badDice: "Gebruik auto, any, of 'n dobbelsteengrootte soos 20 of d20.",
      badCooldown: "Gebruik 'n heelgetal sekondes van 0 tot 3600.",
      badSpeaker: 'Gebruik default, crl of roller.',
      badButtons: 'Gebruik default, roll20 of crl.',
      badHide: 'Gebruik default, on of off.',
      buttonGone: "CRL hou die laaste {count} versteekte knoppies. Gooi weer vir 'n nuwe een.",
      badSetting: 'Instellings is: {keys}.',
      noStore: 'Kyk in die API-konsole vir foute en herbegin dan die sandbox.',
    },
    help: {
      menu: 'Wys die lys luisteraars.',
      new: "Maak 'n luisteraar. Opsies kan dadelik bygevoeg word.",
      show: "Wys 'n luisteraar en sy instellings, met knoppies om hulle te verander.",
      edit: "Verander 'n luisteraar. Laat 'n filter leeg (of gebruik -) om dit skoon te maak.",
      commands:
        "Vervang 'n luisteraar se bevele. Alles ná --commands word gebruik, so sit dit laaste.",
      enable: "Skakel 'n luisteraar aan of af.",
      move: "Skuif 'n luisteraar vroeër of later in die volgorde waarin luisteraars nagegaan word.",
      test: "Voer 'n luisteraar se bevele nou uit, asof 'n natuurlike 20 gegooi is.",
      delete: "Skrap 'n luisteraar en sy bevele (vra eers).",
      allowApi:
        'Laat elke luisteraar wat API-bevele oorslaan, hulle nagaan, soos weergawe 1-luisteraars gedoen het (vra eers).',
      inspect:
        "Fluister 'n ontleding van die volgende kletsboodskap en watter luisteraars dit sou laat afgaan.",
      inspectOff: "Hou op wag vir 'n boodskap om te inspekteer.",
      onOff: 'Skakel luister heeltemal aan of af.',
      config: 'Wys of verander die algemene instellings.',
      journal: 'Herbou die Hulp- en Opdragpaneel-uitdeelstukke.',
      help: 'Wys hierdie lys.',
      optionsTitle: 'Opsies',
      options:
        "Opsies: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name en --commands. Name kan in plaas van ID's gebruik word.",
      placeholders:
        'Bevele kan ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} en ${field:name} gebruik.',
      handouts:
        'Die uitdeelstuk "{help}" verduidelik alles; die uitdeelstuk "{deck}" het knoppies.',
    },
    store: {
      bio: 'Hierdie karakter behoort aan die Customizable Roll Listener-mod. Elke vermoë is een luisteraar: die vermoë bevat die bevele om uit te voer, en sy beskrywing bevat die luisteraar se reëls.',
      bioHelp:
        "Jy kan die bevele hier wysig. Verander die reëls met !crl of vanuit die Opdragpaneel-uitdeelstuk. As jy 'n vermoë skrap, word sy luisteraar ook geskrap.",
    },
    deck: {
      subtitle: 'Opdragpaneel',
      listeners: 'Luisteraars',
      listenersDesc: 'Sien, maak, verander en toets luisteraars.',
      listening: 'Luister',
      listeningDesc: 'Skakel elke luisteraar gelyk aan of af.',
      tools: 'Gereedskap',
      toolsDesc:
        "Inspekteer 'n kletsboodskap, verander instellings, herbou die uitdeelstukke of lees die hulp.",
      footer: 'Alle bevele is slegs vir die GM. Sien die uitdeelstuk "{help}" vir besonderhede.',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Hoor die dobbelstene, hoor die aksie',
      footer: 'Knoppies vir elke bevel is in die uitdeelstuk "{deck}".',
      overview: {
        heading: 'Oorsig',
        body: "Customizable Roll Listener (CRL) hou die klets dop en voer bevele van jou keuse uit wanneer 'n boodskap by 'n luisteraar pas. 'n Luisteraar kan kyk na die rolsjabloon, die teks, wie die boodskap gestuur het, en die rolle daarin: kritieke treffers, flaters, suksesse, mislukkings, totale en natuurlike dobbelsteenresultate. Bevele kan enigiets wees wat jy in die klets kan tik, insluitend ander mods se bevele, so CRL kan klanke speel, op tabelle rol, emotes plaas, statusmerkers toepas en meer.",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          'Tik !crl in die klets (of klik Luisteraars in die Opdragpaneel-uitdeelstuk).',
          "Klik Nuwe luisteraar en gee dit 'n naam, soos Kritieke Klank.",
          'Klik Verander langs Rolresultaat en kies Kritiek.',
          'Klik Stel bevele en voer in wat uitgevoer moet word, byvoorbeeld !roll20AM --audio,play|Crit.',
          "Klik Toets om die bevele na te gaan en gooi dan 'n aanval. Gebruik Inspekteer volgende boodskap as dit nie afgaan nie.",
        ],
      },
      examples: {
        heading: 'Voorbeelde',
        points: [
          'Klank by enige kritieke treffer, van enige blad: --results crit',
          "Flatertabel by 'n natuurlike 1 in die D&D 5e 2014-aanvalsjabloon: --templates atkdmg atk --natural 1",
          "Reageer op 'n rolbare tabel se resultaat: --text Geveg",
          'Slegs vir een karakter: --who Alice',
          '\'n Totaal van 20 of meer op die eerste inlyn-rol van \'n "Krag"-rol: --text Krag && ## --total >=20',
        ],
        code: [
          '!crl new Kritieke Klank --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Flater --natural 1 --dice 20 --commands /em maak ’n flater! \\\\ /roll 1t[Flaters]',
          "!crl new Verteller --results crit fumble --speaker crl --commands /desc ${who} het 'n ${result} gegooi!",
        ],
      },
      matching: {
        heading: "Wat 'n luisteraar nagaan",
        points: [
          "'n Luisteraar gaan af wanneer elke filter wat dit het, pas. Leë filters pas by alles.",
          'Rolsjablone: die sjabloonnaam, soos atkdmg of simple. "none" pas by boodskappe sonder \'n sjabloon. Verskeie name beteken enigeen daarvan.',
          'Boodskaptipes: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-blaaie) en api. Wanneer leeg, word elke tipe behalwe api-bevele nagegaan.',
          "Teks: een of meer stukke teks, geskei deur &&, wat almal moet voorkom. Hoof- en kleinletters word geïgnoreer. Teks word ook in roltotale en rolbare tabelresultate gevind, en in die boodskap se rou inhoud, wat Inspekteer onder Rou inhoud wys: vir 'n Beacon-kaart is dit sy HTML.",
          "## in die teks staan vir 'n inlyn-rol; die roltoetse kyk dan net na die rolle wat daar gevind word. Sonder ## word elke rol in die boodskap nagegaan.",
          "Teks kan 'n gereelde uitdrukking wees in plaas van gewone teks (--regex on).",
          'Uitgeslote teks: stukke teks, geskei deur &&, wat die luisteraar keer wanneer enige daarvan voorkom, soos --text sword --exclude dagger. Hulle word soos die teks deursoek, en met --regex on as gereelde uitdrukkings gelees.',
          'Sprekers / karakters: die naam wat in die klets gewys word, of die karakternaam in die rolsjabloon. Spelers: die speler se vertoonnaam.',
          "Sjabloonvelde: voorwaardes op die velde wat Inspekteer lys, soos subcategory=Attack of title~sword, geskei deur &&. = en != vergelyk die hele waarde, ~ en !~ soek na teks daarin, en hoof- en kleinletters word geïgnoreer. 'n Ontbrekende veld tel as leeg. Gebruik dit eerder as --text wanneer jy een veld bedoel, want --text deursoek ook 'n Beacon-kaart se versteekte HTML.",
        ],
      },
      templates: {
        heading: 'Rolsjabloonname',
        points: [
          "'n Rolsjabloon is die uitleg wat 'n blad vir sy rolkaarte gebruik. Sy naam is die deel ná template: in 'n makro, so &{template:atkdmg} is die atkdmg-sjabloon. Elke blad het sy eie name.",
          "Die vinnigste manier om 'n naam te vind: klik Inspekteer volgende boodskap, gooi die rol vanaf die blad, en lees die Rolsjabloon-reël wat CRL terugfluister.",
          'Jy kan die naam ook in \'n bladknoppie se makro lees, of in die blad se bronkode op GitHub, waar elke sjabloon \'n <rolltemplate class="sheet-rolltemplate-NAME"> is.',
          'Sjablone van algemene blaaie:',
        ],
        colSheet: 'Blad',
        colNames: 'Sjabloonname',
        anyGame: 'Enige spel (ingebou)',
        links: 'Meer oor rolsjablone:',
        builtIn: 'Roll20: ingeboude rolsjablone',
        dnd5e2014: 'Roll20: D&D 5e (2014) rolsjablone',
        sheets: 'Roll20 karakterblad-bronkode',
      },
      rolls: {
        heading: 'Roltoetse',
        points: [
          "Rolresultaat: kritiek (die dobbelsteen se hoogste kant, of die cs-reeks), flater ('n 1, of die cf-reeks), sukses (minstens een dobbelsteen haal die teiken wat in die rol geskryf is, soos 1d20>15 of die dobbelpoel 5d6>4), mislukking ('n rol met 'n teiken en geen suksesse nie). Verskeie resultate beteken enigeen daarvan.",
          "Sukses en mislukking werk net met rolle wat hul eie teiken bevat. Aanvalle, reddingsrolle en toetse van D&D-karakterblaaie is gewone rolle soos 1d20+5, omdat die karakterblad nie die AC of DC ken nie, so hulle is nooit 'n sukses of 'n mislukking nie. Om te reageer wanneer 'n AC of DC gehaal word, gebruik Roltotaal, soos >=15.",
          "Roltotaal: 'n getal, 'n vergelyking soos >=15, of 'n reeks soos 19-20.",
          "Natuurlike dobbelsteen: die kant waarop 'n dobbelsteen geland het, soos 20, of <=2.",
          "Dobbelstene nagegaan: auto kyk net na d20's wanneer een gegooi is, sodat skadedobbelstene wat hul hoogste kant gooi nie as kritiek tel nie. Kies Enige dobbelsteen, of 'n grootte soos d100, om dit te verander.",
          'Weggelate dobbelstene (voordeel en nadeel) en hergooide dobbelstene word geïgnoreer.',
          "Die D&D 5E by Roll20 (2014)-blad gooi altyd twee d20's (r1 en r2). CRL gaan die een na wat die blad behou: r1 by 'n gewone gooi, die hoër een met voordeel en die laer een met nadeel. As die blad gestel is om altyd met voordeel te gooi, wys dit albei en die speler kies, so CRL gaan albei na. 'n Luisteraar met r2=## in sy teks gaan steeds r2 na.",
          "'n Luisteraar gaan af wanneer minstens een rol aan elke roltoets voldoen.",
        ],
      },
      commands: {
        heading: 'Kletsbevele',
        intro: "Elke bevel is slegs vir die GM. 'n Luisteraar kan by sy naam of sy ID genoem word.",
        mods: 'Ander mods, soos ScriptCards, kan ook hierdie opdragte stuur. Hulle antwoorde word aan die GM gefluister.',
        colCommand: 'Bevel',
        colDesc: 'Wat dit doen',
      },
      options: {
        heading: 'Luisteraaropsies',
        intro:
          "Voeg hierdie by !crl new of !crl edit. Laat 'n filter leeg, of gebruik -, om dit skoon te maak. --commands moet laaste kom.",
        colOption: 'Opsie',
        colDesc: 'Betekenis',
        templates:
          'Rolsjabloonname, geskei deur spasies. none = geen sjabloon. Sien Rolsjabloonname hierbo.',
        types: 'Boodskaptipes, geskei deur spasies: {types}.',
        text: "Teks om te vind. Skei stukke met &&. ## merk 'n inlyn-rol.",
        exclude:
          'Teks wat die luisteraar keer: as enige stuk voorkom, gaan dit nie af nie. Skei stukke met &&. Word soos --text deursoek.',
        regex: 'on om die teks as gereelde uitdrukkings te lees, off vir gewone teks.',
        who: 'Spreker- of karaktername, geskei deur kommas.',
        players: 'Spelers se vertoonname, geskei deur kommas.',
        fields:
          "Sjabloonveldvoorwaardes, geskei deur &&: name=value (is), name!=value (is nie), name~text (bevat), name!~text (bevat nie). Met --regex on lees ~ 'n gereelde uitdrukking.",
        results:
          "crit, fumble, success en/of fail. success en fail het 'n teiken in die rol nodig, soos 1d20>15.",
        total: 'Roltotaal: 15, >=15, <5 of 19-20.',
        natural: 'Natuurlike dobbelsteenkant: 20, <=2 of 19-20.',
        dice: "auto, any, of 'n dobbelsteengrootte soos 20.",
        cooldown: 'Sekondes voordat die luisteraar weer kan afgaan.',
        stop: 'on om op te hou om latere luisteraars na te gaan sodra hierdie een afgaan.',
        speaker: 'default, crl of roller.',
        buttons: 'Hoe [label](!command)-knoppies lyk: default, roll20 (pienk) of crl (donker).',
        hide: 'on om die bevele agter knoppies vir spelers te versteek, off om hulle te los, of default.',
        enabled: 'on of off.',
        name: 'Hernoem die luisteraar.',
        commands: 'Die bevele om uit te voer. Skei reëls met \\\\.',
      },
      placeholders: {
        heading: 'Plekhouers',
        intro: "Hierdie word in 'n luisteraar se bevele vervang wanneer dit afgaan.",
        colName: 'Plekhouer',
        colDesc: 'Vervang met',
        who: 'Die naam wat in die klets gewys word.',
        character: 'Die karakternaam uit die rolsjabloon, of die naam wat in die klets gewys word.',
        characterid:
          "Die ID van die karakter wat gegooi het, vir wanneer karakters dieselfde naam het. Leeg wanneer die blad net 'n naam gee en dit meer as een karakter kan wees.",
        player: 'Die speler se vertoonnaam.',
        playerid:
          "Die ID van die speler wat gegooi het. Leeg wanneer 'n ander Mod die rol gemaak het.",
        rollid:
          "'n Kode wat nuut is elke keer dat die luisteraar afgaan, en dieselfde in al sy bevele. SmartAoE gebruik dit om net die eerste klik te aanvaar.",
        template: 'Die rolsjabloon se naam.',
        total: 'Die totaal van die rol wat gepas het (of die eerste rol).',
        natural: 'Die natuurlike d20 (of eerste dobbelsteen) van daardie rol.',
        result: 'crit, fumble, success of fail, wanneer een gevra is.',
        expression: 'Die roluitdrukking, soos 1d20+5.',
        table: 'Rolbare tabelresultate van daardie rol.',
        listener: 'Die luisteraar se naam.',
        field: "'n Rolsjabloonveld, soos ${field:rname} (inlyn-rolle word as hul totale gewys).",
      },
      running: {
        heading: 'Hoe bevele uitgevoer word',
        points: [
          "Elke reël word as sy eie kletsboodskap gestuur, behalwe dat 'n {{ … }}-blok oor verskeie reëls ('n rolsjabloon of ScriptCards-skrip) bymekaar gehou word.",
          'Bevele word as CRL gestuur, of as die karakter wat gegooi het, soos per luisteraar of in die instellings gestel. Ander mods sien bevele wat deur CRL gestuur word asof dit van die API kom.',
          'Bevele kan inlyn-rolle, rolsjablone, @{Character|attribute} en %{Character|ability} gebruik. Verwysings na geselekteerde tokens (@{selected|…}) en navrae (?{…}) werk nie, want daar is niemand om te vra nie.',
          'Knoppies word as [label](!command) geskryf. Knoppiestyl wys hulle in Roll20 se pienk of in CRL se donker styl.',
          "Versteek knoppiebevele keer dat spelers lees wat 'n knoppie doen: die knoppie dra net 'n kode en CRL hou die bevel. Die byskrif wys steeds, so laat ${total} daaruit om die totaal geheim te hou. Die blad se eie rol word nie verander nie. Navrae, @{selected|…} en @{target|…} in die bevel werk steeds wanneer hulle met &#64; in plaas van @ en &#63; in plaas van ? geskryf word.",
          "CRL stuur self 'n versteekte bevel, so ander Mods sien dit asof dit van die API kom en nie van die speler nie. Vir SmartAoE, voeg --selectedID|${characterid} --playerID|${playerid} by.",
          "Wanneer die speler en die GM elk 'n knoppie kry, werk albei. Vir SmartAoE 1.5.0 of later, voeg --once|${rollid} by albei knoppies se bevele: die eerste klik plaas die effek, en wie later klik, word ingelig dat die knoppie nie meer beskikbaar is nie.",
          "Wanneer die speler wat gegooi het 'n GM is, word 'n fluisterboodskap aan daardie speler weggelaat as 'n fluisterboodskap aan gm dieselfde sê of dieselfde knoppies het.",
          "Luisteraars word in volgorde nagegaan. 'n Luisteraar wat op Stop ná hierdie een gestel is, keer dat latere luisteraars op dieselfde boodskap afgaan.",
          "'n Afkoeltyd keer dat 'n luisteraar vir soveel sekondes weer afgaan.",
          "CRL ignoreer sy eie boodskappe. As 'n luisteraar steeds meer as 20 keer in 10 sekondes afgaan, word dit afgeskakel en die GM word ingelig.",
        ],
      },
      inspector: {
        heading: 'Die inspekteur',
        points: [
          'Klik Inspekteer volgende boodskap en gooi dan die rol. CRL fluister wat dit gesien het: die boodskaptipe, spreker, karakter, sjabloon en sy velde, elke rol met sy dobbelstene, die teks wat luisteraars deursoek, die rou inhoud (die boodskap soos Roll20 dit gestuur het, met ingebedde beelde verkort, wat --text ook deursoek), en waarom elke luisteraar wel of nie afgegaan het nie.',
          "Gebruik dit om 'n blad se sjabloonnaam te vind, of om te sien wat 'n Beacon-blad (soos D&D 2024) stuur.",
          "Beacon-blaaie plaas rolkaarte in plaas van rolsjablone. CRL lees hulle: die sjabloon is die kaart se eerste klas (dnd-2024 vir D&D 2024), die karakter, titel (soos Dexterity Check) en subcategory word velde, en elke rol in die ontleding is 'n rol, so kritiek-, flater-, totaal- en natuurlike-dobbelsteentoetse werk.",
        ],
      },
      settings: {
        heading: 'Instellings',
        intro:
          'Verander hierdie met !crl config of die Instellings-knoppie. Sommige kan ook in die mod se One-Click-opsies gestel word.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Beskrywing',
      },
      storage: {
        heading: 'Waar luisteraars gehou word',
        body: "Elke luisteraar is 'n vermoë op die geargiveerde karakter \"{character}\". Die vermoë bevat die bevele, so jy kan hulle in die Joernaal met die volle makroredigeerder wysig. Sy beskrywing bevat die luisteraar se reëls, wat luisteraars ook laat oorleef wanneer die spel gekopieer word. As jy 'n vermoë skrap, word sy luisteraar ook geskrap; 'n vermoë wat met die hand bygevoeg is, verskyn afgeskakel in die kieslys.",
      },
      upgrading: {
        heading: 'Opgradering vanaf weergawe 1',
        points: [
          'Weergawe 1-luisteraars word met die eerste begin omgeskakel en behou hul bevele.',
          "Teks wat net gewone karakters bevat, word gewone teks en ignoreer nou hoof- en kleinletters. Teks wat simbole van gereelde uitdrukkings gebruik, bly 'n gereelde uitdrukking.",
          'Luisteraars met \'n rolresultaat maar sonder ## het vroeër met "not parseable" misluk; hulle gaan nou elke rol in die boodskap na.',
          "Mislukking beteken nou 'n teikenrol sonder suksesse; 'n rol presies op die teiken is 'n sukses.",
          'Weergawe 1 het elke boodskap nagegaan, API-bevele soos !splay fireballsound ingesluit, so omgeskakelde luisteraars gaan elke boodskaptipe na. Luisteraars wat deur weergawes 2.0.0 tot 2.1.0 opgegradeer is, slaan API-bevele oor; die eerste keer dat een by ’n API-bevel sou pas, fluister CRL vir die GM ’n knoppie wat dit regmaak.',
          'Tik !crl allowapi om elke opgegradeerde luisteraar gelyktydig te herstel. Dit noem die luisteraars wat API-bevele oorslaan en vra voordat dit hulle verander.',
          'Die weergawe 1-bevele werk steeds:',
        ],
        colV1: 'Weergawe 1',
        colV2: 'Weergawe 2',
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          'Niks gebeur nie: maak seker Luister is aan en die luisteraar is aan, en gebruik dan die inspekteur om te sien watter filter misluk.',
          "'n Blad se rolle word nie herken nie: inspekteer een; die sjabloonnaam en velde wat dit wys, is waarop jy moet filter.",
          'Beacon-blaaie (soos D&D 2024) het die Experimental Mod-sandbox nodig sodat mods hul rolle kan sien.',
          'Bevele wat @{…} of %{…} gebruik, verloor hulle wanneer hulle in !crl getik word; wysig eerder die vermoë in die Joernaal.',
          'Skadedobbelstene wat as kritiek tel: stel Dobbelstene nagegaan op d20.',
          'Foute word na die API-konsole geskryf met die voorvoegsel "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Tale',
        body: "Kies 'n taal met !crl config language of die Taal-opsie in One-Click. Ondersteunde tale:",
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Inheemse naam',
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
      },
      credits: {
        heading: 'Erkennings',
        original: 'Oorspronklike mod deur',
        maintainer: 'Weergawe 2 deur',
        support: 'Rapporteer probleme op die Roll20-forums of die GitHub-bewaarplek.',
        wiki: 'Weergawe 1-wikibladsy',
      },
    },
    welcome: {
      body: "**Customizable Roll Listener {version}** is geïnstalleer. Dit voer kletsbevele uit wanneer 'n passende gooi of boodskap in die klets verskyn. Maak jou eerste luisteraar met {button}, of maak die Hulp-uitdeelstuk oop.",
    },
    ready: {
      body: '**Customizable Roll Listener {version}** is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandbox begin \'n kort gereed-kaart te sien.',
    },
  };

  const TRANSLATION$l = {
    titles: {
      settings: 'Configuració de CRL',
      languages: 'Tria un idioma',
      help: 'Ordres de CRL',
      confirm: 'Confirma-ho',
      inspect: 'Inspector de CRL',
      listener: 'Oient: {name}',
      listenerCommands: 'Ordres: {name}',
    },
    menu: {
      listening: 'Escolta',
      listeners: 'Oients (es comproven en aquest ordre)',
      noListeners: 'Encara no hi ha oients. Fes clic a Oient nou per crear-ne un.',
      noCommands: 'Encara no hi ha ordres.',
      commandsHint:
        'Separa les línies amb \\\\ quan escriguis ordres al xat. Per a referències @{...} o %{...}, edita l’habilitat al Diari, perquè el xat les substitueix abans que CRL les vegi.',
    },
    buttons: {
      back: 'Enrere',
      change: 'Canvia',
      confirmDelete: 'Sí, esborra’l',
      delete: 'Esborra',
      edit: 'Edita',
      help: 'Ajuda',
      inspect: 'Inspecciona el missatge següent',
      inspectOff: 'Deixa d’inspeccionar',
      new: 'Oient nou',
      openJournal: 'Obre al Diari',
      rebuildJournal: 'Reconstrueix els documents',
      rename: 'Canvia el nom',
      setCommands: 'Defineix les ordres',
      settings: 'Configuració',
      test: 'Prova',
      enable: 'Activa',
      disable: 'Desactiva',
      menu: 'Oients',
      turnOn: 'Escolta activada',
      turnOff: 'Escolta desactivada',
      hideReady: 'Amaga en carregar',
      allowApi: 'Comprova les ordres API',
      allowApiAll: 'Corregeix tots els oients',
      confirmAllowApi: 'Sí, canvia’ls',
    },
    prompts: {
      newName: 'Nom del nou oient',
      name: 'Nom nou',
      target: 'Nom de l’oient',
      commands: 'Ordres - separa les línies amb dues barres inverses',
      templates:
        'Plantilles de tirada separades per espais - none per a cap plantilla - buit per a qualsevol - Inspecciona mostra la plantilla d’una tirada',
      types: 'Tipus de missatge separats per espais - buit per a qualsevol excepte api',
      text: 'Text a cercar - consulta el document d’ajuda - buit per a qualsevol',
      exclude: 'Text que atura l’oient - separa els fragments amb && - buit per a cap',
      regex: 'Com s’ha de llegir el text',
      who: 'Noms d’autors o personatges separats per comes - buit per a tothom',
      players: 'Noms de jugadors separats per comes - buit per a tothom',
      fields:
        'Camps de la plantilla com ara subcategory=Attack && title~sword - buit per a qualsevol',
      results: 'Resultat de la tirada',
      total:
        'Total de la tirada com ara 15 o 19-20 - consulta el document d’ajuda - buit per a qualsevol',
      natural: 'Resultat natural del dau com ara 20 o 1-2 - buit per a qualsevol',
      dice: 'Quins daus miren les comprovacions',
      cooldown: 'Segons d’espera abans de tornar a activar-se - 0 per a cap',
      speaker: 'Envia les ordres com a',
      buttons: 'Estil dels botons',
      hide: 'Amaga als jugadors les ordres dels botons',
    },
    choices: {
      critOrFumble: 'Crític o pifia',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
      none: 'Cap',
      any: 'Qualsevol',
      allButApi: 'Qualsevol (no ordres d’API)',
      plain: 'Text normal',
      regex: 'Expressió regular',
      diceAuto: 'Auto (d20 si se n’han tirat)',
      diceAny: 'Qualsevol dau',
      seconds: '{seconds} s',
      speaker: {
        default: 'Configuració per defecte',
        crl: 'CRL',
        roller: 'Qui tira',
      },
      buttons: {
        roll20: 'Roll20 (rosa)',
        crl: 'CRL (fosc)',
      },
    },
    results: {
      crit: 'Crític',
      fumble: 'Pifia',
      success: 'Èxit',
      fail: 'Fracàs',
    },
    fields: {
      enabled: 'Activat',
      templates: 'Plantilles de tirada',
      types: 'Tipus de missatge',
      text: 'Text',
      exclude: 'Text exclòs',
      regex: 'El text és',
      who: 'Autors / personatges',
      players: 'Jugadors',
      fields: 'Camps de la plantilla',
      results: 'Resultat de la tirada',
      total: 'Total de la tirada',
      natural: 'Dau natural',
      dice: 'Daus comprovats',
      cooldown: 'Temps de recàrrega',
      stop: 'Atura’t després d’aquest',
      speaker: 'Envia com a',
      buttons: 'Estil dels botons',
      hide: 'Amaga les ordres dels botons',
      commands: 'Ordres',
    },
    settings: {
      enabled: {
        label: 'Escolta',
        desc: 'Activa o desactiva tots els oients alhora.',
      },
      speaker: {
        label: 'Envia les ordres com a',
        desc: 'Com s’envien les ordres dels oients, llevat que un oient indiqui el contrari: com a CRL, o com el personatge (o jugador) el missatge del qual l’ha activat.',
      },
      buttonStyle: {
        label: 'Estil dels botons',
        desc: 'Aspecte dels botons [label](!command) a les ordres dels oients, llevat que un oient indiqui el contrari: el rosa propi de Roll20 o l’estil fosc de CRL.',
      },
      hideButtonCommands: {
        label: 'Amaga les ordres dels botons',
        desc: 'Amaga als jugadors l’ordre d’un botó i qualsevol total de dany que contingui. Els xiuxiueigs al DJ no canvien.',
      },
      listenToMods: {
        label: 'Escolta altres mods',
        desc: 'Si el xat enviat per altres mods pot activar oients. CRL mai no reacciona als seus propis missatges.',
      },
      language: {
        label: 'Idioma',
        desc: 'Idioma dels menús, missatges i documents.',
      },
      showReadyMessage: {
        label: 'Mostra el missatge «a punt» en carregar',
        desc: "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
      },
    },
    inspect: {
      type: 'Tipus',
      who: 'Autor',
      character: 'Personatge',
      player: 'Jugador',
      template: 'Plantilla de tirada',
      keys: 'Propietats del missatge',
      extras: 'Dades addicionals del missatge',
      fields: 'Camps de la plantilla',
      rolls: 'Tirades',
      dice: 'daus',
      table: 'taula',
      target: 'té un objectiu d’èxit',
      notKept: 'el full no la conserva, així que no es comprova',
      crit: 'crític',
      fumble: 'pifia',
      text: 'Text (tal com el llegeixen els oients)',
      raw: 'Contingut en brut',
      listeners: 'Oients',
      matched: 's’activaria: {result}',
      reasons: {
        disabled: 'desactivat',
        type: 'el tipus de missatge no coincideix',
        template: 'la plantilla de tirada no coincideix',
        who: 'l’autor o el personatge no coincideix',
        player: 'el jugador no coincideix',
        field: 'el camp de la plantilla no coincideix',
        text: 'no s’ha trobat el text',
        exclude: 's’ha trobat text exclòs',
        roll: 'cap tirada no compleix les condicions de tirada',
      },
    },
    messages: {
      upgraded:
        'Actualitzat des de la versió 1. S’han convertit {count} oient(s) i se n’han conservat les ordres.',
      restored: 'S’han restaurat {count} oient(s) des del personatge magatzem.',
      adopted:
        'S’han trobat {count} habilitat(s) al personatge magatzem sense regles d’oient. S’han afegit desactivades; configura-les des del menú.',
      removed: 'S’han eliminat {count} oient(s) l’habilitat dels quals s’havia esborrat.',
      listeningOff: 'L’escolta està desactivada. Escriu !crl on per activar-la.',
      readyHint:
        '{count} oient(s). Escriu !crl per al menú o !crl help per veure totes les ordres.',
      apiSkipped:
        'L’oient "{name}" coincidiria amb aquesta ordre API, però omet les ordres API. Els oients de la versió 1 les comprovaven; les actualitzacions anteriors a la 2.2.0 ho van perdre.',
      confirmAllowApi:
        '{count} oient(s) ometen les ordres API: {names}. Vols que tots comprovin les ordres API, com feien els oients de la versió 1? Els oients creats a la versió 2 també ometen les ordres API, així que continua només si cadascun d’aquests ha de reaccionar a ordres com ara !splay.',
      allowApiDone: '{count} oient(s) ara comproven les ordres API.',
      allowApiNone: 'Tots els oients ja comproven les ordres API.',
      loopStopped:
        'L’oient "{name}" s’ha activat massa vegades en poc temps, probablement perquè les seves ordres el tornen a activar, així que s’ha desactivat.',
      noCommands: 'L’oient "{name}" no té ordres per executar.',
      tested: 'S’han executat les ordres de "{name}" ({count} missatge(s)).',
      confirmDelete: 'Vols esborrar l’oient "{name}" i les seves ordres? No es pot desfer.',
      deleted: 'S’ha esborrat l’oient "{name}".',
      inspectOn: 'S’inspeccionarà el missatge següent del xat i se’t xiuxiuejarà el resultat.',
      inspectOff: 'S’ha desactivat l’inspector.',
      journalRebuilt: 'S’han reconstruït els documents "{help}" i "{deck}".',
    },
    errors: {
      gmOnly: 'Només un DJ pot fer servir les ordres de Customizable Roll Listener.',
      unexpected: 'Alguna cosa ha anat malament: {message}',
      unknownCommand: 'Ordre desconeguda "{command}".',
      badOption: 'Opció desconeguda --{option}.',
      notFound: 'No hi ha cap oient anomenat "{name}".',
      nameRequired: 'Indica el nom d’un oient.',
      nameInvalid: 'No es pot fer servir el nom "{name}".',
      nameTaken: 'Ja hi ha un oient anomenat "{name}".',
      badOnOff: 'El valor "{value}" no és vàlid per a --{option}.',
      badType: 'Tipus de missatge desconegut(s): {value}.',
      badRegex: 'L’expressió regular "{term}" no és vàlida: {error}',
      tooManyTerms: 'Un oient pot cercar com a màxim {max} fragments de text.',
      badField: 'No es pot llegir la condició de camp de plantilla "{term}".',
      tooManyFields: 'Un oient pot comprovar com a màxim {max} camps de la plantilla.',
      badResult: 'Resultat(s) de tirada desconegut(s): {value}.',
      badComparison: 'El valor "{value}" no és vàlid per a --{option}.',
      badDice: 'El valor "{value}" no és vàlid per a --dice.',
      badCooldown: 'El valor "{value}" no és vàlid per a --cooldown.',
      badSpeaker: 'El valor "{value}" no és vàlid per a --speaker.',
      badButtons: 'El valor "{value}" no és vàlid per a --buttons.',
      badHide: 'El valor "{value}" no és vàlid per a --hide.',
      buttonGone: 'Aquest botó és massa antic per fer-lo servir.',
      noStore: 'No s’ha pogut crear el personatge magatzem.',
      badSetting: 'Paràmetre desconegut "{key}".',
      badSettingValue: 'El valor "{value}" no és vàlid per a {key}.',
    },
    hints: {
      gmOnly: 'Demana al teu DJ que et configuri els oients.',
      unknownCommand: 'Escriu !crl help per veure totes les ordres.',
      badOption:
        'Les opcions són --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name i --commands.',
      notFound: 'Escriu !crl per veure la llista d’oients.',
      nameInvalid:
        'Fes servir fins a {max} caràcters, sense aquests: | { } [ ] \\ @ % # ? ~ o "--", i no comencis amb "-".',
      badOnOff: 'Fes servir on o off.',
      badField:
        'Fes servir un nom de camp, després = (és), != (no és), ~ (conté) o !~ (no conté), i després el valor, com ara subcategory=Attack. Inspecciona mostra els camps d’una tirada.',
      badType: 'Els tipus de missatge són: {types}.',
      badResult: 'Fes servir crit, fumble, success o fail.',
      badComparison:
        'Fes servir un nombre, una comparació com ara >=15 o <3, o un interval com ara 19-20.',
      badDice: 'Fes servir auto, any o una mida de dau com ara 20 o d20.',
      badCooldown: 'Fes servir un nombre enter de segons de 0 a 3600.',
      badSpeaker: 'Fes servir default, crl o roller.',
      badButtons: 'Fes servir default, roll20 o crl.',
      badHide: 'Fes servir default, on o off.',
      buttonGone:
        'CRL desa els últims {count} botons amagats. Torna a fer la tirada per obtenir-ne un de nou.',
      badSetting: 'Els paràmetres són: {keys}.',
      noStore: 'Revisa si hi ha errors a la consola de l’API i després reinicia el sandbox.',
    },
    help: {
      menu: 'Mostra la llista d’oients.',
      new: 'Crea un oient. Les opcions es poden afegir de seguida.',
      show: 'Mostra un oient i la seva configuració, amb botons per canviar-la.',
      edit: 'Canvia un oient. Deixa un filtre buit (o fes servir -) per esborrar-lo.',
      commands:
        'Substitueix les ordres d’un oient. S’utilitza tot el que hi ha després de --commands, així que posa-ho al final.',
      enable: 'Activa o desactiva un oient.',
      move: 'Mou un oient abans o després en l’ordre en què es comproven els oients.',
      test: 'Executa ara les ordres d’un oient, com si s’hagués tret un 20 natural.',
      delete: 'Esborra un oient i les seves ordres (primer ho pregunta).',
      allowApi:
        'Fa que tots els oients que ometen les ordres API les comprovin, com feien els oients de la versió 1 (primer ho pregunta).',
      inspect: 'Xiuxiueja un desglossament del missatge següent del xat i quins oients activaria.',
      inspectOff: 'Deixa d’esperar un missatge per inspeccionar.',
      onOff: 'Activa o desactiva tota l’escolta.',
      config: 'Mostra o canvia la configuració global.',
      journal: 'Reconstrueix els documents d’Ajuda i del Tauler d’ordres.',
      help: 'Mostra aquesta llista.',
      optionsTitle: 'Opcions',
      options:
        'Opcions: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name i --commands. Es poden fer servir noms en lloc d’ID.',
      placeholders:
        'Les ordres poden fer servir ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} i ${field:name}.',
      handouts: 'El document "{help}" ho explica tot; el document "{deck}" té botons.',
    },
    store: {
      bio: 'Aquest personatge pertany al mod Customizable Roll Listener. Cada habilitat és un oient: l’habilitat conté les ordres que s’executen i la seva descripció conté les regles de l’oient.',
      bioHelp:
        'Pots editar les ordres aquí. Canvia les regles amb !crl o des del document Tauler d’ordres (Command Deck al Diari). Si esborres una habilitat, també n’esborres l’oient.',
    },
    deck: {
      subtitle: 'Tauler d’ordres',
      listeners: 'Oients',
      listenersDesc: 'Consulta, crea, canvia i prova oients.',
      listening: 'Escolta',
      listeningDesc: 'Activa o desactiva tots els oients alhora.',
      tools: 'Eines',
      toolsDesc:
        'Inspecciona un missatge del xat, canvia la configuració, reconstrueix els documents o llegeix l’ajuda.',
      footer:
        'Totes les ordres són només per al DJ. Consulta el document "{help}" per a més detalls.',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Escolta els daus, escolta l’acció',
      footer: 'Els botons de totes les ordres són al document "{deck}".',
      overview: {
        heading: 'Visió general',
        body: 'Customizable Roll Listener (CRL) vigila el xat i executa les ordres que triïs quan un missatge coincideix amb un oient. Un oient pot mirar la plantilla de tirada, el text, qui ha enviat el missatge i les tirades que conté: crítics, pifies, èxits, fracassos, totals i resultats naturals dels daus. Les ordres poden ser qualsevol cosa que puguis escriure al xat, incloses les ordres d’altres mods, de manera que CRL pot reproduir sons, tirar en taules, publicar emotes, aplicar marcadors d’estat i molt més.',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Escriu !crl al xat (o fes clic a Oients al document Tauler d’ordres, Command Deck al Diari).',
          'Fes clic a Oient nou i posa-li un nom, com ara So de crític.',
          'Fes clic a Canvia al costat de Resultat de la tirada i tria Crític.',
          'Fes clic a Defineix les ordres i introdueix què s’ha d’executar, per exemple !roll20AM --audio,play|Crit.',
          'Fes clic a Prova per comprovar les ordres i després fes una tirada d’atac. Fes servir Inspecciona el missatge següent si no s’activa.',
        ],
      },
      examples: {
        heading: 'Exemples',
        points: [
          'So en qualsevol crític, des de qualsevol full: --results crit',
          'Taula de pifies amb un 1 natural a la plantilla d’atac de D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reacciona al resultat d’una taula aleatòria: --text Combat',
          'Només per a un personatge: --who Alice',
          'Un total de 20 o més a la primera tirada en línia d’una tirada de "Strength": --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new So de crític --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Pifia --natural 1 --dice 20 --commands /em fa una pifia! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrador --results crit fumble --speaker crl --commands /desc ${who} ha tret un ${result}!',
        ],
      },
      matching: {
        heading: 'Què comprova un oient',
        points: [
          'Un oient s’activa quan coincideixen tots els filtres que té. Els filtres buits coincideixen amb tot.',
          'Plantilles de tirada: el nom de la plantilla, com ara atkdmg o simple. "none" coincideix amb els missatges sense plantilla. Diversos noms volen dir qualsevol d’ells.',
          'Tipus de missatge: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (fulls Beacon) i api. Si és buit, es comproven tots els tipus excepte les ordres api.',
          'Text: un o més fragments de text, separats per &&, que han d’aparèixer tots. No es distingeix entre majúscules i minúscules. El text també es troba als totals de tirada i als resultats de taules aleatòries, i al contingut en brut del missatge, que Inspecciona mostra a Contingut en brut: en una targeta de Beacon, és el seu HTML.',
          '## al text representa una tirada en línia; aleshores les comprovacions de tirada només miren les tirades que s’hi troben. Sense ##, es comprova cada tirada del missatge.',
          'El text pot ser una expressió regular en lloc de text normal (--regex on).',
          'Text exclòs: fragments de text, separats per &&, que aturen l’oient quan n’apareix qualsevol, com ara --text sword --exclude dagger. Es cerquen com el text i es llegeixen com a expressions regulars amb --regex on.',
          'Autors / personatges: el nom que es mostra al xat, o el nom del personatge a la plantilla de tirada. Jugadors: el nom visible del jugador.',
          'Camps de la plantilla: condicions sobre els camps que llista Inspecciona, com ara subcategory=Attack o title~sword, separades per &&. = i != comparen el valor sencer, ~ i !~ hi busquen text, i no es distingeix entre majúscules i minúscules. Un camp que falta compta com a buit. Fes-lo servir en lloc de --text quan vulguis un sol camp, perquè --text també cerca a l’HTML ocult d’una targeta de Beacon.',
        ],
      },
      templates: {
        heading: 'Noms de plantilles de tirada',
        points: [
          'Una plantilla de tirada és el disseny que fa servir un full per a les seves targetes de tirada. El seu nom és la part que va després de template: en una macro, així que &{template:atkdmg} és la plantilla atkdmg. Cada full té els seus propis noms.',
          'La manera més ràpida de trobar un nom: fes clic a Inspecciona el missatge següent, fes la tirada des del full i llegeix la línia Plantilla de tirada que CRL et xiuxiueja.',
          'També pots llegir el nom a la macro d’un botó del full, o al codi font del full a GitHub, on cada plantilla és un <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Plantilles dels fulls més habituals:',
        ],
        colSheet: 'Full',
        colNames: 'Noms de plantilla',
        anyGame: 'Qualsevol joc (integrat)',
        links: 'Més informació sobre les plantilles de tirada:',
        builtIn: 'Roll20: plantilles de tirada integrades',
        dnd5e2014: 'Roll20: plantilles de tirada de D&D 5e (2014)',
        sheets: 'Codi font dels fulls de personatge de Roll20',
      },
      rolls: {
        heading: 'Comprovacions de tirada',
        points: [
          'Resultat de la tirada: crític (la cara més alta del dau, o l’interval cs), pifia (un 1, o l’interval cf), èxit (almenys un dau assoleix l’objectiu escrit a la tirada, com ara 1d20>15 o la reserva de daus 5d6>4), fracàs (una tirada amb objectiu i cap èxit). Diversos resultats volen dir qualsevol d’ells.',
          'L’èxit i el fracàs només funcionen amb tirades que porten el seu propi objectiu. Els atacs, les tirades de salvació i les proves dels fulls de D&D són tirades simples com ara 1d20+5, perquè el full no coneix ni la CA ni la CD, així que mai no són un èxit ni un fracàs. Per reaccionar quan s’assoleix una CA o una CD, fes servir Total de la tirada, com ara >=15.',
          'Total de la tirada: un nombre, una comparació com ara >=15, o un interval com ara 19-20.',
          'Dau natural: la cara en què ha caigut un dau, com ara 20, o <=2.',
          'Daus comprovats: auto només mira els d20 quan se n’ha tirat un, de manera que els daus de dany que treuen la cara més alta no compten com a crítics. Tria Qualsevol dau, o una mida com ara d100, per canviar-ho.',
          'Els daus descartats (avantatge i desavantatge) i els daus tornats a tirar s’ignoren.',
          'El full D&D 5E by Roll20 (2014) sempre tira dos d20 (r1 i r2). CRL comprova el que el full conserva: r1 en una tirada normal, el més alt amb avantatge i el més baix amb desavantatge. Quan el full està configurat per tirar sempre amb avantatge, mostra tots dos i el jugador tria, així que CRL comprova tots dos. Un oient amb r2=## al text continua comprovant r2.',
          'Un oient s’activa quan almenys una tirada compleix totes les comprovacions de tirada.',
        ],
      },
      commands: {
        heading: 'Ordres de xat',
        intro:
          'Totes les ordres són només per al DJ. Un oient es pot indicar pel seu nom o pel seu ID.',
        mods: 'Altres mods, com ara ScriptCards, també poden enviar aquestes ordres. Les seves respostes es xiuxiuegen al DJ.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      options: {
        heading: 'Opcions dels oients',
        intro:
          'Afegeix-les a !crl new o !crl edit. Deixa un filtre buit, o fes servir -, per esborrar-lo. --commands ha d’anar al final.',
        colOption: 'Opció',
        colDesc: 'Significat',
        templates:
          'Noms de plantilles de tirada, separats per espais. none = cap plantilla. Consulta Noms de plantilles de tirada més amunt.',
        types: 'Tipus de missatge, separats per espais: {types}.',
        text: 'Text a cercar. Separa els fragments amb &&. ## marca una tirada en línia.',
        exclude:
          'Text que atura l’oient: si apareix qualsevol fragment, no s’activa. Separa els fragments amb &&. Es cerca com --text.',
        regex: 'on per llegir el text com a expressions regulars, off per a text normal.',
        who: 'Noms d’autors o personatges, separats per comes.',
        players: 'Noms visibles dels jugadors, separats per comes.',
        fields:
          'Condicions sobre camps de la plantilla, separades per &&: name=value (és), name!=value (no és), name~text (conté), name!~text (no conté). Amb --regex on, ~ llegeix una expressió regular.',
        results:
          'crit, fumble, success i/o fail. success i fail necessiten un objectiu a la tirada, com ara 1d20>15.',
        total: 'Total de la tirada: 15, >=15, <5 o 19-20.',
        natural: 'Cara natural del dau: 20, <=2 o 19-20.',
        dice: 'auto, any o una mida de dau com ara 20.',
        cooldown: 'Segons abans que l’oient es pugui tornar a activar.',
        stop: 'on per deixar de comprovar els oients posteriors un cop aquest s’activa.',
        speaker: 'default, crl o roller.',
        buttons: 'Aspecte dels botons [label](!command): default, roll20 (rosa) o crl (fosc).',
        hide: 'on per amagar als jugadors les ordres dels botons, off per deixar-les a la vista, o default.',
        enabled: 'on o off.',
        name: 'Canvia el nom de l’oient.',
        commands: 'Les ordres a executar. Separa les línies amb \\\\.',
      },
      placeholders: {
        heading: 'Variables',
        intro: 'Se substitueixen a les ordres d’un oient quan s’activa.',
        colName: 'Variable',
        colDesc: 'Se substitueix per',
        who: 'El nom que es mostra al xat.',
        character:
          'El nom del personatge de la plantilla de tirada, o el nom que es mostra al xat.',
        characterid:
          'L’ID del personatge que ha tirat, per a quan hi ha personatges amb el mateix nom. És buit quan el full només dona un nom i podria correspondre a més d’un personatge.',
        player: 'El nom visible del jugador.',
        playerid: 'L’ID del jugador que ha tirat. És buit quan la tirada l’ha fet un altre mod.',
        rollid:
          'Un codi que és nou cada vegada que s’activa l’oient, i el mateix a totes les seves ordres. SmartAoE el fa servir per acceptar només el primer clic.',
        template: 'El nom de la plantilla de tirada.',
        total: 'El total de la tirada que ha coincidit (o de la primera tirada).',
        natural: 'El d20 natural (o el primer dau) d’aquella tirada.',
        result: 'crit, fumble, success o fail, quan se n’ha demanat un.',
        expression: 'L’expressió de la tirada, com ara 1d20+5.',
        table: 'Resultats de taules aleatòries d’aquella tirada.',
        listener: 'El nom de l’oient.',
        field:
          'Un camp de la plantilla de tirada, com ara ${field:rname} (les tirades en línia es mostren com els seus totals).',
      },
      running: {
        heading: 'Com s’executen les ordres',
        points: [
          'Cada línia s’envia com un missatge de xat independent, excepte que un bloc {{ … }} repartit en diverses línies (una plantilla de tirada o un script de ScriptCards) es manté junt.',
          'Les ordres s’envien com a CRL, o com el personatge que ha tirat, segons el que s’hagi definit per a cada oient o a la configuració. Els altres mods veuen les ordres enviades per CRL com si vinguessin de l’API.',
          'Les ordres poden fer servir tirades en línia, plantilles de tirada, @{Character|attribute} i %{Character|ability}. Les referències a fitxes seleccionades (@{selected|…}) i les consultes (?{…}) no funcionen, perquè no hi ha ningú a qui preguntar.',
          'Els botons s’escriuen [label](!command). Estil dels botons els mostra amb el rosa de Roll20 o amb l’estil fosc de CRL.',
          'Amaga les ordres dels botons impedeix que els jugadors llegeixin què fa un botó: el botó només porta un codi i CRL desa l’ordre. L’etiqueta es continua veient, així que no hi posis ${total} si vols mantenir el total en secret. La tirada del mateix full no canvia. Les consultes, @{selected|…} i @{target|…} continuen funcionant a l’ordre si s’escriuen amb &#64; en lloc de @ i &#63; en lloc de ?.',
          'CRL envia ell mateix les ordres amagades, així que els altres mods les veuen com si vinguessin de l’API i no del jugador. Per a SmartAoE, afegeix-hi --selectedID|${characterid} --playerID|${playerid}.',
          'Quan el jugador i el DJ reben un botó cadascun, tots dos funcionen. Per a SmartAoE 1.5.0 o posterior, afegeix --once|${rollid} a tots dos: el primer clic col·loca l’efecte, i a qui faci clic més tard se li diu que el botó ja no està disponible.',
          'Quan el jugador que ha tirat és un DJ, s’omet un xiuxiueig a aquest jugador si un xiuxiueig a gm diu el mateix o té els mateixos botons.',
          'Els oients es comproven en ordre. Un oient amb Atura’t després d’aquest activat impedeix que els oients posteriors s’activin amb el mateix missatge.',
          'Un temps de recàrrega impedeix que un oient es torni a activar durant aquests segons.',
          'CRL ignora els seus propis missatges. Si un oient encara s’activa més de 20 vegades en 10 segons, es desactiva i s’avisa el DJ.',
        ],
      },
      inspector: {
        heading: 'L’inspector',
        points: [
          'Fes clic a Inspecciona el missatge següent i després fes la tirada. CRL et xiuxiueja el que ha vist: el tipus de missatge, l’autor, el personatge, la plantilla i els seus camps, cada tirada amb els seus daus, el text que cerquen els oients, el contingut en brut (el missatge tal com l’ha enviat Roll20, amb les imatges incrustades escurçades, on --text també cerca) i per què cada oient s’ha activat o no.',
          'Fes-lo servir per trobar el nom de la plantilla d’un full, o per veure què envia un full Beacon (com ara D&D 2024).',
          'Els fulls Beacon publiquen targetes de tirada en lloc de plantilles de tirada. CRL les llegeix: la plantilla és la primera classe de la targeta (dnd-2024 per a D&D 2024), el personatge, el títol (com ara prova de Destresa) i la subcategoria es converteixen en camps, i cada tirada del desglossament és una tirada, de manera que funcionen les comprovacions de crític, pifia, total i dau natural.',
        ],
      },
      settings: {
        heading: 'Configuració',
        intro:
          'Canvia-ho amb !crl config o el botó Configuració. Alguns paràmetres també es poden definir a les opcions One-Click del mod.',
        colKey: 'Paràmetre',
        colName: 'Nom',
        colDesc: 'Descripció',
      },
      storage: {
        heading: 'On es desen els oients',
        body: 'Cada oient és una habilitat del personatge arxivat "{character}". L’habilitat conté les ordres, de manera que les pots editar al Diari amb l’editor de macros complet. La seva descripció conté les regles de l’oient, cosa que també permet que els oients sobrevisquin quan es copia la partida. Si esborres una habilitat, també n’esborres l’oient; una habilitat afegida a mà apareix desactivada al menú.',
      },
      upgrading: {
        heading: 'Actualització des de la versió 1',
        points: [
          'Els oients de la versió 1 es converteixen en el primer inici i conserven les seves ordres.',
          'El text que només conté caràcters normals passa a ser text normal i ara no distingeix entre majúscules i minúscules. El text que fa servir símbols d’expressions regulars continua sent una expressió regular.',
          'Els oients amb un resultat de tirada però sense ## fallaven amb "not parseable"; ara comproven cada tirada del missatge.',
          'Fracàs ara vol dir una tirada amb objectiu sense cap èxit; una tirada exactament igual a l’objectiu és un èxit.',
          'La versió 1 comprovava tots els missatges, incloses ordres API com !splay fireballsound, així que els oients convertits comproven tots els tipus de missatge. Els oients actualitzats per les versions 2.0.0 a 2.1.0 ometen les ordres API; la primera vegada que un hauria coincidit amb una ordre API, CRL xiuxiueja al DJ un botó que ho arregla.',
          'Per corregir tots els oients actualitzats alhora, escriu !crl allowapi. Mostra els oients que ometen les ordres API i pregunta abans de canviar-los.',
          'Les ordres de la versió 1 encara funcionen:',
        ],
        colV1: 'Versió 1',
        colV2: 'Versió 2',
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          'No passa res: comprova que l’Escolta està activada i que l’oient està activat, i després fes servir l’inspector per veure quin filtre falla.',
          'No es reconeixen les tirades d’un full: inspecciona’n una; el nom de la plantilla i els camps que mostra són el que cal filtrar.',
          'Els fulls Beacon (com ara D&D 2024) necessiten el sandbox Experimental Mod perquè els mods en vegin les tirades.',
          'Les ordres que fan servir @{…} o %{…} les perden quan s’escriuen a !crl; edita l’habilitat al Diari.',
          'Daus de dany comptats com a crítics: posa Daus comprovats a d20.',
          'Els errors s’escriuen a la consola de l’API amb el prefix "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: 'Tria un idioma amb !crl config language o l’opció Language de One-Click. Idiomes disponibles:',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom natiu',
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Mod original de',
        maintainer: 'Versió 2 de',
        support: 'Informa dels problemes als fòrums de Roll20 o al repositori de GitHub.',
        wiki: 'Pàgina wiki de la versió 1',
      },
    },
    welcome: {
      body: "**Customizable Roll Listener {version}** està instal·lat. Executa ordres de xat quan apareix al xat una tirada o un missatge que hi coincideix. Crea el primer oient amb {button}, o obre el document d'ajuda.",
    },
    ready: {
      body: '**Customizable Roll Listener {version}** està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
  };

  const TRANSLATION$k = {
    titles: {
      settings: 'CRL 設定',
      languages: '選擇語言',
      help: 'CRL 指令',
      confirm: '請確認',
      inspect: 'CRL 檢查器',
      listener: '監聽器：{name}',
      listenerCommands: '指令：{name}',
    },
    menu: {
      listening: '監聽',
      listeners: '監聽器（依此順序檢查）',
      noListeners: '尚無監聽器。點選「新增監聽器」來建立一個。',
      noCommands: '尚無指令。',
      commandsHint:
        '在聊天中輸入指令時，請用 \\\\ 分隔各行。若要使用 @{...} 或 %{...} 參照，請改在日誌（Journal）中編輯能力，因為聊天會在 CRL 看到之前就把它們替換掉。',
    },
    buttons: {
      back: '返回',
      change: '變更',
      confirmDelete: '是，刪除',
      delete: '刪除',
      edit: '編輯',
      help: '說明',
      inspect: '檢查下一則訊息',
      inspectOff: '停止檢查',
      new: '新增監聽器',
      openJournal: '在日誌中開啟',
      rebuildJournal: '重建講義',
      rename: '重新命名',
      setCommands: '設定指令',
      settings: '設定',
      test: '測試',
      enable: '開啟',
      disable: '關閉',
      menu: '監聽器',
      turnOn: '開啟監聽',
      turnOff: '關閉監聽',
      hideReady: '載入時隱藏',
      allowApi: '檢查 API 指令',
      allowApiAll: '修正所有監聽器',
      confirmAllowApi: '是，變更',
    },
    prompts: {
      newName: '新監聽器的名稱',
      name: '新名稱',
      target: '監聽器名稱',
      commands: '指令 - 用兩個反斜線分隔各行',
      templates:
        '擲骰模板，以空格分隔 - none 表示無模板 - 留空表示任何模板 - 「檢查」可顯示擲骰所用的模板',
      types: '訊息類型，以空格分隔 - 留空表示除 api 外的任何類型',
      text: '要尋找的文字 - 請見說明講義 - 留空表示任何文字',
      exclude: '會讓監聽器停止的文字 - 用 && 分隔各段 - 留空表示無',
      regex: '如何解讀文字',
      who: '發言者或角色名稱，以逗號分隔 - 留空表示任何人',
      players: '玩家名稱，以逗號分隔 - 留空表示任何人',
      fields: '模板欄位，例如 subcategory=Attack && title~sword - 留空表示任何值',
      results: '擲骰結果',
      total: '擲骰總值，例如 15 或 19-20 - 請見說明講義 - 留空表示任何值',
      natural: '原始骰值，例如 20 或 1-2 - 留空表示任何值',
      dice: '檢查要看哪些骰子',
      cooldown: '再次觸發前要等待的秒數 - 0 表示不等待',
      speaker: '指令發送身分',
      buttons: '按鈕樣式',
      hide: '對玩家隱藏按鈕指令',
    },

    choices: {
      critOrFumble: '爆擊或大失敗',
    },
    values: {
      on: '開',
      off: '關',
      none: '無',
      any: '任何',
      allButApi: '任何（API 指令除外）',
      plain: '純文字',
      regex: '正規表達式',
      diceAuto: '自動（有擲 d20 時看 d20）',
      diceAny: '任何骰子',
      seconds: '{seconds} 秒',
      speaker: {
        default: '預設設定',
        crl: 'CRL',
        roller: '擲骰者',
      },
      buttons: {
        roll20: 'Roll20（粉紅）',
        crl: 'CRL（深色）',
      },
    },
    results: {
      crit: '爆擊',
      fumble: '大失敗',
      success: '成功',
      fail: '失敗',
    },
    fields: {
      enabled: '開啟',
      templates: '擲骰模板',
      types: '訊息類型',
      text: '文字',
      exclude: '排除的文字',
      regex: '文字類型',
      who: '發言者／角色',
      players: '玩家',
      fields: '模板欄位',
      results: '擲骰結果',
      total: '擲骰總值',
      natural: '原始骰值',
      dice: '檢查的骰子',
      cooldown: '冷卻時間',
      stop: '觸發後停止',
      speaker: '發送身分',
      buttons: '按鈕樣式',
      hide: '隱藏按鈕指令',
      commands: '指令',
    },
    settings: {
      enabled: {
        label: '監聽',
        desc: '一次開啟或關閉所有監聽器。',
      },
      speaker: {
        label: '指令發送身分',
        desc: '監聽器指令以誰的身分發送（除非監聽器另有設定）：CRL，或觸發它的訊息所屬的角色（或玩家）。',
      },
      buttonStyle: {
        label: '按鈕樣式',
        desc: '監聽器指令中 [label](!command) 按鈕的外觀（除非監聽器另有設定）：Roll20 原本的粉紅色，或 CRL 的深色樣式。',
      },
      hideButtonCommands: {
        label: '隱藏按鈕指令',
        desc: '不讓玩家看到按鈕背後的指令，以及其中的傷害總值。給 GM 的密語不受影響。',
      },
      listenToMods: {
        label: '監聽其他模組',
        desc: '其他模組發送的聊天訊息是否能觸發監聽器。CRL 永遠不會回應自己的訊息。',
      },
      language: {
        label: '語言',
        desc: '選單、訊息和講義使用的語言。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
      },
    },
    inspect: {
      type: '類型',
      who: '發言者',
      character: '角色',
      player: '玩家',
      template: '擲骰模板',
      keys: '訊息屬性',
      extras: '額外訊息資料',
      fields: '模板欄位',
      rolls: '擲骰',
      dice: '骰子',
      table: '表格',
      target: '有成功目標值',
      notKept: '角色卡未採用，因此不檢查',
      crit: '爆擊',
      fumble: '大失敗',
      text: '文字（監聽器讀取的樣子）',
      raw: '原始內容',
      listeners: '監聽器',
      matched: '會觸發：{result}',
      reasons: {
        disabled: '已關閉',
        type: '訊息類型不符',
        template: '擲骰模板不符',
        who: '發言者或角色不符',
        player: '玩家不符',
        field: '模板欄位不符',
        text: '找不到文字',
        exclude: '找到排除的文字',
        roll: '沒有擲骰符合擲骰條件',
      },
    },
    messages: {
      upgraded: '已從第 1 版升級。已轉換 {count} 個監聽器，並保留其指令。',
      restored: '已從儲存角色還原 {count} 個監聽器。',
      adopted:
        '在儲存角色上找到 {count} 個沒有監聽器規則的能力。它們已以關閉狀態加入；請從選單設定。',
      removed: '已移除 {count} 個能力已被刪除的監聽器。',
      listeningOff: '監聽已關閉。輸入 !crl on 即可開啟。',
      readyHint: '{count} 個監聽器。輸入 !crl 開啟選單，或輸入 !crl help 查看所有指令。',
      apiSkipped:
        '監聽器「{name}」會符合這個 API 指令，但它設定為略過 API 指令。第 1 版的監聽器會檢查這些指令；2.2.0 之前的升級遺失了這個行為。',
      confirmAllowApi:
        '有 {count} 個監聽器會略過 API 指令：{names}。要讓它們全部像第 1 版的監聽器一樣檢查 API 指令嗎？在第 2 版建立的監聽器也會略過 API 指令，因此只有在每個監聽器都應回應 !splay 這類指令時才繼續。',
      allowApiDone: '現在有 {count} 個監聽器會檢查 API 指令。',
      allowApiNone: '所有監聽器都已檢查 API 指令。',
      loopStopped:
        '監聽器「{name}」在短時間內觸發太多次，可能是它的指令又觸發了自己，因此已將它關閉。',
      noCommands: '監聽器「{name}」沒有可執行的指令。',
      tested: '已執行「{name}」的指令（{count} 則訊息）。',
      confirmDelete: '要刪除監聽器「{name}」及其指令嗎？此操作無法復原。',
      deleted: '已刪除監聽器「{name}」。',
      inspectOn: '將檢查下一則聊天訊息，並把結果密語給你。',
      inspectOff: '檢查器已關閉。',
      journalRebuilt: '已重建「{help}」和「{deck}」講義。',
    },
    errors: {
      gmOnly: '只有 GM 能使用 Customizable Roll Listener 的指令。',
      unexpected: '發生錯誤：{message}',
      unknownCommand: '未知的指令「{command}」。',
      badOption: '未知的選項 --{option}。',
      notFound: '沒有名為「{name}」的監聽器。',
      nameRequired: '請提供監聽器名稱。',
      nameInvalid: '無法使用名稱「{name}」。',
      nameTaken: '已經有名為「{name}」的監聽器。',
      badOnOff: '值「{value}」不適用於 --{option}。',
      badType: '未知的訊息類型：{value}。',
      badRegex: '正規表達式「{term}」無效：{error}',
      tooManyTerms: '一個監聽器最多只能尋找 {max} 段文字。',
      badField: '無法讀取模板欄位條件「{term}」。',
      tooManyFields: '一個監聽器最多只能檢查 {max} 個模板欄位。',
      badResult: '未知的擲骰結果：{value}。',
      badComparison: '值「{value}」不適用於 --{option}。',
      badDice: '值「{value}」不適用於 --dice。',
      badCooldown: '值「{value}」不適用於 --cooldown。',
      badSpeaker: '值「{value}」不適用於 --speaker。',
      badButtons: '值「{value}」不適用於 --buttons。',
      badHide: '值「{value}」不適用於 --hide。',
      buttonGone: '這個按鈕太舊，已無法使用。',
      noStore: '無法建立儲存角色。',
      badSetting: '未知的設定「{key}」。',
      badSettingValue: '值「{value}」不適用於 {key}。',
    },
    hints: {
      gmOnly: '請 GM 幫你設定監聽器。',
      unknownCommand: '輸入 !crl help 查看所有指令。',
      badOption:
        '可用選項：--templates、--types、--text、--exclude、--regex、--who、--players、--fields、--results、--total、--natural、--dice、--cooldown、--stop、--speaker、--buttons、--hide、--enabled、--name 和 --commands。',
      notFound: '輸入 !crl 查看監聽器列表。',
      nameInvalid:
        '最多使用 {max} 個字元，不可包含以下字元：| { } [ ] \\ @ % # ? ~ 或 "--"，且不可以 "-" 開頭。',
      badOnOff: '請使用 on 或 off。',
      badField:
        '請先寫欄位名稱，再寫 = (是)、!= (不是)、~ (包含) 或 !~ (不包含)，最後寫值，例如 subcategory=Attack。「檢查」可顯示擲骰的欄位。',
      badType: '訊息類型有：{types}。',
      badResult: '請使用 crit、fumble、success 或 fail。',
      badComparison: '請使用數字、比較式（例如 >=15 或 <3）或範圍（例如 19-20）。',
      badDice: '請使用 auto、any，或骰子面數（例如 20 或 d20）。',
      badCooldown: '請使用 0 到 3600 之間的整數秒數。',
      badSpeaker: '請使用 default、crl 或 roller。',
      badButtons: '請使用 default、roll20 或 crl。',
      badHide: '請使用 default、on 或 off。',
      buttonGone: 'CRL 只保留最近 {count} 個隱藏按鈕。請重新擲骰以取得新按鈕。',
      badSetting: '可用設定：{keys}。',
      noStore: '請檢查 API 主控台中的錯誤，然後重新啟動沙盒。',
    },
    help: {
      menu: '顯示監聽器列表。',
      new: '建立監聽器。可以同時加上選項。',
      show: '顯示監聽器及其設定，並附有變更按鈕。',
      edit: '變更監聽器。將篩選條件留空（或使用 -）即可清除。',
      commands: '取代監聽器的指令。--commands 之後的所有內容都會被使用，所以請放在最後。',
      enable: '開啟或關閉監聽器。',
      move: '調整監聽器在檢查順序中的位置。',
      test: '立即執行監聽器的指令，如同擲出原始 20。',
      delete: '刪除監聽器及其指令（會先詢問）。',
      allowApi: '讓每個略過 API 指令的監聽器像第 1 版的監聽器一樣檢查這些指令（會先詢問）。',
      inspect: '密語下一則聊天訊息的分析，以及它會觸發哪些監聽器。',
      inspectOff: '停止等待要檢查的訊息。',
      onOff: '開啟或關閉所有監聽。',
      config: '顯示或變更全域設定。',
      journal: '重建說明講義和指令面板（Command Deck）講義。',
      help: '顯示此列表。',
      optionsTitle: '選項',
      options:
        '選項：--templates、--types、--text、--exclude、--regex、--who、--players、--fields、--results、--total、--natural、--dice、--cooldown、--stop、--speaker、--buttons、--hide、--enabled、--name 和 --commands。可用名稱代替 ID。',
      placeholders:
        '指令中可使用 ${who}、${character}、${characterid}、${player}、${playerid}、${rollid}、${template}、${total}、${natural}、${result}、${expression}、${table}、${listener} 和 ${field:name}。',
      handouts: '「{help}」講義說明了一切；「{deck}」講義提供按鈕。',
    },
    store: {
      bio: '此角色屬於 Customizable Roll Listener 模組。每個能力就是一個監聽器：能力存放要執行的指令，其描述存放監聽器的規則。',
      bioHelp:
        '你可以在這裡編輯指令。規則請用 !crl 或在指令面板（Command Deck）講義中變更。刪除能力會一併刪除其監聽器。',
    },
    deck: {
      subtitle: '指令面板',
      listeners: '監聽器',
      listenersDesc: '查看、建立、變更和測試監聽器。',
      listening: '監聽',
      listeningDesc: '一次開啟或關閉所有監聽器。',
      tools: '工具',
      toolsDesc: '檢查聊天訊息、變更設定、重建講義或閱讀說明。',
      footer: '所有指令僅限 GM 使用。詳情請見「{help}」講義。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: '聽見骰子，聽見行動',
      footer: '所有指令的按鈕都在「{deck}」講義中。',
      overview: {
        heading: '概覽',
        body: 'Customizable Roll Listener（CRL）會監看聊天，當訊息符合某個監聽器時，執行你所選擇的指令。監聽器可以檢查擲骰模板、文字、訊息發送者，以及其中的擲骰：爆擊、大失敗、成功、失敗、總值和原始骰值。指令可以是任何你能在聊天中輸入的內容，包括其他模組的指令，因此 CRL 可以播放音效、在表格上擲骰、發送表情動作、套用狀態標記等等。',
      },
      quickStart: {
        heading: '快速入門',
        steps: [
          '在聊天中輸入 !crl（或在指令面板（Command Deck）講義中點選「監聽器」）。',
          '點選「新增監聽器」並為它命名，例如「爆擊音效」。',
          '點選「擲骰結果」旁的「變更」，並選擇「爆擊」。',
          '點選「設定指令」並輸入要執行的內容，例如 !roll20AM --audio,play|Crit。',
          '點選「測試」檢查指令，然後擲一次攻擊。若沒有觸發，請使用「檢查下一則訊息」。',
        ],
      },
      examples: {
        heading: '範例',
        points: [
          '任何角色卡的任何爆擊都播放音效：--results crit',
          '在 D&D 5e 2014 攻擊模板中擲出原始 1 時擲大失敗表：--templates atkdmg atk --natural 1',
          '回應可擲表格的結果：--text Combat',
          '僅限單一角色：--who Alice',
          '在「Strength」擲骰的第一個行內擲骰中總值達 20 以上：--text Strength && ## --total >=20',
        ],
        code: [
          '!crl new 爆擊音效 --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new 大失敗 --natural 1 --dice 20 --commands /em 大失敗了！ \\\\ /roll 1t[Fumbles]',
          '!crl new 旁白 --results crit fumble --speaker crl --commands /desc ${who} 擲出了 ${result}！',
        ],
      },
      matching: {
        heading: '監聽器檢查的內容',
        points: [
          '當監聽器的所有篩選條件都符合時就會觸發。空的篩選條件符合一切。',
          '擲骰模板：模板名稱，例如 atkdmg 或 simple。"none" 符合沒有模板的訊息。多個名稱表示符合其中任一即可。',
          '訊息類型：general、rollresult、gmrollresult、emote、whisper、desc、advancedroll（Beacon 角色卡）和 api。留空時，會檢查除 api 指令外的所有類型。',
          '文字：一段或多段文字，以 && 分隔，必須全部出現。比對時不分大小寫。擲骰總值、可擲表格的結果，以及訊息的原始內容中也能找到文字；原始內容會顯示在「檢查」的「原始內容」下，Beacon 卡片的原始內容就是它的 HTML。',
          '文字中的 ## 代表一個行內擲骰；擲骰檢查此時只看該處的擲骰。沒有 ## 時，會檢查訊息中的每一次擲骰。',
          '文字可以是正規表達式而非純文字（--regex on）。',
          '排除的文字：一段或多段文字，以 && 分隔，只要出現其中任何一段，監聽器就不會觸發，例如 --text sword --exclude dagger。搜尋方式與文字相同，使用 --regex on 時視為正規表達式。',
          '發言者／角色：聊天中顯示的名稱，或擲骰模板中的角色名稱。玩家：玩家的顯示名稱。',
          '模板欄位：針對「檢查」列出之欄位的條件，例如 subcategory=Attack 或 title~sword，以 && 分隔。= 和 != 比較整個值，~ 和 !~ 在值中尋找文字，且不分大小寫。缺少的欄位視為空白。若指的是單一欄位，請改用此選項而非 --text，因為 --text 也會搜尋 Beacon 卡片隱藏的 HTML。',
        ],
      },
      templates: {
        heading: '擲骰模板名稱',
        points: [
          '擲骰模板是角色卡用於擲骰卡片的版面。它的名稱是巨集中 template: 之後的部分，所以 &{template:atkdmg} 就是 atkdmg 模板。每張角色卡都有自己的名稱。',
          '找出名稱最快的方法：點選「檢查下一則訊息」，從角色卡擲骰，然後閱讀 CRL 密語回來的「擲骰模板」那一行。',
          '你也可以在角色卡按鈕的巨集中，或在 GitHub 上的角色卡原始碼中找到名稱，每個模板都是一個 <rolltemplate class="sheet-rolltemplate-NAME">。',
          '常見角色卡的模板：',
        ],
        colSheet: '角色卡',
        colNames: '模板名稱',
        anyGame: '任何遊戲（內建）',
        links: '更多關於擲骰模板的資訊：',
        builtIn: 'Roll20：內建擲骰模板',
        dnd5e2014: 'Roll20：D&D 5e（2014）擲骰模板',
        sheets: 'Roll20 角色卡原始碼',
      },
      rolls: {
        heading: '擲骰檢查',
        points: [
          '擲骰結果：爆擊（骰子的最大面，或 cs 範圍）、大失敗（1，或 cf 範圍）、成功（至少一顆骰子達到寫在擲骰中的目標值，例如 1d20>15 或骰池 5d6>4）、失敗（有目標值但沒有任何成功的擲骰）。多個結果表示符合其中任一即可。',
          '成功與失敗只適用於本身帶有目標值的擲骰。D&D 角色卡的攻擊、豁免和檢定都是像 1d20+5 這樣的一般擲骰，因為角色卡不知道 AC 或 DC，所以永遠不會是成功或失敗。若要在達到 AC 或 DC 時做出反應，請使用「擲骰總值」，例如 >=15。',
          '擲骰總值：數字、比較式（例如 >=15）或範圍（例如 19-20）。',
          '原始骰值：骰子擲出的面，例如 20 或 <=2。',
          '檢查的骰子：auto 在有擲 d20 時只看 d20，因此傷害骰擲出最大面不會算作爆擊。選擇「任何骰子」或某個面數（例如 d100）即可改變此行為。',
          '被捨棄的骰子（優勢與劣勢）和重擲的骰子會被忽略。',
          'D&D 5E by Roll20（2014）角色卡一律擲兩顆 d20（r1 與 r2）。CRL 只檢查角色卡採用的那一顆：一般擲骰為 r1，優勢取較高者，劣勢取較低者。若角色卡設定為一律以優勢擲骰，兩顆都會顯示並由玩家選擇，因此 CRL 兩顆都檢查。文字中含有 r2=## 的監聽器仍會檢查 r2。',
          '當至少一次擲骰符合所有擲骰檢查時，監聽器就會觸發。',
        ],
      },
      commands: {
        heading: '聊天指令',
        intro: '所有指令僅限 GM 使用。可用名稱或 ID 指定監聽器。',
        mods: '其他模組（例如 ScriptCards）也可以發送這些指令。它們的回覆會以密語傳給 GM。',
        colCommand: '指令',
        colDesc: '作用',
      },
      options: {
        heading: '監聽器選項',
        intro:
          '將這些加在 !crl new 或 !crl edit 後面。將篩選條件留空或使用 - 即可清除。--commands 必須放在最後。',
        colOption: '選項',
        colDesc: '意義',
        templates: '擲骰模板名稱，以空格分隔。none = 無模板。請見上方的「擲骰模板名稱」。',
        types: '訊息類型，以空格分隔：{types}。',
        text: '要尋找的文字。用 && 分隔各段。## 標示一個行內擲骰。',
        exclude:
          '會讓監聽器停止的文字：只要出現任何一段，就不會觸發。用 && 分隔各段。搜尋方式與 --text 相同。',
        regex: 'on 表示將文字視為正規表達式，off 表示純文字。',
        who: '發言者或角色名稱，以逗號分隔。',
        players: '玩家顯示名稱，以逗號分隔。',
        fields:
          '模板欄位條件，以 && 分隔：name=value (是)、name!=value (不是)、name~text (包含)、name!~text (不包含)。使用 --regex on 時，~ 會讀取正規表達式。',
        results:
          'crit、fumble、success 和／或 fail。success 和 fail 需要擲骰中有目標值，例如 1d20>15。',
        total: '擲骰總值：15、>=15、<5 或 19-20。',
        natural: '原始骰值：20、<=2 或 19-20。',
        dice: 'auto、any，或骰子面數，例如 20。',
        cooldown: '監聽器可再次觸發前的秒數。',
        stop: 'on 表示此監聽器觸發後，不再檢查後面的監聽器。',
        speaker: 'default、crl 或 roller。',
        buttons: '[label](!command) 按鈕的外觀：default、roll20（粉紅）或 crl（深色）。',
        hide: 'on 表示對玩家隱藏按鈕背後的指令，off 表示維持原樣，也可用 default。',
        enabled: 'on 或 off。',
        name: '重新命名監聽器。',
        commands: '要執行的指令。用 \\\\ 分隔各行。',
      },
      placeholders: {
        heading: '佔位符',
        intro: '監聽器觸發時，這些會在其指令中被替換。',
        colName: '佔位符',
        colDesc: '替換為',
        who: '聊天中顯示的名稱。',
        character: '擲骰模板中的角色名稱，或聊天中顯示的名稱。',
        characterid:
          '擲骰角色的 ID，用於多個角色同名的情況。若角色卡只提供名稱，且該名稱可能對應多個角色，則為空白。',
        player: '玩家的顯示名稱。',
        playerid: '擲骰玩家的 ID。若由其他模組擲骰，則為空白。',
        rollid:
          '監聽器每次觸發時都會產生的新代碼，在該次觸發的所有指令中都相同。SmartAoE 用它來確保只接受第一次點擊。',
        template: '擲骰模板名稱。',
        total: '符合條件的擲骰（或第一次擲骰）的總值。',
        natural: '該次擲骰的原始 d20（或第一顆骰子）。',
        result: 'crit、fumble、success 或 fail（有指定時）。',
        expression: '擲骰算式，例如 1d20+5。',
        table: '該次擲骰的可擲表格結果。',
        listener: '監聽器的名稱。',
        field: '擲骰模板欄位，例如 ${field:rname}（行內擲骰會顯示為其總值）。',
      },
      running: {
        heading: '指令如何執行',
        points: [
          '每一行都會作為獨立的聊天訊息發送，但跨越多行的 {{ … }} 區塊（擲骰模板或 ScriptCards 腳本）會保持在一起。',
          '指令會以 CRL 或擲骰角色的身分發送，依各監聽器或設定而定。其他模組會將 CRL 發送的指令視為來自 API。',
          '指令可以使用行內擲骰、擲骰模板、@{Character|attribute} 和 %{Character|ability}。所選指示物的參照（@{selected|…}）和詢問（?{…}）無法使用，因為沒有人可以回答。',
          '按鈕寫成 [label](!command)。「按鈕樣式」可選擇 Roll20 的粉紅色或 CRL 的深色樣式。',
          '「隱藏按鈕指令」讓玩家無法得知按鈕的作用：按鈕只帶有一組代碼，指令由 CRL 保管。按鈕文字仍會顯示，因此若要對總值保密，請勿在其中使用 ${total}。角色卡本身的擲骰不受影響。指令中的詢問、@{selected|…} 和 @{target|…} 只要以 &#64; 代替 @、以 &#63; 代替 ?，仍可使用。',
          '隱藏的指令由 CRL 自行發送，因此其他模組會視為來自 API，而非來自玩家。使用 SmartAoE 時，請加上 --selectedID|${characterid} --playerID|${playerid}。',
          '若玩家和 GM 各收到一個按鈕，兩個按鈕都有效。使用 SmartAoE 1.5.0 或更新版本時，請在兩者都加上 --once|${rollid}：第一次點擊會放置效果，之後點擊的人會收到按鈕已無法使用的通知。',
          '若擲骰的玩家是 GM，而給 gm 的密語內容相同或按鈕相同，就會省略給該玩家的密語。',
          '監聽器依順序檢查。設定了「觸發後停止」的監聽器會阻止後面的監聽器對同一則訊息觸發。',
          '冷卻時間會讓監聽器在該秒數內不再觸發。',
          'CRL 會忽略自己的訊息。若某個監聽器仍在 10 秒內觸發超過 20 次，它會被關閉並通知 GM。',
        ],
      },
      inspector: {
        heading: '檢查器',
        points: [
          '點選「檢查下一則訊息」，然後擲骰。CRL 會密語它看到的內容：訊息類型、發言者、角色、模板及其欄位、每次擲骰及其骰子、監聽器搜尋的文字、原始內容（Roll20 送出的原始訊息，內嵌圖片會縮短，--text 也會搜尋這裡），以及每個監聽器為何觸發或未觸發。',
          '用它來找出角色卡的模板名稱，或查看 Beacon 角色卡（例如 D&D 2024）發送了什麼。',
          'Beacon 角色卡發送的是擲骰卡片而非擲骰模板。CRL 會讀取它們：模板是卡片的第一個 class（D&D 2024 為 dnd-2024），角色、標題（例如 Dexterity Check）和子類別會成為欄位，分解中的每次擲骰都是一次擲骰，因此爆擊、大失敗、總值和原始骰值檢查都能運作。',
        ],
      },
      settings: {
        heading: '設定',
        intro: '用 !crl config 或「設定」按鈕變更這些。部分設定也能在模組的 One-Click 選項中設定。',
        colKey: '設定',
        colName: '名稱',
        colDesc: '說明',
      },
      storage: {
        heading: '監聽器存放位置',
        body: '每個監聽器都是已封存角色「{character}」上的一個能力。能力存放指令，所以你可以在日誌中用完整的巨集編輯器編輯它們。其描述存放監聽器的規則，這也讓監聽器在複製遊戲後得以保留。刪除能力會一併刪除其監聽器；手動新增的能力會以關閉狀態出現在選單中。',
      },
      upgrading: {
        heading: '從第 1 版升級',
        points: [
          '第 1 版的監聽器會在首次啟動時轉換，並保留其指令。',
          '只含一般字元的文字會變成純文字，現在比對時不分大小寫。使用正規表達式符號的文字仍維持為正規表達式。',
          '有擲骰結果但沒有 ## 的監聽器以前會因 "not parseable" 而失敗；現在它們會檢查訊息中的每一次擲骰。',
          '「失敗」（fail）現在表示有目標值但沒有任何成功的擲骰；剛好等於目標值的擲骰算成功。',
          '第 1 版會檢查每則訊息，包括 !splay fireballsound 這類 API 指令，因此轉換後的監聽器會檢查所有訊息類型。由 2.0.0 至 2.1.0 版升級的監聽器會略過 API 指令；當這類監聽器第一次本該符合 API 指令時，CRL 會以密語傳給 GM 一個修正按鈕。',
          '若要一次修正所有升級的監聽器，請輸入 !crl allowapi。它會列出略過 API 指令的監聽器，並在變更前詢問。',
          '第 1 版的指令仍然可用：',
        ],
        colV1: '第 1 版',
        colV2: '第 2 版',
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '沒有任何反應：確認「監聽」已開啟且監聽器已開啟，然後使用檢查器查看是哪個篩選條件不符。',
          '無法辨識某張角色卡的擲骰：檢查其中一次；它顯示的模板名稱和欄位就是要篩選的對象。',
          'Beacon 角色卡（例如 D&D 2024）需要使用 Experimental Mod 沙盒，模組才能看到它們的擲骰。',
          '在 !crl 中輸入含有 @{…} 或 %{…} 的指令時，它們會遺失；請改在日誌中編輯能力。',
          '傷害骰被算作爆擊：將「檢查的骰子」設為 d20。',
          '錯誤會寫入 API 主控台，並帶有前綴 "Customizable Roll Listener"。',
        ],
      },
      languages: {
        heading: '語言',
        body: '用 !crl config language 或 Language One-Click 選項選擇語言。支援的語言：',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
        switch: '點選代碼即可切換到該語言。',
      },
      credits: {
        heading: '致謝',
        original: '原始模組作者',
        maintainer: '第 2 版作者',
        support: '請在 Roll20 論壇或 GitHub 儲存庫回報問題。',
        wiki: '第 1 版 Wiki 頁面',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** 已安裝。當聊天中出現符合的擲骰或訊息時，它會執行聊天指令。用「{button}」建立你的第一個監聽器，或開啟說明講義。',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
  };

  const TRANSLATION$j = {
    titles: {
      settings: 'Nastavení CRL',
      languages: 'Vyberte jazyk',
      help: 'Příkazy CRL',
      confirm: 'Potvrďte prosím',
      inspect: 'Inspektor CRL',
      listener: 'Posluchač: {name}',
      listenerCommands: 'Příkazy: {name}',
    },
    menu: {
      listening: 'Naslouchání',
      listeners: 'Posluchači (kontrolují se v tomto pořadí)',
      noListeners: 'Zatím žádní posluchači. Vytvořte ho kliknutím na Nový posluchač.',
      noCommands: 'Zatím žádné příkazy.',
      commandsHint:
        'Při psaní příkazů do chatu oddělujte řádky pomocí \\\\. Pro odkazy @{...} nebo %{...} raději upravte schopnost v deníku, protože chat je nahradí dřív, než je CRL uvidí.',
    },
    buttons: {
      back: 'Zpět',
      change: 'Změnit',
      confirmDelete: 'Ano, smazat',
      delete: 'Smazat',
      edit: 'Upravit',
      help: 'Nápověda',
      inspect: 'Prozkoumat další zprávu',
      inspectOff: 'Ukončit zkoumání',
      new: 'Nový posluchač',
      openJournal: 'Otevřít v deníku',
      rebuildJournal: 'Obnovit podklady',
      rename: 'Přejmenovat',
      setCommands: 'Nastavit příkazy',
      settings: 'Nastavení',
      test: 'Vyzkoušet',
      enable: 'Zapnout',
      disable: 'Vypnout',
      menu: 'Posluchači',
      turnOn: 'Naslouchání zapnuto',
      turnOff: 'Naslouchání vypnuto',
      hideReady: 'Skrýt při načtení',
      allowApi: 'Kontrolovat příkazy API',
      allowApiAll: 'Opravit všechny posluchače',
      confirmAllowApi: 'Ano, změnit je',
    },
    prompts: {
      newName: 'Název nového posluchače',
      name: 'Nový název',
      target: 'Název posluchače',
      commands: 'Příkazy – řádky oddělte dvěma zpětnými lomítky',
      templates:
        'Šablony hodů oddělené mezerami – none pro žádnou šablonu – prázdné pro jakoukoli – Prozkoumat ukáže šablonu hodu',
      types: 'Typy zpráv oddělené mezerami – prázdné pro jakýkoli kromě api',
      text: 'Hledaný text – viz podklad Nápověda – prázdné pro jakýkoli',
      exclude: 'Text zastavující posluchače – části oddělte && – prázdné pro žádný',
      regex: 'Jak číst text',
      who: 'Jména mluvčích nebo postav oddělená čárkami – prázdné pro kohokoli',
      players: 'Jména hráčů oddělená čárkami – prázdné pro kohokoli',
      fields: 'Pole šablony jako subcategory=Attack && title~sword – prázdné pro jakákoli',
      results: 'Výsledek hodu',
      total: 'Součet hodu jako 15 nebo 19-20 – viz podklad Nápověda – prázdné pro jakýkoli',
      natural: 'Přirozený výsledek kostky jako 20 nebo 1-2 – prázdné pro jakýkoli',
      dice: 'Které kostky kontroly sledují',
      cooldown: 'Sekundy čekání před dalším spuštěním – 0 pro žádné',
      speaker: 'Odesílat příkazy jako',
      buttons: 'Styl tlačítek',
      hide: 'Skrýt příkazy tlačítek před hráči',
    },
    choices: {
      critOrFumble: 'Kritický zásah nebo kritické selhání',
    },
    values: {
      on: 'Zapnuto',
      off: 'Vypnuto',
      none: 'Žádné',
      any: 'Jakékoli',
      allButApi: 'Jakékoli (kromě příkazů API)',
      plain: 'Prostý text',
      regex: 'Regulární výraz',
      diceAuto: 'Automaticky (d20, pokud se házela)',
      diceAny: 'Jakákoli kostka',
      seconds: '{seconds} s',
      speaker: {
        default: 'Výchozí nastavení',
        crl: 'CRL',
        roller: 'Házející',
      },
      buttons: {
        roll20: 'Roll20 (růžový)',
        crl: 'CRL (tmavý)',
      },
    },
    results: {
      crit: 'Kritický zásah',
      fumble: 'Kritické selhání',
      success: 'Úspěch',
      fail: 'Neúspěch',
    },
    fields: {
      enabled: 'Zapnuto',
      templates: 'Šablony hodů',
      types: 'Typy zpráv',
      text: 'Text',
      exclude: 'Vyloučený text',
      regex: 'Text je',
      who: 'Mluvčí / postavy',
      players: 'Hráči',
      fields: 'Pole šablony',
      results: 'Výsledek hodu',
      total: 'Součet hodu',
      natural: 'Přirozená kostka',
      dice: 'Kontrolované kostky',
      cooldown: 'Prodleva',
      stop: 'Zastavit po tomto',
      speaker: 'Odesílat jako',
      buttons: 'Styl tlačítek',
      hide: 'Skrýt příkazy tlačítek',
      commands: 'Příkazy',
    },
    settings: {
      enabled: {
        label: 'Naslouchání',
        desc: 'Zapne nebo vypne všechny posluchače najednou.',
      },
      speaker: {
        label: 'Odesílat příkazy jako',
        desc: 'Za koho se příkazy posluchačů odesílají, pokud posluchač neurčí jinak: CRL, nebo postava (či hráč), jejíž zpráva ho spustila.',
      },
      buttonStyle: {
        label: 'Styl tlačítek',
        desc: 'Jak vypadají tlačítka [label](!command) v příkazech posluchačů, pokud posluchač neurčí jinak: růžově jako v Roll20, nebo v tmavém stylu CRL.',
      },
      hideButtonCommands: {
        label: 'Skrýt příkazy tlačítek',
        desc: 'Příkaz za tlačítkem, i případný součet zranění v něm, zůstane hráčům skrytý. Zprávy šeptané PJ se nemění.',
      },
      listenToMods: {
        label: 'Naslouchat jiným modům',
        desc: 'Zda mohou posluchače spustit zprávy v chatu od jiných modů. CRL nikdy nereaguje na vlastní zprávy.',
      },
      language: {
        label: 'Jazyk',
        desc: 'Jazyk nabídek, zpráv a podkladů.',
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
      },
    },
    inspect: {
      type: 'Typ',
      who: 'Mluvčí',
      character: 'Postava',
      player: 'Hráč',
      template: 'Šablona hodu',
      keys: 'Vlastnosti zprávy',
      extras: 'Další data zprávy',
      fields: 'Pole šablony',
      rolls: 'Hody',
      dice: 'kostky',
      table: 'tabulka',
      target: 'má cíl úspěchu',
      notKept: 'list ho neponechal, takže se nekontroluje',
      crit: 'krit',
      fumble: 'kritické selhání',
      text: 'Text (jak ho čtou posluchači)',
      raw: 'Surový obsah',
      listeners: 'Posluchači',
      matched: 'spustil by se: {result}',
      reasons: {
        disabled: 'vypnutý',
        type: 'typ zprávy neodpovídá',
        template: 'šablona hodu neodpovídá',
        who: 'mluvčí nebo postava neodpovídá',
        player: 'hráč neodpovídá',
        field: 'pole šablony neodpovídá',
        text: 'text nenalezen',
        exclude: 'nalezen vyloučený text',
        roll: 'žádný hod nesplňuje podmínky hodu',
      },
    },
    messages: {
      upgraded:
        'Aktualizováno z verze 1. Převedení posluchači: {count}; jejich příkazy zůstaly zachovány.',
      restored: 'Obnovení posluchači z úložné postavy: {count}.',
      adopted:
        'Schopnosti bez pravidel posluchače nalezené na úložné postavě: {count}. Byly přidány jako vypnuté; nastavte je v nabídce.',
      removed: 'Odebraní posluchači, jejichž schopnost byla smazána: {count}.',
      listeningOff: 'Naslouchání je vypnuté. Zapnete ho příkazem !crl on.',
      readyHint:
        'Posluchači: {count}. Napište !crl pro nabídku nebo !crl help pro všechny příkazy.',
      apiSkipped:
        'Posluchač „{name}“ by odpovídal tomuto příkazu API, ale příkazy API přeskakuje. Posluchači verze 1 je kontrolovali; aktualizace před verzí 2.2.0 to vypustily.',
      confirmAllowApi:
        'Příkazy API přeskakuje tento počet posluchačů: {count} ({names}). Mají všichni kontrolovat příkazy API jako posluchači verze 1? Posluchači vytvoření ve verzi 2 příkazy API také přeskakují, proto pokračujte, jen pokud má každý z nich reagovat na příkazy jako !splay.',
      allowApiDone: 'Příkazy API nyní kontroluje tento počet posluchačů: {count}.',
      allowApiNone: 'Všichni posluchači už příkazy API kontrolují.',
      loopStopped:
        'Posluchač „{name}“ se v krátké době spustil příliš často, nejspíš proto, že ho jeho vlastní příkazy spouštějí znovu, a byl proto vypnut.',
      noCommands: 'Posluchač „{name}“ nemá žádné příkazy ke spuštění.',
      tested: 'Spuštěny příkazy posluchače „{name}“ (zprávy: {count}).',
      confirmDelete: 'Smazat posluchače „{name}“ a jeho příkazy? Tuto akci nelze vrátit.',
      deleted: 'Posluchač „{name}“ byl smazán.',
      inspectOn: 'Další zpráva v chatu bude prozkoumána a výsledek vám bude pošeptán.',
      inspectOff: 'Inspektor byl vypnut.',
      journalRebuilt: 'Podklady „{help}“ a „{deck}“ byly obnoveny.',
    },
    errors: {
      gmOnly: 'Příkazy Customizable Roll Listener může používat jen PJ.',
      unexpected: 'Něco se pokazilo: {message}',
      unknownCommand: 'Neznámý příkaz „{command}“.',
      badOption: 'Neznámá volba --{option}.',
      notFound: 'Posluchač „{name}“ neexistuje.',
      nameRequired: 'Zadejte prosím název posluchače.',
      nameInvalid: 'Název „{name}“ nelze použít.',
      nameTaken: 'Posluchač „{name}“ už existuje.',
      badOnOff: 'Hodnota „{value}“ není platná pro --{option}.',
      badType: 'Neznámé typy zpráv: {value}.',
      badRegex: 'Regulární výraz „{term}“ není platný: {error}',
      tooManyTerms: 'Posluchač může hledat nejvýše {max} částí textu.',
      badField: 'Podmínku pole šablony „{term}“ nelze přečíst.',
      tooManyFields: 'Posluchač může kontrolovat nejvýše {max} polí šablony.',
      badResult: 'Neznámé výsledky hodu: {value}.',
      badComparison: 'Hodnota „{value}“ není platná pro --{option}.',
      badDice: 'Hodnota „{value}“ není platná pro --dice.',
      badCooldown: 'Hodnota „{value}“ není platná pro --cooldown.',
      badSpeaker: 'Hodnota „{value}“ není platná pro --speaker.',
      badButtons: 'Hodnota „{value}“ není platná pro --buttons.',
      badHide: 'Hodnota „{value}“ není platná pro --hide.',
      buttonGone: 'Toto tlačítko je příliš staré a už ho nelze použít.',
      noStore: 'Úložnou postavu se nepodařilo vytvořit.',
      badSetting: 'Neznámé nastavení „{key}“.',
      badSettingValue: 'Hodnota „{value}“ není platná pro {key}.',
    },
    hints: {
      gmOnly: 'Požádejte svého PJ, aby vám posluchače nastavil.',
      unknownCommand: 'Napište !crl help a uvidíte všechny příkazy.',
      badOption:
        'Volby jsou --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name a --commands.',
      notFound: 'Napište !crl a uvidíte seznam posluchačů.',
      nameInvalid:
        'Použijte nejvýše {max} znaků, bez těchto: | { } [ ] \\ @ % # ? ~ ani "--", a nezačínejte znakem "-".',
      badOnOff: 'Použijte on nebo off.',
      badField:
        'Použijte název pole, pak = (je), != (není), ~ (obsahuje) nebo !~ (neobsahuje), pak hodnotu, např. subcategory=Attack. Prozkoumat ukáže pole hodu.',
      badType: 'Typy zpráv jsou: {types}.',
      badResult: 'Použijte crit, fumble, success nebo fail.',
      badComparison: 'Použijte číslo, porovnání jako >=15 či <3, nebo rozsah jako 19-20.',
      badDice: 'Použijte auto, any nebo velikost kostky jako 20 či d20.',
      badCooldown: 'Použijte celý počet sekund od 0 do 3600.',
      badSpeaker: 'Použijte default, crl nebo roller.',
      badButtons: 'Použijte default, roll20 nebo crl.',
      badHide: 'Použijte default, on nebo off.',
      buttonGone:
        'CRL uchovává posledních {count} skrytých tlačítek. Hoďte znovu a dostanete nové.',
      badSetting: 'Nastavení jsou: {keys}.',
      noStore: 'Zkontrolujte chyby v konzoli API a pak restartujte sandbox.',
    },
    help: {
      menu: 'Zobrazit seznam posluchačů.',
      new: 'Vytvořit posluchače. Volby lze přidat rovnou.',
      show: 'Zobrazit posluchače a jeho nastavení s tlačítky pro jejich změnu.',
      edit: 'Změnit posluchače. Filtr vymažete tak, že ho necháte prázdný (nebo použijete -).',
      commands:
        'Nahradit příkazy posluchače. Použije se vše za --commands, proto tuto volbu dejte na konec.',
      enable: 'Zapnout nebo vypnout posluchače.',
      move: 'Posunout posluchače dopředu nebo dozadu v pořadí, v jakém se posluchači kontrolují.',
      test: 'Spustit příkazy posluchače hned, jako by padla přirozená 20.',
      delete: 'Smazat posluchače a jeho příkazy (nejprve se zeptá).',
      allowApi:
        'Nechá každého posluchače, který přeskakuje příkazy API, je kontrolovat jako posluchači verze 1 (nejprve se zeptá).',
      inspect: 'Pošeptat rozbor další zprávy v chatu a které posluchače by spustila.',
      inspectOff: 'Přestat čekat na zprávu ke zkoumání.',
      onOff: 'Zapnout nebo vypnout veškeré naslouchání.',
      config: 'Zobrazit nebo změnit globální nastavení.',
      journal: 'Obnovit podklady Nápověda a Panel příkazů.',
      help: 'Zobrazit tento seznam.',
      optionsTitle: 'Volby',
      options:
        'Volby: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name a --commands. Místo ID lze používat názvy.',
      placeholders:
        'Příkazy mohou používat ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} a ${field:name}.',
      handouts: 'Podklad „{help}“ vše vysvětluje; podklad „{deck}“ obsahuje tlačítka.',
    },
    store: {
      bio: 'Tato postava patří k modu Customizable Roll Listener. Každá schopnost je jeden posluchač: schopnost obsahuje příkazy ke spuštění a její popis obsahuje pravidla posluchače.',
      bioHelp:
        'Příkazy můžete upravovat zde. Pravidla měňte pomocí !crl nebo z podkladu Panel příkazů. Smazáním schopnosti smažete i jejího posluchače.',
    },
    deck: {
      subtitle: 'Panel příkazů',
      listeners: 'Posluchači',
      listenersDesc: 'Prohlížejte, vytvářejte, měňte a zkoušejte posluchače.',
      listening: 'Naslouchání',
      listeningDesc: 'Zapněte nebo vypněte všechny posluchače najednou.',
      tools: 'Nástroje',
      toolsDesc:
        'Prozkoumejte zprávu v chatu, změňte nastavení, obnovte podklady nebo si přečtěte nápovědu.',
      footer: 'Všechny příkazy jsou jen pro PJ. Podrobnosti najdete v podkladu „{help}“.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Slyš kostky, slyš akci',
      footer: 'Tlačítka pro všechny příkazy najdete v podkladu „{deck}“.',
      overview: {
        heading: 'Přehled',
        body: 'Customizable Roll Listener (CRL) sleduje chat a spouští vámi zvolené příkazy, když zpráva odpovídá některému posluchači. Posluchač může sledovat šablonu hodu, text, odesílatele zprávy a hody v ní: kritické zásahy, kritická selhání, úspěchy, neúspěchy, součty a přirozené výsledky kostek. Příkazem může být cokoli, co byste napsali do chatu, včetně příkazů jiných modů, takže CRL umí přehrávat zvuky, házet na tabulky, posílat emoty, přidávat stavové značky a mnohem víc.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Napište do chatu !crl (nebo klikněte na Posluchači v podkladu Panel příkazů).',
          'Klikněte na Nový posluchač a pojmenujte ho, třeba Zvuk kritu.',
          'Klikněte na Změnit vedle Výsledek hodu a zvolte Kritický zásah.',
          'Klikněte na Nastavit příkazy a zadejte, co se má spustit, například !roll20AM --audio,play|Crit.',
          'Klikněte na Vyzkoušet pro kontrolu příkazů a pak hoďte útok. Pokud se posluchač nespustí, použijte Prozkoumat další zprávu.',
        ],
      },
      examples: {
        heading: 'Příklady',
        points: [
          'Zvuk při každém kritickém zásahu z jakéhokoli listu: --results crit',
          'Tabulka selhání při přirozené 1 v útočné šabloně D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reakce na výsledek náhodné tabulky: --text Combat',
          'Jen pro jednu postavu: --who Alice',
          'Součet 20 a více u prvního inline hodu v hodu „Strength“: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Zvuk kritu --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Selhání --natural 1 --dice 20 --commands /em selhává! \\\\ /roll 1t[Fumbles]',
          '!crl new Vypravěč --results crit fumble --speaker crl --commands /desc ${who} hodil ${result}!',
        ],
      },
      matching: {
        heading: 'Co posluchač kontroluje',
        points: [
          'Posluchač se spustí, když odpovídají všechny jeho filtry. Prázdné filtry odpovídají všemu.',
          'Šablony hodů: název šablony, např. atkdmg nebo simple. „none“ odpovídá zprávám bez šablony. Více názvů znamená kterýkoli z nich.',
          'Typy zpráv: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (listy Beacon) a api. Když je pole prázdné, kontrolují se všechny typy kromě příkazů api.',
          'Text: jedna či více částí textu oddělených &&, které se musí všechny objevit. Porovnání nerozlišuje velká a malá písmena. Text se hledá i v součtech hodů a výsledcích náhodných tabulek, a také v surovém obsahu zprávy, který Prozkoumat ukazuje pod Surový obsah: u karty Beacon je to její HTML.',
          '## v textu zastupuje inline hod; kontroly hodu pak sledují jen hody nalezené na tomto místě. Bez ## se kontroluje každý hod ve zprávě.',
          'Text může být místo prostého textu regulární výraz (--regex on).',
          'Vyloučený text: části textu oddělené &&, které posluchače zastaví, jakmile se kterákoli z nich objeví, například --text sword --exclude dagger. Hledají se stejně jako text a s --regex on se čtou jako regulární výrazy.',
          'Mluvčí / postavy: jméno zobrazené v chatu, nebo jméno postavy v šabloně hodu. Hráči: zobrazované jméno hráče.',
          'Pole šablony: podmínky na pole, která vypíše Prozkoumat, např. subcategory=Attack nebo title~sword, oddělené &&. = a != porovnávají celou hodnotu, ~ a !~ v ní hledají text a velikost písmen se nerozlišuje. Chybějící pole se počítá jako prázdné. Použijte je místo --text, když myslíte jedno pole, protože --text prohledává i skryté HTML karty Beacon.',
        ],
      },
      templates: {
        heading: 'Názvy šablon hodů',
        points: [
          'Šablona hodu je rozvržení, které list používá pro karty hodů. Její název je část za template: v makru, takže &{template:atkdmg} je šablona atkdmg. Každý list má vlastní názvy.',
          'Nejrychlejší způsob, jak název zjistit: klikněte na Prozkoumat další zprávu, hoďte z listu a přečtěte si řádek Šablona hodu, který vám CRL pošeptá.',
          'Název najdete také v makru tlačítka na listu nebo ve zdrojovém kódu listu na GitHubu, kde je každá šablona <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Šablony běžných listů:',
        ],
        colSheet: 'List',
        colNames: 'Názvy šablon',
        anyGame: 'Jakákoli hra (vestavěné)',
        links: 'Více o šablonách hodů:',
        builtIn: 'Roll20: vestavěné šablony hodů',
        dnd5e2014: 'Roll20: šablony hodů D&D 5e (2014)',
        sheets: 'Zdrojový kód listů postav Roll20',
      },
      rolls: {
        heading: 'Kontroly hodu',
        points: [
          'Výsledek hodu: kritický zásah (nejvyšší stěna kostky nebo rozsah cs), kritické selhání (1 nebo rozsah cf), úspěch (aspoň jedna kostka splní cíl zapsaný v hodu, např. 1d20>15 nebo sada kostek 5d6>4), neúspěch (hod s cílem bez úspěchů). Více výsledků znamená kterýkoli z nich.',
          'Úspěch a neúspěch fungují jen u hodů, které nesou vlastní cíl. Útoky, záchranné hody a ověření vlastností z listů postav D&D jsou prosté hody jako 1d20+5, protože list nezná OČ ani SO, takže nikdy nejsou úspěchem ani neúspěchem. Chcete-li reagovat na dosažení OČ nebo SO, použijte Součet hodu, např. >=15.',
          'Součet hodu: číslo, porovnání jako >=15 nebo rozsah jako 19-20.',
          'Přirozená kostka: stěna, na kterou kostka padla, např. 20 nebo <=2.',
          'Kontrolované kostky: auto sleduje jen d20, pokud se házela, takže kostky zranění s nejvyšší stěnou se nepočítají jako kritické zásahy. Chcete-li to změnit, zvolte Jakákoli kostka nebo velikost jako d100.',
          'Zahozené kostky (výhoda a nevýhoda) a přehozené kostky se ignorují.',
          'List D&D 5E by Roll20 (2014) vždy hází dvěma d20 (r1 a r2). CRL kontroluje ten, který list ponechá: r1 při běžném hodu, vyšší při výhodě a nižší při nevýhodě. Když je list nastaven na hod vždy s výhodou, ukáže oba a hráč si vybere, takže CRL kontroluje oba. Posluchač s r2=## v textu stále kontroluje r2.',
          'Posluchač se spustí, když aspoň jeden hod splní všechny kontroly hodu.',
        ],
      },
      commands: {
        heading: 'Příkazy chatu',
        intro: 'Každý příkaz je jen pro PJ. Posluchače lze označit jeho názvem nebo ID.',
        mods: 'Jiné mody, jako jsou ScriptCards, mohou také odesílat tyto příkazy. Jejich odpovědi dostane PJ šeptem.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      options: {
        heading: 'Volby posluchače',
        intro:
          'Přidejte je k !crl new nebo !crl edit. Filtr vymažete tak, že ho necháte prázdný nebo použijete -. --commands musí být poslední.',
        colOption: 'Volba',
        colDesc: 'Význam',
        templates:
          'Názvy šablon hodů oddělené mezerami. none = žádná šablona. Viz Názvy šablon hodů výše.',
        types: 'Typy zpráv oddělené mezerami: {types}.',
        text: 'Hledaný text. Části oddělte &&. ## označuje inline hod.',
        exclude:
          'Text, který zastaví posluchače: pokud se objeví kterákoli část, nespustí se. Části oddělte &&. Hledá se stejně jako --text.',
        regex: 'on pro čtení textu jako regulárních výrazů, off pro prostý text.',
        who: 'Jména mluvčích nebo postav oddělená čárkami.',
        players: 'Zobrazovaná jména hráčů oddělená čárkami.',
        fields:
          'Podmínky polí šablony oddělené &&: name=value (je), name!=value (není), name~text (obsahuje), name!~text (neobsahuje). Při --regex on čte ~ regulární výraz.',
        results:
          'crit, fumble, success a/nebo fail. success a fail potřebují cíl v hodu, např. 1d20>15.',
        total: 'Součet hodu: 15, >=15, <5 nebo 19-20.',
        natural: 'Stěna přirozené kostky: 20, <=2 nebo 19-20.',
        dice: 'auto, any nebo velikost kostky jako 20.',
        cooldown: 'Počet sekund, než se posluchač může znovu spustit.',
        stop: 'on zastaví kontrolu dalších posluchačů, jakmile se tento spustí.',
        speaker: 'default, crl nebo roller.',
        buttons:
          'Jak vypadají tlačítka [label](!command): default, roll20 (růžová) nebo crl (tmavá).',
        hide: 'on skryje příkazy za tlačítky před hráči, off je nechá viditelné, případně default.',
        enabled: 'on nebo off.',
        name: 'Přejmenuje posluchače.',
        commands: 'Příkazy ke spuštění. Řádky oddělte pomocí \\\\.',
      },
      placeholders: {
        heading: 'Zástupné symboly',
        intro: 'Tyto symboly se při spuštění posluchače nahradí v jeho příkazech.',
        colName: 'Zástupný symbol',
        colDesc: 'Nahradí se',
        who: 'Jméno zobrazené v chatu.',
        character: 'Jméno postavy ze šablony hodu, nebo jméno zobrazené v chatu.',
        characterid:
          'ID postavy, která házela, pro případ, že má více postav stejné jméno. Prázdné, když list uvádí jen jméno a to může patřit více postavám.',
        player: 'Zobrazované jméno hráče.',
        playerid: 'ID hráče, který házel. Prázdné, když hod provedl jiný mod.',
        rollid:
          'Kód, který je při každém spuštění posluchače nový a ve všech jeho příkazech stejný. SmartAoE podle něj přijme jen první kliknutí.',
        template: 'Název šablony hodu.',
        total: 'Součet hodu, který odpovídal (nebo prvního hodu).',
        natural: 'Přirozená d20 (nebo první kostka) tohoto hodu.',
        result: 'crit, fumble, success nebo fail, pokud byl některý požadován.',
        expression: 'Výraz hodu, např. 1d20+5.',
        table: 'Výsledky náhodných tabulek tohoto hodu.',
        listener: 'Název posluchače.',
        field:
          'Pole šablony hodu, např. ${field:rname} (inline hody se zobrazí jako jejich součty).',
      },
      running: {
        heading: 'Jak se příkazy spouštějí',
        points: [
          'Každý řádek se odešle jako samostatná zpráva v chatu, kromě bloku {{ … }} rozloženého na více řádků (šablona hodu nebo skript ScriptCards), který zůstane pohromadě.',
          'Příkazy se odesílají jako CRL, nebo jako postava, která házela, podle nastavení posluchače nebo globálního nastavení. Jiné mody vidí příkazy odeslané CRL, jako by přišly z API.',
          'Příkazy mohou používat inline hody, šablony hodů, @{Character|attribute} a %{Character|ability}. Odkazy na vybraný žeton (@{selected|…}) a dotazy (?{…}) nefungují, protože není koho se zeptat.',
          'Tlačítka se zapisují jako [label](!command). Styl tlačítek je vykreslí růžově jako v Roll20, nebo v tmavém stylu CRL.',
          'Skrýt příkazy tlačítek zabrání hráčům přečíst si, co tlačítko dělá: tlačítko nese jen kód a příkaz si nechá CRL. Popisek je dál vidět, takže pokud má součet zůstat tajný, nedávejte do něj ${total}. Vlastní hod listu se nemění. Dotazy, @{selected|…} a @{target|…} v příkazu dál fungují, když místo @ napíšete &#64; a místo ? napíšete &#63;.',
          'Skrytý příkaz odesílá samo CRL, takže ho jiné mody vidí, jako by přišel z API, a ne od hráče. Pro SmartAoE přidejte --selectedID|${characterid} --playerID|${playerid}.',
          'Když hráč i PJ dostanou každý své tlačítko, fungují obě. Pro SmartAoE 1.5.0 nebo novější přidejte k oběma --once|${rollid}: první kliknutí efekt umístí a kdo klikne později, dostane zprávu, že tlačítko už není dostupné.',
          'Když je hráč, který házel, zároveň PJ, zpráva šeptaná tomuto hráči se vynechá, pokud zpráva šeptaná gm říká totéž nebo má stejná tlačítka.',
          'Posluchači se kontrolují postupně. Posluchač s volbou Zastavit po tomto zabrání, aby se na stejnou zprávu spustili další posluchači.',
          'Prodleva zabrání posluchači, aby se po daný počet sekund znovu spustil.',
          'CRL ignoruje své vlastní zprávy. Pokud se posluchač přesto spustí více než 20krát za 10 sekund, vypne se a PJ dostane zprávu.',
        ],
      },
      inspector: {
        heading: 'Inspektor',
        points: [
          'Klikněte na Prozkoumat další zprávu a pak hoďte. CRL pošeptá, co viděl: typ zprávy, mluvčího, postavu, šablonu a její pole, každý hod s jeho kostkami, text, ve kterém posluchači hledají, surový obsah (zprávu tak, jak ji poslal Roll20, se zkrácenými vloženými obrázky, a v níž hledá i --text) a proč se který posluchač spustil či nespustil.',
          'Použijte ho ke zjištění názvu šablony listu nebo k zobrazení toho, co posílá list Beacon (např. D&D 2024).',
          'Listy Beacon posílají místo šablon hodů karty hodů. CRL je umí číst: šablonou je první třída karty (dnd-2024 pro D&D 2024), postava, titulek (např. Dexterity Check) a subcategory se stanou poli a každý hod v rozpisu je hod, takže kontroly crit, fumble, total a natural fungují.',
        ],
      },
      settings: {
        heading: 'Nastavení',
        intro:
          'Měňte je pomocí !crl config nebo tlačítkem Nastavení. Některá lze nastavit i ve volbách One-Click modu.',
        colKey: 'Nastavení',
        colName: 'Název',
        colDesc: 'Popis',
      },
      storage: {
        heading: 'Kde jsou posluchači uloženi',
        body: 'Každý posluchač je schopnost archivované postavy „{character}“. Schopnost obsahuje příkazy, takže je můžete upravovat v deníku v plném editoru maker. Její popis obsahuje pravidla posluchače, díky čemuž posluchači přežijí i kopírování hry. Smazáním schopnosti smažete i jejího posluchače; ručně přidaná schopnost se v nabídce objeví jako vypnutá.',
      },
      upgrading: {
        heading: 'Přechod z verze 1',
        points: [
          'Posluchači z verze 1 se při prvním spuštění převedou a zachovají si své příkazy.',
          'Text obsahující jen běžné znaky se stane prostým textem a nově nerozlišuje velká a malá písmena. Text se symboly regulárních výrazů zůstane regulárním výrazem.',
          'Posluchači s výsledkem hodu, ale bez ##, dříve selhávali s chybou „not parseable“; nyní kontrolují každý hod ve zprávě.',
          'Neúspěch nyní znamená hod na cíl bez úspěchů; hod přesně na cíl je úspěch.',
          'Verze 1 kontrolovala každou zprávu včetně příkazů API, jako je !splay fireballsound, takže převedení posluchači kontrolují všechny typy zpráv. Posluchači aktualizovaní verzemi 2.0.0 až 2.1.0 příkazy API přeskakují; když by poprvé odpovídali příkazu API, CRL pošeptá PJ tlačítko, které to opraví.',
          'Chcete-li opravit všechny převedené posluchače najednou, napište !crl allowapi. Vypíše posluchače, kteří přeskakují příkazy API, a před změnou se zeptá.',
          'Příkazy verze 1 stále fungují:',
        ],
        colV1: 'Verze 1',
        colV2: 'Verze 2',
      },
      troubleshooting: {
        heading: 'Řešení problémů',
        points: [
          'Nic se neděje: ověřte, že je zapnuté Naslouchání i posluchač, a pak pomocí inspektoru zjistěte, který filtr selhává.',
          'Hody listu nejsou rozpoznány: jeden prozkoumejte; filtrujte podle názvu šablony a polí, které ukáže.',
          'Listy Beacon (např. D&D 2024) vyžadují sandbox Experimental Mod, aby mody viděly jejich hody.',
          'Příkazy s @{…} nebo %{…} o ně při psaní do !crl přijdou; upravte raději schopnost v deníku.',
          'Kostky zranění se počítají jako kritické zásahy: nastavte Kontrolované kostky na d20.',
          'Chyby se zapisují do konzole API s předponou „Customizable Roll Listener“.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk zvolte pomocí !crl config language nebo volby One-Click Language. Podporované jazyky:',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Název v daném jazyce',
        switch: 'Kliknutím na kód přepnete na daný jazyk.',
      },
      credits: {
        heading: 'Poděkování',
        original: 'Původní mod od',
        maintainer: 'Verze 2 od',
        support: 'Problémy hlaste na fórech Roll20 nebo v repozitáři na GitHubu.',
        wiki: 'Wiki stránka verze 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** je nainstalován. Spouští příkazy chatu, když se v chatu objeví odpovídající hod nebo zpráva. Prvního posluchače vytvoříte tlačítkem {button}, nebo otevřete podklad Nápověda.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** je připraven.',
      hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v Nastavení „{setting}“.',
    },
  };

  const TRANSLATION$i = {
    titles: {
      settings: 'CRL-indstillinger',
      languages: 'Vælg et sprog',
      help: 'CRL-kommandoer',
      confirm: 'Bekræft venligst',
      inspect: 'CRL-inspektør',
      listener: 'Lytter: {name}',
      listenerCommands: 'Kommandoer: {name}',
    },
    menu: {
      listening: 'Lytning',
      listeners: 'Lyttere (tjekkes i denne rækkefølge)',
      noListeners: 'Ingen lyttere endnu. Klik på Ny lytter for at oprette en.',
      noCommands: 'Ingen kommandoer endnu.',
      commandsHint:
        'Adskil linjer med \\\\, når du skriver kommandoer i chatten. Til @{...}- eller %{...}-referencer skal du i stedet redigere evnen i Journal, fordi chatten erstatter dem, før CRL ser dem.',
    },
    buttons: {
      back: 'Tilbage',
      change: 'Skift',
      confirmDelete: 'Ja, slet den',
      delete: 'Slet',
      edit: 'Rediger',
      help: 'Hjælp',
      inspect: 'Inspicér næste besked',
      inspectOff: 'Stop inspektion',
      new: 'Ny lytter',
      openJournal: 'Åbn i Journal',
      rebuildJournal: 'Genopbyg handouts',
      rename: 'Omdøb',
      setCommands: 'Angiv kommandoer',
      settings: 'Indstillinger',
      test: 'Test',
      enable: 'Slå til',
      disable: 'Slå fra',
      menu: 'Lyttere',
      turnOn: 'Lytning til',
      turnOff: 'Lytning fra',
      hideReady: 'Skjul ved indlæsning',
      allowApi: 'Tjek API-kommandoer',
      allowApiAll: 'Ret alle lyttere',
      confirmAllowApi: 'Ja, skift dem',
    },
    prompts: {
      newName: 'Navn på den nye lytter',
      name: 'Nyt navn',
      target: 'Lytterens navn',
      commands: 'Kommandoer – adskil linjer med to omvendte skråstreger',
      templates:
        'Slagskabeloner adskilt af mellemrum – none for ingen skabelon – tom for alle – Inspicér viser skabelonen for et slag',
      types: 'Beskedtyper adskilt af mellemrum – tom for alle undtagen api',
      text: 'Tekst at søge efter – se Hjælp-handoutet – tom for alle',
      exclude: 'Tekst der stopper lytteren – adskil stykker med && – tom for ingen',
      regex: 'Hvordan teksten skal læses',
      who: 'Navne på talere eller figurer adskilt af kommaer – tom for alle',
      players: 'Spillernavne adskilt af kommaer – tom for alle',
      fields: 'Skabelonfelter som subcategory=Attack && title~sword – tom for alle',
      results: 'Slagresultat',
      total: 'Slagtotal som 15 eller 19-20 – se Hjælp-handoutet – tom for alle',
      natural: 'Naturligt terningresultat som 20 eller 1-2 – tom for alle',
      dice: 'Hvilke terninger tjekkene ser på',
      cooldown: 'Sekunder før den kan udløses igen – 0 for ingen',
      speaker: 'Send kommandoer som',
      buttons: 'Knapstil',
      hide: 'Skjul knapkommandoer for spillere',
    },
    choices: {
      critOrFumble: 'Kritisk eller fumble',
    },
    values: {
      on: 'Til',
      off: 'Fra',
      none: 'Ingen',
      any: 'Alle',
      allButApi: 'Alle (ikke API-kommandoer)',
      plain: 'Almindelig tekst',
      regex: 'Regulært udtryk',
      diceAuto: 'Auto (d20’ere hvis slået)',
      diceAny: 'Enhver terning',
      seconds: '{seconds} s',
      speaker: {
        default: 'Standardindstilling',
        crl: 'CRL',
        roller: 'Den der slog',
      },
      buttons: { roll20: 'Roll20 (lyserød)', crl: 'CRL (mørk)' },
    },
    results: {
      crit: 'Kritisk',
      fumble: 'Fumble',
      success: 'Succes',
      fail: 'Fiasko',
    },
    fields: {
      enabled: 'Til',
      templates: 'Slagskabeloner',
      types: 'Beskedtyper',
      text: 'Tekst',
      exclude: 'Udelukket tekst',
      regex: 'Teksten er',
      who: 'Talere / figurer',
      players: 'Spillere',
      fields: 'Skabelonfelter',
      results: 'Slagresultat',
      total: 'Slagtotal',
      natural: 'Naturlig terning',
      dice: 'Tjekkede terninger',
      cooldown: 'Ventetid',
      stop: 'Stop efter denne',
      speaker: 'Send som',
      buttons: 'Knapstil',
      hide: 'Skjul knapkommandoer',
      commands: 'Kommandoer',
    },
    settings: {
      enabled: {
        label: 'Lytning',
        desc: 'Slår alle lyttere til eller fra på én gang.',
      },
      speaker: {
        label: 'Send kommandoer som',
        desc: 'Hvem lytterkommandoer sendes som, medmindre en lytter siger andet: CRL eller den figur (eller spiller), hvis besked udløste den.',
      },
      buttonStyle: {
        label: 'Knapstil',
        desc: 'Hvordan [label](!command)-knapper i lytterkommandoer ser ud, medmindre en lytter siger andet: Roll20’s egen lyserøde eller CRL’s mørke stil.',
      },
      hideButtonCommands: {
        label: 'Skjul knapkommandoer',
        desc: 'Holder kommandoen bag en knap, og en eventuel skadetotal i den, skjult for spillerne. Hviskede beskeder til GM’en ændres ikke.',
      },
      listenToMods: {
        label: 'Lyt til andre mods',
        desc: 'Om chatbeskeder fra andre mods kan udløse lyttere. CRL reagerer aldrig på sine egne beskeder.',
      },
      language: {
        label: 'Sprog',
        desc: 'Sprog for menuer, beskeder og handouts.',
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved indlæsning',
        desc: 'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til GM’en, hver gang API-sandboxen starter.',
      },
    },
    inspect: {
      type: 'Type',
      who: 'Taler',
      character: 'Figur',
      player: 'Spiller',
      template: 'Slagskabelon',
      keys: 'Beskedegenskaber',
      extras: 'Ekstra beskeddata',
      fields: 'Skabelonfelter',
      rolls: 'Slag',
      dice: 'terninger',
      table: 'tabel',
      target: 'har et succesmål',
      notKept: 'ikke beholdt af arket, så ikke tjekket',
      crit: 'krit',
      fumble: 'fumble',
      text: 'Tekst (som lyttere læser den)',
      raw: 'Råt indhold',
      listeners: 'Lyttere',
      matched: 'ville udløse {result}',
      reasons: {
        disabled: 'slået fra',
        type: 'beskedtypen passer ikke',
        template: 'slagskabelonen passer ikke',
        who: 'taler eller figur passer ikke',
        player: 'spilleren passer ikke',
        field: 'skabelonfelt passer ikke',
        text: 'teksten blev ikke fundet',
        exclude: 'udelukket tekst fundet',
        roll: 'intet slag opfylder slagbetingelserne',
      },
    },
    messages: {
      upgraded:
        'Opgraderet fra version 1. {count} lytter(e) blev konverteret, og deres kommandoer er bevaret.',
      restored: 'Gendannede {count} lytter(e) fra lagerfiguren.',
      adopted:
        'Fandt {count} evne(r) på lagerfiguren uden lytterregler. De er tilføjet slået fra; opsæt dem fra menuen.',
      removed: 'Fjernede {count} lytter(e), hvis evne var slettet.',
      listeningOff: 'Lytning er slået fra. Skriv !crl on for at slå den til.',
      readyHint: '{count} lytter(e). Skriv !crl for menuen eller !crl help for alle kommandoer.',
      apiSkipped:
        'Lytteren "{name}" ville matche denne API-kommando, men den springer API-kommandoer over. Lyttere fra version 1 tjekkede dem; opgraderinger før 2.2.0 fjernede det.',
      confirmAllowApi:
        '{count} lytter(e) springer API-kommandoer over: {names}. Skal de alle tjekke API-kommandoer, som lyttere i version 1 gjorde? Lyttere lavet i version 2 springer også API-kommandoer over, så fortsæt kun, hvis hver af dem skal reagere på kommandoer som !splay.',
      allowApiDone: '{count} lytter(e) tjekker nu API-kommandoer.',
      allowApiNone: 'Alle lyttere tjekker allerede API-kommandoer.',
      loopStopped:
        'Lytteren "{name}" blev udløst for ofte på kort tid, sandsynligvis fordi dens kommandoer udløser den igen, så den er slået fra.',
      noCommands: 'Lytteren "{name}" har ingen kommandoer at køre.',
      tested: 'Kørte kommandoerne for "{name}" ({count} besked(er)).',
      confirmDelete: 'Slet lytteren "{name}" og dens kommandoer? Dette kan ikke fortrydes.',
      deleted: 'Slettede lytteren "{name}".',
      inspectOn: 'Den næste chatbesked bliver inspiceret, og resultatet hvisket til dig.',
      inspectOff: 'Inspektøren er slået fra.',
      journalRebuilt: 'Genopbyggede handoutsene "{help}" og "{deck}".',
    },
    errors: {
      gmOnly: 'Kun en GM kan bruge Customizable Roll Listener-kommandoer.',
      unexpected: 'Noget gik galt: {message}',
      unknownCommand: 'Ukendt kommando "{command}".',
      badOption: 'Ukendt valgmulighed --{option}.',
      notFound: 'Der er ingen lytter ved navn "{name}".',
      nameRequired: 'Angiv venligst et lytternavn.',
      nameInvalid: 'Navnet "{name}" kan ikke bruges.',
      nameTaken: 'Der findes allerede en lytter ved navn "{name}".',
      badOnOff: 'Værdien "{value}" er ikke gyldig for --{option}.',
      badType: 'Ukendt(e) beskedtype(r): {value}.',
      badRegex: 'Det regulære udtryk "{term}" er ikke gyldigt: {error}',
      tooManyTerms: 'En lytter kan højst søge efter {max} tekststykker.',
      badField: 'Skabelonfeltbetingelsen "{term}" kan ikke læses.',
      tooManyFields: 'En lytter kan højst tjekke {max} skabelonfelter.',
      badResult: 'Ukendt(e) slagresultat(er): {value}.',
      badComparison: 'Værdien "{value}" er ikke gyldig for --{option}.',
      badDice: 'Værdien "{value}" er ikke gyldig for --dice.',
      badCooldown: 'Værdien "{value}" er ikke gyldig for --cooldown.',
      badSpeaker: 'Værdien "{value}" er ikke gyldig for --speaker.',
      badButtons: 'Værdien "{value}" er ikke gyldig for --buttons.',
      badHide: 'Værdien "{value}" er ikke gyldig for --hide.',
      buttonGone: 'Denne knap er for gammel til at bruge.',
      noStore: 'Lagerfiguren kunne ikke oprettes.',
      badSetting: 'Ukendt indstilling "{key}".',
      badSettingValue: 'Værdien "{value}" er ikke gyldig for {key}.',
    },
    hints: {
      gmOnly: 'Bed din GM om at opsætte lyttere for dig.',
      unknownCommand: 'Skriv !crl help for at se alle kommandoer.',
      badOption:
        'Valgmulighederne er --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name og --commands.',
      notFound: 'Skriv !crl for at se listen over lyttere.',
      nameInvalid:
        'Brug op til {max} tegn, uden disse: | { } [ ] \\ @ % # ? ~ eller "--", og start ikke med "-".',
      badOnOff: 'Brug on eller off.',
      badField:
        'Brug et feltnavn, derefter = (er), != (er ikke), ~ (indeholder) eller !~ (indeholder ikke), og derefter værdien, som subcategory=Attack. Inspicér viser felterne i et slag.',
      badType: 'Beskedtyper er: {types}.',
      badResult: 'Brug crit, fumble, success eller fail.',
      badComparison:
        'Brug et tal, en sammenligning som >=15 eller <3, eller et interval som 19-20.',
      badDice: 'Brug auto, any eller en terningstørrelse som 20 eller d20.',
      badCooldown: 'Brug et helt antal sekunder fra 0 til 3600.',
      badSpeaker: 'Brug default, crl eller roller.',
      badButtons: 'Brug default, roll20 eller crl.',
      badHide: 'Brug default, on eller off.',
      buttonGone: 'CRL gemmer de seneste {count} skjulte knapper. Slå igen for at få en ny.',
      badSetting: 'Indstillinger er: {keys}.',
      noStore: 'Tjek API-konsollen for fejl, og genstart derefter sandboxen.',
    },
    help: {
      menu: 'Vis listen over lyttere.',
      new: 'Opret en lytter. Valgmuligheder kan tilføjes med det samme.',
      show: 'Vis en lytter og dens indstillinger med knapper til at ændre dem.',
      edit: 'Ændr en lytter. Lad et filter være tomt (eller brug -) for at rydde det.',
      commands: 'Erstat en lytters kommandoer. Alt efter --commands bruges, så sæt det sidst.',
      enable: 'Slå en lytter til eller fra.',
      move: 'Flyt en lytter frem eller tilbage i den rækkefølge, lyttere tjekkes i.',
      test: 'Kør en lytters kommandoer nu, som om der var slået en naturlig 20.',
      delete: 'Slet en lytter og dens kommandoer (spørger først).',
      allowApi:
        'Lad alle lyttere, der springer API-kommandoer over, tjekke dem, som lyttere i version 1 gjorde (spørger først).',
      inspect: 'Hvisk en gennemgang af den næste chatbesked, og hvilke lyttere den ville udløse.',
      inspectOff: 'Stop med at vente på en besked at inspicere.',
      onOff: 'Slå al lytning til eller fra.',
      config: 'Vis eller ændr de globale indstillinger.',
      journal: 'Genopbyg handoutsene Hjælp og Kommandopanel.',
      help: 'Vis denne liste.',
      optionsTitle: 'Valgmuligheder',
      options:
        'Valgmuligheder: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name og --commands. Navne kan bruges i stedet for ID’er.',
      placeholders:
        'Kommandoer kan bruge ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} og ${field:name}.',
      handouts: 'Handoutet "{help}" forklarer alt; handoutet "{deck}" har knapper.',
    },
    store: {
      bio: 'Denne figur tilhører modden Customizable Roll Listener. Hver evne er én lytter: evnen indeholder kommandoerne, der skal køres, og dens beskrivelse indeholder lytterens regler.',
      bioHelp:
        'Du kan redigere kommandoerne her. Ændr reglerne med !crl eller fra handoutet Kommandopanel. Sletter du en evne, slettes dens lytter.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      listeners: 'Lyttere',
      listenersDesc: 'Se, opret, ændr og test lyttere.',
      listening: 'Lytning',
      listeningDesc: 'Slå alle lyttere til eller fra på én gang.',
      tools: 'Værktøjer',
      toolsDesc: 'Inspicér en chatbesked, ændr indstillinger, genopbyg handouts eller læs hjælpen.',
      footer: 'Alle kommandoer er kun for GM’en. Se handoutet "{help}" for detaljer.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hør terningerne, hør handlingen',
      footer: 'Knapper til alle kommandoer findes i handoutet "{deck}".',
      overview: {
        heading: 'Overblik',
        body: 'Customizable Roll Listener (CRL) holder øje med chatten og kører kommandoer efter dit valg, når en besked matcher en lytter. En lytter kan se på slagskabelonen, teksten, hvem der sendte beskeden, og slagene i den: kritiske slag, fumbles, succeser, fiaskoer, totaler og naturlige terningresultater. Kommandoer kan være alt, hvad du kunne skrive i chatten, også andre mods’ kommandoer, så CRL kan afspille lyde, slå på tabeller, sende emotes, sætte statusmarkører og meget mere.',
      },
      quickStart: {
        heading: 'Hurtig start',
        steps: [
          'Skriv !crl i chatten (eller klik på Lyttere i handoutet Kommandopanel).',
          'Klik på Ny lytter, og giv den et navn, f.eks. Kritlyd.',
          'Klik på Skift ud for Slagresultat, og vælg Kritisk.',
          'Klik på Angiv kommandoer, og skriv, hvad der skal køres, f.eks. !roll20AM --audio,play|Crit.',
          'Klik på Test for at tjekke kommandoerne, og slå derefter et angreb. Brug Inspicér næste besked, hvis den ikke udløses.',
        ],
      },
      examples: {
        heading: 'Eksempler',
        points: [
          'Lyd ved ethvert kritisk slag fra ethvert ark: --results crit',
          'Fumbletabel ved en naturlig 1 i angrebsskabelonen til D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reagér på et resultat fra en slagtabel: --text Combat',
          'Kun for én figur: --who Alice',
          'En total på 20 eller mere på det første inline-slag i et "Strength"-slag: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Kritlyd --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Fumble --natural 1 --dice 20 --commands /em fumler! \\\\ /roll 1t[Fumbles]',
          '!crl new Fortæller --results crit fumble --speaker crl --commands /desc ${who} slog ${result}!',
        ],
      },
      matching: {
        heading: 'Hvad en lytter tjekker',
        points: [
          'En lytter udløses, når alle dens filtre matcher. Tomme filtre matcher alt.',
          'Slagskabeloner: skabelonens navn, f.eks. atkdmg eller simple. "none" matcher beskeder uden skabelon. Flere navne betyder et hvilket som helst af dem.',
          'Beskedtyper: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-ark) og api. Når feltet er tomt, tjekkes alle typer undtagen api-kommandoer.',
          'Tekst: et eller flere tekststykker, adskilt af &&, som alle skal forekomme. Der skelnes ikke mellem store og små bogstaver. Tekst findes også i slagtotaler og resultater fra slagtabeller, og i beskedens rå indhold, som Inspicér viser under Råt indhold: for et Beacon-kort er det dets HTML.',
          '## i teksten står for et inline-slag; slagtjekkene ser så kun på de slag, der findes dér. Uden ## tjekkes alle slag i beskeden.',
          'Teksten kan være et regulært udtryk i stedet for almindelig tekst (--regex on).',
          'Udelukket tekst: tekststykker, adskilt af &&, som stopper lytteren, når et af dem forekommer, f.eks. --text sword --exclude dagger. De søges som teksten og læses som regulære udtryk med --regex on.',
          'Talere / figurer: navnet vist i chatten eller figurnavnet i slagskabelonen. Spillere: spillerens visningsnavn.',
          'Skabelonfelter: betingelser for de felter, Inspicér viser, som subcategory=Attack eller title~sword, adskilt af &&. = og != sammenligner hele værdien, ~ og !~ søger efter tekst i den, og der skelnes ikke mellem store og små bogstaver. Et manglende felt tæller som tomt. Brug det frem for --text, når du mener ét felt, for --text søger også i et Beacon-korts skjulte HTML.',
        ],
      },
      templates: {
        heading: 'Navne på slagskabeloner',
        points: [
          'En slagskabelon er det layout, et ark bruger til sine slagkort. Dens navn er delen efter template: i en makro, så &{template:atkdmg} er skabelonen atkdmg. Hvert ark har sine egne navne.',
          'Den hurtigste måde at finde et navn på: klik på Inspicér næste besked, slå slaget fra arket, og læs linjen Slagskabelon, som CRL hvisker tilbage.',
          'Du kan også læse navnet i makroen bag en knap på arket eller i arkets kildekode på GitHub, hvor hver skabelon er en <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Skabeloner for almindelige ark:',
        ],
        colSheet: 'Ark',
        colNames: 'Skabelonnavne',
        anyGame: 'Alle spil (indbygget)',
        links: 'Mere om slagskabeloner:',
        builtIn: 'Roll20: indbyggede slagskabeloner',
        dnd5e2014: 'Roll20: slagskabeloner til D&D 5e (2014)',
        sheets: 'Kildekode til Roll20-figurark',
      },
      rolls: {
        heading: 'Slagtjek',
        points: [
          'Slagresultat: kritisk (terningens højeste side eller cs-intervallet), fumble (en 1’er eller cf-intervallet), succes (mindst én terning når det mål, der står i slaget, som 1d20>15 eller terningpuljen 5d6>4), fiasko (et slag med et mål og ingen succeser). Flere resultater betyder et hvilket som helst af dem.',
          'Succes og fiasko virker kun med slag, der har deres eget mål. Angreb, redningsslag og evneprøver fra D&D-ark er almindelige slag som 1d20+5, fordi arket ikke kender AC eller DC, så de er aldrig en succes eller en fiasko. Brug Slagtotal, som >=15, for at reagere på at nå en AC eller DC.',
          'Slagtotal: et tal, en sammenligning som >=15 eller et interval som 19-20.',
          'Naturlig terning: den side, en terning landede på, f.eks. 20 eller <=2.',
          'Tjekkede terninger: auto ser kun på d20’ere, når der blev slået en, så skadesterninger, der slår deres højeste side, tæller ikke som kritiske slag. Vælg Enhver terning eller en størrelse som d100 for at ændre det.',
          'Fravalgte terninger (fordel og ulempe) og omslåede terninger ignoreres.',
          'D&D 5E by Roll20 (2014)-arket slår altid to d20’ere (r1 og r2). CRL tjekker den, arket beholder: r1 ved et normalt slag, den højeste med fordel og den laveste med ulempe. Når arket er sat til altid at slå med fordel, viser det begge, og spilleren vælger, så CRL tjekker begge. En lytter med r2=## i sin tekst tjekker stadig r2.',
          'En lytter udløses, når mindst ét slag opfylder alle slagtjek.',
        ],
      },
      commands: {
        heading: 'Chatkommandoer',
        intro: 'Alle kommandoer er kun for GM’en. En lytter kan angives med sit navn eller sit ID.',
        mods: 'Andre mods, såsom ScriptCards, kan også sende disse kommandoer. Deres svar bliver hvisket til GM’en.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      options: {
        heading: 'Valgmuligheder for lyttere',
        intro:
          'Tilføj disse til !crl new eller !crl edit. Lad et filter være tomt, eller brug -, for at rydde det. --commands skal komme sidst.',
        colOption: 'Valgmulighed',
        colDesc: 'Betydning',
        templates:
          'Navne på slagskabeloner adskilt af mellemrum. none = ingen skabelon. Se Navne på slagskabeloner ovenfor.',
        types: 'Beskedtyper adskilt af mellemrum: {types}.',
        text: 'Tekst at finde. Adskil stykker med &&. ## markerer et inline-slag.',
        exclude:
          'Tekst der stopper lytteren: hvis et af stykkerne forekommer, udløses den ikke. Adskil stykker med &&. Søges som --text.',
        regex: 'on for at læse teksten som regulære udtryk, off for almindelig tekst.',
        who: 'Navne på talere eller figurer adskilt af kommaer.',
        players: 'Spilleres visningsnavne adskilt af kommaer.',
        fields:
          'Betingelser for skabelonfelter, adskilt af &&: name=value (er), name!=value (er ikke), name~text (indeholder), name!~text (indeholder ikke). Med --regex on læser ~ et regulært udtryk.',
        results:
          'crit, fumble, success og/eller fail. success og fail kræver et mål i slaget, som 1d20>15.',
        total: 'Slagtotal: 15, >=15, <5 eller 19-20.',
        natural: 'Naturlig terningside: 20, <=2 eller 19-20.',
        dice: 'auto, any eller en terningstørrelse som 20.',
        cooldown: 'Sekunder, før lytteren kan udløses igen.',
        stop: 'on for at stoppe tjek af senere lyttere, når denne udløses.',
        speaker: 'default, crl eller roller.',
        buttons:
          'Hvordan [label](!command)-knapper ser ud: default, roll20 (lyserød) eller crl (mørk).',
        hide: 'on for at skjule kommandoerne bag knapper for spillerne, off for at lade dem være, eller default.',
        enabled: 'on eller off.',
        name: 'Omdøber lytteren.',
        commands: 'Kommandoerne, der skal køres. Adskil linjer med \\\\.',
      },
      placeholders: {
        heading: 'Pladsholdere',
        intro: 'Disse erstattes i en lytters kommandoer, når den udløses.',
        colName: 'Pladsholder',
        colDesc: 'Erstattes med',
        who: 'Navnet vist i chatten.',
        character: 'Figurnavnet fra slagskabelonen eller navnet vist i chatten.',
        characterid:
          'ID’et på den figur, der slog, til når flere figurer har samme navn. Tomt, når arket kun angiver et navn, og det kan være mere end én figur.',
        player: 'Spillerens visningsnavn.',
        playerid: 'ID’et på den spiller, der slog. Tomt, når en anden Mod lavede slaget.',
        rollid:
          'En kode, der er ny, hver gang lytteren udløses, og den samme i alle dens kommandoer. SmartAoE bruger den til kun at acceptere det første klik.',
        template: 'Slagskabelonens navn.',
        total: 'Totalen af det slag, der matchede (eller det første slag).',
        natural: 'Den naturlige d20 (eller første terning) i det slag.',
        result: 'crit, fumble, success eller fail, når der blev bedt om et.',
        expression: 'Slagudtrykket, f.eks. 1d20+5.',
        table: 'Slagtabelresultater fra det slag.',
        listener: 'Lytterens navn.',
        field:
          'Et felt i slagskabelonen, f.eks. ${field:rname} (inline-slag vises som deres totaler).',
      },
      running: {
        heading: 'Sådan køres kommandoer',
        points: [
          'Hver linje sendes som sin egen chatbesked, bortset fra at en {{ … }}-blok fordelt over flere linjer (en slagskabelon eller et ScriptCards-script) holdes samlet.',
          'Kommandoer sendes som CRL eller som den figur, der slog, alt efter hvad der er valgt for lytteren eller i indstillingerne. Andre mods ser kommandoer sendt af CRL, som om de kommer fra API’et.',
          'Kommandoer kan bruge inline-slag, slagskabeloner, @{Character|attribute} og %{Character|ability}. Referencer til valgt token (@{selected|…}) og forespørgsler (?{…}) virker ikke, fordi der ikke er nogen at spørge.',
          'Knapper skrives som [label](!command). Knapstil tegner dem i Roll20’s lyserøde eller i CRL’s mørke stil.',
          'Skjul knapkommandoer forhindrer spillerne i at læse, hvad en knap gør: knappen indeholder kun en kode, og CRL beholder kommandoen. Teksten på knappen vises stadig, så udelad ${total} fra den for at holde totalen hemmelig. Arkets eget slag ændres ikke. Forespørgsler, @{selected|…} og @{target|…} i kommandoen virker stadig, når de skrives med &#64; i stedet for @ og &#63; i stedet for ?.',
          'CRL sender selv en skjult kommando, så andre Mods ser den, som om den kommer fra API’et og ikke fra spilleren. Til SmartAoE skal du tilføje --selectedID|${characterid} --playerID|${playerid}.',
          'Når spilleren og GM’en hver får en knap, virker begge. Til SmartAoE 1.5.0 eller nyere skal du tilføje --once|${rollid} til begge: Det første klik placerer effekten, og den, der klikker senere, får besked om, at knappen ikke længere er tilgængelig.',
          'Når spilleren, der slog, er GM, udelades en hvisket besked til den spiller, hvis en hvisket besked til gm siger det samme eller har de samme knapper.',
          'Lyttere tjekkes i rækkefølge. En lytter med Stop efter denne forhindrer senere lyttere i at blive udløst af den samme besked.',
          'En ventetid forhindrer en lytter i at blive udløst igen i så mange sekunder.',
          'CRL ignorerer sine egne beskeder. Hvis en lytter alligevel udløses mere end 20 gange på 10 sekunder, slås den fra, og GM’en får besked.',
        ],
      },
      inspector: {
        heading: 'Inspektøren',
        points: [
          'Klik på Inspicér næste besked, og slå så slaget. CRL hvisker, hvad den så: beskedtypen, taleren, figuren, skabelonen og dens felter, hvert slag med dets terninger, teksten som lyttere søger i, det rå indhold (beskeden, som Roll20 sendte den, med indlejrede billeder forkortet, og som --text også søger i), og hvorfor hver lytter blev eller ikke blev udløst.',
          'Brug den til at finde et arks skabelonnavn eller til at se, hvad et Beacon-ark (f.eks. D&D 2024) sender.',
          'Beacon-ark sender slagkort i stedet for slagskabeloner. CRL læser dem: skabelonen er kortets første klasse (dnd-2024 for D&D 2024), figuren, titlen (f.eks. Dexterity Check) og subcategory bliver til felter, og hvert slag i opgørelsen er et slag, så crit-, fumble-, total- og natural-tjek virker.',
        ],
      },
      settings: {
        heading: 'Indstillinger',
        intro:
          'Ændr dem med !crl config eller knappen Indstillinger. Nogle kan også sættes i moddens One-Click-indstillinger.',
        colKey: 'Indstilling',
        colName: 'Navn',
        colDesc: 'Beskrivelse',
      },
      storage: {
        heading: 'Hvor lyttere gemmes',
        body: 'Hver lytter er en evne på den arkiverede figur "{character}". Evnen indeholder kommandoerne, så du kan redigere dem i Journal med den fulde makroeditor. Dens beskrivelse indeholder lytterens regler, hvilket også gør, at lyttere overlever, når spillet kopieres. Sletter du en evne, slettes dens lytter; en evne tilføjet i hånden vises i menuen som slået fra.',
      },
      upgrading: {
        heading: 'Opgradering fra version 1',
        points: [
          'Lyttere fra version 1 konverteres ved første start og beholder deres kommandoer.',
          'Tekst med kun almindelige tegn bliver almindelig tekst og skelner nu ikke mellem store og små bogstaver. Tekst med symboler fra regulære udtryk forbliver et regulært udtryk.',
          'Lyttere med et slagresultat men uden ## fejlede tidligere med "not parseable"; nu tjekker de alle slag i beskeden.',
          'Fiasko betyder nu et slag mod et mål uden succeser; et slag præcis på målet er en succes.',
          'Version 1 tjekkede alle beskeder, også API-kommandoer som !splay fireballsound, så konverterede lyttere tjekker alle beskedtyper. Lyttere opgraderet af version 2.0.0 til 2.1.0 springer API-kommandoer over; første gang en ville have matchet en API-kommando, hvisker CRL en knap til GM’en, der retter det.',
          'Skriv !crl allowapi for at rette alle opgraderede lyttere på én gang. Den viser de lyttere, der springer API-kommandoer over, og spørger, før den ændrer dem.',
          'Kommandoerne fra version 1 virker stadig:',
        ],
        colV1: 'Version 1',
        colV2: 'Version 2',
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Der sker intet: tjek, at Lytning er slået til, og at lytteren er slået til, og brug derefter inspektøren til at se, hvilket filter der fejler.',
          'Et arks slag genkendes ikke: inspicér et; skabelonnavnet og felterne, der vises, er dem, du skal filtrere på.',
          'Beacon-ark (f.eks. D&D 2024) kræver sandboxen Experimental Mod, for at mods kan se deres slag.',
          'Kommandoer, der bruger @{…} eller %{…}, mister dem, når de skrives i !crl; rediger i stedet evnen i Journal.',
          'Skadesterninger tælles som kritiske slag: sæt Tjekkede terninger til d20.',
          'Fejl skrives til API-konsollen med præfikset "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg et sprog med !crl config language eller One-Click-indstillingen Language. Understøttede sprog:',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Navn på eget sprog',
        switch: 'Klik på en kode for at skifte til det sprog.',
      },
      credits: {
        heading: 'Tak til',
        original: 'Oprindelig mod af',
        maintainer: 'Version 2 af',
        support: 'Rapportér problemer på Roll20-forummet eller i GitHub-repositoriet.',
        wiki: 'Wikiside for version 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** er installeret. Den kører chatkommandoer, når et matchende slag eller en matchende besked dukker op i chatten. Lav din første lytter med {button}, eller åbn Hjælp-handoutet.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et lille klar-kort, hver gang API-sandboxen starter.',
    },
  };

  const TRANSLATION$h = {
    titles: {
      settings: 'CRL-instellingen',
      languages: 'Kies een taal',
      help: 'CRL-commando’s',
      confirm: 'Graag bevestigen',
      inspect: 'CRL-inspecteur',
      listener: 'Luisteraar: {name}',
      listenerCommands: 'Commando’s: {name}',
    },
    menu: {
      listening: 'Luisteren',
      listeners: 'Luisteraars (in deze volgorde gecontroleerd)',
      noListeners: 'Nog geen luisteraars. Klik op Nieuwe luisteraar om er een te maken.',
      noCommands: 'Nog geen commando’s.',
      commandsHint:
        'Scheid regels met \\\\ als je commando’s in de chat typt. Bewerk voor @{...}- of %{...}-verwijzingen liever de vaardigheid in het Journal, want de chat vervangt ze voordat CRL ze ziet.',
    },
    buttons: {
      back: 'Terug',
      change: 'Wijzigen',
      confirmDelete: 'Ja, verwijderen',
      delete: 'Verwijderen',
      edit: 'Bewerken',
      help: 'Help',
      inspect: 'Volgend bericht inspecteren',
      inspectOff: 'Inspectie stoppen',
      new: 'Nieuwe luisteraar',
      openJournal: 'Openen in Journal',
      rebuildJournal: 'Handouts opnieuw maken',
      rename: 'Hernoemen',
      setCommands: 'Commando’s instellen',
      settings: 'Instellingen',
      test: 'Testen',
      enable: 'Aanzetten',
      disable: 'Uitzetten',
      menu: 'Luisteraars',
      turnOn: 'Luisteren aan',
      turnOff: 'Luisteren uit',
      hideReady: 'Verbergen bij laden',
      allowApi: 'API-commando’s controleren',
      allowApiAll: 'Alle luisteraars herstellen',
      confirmAllowApi: 'Ja, wijzigen',
    },
    prompts: {
      newName: 'Naam voor de nieuwe luisteraar',
      name: 'Nieuwe naam',
      target: 'Naam van de luisteraar',
      commands: 'Commando’s - scheid regels met twee backslashes',
      templates:
        'Rolsjablonen gescheiden door spaties - none voor geen sjabloon - leeg voor alle - Inspecteren toont het sjabloon van een worp',
      types: 'Berichttypen gescheiden door spaties - leeg voor alle behalve api',
      text: 'Te zoeken tekst - zie de Help-handout - leeg voor alle',
      exclude: 'Tekst die de luisteraar stopt - scheid stukken met && - leeg voor geen',
      regex: 'Hoe de tekst gelezen wordt',
      who: 'Namen van sprekers of personages gescheiden door komma’s - leeg voor iedereen',
      players: 'Spelersnamen gescheiden door komma’s - leeg voor iedereen',
      fields: 'Sjabloonvelden zoals subcategory=Attack && title~sword - leeg voor alle',
      results: 'Worpresultaat',
      total: 'Worptotaal zoals 15 of 19-20 - zie de Help-handout - leeg voor alle',
      natural: 'Natuurlijke worp zoals 20 of 1-2 - leeg voor alle',
      dice: 'Naar welke dobbelstenen de controles kijken',
      cooldown: 'Seconden wachten voordat hij opnieuw activeert - 0 voor geen',
      speaker: 'Commando’s sturen als',
      buttons: 'Knopstijl',
      hide: 'Knopcommando’s verbergen voor spelers',
    },

    choices: {
      critOrFumble: 'Kritiek of blunder',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
      none: 'Geen',
      any: 'Alle',
      allButApi: 'Alle (geen API-commando’s)',
      plain: 'Platte tekst',
      regex: 'Reguliere expressie',
      diceAuto: 'Auto (d20’s indien gegooid)',
      diceAny: 'Elke dobbelsteen',
      seconds: '{seconds} s',
      speaker: {
        default: 'Standaard',
        crl: 'CRL',
        roller: 'De werper',
      },
      buttons: { roll20: 'Roll20 (roze)', crl: 'CRL (donker)' },
    },
    results: {
      crit: 'Kritiek',
      fumble: 'Blunder',
      success: 'Succes',
      fail: 'Mislukt',
    },
    fields: {
      enabled: 'Aan',
      templates: 'Rolsjablonen',
      types: 'Berichttypen',
      text: 'Tekst',
      exclude: 'Uitgesloten tekst',
      regex: 'Tekst is',
      who: 'Sprekers / personages',
      players: 'Spelers',
      fields: 'Sjabloonvelden',
      results: 'Worpresultaat',
      total: 'Worptotaal',
      natural: 'Natuurlijke worp',
      dice: 'Gecontroleerde dobbelstenen',
      cooldown: 'Afkoeltijd',
      stop: 'Hierna stoppen',
      speaker: 'Sturen als',
      buttons: 'Knopstijl',
      hide: 'Knopcommando’s verbergen',
      commands: 'Commando’s',
    },
    settings: {
      enabled: {
        label: 'Luisteren',
        desc: 'Zet alle luisteraars tegelijk aan of uit.',
      },
      speaker: {
        label: 'Commando’s sturen als',
        desc: 'Als wie de commando’s van luisteraars worden gestuurd, tenzij een luisteraar iets anders zegt: CRL, of het personage (of de speler) wiens bericht hem activeerde.',
      },
      buttonStyle: {
        label: 'Knopstijl',
        desc: 'Hoe [label](!command)-knoppen in de commando’s van luisteraars eruitzien, tenzij een luisteraar iets anders zegt: het roze van Roll20 zelf, of de donkere stijl van CRL.',
      },
      hideButtonCommands: {
        label: 'Knopcommando’s verbergen',
        desc: 'Houdt het commando achter een knop, en een eventueel schadetotaal daarin, uit het zicht van de spelers. Fluisterberichten aan de GM veranderen niet.',
      },
      listenToMods: {
        label: 'Luisteren naar andere mods',
        desc: 'Of chatberichten van andere mods luisteraars kunnen activeren. CRL reageert nooit op zijn eigen berichten.',
      },
      language: {
        label: 'Taal',
        desc: 'Taal voor menu’s, berichten en handouts.',
      },
      showReadyMessage: {
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
    },
    inspect: {
      type: 'Soort',
      who: 'Spreker',
      character: 'Personage',
      player: 'Speler',
      template: 'Rolsjabloon',
      keys: 'Berichteigenschappen',
      extras: 'Extra berichtgegevens',
      fields: 'Sjabloonvelden',
      rolls: 'Worpen',
      dice: 'dobbelstenen',
      table: 'tabel',
      target: 'heeft een succesdoel',
      notKept: 'niet behouden door de sheet, dus niet gecontroleerd',
      crit: 'kritiek',
      fumble: 'blunder',
      text: 'Tekst (zoals luisteraars hem lezen)',
      raw: 'Ruwe inhoud',
      listeners: 'Luisteraars',
      matched: 'zou activeren: {result}',
      reasons: {
        disabled: 'uitgeschakeld',
        type: 'berichttype komt niet overeen',
        template: 'rolsjabloon komt niet overeen',
        who: 'spreker of personage komt niet overeen',
        player: 'speler komt niet overeen',
        field: 'sjabloonveld komt niet overeen',
        text: 'tekst niet gevonden',
        exclude: 'uitgesloten tekst gevonden',
        roll: 'geen worp voldoet aan de worpvoorwaarden',
      },
    },
    messages: {
      upgraded:
        'Bijgewerkt vanaf versie 1. {count} luisteraar(s) omgezet, met behoud van hun commando’s.',
      restored: '{count} luisteraar(s) hersteld vanuit het opslagpersonage.',
      adopted:
        '{count} vaardigheid/vaardigheden zonder luisteraarregels gevonden op het opslagpersonage. Ze zijn uitgeschakeld toegevoegd; stel ze in via het menu.',
      removed: '{count} luisteraar(s) verwijderd waarvan de vaardigheid was gewist.',
      listeningOff: 'Luisteren is uitgeschakeld. Typ !crl on om het aan te zetten.',
      readyHint: '{count} luisteraar(s). Typ !crl voor het menu of !crl help voor alle commando’s.',
      apiSkipped:
        'De luisteraar "{name}" zou op dit API-commando passen, maar slaat API-commando’s over. Luisteraars uit versie 1 controleerden ze; upgrades vóór 2.2.0 lieten dat vallen.',
      confirmAllowApi:
        '{count} luisteraar(s) slaan API-commando’s over: {names}. Laten ze allemaal API-commando’s controleren, zoals luisteraars in versie 1 deden? Luisteraars die in versie 2 zijn gemaakt slaan API-commando’s ook over, dus ga alleen door als elk ervan op commando’s zoals !splay moet reageren.',
      allowApiDone: '{count} luisteraar(s) controleren nu API-commando’s.',
      allowApiNone: 'Alle luisteraars controleren al API-commando’s.',
      loopStopped:
        'De luisteraar "{name}" werd in korte tijd te vaak geactiveerd, waarschijnlijk omdat zijn commando’s hem opnieuw activeren, en is daarom uitgeschakeld.',
      noCommands: 'De luisteraar "{name}" heeft geen commando’s om uit te voeren.',
      tested: 'Commando’s van "{name}" uitgevoerd ({count} bericht(en)).',
      confirmDelete:
        'De luisteraar "{name}" en zijn commando’s verwijderen? Dit kan niet ongedaan worden gemaakt.',
      deleted: 'Luisteraar "{name}" verwijderd.',
      inspectOn:
        'Het volgende chatbericht wordt geïnspecteerd en het resultaat wordt naar je gefluisterd.',
      inspectOff: 'De inspecteur is uitgeschakeld.',
      journalRebuilt: 'De handouts "{help}" en "{deck}" zijn opnieuw gemaakt.',
    },
    errors: {
      gmOnly: 'Alleen een GM kan de commando’s van Customizable Roll Listener gebruiken.',
      unexpected: 'Er ging iets mis: {message}',
      unknownCommand: 'Onbekend commando "{command}".',
      badOption: 'Onbekende optie --{option}.',
      notFound: 'Er is geen luisteraar met de naam "{name}".',
      nameRequired: 'Geef een naam voor de luisteraar op.',
      nameInvalid: 'De naam "{name}" kan niet worden gebruikt.',
      nameTaken: 'Er is al een luisteraar met de naam "{name}".',
      badOnOff: 'De waarde "{value}" is ongeldig voor --{option}.',
      badType: 'Onbekende berichttype(n): {value}.',
      badRegex: 'De reguliere expressie "{term}" is ongeldig: {error}',
      tooManyTerms: 'Een luisteraar kan naar hoogstens {max} tekststukken zoeken.',
      badField: 'De sjabloonveldvoorwaarde "{term}" kan niet worden gelezen.',
      tooManyFields: 'Een luisteraar kan hoogstens {max} sjabloonvelden controleren.',
      badResult: 'Onbekende worpresultaten: {value}.',
      badComparison: 'De waarde "{value}" is ongeldig voor --{option}.',
      badDice: 'De waarde "{value}" is ongeldig voor --dice.',
      badCooldown: 'De waarde "{value}" is ongeldig voor --cooldown.',
      badSpeaker: 'De waarde "{value}" is ongeldig voor --speaker.',
      badButtons: 'De waarde "{value}" is ongeldig voor --buttons.',
      badHide: 'De waarde "{value}" is ongeldig voor --hide.',
      buttonGone: 'Deze knop is te oud om te gebruiken.',
      noStore: 'Het opslagpersonage kon niet worden aangemaakt.',
      badSetting: 'Onbekende instelling "{key}".',
      badSettingValue: 'De waarde "{value}" is ongeldig voor {key}.',
    },
    hints: {
      gmOnly: 'Vraag je GM om luisteraars voor je in te stellen.',
      unknownCommand: 'Typ !crl help om alle commando’s te zien.',
      badOption:
        'Opties zijn --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name en --commands.',
      notFound: 'Typ !crl om de lijst met luisteraars te zien.',
      nameInvalid:
        'Gebruik maximaal {max} tekens, zonder deze: | { } [ ] \\ @ % # ? ~ of "--", en begin niet met "-".',
      badOnOff: 'Gebruik on of off.',
      badField:
        'Gebruik een veldnaam, dan = (is), != (is niet), ~ (bevat) of !~ (bevat niet), dan de waarde, zoals subcategory=Attack. Inspecteren toont de velden van een worp.',
      badType: 'Berichttypen zijn: {types}.',
      badResult: 'Gebruik crit, fumble, success of fail.',
      badComparison:
        'Gebruik een getal, een vergelijking zoals >=15 of <3, of een bereik zoals 19-20.',
      badDice: 'Gebruik auto, any, of een dobbelsteengrootte zoals 20 of d20.',
      badCooldown: 'Gebruik een geheel aantal seconden van 0 tot 3600.',
      badSpeaker: 'Gebruik default, crl of roller.',
      badButtons: 'Gebruik default, roll20 of crl.',
      badHide: 'Gebruik default, on of off.',
      buttonGone: 'CRL bewaart de laatste {count} verborgen knoppen. Gooi opnieuw voor een nieuwe.',
      badSetting: 'Instellingen zijn: {keys}.',
      noStore: 'Controleer de API-console op fouten en herstart daarna de sandbox.',
    },
    help: {
      menu: 'Toon de lijst met luisteraars.',
      new: 'Maak een luisteraar. Opties kunnen meteen worden toegevoegd.',
      show: 'Toon een luisteraar en zijn instellingen, met knoppen om ze te wijzigen.',
      edit: 'Wijzig een luisteraar. Laat een filter leeg (of gebruik -) om het te wissen.',
      commands:
        'Vervang de commando’s van een luisteraar. Alles na --commands wordt gebruikt, dus zet het als laatste.',
      enable: 'Zet een luisteraar aan of uit.',
      move: 'Verplaats een luisteraar naar voren of naar achteren in de volgorde waarin luisteraars worden gecontroleerd.',
      test: 'Voer de commando’s van een luisteraar nu uit, alsof er een natuurlijke 20 is gegooid.',
      delete: 'Verwijder een luisteraar en zijn commando’s (vraagt eerst).',
      allowApi:
        'Laat elke luisteraar die API-commando’s overslaat ze controleren, zoals luisteraars in versie 1 (vraagt eerst).',
      inspect:
        'Fluister een analyse van het volgende chatbericht en welke luisteraars het zou activeren.',
      inspectOff: 'Stop met wachten op een bericht om te inspecteren.',
      onOff: 'Zet al het luisteren aan of uit.',
      config: 'Toon of wijzig de algemene instellingen.',
      journal: 'Maak de handouts Help en Command Deck opnieuw.',
      help: 'Toon deze lijst.',
      optionsTitle: 'Opties',
      options:
        'Opties: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name en --commands. Namen mogen in plaats van ID’s worden gebruikt.',
      placeholders:
        'Commando’s kunnen ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} en ${field:name} gebruiken.',
      handouts: 'De handout "{help}" legt alles uit; de handout "{deck}" heeft knoppen.',
    },
    store: {
      bio: 'Dit personage hoort bij de mod Customizable Roll Listener. Elke vaardigheid is één luisteraar: de vaardigheid bevat de uit te voeren commando’s en haar beschrijving bevat de regels van de luisteraar.',
      bioHelp:
        'Je kunt de commando’s hier bewerken. Wijzig de regels met !crl of via de handout Command Deck. Een vaardigheid verwijderen verwijdert ook haar luisteraar.',
    },
    deck: {
      subtitle: 'Command Deck',
      listeners: 'Luisteraars',
      listenersDesc: 'Bekijk, maak, wijzig en test luisteraars.',
      listening: 'Luisteren',
      listeningDesc: 'Zet alle luisteraars tegelijk aan of uit.',
      tools: 'Hulpmiddelen',
      toolsDesc:
        'Inspecteer een chatbericht, wijzig instellingen, maak de handouts opnieuw of lees de hulp.',
      footer: 'Alle commando’s zijn alleen voor de GM. Zie de handout "{help}" voor details.',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Hoor de dobbelstenen, hoor de actie',
      footer: 'Knoppen voor alle commando’s staan in de handout "{deck}".',
      overview: {
        heading: 'Overzicht',
        body: 'Customizable Roll Listener (CRL) houdt de chat in de gaten en voert commando’s naar keuze uit wanneer een bericht overeenkomt met een luisteraar. Een luisteraar kan kijken naar het rolsjabloon, de tekst, wie het bericht stuurde en de worpen erin: kritieke treffers, blunders, successen, mislukkingen, totalen en natuurlijke worpen. Commando’s kunnen alles zijn wat je in de chat kunt typen, ook commando’s van andere mods, dus CRL kan geluiden afspelen, op tabellen gooien, emotes plaatsen, statusmarkeringen toepassen en meer.',
      },
      quickStart: {
        heading: 'Snelstart',
        steps: [
          'Typ !crl in de chat (of klik op Luisteraars in de handout Command Deck).',
          'Klik op Nieuwe luisteraar en geef hem een naam, zoals Crit Sound.',
          'Klik op Wijzigen naast Worpresultaat en kies Kritiek.',
          'Klik op Commando’s instellen en voer in wat er moet gebeuren, bijvoorbeeld !roll20AM --audio,play|Crit.',
          'Klik op Testen om de commando’s te controleren en gooi dan een aanval. Gebruik Volgend bericht inspecteren als hij niet activeert.',
        ],
      },
      examples: {
        heading: 'Voorbeelden',
        points: [
          'Geluid bij elke kritieke treffer, van elke sheet: --results crit',
          'Blundertabel bij een natuurlijke 1 in het aanvalssjabloon van D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reageren op een resultaat van een gooibare tabel: --text Combat',
          'Alleen voor één personage: --who Alice',
          'Een totaal van 20 of meer bij de eerste inline-worp van een "Strength"-worp: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Crit Sound --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Blunder --natural 1 --dice 20 --commands /em blundert! \\\\ /roll 1t[Fumbles]',
          '!crl new Verteller --results crit fumble --speaker crl --commands /desc ${who} gooide een ${result}!',
        ],
      },
      matching: {
        heading: 'Wat een luisteraar controleert',
        points: [
          'Een luisteraar activeert wanneer al zijn filters overeenkomen. Lege filters komen met alles overeen.',
          'Rolsjablonen: de naam van het sjabloon, zoals atkdmg of simple. "none" komt overeen met berichten zonder sjabloon. Meerdere namen betekent: een van die namen.',
          'Berichttypen: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-sheets) en api. Als dit leeg is, wordt elk type behalve api-commando’s gecontroleerd.',
          'Tekst: een of meer tekststukken, gescheiden door &&, die allemaal moeten voorkomen. Hoofdletters en kleine letters maken niet uit. Tekst wordt ook gevonden in worptotalen en resultaten van gooibare tabellen, en in de ruwe inhoud van het bericht, die Inspecteren toont onder Ruwe inhoud: bij een Beacon-kaart is dat de HTML ervan.',
          '## in de tekst staat voor een inline-worp; de worpcontroles kijken dan alleen naar de worpen die daar staan. Zonder ## wordt elke worp in het bericht gecontroleerd.',
          'Tekst kan een reguliere expressie zijn in plaats van platte tekst (--regex on).',
          'Uitgesloten tekst: tekststukken, gescheiden door &&, die de luisteraar stoppen zodra een ervan voorkomt, zoals --text sword --exclude dagger. Ze worden gezocht zoals de tekst, en met --regex on gelezen als reguliere expressies.',
          'Sprekers / personages: de naam die in de chat staat, of de personagenaam in het rolsjabloon. Spelers: de weergavenaam van de speler.',
          'Sjabloonvelden: voorwaarden op de velden die Inspecteren toont, zoals subcategory=Attack of title~sword, gescheiden door &&. = en != vergelijken de hele waarde, ~ en !~ zoeken tekst erin, en hoofdletters en kleine letters maken niet uit. Een ontbrekend veld telt als leeg. Gebruik dit in plaats van --text als je één veld bedoelt, want --text doorzoekt ook de verborgen HTML van een Beacon-kaart.',
        ],
      },
      templates: {
        heading: 'Namen van rolsjablonen',
        points: [
          'Een rolsjabloon is de opmaak die een sheet gebruikt voor zijn worpkaarten. De naam is het deel na template: in een macro, dus &{template:atkdmg} is het sjabloon atkdmg. Elke sheet heeft zijn eigen namen.',
          'De snelste manier om een naam te vinden: klik op Volgend bericht inspecteren, gooi vanaf de sheet en lees de regel Rolsjabloon die CRL terugfluistert.',
          'Je kunt de naam ook lezen in de macro van een sheetknop, of in de broncode van de sheet op GitHub, waar elk sjabloon een <rolltemplate class="sheet-rolltemplate-NAME"> is.',
          'Sjablonen van veelgebruikte sheets:',
        ],
        colSheet: 'Sheet',
        colNames: 'Sjabloonnamen',
        anyGame: 'Elk spel (ingebouwd)',
        links: 'Meer over rolsjablonen:',
        builtIn: 'Roll20: ingebouwde rolsjablonen',
        dnd5e2014: 'Roll20: rolsjablonen van D&D 5e (2014)',
        sheets: 'Broncode van Roll20-personagebladen',
      },
      rolls: {
        heading: 'Worpcontroles',
        points: [
          'Worpresultaat: kritiek (de hoogste zijde van de dobbelsteen, of het cs-bereik), blunder (een 1, of het cf-bereik), succes (minstens één dobbelsteen haalt het doel dat in de worp staat, zoals 1d20>15 of de dobbelsteenpool 5d6>4), mislukking (een worp met een doel en geen successen). Meerdere resultaten betekent: een van die resultaten.',
          'Succes en mislukking werken alleen bij worpen die hun eigen doel bevatten. Aanvallen, reddingsworpen en checks van D&D-sheets zijn gewone worpen zoals 1d20+5, omdat de sheet de AC of DC niet kent, dus zijn ze nooit een succes of een mislukking. Om te reageren op het halen van een AC of DC, gebruik je Worptotaal, zoals >=15.',
          'Worptotaal: een getal, een vergelijking zoals >=15, of een bereik zoals 19-20.',
          'Natuurlijke worp: de zijde waarop een dobbelsteen landde, zoals 20, of <=2.',
          'Gecontroleerde dobbelstenen: auto kijkt alleen naar d20’s als er een is gegooid, zodat schadedobbelstenen met hun hoogste zijde niet als kritiek tellen. Kies Elke dobbelsteen, of een grootte zoals d100, om dat te veranderen.',
          'Niet meegetelde dobbelstenen (voordeel en nadeel) en opnieuw gegooide dobbelstenen worden genegeerd.',
          "De sheet D&D 5E by Roll20 (2014) gooit altijd twee d20's (r1 en r2). CRL controleert de worp die de sheet houdt: r1 bij een normale worp, de hoogste met voordeel en de laagste met nadeel. Als de sheet is ingesteld om altijd met voordeel te gooien, toont het beide en kiest de speler, dus controleert CRL beide. Een luisteraar met r2=## in zijn tekst controleert r2 nog steeds.",
          'Een luisteraar activeert wanneer minstens één worp aan alle worpcontroles voldoet.',
        ],
      },
      commands: {
        heading: 'Chatcommando’s',
        intro:
          'Elk commando is alleen voor de GM. Een luisteraar kan worden aangeduid met zijn naam of zijn ID.',
        mods: 'Andere mods, zoals ScriptCards, kunnen deze commando’s ook versturen. Hun antwoorden worden naar de GM gefluisterd.',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      options: {
        heading: 'Luisteraaropties',
        intro:
          'Voeg deze toe aan !crl new of !crl edit. Laat een filter leeg, of gebruik -, om het te wissen. --commands moet als laatste komen.',
        colOption: 'Optie',
        colDesc: 'Betekenis',
        templates:
          'Namen van rolsjablonen, gescheiden door spaties. none = geen sjabloon. Zie Namen van rolsjablonen hierboven.',
        types: 'Berichttypen, gescheiden door spaties: {types}.',
        text: 'Te zoeken tekst. Scheid stukken met &&. ## markeert een inline-worp.',
        exclude:
          'Tekst die de luisteraar stopt: als een van de stukken voorkomt, activeert hij niet. Scheid stukken met &&. Wordt gezocht zoals --text.',
        regex: 'on om de tekst als reguliere expressies te lezen, off voor platte tekst.',
        who: 'Namen van sprekers of personages, gescheiden door komma’s.',
        players: 'Weergavenamen van spelers, gescheiden door komma’s.',
        fields:
          'Voorwaarden voor sjabloonvelden, gescheiden door &&: name=value (is), name!=value (is niet), name~text (bevat), name!~text (bevat niet). Met --regex on leest ~ een reguliere expressie.',
        results:
          'crit, fumble, success en/of fail. success en fail hebben een doel in de worp nodig, zoals 1d20>15.',
        total: 'Worptotaal: 15, >=15, <5 of 19-20.',
        natural: 'Natuurlijke worp: 20, <=2 of 19-20.',
        dice: 'auto, any, of een dobbelsteengrootte zoals 20.',
        cooldown: 'Seconden voordat de luisteraar opnieuw kan activeren.',
        stop: 'on om latere luisteraars niet meer te controleren zodra deze activeert.',
        speaker: 'default, crl of roller.',
        buttons: 'Hoe [label](!command)-knoppen eruitzien: default, roll20 (roze) of crl (donker).',
        hide: 'on om de commando’s achter knoppen voor spelers te verbergen, off om ze zo te laten, of default.',
        enabled: 'on of off.',
        name: 'Hernoemt de luisteraar.',
        commands: 'De uit te voeren commando’s. Scheid regels met \\\\.',
      },
      placeholders: {
        heading: 'Plaatshouders',
        intro: 'Deze worden vervangen in de commando’s van een luisteraar wanneer hij activeert.',
        colName: 'Plaatshouder',
        colDesc: 'Vervangen door',
        who: 'De naam die in de chat staat.',
        character: 'De personagenaam uit het rolsjabloon, of de naam die in de chat staat.',
        characterid:
          'Het ID van het personage dat gooide, voor als personages dezelfde naam hebben. Leeg als het blad alleen een naam geeft en die bij meer dan één personage kan horen.',
        player: 'De weergavenaam van de speler.',
        playerid: 'Het ID van de speler die gooide. Leeg als een andere Mod de worp deed.',
        rollid:
          'Een code die nieuw is telkens als de luisteraar activeert, en gelijk in al zijn commando’s. SmartAoE gebruikt die om alleen de eerste klik te accepteren.',
        template: 'De naam van het rolsjabloon.',
        total: 'Het totaal van de worp die overeenkwam (of de eerste worp).',
        natural: 'De natuurlijke d20 (of eerste dobbelsteen) van die worp.',
        result: 'crit, fumble, success of fail, als daarom gevraagd werd.',
        expression: 'De worpexpressie, zoals 1d20+5.',
        table: 'Resultaten van gooibare tabellen in die worp.',
        listener: 'De naam van de luisteraar.',
        field:
          'Een veld van het rolsjabloon, zoals ${field:rname} (inline-worpen worden als hun totaal getoond).',
      },
      running: {
        heading: 'Hoe commando’s worden uitgevoerd',
        points: [
          'Elke regel wordt als apart chatbericht verstuurd, behalve dat een {{ … }}-blok over meerdere regels (een rolsjabloon of ScriptCards-script) bij elkaar blijft.',
          'Commando’s worden verstuurd als CRL, of als het personage dat gooide, zoals per luisteraar of in de instellingen is ingesteld. Andere mods zien commando’s van CRL als afkomstig van de API.',
          'Commando’s kunnen inline-worpen, rolsjablonen, @{Character|attribute} en %{Character|ability} gebruiken. Verwijzingen naar geselecteerde tokens (@{selected|…}) en vragen (?{…}) werken niet, want er is niemand aan wie het gevraagd kan worden.',
          'Knoppen schrijf je als [label](!command). Knopstijl tekent ze in het roze van Roll20 of in de donkere stijl van CRL.',
          'Knopcommando’s verbergen voorkomt dat spelers lezen wat een knop doet: de knop bevat alleen een code en CRL bewaart het commando. Het label blijft zichtbaar, dus laat ${total} daaruit weg om het totaal geheim te houden. De eigen worp van de sheet verandert niet. Vragen, @{selected|…} en @{target|…} in het commando werken nog steeds als je ze met &#64; in plaats van @ en &#63; in plaats van ? schrijft.',
          'CRL verstuurt een verborgen commando zelf, dus andere Mods zien het als afkomstig van de API en niet van de speler. Voeg voor SmartAoE --selectedID|${characterid} --playerID|${playerid} toe.',
          'Als de speler en de GM elk een knop krijgen, werken ze allebei. Voeg voor SmartAoE 1.5.0 of nieuwer --once|${rollid} aan beide toe: de eerste klik plaatst het effect, en wie later klikt, krijgt te horen dat de knop niet meer beschikbaar is.',
          'Als de speler die gooide een GM is, wordt een fluisterbericht aan die speler weggelaten wanneer een fluisterbericht aan gm hetzelfde zegt of dezelfde knoppen heeft.',
          'Luisteraars worden op volgorde gecontroleerd. Een luisteraar met Hierna stoppen voorkomt dat latere luisteraars op hetzelfde bericht activeren.',
          'Een afkoeltijd voorkomt dat een luisteraar gedurende dat aantal seconden opnieuw activeert.',
          'CRL negeert zijn eigen berichten. Als een luisteraar toch meer dan 20 keer in 10 seconden activeert, wordt hij uitgeschakeld en krijgt de GM een melding.',
        ],
      },
      inspector: {
        heading: 'De inspecteur',
        points: [
          'Klik op Volgend bericht inspecteren en gooi dan. CRL fluistert wat het zag: het berichttype, de spreker, het personage, het sjabloon en zijn velden, elke worp met zijn dobbelstenen, de tekst die luisteraars doorzoeken, de ruwe inhoud (het bericht zoals Roll20 het verstuurde, met ingesloten afbeeldingen ingekort, dat --text ook doorzoekt), en waarom elke luisteraar wel of niet activeerde.',
          'Gebruik hem om de sjabloonnaam van een sheet te vinden, of om te zien wat een Beacon-sheet (zoals D&D 2024) verstuurt.',
          'Beacon-sheets plaatsen worpkaarten in plaats van rolsjablonen. CRL leest ze: het sjabloon is de eerste class van de kaart (dnd-2024 voor D&D 2024), het personage, de titel (zoals Dexterity Check) en de subcategorie worden velden, en elke worp in de uitsplitsing is een worp, dus controles op crit, fumble, totaal en natuurlijke worp werken.',
        ],
      },
      settings: {
        heading: 'Instellingen',
        intro:
          'Wijzig deze met !crl config of de knop Instellingen. Sommige kunnen ook worden ingesteld in de One-Click-opties van de mod.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Beschrijving',
      },
      storage: {
        heading: 'Waar luisteraars worden bewaard',
        body: 'Elke luisteraar is een vaardigheid op het gearchiveerde personage "{character}". De vaardigheid bevat de commando’s, dus je kunt ze in het Journal bewerken met de volledige macro-editor. Haar beschrijving bevat de regels van de luisteraar, waardoor luisteraars ook het kopiëren van het spel overleven. Een vaardigheid verwijderen verwijdert haar luisteraar; een met de hand toegevoegde vaardigheid verschijnt uitgeschakeld in het menu.',
      },
      upgrading: {
        heading: 'Upgraden vanaf versie 1',
        points: [
          'Luisteraars van versie 1 worden bij de eerste start omgezet en behouden hun commando’s.',
          'Tekst met alleen gewone tekens wordt platte tekst en negeert nu hoofdletters en kleine letters. Tekst met symbolen van reguliere expressies blijft een reguliere expressie.',
          'Luisteraars met een worpresultaat maar zonder ## faalden vroeger met "not parseable"; ze controleren nu elke worp in het bericht.',
          'Mislukt betekent nu een worp met doel zonder successen; een worp precies op het doel is een succes.',
          'Versie 1 controleerde elk bericht, ook API-commando’s zoals !splay fireballsound, dus omgezette luisteraars controleren elk berichttype. Luisteraars die door versie 2.0.0 tot 2.1.0 zijn geüpgraded, slaan API-commando’s over; de eerste keer dat zo’n luisteraar op een API-commando zou passen, fluistert CRL de GM een knop die het herstelt.',
          'Typ !crl allowapi om alle bijgewerkte luisteraars in één keer te herstellen. Het noemt de luisteraars die API-commando’s overslaan en vraagt eerst voordat het ze wijzigt.',
          'De commando’s van versie 1 werken nog steeds:',
        ],
        colV1: 'Versie 1',
        colV2: 'Versie 2',
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          'Er gebeurt niets: controleer of Luisteren aan staat en de luisteraar aan staat, en gebruik dan de inspecteur om te zien welk filter faalt.',
          'De worpen van een sheet worden niet herkend: inspecteer er een; de sjabloonnaam en velden die hij toont zijn waarop je filtert.',
          'Beacon-sheets (zoals D&D 2024) hebben de Experimental Mod-sandbox nodig zodat mods hun worpen zien.',
          'Commando’s met @{…} of %{…} verliezen die als ze in !crl worden getypt; bewerk in plaats daarvan de vaardigheid in het Journal.',
          'Schadedobbelstenen tellen als kritiek: zet Gecontroleerde dobbelstenen op d20.',
          'Fouten worden naar de API-console geschreven met het voorvoegsel "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Kies een taal met !crl config language of de One-Click-optie Language. Ondersteunde talen:',
        colCode: 'Taalcode',
        colName: 'Taal',
        colNative: 'Naam in eigen taal',
        switch: 'Klik op een code om naar die taal over te schakelen.',
      },
      credits: {
        heading: 'Met dank aan',
        original: 'Oorspronkelijke mod door',
        maintainer: 'Versie 2 door',
        support: 'Meld problemen op de Roll20-forums of in de GitHub-repository.',
        wiki: 'Wikipagina van versie 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** is geïnstalleerd. Het voert chatcommando’s uit wanneer er een passende worp of passend bericht in de chat verschijnt. Maak je eerste luisteraar met {button}, of open de Help-handout.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
  };

  var localeEnUS = {
    titles: {
      settings: 'CRL Settings',
      languages: 'Choose a Language',
      help: 'CRL Commands',
      confirm: 'Please Confirm',
      inspect: 'CRL Inspector',
      listener: 'Listener: {name}',
      listenerCommands: 'Commands: {name}',
    },
    menu: {
      listening: 'Listening',
      listeners: 'Listeners (checked in this order)',
      noListeners: 'No listeners yet. Click New Listener to make one.',
      noCommands: 'No commands yet.',
      commandsHint:
        'Separate lines with \\\\ when typing commands in chat. For @{...} or %{...} references, edit the ability in the Journal instead, because chat replaces them before CRL sees them.',
    },
    buttons: {
      back: 'Back',
      change: 'Change',
      confirmDelete: 'Yes, Delete It',
      delete: 'Delete',
      edit: 'Edit',
      help: 'Help',
      inspect: 'Inspect Next Message',
      inspectOff: 'Stop Inspecting',
      new: 'New Listener',
      openJournal: 'Open in Journal',
      rebuildJournal: 'Rebuild Handouts',
      rename: 'Rename',
      setCommands: 'Set Commands',
      settings: 'Settings',
      test: 'Test',
      enable: 'Turn On',
      disable: 'Turn Off',
      menu: 'Listeners',
      turnOn: 'Listening On',
      turnOff: 'Listening Off',
      hideReady: 'Hide at load',
      allowApi: 'Check API Commands',
      allowApiAll: 'Fix All Listeners',
      confirmAllowApi: 'Yes, Change Them',
    },
    prompts: {
      newName: 'Name for the new listener',
      name: 'New name',
      target: 'Listener name',
      commands: 'Commands - separate lines with two backslashes',
      templates:
        'Roll templates separated by spaces - none for no template - empty for any - Inspect shows a roll’s template',
      types: 'Message types separated by spaces - empty for any except api',
      text: 'Text to look for - see the Help handout - empty for any',
      exclude: 'Text that stops the listener - separate pieces with && - empty for none',
      regex: 'How to read the text',
      who: 'Speaker or character names separated by commas - empty for anyone',
      players: 'Player names separated by commas - empty for anyone',
      fields: 'Template fields such as subcategory=Attack && title~sword - empty for any',
      results: 'Roll result',
      total: 'Roll total such as 15 or 19-20 - see the Help handout - empty for any',
      natural: 'Natural die result such as 20 or 1-2 - empty for any',
      dice: 'Which dice the checks look at',
      cooldown: 'Seconds to wait before triggering again - 0 for none',
      speaker: 'Send commands as',
      buttons: 'Button style',
      hide: 'Hide button commands from players',
    },

    choices: {
      critOrFumble: 'Critical or fumble',
    },
    values: {
      on: 'On',
      off: 'Off',
      none: 'None',
      any: 'Any',
      allButApi: 'Any (not API commands)',
      plain: 'Plain text',
      regex: 'Regular expression',
      diceAuto: 'Auto (d20s if rolled)',
      diceAny: 'Any die',
      seconds: '{seconds} s',
      speaker: {
        default: 'Default setting',
        crl: 'CRL',
        roller: 'The roller',
      },
      buttons: {
        roll20: 'Roll20 (pink)',
        crl: 'CRL (dark)',
      },
    },
    results: {
      crit: 'Critical',
      fumble: 'Fumble',
      success: 'Success',
      fail: 'Failure',
    },
    fields: {
      enabled: 'On',
      templates: 'Roll templates',
      types: 'Message types',
      text: 'Text',
      exclude: 'Excluded text',
      regex: 'Text is',
      who: 'Speakers / characters',
      players: 'Players',
      fields: 'Template fields',
      results: 'Roll result',
      total: 'Roll total',
      natural: 'Natural die',
      dice: 'Dice checked',
      cooldown: 'Cooldown',
      stop: 'Stop after this one',
      speaker: 'Send as',
      buttons: 'Button style',
      hide: 'Hide button commands',
      commands: 'Commands',
    },
    settings: {
      enabled: {
        label: 'Listening',
        desc: 'Turns every listener on or off at once.',
      },
      speaker: {
        label: 'Send commands as',
        desc: 'Who listener commands are sent as, unless a listener says otherwise: CRL, or the character (or player) whose message triggered it.',
      },
      buttonStyle: {
        label: 'Button style',
        desc: 'How [label](!command) buttons in listener commands look, unless a listener says otherwise: Roll20’s own pink, or CRL’s dark style.',
      },
      hideButtonCommands: {
        label: 'Hide button commands',
        desc: 'Keeps the command behind a button, and any damage total in it, out of the players’ sight. Whispers to the GM are not changed.',
      },
      listenToMods: {
        label: 'Listen to other mods',
        desc: 'Whether chat sent by other mods can trigger listeners. CRL never reacts to its own messages.',
      },
      language: {
        label: 'Language',
        desc: 'Language for menus, messages and handouts.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
    },
    inspect: {
      type: 'Type',
      who: 'Speaker',
      character: 'Character',
      player: 'Player',
      template: 'Roll template',
      keys: 'Message properties',
      extras: 'Extra message data',
      fields: 'Template fields',
      rolls: 'Rolls',
      dice: 'dice',
      table: 'table',
      target: 'has a success target',
      notKept: 'not kept by the sheet, so not checked',
      crit: 'crit',
      fumble: 'fumble',
      text: 'Text (as listeners read it)',
      raw: 'Raw content',
      listeners: 'Listeners',
      matched: 'would trigger {result}',
      reasons: {
        disabled: 'switched off',
        type: 'message type does not match',
        template: 'roll template does not match',
        who: 'speaker or character does not match',
        player: 'player does not match',
        field: 'template field does not match',
        text: 'text not found',
        exclude: 'excluded text found',
        roll: 'no roll meets the roll conditions',
      },
    },
    messages: {
      upgraded:
        'Upgraded from version 1. {count} listener(s) were converted and their commands kept.',
      restored: 'Restored {count} listener(s) from the store character.',
      adopted:
        'Found {count} ability(s) on the store character without listener rules. They have been added switched off; set them up from the menu.',
      removed: 'Removed {count} listener(s) whose ability was deleted.',
      listeningOff: 'Listening is switched off. Type !crl on to turn it on.',
      readyHint: '{count} listener(s). Type !crl for the menu or !crl help for every command.',
      apiSkipped:
        'The listener "{name}" would match this API command, but it skips API commands. Version 1 listeners checked them; upgrades before 2.2.0 dropped that.',
      confirmAllowApi:
        '{count} listener(s) skip API commands: {names}. Let them all check API commands, as version 1 listeners did? Listeners made in version 2 skip API commands too, so only go ahead if each of these should react to commands such as !splay.',
      allowApiDone: '{count} listener(s) now check API commands.',
      allowApiNone: 'Every listener already checks API commands.',
      loopStopped:
        'The listener "{name}" fired too often in a short time, probably because its commands trigger it again, so it has been switched off.',
      noCommands: 'The listener "{name}" has no commands to run.',
      tested: 'Ran the commands of "{name}" ({count} message(s)).',
      confirmDelete: 'Delete the listener "{name}" and its commands? This cannot be undone.',
      deleted: 'Deleted the listener "{name}".',
      inspectOn: 'The next chat message will be inspected and the result whispered to you.',
      inspectOff: 'The inspector has been switched off.',
      journalRebuilt: 'Rebuilt the "{help}" and "{deck}" handouts.',
    },
    errors: {
      gmOnly: 'Only a GM can use Customizable Roll Listener commands.',
      unexpected: 'Something went wrong: {message}',
      unknownCommand: 'Unknown command "{command}".',
      badOption: 'Unknown option --{option}.',
      notFound: 'There is no listener called "{name}".',
      nameRequired: 'Please give a listener name.',
      nameInvalid: 'The name "{name}" cannot be used.',
      nameTaken: 'There is already a listener called "{name}".',
      badOnOff: 'The value "{value}" is not valid for --{option}.',
      badType: 'Unknown message type(s): {value}.',
      badRegex: 'The regular expression "{term}" is not valid: {error}',
      tooManyTerms: 'A listener can look for at most {max} pieces of text.',
      badField: 'The template field condition "{term}" cannot be read.',
      tooManyFields: 'A listener can check at most {max} template fields.',
      badResult: 'Unknown roll result(s): {value}.',
      badComparison: 'The value "{value}" is not valid for --{option}.',
      badDice: 'The value "{value}" is not valid for --dice.',
      badCooldown: 'The value "{value}" is not valid for --cooldown.',
      badSpeaker: 'The value "{value}" is not valid for --speaker.',
      badButtons: 'The value "{value}" is not valid for --buttons.',
      badHide: 'The value "{value}" is not valid for --hide.',
      buttonGone: 'This button is too old to use.',
      noStore: 'The store character could not be created.',
      badSetting: 'Unknown setting "{key}".',
      badSettingValue: 'The value "{value}" is not valid for {key}.',
    },
    hints: {
      gmOnly: 'Ask your GM to set up listeners for you.',
      unknownCommand: 'Type !crl help to see every command.',
      badOption:
        'Options are --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name and --commands.',
      notFound: 'Type !crl to see the list of listeners.',
      nameInvalid:
        'Use up to {max} characters, without these: | { } [ ] \\ @ % # ? ~ or "--", and do not start with "-".',
      badOnOff: 'Use on or off.',
      badField:
        'Use a field name, then = (is), != (is not), ~ (contains) or !~ (does not contain), then the value, such as subcategory=Attack. Inspect shows a roll’s fields.',
      badType: 'Message types are: {types}.',
      badResult: 'Use crit, fumble, success or fail.',
      badComparison: 'Use a number, a comparison such as >=15 or <3, or a range such as 19-20.',
      badDice: 'Use auto, any, or a die size such as 20 or d20.',
      badCooldown: 'Use a whole number of seconds from 0 to 3600.',
      badSpeaker: 'Use default, crl or roller.',
      badButtons: 'Use default, roll20 or crl.',
      badHide: 'Use default, on or off.',
      buttonGone: 'CRL keeps the last {count} hidden buttons. Make the roll again for a new one.',
      badSetting: 'Settings are: {keys}.',
      noStore: 'Check the API console for errors, then restart the sandbox.',
    },
    help: {
      menu: 'Show the list of listeners.',
      new: 'Make a listener. Options can be added straight away.',
      show: 'Show a listener and its settings, with buttons to change them.',
      edit: 'Change a listener. Leave a filter empty (or use -) to clear it.',
      commands:
        'Replace a listener’s commands. Everything after --commands is used, so put it last.',
      enable: 'Turn a listener on or off.',
      move: 'Move a listener earlier or later in the order listeners are checked.',
      test: 'Run a listener’s commands now, as if a natural 20 had been rolled.',
      delete: 'Delete a listener and its commands (asks first).',
      allowApi:
        'Let every listener that skips API commands check them, as version 1 listeners did (asks first).',
      inspect: 'Whisper a breakdown of the next chat message and which listeners it would trigger.',
      inspectOff: 'Stop waiting for a message to inspect.',
      onOff: 'Turn all listening on or off.',
      config: 'Show or change the global settings.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      help: 'Show this list.',
      optionsTitle: 'Options',
      options:
        'Options: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name and --commands. Names may be used instead of IDs.',
      placeholders:
        'Commands can use ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} and ${field:name}.',
      handouts: 'The "{help}" handout explains everything; the "{deck}" handout has buttons.',
    },
    store: {
      bio: 'This character belongs to the Customizable Roll Listener mod. Each ability is one listener: the ability holds the commands to run, and its description holds the listener’s rules.',
      bioHelp:
        'You can edit the commands here. Change the rules with !crl or from the Command Deck handout. Deleting an ability deletes its listener.',
    },
    deck: {
      subtitle: 'Command Deck',
      listeners: 'Listeners',
      listenersDesc: 'See, make, change and test listeners.',
      listening: 'Listening',
      listeningDesc: 'Turn every listener on or off at once.',
      tools: 'Tools',
      toolsDesc: 'Inspect a chat message, change settings, rebuild the handouts, or read the help.',
      footer: 'All commands are GM only. See the "{help}" handout for details.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hear the dice, hear the action',
      footer: 'Buttons for every command are in the "{deck}" handout.',
      overview: {
        heading: 'Overview',
        body: 'Customizable Roll Listener (CRL) watches chat and runs commands of your choice when a message matches a listener. A listener can look at the roll template, the text, who sent the message, and the rolls in it: critical hits, fumbles, successes, failures, totals and natural die results. Commands can be anything you could type in chat, including other mods’ commands, so CRL can play sounds, roll on tables, post emotes, apply status markers and more.',
      },
      quickStart: {
        heading: 'Quick Start',
        steps: [
          'Type !crl in chat (or click Listeners in the Command Deck handout).',
          'Click New Listener and give it a name, such as Crit Sound.',
          'Click Change next to Roll result and choose Critical.',
          'Click Set Commands and enter what to run, for example !roll20AM --audio,play|Crit.',
          'Click Test to check the commands, then roll an attack. Use Inspect Next Message if it does not trigger.',
        ],
      },
      examples: {
        heading: 'Examples',
        points: [
          'Sound on any critical hit, from any sheet: --results crit',
          'Fumble table on a natural 1 in the D&D 5e 2014 attack template: --templates atkdmg atk --natural 1',
          'React to a rollable table result: --text Combat',
          'Only for one character: --who Alice',
          'A total of 20 or more on the first inline roll of a "Strength" roll: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Crit Sound --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Fumble --natural 1 --dice 20 --commands /em fumbles! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrator --results crit fumble --speaker crl --commands /desc ${who} rolled a ${result}!',
        ],
      },
      matching: {
        heading: 'What a Listener Checks',
        points: [
          'A listener triggers when every filter it has matches. Empty filters match everything.',
          'Roll templates: the template name, such as atkdmg or simple. "none" matches messages without a template. Several names mean any of them.',
          'Message types: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon sheets) and api. When empty, every type except api commands is checked.',
          'Text: one or more pieces of text, separated by &&, that must all appear. Matching ignores upper and lower case. Text is also found in roll totals and rollable table results, and in the message’s raw content, which Inspect shows under Raw content: for a Beacon card, that is its HTML.',
          '## in the text stands for an inline roll; the roll checks then only look at the rolls found there. Without ##, every roll in the message is checked.',
          'Text can be a regular expression instead of plain text (--regex on).',
          'Excluded text: pieces of text, separated by &&, that stop the listener when any of them appears, such as --text sword --exclude dagger. They are searched like the text, and read as regular expressions with --regex on.',
          'Speakers / characters: the name shown in chat, or the character name in the roll template. Players: the player’s display name.',
          'Template fields: conditions on the fields Inspect lists, such as subcategory=Attack or title~sword, separated by &&. = and != compare the whole value, ~ and !~ look for text in it, and case is ignored. A missing field counts as empty. Use it rather than --text when you mean one field, because --text also searches a Beacon card’s hidden HTML.',
        ],
      },
      templates: {
        heading: 'Roll Template Names',
        points: [
          'A roll template is the layout a sheet uses for its roll cards. Its name is the part after template: in a macro, so &{template:atkdmg} is the atkdmg template. Each sheet has its own names.',
          'The quickest way to find a name: click Inspect Next Message, make the roll from the sheet, and read the Roll template line CRL whispers back.',
          'You can also read the name in a sheet button’s macro, or in the sheet’s source on GitHub, where each template is a <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Templates of common sheets:',
        ],
        colSheet: 'Sheet',
        colNames: 'Template names',
        anyGame: 'Any game (built in)',
        links: 'More about roll templates:',
        builtIn: 'Roll20: built-in roll templates',
        dnd5e2014: 'Roll20: D&D 5e (2014) roll templates',
        sheets: 'Roll20 character sheet source',
      },
      rolls: {
        heading: 'Roll Checks',
        points: [
          'Roll result: critical (the die’s highest face, or the cs range), fumble (a 1, or the cf range), success (at least one die meets the target written into the roll, such as 1d20>15 or the dice pool 5d6>4), failure (a roll with a target and no successes). Several results mean any of them.',
          'Success and failure only work with rolls that carry their own target. D&D sheet attacks, saves and checks are plain rolls such as 1d20+5, because the sheet does not know the AC or DC, so they are never a success or a failure. To react to beating an AC or DC, use Roll total, such as >=15.',
          'Roll total: a number, a comparison such as >=15, or a range such as 19-20.',
          'Natural die: the face a die landed on, such as 20, or <=2.',
          'Dice checked: auto looks only at d20s when one was rolled, so damage dice rolling their highest face do not count as crits. Choose any die, or a size such as d100, to change that.',
          'Dropped dice (advantage and disadvantage) and rerolled dice are ignored.',
          'The D&D 5E by Roll20 (2014) sheet always rolls two d20s (r1 and r2). CRL checks the one the sheet keeps: r1 on a normal roll, the higher with advantage and the lower with disadvantage. When the sheet is set to always roll advantage it shows both and the player chooses, so CRL checks both. A listener with r2=## in its text still checks r2.',
          'A listener triggers when at least one roll meets every roll check.',
        ],
      },
      commands: {
        heading: 'Chat Commands',
        intro: 'Every command is GM only. A listener can be named by its name or its ID.',
        mods: 'Other mods, such as ScriptCards, can send these commands too. Their replies are whispered to the GM.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      options: {
        heading: 'Listener Options',
        intro:
          'Add these to !crl new or !crl edit. Leave a filter empty, or use -, to clear it. --commands must come last.',
        colOption: 'Option',
        colDesc: 'Meaning',
        templates:
          'Roll template names, separated by spaces. none = no template. See Roll Template Names above.',
        types: 'Message types, separated by spaces: {types}.',
        text: 'Text to find. Separate pieces with &&. ## marks an inline roll.',
        exclude:
          'Text that stops the listener: if any piece appears, it does not trigger. Separate pieces with &&. Searched like --text.',
        regex: 'on to read the text as regular expressions, off for plain text.',
        who: 'Speaker or character names, separated by commas.',
        players: 'Player display names, separated by commas.',
        fields:
          'Template field conditions, separated by &&: name=value (is), name!=value (is not), name~text (contains), name!~text (does not contain). With --regex on, ~ reads a regular expression.',
        results:
          'crit, fumble, success and/or fail. success and fail need a target in the roll, such as 1d20>15.',
        total: 'Roll total: 15, >=15, <5 or 19-20.',
        natural: 'Natural die face: 20, <=2 or 19-20.',
        dice: 'auto, any, or a die size such as 20.',
        cooldown: 'Seconds before the listener can trigger again.',
        stop: 'on to stop checking later listeners once this one triggers.',
        speaker: 'default, crl or roller.',
        buttons: 'How [label](!command) buttons look: default, roll20 (pink) or crl (dark).',
        hide: 'on to hide the commands behind buttons from players, off to leave them, or default.',
        enabled: 'on or off.',
        name: 'Renames the listener.',
        commands: 'The commands to run. Separate lines with \\\\.',
      },
      placeholders: {
        heading: 'Placeholders',
        intro: 'These are replaced in a listener’s commands when it triggers.',
        colName: 'Placeholder',
        colDesc: 'Replaced with',
        who: 'The name shown in chat.',
        character: 'The character name from the roll template, or the name shown in chat.',
        characterid:
          'The ID of the character who rolled, for when characters share a name. Empty when the sheet gives only a name and it could mean more than one character.',
        player: 'The player’s display name.',
        playerid: 'The ID of the player who rolled. Empty when another Mod made the roll.',
        rollid:
          'A code that is new each time the listener triggers, and the same in all of its commands. SmartAoE uses it to accept only the first click.',
        template: 'The roll template name.',
        total: 'The total of the roll that matched (or the first roll).',
        natural: 'The natural d20 (or first die) of that roll.',
        result: 'crit, fumble, success or fail, when one was asked for.',
        expression: 'The roll expression, such as 1d20+5.',
        table: 'Rollable table results of that roll.',
        listener: 'The listener’s name.',
        field:
          'A roll template field, such as ${field:rname} (inline rolls are shown as their totals).',
      },
      running: {
        heading: 'How Commands Run',
        points: [
          'Each line is sent as its own chat message, except that a {{ … }} block spread over several lines (a roll template or ScriptCards script) is kept together.',
          'Commands are sent as CRL, or as the character who rolled, as set per listener or in the settings. Other mods see commands sent by CRL as coming from the API.',
          'Commands can use inline rolls, roll templates, @{Character|attribute} and %{Character|ability}. Selected-token references (@{selected|…}) and queries (?{…}) do not work, because there is no one to ask.',
          'Buttons are written [label](!command). Button style draws them in Roll20’s pink or in CRL’s dark style.',
          'Hide button commands stops players reading what a button does: the button carries only a code and CRL keeps the command. The label still shows, so leave ${total} out of it to keep the total secret. The sheet’s own roll is not changed. Queries, @{selected|…} and @{target|…} in the command still work when written with &#64; in place of @ and &#63; in place of ?.',
          'CRL sends a hidden command itself, so other Mods see it as coming from the API and not from the player. For SmartAoE, add --selectedID|${characterid} --playerID|${playerid}.',
          'When the player and the GM each get a button, both work. For SmartAoE 1.5.0 or later, add --once|${rollid} to both: the first click places the effect, and a later one is told that the button is no longer available.',
          'When the player who rolled is a GM, a whisper to that player is left out if a whisper to gm says the same or has the same buttons.',
          'Listeners are checked in order. A listener set to Stop after this one stops later listeners from triggering on the same message.',
          'A cooldown stops a listener triggering again for that many seconds.',
          'CRL ignores its own messages. If a listener still triggers more than 20 times in 10 seconds, it is switched off and the GM is told.',
        ],
      },
      inspector: {
        heading: 'The Inspector',
        points: [
          'Click Inspect Next Message, then make the roll. CRL whispers what it saw: the message type, speaker, character, template and its fields, every roll with its dice, the text listeners search, the raw content (the message as Roll20 sent it, with embedded images shortened, which --text also searches), and why each listener did or did not trigger.',
          'Use it to find a sheet’s template name, or to see what a Beacon sheet (such as D&D 2024) sends.',
          'Beacon sheets post roll cards instead of roll templates. CRL reads them: the template is the card’s first class (dnd-2024 for D&D 2024), the character, title (such as Dexterity Check) and subcategory become fields, and each roll in the breakdown is a roll, so crit, fumble, total and natural checks work.',
        ],
      },
      settings: {
        heading: 'Settings',
        intro:
          'Change these with !crl config or the Settings button. Some can also be set in the Mod’s One-Click options.',
        colKey: 'Setting',
        colName: 'Name',
        colDesc: 'Description',
      },
      storage: {
        heading: 'Where Listeners Are Kept',
        body: 'Each listener is an ability on the archived "{character}" character. The ability holds the commands, so you can edit them in the Journal with the full macro editor. Its description holds the listener’s rules, which also lets listeners survive copying the game. Deleting an ability deletes its listener; an ability added by hand appears in the menu switched off.',
      },
      upgrading: {
        heading: 'Upgrading from Version 1',
        points: [
          'Version 1 listeners are converted on the first start and keep their commands.',
          'Text that only holds plain characters becomes plain text and now ignores upper and lower case. Text using regular expression symbols stays a regular expression.',
          'Listeners with a roll result but no ## used to fail with "not parseable"; they now check every roll in the message.',
          'Fail now means a target roll with no successes; a roll exactly on the target is a success.',
          'Version 1 checked every message, API commands such as !splay fireballsound included, so converted listeners check every message type. Listeners upgraded by versions 2.0.0 to 2.1.0 skip API commands; the first time one would have matched an API command, CRL whispers the GM a button that fixes it.',
          'To fix every upgraded listener at once, type !crl allowapi. It names the listeners that skip API commands and asks before changing them.',
          'The version 1 commands still work:',
        ],
        colV1: 'Version 1',
        colV2: 'Version 2',
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'Nothing happens: check Listening is on and the listener is on, then use the inspector to see which filter fails.',
          'A sheet’s rolls are not recognised: inspect one; the template name and fields it shows are what to filter on.',
          'Beacon sheets (such as D&D 2024) need the Experimental Mod sandbox for mods to see their rolls.',
          'Commands that use @{…} or %{…} lose them when typed into !crl; edit the ability in the Journal instead.',
          'Damage dice counted as crits: set Dice checked to d20.',
          'Errors are written to the API console with the prefix "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Choose a language with !crl config language or the Language One-Click option. Supported languages:',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
        switch: 'Click a code to switch to that language.',
      },
      credits: {
        heading: 'Credits',
        original: 'Original mod by',
        maintainer: 'Version 2 by',
        support: 'Report problems on the Roll20 forums or the GitHub repository.',
        wiki: 'Version 1 wiki page',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** is installed. It runs chat commands when a matching roll or message appears in chat. Make your first listener with {button}, or open the Help handout.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
  };

  const TRANSLATION$g = {
    titles: {
      settings: 'CRL-asetukset',
      languages: 'Valitse kieli',
      help: 'CRL-komennot',
      confirm: 'Vahvista',
      inspect: 'CRL-tarkastin',
      listener: 'Kuuntelija: {name}',
      listenerCommands: 'Komennot: {name}',
    },
    menu: {
      listening: 'Kuuntelu',
      listeners: 'Kuuntelijat (tarkistetaan tässä järjestyksessä)',
      noListeners: 'Ei vielä kuuntelijoita. Luo sellainen napsauttamalla Uusi kuuntelija.',
      noCommands: 'Ei vielä komentoja.',
      commandsHint:
        'Erota rivit merkeillä \\\\, kun kirjoitat komentoja chattiin. Jos käytät @{...}- tai %{...}-viittauksia, muokkaa kykyä mieluummin Journalissa, koska chat korvaa ne ennen kuin CRL näkee ne.',
    },
    buttons: {
      back: 'Takaisin',
      change: 'Muuta',
      confirmDelete: 'Kyllä, poista',
      delete: 'Poista',
      edit: 'Muokkaa',
      help: 'Ohje',
      inspect: 'Tutki seuraava viesti',
      inspectOff: 'Lopeta tutkiminen',
      new: 'Uusi kuuntelija',
      openJournal: 'Avaa Journalissa',
      rebuildJournal: 'Luo monisteet uudelleen',
      rename: 'Nimeä uudelleen',
      setCommands: 'Aseta komennot',
      settings: 'Asetukset',
      test: 'Testaa',
      enable: 'Kytke päälle',
      disable: 'Kytke pois',
      menu: 'Kuuntelijat',
      turnOn: 'Kuuntelu päälle',
      turnOff: 'Kuuntelu pois',
      hideReady: 'Piilota latauksessa',
      allowApi: 'Tarkista API-komennot',
      allowApiAll: 'Korjaa kaikki kuuntelijat',
      confirmAllowApi: 'Kyllä, muuta ne',
    },
    prompts: {
      newName: 'Uuden kuuntelijan nimi',
      name: 'Uusi nimi',
      target: 'Kuuntelijan nimi',
      commands: 'Komennot - erota rivit kahdella kenoviivalla',
      templates:
        'Heittopohjat välilyönnein eroteltuina - none = ei pohjaa - tyhjä = mikä tahansa - Tutki näyttää heiton pohjan',
      types: 'Viestityypit välilyönnein eroteltuina - tyhjä = kaikki paitsi api',
      text: 'Etsittävä teksti - katso Ohje-moniste - tyhjä = mikä tahansa',
      exclude: 'Kuuntelijan pysäyttävä teksti - erota pätkät merkeillä && - tyhjä = ei mitään',
      regex: 'Miten teksti luetaan',
      who: 'Puhujien tai hahmojen nimet pilkuin eroteltuina - tyhjä = kuka tahansa',
      players: 'Pelaajien nimet pilkuin eroteltuina - tyhjä = kuka tahansa',
      fields: 'Pohjan kentät esim. subcategory=Attack && title~sword - tyhjä = mikä tahansa',
      results: 'Heiton tulos',
      total: 'Heiton summa esim. 15 tai 19-20 - katso Ohje-moniste - tyhjä = mikä tahansa',
      natural: 'Nopan luonnollinen tulos esim. 20 tai 1-2 - tyhjä = mikä tahansa',
      dice: 'Mitä noppia tarkistukset katsovat',
      cooldown: 'Odotusaika sekunteina ennen uutta laukeamista - 0 = ei odotusta',
      speaker: 'Lähetä komennot nimellä',
      buttons: 'Painikkeiden tyyli',
      hide: 'Piilota painikkeiden komennot pelaajilta',
    },
    choices: {
      critOrFumble: 'Kriittinen tai kömmähdys',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
      none: 'Ei mitään',
      any: 'Mikä tahansa',
      allButApi: 'Mikä tahansa (ei API-komennot)',
      plain: 'Tavallinen teksti',
      regex: 'Säännöllinen lauseke',
      diceAuto: 'Automaattinen (d20:t, jos heitetty)',
      diceAny: 'Mikä tahansa noppa',
      seconds: '{seconds} s',
      speaker: {
        default: 'Oletusasetus',
        crl: 'CRL',
        roller: 'Heittäjä',
      },
      buttons: {
        roll20: 'Roll20 (pinkki)',
        crl: 'CRL (tumma)',
      },
    },
    results: {
      crit: 'Kriittinen',
      fumble: 'Kömmähdys',
      success: 'Onnistuminen',
      fail: 'Epäonnistuminen',
    },
    fields: {
      enabled: 'Päällä',
      templates: 'Heittopohjat',
      types: 'Viestityypit',
      text: 'Teksti',
      exclude: 'Poissuljettu teksti',
      regex: 'Teksti on',
      who: 'Puhujat / hahmot',
      players: 'Pelaajat',
      fields: 'Pohjan kentät',
      results: 'Heiton tulos',
      total: 'Heiton summa',
      natural: 'Luonnollinen noppa',
      dice: 'Tarkistetut nopat',
      cooldown: 'Odotusaika',
      stop: 'Lopeta tämän jälkeen',
      speaker: 'Lähetä nimellä',
      buttons: 'Painikkeiden tyyli',
      hide: 'Piilota painikkeiden komennot',
      commands: 'Komennot',
    },
    settings: {
      enabled: {
        label: 'Kuuntelu',
        desc: 'Kytkee kaikki kuuntelijat päälle tai pois kerralla.',
      },
      speaker: {
        label: 'Lähetä komennot nimellä',
        desc: 'Kenen nimissä kuuntelijoiden komennot lähetetään, ellei kuuntelija toisin määrää: CRL tai hahmo (tai pelaaja), jonka viesti laukaisi sen.',
      },
      buttonStyle: {
        label: 'Painikkeiden tyyli',
        desc: 'Miltä kuuntelijoiden komentojen [label](!command)-painikkeet näyttävät, ellei kuuntelija toisin määrää: Roll20:n oma pinkki tai CRL:n tumma tyyli.',
      },
      hideButtonCommands: {
        label: 'Piilota painikkeiden komennot',
        desc: 'Pitää painikkeen takana olevan komennon ja siinä mahdollisesti olevan vahinkosumman poissa pelaajien näkyvistä. Kuiskaukset pelinjohtajalle eivät muutu.',
      },
      listenToMods: {
        label: 'Kuuntele muita modeja',
        desc: 'Voivatko muiden modien chattiin lähettämät viestit laukaista kuuntelijoita. CRL ei koskaan reagoi omiin viesteihinsä.',
      },
      language: {
        label: 'Kieli',
        desc: 'Valikkojen, viestien ja monisteiden kieli.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      },
    },
    inspect: {
      type: 'Tyyppi',
      who: 'Puhuja',
      character: 'Hahmo',
      player: 'Pelaaja',
      template: 'Heittopohja',
      keys: 'Viestin ominaisuudet',
      extras: 'Viestin lisätiedot',
      fields: 'Pohjan kentät',
      rolls: 'Heitot',
      dice: 'nopat',
      table: 'taulukko',
      target: 'on onnistumisraja',
      notKept: 'lomake ei säilyttänyt tätä, joten sitä ei tarkisteta',
      crit: 'kriittinen',
      fumble: 'kömmähdys',
      text: 'Teksti (kuten kuuntelijat sen lukevat)',
      raw: 'Raakasisältö',
      listeners: 'Kuuntelijat',
      matched: 'laukeaisi: {result}',
      reasons: {
        disabled: 'pois päältä',
        type: 'viestityyppi ei täsmää',
        template: 'heittopohja ei täsmää',
        who: 'puhuja tai hahmo ei täsmää',
        player: 'pelaaja ei täsmää',
        field: 'pohjan kenttä ei täsmää',
        text: 'tekstiä ei löytynyt',
        exclude: 'poissuljettu teksti löytyi',
        roll: 'mikään heitto ei täytä heittoehtoja',
      },
    },
    messages: {
      upgraded:
        'Päivitetty versiosta 1. {count} kuuntelija(a) muunnettiin ja niiden komennot säilytettiin.',
      restored: 'Palautettiin {count} kuuntelija(a) tallennushahmolta.',
      adopted:
        'Tallennushahmolta löytyi {count} kyky(ä) ilman kuuntelijasääntöjä. Ne on lisätty pois päältä; määritä ne valikosta.',
      removed: 'Poistettiin {count} kuuntelija(a), joiden kyky oli poistettu.',
      listeningOff: 'Kuuntelu on pois päältä. Kirjoita !crl on kytkeäksesi sen päälle.',
      readyHint:
        '{count} kuuntelija(a). Kirjoita !crl avataksesi valikon tai !crl help nähdäksesi kaikki komennot.',
      apiSkipped:
        'Kuuntelija ”{name}” vastaisi tätä API-komentoa, mutta se ohittaa API-komennot. Version 1 kuuntelijat tarkistivat ne; ennen versiota 2.2.0 tehdyt päivitykset poistivat sen.',
      confirmAllowApi:
        'API-komennot ohittavia kuuntelijoita: {count} ({names}). Annetaanko kaikkien tarkistaa API-komennot, kuten version 1 kuuntelijat tekivät? Myös versiossa 2 tehdyt kuuntelijat ohittavat API-komennot, joten jatka vain, jos jokaisen niistä pitää reagoida komentoihin kuten !splay.',
      allowApiDone: 'API-komennot tarkistavia kuuntelijoita nyt: {count}.',
      allowApiNone: 'Kaikki kuuntelijat tarkistavat jo API-komennot.',
      loopStopped:
        'Kuuntelija ”{name}” laukesi liian usein lyhyessä ajassa, luultavasti koska sen komennot laukaisevat sen uudelleen, joten se on kytketty pois päältä.',
      noCommands: 'Kuuntelijalla ”{name}” ei ole suoritettavia komentoja.',
      tested: 'Suoritettiin kuuntelijan ”{name}” komennot ({count} viesti(ä)).',
      confirmDelete: 'Poistetaanko kuuntelija ”{name}” ja sen komennot? Tätä ei voi perua.',
      deleted: 'Kuuntelija ”{name}” poistettiin.',
      inspectOn: 'Seuraava chat-viesti tutkitaan ja tulos kuiskataan sinulle.',
      inspectOff: 'Tarkastin on kytketty pois päältä.',
      journalRebuilt: 'Monisteet ”{help}” ja ”{deck}” luotiin uudelleen.',
    },
    errors: {
      gmOnly: 'Vain pelinjohtaja voi käyttää Customizable Roll Listener -komentoja.',
      unexpected: 'Jokin meni vikaan: {message}',
      unknownCommand: 'Tuntematon komento ”{command}”.',
      badOption: 'Tuntematon valitsin --{option}.',
      notFound: 'Kuuntelijaa nimeltä ”{name}” ei ole.',
      nameRequired: 'Anna kuuntelijan nimi.',
      nameInvalid: 'Nimeä ”{name}” ei voi käyttää.',
      nameTaken: 'Kuuntelija nimeltä ”{name}” on jo olemassa.',
      badOnOff: 'Arvo ”{value}” ei kelpaa valitsimelle --{option}.',
      badType: 'Tuntemattomat viestityypit: {value}.',
      badRegex: 'Säännöllinen lauseke ”{term}” ei kelpaa: {error}',
      tooManyTerms: 'Kuuntelija voi etsiä enintään {max} tekstinpätkää.',
      badField: 'Pohjan kentän ehtoa ”{term}” ei voi lukea.',
      tooManyFields: 'Kuuntelija voi tarkistaa enintään {max} pohjan kenttää.',
      badResult: 'Tuntemattomat heiton tulokset: {value}.',
      badComparison: 'Arvo ”{value}” ei kelpaa valitsimelle --{option}.',
      badDice: 'Arvo ”{value}” ei kelpaa valitsimelle --dice.',
      badCooldown: 'Arvo ”{value}” ei kelpaa valitsimelle --cooldown.',
      badSpeaker: 'Arvo ”{value}” ei kelpaa valitsimelle --speaker.',
      badButtons: 'Arvo ”{value}” ei kelpaa valitsimelle --buttons.',
      badHide: 'Arvo ”{value}” ei kelpaa valitsimelle --hide.',
      buttonGone: 'Tämä painike on liian vanha käytettäväksi.',
      noStore: 'Tallennushahmoa ei voitu luoda.',
      badSetting: 'Tuntematon asetus ”{key}”.',
      badSettingValue: 'Arvo ”{value}” ei kelpaa asetukselle {key}.',
    },
    hints: {
      gmOnly: 'Pyydä pelinjohtajaa määrittämään kuuntelijat puolestasi.',
      unknownCommand: 'Kirjoita !crl help nähdäksesi kaikki komennot.',
      badOption:
        'Valitsimet ovat --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ja --commands.',
      notFound: 'Kirjoita !crl nähdäksesi kuuntelijoiden luettelon.',
      nameInvalid:
        'Käytä enintään {max} merkkiä ilman näitä: | { } [ ] \\ @ % # ? ~ tai "--", äläkä aloita merkillä "-".',
      badOnOff: 'Käytä on tai off.',
      badField:
        'Käytä kentän nimeä, sitten = (on), != (ei ole), ~ (sisältää) tai !~ (ei sisällä), sitten arvoa, esim. subcategory=Attack. Tutki näyttää heiton kentät.',
      badType: 'Viestityypit ovat: {types}.',
      badResult: 'Käytä crit, fumble, success tai fail.',
      badComparison: 'Käytä lukua, vertailua kuten >=15 tai <3, tai väliä kuten 19-20.',
      badDice: 'Käytä auto, any tai nopan kokoa kuten 20 tai d20.',
      badCooldown: 'Käytä kokonaislukua sekunteina välillä 0–3600.',
      badSpeaker: 'Käytä default, crl tai roller.',
      badButtons: 'Käytä default, roll20 tai crl.',
      badHide: 'Käytä default, on tai off.',
      buttonGone:
        'CRL säilyttää vain viimeisimmät piilotetut painikkeet (enintään {count}). Tee heitto uudelleen, niin saat uuden painikkeen.',
      badSetting: 'Asetukset ovat: {keys}.',
      noStore: 'Tarkista virheet API-konsolista ja käynnistä sitten hiekkalaatikko uudelleen.',
    },
    help: {
      menu: 'Näytä kuuntelijoiden luettelo.',
      new: 'Luo kuuntelija. Valitsimia voi lisätä saman tien.',
      show: 'Näytä kuuntelija asetuksineen ja painikkeet niiden muuttamiseen.',
      edit: 'Muuta kuuntelijaa. Jätä suodatin tyhjäksi (tai käytä -) tyhjentääksesi sen.',
      commands:
        'Korvaa kuuntelijan komennot. Valitsimen --commands jälkeen tuleva teksti käytetään kokonaan, joten laita se viimeiseksi.',
      enable: 'Kytke kuuntelija päälle tai pois.',
      move: 'Siirrä kuuntelijaa aiemmaksi tai myöhemmäksi tarkistusjärjestyksessä.',
      test: 'Suorita kuuntelijan komennot nyt, ikään kuin olisi heitetty luonnollinen 20.',
      delete: 'Poista kuuntelija ja sen komennot (kysyy ensin).',
      allowApi:
        'Antaa jokaisen API-komennot ohittavan kuuntelijan tarkistaa ne, kuten version 1 kuuntelijat (kysyy ensin).',
      inspect:
        'Kuiskaa erittely seuraavasta chat-viestistä ja siitä, mitkä kuuntelijat se laukaisisi.',
      inspectOff: 'Lopeta tutkittavan viestin odottaminen.',
      onOff: 'Kytke kaikki kuuntelu päälle tai pois.',
      config: 'Näytä tai muuta yleisasetuksia.',
      journal: 'Luo Ohje- ja Komentopaneeli-monisteet uudelleen.',
      help: 'Näytä tämä luettelo.',
      optionsTitle: 'Valitsimet',
      options:
        'Valitsimet: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ja --commands. ID-tunnusten sijaan voi käyttää nimiä.',
      placeholders:
        'Komennoissa voi käyttää muuttujia ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} ja ${field:name}.',
      handouts: 'Moniste ”{help}” selittää kaiken; monisteessa ”{deck}” on painikkeet.',
    },
    store: {
      bio: 'Tämä hahmo kuuluu Customizable Roll Listener -modiin. Jokainen kyky on yksi kuuntelija: kyky sisältää suoritettavat komennot ja sen kuvaus kuuntelijan säännöt.',
      bioHelp:
        'Voit muokata komentoja täällä. Muuta sääntöjä komennolla !crl tai Komentopaneeli-monisteesta. Kyvyn poistaminen poistaa sen kuuntelijan.',
    },
    deck: {
      subtitle: 'Komentopaneeli',
      listeners: 'Kuuntelijat',
      listenersDesc: 'Katso, luo, muuta ja testaa kuuntelijoita.',
      listening: 'Kuuntelu',
      listeningDesc: 'Kytke kaikki kuuntelijat päälle tai pois kerralla.',
      tools: 'Työkalut',
      toolsDesc: 'Tutki chat-viestiä, muuta asetuksia, luo monisteet uudelleen tai lue ohje.',
      footer: 'Kaikki komennot ovat vain pelinjohtajalle. Lisätietoja monisteessa ”{help}”.',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Kuule nopat, kuule toiminta',
      footer: 'Painikkeet jokaiselle komennolle ovat monisteessa ”{deck}”.',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'Customizable Roll Listener (CRL) seuraa chattia ja suorittaa valitsemasi komennot, kun viesti täsmää kuuntelijaan. Kuuntelija voi katsoa heittopohjaa, tekstiä, viestin lähettäjää ja viestin heittoja: kriittisiä osumia, kömmähdyksiä, onnistumisia, epäonnistumisia, summia ja noppien luonnollisia tuloksia. Komennot voivat olla mitä tahansa, mitä voisit kirjoittaa chattiin, myös muiden modien komentoja, joten CRL voi soittaa ääniä, heittää taulukoilta, lähettää emoteja, asettaa tilamerkkejä ja paljon muuta.',
      },
      quickStart: {
        heading: 'Pika-aloitus',
        steps: [
          'Kirjoita chattiin !crl (tai napsauta Kuuntelijat Komentopaneeli-monisteessa).',
          'Napsauta Uusi kuuntelija ja anna sille nimi, esimerkiksi Kriittinen ääni.',
          'Napsauta Muuta kohdan Heiton tulos vieressä ja valitse Kriittinen.',
          'Napsauta Aseta komennot ja kirjoita suoritettava komento, esimerkiksi !roll20AM --audio,play|Crit.',
          'Napsauta Testaa tarkistaaksesi komennot ja heitä sitten hyökkäys. Käytä Tutki seuraava viesti, jos kuuntelija ei laukea.',
        ],
      },
      examples: {
        heading: 'Esimerkkejä',
        points: [
          'Ääni jokaisesta kriittisestä osumasta millä tahansa lomakkeella: --results crit',
          'Kömmähdystaulukko luonnollisella 1:llä D&D 5e 2014 -hyökkäyspohjassa: --templates atkdmg atk --natural 1',
          'Reagoi heittotaulukon tulokseen: --text Combat',
          'Vain yhdelle hahmolle: --who Alice',
          'Summa 20 tai enemmän ”Voima”-heiton ensimmäisessä rivin sisäisessä heitossa: --text Voima && ## --total >=20',
        ],
        code: [
          '!crl new Kriittinen ääni --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Kömmähdys --natural 1 --dice 20 --commands /em kömmähtää! \\\\ /roll 1t[Fumbles]',
          '!crl new Kertoja --results crit fumble --speaker crl --commands /desc ${who} heitti: ${result}!',
        ],
      },
      matching: {
        heading: 'Mitä kuuntelija tarkistaa',
        points: [
          'Kuuntelija laukeaa, kun sen jokainen suodatin täsmää. Tyhjät suodattimet täsmäävät kaikkeen.',
          'Heittopohjat: pohjan nimi, kuten atkdmg tai simple. ”none” täsmää viesteihin, joissa ei ole pohjaa. Useampi nimi tarkoittaa mitä tahansa niistä.',
          'Viestityypit: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-lomakkeet) ja api. Tyhjänä tarkistetaan kaikki tyypit paitsi api-komennot.',
          'Teksti: yksi tai useampi tekstinpätkä &&-merkein eroteltuina, joiden kaikkien on esiinnyttävä. Vertailu ei välitä isoista ja pienistä kirjaimista. Teksti löytyy myös heittojen summista ja heittotaulukoiden tuloksista, sekä viestin raakasisällöstä, jonka Tutki näyttää kohdassa Raakasisältö: Beacon-kortilla se on kortin HTML.',
          '## tekstissä tarkoittaa rivin sisäistä heittoa; heittotarkistukset katsovat silloin vain siitä löytyviä heittoja. Ilman ##-merkkiä tarkistetaan viestin jokainen heitto.',
          'Teksti voi olla tavallisen tekstin sijaan säännöllinen lauseke (--regex on).',
          'Poissuljettu teksti: tekstinpätkiä &&-merkein eroteltuina, jotka pysäyttävät kuuntelijan, kun mikä tahansa niistä esiintyy, esimerkiksi --text sword --exclude dagger. Niitä etsitään kuten tekstiä, ja --regex on lukee ne säännöllisinä lausekkeina.',
          'Puhujat / hahmot: chatissa näkyvä nimi tai heittopohjan hahmon nimi. Pelaajat: pelaajan näyttönimi.',
          'Pohjan kentät: ehdot kentille, jotka Tutki listaa, esim. subcategory=Attack tai title~sword, &&-merkein eroteltuina. = ja != vertaavat koko arvoa, ~ ja !~ etsivät siitä tekstiä, eikä isoilla ja pienillä kirjaimilla ole väliä. Puuttuva kenttä lasketaan tyhjäksi. Käytä tätä valitsimen --text sijaan, kun tarkoitat yhtä kenttää, sillä --text etsii myös Beacon-kortin piilotetusta HTML:stä.',
        ],
      },
      templates: {
        heading: 'Heittopohjien nimet',
        points: [
          'Heittopohja on asettelu, jota lomake käyttää heittokorteissaan. Sen nimi on makrossa template:-osan jälkeinen osa, joten &{template:atkdmg} on atkdmg-pohja. Jokaisella lomakkeella on omat nimensä.',
          'Nopein tapa löytää nimi: napsauta Tutki seuraava viesti, heitä lomakkeelta ja lue Heittopohja-rivi, jonka CRL kuiskaa takaisin.',
          'Voit myös lukea nimen lomakkeen painikkeen makrosta tai lomakkeen lähdekoodista GitHubissa, jossa jokainen pohja on <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Yleisten lomakkeiden pohjat:',
        ],
        colSheet: 'Lomake',
        colNames: 'Pohjien nimet',
        anyGame: 'Mikä tahansa peli (sisäänrakennettu)',
        links: 'Lisää heittopohjista:',
        builtIn: 'Roll20: sisäänrakennetut heittopohjat',
        dnd5e2014: 'Roll20: D&D 5e (2014) -heittopohjat',
        sheets: 'Roll20-hahmolomakkeiden lähdekoodi',
      },
      rolls: {
        heading: 'Heittotarkistukset',
        points: [
          'Heiton tulos: kriittinen (nopan suurin silmäluku tai cs-väli), kömmähdys (1 tai cf-väli), onnistuminen (vähintään yksi noppa saavuttaa heittoon kirjoitetun rajan, kuten 1d20>15 tai noppapooli 5d6>4), epäonnistuminen (heitto, jossa on raja mutta ei onnistumisia). Useampi tulos tarkoittaa mitä tahansa niistä.',
          'Onnistuminen ja epäonnistuminen toimivat vain heitoissa, joissa on oma raja. D&D-hahmolomakkeiden hyökkäykset, pelastusheitot ja ominaisuuskokeet ovat tavallisia heittoja, kuten 1d20+5, koska lomake ei tiedä AC:tä tai DC:tä, joten ne eivät ole koskaan onnistumisia tai epäonnistumisia. Jos haluat reagoida AC:n tai DC:n saavuttamiseen, käytä Heiton summa -asetusta, kuten >=15.',
          'Heiton summa: luku, vertailu kuten >=15 tai väli kuten 19-20.',
          'Luonnollinen noppa: silmäluku, jolle noppa pysähtyi, kuten 20 tai <=2.',
          'Tarkistetut nopat: auto katsoo vain d20-noppia, kun sellainen heitettiin, joten suurimman silmäluvun saaneita vahinkonoppia ei lasketa kriittisiksi. Valitse Mikä tahansa noppa tai koko kuten d100 muuttaaksesi tätä.',
          'Pudotetut nopat (etu ja haitta) ja uudelleen heitetyt nopat ohitetaan.',
          'D&D 5E by Roll20 (2014) -lomake heittää aina kaksi d20:tä (r1 ja r2). CRL tarkistaa sen, jonka lomake pitää: tavallisessa heitossa r1, edulla suuremman ja haitalla pienemmän. Kun lomake on asetettu heittämään aina edulla, se näyttää molemmat ja pelaaja valitsee, joten CRL tarkistaa molemmat. Kuuntelija, jonka tekstissä on r2=##, tarkistaa silti r2:n.',
          'Kuuntelija laukeaa, kun vähintään yksi heitto täyttää kaikki heittotarkistukset.',
        ],
      },
      commands: {
        heading: 'Chat-komennot',
        intro:
          'Kaikki komennot ovat vain pelinjohtajalle. Kuuntelijaan voi viitata nimellä tai ID-tunnuksella.',
        mods: 'Myös muut modit, kuten ScriptCards, voivat lähettää näitä komentoja. Niiden vastaukset kuiskataan pelinjohtajalle.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      options: {
        heading: 'Kuuntelijan valitsimet',
        intro:
          'Lisää nämä komentoon !crl new tai !crl edit. Jätä suodatin tyhjäksi tai käytä - tyhjentääksesi sen. --commands on oltava viimeisenä.',
        colOption: 'Valitsin',
        colDesc: 'Merkitys',
        templates:
          'Heittopohjien nimet välilyönnein eroteltuina. none = ei pohjaa. Katso Heittopohjien nimet yllä.',
        types: 'Viestityypit välilyönnein eroteltuina: {types}.',
        text: 'Etsittävä teksti. Erota pätkät merkeillä &&. ## merkitsee rivin sisäistä heittoa.',
        exclude:
          'Teksti, joka pysäyttää kuuntelijan: jos mikä tahansa pätkä esiintyy, se ei laukea. Erota pätkät merkeillä &&. Etsitään kuten --text.',
        regex: 'on lukee tekstin säännöllisinä lausekkeina, off tavallisena tekstinä.',
        who: 'Puhujien tai hahmojen nimet pilkuin eroteltuina.',
        players: 'Pelaajien näyttönimet pilkuin eroteltuina.',
        fields:
          'Pohjan kenttien ehdot &&-merkein eroteltuina: name=value (on), name!=value (ei ole), name~text (sisältää), name!~text (ei sisällä). Asetuksella --regex on ~ lukee säännöllisen lausekkeen.',
        results:
          'crit, fumble, success ja/tai fail. success ja fail tarvitsevat heittoon rajan, kuten 1d20>15.',
        total: 'Heiton summa: 15, >=15, <5 tai 19-20.',
        natural: 'Nopan luonnollinen silmäluku: 20, <=2 tai 19-20.',
        dice: 'auto, any tai nopan koko kuten 20.',
        cooldown: 'Sekunnit ennen kuin kuuntelija voi laueta uudelleen.',
        stop: 'on lopettaa myöhempien kuuntelijoiden tarkistamisen, kun tämä laukeaa.',
        speaker: 'default, crl tai roller.',
        buttons:
          'Miltä [label](!command)-painikkeet näyttävät: default, roll20 (pinkki) tai crl (tumma).',
        hide: 'on piilottaa painikkeiden takana olevat komennot pelaajilta, off jättää ne ennalleen; myös default käy.',
        enabled: 'on tai off.',
        name: 'Nimeää kuuntelijan uudelleen.',
        commands: 'Suoritettavat komennot. Erota rivit merkeillä \\\\.',
      },
      placeholders: {
        heading: 'Muuttujat',
        intro: 'Nämä korvataan kuuntelijan komennoissa, kun se laukeaa.',
        colName: 'Muuttuja',
        colDesc: 'Korvataan tällä',
        who: 'Chatissa näkyvä nimi.',
        character: 'Hahmon nimi heittopohjasta tai chatissa näkyvä nimi.',
        characterid:
          'Heittäneen hahmon ID, jos usealla hahmolla on sama nimi. Tyhjä, kun lomake antaa vain nimen ja se voi tarkoittaa useampaa kuin yhtä hahmoa.',
        player: 'Pelaajan näyttönimi.',
        playerid: 'Heittäneen pelaajan ID. Tyhjä, kun heiton teki toinen modi.',
        rollid:
          'Koodi, joka on uusi aina kuuntelijan lauetessa ja sama kaikissa sen komennoissa. SmartAoE hyväksyy sen avulla vain ensimmäisen napsautuksen.',
        template: 'Heittopohjan nimi.',
        total: 'Täsmänneen heiton (tai ensimmäisen heiton) summa.',
        natural: 'Kyseisen heiton luonnollinen d20 (tai ensimmäinen noppa).',
        result: 'crit, fumble, success tai fail, jos jotakin niistä kysyttiin.',
        expression: 'Heittolauseke, kuten 1d20+5.',
        table: 'Kyseisen heiton heittotaulukkotulokset.',
        listener: 'Kuuntelijan nimi.',
        field:
          'Heittopohjan kenttä, kuten ${field:rname} (rivin sisäiset heitot näytetään summinaan).',
      },
      running: {
        heading: 'Miten komennot suoritetaan',
        points: [
          'Jokainen rivi lähetetään omana chat-viestinään, paitsi että usealle riville jakautuva {{ … }}-lohko (heittopohja tai ScriptCards-skripti) pidetään yhdessä.',
          'Komennot lähetetään CRL:n tai heittäneen hahmon nimissä kuuntelijan tai asetusten mukaan. Muut modit näkevät CRL:n lähettämät komennot API:sta tulevina.',
          'Komennoissa voi käyttää rivin sisäisiä heittoja, heittopohjia, @{Character|attribute} ja %{Character|ability}. Valitun tokenin viittaukset (@{selected|…}) ja kyselyt (?{…}) eivät toimi, koska ei ole ketään, jolta kysyä.',
          'Painikkeet kirjoitetaan muodossa [label](!command). Painikkeiden tyyli määrää, piirretäänkö ne Roll20:n pinkillä vai CRL:n tummalla tyylillä.',
          'Piilota painikkeiden komennot estää pelaajia lukemasta, mitä painike tekee: painikkeessa on vain koodi, ja CRL säilyttää komennon. Painikkeen teksti näkyy silti, joten jätä ${total} pois siitä, jos summan pitää pysyä salassa. Lomakkeen oma heitto ei muutu. Komennon kyselyt, @{selected|…} ja @{target|…} toimivat edelleen, kun merkin @ tilalle kirjoitetaan &#64; ja merkin ? tilalle &#63;.',
          'CRL lähettää piilotetun komennon itse, joten muut modit näkevät sen tulevan API:sta eikä pelaajalta. Lisää SmartAoE:ta varten --selectedID|${characterid} --playerID|${playerid}.',
          'Kun pelaaja ja pelinjohtaja saavat kumpikin painikkeen, molemmat toimivat. Lisää SmartAoE 1.5.0:aa tai uudempaa varten molempiin --once|${rollid}: ensimmäinen napsautus sijoittaa efektin, ja myöhemmin napsauttavalle kerrotaan, ettei painike ole enää käytettävissä.',
          'Kun heittänyt pelaaja on pelinjohtaja, kuiskaus hänelle jätetään pois, jos kuiskauksessa vastaanottajalle gm on sama sisältö tai samat painikkeet.',
          'Kuuntelijat tarkistetaan järjestyksessä. Kuuntelija, jossa on Lopeta tämän jälkeen, estää myöhempiä kuuntelijoita laukeamasta samasta viestistä.',
          'Odotusaika estää kuuntelijaa laukeamasta uudelleen niin moneen sekuntiin.',
          'CRL ohittaa omat viestinsä. Jos kuuntelija silti laukeaa yli 20 kertaa 10 sekunnissa, se kytketään pois päältä ja pelinjohtajalle ilmoitetaan.',
        ],
      },
      inspector: {
        heading: 'Tarkastin',
        points: [
          'Napsauta Tutki seuraava viesti ja heitä sitten. CRL kuiskaa, mitä se näki: viestityypin, puhujan, hahmon, pohjan ja sen kentät, jokaisen heiton noppineen, kuuntelijoiden etsimän tekstin, raakasisällön (viestin sellaisena kuin Roll20 sen lähetti, upotetut kuvat lyhennettyinä; myös --text etsii siitä) sekä syyn, miksi kukin kuuntelija laukesi tai ei lauennut.',
          'Käytä sitä lomakkeen pohjan nimen löytämiseen tai nähdäksesi, mitä Beacon-lomake (kuten D&D 2024) lähettää.',
          'Beacon-lomakkeet lähettävät heittopohjien sijaan heittokortteja. CRL lukee ne: pohja on kortin ensimmäinen luokka (dnd-2024 D&D 2024:lle), hahmosta, otsikosta (kuten Dexterity Check) ja subcategory-kentästä tulee kenttiä, ja jokainen erittelyn heitto on heitto, joten kriittisten, kömmähdysten, summien ja luonnollisten tulosten tarkistukset toimivat.',
        ],
      },
      settings: {
        heading: 'Asetukset',
        intro:
          'Muuta näitä komennolla !crl config tai Asetukset-painikkeella. Joitakin voi asettaa myös modin One-Click-asetuksissa.',
        colKey: 'Asetus',
        colName: 'Nimi',
        colDesc: 'Kuvaus',
      },
      storage: {
        heading: 'Missä kuuntelijat säilytetään',
        body: 'Jokainen kuuntelija on kyky arkistoidulla hahmolla ”{character}”. Kyky sisältää komennot, joten voit muokata niitä Journalissa täydellä makroeditorilla. Sen kuvaus sisältää kuuntelijan säännöt, minkä ansiosta kuuntelijat säilyvät myös pelin kopioinnissa. Kyvyn poistaminen poistaa sen kuuntelijan; käsin lisätty kyky näkyy valikossa pois päältä kytkettynä.',
      },
      upgrading: {
        heading: 'Päivittäminen versiosta 1',
        points: [
          'Version 1 kuuntelijat muunnetaan ensimmäisellä käynnistyskerralla, ja ne säilyttävät komentonsa.',
          'Teksti, jossa on vain tavallisia merkkejä, muuttuu tavalliseksi tekstiksi eikä enää välitä isoista ja pienistä kirjaimista. Säännöllisen lausekkeen symboleja käyttävä teksti pysyy säännöllisenä lausekkeena.',
          'Kuuntelijat, joilla oli heiton tulos mutta ei ##-merkkiä, epäonnistuivat ennen virheellä ”not parseable”; nyt ne tarkistavat viestin jokaisen heiton.',
          'Epäonnistuminen tarkoittaa nyt rajaheittoa ilman onnistumisia; täsmälleen rajan suuruinen heitto on onnistuminen.',
          'Versio 1 tarkisti jokaisen viestin, myös API-komennot kuten !splay fireballsound, joten muunnetut kuuntelijat tarkistavat kaikki viestityypit. Versioiden 2.0.0–2.1.0 päivittämät kuuntelijat ohittavat API-komennot; kun sellainen ensimmäisen kerran olisi vastannut API-komentoa, CRL kuiskaa pelinjohtajalle painikkeen, joka korjaa sen.',
          'Korjaa kaikki päivitetyt kuuntelijat kerralla kirjoittamalla !crl allowapi. Se luettelee API-komennot ohittavat kuuntelijat ja kysyy ennen muutosta.',
          'Version 1 komennot toimivat yhä:',
        ],
        colV1: 'Versio 1',
        colV2: 'Versio 2',
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'Mitään ei tapahdu: tarkista, että Kuuntelu on päällä ja kuuntelija on päällä, ja katso sitten tarkastimella, mikä suodatin ei täsmää.',
          'Lomakkeen heittoja ei tunnisteta: tutki yksi; sen näyttämä pohjan nimi ja kentät ovat se, millä suodattaa.',
          'Beacon-lomakkeet (kuten D&D 2024) vaativat Experimental Mod -hiekkalaatikon, jotta modit näkevät niiden heitot.',
          'Komennot, joissa on @{…} tai %{…}, menettävät ne, kun ne kirjoitetaan komentoon !crl; muokkaa kykyä mieluummin Journalissa.',
          'Vahinkonoppia lasketaan kriittisiksi: aseta Tarkistetut nopat arvoon d20.',
          'Virheet kirjoitetaan API-konsoliin etuliitteellä ”Customizable Roll Listener”.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli komennolla !crl config language tai One-Click-asetuksella Language. Tuetut kielet:',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      },
      credits: {
        heading: 'Tekijät',
        original: 'Alkuperäinen modi:',
        maintainer: 'Versio 2:',
        support: 'Ilmoita ongelmista Roll20-foorumeilla tai GitHub-repositoriossa.',
        wiki: 'Version 1 wikisivu',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** on asennettu. Se suorittaa chat-komentoja, kun chattiin tulee sopiva heitto tai viesti. Tee ensimmäinen kuuntelijasi painikkeella {button} tai avaa Ohje-moniste.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
  };

  const TRANSLATION$f = {
    titles: {
      settings: 'Paramètres de CRL',
      languages: 'Choisir une langue',
      help: 'Commandes de CRL',
      confirm: 'Veuillez confirmer',
      inspect: 'Inspecteur CRL',
      listener: 'Écouteur : {name}',
      listenerCommands: 'Commandes : {name}',
    },
    menu: {
      listening: 'Écoute',
      listeners: 'Écouteurs (vérifiés dans cet ordre)',
      noListeners: 'Aucun écouteur pour l’instant. Cliquez sur Nouvel écouteur pour en créer un.',
      noCommands: 'Aucune commande pour l’instant.',
      commandsHint:
        'Séparez les lignes par \\\\ quand vous tapez des commandes dans le chat. Pour les références @{...} ou %{...}, modifiez plutôt la capacité dans le Journal, car le chat les remplace avant que CRL ne les voie.',
    },
    buttons: {
      back: 'Retour',
      change: 'Modifier',
      confirmDelete: 'Oui, supprimer',
      delete: 'Supprimer',
      edit: 'Éditer',
      help: 'Aide',
      inspect: 'Inspecter le prochain message',
      inspectOff: 'Arrêter l’inspection',
      new: 'Nouvel écouteur',
      openJournal: 'Ouvrir dans le Journal',
      rebuildJournal: 'Recréer les documents',
      rename: 'Renommer',
      setCommands: 'Définir les commandes',
      settings: 'Paramètres',
      test: 'Tester',
      enable: 'Activer',
      disable: 'Désactiver',
      menu: 'Écouteurs',
      turnOn: 'Activer l’écoute',
      turnOff: 'Couper l’écoute',
      hideReady: 'Masquer au chargement',
      allowApi: 'Vérifier les commandes API',
      allowApiAll: 'Corriger tous les écouteurs',
      confirmAllowApi: 'Oui, les modifier',
    },
    prompts: {
      newName: 'Nom du nouvel écouteur',
      name: 'Nouveau nom',
      target: 'Nom de l’écouteur',
      commands: 'Commandes - séparez les lignes par deux barres obliques inverses',
      templates:
        'Modèles de jet séparés par des espaces - none pour aucun modèle - vide pour tous - Inspecter affiche le modèle d’un jet',
      types: 'Types de message séparés par des espaces - vide pour tous sauf api',
      text: 'Texte à chercher - voir le document d’aide - vide pour tout',
      exclude: 'Texte qui arrête l’écouteur - séparez les morceaux par && - vide pour aucun',
      regex: 'Comment lire le texte',
      who: 'Noms d’auteurs ou de personnages séparés par des virgules - vide pour tout le monde',
      players: 'Noms de joueurs séparés par des virgules - vide pour tout le monde',
      fields: 'Champs du modèle comme subcategory=Attack && title~sword - vide pour tous',
      results: 'Résultat du jet',
      total: 'Total du jet comme 15 ou 19-20 - voir le document d’aide - vide pour tous',
      natural: 'Résultat naturel du dé comme 20 ou 1-2 - vide pour tous',
      dice: 'Quels dés les vérifications examinent',
      cooldown: 'Secondes d’attente avant un nouveau déclenchement - 0 pour aucune',
      speaker: 'Envoyer les commandes en tant que',
      buttons: 'Style des boutons',
      hide: 'Masquer les commandes des boutons aux joueurs',
    },
    choices: {
      critOrFumble: 'Critique ou échec critique',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
      none: 'Aucun',
      any: 'Tous',
      allButApi: 'Tous (sauf commandes API)',
      plain: 'Texte simple',
      regex: 'Expression régulière',
      diceAuto: 'Auto (d20 si lancés)',
      diceAny: 'N’importe quel dé',
      seconds: '{seconds} s',
      speaker: {
        default: 'Réglage par défaut',
        crl: 'CRL',
        roller: 'Le lanceur',
      },
      buttons: {
        roll20: 'Roll20 (rose)',
        crl: 'CRL (sombre)',
      },
    },
    results: {
      crit: 'Critique',
      fumble: 'Échec critique',
      success: 'Réussite',
      fail: 'Échec',
    },
    fields: {
      enabled: 'Activé',
      templates: 'Modèles de jet',
      types: 'Types de message',
      text: 'Texte',
      exclude: 'Texte exclu',
      regex: 'Le texte est',
      who: 'Auteurs / personnages',
      players: 'Joueurs',
      fields: 'Champs du modèle',
      results: 'Résultat du jet',
      total: 'Total du jet',
      natural: 'Dé naturel',
      dice: 'Dés vérifiés',
      cooldown: 'Délai de réactivation',
      stop: 'S’arrêter après celui-ci',
      speaker: 'Envoyer en tant que',
      buttons: 'Style des boutons',
      hide: 'Masquer les commandes des boutons',
      commands: 'Commandes',
    },
    settings: {
      enabled: {
        label: 'Écoute',
        desc: 'Active ou désactive tous les écouteurs d’un coup.',
      },
      speaker: {
        label: 'Envoyer les commandes en tant que',
        desc: 'Au nom de qui les commandes des écouteurs sont envoyées, sauf indication contraire d’un écouteur : CRL, ou le personnage (ou joueur) dont le message l’a déclenché.',
      },
      buttonStyle: {
        label: 'Style des boutons',
        desc: 'Apparence des boutons [label](!command) dans les commandes des écouteurs, sauf indication contraire d’un écouteur : le rose de Roll20 ou le style sombre de CRL.',
      },
      hideButtonCommands: {
        label: 'Masquer les commandes des boutons',
        desc: 'Cache aux joueurs la commande d’un bouton, et tout total de dégâts qu’elle contient. Les messages chuchotés au MJ ne changent pas.',
      },
      listenToMods: {
        label: 'Écouter les autres mods',
        desc: 'Indique si le chat envoyé par d’autres mods peut déclencher des écouteurs. CRL ne réagit jamais à ses propres messages.',
      },
      language: {
        label: 'Langue',
        desc: 'Langue des menus, messages et documents.',
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable de l'API.",
      },
    },
    inspect: {
      type: 'Type',
      who: 'Auteur',
      character: 'Personnage',
      player: 'Joueur',
      template: 'Modèle de jet',
      keys: 'Propriétés du message',
      extras: 'Données supplémentaires du message',
      fields: 'Champs du modèle',
      rolls: 'Jets',
      dice: 'dés',
      table: 'table',
      target: 'a un seuil de réussite',
      notKept: 'non conservé par la feuille, donc non vérifié',
      crit: 'critique',
      fumble: 'échec critique',
      text: 'Texte (tel que lu par les écouteurs)',
      raw: 'Contenu brut',
      listeners: 'Écouteurs',
      matched: 'déclencherait {result}',
      reasons: {
        disabled: 'désactivé',
        type: 'le type de message ne correspond pas',
        template: 'le modèle de jet ne correspond pas',
        who: 'l’auteur ou le personnage ne correspond pas',
        player: 'le joueur ne correspond pas',
        field: 'le champ du modèle ne correspond pas',
        text: 'texte introuvable',
        exclude: 'texte exclu trouvé',
        roll: 'aucun jet ne remplit les conditions de jet',
      },
    },
    messages: {
      upgraded:
        'Mise à niveau depuis la version 1. {count} écouteur(s) converti(s), commandes conservées.',
      restored: '{count} écouteur(s) restauré(s) depuis le personnage de stockage.',
      adopted:
        '{count} capacité(s) trouvée(s) sur le personnage de stockage sans règles d’écouteur. Elles ont été ajoutées désactivées ; configurez-les depuis le menu.',
      removed: '{count} écouteur(s) supprimé(s) car leur capacité a été effacée.',
      listeningOff: 'L’écoute est désactivée. Tapez !crl on pour l’activer.',
      readyHint:
        '{count} écouteur(s). Tapez !crl pour le menu ou !crl help pour toutes les commandes.',
      apiSkipped:
        'L’écouteur « {name} » correspondrait à cette commande API, mais il ignore les commandes API. Les écouteurs de la version 1 les vérifiaient ; les mises à niveau antérieures à 2.2.0 ont perdu ce comportement.',
      confirmAllowApi:
        '{count} écouteur(s) ignorent les commandes API : {names}. Leur faire tous vérifier les commandes API, comme les écouteurs de la version 1 ? Les écouteurs créés en version 2 ignorent aussi les commandes API ; ne continuez que si chacun d’eux doit réagir à des commandes comme !splay.',
      allowApiDone: '{count} écouteur(s) vérifient désormais les commandes API.',
      allowApiNone: 'Tous les écouteurs vérifient déjà les commandes API.',
      loopStopped:
        'L’écouteur « {name} » s’est déclenché trop souvent en peu de temps, sans doute parce que ses commandes le redéclenchent ; il a donc été désactivé.',
      noCommands: 'L’écouteur « {name} » n’a aucune commande à exécuter.',
      tested: 'Commandes de « {name} » exécutées ({count} message(s)).',
      confirmDelete:
        'Supprimer l’écouteur « {name} » et ses commandes ? Cette action est irréversible.',
      deleted: 'L’écouteur « {name} » a été supprimé.',
      inspectOn: 'Le prochain message du chat sera inspecté et le résultat vous sera chuchoté.',
      inspectOff: 'L’inspecteur a été désactivé.',
      journalRebuilt: 'Les documents « {help} » et « {deck} » ont été recréés.',
    },
    errors: {
      gmOnly: 'Seul un MJ peut utiliser les commandes de Customizable Roll Listener.',
      unexpected: 'Une erreur s’est produite : {message}',
      unknownCommand: 'Commande inconnue « {command} ».',
      badOption: 'Option inconnue --{option}.',
      notFound: 'Aucun écouteur ne s’appelle « {name} ».',
      nameRequired: 'Veuillez indiquer un nom d’écouteur.',
      nameInvalid: 'Le nom « {name} » ne peut pas être utilisé.',
      nameTaken: 'Un écouteur s’appelle déjà « {name} ».',
      badOnOff: 'La valeur « {value} » n’est pas valide pour --{option}.',
      badType: 'Type(s) de message inconnu(s) : {value}.',
      badRegex: 'L’expression régulière « {term} » n’est pas valide : {error}',
      tooManyTerms: 'Un écouteur peut chercher au plus {max} morceaux de texte.',
      badField: 'La condition de champ du modèle « {term} » ne peut pas être lue.',
      tooManyFields: 'Un écouteur peut vérifier au plus {max} champs du modèle.',
      badResult: 'Résultat(s) de jet inconnu(s) : {value}.',
      badComparison: 'La valeur « {value} » n’est pas valide pour --{option}.',
      badDice: 'La valeur « {value} » n’est pas valide pour --dice.',
      badCooldown: 'La valeur « {value} » n’est pas valide pour --cooldown.',
      badSpeaker: 'La valeur « {value} » n’est pas valide pour --speaker.',
      badButtons: 'La valeur « {value} » n’est pas valide pour --buttons.',
      badHide: 'La valeur « {value} » n’est pas valide pour --hide.',
      buttonGone: 'Ce bouton est trop ancien pour être utilisé.',
      noStore: 'Le personnage de stockage n’a pas pu être créé.',
      badSetting: 'Paramètre inconnu « {key} ».',
      badSettingValue: 'La valeur « {value} » n’est pas valide pour {key}.',
    },
    hints: {
      gmOnly: 'Demandez à votre MJ de configurer les écouteurs pour vous.',
      unknownCommand: 'Tapez !crl help pour voir toutes les commandes.',
      badOption:
        'Les options sont --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name et --commands.',
      notFound: 'Tapez !crl pour voir la liste des écouteurs.',
      nameInvalid:
        'Utilisez au plus {max} caractères, sans ceux-ci : | { } [ ] \\ @ % # ? ~ ni "--", et ne commencez pas par "-".',
      badOnOff: 'Utilisez on ou off.',
      badField:
        'Utilisez un nom de champ, puis = (est), != (n’est pas), ~ (contient) ou !~ (ne contient pas), puis la valeur, par exemple subcategory=Attack. Inspecter affiche les champs d’un jet.',
      badType: 'Les types de message sont : {types}.',
      badResult: 'Utilisez crit, fumble, success ou fail.',
      badComparison:
        'Utilisez un nombre, une comparaison comme >=15 ou <3, ou une plage comme 19-20.',
      badDice: 'Utilisez auto, any, ou une taille de dé comme 20 ou d20.',
      badCooldown: 'Utilisez un nombre entier de secondes entre 0 et 3600.',
      badSpeaker: 'Utilisez default, crl ou roller.',
      badButtons: 'Utilisez default, roll20 ou crl.',
      badHide: 'Utilisez default, on ou off.',
      buttonGone:
        'CRL garde les {count} derniers boutons masqués. Refaites le jet pour en obtenir un nouveau.',
      badSetting: 'Les paramètres sont : {keys}.',
      noStore: 'Vérifiez les erreurs dans la console API, puis redémarrez le bac à sable de l’API.',
    },
    help: {
      menu: 'Affiche la liste des écouteurs.',
      new: 'Crée un écouteur. Des options peuvent être ajoutées directement.',
      show: 'Affiche un écouteur et ses réglages, avec des boutons pour les modifier.',
      edit: 'Modifie un écouteur. Laissez un filtre vide (ou utilisez -) pour l’effacer.',
      commands:
        'Remplace les commandes d’un écouteur. Tout ce qui suit --commands est utilisé, placez-le donc en dernier.',
      enable: 'Active ou désactive un écouteur.',
      move: 'Avance ou recule un écouteur dans l’ordre de vérification.',
      test: 'Exécute maintenant les commandes d’un écouteur, comme si un 20 naturel avait été obtenu.',
      delete: 'Supprime un écouteur et ses commandes (après confirmation).',
      allowApi:
        'Fait vérifier les commandes API à chaque écouteur qui les ignore, comme les écouteurs de la version 1 (après confirmation).',
      inspect:
        'Chuchote une analyse du prochain message du chat et des écouteurs qu’il déclencherait.',
      inspectOff: 'Cesse d’attendre un message à inspecter.',
      onOff: 'Active ou désactive toute l’écoute.',
      config: 'Affiche ou modifie les paramètres généraux.',
      journal: 'Recrée les documents Aide et Panneau de commandes.',
      help: 'Affiche cette liste.',
      optionsTitle: 'Options',
      options:
        'Options : --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name et --commands. Les noms peuvent remplacer les ID.',
      placeholders:
        'Les commandes peuvent utiliser ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} et ${field:name}.',
      handouts:
        'Le document « {help} » explique tout ; le document « {deck} » contient des boutons.',
    },
    store: {
      bio: 'Ce personnage appartient au mod Customizable Roll Listener. Chaque capacité est un écouteur : la capacité contient les commandes à exécuter, et sa description contient les règles de l’écouteur.',
      bioHelp:
        'Vous pouvez modifier les commandes ici. Changez les règles avec !crl ou depuis le document « Command Deck » (Panneau de commandes). Supprimer une capacité supprime son écouteur.',
    },
    deck: {
      subtitle: 'Panneau de commandes',
      listeners: 'Écouteurs',
      listenersDesc: 'Voir, créer, modifier et tester les écouteurs.',
      listening: 'Écoute',
      listeningDesc: 'Activer ou désactiver tous les écouteurs d’un coup.',
      tools: 'Outils',
      toolsDesc:
        'Inspecter un message du chat, modifier les paramètres, recréer les documents ou lire l’aide.',
      footer:
        'Toutes les commandes sont réservées au MJ. Voir le document « {help} » pour les détails.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Écoutez les dés, entendez l’action',
      footer: 'Des boutons pour chaque commande se trouvent dans le document « {deck} ».',
      overview: {
        heading: 'Présentation',
        body: 'Customizable Roll Listener (CRL) surveille le chat et exécute les commandes de votre choix quand un message correspond à un écouteur. Un écouteur peut examiner le modèle de jet, le texte, l’auteur du message et les jets qu’il contient : coups critiques, échecs critiques, réussites, échecs, totaux et résultats naturels des dés. Les commandes peuvent être tout ce que vous pourriez taper dans le chat, y compris les commandes d’autres mods : CRL peut donc jouer des sons, lancer sur des tables, publier des emotes, appliquer des marqueurs d’état et bien plus.',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Tapez !crl dans le chat (ou cliquez sur Écouteurs dans le document Panneau de commandes, « Command Deck » dans le Journal).',
          'Cliquez sur Nouvel écouteur et donnez-lui un nom, par exemple Son critique.',
          'Cliquez sur Modifier à côté de Résultat du jet et choisissez Critique.',
          'Cliquez sur Définir les commandes et saisissez ce qu’il faut exécuter, par exemple !roll20AM --audio,play|Crit.',
          'Cliquez sur Tester pour vérifier les commandes, puis lancez une attaque. Utilisez Inspecter le prochain message s’il ne se déclenche pas.',
        ],
      },
      examples: {
        heading: 'Exemples',
        points: [
          'Un son à chaque coup critique, depuis n’importe quelle fiche : --results crit',
          'Table d’échecs critiques sur un 1 naturel dans le modèle d’attaque D&D 5e 2014 : --templates atkdmg atk --natural 1',
          'Réagir à un résultat de table aléatoire : --text Combat',
          'Pour un seul personnage : --who Alice',
          'Un total de 20 ou plus sur le premier jet en ligne d’un jet de « Strength » : --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Son critique --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Échec critique --natural 1 --dice 20 --commands /em rate lamentablement ! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrateur --results crit fumble --speaker crl --commands /desc ${who} obtient : ${result} !',
        ],
      },
      matching: {
        heading: 'Ce que vérifie un écouteur',
        points: [
          'Un écouteur se déclenche quand tous ses filtres correspondent. Les filtres vides correspondent à tout.',
          'Modèles de jet : le nom du modèle, comme atkdmg ou simple. « none » correspond aux messages sans modèle. Plusieurs noms signifient n’importe lequel d’entre eux.',
          'Types de message : general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (fiches Beacon) et api. Si vide, tous les types sauf les commandes api sont vérifiés.',
          'Texte : un ou plusieurs morceaux de texte, séparés par &&, qui doivent tous apparaître. La recherche ignore les majuscules et minuscules. Le texte est aussi trouvé dans les totaux de jets et les résultats de tables aléatoires, ainsi que dans le contenu brut du message, que montre Inspecter sous Contenu brut : pour une carte Beacon, c’est son HTML.',
          '## dans le texte représente un jet en ligne ; les vérifications de jet n’examinent alors que les jets trouvés à cet endroit. Sans ##, tous les jets du message sont vérifiés.',
          'Le texte peut être une expression régulière au lieu de texte simple (--regex on).',
          'Texte exclu : morceaux de texte, séparés par &&, qui arrêtent l’écouteur dès que l’un d’eux apparaît, comme --text sword --exclude dagger. Ils sont cherchés comme le texte, et lus comme des expressions régulières avec --regex on.',
          'Auteurs / personnages : le nom affiché dans le chat, ou le nom du personnage dans le modèle de jet. Joueurs : le nom d’affichage du joueur.',
          'Champs du modèle : conditions sur les champs listés par Inspecter, par exemple subcategory=Attack ou title~sword, séparées par &&. = et != comparent la valeur entière, ~ et !~ cherchent du texte dedans, et la casse est ignorée. Un champ absent compte comme vide. Utilisez-le plutôt que --text quand vous visez un seul champ, car --text cherche aussi dans le HTML caché d’une carte Beacon.',
        ],
      },
      templates: {
        heading: 'Noms des modèles de jet',
        points: [
          'Un modèle de jet est la mise en page qu’une fiche utilise pour ses cartes de jet. Son nom est la partie après template: dans une macro ; ainsi &{template:atkdmg} est le modèle atkdmg. Chaque fiche a ses propres noms.',
          'Le moyen le plus rapide de trouver un nom : cliquez sur Inspecter le prochain message, faites le jet depuis la fiche et lisez la ligne Modèle de jet que CRL vous chuchote.',
          'Vous pouvez aussi lire le nom dans la macro d’un bouton de la fiche, ou dans la source de la fiche sur GitHub, où chaque modèle est un <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Modèles des fiches courantes :',
        ],
        colSheet: 'Fiche',
        colNames: 'Noms des modèles',
        anyGame: 'Tout jeu (intégré)',
        links: 'En savoir plus sur les modèles de jet :',
        builtIn: 'Roll20 : modèles de jet intégrés',
        dnd5e2014: 'Roll20 : modèles de jet D&D 5e (2014)',
        sheets: 'Source des fiches de personnage Roll20',
      },
      rolls: {
        heading: 'Vérifications de jet',
        points: [
          'Résultat du jet : critique (la face la plus haute du dé, ou la plage cs), échec critique (un 1, ou la plage cf), réussite (au moins un dé atteint le seuil écrit dans le jet, comme 1d20>15 ou la réserve de dés 5d6>4), échec (un jet avec un seuil et aucune réussite). Plusieurs résultats signifient n’importe lequel d’entre eux.',
          'La réussite et l’échec ne fonctionnent qu’avec des jets qui portent leur propre seuil. Les attaques, jets de sauvegarde et tests des fiches D&D sont des jets simples comme 1d20+5, car la fiche ne connaît ni la CA ni le DD : ils ne sont donc jamais une réussite ni un échec. Pour réagir quand une CA ou un DD est atteint, utilisez Total du jet, comme >=15.',
          'Total du jet : un nombre, une comparaison comme >=15, ou une plage comme 19-20.',
          'Dé naturel : la face sur laquelle un dé est tombé, comme 20, ou <=2.',
          'Dés vérifiés : auto n’examine que les d20 quand il y en a un, pour que les dés de dégâts sur leur face maximale ne comptent pas comme des critiques. Choisissez N’importe quel dé, ou une taille comme d100, pour changer cela.',
          'Les dés écartés (avantage et désavantage) et les dés relancés sont ignorés.',
          'La feuille D&D 5E by Roll20 (2014) lance toujours deux d20 (r1 et r2). CRL vérifie celui que la feuille conserve : r1 pour un jet normal, le plus haut avec avantage et le plus bas avec désavantage. Quand la feuille est réglée pour toujours lancer avec avantage, elle affiche les deux et le joueur choisit, donc CRL vérifie les deux. Un écouteur dont le texte contient r2=## vérifie toujours r2.',
          'Un écouteur se déclenche quand au moins un jet remplit toutes les vérifications de jet.',
        ],
      },
      commands: {
        heading: 'Commandes de chat',
        intro:
          'Toutes les commandes sont réservées au MJ. Un écouteur peut être désigné par son nom ou son ID.',
        mods: "D'autres mods, tels que ScriptCards, peuvent également envoyer ces commandes. Leurs réponses sont chuchotées au MJ.",
        colCommand: 'Commande',
        colDesc: 'Ce qu’elle fait',
      },
      options: {
        heading: 'Options des écouteurs',
        intro:
          'Ajoutez-les à !crl new ou !crl edit. Laissez un filtre vide, ou utilisez -, pour l’effacer. --commands doit venir en dernier.',
        colOption: 'Option',
        colDesc: 'Signification',
        templates:
          'Noms des modèles de jet, séparés par des espaces. none = aucun modèle. Voir Noms des modèles de jet ci-dessus.',
        types: 'Types de message, séparés par des espaces : {types}.',
        text: 'Texte à trouver. Séparez les morceaux par &&. ## marque un jet en ligne.',
        exclude:
          'Texte qui arrête l’écouteur : si un morceau apparaît, il ne se déclenche pas. Séparez les morceaux par &&. Cherché comme --text.',
        regex: 'on pour lire le texte comme des expressions régulières, off pour du texte simple.',
        who: 'Noms d’auteurs ou de personnages, séparés par des virgules.',
        players: 'Noms d’affichage des joueurs, séparés par des virgules.',
        fields:
          'Conditions sur les champs du modèle, séparées par && : name=value (est), name!=value (n’est pas), name~text (contient), name!~text (ne contient pas). Avec --regex on, ~ lit une expression régulière.',
        results:
          'crit, fumble, success et/ou fail. success et fail exigent un seuil dans le jet, comme 1d20>15.',
        total: 'Total du jet : 15, >=15, <5 ou 19-20.',
        natural: 'Face naturelle du dé : 20, <=2 ou 19-20.',
        dice: 'auto, any, ou une taille de dé comme 20.',
        cooldown: 'Secondes avant que l’écouteur puisse se redéclencher.',
        stop: 'on pour ne plus vérifier les écouteurs suivants une fois celui-ci déclenché.',
        speaker: 'default, crl ou roller.',
        buttons:
          'Apparence des boutons [label](!command) : default, roll20 (rose) ou crl (sombre).',
        hide: 'on pour cacher aux joueurs les commandes des boutons, off pour les laisser visibles, ou default.',
        enabled: 'on ou off.',
        name: 'Renomme l’écouteur.',
        commands: 'Les commandes à exécuter. Séparez les lignes par \\\\.',
      },
      placeholders: {
        heading: 'Variables',
        intro: 'Elles sont remplacées dans les commandes d’un écouteur quand il se déclenche.',
        colName: 'Variable',
        colDesc: 'Remplacée par',
        who: 'Le nom affiché dans le chat.',
        character: 'Le nom du personnage tiré du modèle de jet, ou le nom affiché dans le chat.',
        characterid:
          'L’ID du personnage qui a lancé les dés, utile quand des personnages portent le même nom. Vide quand la fiche ne donne qu’un nom et que celui-ci peut désigner plusieurs personnages.',
        player: 'Le nom d’affichage du joueur.',
        playerid: 'L’ID du joueur qui a lancé les dés. Vide quand un autre mod a fait le jet.',
        rollid:
          'Un code nouveau à chaque déclenchement de l’écouteur, et identique dans toutes ses commandes. SmartAoE l’utilise pour n’accepter que le premier clic.',
        template: 'Le nom du modèle de jet.',
        total: 'Le total du jet correspondant (ou du premier jet).',
        natural: 'Le d20 naturel (ou premier dé) de ce jet.',
        result: 'crit, fumble, success ou fail, si l’un d’eux était demandé.',
        expression: 'L’expression du jet, comme 1d20+5.',
        table: 'Les résultats de table aléatoire de ce jet.',
        listener: 'Le nom de l’écouteur.',
        field:
          'Un champ du modèle de jet, comme ${field:rname} (les jets en ligne sont affichés par leur total).',
      },
      running: {
        heading: 'Exécution des commandes',
        points: [
          'Chaque ligne est envoyée comme un message de chat distinct, sauf qu’un bloc {{ … }} réparti sur plusieurs lignes (un modèle de jet ou un script ScriptCards) reste groupé.',
          'Les commandes sont envoyées au nom de CRL, ou du personnage qui a lancé, selon le réglage de l’écouteur ou des paramètres. Les autres mods voient les commandes envoyées par CRL comme provenant de l’API.',
          'Les commandes peuvent utiliser des jets en ligne, des modèles de jet, @{Character|attribute} et %{Character|ability}. Les références au jeton sélectionné (@{selected|…}) et les requêtes (?{…}) ne fonctionnent pas, car personne n’est là pour répondre.',
          'Les boutons s’écrivent [label](!command). Style des boutons les affiche dans le rose de Roll20 ou dans le style sombre de CRL.',
          'Masquer les commandes des boutons empêche les joueurs de lire ce que fait un bouton : le bouton ne contient qu’un code et CRL garde la commande. Le libellé reste visible, n’y mettez donc pas ${total} si le total doit rester secret. Le jet affiché par la fiche elle-même ne change pas. Les requêtes, @{selected|…} et @{target|…} fonctionnent toujours dans la commande si vous écrivez &#64; à la place de @ et &#63; à la place de ?.',
          'CRL envoie lui-même une commande masquée : les autres mods la voient donc comme venant de l’API et non du joueur. Pour SmartAoE, ajoutez --selectedID|${characterid} --playerID|${playerid}.',
          'Quand le joueur et le MJ reçoivent chacun un bouton, les deux fonctionnent. Pour SmartAoE 1.5.0 ou version ultérieure, ajoutez --once|${rollid} aux deux : le premier clic place l’effet, et toute personne qui clique ensuite est prévenue que le bouton n’est plus disponible.',
          'Quand le joueur qui a lancé les dés est un MJ, un message chuchoté à ce joueur est omis si un message chuchoté à gm dit la même chose ou contient les mêmes boutons.',
          'Les écouteurs sont vérifiés dans l’ordre. Un écouteur réglé sur S’arrêter après celui-ci empêche les écouteurs suivants de se déclencher sur le même message.',
          'Un délai de réactivation empêche un écouteur de se redéclencher pendant ce nombre de secondes.',
          'CRL ignore ses propres messages. Si un écouteur se déclenche malgré tout plus de 20 fois en 10 secondes, il est désactivé et le MJ est prévenu.',
        ],
      },
      inspector: {
        heading: 'L’inspecteur',
        points: [
          'Cliquez sur Inspecter le prochain message, puis faites le jet. CRL chuchote ce qu’il a vu : le type de message, l’auteur, le personnage, le modèle et ses champs, chaque jet avec ses dés, le texte examiné par les écouteurs, le contenu brut (le message tel que Roll20 l’a envoyé, avec les images intégrées raccourcies, que --text examine aussi), et pourquoi chaque écouteur s’est déclenché ou non.',
          'Utilisez-le pour trouver le nom de modèle d’une fiche, ou pour voir ce qu’envoie une fiche Beacon (comme D&D 2024).',
          'Les fiches Beacon publient des cartes de jet au lieu de modèles de jet. CRL les lit : le modèle est la première classe de la carte (dnd-2024 pour D&D 2024), le personnage, le titre (comme Test de Dextérité) et la sous-catégorie deviennent des champs, et chaque jet du détail est un jet ; les vérifications critique, échec critique, total et naturel fonctionnent donc.',
        ],
      },
      settings: {
        heading: 'Paramètres',
        intro:
          'Modifiez-les avec !crl config ou le bouton Paramètres. Certains peuvent aussi être réglés dans les options One-Click du mod.',
        colKey: 'Paramètre',
        colName: 'Nom',
        colDesc: 'Description',
      },
      storage: {
        heading: 'Où sont conservés les écouteurs',
        body: 'Chaque écouteur est une capacité du personnage archivé « {character} ». La capacité contient les commandes, que vous pouvez donc modifier dans le Journal avec l’éditeur de macros complet. Sa description contient les règles de l’écouteur, ce qui permet aussi aux écouteurs de survivre à la copie de la partie. Supprimer une capacité supprime son écouteur ; une capacité ajoutée à la main apparaît désactivée dans le menu.',
      },
      upgrading: {
        heading: 'Mise à niveau depuis la version 1',
        points: [
          'Les écouteurs de la version 1 sont convertis au premier démarrage et conservent leurs commandes.',
          'Un texte qui ne contient que des caractères simples devient du texte simple et ignore désormais les majuscules et minuscules. Un texte utilisant des symboles d’expression régulière reste une expression régulière.',
          'Les écouteurs avec un résultat de jet mais sans ## échouaient avec « not parseable » ; ils vérifient désormais tous les jets du message.',
          'Échec signifie désormais un jet à seuil sans aucune réussite ; un jet exactement égal au seuil est une réussite.',
          'La version 1 vérifiait chaque message, y compris les commandes API comme !splay fireballsound, donc les écouteurs convertis vérifient tous les types de message. Les écouteurs mis à niveau par les versions 2.0.0 à 2.1.0 ignorent les commandes API ; la première fois que l’un d’eux aurait correspondu à une commande API, CRL chuchote au MJ un bouton qui corrige cela.',
          'Pour corriger d’un coup tous les écouteurs mis à niveau, tapez !crl allowapi. La commande nomme les écouteurs qui ignorent les commandes API et demande avant de les modifier.',
          'Les commandes de la version 1 fonctionnent toujours :',
        ],
        colV1: 'Version 1',
        colV2: 'Version 2',
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'Rien ne se passe : vérifiez que l’écoute est activée et que l’écouteur est activé, puis utilisez l’inspecteur pour voir quel filtre échoue.',
          'Les jets d’une fiche ne sont pas reconnus : inspectez-en un ; le nom de modèle et les champs affichés sont ce sur quoi filtrer.',
          'Les fiches Beacon (comme D&D 2024) nécessitent le bac à sable Mod « Experimental » pour que les mods voient leurs jets.',
          'Les commandes utilisant @{…} ou %{…} les perdent quand elles sont tapées dans !crl ; modifiez plutôt la capacité dans le Journal.',
          'Dés de dégâts comptés comme critiques : réglez Dés vérifiés sur d20.',
          'Les erreurs sont écrites dans la console API avec le préfixe « Customizable Roll Listener ».',
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Choisissez une langue avec !crl config language ou l’option One-Click Language. Langues prises en charge :',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom natif',
        switch: 'Cliquez sur un code pour passer à cette langue.',
      },
      credits: {
        heading: 'Crédits',
        original: 'Mod original par',
        maintainer: 'Version 2 par',
        support: 'Signalez les problèmes sur les forums Roll20 ou sur le dépôt GitHub.',
        wiki: 'Page wiki de la version 1',
      },
    },
    welcome: {
      body: "**Customizable Roll Listener {version}** est installé. Il exécute des commandes de chat quand un jet ou un message correspondant apparaît dans le chat. Créez votre premier écouteur avec {button}, ou ouvrez le document d'aide.",
    },
    ready: {
      body: '**Customizable Roll Listener {version}** est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Paramètres.",
    },
  };

  const TRANSLATION$e = {
    titles: {
      settings: 'CRL-Einstellungen',
      languages: 'Sprache wählen',
      help: 'CRL-Befehle',
      confirm: 'Bitte bestätigen',
      inspect: 'CRL-Inspektor',
      listener: 'Listener: {name}',
      listenerCommands: 'Befehle: {name}',
    },
    menu: {
      listening: 'Überwachung',
      listeners: 'Listener (in dieser Reihenfolge geprüft)',
      noListeners: 'Noch keine Listener. Klicke auf „Neuer Listener“, um einen anzulegen.',
      noCommands: 'Noch keine Befehle.',
      commandsHint:
        'Trenne Zeilen mit \\\\, wenn du Befehle im Chat eingibst. Für @{...}- oder %{...}-Verweise bearbeite stattdessen die Fähigkeit im Journal, denn der Chat ersetzt sie, bevor CRL sie sieht.',
    },
    buttons: {
      back: 'Zurück',
      change: 'Ändern',
      confirmDelete: 'Ja, löschen',
      delete: 'Löschen',
      edit: 'Bearbeiten',
      help: 'Hilfe',
      inspect: 'Nächste Nachricht prüfen',
      inspectOff: 'Prüfen beenden',
      new: 'Neuer Listener',
      openJournal: 'Im Journal öffnen',
      rebuildJournal: 'Handouts neu erstellen',
      rename: 'Umbenennen',
      setCommands: 'Befehle festlegen',
      settings: 'Einstellungen',
      test: 'Testen',
      enable: 'Einschalten',
      disable: 'Ausschalten',
      menu: 'Listener',
      turnOn: 'Überwachung an',
      turnOff: 'Überwachung aus',
      hideReady: 'Beim Laden ausblenden',
      allowApi: 'API-Befehle prüfen',
      allowApiAll: 'Alle Listener reparieren',
      confirmAllowApi: 'Ja, ändern',
    },
    prompts: {
      newName: 'Name des neuen Listeners',
      name: 'Neuer Name',
      target: 'Name des Listeners',
      commands: 'Befehle – Zeilen mit zwei Backslashes trennen',
      templates:
        'Wurfvorlagen durch Leerzeichen getrennt – none für keine Vorlage – leer für jede – der Inspektor zeigt die Vorlage eines Wurfs',
      types: 'Nachrichtentypen durch Leerzeichen getrennt – leer für alle außer api',
      text: 'Gesuchter Text – siehe Hilfe-Handout – leer für jeden',
      exclude: 'Ausschlusstext (stoppt den Listener) – Teile mit && trennen – leer für keinen',
      regex: 'Wie der Text gelesen wird',
      who: 'Sprecher- oder Charakternamen durch Kommas getrennt – leer für alle',
      players: 'Spielernamen durch Kommas getrennt – leer für alle',
      fields: 'Vorlagenfelder wie subcategory=Attack && title~sword – leer für alle',
      results: 'Wurfergebnis',
      total: 'Wurfsumme wie 15 oder 19-20 – siehe Hilfe-Handout – leer für jede',
      natural: 'Natürliches Würfelergebnis wie 20 oder 1-2 – leer für jedes',
      dice: 'Welche Würfel geprüft werden',
      cooldown: 'Sekunden bis zum erneuten Auslösen – 0 für keine',
      speaker: 'Befehle senden als',
      buttons: 'Schaltflächenstil',
      hide: 'Schaltflächenbefehle vor Spielern verbergen',
    },
    choices: {
      critOrFumble: 'Kritisch oder Patzer',
    },
    values: {
      on: 'An',
      off: 'Aus',
      none: 'Keine',
      any: 'Beliebig',
      allButApi: 'Beliebig (keine API-Befehle)',
      plain: 'Normaler Text',
      regex: 'Regulärer Ausdruck',
      diceAuto: 'Auto (W20, falls gewürfelt)',
      diceAny: 'Jeder Würfel',
      seconds: '{seconds} s',
      speaker: {
        default: 'Standard',
        crl: 'CRL',
        roller: 'Der Würfelnde',
      },
      buttons: { roll20: 'Roll20 (rosa)', crl: 'CRL (dunkel)' },
    },
    results: {
      crit: 'Kritisch',
      fumble: 'Patzer',
      success: 'Erfolg',
      fail: 'Fehlschlag',
    },
    fields: {
      enabled: 'An',
      templates: 'Wurfvorlagen',
      types: 'Nachrichtentypen',
      text: 'Text',
      exclude: 'Ausgeschlossener Text',
      regex: 'Text ist',
      who: 'Sprecher / Charaktere',
      players: 'Spieler',
      fields: 'Vorlagenfelder',
      results: 'Wurfergebnis',
      total: 'Wurfsumme',
      natural: 'Natürlicher Wurf',
      dice: 'Geprüfte Würfel',
      cooldown: 'Abklingzeit',
      stop: 'Danach anhalten',
      speaker: 'Senden als',
      buttons: 'Schaltflächenstil',
      hide: 'Schaltflächenbefehle verbergen',
      commands: 'Befehle',
    },
    settings: {
      enabled: {
        label: 'Überwachung',
        desc: 'Schaltet alle Listener auf einmal ein oder aus.',
      },
      speaker: {
        label: 'Befehle senden als',
        desc: 'Als wer die Befehle der Listener gesendet werden, sofern ein Listener nichts anderes festlegt: CRL oder der Charakter (bzw. Spieler), dessen Nachricht ihn ausgelöst hat.',
      },
      buttonStyle: {
        label: 'Schaltflächenstil',
        desc: 'Wie [label](!command)-Schaltflächen in Listener-Befehlen aussehen, sofern ein Listener nichts anderes festlegt: im Rosa von Roll20 oder im dunklen Stil von CRL.',
      },
      hideButtonCommands: {
        label: 'Schaltflächenbefehle verbergen',
        desc: 'Hält den Befehl einer Schaltfläche und eine darin enthaltene Schadenssumme vor den Spielern verborgen. Geflüsterte Nachrichten an die SL bleiben unverändert.',
      },
      listenToMods: {
        label: 'Auf andere Mods hören',
        desc: 'Ob Chatnachrichten anderer Mods Listener auslösen können. CRL reagiert nie auf seine eigenen Nachrichten.',
      },
      language: {
        label: 'Sprache',
        desc: 'Sprache für Menüs, Meldungen und Handouts.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
    },
    inspect: {
      type: 'Typ',
      who: 'Sprecher',
      character: 'Charakter',
      player: 'Spieler',
      template: 'Wurfvorlage',
      keys: 'Nachrichteneigenschaften',
      extras: 'Zusätzliche Nachrichtendaten',
      fields: 'Vorlagenfelder',
      rolls: 'Würfe',
      dice: 'Würfel',
      table: 'Tabelle',
      target: 'hat einen Zielwert',
      notKept: 'vom Bogen nicht behalten, daher nicht geprüft',
      crit: 'Krit',
      fumble: 'Patzer',
      text: 'Text (wie Listener ihn lesen)',
      raw: 'Rohinhalt',
      listeners: 'Listener',
      matched: 'würde auslösen {result}',
      reasons: {
        disabled: 'ausgeschaltet',
        type: 'Nachrichtentyp passt nicht',
        template: 'Wurfvorlage passt nicht',
        who: 'Sprecher oder Charakter passt nicht',
        player: 'Spieler passt nicht',
        field: 'Vorlagenfeld passt nicht',
        text: 'Text nicht gefunden',
        exclude: 'ausgeschlossener Text gefunden',
        roll: 'kein Wurf erfüllt die Wurfbedingungen',
      },
    },
    messages: {
      upgraded:
        'Von Version 1 aktualisiert. {count} Listener wurden umgewandelt, ihre Befehle bleiben erhalten.',
      restored: '{count} Listener aus dem Speicher-Charakter wiederhergestellt.',
      adopted:
        '{count} Fähigkeit(en) ohne Listener-Regeln auf dem Speicher-Charakter gefunden. Sie wurden ausgeschaltet hinzugefügt; richte sie über das Menü ein.',
      removed: '{count} Listener entfernt, deren Fähigkeit gelöscht wurde.',
      listeningOff: 'Die Überwachung ist ausgeschaltet. Gib !crl on ein, um sie einzuschalten.',
      readyHint: '{count} Listener. Gib !crl für das Menü oder !crl help für alle Befehle ein.',
      apiSkipped:
        'Der Listener „{name}“ würde zu diesem API-Befehl passen, überspringt aber API-Befehle. Listener aus Version 1 haben sie geprüft; Upgrades vor 2.2.0 haben das entfernt.',
      confirmAllowApi:
        '{count} Listener überspringen API-Befehle: {names}. Sollen alle API-Befehle prüfen, wie es Listener in Version 1 taten? In Version 2 erstellte Listener überspringen API-Befehle ebenfalls; fahre also nur fort, wenn jeder davon auf Befehle wie !splay reagieren soll.',
      allowApiDone: '{count} Listener prüfen jetzt API-Befehle.',
      allowApiNone: 'Alle Listener prüfen bereits API-Befehle.',
      loopStopped:
        'Der Listener „{name}“ hat in kurzer Zeit zu oft ausgelöst, vermutlich weil seine Befehle ihn erneut auslösen, und wurde daher ausgeschaltet.',
      noCommands: 'Der Listener „{name}“ hat keine Befehle zum Ausführen.',
      tested: 'Befehle von „{name}“ ausgeführt ({count} Nachricht(en)).',
      confirmDelete:
        'Den Listener „{name}“ und seine Befehle löschen? Dies kann nicht rückgängig gemacht werden.',
      deleted: 'Listener „{name}“ gelöscht.',
      inspectOn: 'Die nächste Chatnachricht wird geprüft und das Ergebnis dir zugeflüstert.',
      inspectOff: 'Der Inspektor wurde ausgeschaltet.',
      journalRebuilt: 'Die Handouts „{help}“ und „{deck}“ wurden neu erstellt.',
    },
    errors: {
      gmOnly: 'Nur die SL kann Befehle von Customizable Roll Listener verwenden.',
      unexpected: 'Etwas ist schiefgelaufen: {message}',
      unknownCommand: 'Unbekannter Befehl „{command}“.',
      badOption: 'Unbekannte Option --{option}.',
      notFound: 'Es gibt keinen Listener namens „{name}“.',
      nameRequired: 'Bitte gib einen Listener-Namen an.',
      nameInvalid: 'Der Name „{name}“ kann nicht verwendet werden.',
      nameTaken: 'Es gibt bereits einen Listener namens „{name}“.',
      badOnOff: 'Der Wert „{value}“ ist für --{option} nicht gültig.',
      badType: 'Unbekannte(r) Nachrichtentyp(en): {value}.',
      badRegex: 'Der reguläre Ausdruck „{term}“ ist nicht gültig: {error}',
      tooManyTerms: 'Ein Listener kann nach höchstens {max} Textteilen suchen.',
      badField: 'Die Vorlagenfeld-Bedingung „{term}“ kann nicht gelesen werden.',
      tooManyFields: 'Ein Listener kann höchstens {max} Vorlagenfelder prüfen.',
      badResult: 'Unbekannte(s) Wurfergebnis(se): {value}.',
      badComparison: 'Der Wert „{value}“ ist für --{option} nicht gültig.',
      badDice: 'Der Wert „{value}“ ist für --dice nicht gültig.',
      badCooldown: 'Der Wert „{value}“ ist für --cooldown nicht gültig.',
      badSpeaker: 'Der Wert „{value}“ ist für --speaker nicht gültig.',
      badButtons: 'Der Wert „{value}“ ist für --buttons nicht gültig.',
      badHide: 'Der Wert „{value}“ ist für --hide nicht gültig.',
      buttonGone: 'Diese Schaltfläche ist zu alt und kann nicht mehr verwendet werden.',
      noStore: 'Der Speicher-Charakter konnte nicht erstellt werden.',
      badSetting: 'Unbekannte Einstellung „{key}“.',
      badSettingValue: 'Der Wert „{value}“ ist für {key} nicht gültig.',
    },
    hints: {
      gmOnly: 'Bitte deine SL, Listener für dich einzurichten.',
      unknownCommand: 'Gib !crl help ein, um alle Befehle zu sehen.',
      badOption:
        'Optionen sind --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name und --commands.',
      notFound: 'Gib !crl ein, um die Liste der Listener zu sehen.',
      nameInvalid:
        'Verwende bis zu {max} Zeichen, ohne diese: | { } [ ] \\ @ % # ? ~ oder „--“, und beginne nicht mit „-“.',
      badOnOff: 'Verwende on oder off.',
      badField:
        'Verwende einen Feldnamen, dann = (ist), != (ist nicht), ~ (enthält) oder !~ (enthält nicht), dann den Wert, etwa subcategory=Attack. Der Inspektor zeigt die Felder eines Wurfs.',
      badType: 'Nachrichtentypen sind: {types}.',
      badResult: 'Verwende crit, fumble, success oder fail.',
      badComparison:
        'Verwende eine Zahl, einen Vergleich wie >=15 oder <3 oder einen Bereich wie 19-20.',
      badDice: 'Verwende auto, any oder eine Würfelgröße wie 20 oder d20.',
      badCooldown: 'Verwende eine ganze Zahl an Sekunden von 0 bis 3600.',
      badSpeaker: 'Verwende default, crl oder roller.',
      badButtons: 'Verwende default, roll20 oder crl.',
      badHide: 'Verwende default, on oder off.',
      buttonGone:
        'CRL speichert die letzten {count} verborgenen Schaltflächen. Würfle noch einmal, um eine neue zu erhalten.',
      badSetting: 'Einstellungen sind: {keys}.',
      noStore: 'Prüfe die API-Konsole auf Fehler und starte dann die Sandbox neu.',
    },
    help: {
      menu: 'Zeigt die Liste der Listener.',
      new: 'Erstellt einen Listener. Optionen können direkt angegeben werden.',
      show: 'Zeigt einen Listener und seine Einstellungen mit Schaltflächen zum Ändern.',
      edit: 'Ändert einen Listener. Lass einen Filter leer (oder nutze -), um ihn zu löschen.',
      commands:
        'Ersetzt die Befehle eines Listeners. Alles nach --commands wird verwendet, also setze es ans Ende.',
      enable: 'Schaltet einen Listener ein oder aus.',
      move: 'Verschiebt einen Listener in der Prüfreihenfolge nach vorne oder hinten.',
      test: 'Führt die Befehle eines Listeners jetzt aus, als wäre eine natürliche 20 gewürfelt worden.',
      delete: 'Löscht einen Listener und seine Befehle (mit Rückfrage).',
      allowApi:
        'Lässt jeden Listener, der API-Befehle überspringt, sie prüfen, wie es Listener in Version 1 taten (mit Rückfrage).',
      inspect:
        'Flüstert eine Aufschlüsselung der nächsten Chatnachricht und welche Listener sie auslösen würde.',
      inspectOff: 'Wartet nicht mehr auf eine zu prüfende Nachricht.',
      onOff: 'Schaltet die gesamte Überwachung ein oder aus.',
      config: 'Zeigt oder ändert die globalen Einstellungen.',
      journal: 'Erstellt die Handouts Hilfe und Command Deck neu.',
      help: 'Zeigt diese Liste.',
      optionsTitle: 'Optionen',
      options:
        'Optionen: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name und --commands. Statt IDs können Namen verwendet werden.',
      placeholders:
        'Befehle können ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} und ${field:name} verwenden.',
      handouts: 'Das Handout „{help}“ erklärt alles; das Handout „{deck}“ enthält Schaltflächen.',
    },
    store: {
      bio: 'Dieser Charakter gehört zum Mod Customizable Roll Listener. Jede Fähigkeit ist ein Listener: Die Fähigkeit enthält die auszuführenden Befehle, ihre Beschreibung die Regeln des Listeners.',
      bioHelp:
        'Hier kannst du die Befehle bearbeiten. Ändere die Regeln mit !crl oder im Handout „Command Deck“. Wird eine Fähigkeit gelöscht, wird auch ihr Listener gelöscht.',
    },
    deck: {
      subtitle: 'Command Deck',
      listeners: 'Listener',
      listenersDesc: 'Listener ansehen, erstellen, ändern und testen.',
      listening: 'Überwachung',
      listeningDesc: 'Alle Listener auf einmal ein- oder ausschalten.',
      tools: 'Werkzeuge',
      toolsDesc:
        'Eine Chatnachricht prüfen, Einstellungen ändern, die Handouts neu erstellen oder die Hilfe lesen.',
      footer: 'Alle Befehle sind nur für die SL. Details im Handout „{help}“.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hör die Würfel, hör die Action',
      footer: 'Schaltflächen für alle Befehle findest du im Handout „{deck}“.',
      overview: {
        heading: 'Überblick',
        body: 'Customizable Roll Listener (CRL) beobachtet den Chat und führt Befehle deiner Wahl aus, wenn eine Nachricht zu einem Listener passt. Ein Listener kann die Wurfvorlage, den Text, den Absender der Nachricht und die enthaltenen Würfe prüfen: kritische Treffer, Patzer, Erfolge, Fehlschläge, Summen und natürliche Würfelergebnisse. Befehle können alles sein, was du in den Chat tippen könntest, auch Befehle anderer Mods – so kann CRL Sounds abspielen, auf Tabellen würfeln, Emotes posten, Statusmarker setzen und mehr.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Gib !crl im Chat ein (oder klicke im Handout „Command Deck“ auf Listener).',
          'Klicke auf Neuer Listener und gib ihm einen Namen, etwa Krit-Sound.',
          'Klicke neben Wurfergebnis auf Ändern und wähle Kritisch.',
          'Klicke auf Befehle festlegen und gib ein, was ausgeführt werden soll, zum Beispiel !roll20AM --audio,play|Crit.',
          'Klicke auf Testen, um die Befehle zu prüfen, und würfle dann einen Angriff. Nutze Nächste Nachricht prüfen, falls er nicht auslöst.',
        ],
      },
      examples: {
        heading: 'Beispiele',
        points: [
          'Sound bei jedem kritischen Treffer, von jedem Bogen: --results crit',
          'Patzertabelle bei einer natürlichen 1 in der Angriffsvorlage von D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Auf ein Ergebnis einer Würfeltabelle reagieren: --text Combat',
          'Nur für einen Charakter: --who Alice',
          'Eine Summe von 20 oder mehr im ersten Inline-Wurf eines „Strength“-Wurfs: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Krit-Sound --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Patzer --natural 1 --dice 20 --commands /em patzt! \\\\ /roll 1t[Fumbles]',
          '!crl new Erzähler --results crit fumble --speaker crl --commands /desc ${who} würfelt: ${result}!',
        ],
      },
      matching: {
        heading: 'Was ein Listener prüft',
        points: [
          'Ein Listener löst aus, wenn alle seine Filter passen. Leere Filter passen auf alles.',
          'Wurfvorlagen: der Vorlagenname, etwa atkdmg oder simple. „none“ passt auf Nachrichten ohne Vorlage. Mehrere Namen bedeuten: einer davon.',
          'Nachrichtentypen: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-Bögen) und api. Wenn leer, wird jeder Typ außer api-Befehlen geprüft.',
          'Text: ein oder mehrere Textteile, getrennt durch &&, die alle vorkommen müssen. Groß- und Kleinschreibung wird ignoriert. Text wird auch in Wurfsummen und Ergebnissen von Würfeltabellen gefunden, sowie im Rohinhalt der Nachricht, den der Inspektor unter Rohinhalt zeigt: Bei einer Beacon-Karte ist das ihr HTML.',
          '## im Text steht für einen Inline-Wurf; die Wurfprüfungen betrachten dann nur die dort gefundenen Würfe. Ohne ## wird jeder Wurf der Nachricht geprüft.',
          'Text kann statt normalem Text ein regulärer Ausdruck sein (--regex on).',
          'Ausgeschlossener Text: Textteile, getrennt durch &&, die den Listener stoppen, sobald eines davon vorkommt, etwa --text sword --exclude dagger. Sie werden wie der Text gesucht und mit --regex on als reguläre Ausdrücke gelesen.',
          'Sprecher / Charaktere: der im Chat angezeigte Name oder der Charaktername in der Wurfvorlage. Spieler: der Anzeigename des Spielers.',
          'Vorlagenfelder: Bedingungen für die Felder, die der Inspektor auflistet, etwa subcategory=Attack oder title~sword, getrennt durch &&. = und != vergleichen den ganzen Wert, ~ und !~ suchen Text darin, Groß- und Kleinschreibung wird ignoriert. Ein fehlendes Feld gilt als leer. Verwende es statt --text, wenn du ein bestimmtes Feld meinst, denn --text durchsucht auch das versteckte HTML einer Beacon-Karte.',
        ],
      },
      templates: {
        heading: 'Namen von Wurfvorlagen',
        points: [
          'Eine Wurfvorlage ist das Layout, das ein Bogen für seine Wurfkarten nutzt. Ihr Name ist der Teil nach template: in einem Makro, also ist &{template:atkdmg} die Vorlage atkdmg. Jeder Bogen hat eigene Namen.',
          'Am schnellsten findest du einen Namen so: Klicke auf Nächste Nachricht prüfen, würfle über den Bogen und lies die Zeile Wurfvorlage, die CRL dir zurückflüstert.',
          'Du kannst den Namen auch im Makro einer Bogenschaltfläche lesen oder im Quellcode des Bogens auf GitHub, wo jede Vorlage ein <rolltemplate class="sheet-rolltemplate-NAME"> ist.',
          'Vorlagen gängiger Bögen:',
        ],
        colSheet: 'Bogen',
        colNames: 'Vorlagennamen',
        anyGame: 'Jedes Spiel (eingebaut)',
        links: 'Mehr über Wurfvorlagen:',
        builtIn: 'Roll20: eingebaute Wurfvorlagen',
        dnd5e2014: 'Roll20: Wurfvorlagen für D&D 5e (2014)',
        sheets: 'Roll20: Quellcode der Charakterbögen',
      },
      rolls: {
        heading: 'Wurfprüfungen',
        points: [
          'Wurfergebnis: kritisch (die höchste Seite des Würfels oder der cs-Bereich), Patzer (eine 1 oder der cf-Bereich), Erfolg (mindestens ein Würfel erreicht den im Wurf angegebenen Zielwert, etwa 1d20>15 oder der Würfelpool 5d6>4), Fehlschlag (ein Wurf mit Zielwert ohne Erfolge). Mehrere Ergebnisse bedeuten: eines davon.',
          'Erfolg und Fehlschlag funktionieren nur bei Würfen, die ihren eigenen Zielwert mitbringen. Angriffe, Rettungswürfe und Proben von D&D-Charakterbögen sind einfache Würfe wie 1d20+5, weil der Bogen die RK oder den SG nicht kennt; sie sind also nie ein Erfolg oder Fehlschlag. Um darauf zu reagieren, dass eine RK oder ein SG erreicht wird, verwende Wurfsumme, etwa >=15.',
          'Wurfsumme: eine Zahl, ein Vergleich wie >=15 oder ein Bereich wie 19-20.',
          'Natürlicher Wurf: die Seite, auf der ein Würfel landete, etwa 20 oder <=2.',
          'Geprüfte Würfel: auto betrachtet nur W20, wenn einer gewürfelt wurde, damit Schadenswürfel mit ihrer höchsten Seite nicht als Krit zählen. Wähle Jeder Würfel oder eine Größe wie d100, um das zu ändern.',
          'Verworfene Würfel (Vorteil und Nachteil) und neu gewürfelte Würfel werden ignoriert.',
          'Der Bogen D&D 5E by Roll20 (2014) würfelt immer zwei W20 (r1 und r2). CRL prüft den, den der Bogen behält: r1 bei einem normalen Wurf, den höheren bei Vorteil und den niedrigeren bei Nachteil. Ist der Bogen so eingestellt, dass er immer mit Vorteil würfelt, zeigt er beide und der Spieler wählt, also prüft CRL beide. Ein Listener mit r2=## im Text prüft weiterhin r2.',
          'Ein Listener löst aus, wenn mindestens ein Wurf alle Wurfprüfungen erfüllt.',
        ],
      },
      commands: {
        heading: 'Chatbefehle',
        intro:
          'Alle Befehle sind nur für die SL. Ein Listener kann über seinen Namen oder seine ID angegeben werden.',
        mods: 'Andere Mods, wie zum Beispiel ScriptCards, können diese Befehle ebenfalls senden. Ihre Antworten werden der SL zugeflüstert.',
        colCommand: 'Befehl',
        colDesc: 'Funktion',
      },
      options: {
        heading: 'Listener-Optionen',
        intro:
          'Hänge diese an !crl new oder !crl edit an. Lass einen Filter leer oder nutze -, um ihn zu löschen. --commands muss am Ende stehen.',
        colOption: 'Option',
        colDesc: 'Bedeutung',
        templates:
          'Namen von Wurfvorlagen, durch Leerzeichen getrennt. none = keine Vorlage. Siehe Namen von Wurfvorlagen oben.',
        types: 'Nachrichtentypen, durch Leerzeichen getrennt: {types}.',
        text: 'Gesuchter Text. Teile mit && trennen. ## markiert einen Inline-Wurf.',
        exclude:
          'Text, der den Listener stoppt: Kommt einer der Teile vor, löst er nicht aus. Teile mit && trennen. Wird wie --text gesucht.',
        regex: 'on, um den Text als reguläre Ausdrücke zu lesen, off für normalen Text.',
        who: 'Sprecher- oder Charakternamen, durch Kommas getrennt.',
        players: 'Anzeigenamen der Spieler, durch Kommas getrennt.',
        fields:
          'Bedingungen für Vorlagenfelder, getrennt durch &&: name=value (ist), name!=value (ist nicht), name~text (enthält), name!~text (enthält nicht). Mit --regex on liest ~ einen regulären Ausdruck.',
        results:
          'crit, fumble, success und/oder fail. success und fail brauchen einen Zielwert im Wurf, etwa 1d20>15.',
        total: 'Wurfsumme: 15, >=15, <5 oder 19-20.',
        natural: 'Natürliche Würfelseite: 20, <=2 oder 19-20.',
        dice: 'auto, any oder eine Würfelgröße wie 20.',
        cooldown: 'Sekunden, bevor der Listener erneut auslösen kann.',
        stop: 'on, um spätere Listener nicht mehr zu prüfen, sobald dieser auslöst.',
        speaker: 'default, crl oder roller.',
        buttons:
          'Wie [label](!command)-Schaltflächen aussehen: default, roll20 (rosa) oder crl (dunkel).',
        hide: 'on, um die Befehle hinter Schaltflächen vor Spielern zu verbergen, off, um sie unverändert zu lassen, oder default.',
        enabled: 'on oder off.',
        name: 'Benennt den Listener um.',
        commands: 'Die auszuführenden Befehle. Zeilen mit \\\\ trennen.',
      },
      placeholders: {
        heading: 'Platzhalter',
        intro: 'Diese werden in den Befehlen eines Listeners ersetzt, wenn er auslöst.',
        colName: 'Platzhalter',
        colDesc: 'Ersetzt durch',
        who: 'Der im Chat angezeigte Name.',
        character: 'Der Charaktername aus der Wurfvorlage oder der im Chat angezeigte Name.',
        characterid:
          'Die ID des Charakters, der gewürfelt hat, falls mehrere Charaktere denselben Namen haben. Leer, wenn der Bogen nur einen Namen angibt und dieser mehr als einen Charakter meinen könnte.',
        player: 'Der Anzeigename des Spielers.',
        playerid:
          'Die ID des Spielers, der gewürfelt hat. Leer, wenn der Wurf von einem anderen Mod stammt.',
        rollid:
          'Ein Code, der bei jedem Auslösen des Listeners neu und in allen seinen Befehlen gleich ist. SmartAoE nutzt ihn, um nur den ersten Klick anzunehmen.',
        template: 'Der Name der Wurfvorlage.',
        total: 'Die Summe des passenden Wurfs (oder des ersten Wurfs).',
        natural: 'Der natürliche W20 (oder erste Würfel) dieses Wurfs.',
        result: 'crit, fumble, success oder fail, wenn danach gefragt wurde.',
        expression: 'Der Wurfausdruck, etwa 1d20+5.',
        table: 'Ergebnisse von Würfeltabellen in diesem Wurf.',
        listener: 'Der Name des Listeners.',
        field:
          'Ein Feld der Wurfvorlage, etwa ${field:rname} (Inline-Würfe werden als ihre Summe angezeigt).',
      },
      running: {
        heading: 'Wie Befehle ausgeführt werden',
        points: [
          'Jede Zeile wird als eigene Chatnachricht gesendet; nur ein {{ … }}-Block über mehrere Zeilen (eine Wurfvorlage oder ein ScriptCards-Skript) bleibt zusammen.',
          'Befehle werden als CRL oder als der würfelnde Charakter gesendet, je nach Listener oder Einstellungen. Andere Mods sehen von CRL gesendete Befehle als von der API kommend.',
          'Befehle können Inline-Würfe, Wurfvorlagen, @{Character|attribute} und %{Character|ability} verwenden. Verweise auf ausgewählte Token (@{selected|…}) und Abfragen (?{…}) funktionieren nicht, da niemand gefragt werden kann.',
          'Schaltflächen schreibst du als [label](!command). Schaltflächenstil zeichnet sie im Rosa von Roll20 oder im dunklen Stil von CRL.',
          'Schaltflächenbefehle verbergen verhindert, dass Spieler lesen, was eine Schaltfläche tut: Die Schaltfläche enthält nur einen Code und CRL behält den Befehl. Die Beschriftung bleibt sichtbar, also lass ${total} dort weg, um die Summe geheim zu halten. Der Wurf des Bogens selbst bleibt unverändert. Abfragen, @{selected|…} und @{target|…} im Befehl funktionieren weiterhin, wenn du sie mit &#64; statt @ und &#63; statt ? schreibst.',
          'CRL sendet einen verborgenen Befehl selbst, daher sehen andere Mods ihn als von der API und nicht vom Spieler kommend. Füge für SmartAoE --selectedID|${characterid} --playerID|${playerid} hinzu.',
          'Wenn der Spieler und die SL je eine Schaltfläche erhalten, funktionieren beide. Füge für SmartAoE 1.5.0 oder neuer bei beiden --once|${rollid} hinzu: Der erste Klick platziert den Effekt, und wer später klickt, erfährt, dass die Schaltfläche nicht mehr verfügbar ist.',
          'Ist der würfelnde Spieler eine SL, entfällt eine geflüsterte Nachricht an ihn, wenn eine geflüsterte Nachricht an gm dasselbe sagt oder dieselben Schaltflächen hat.',
          'Listener werden der Reihe nach geprüft. Ein Listener mit Danach anhalten verhindert, dass spätere Listener bei derselben Nachricht auslösen.',
          'Eine Abklingzeit verhindert, dass ein Listener für so viele Sekunden erneut auslöst.',
          'CRL ignoriert seine eigenen Nachrichten. Löst ein Listener trotzdem mehr als 20-mal in 10 Sekunden aus, wird er ausgeschaltet und die SL informiert.',
        ],
      },
      inspector: {
        heading: 'Der Inspektor',
        points: [
          'Klicke auf Nächste Nachricht prüfen und würfle dann. CRL flüstert, was es gesehen hat: Nachrichtentyp, Sprecher, Charakter, Vorlage und ihre Felder, jeden Wurf mit seinen Würfeln, den Text, den Listener durchsuchen, den Rohinhalt (die Nachricht, wie Roll20 sie gesendet hat, mit gekürzten eingebetteten Bildern, die auch --text durchsucht), und warum jeder Listener ausgelöst hat oder nicht.',
          'Nutze ihn, um den Vorlagennamen eines Bogens zu finden oder um zu sehen, was ein Beacon-Bogen (etwa D&D 2024) sendet.',
          'Beacon-Bögen posten Wurfkarten statt Wurfvorlagen. CRL liest sie: Die Vorlage ist die erste Klasse der Karte (dnd-2024 für D&D 2024), Charakter, Titel (etwa Geschicklichkeitswurf) und Unterkategorie werden zu Feldern, und jeder Wurf in der Aufschlüsselung ist ein Wurf, sodass Krit-, Patzer-, Summen- und Natürlich-Prüfungen funktionieren.',
        ],
      },
      settings: {
        heading: 'Einstellungen',
        intro:
          'Ändere sie mit !crl config oder der Schaltfläche Einstellungen. Einige lassen sich auch in den One-Click-Optionen des Mods festlegen.',
        colKey: 'Einstellung',
        colName: 'Name',
        colDesc: 'Beschreibung',
      },
      storage: {
        heading: 'Wo Listener gespeichert werden',
        body: 'Jeder Listener ist eine Fähigkeit des archivierten Charakters „{character}“. Die Fähigkeit enthält die Befehle, sodass du sie im Journal mit dem vollen Makro-Editor bearbeiten kannst. Ihre Beschreibung enthält die Regeln des Listeners, wodurch Listener auch das Kopieren des Spiels überstehen. Wird eine Fähigkeit gelöscht, wird ihr Listener gelöscht; eine von Hand hinzugefügte Fähigkeit erscheint ausgeschaltet im Menü.',
      },
      upgrading: {
        heading: 'Upgrade von Version 1',
        points: [
          'Listener aus Version 1 werden beim ersten Start umgewandelt und behalten ihre Befehle.',
          'Text, der nur einfache Zeichen enthält, wird zu normalem Text und ignoriert nun Groß- und Kleinschreibung. Text mit Symbolen regulärer Ausdrücke bleibt ein regulärer Ausdruck.',
          'Listener mit Wurfergebnis, aber ohne ## schlugen früher mit „not parseable“ fehl; jetzt prüfen sie jeden Wurf der Nachricht.',
          'Fehlschlag bedeutet nun ein Zielwurf ohne Erfolge; ein Wurf genau auf dem Zielwert ist ein Erfolg.',
          'Version 1 prüfte jede Nachricht, auch API-Befehle wie !splay fireballsound, daher prüfen umgewandelte Listener jeden Nachrichtentyp. Listener, die von den Versionen 2.0.0 bis 2.1.0 umgewandelt wurden, überspringen API-Befehle; wenn einer zum ersten Mal zu einem API-Befehl gepasst hätte, flüstert CRL der SL eine Schaltfläche, die das behebt.',
          'Um alle aktualisierten Listener auf einmal zu reparieren, gib !crl allowapi ein. Es nennt die Listener, die API-Befehle überspringen, und fragt vor der Änderung nach.',
          'Die Befehle aus Version 1 funktionieren weiterhin:',
        ],
        colV1: 'Version 1',
        colV2: 'Version 2',
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Nichts passiert: Prüfe, ob die Überwachung und der Listener eingeschaltet sind, und finde dann mit dem Inspektor heraus, welcher Filter scheitert.',
          'Die Würfe eines Bogens werden nicht erkannt: Prüfe einen; der angezeigte Vorlagenname und die Felder sind das, wonach du filtern solltest.',
          'Beacon-Bögen (etwa D&D 2024) brauchen die Experimental-Mod-Sandbox, damit Mods ihre Würfe sehen.',
          'Befehle mit @{…} oder %{…} verlieren diese, wenn sie in !crl getippt werden; bearbeite stattdessen die Fähigkeit im Journal.',
          'Schadenswürfel zählen als Krit: Setze Geprüfte Würfel auf d20.',
          'Fehler werden mit dem Präfix „Customizable Roll Listener“ in die API-Konsole geschrieben.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle eine Sprache mit !crl config language oder der One-Click-Option Language. Unterstützte Sprachen:',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenname',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Ursprünglicher Mod von',
        maintainer: 'Version 2 von',
        support: 'Melde Probleme in den Roll20-Foren oder im GitHub-Repository.',
        wiki: 'Wiki-Seite zu Version 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** ist installiert. Er führt Chatbefehle aus, wenn ein passender Wurf oder eine passende Nachricht im Chat erscheint. Lege deinen ersten Listener mit „{button}“ an oder öffne das Hilfe-Handout.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
  };

  const TRANSLATION$d = {
    titles: {
      settings: 'Ρυθμίσεις CRL',
      languages: 'Επιλογή γλώσσας',
      help: 'Εντολές CRL',
      confirm: 'Επιβεβαίωση',
      inspect: 'Επιθεωρητής CRL',
      listener: 'Ακροατής: {name}',
      listenerCommands: 'Εντολές: {name}',
    },
    menu: {
      listening: 'Ακρόαση',
      listeners: 'Ακροατές (ελέγχονται με αυτή τη σειρά)',
      noListeners: 'Δεν υπάρχουν ακροατές ακόμα. Πατήστε «Νέος ακροατής» για να φτιάξετε έναν.',
      noCommands: 'Δεν υπάρχουν εντολές ακόμα.',
      commandsHint:
        'Χωρίστε τις γραμμές με \\\\ όταν πληκτρολογείτε εντολές στη συνομιλία. Για αναφορές @{...} ή %{...}, επεξεργαστείτε την ικανότητα στο Journal, γιατί η συνομιλία τις αντικαθιστά πριν τις δει το CRL.',
    },
    buttons: {
      back: 'Πίσω',
      change: 'Αλλαγή',
      confirmDelete: 'Ναι, διαγραφή',
      delete: 'Διαγραφή',
      edit: 'Επεξεργασία',
      help: 'Βοήθεια',
      inspect: 'Επιθεώρηση επόμενου μηνύματος',
      inspectOff: 'Τέλος επιθεώρησης',
      new: 'Νέος ακροατής',
      openJournal: 'Άνοιγμα στο Journal',
      rebuildJournal: 'Αναδημιουργία φυλλαδίων',
      rename: 'Μετονομασία',
      setCommands: 'Ορισμός εντολών',
      settings: 'Ρυθμίσεις',
      test: 'Δοκιμή',
      enable: 'Ενεργοποίηση',
      disable: 'Απενεργοποίηση',
      menu: 'Ακροατές',
      turnOn: 'Ακρόαση ανοιχτή',
      turnOff: 'Ακρόαση κλειστή',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      allowApi: 'Έλεγχος εντολών API',
      allowApiAll: 'Διόρθωση όλων των ακροατών',
      confirmAllowApi: 'Ναι, αλλαγή',
    },
    prompts: {
      newName: 'Όνομα του νέου ακροατή',
      name: 'Νέο όνομα',
      target: 'Όνομα ακροατή',
      commands: 'Εντολές - χωρίστε τις γραμμές με δύο ανάποδες καθέτους',
      templates:
        'Πρότυπα ζαριάς χωρισμένα με κενά - none για κανένα πρότυπο - κενό για οποιοδήποτε - η Επιθεώρηση δείχνει το πρότυπο μιας ζαριάς',
      types: 'Τύποι μηνυμάτων χωρισμένοι με κενά - κενό για όλους εκτός από api',
      text: 'Κείμενο προς αναζήτηση - δείτε το φυλλάδιο Βοήθειας - κενό για οποιοδήποτε',
      exclude: 'Κείμενο που σταματά τον ακροατή - χωρίστε τα τμήματα με && - κενό για κανένα',
      regex: 'Πώς διαβάζεται το κείμενο',
      who: 'Ονόματα ομιλητών ή χαρακτήρων χωρισμένα με κόμματα - κενό για όλους',
      players: 'Ονόματα παικτών χωρισμένα με κόμματα - κενό για όλους',
      fields: 'Πεδία προτύπου όπως subcategory=Attack && title~sword - κενό για οποιοδήποτε',
      results: 'Αποτέλεσμα ζαριάς',
      total: 'Σύνολο ζαριάς όπως 15 ή 19-20 - δείτε το φυλλάδιο Βοήθειας - κενό για οποιοδήποτε',
      natural: 'Φυσικό αποτέλεσμα ζαριού όπως 20 ή 1-2 - κενό για οποιοδήποτε',
      dice: 'Ποια ζάρια εξετάζουν οι έλεγχοι',
      cooldown: 'Δευτερόλεπτα αναμονής πριν από νέα ενεργοποίηση - 0 για καθόλου',
      speaker: 'Αποστολή εντολών ως',
      buttons: 'Στυλ κουμπιών',
      hide: 'Απόκρυψη εντολών κουμπιών από τους παίκτες',
    },
    choices: {
      critOrFumble: 'Κρίσιμη επιτυχία ή κρίσιμη αποτυχία',
    },
    values: {
      on: 'Ανοιχτό',
      off: 'Κλειστό',
      none: 'Κανένα',
      any: 'Οποιοδήποτε',
      allButApi: 'Οποιοδήποτε (όχι εντολές API)',
      plain: 'Απλό κείμενο',
      regex: 'Κανονική έκφραση',
      diceAuto: 'Αυτόματο (d20 αν ρίχτηκαν)',
      diceAny: 'Οποιοδήποτε ζάρι',
      seconds: '{seconds} δευτ.',
      speaker: {
        default: 'Προεπιλεγμένη ρύθμιση',
        crl: 'CRL',
        roller: 'Αυτός που έριξε',
      },
      buttons: {
        roll20: 'Roll20 (ροζ)',
        crl: 'CRL (σκούρο)',
      },
    },
    results: {
      crit: 'Κρίσιμη επιτυχία',
      fumble: 'Κρίσιμη αποτυχία',
      success: 'Επιτυχία',
      fail: 'Αποτυχία',
    },
    fields: {
      enabled: 'Ενεργός',
      templates: 'Πρότυπα ζαριάς',
      types: 'Τύποι μηνυμάτων',
      text: 'Κείμενο',
      exclude: 'Εξαιρούμενο κείμενο',
      regex: 'Το κείμενο είναι',
      who: 'Ομιλητές / χαρακτήρες',
      players: 'Παίκτες',
      fields: 'Πεδία προτύπου',
      results: 'Αποτέλεσμα ζαριάς',
      total: 'Σύνολο ζαριάς',
      natural: 'Φυσικό ζάρι',
      dice: 'Ελεγχόμενα ζάρια',
      cooldown: 'Χρόνος αναμονής',
      stop: 'Διακοπή μετά από αυτόν',
      speaker: 'Αποστολή ως',
      buttons: 'Στυλ κουμπιών',
      hide: 'Απόκρυψη εντολών κουμπιών',
      commands: 'Εντολές',
    },
    settings: {
      enabled: {
        label: 'Ακρόαση',
        desc: 'Ενεργοποιεί ή απενεργοποιεί όλους τους ακροατές μαζί.',
      },
      speaker: {
        label: 'Αποστολή εντολών ως',
        desc: 'Ως ποιος στέλνονται οι εντολές των ακροατών, εκτός αν ένας ακροατής ορίζει κάτι άλλο: το CRL ή ο χαρακτήρας (ή παίκτης) του οποίου το μήνυμα τον ενεργοποίησε.',
      },
      buttonStyle: {
        label: 'Στυλ κουμπιών',
        desc: 'Πώς φαίνονται τα κουμπιά [label](!command) στις εντολές των ακροατών, εκτός αν ένας ακροατής ορίζει κάτι άλλο: με το ροζ του Roll20 ή με το σκούρο στυλ του CRL.',
      },
      hideButtonCommands: {
        label: 'Απόκρυψη εντολών κουμπιών',
        desc: 'Κρύβει από τους παίκτες την εντολή πίσω από ένα κουμπί, μαζί με όποιο σύνολο ζημιάς περιέχει. Οι ψίθυροι προς τον GM δεν αλλάζουν.',
      },
      listenToMods: {
        label: 'Ακρόαση άλλων mods',
        desc: 'Αν τα μηνύματα συνομιλίας άλλων mods μπορούν να ενεργοποιούν ακροατές. Το CRL δεν αντιδρά ποτέ στα δικά του μηνύματα.',
      },
      language: {
        label: 'Γλώσσα',
        desc: 'Γλώσσα για μενού, μηνύματα και φυλλάδια.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
      },
    },
    inspect: {
      type: 'Τύπος',
      who: 'Ομιλητής',
      character: 'Χαρακτήρας',
      player: 'Παίκτης',
      template: 'Πρότυπο ζαριάς',
      keys: 'Ιδιότητες μηνύματος',
      extras: 'Επιπλέον δεδομένα μηνύματος',
      fields: 'Πεδία προτύπου',
      rolls: 'Ζαριές',
      dice: 'ζάρια',
      table: 'πίνακας',
      target: 'έχει στόχο επιτυχίας',
      notKept: 'δεν κρατήθηκε από το φύλλο, άρα δεν ελέγχεται',
      crit: 'κρίσιμη επιτυχία',
      fumble: 'κρίσιμη αποτυχία',
      text: 'Κείμενο (όπως το διαβάζουν οι ακροατές)',
      raw: 'Ακατέργαστο περιεχόμενο',
      listeners: 'Ακροατές',
      matched: 'θα ενεργοποιούνταν: {result}',
      reasons: {
        disabled: 'απενεργοποιημένος',
        type: 'ο τύπος μηνύματος δεν ταιριάζει',
        template: 'το πρότυπο ζαριάς δεν ταιριάζει',
        who: 'ο ομιλητής ή ο χαρακτήρας δεν ταιριάζει',
        player: 'ο παίκτης δεν ταιριάζει',
        field: 'το πεδίο προτύπου δεν ταιριάζει',
        text: 'το κείμενο δεν βρέθηκε',
        exclude: 'βρέθηκε εξαιρούμενο κείμενο',
        roll: 'καμία ζαριά δεν πληροί τις συνθήκες ζαριάς',
      },
    },
    messages: {
      upgraded:
        'Αναβάθμιση από την έκδοση 1. Μετατράπηκαν {count} ακροατές και διατηρήθηκαν οι εντολές τους.',
      restored: 'Επαναφέρθηκαν {count} ακροατές από τον χαρακτήρα αποθήκευσης.',
      adopted:
        'Βρέθηκαν {count} ικανότητες στον χαρακτήρα αποθήκευσης χωρίς κανόνες ακροατή. Προστέθηκαν απενεργοποιημένες· ρυθμίστε τις από το μενού.',
      removed: 'Αφαιρέθηκαν {count} ακροατές των οποίων η ικανότητα διαγράφηκε.',
      listeningOff:
        'Η ακρόαση είναι απενεργοποιημένη. Πληκτρολογήστε !crl on για να την ενεργοποιήσετε.',
      readyHint:
        '{count} ακροατές. Πληκτρολογήστε !crl για το μενού ή !crl help για όλες τις εντολές.',
      apiSkipped:
        'Ο ακροατής «{name}» θα ταίριαζε με αυτή την εντολή API, αλλά παραλείπει τις εντολές API. Οι ακροατές της έκδοσης 1 τις έλεγχαν· οι αναβαθμίσεις πριν από την 2.2.0 το αφαίρεσαν.',
      confirmAllowApi:
        'Ακροατές που παραλείπουν εντολές API ({count}): {names}. Να ελέγχουν όλοι εντολές API, όπως οι ακροατές της έκδοσης 1; Οι ακροατές που δημιουργήθηκαν στην έκδοση 2 παραλείπουν κι αυτοί εντολές API, οπότε συνεχίστε μόνο αν καθένας τους πρέπει να αντιδρά σε εντολές όπως !splay.',
      allowApiDone: 'Ακροατές που ελέγχουν πλέον εντολές API: {count}.',
      allowApiNone: 'Όλοι οι ακροατές ελέγχουν ήδη εντολές API.',
      loopStopped:
        'Ο ακροατής «{name}» ενεργοποιήθηκε πολύ συχνά σε σύντομο χρόνο, πιθανώς επειδή οι εντολές του τον ενεργοποιούν ξανά, γι’ αυτό απενεργοποιήθηκε.',
      noCommands: 'Ο ακροατής «{name}» δεν έχει εντολές για εκτέλεση.',
      tested: 'Εκτελέστηκαν οι εντολές του «{name}» ({count} μηνύματα).',
      confirmDelete: 'Διαγραφή του ακροατή «{name}» και των εντολών του; Αυτό δεν αναιρείται.',
      deleted: 'Ο ακροατής «{name}» διαγράφηκε.',
      inspectOn: 'Το επόμενο μήνυμα συνομιλίας θα επιθεωρηθεί και το αποτέλεσμα θα σας ψιθυριστεί.',
      inspectOff: 'Ο επιθεωρητής απενεργοποιήθηκε.',
      journalRebuilt: 'Τα φυλλάδια «{help}» και «{deck}» αναδημιουργήθηκαν.',
    },
    errors: {
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιεί τις εντολές του Customizable Roll Listener.',
      unexpected: 'Κάτι πήγε στραβά: {message}',
      unknownCommand: 'Άγνωστη εντολή «{command}».',
      badOption: 'Άγνωστη επιλογή --{option}.',
      notFound: 'Δεν υπάρχει ακροατής με όνομα «{name}».',
      nameRequired: 'Δώστε ένα όνομα ακροατή.',
      nameInvalid: 'Το όνομα «{name}» δεν μπορεί να χρησιμοποιηθεί.',
      nameTaken: 'Υπάρχει ήδη ακροατής με όνομα «{name}».',
      badOnOff: 'Η τιμή «{value}» δεν είναι έγκυρη για το --{option}.',
      badType: 'Άγνωστος τύπος μηνύματος: {value}.',
      badRegex: 'Η κανονική έκφραση «{term}» δεν είναι έγκυρη: {error}',
      tooManyTerms: 'Ένας ακροατής μπορεί να αναζητά το πολύ {max} τμήματα κειμένου.',
      badField: 'Η συνθήκη πεδίου προτύπου «{term}» δεν μπορεί να διαβαστεί.',
      tooManyFields: 'Ένας ακροατής μπορεί να ελέγχει το πολύ {max} πεδία προτύπου.',
      badResult: 'Άγνωστο αποτέλεσμα ζαριάς: {value}.',
      badComparison: 'Η τιμή «{value}» δεν είναι έγκυρη για το --{option}.',
      badDice: 'Η τιμή «{value}» δεν είναι έγκυρη για το --dice.',
      badCooldown: 'Η τιμή «{value}» δεν είναι έγκυρη για το --cooldown.',
      badSpeaker: 'Η τιμή «{value}» δεν είναι έγκυρη για το --speaker.',
      badButtons: 'Η τιμή «{value}» δεν είναι έγκυρη για το --buttons.',
      badHide: 'Η τιμή «{value}» δεν είναι έγκυρη για το --hide.',
      buttonGone: 'Αυτό το κουμπί είναι πολύ παλιό και δεν μπορεί πια να χρησιμοποιηθεί.',
      noStore: 'Δεν ήταν δυνατή η δημιουργία του χαρακτήρα αποθήκευσης.',
      badSetting: 'Άγνωστη ρύθμιση «{key}».',
      badSettingValue: 'Η τιμή «{value}» δεν είναι έγκυρη για το {key}.',
    },
    hints: {
      gmOnly: 'Ζητήστε από τον GM να ρυθμίσει ακροατές για εσάς.',
      unknownCommand: 'Πληκτρολογήστε !crl help για να δείτε όλες τις εντολές.',
      badOption:
        'Οι επιλογές είναι --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name και --commands.',
      notFound: 'Πληκτρολογήστε !crl για να δείτε τη λίστα ακροατών.',
      nameInvalid:
        'Χρησιμοποιήστε έως {max} χαρακτήρες, χωρίς τους: | { } [ ] \\ @ % # ? ~ ή «--», και μην ξεκινάτε με «-».',
      badOnOff: 'Χρησιμοποιήστε on ή off.',
      badField:
        'Χρησιμοποιήστε ένα όνομα πεδίου, μετά = (είναι), != (δεν είναι), ~ (περιέχει) ή !~ (δεν περιέχει), μετά την τιμή, π.χ. subcategory=Attack. Η Επιθεώρηση δείχνει τα πεδία μιας ζαριάς.',
      badType: 'Οι τύποι μηνυμάτων είναι: {types}.',
      badResult: 'Χρησιμοποιήστε crit, fumble, success ή fail.',
      badComparison:
        'Χρησιμοποιήστε έναν αριθμό, μια σύγκριση όπως >=15 ή <3, ή ένα εύρος όπως 19-20.',
      badDice: 'Χρησιμοποιήστε auto, any ή ένα μέγεθος ζαριού όπως 20 ή d20.',
      badCooldown: 'Χρησιμοποιήστε ακέραιο αριθμό δευτερολέπτων από 0 έως 3600.',
      badSpeaker: 'Χρησιμοποιήστε default, crl ή roller.',
      badButtons: 'Χρησιμοποιήστε default, roll20 ή crl.',
      badHide: 'Χρησιμοποιήστε default, on ή off.',
      buttonGone:
        'Το CRL κρατά τα τελευταία {count} κρυφά κουμπιά. Κάντε ξανά τη ζαριά για να πάρετε καινούριο.',
      badSetting: 'Οι ρυθμίσεις είναι: {keys}.',
      noStore: 'Ελέγξτε την κονσόλα API για σφάλματα και μετά επανεκκινήστε το sandbox.',
    },
    help: {
      menu: 'Εμφανίζει τη λίστα ακροατών.',
      new: 'Δημιουργεί έναν ακροατή. Μπορείτε να προσθέσετε επιλογές αμέσως.',
      show: 'Εμφανίζει έναν ακροατή και τις ρυθμίσεις του, με κουμπιά για αλλαγές.',
      edit: 'Αλλάζει έναν ακροατή. Αφήστε ένα φίλτρο κενό (ή χρησιμοποιήστε -) για να το διαγράψετε.',
      commands:
        'Αντικαθιστά τις εντολές ενός ακροατή. Χρησιμοποιείται ό,τι ακολουθεί το --commands, οπότε βάλτε το τελευταίο.',
      enable: 'Ενεργοποιεί ή απενεργοποιεί έναν ακροατή.',
      move: 'Μετακινεί έναν ακροατή νωρίτερα ή αργότερα στη σειρά ελέγχου.',
      test: 'Εκτελεί τώρα τις εντολές ενός ακροατή, σαν να είχε ριχτεί φυσικό 20.',
      delete: 'Διαγράφει έναν ακροατή και τις εντολές του (ζητά επιβεβαίωση).',
      allowApi:
        'Κάνει κάθε ακροατή που παραλείπει εντολές API να τις ελέγχει, όπως οι ακροατές της έκδοσης 1 (ζητά επιβεβαίωση).',
      inspect:
        'Ψιθυρίζει ανάλυση του επόμενου μηνύματος συνομιλίας και ποιους ακροατές θα ενεργοποιούσε.',
      inspectOff: 'Σταματά την αναμονή για μήνυμα προς επιθεώρηση.',
      onOff: 'Ενεργοποιεί ή απενεργοποιεί όλη την ακρόαση.',
      config: 'Εμφανίζει ή αλλάζει τις γενικές ρυθμίσεις.',
      journal: 'Αναδημιουργεί τα φυλλάδια Βοήθειας και Πίνακα εντολών.',
      help: 'Εμφανίζει αυτή τη λίστα.',
      optionsTitle: 'Επιλογές',
      options:
        'Επιλογές: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name και --commands. Μπορούν να χρησιμοποιηθούν ονόματα αντί για IDs.',
      placeholders:
        'Οι εντολές μπορούν να χρησιμοποιούν ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} και ${field:name}.',
      handouts: 'Το φυλλάδιο «{help}» εξηγεί τα πάντα· το φυλλάδιο «{deck}» έχει κουμπιά.',
    },
    store: {
      bio: 'Αυτός ο χαρακτήρας ανήκει στο mod Customizable Roll Listener. Κάθε ικανότητα είναι ένας ακροατής: η ικανότητα περιέχει τις εντολές προς εκτέλεση και η περιγραφή της τους κανόνες του ακροατή.',
      bioHelp:
        'Εδώ μπορείτε να επεξεργαστείτε τις εντολές. Αλλάξτε τους κανόνες με το !crl ή από το φυλλάδιο Πίνακας εντολών. Η διαγραφή μιας ικανότητας διαγράφει τον ακροατή της.',
    },
    deck: {
      subtitle: 'Πίνακας εντολών',
      listeners: 'Ακροατές',
      listenersDesc: 'Δείτε, δημιουργήστε, αλλάξτε και δοκιμάστε ακροατές.',
      listening: 'Ακρόαση',
      listeningDesc: 'Ενεργοποιήστε ή απενεργοποιήστε όλους τους ακροατές μαζί.',
      tools: 'Εργαλεία',
      toolsDesc:
        'Επιθεωρήστε ένα μήνυμα συνομιλίας, αλλάξτε ρυθμίσεις, αναδημιουργήστε τα φυλλάδια ή διαβάστε τη βοήθεια.',
      footer: 'Όλες οι εντολές είναι μόνο για τον GM. Λεπτομέρειες στο φυλλάδιο «{help}».',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Άκου τα ζάρια, άκου τη δράση',
      footer: 'Κουμπιά για κάθε εντολή υπάρχουν στο φυλλάδιο «{deck}».',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το Customizable Roll Listener (CRL) παρακολουθεί τη συνομιλία και εκτελεί εντολές της επιλογής σας όταν ένα μήνυμα ταιριάζει με έναν ακροατή. Ένας ακροατής μπορεί να εξετάζει το πρότυπο ζαριάς, το κείμενο, ποιος έστειλε το μήνυμα και τις ζαριές του: κρίσιμες επιτυχίες, κρίσιμες αποτυχίες, επιτυχίες, αποτυχίες, σύνολα και φυσικά αποτελέσματα ζαριών. Οι εντολές μπορούν να είναι οτιδήποτε θα πληκτρολογούσατε στη συνομιλία, ακόμα και εντολές άλλων mods, έτσι το CRL μπορεί να παίζει ήχους, να ρίχνει σε πίνακες, να δημοσιεύει emotes, να βάζει δείκτες κατάστασης και πολλά άλλα.',
      },
      quickStart: {
        heading: 'Γρήγορο ξεκίνημα',
        steps: [
          'Πληκτρολογήστε !crl στη συνομιλία (ή πατήστε Ακροατές στο φυλλάδιο Πίνακας εντολών).',
          'Πατήστε Νέος ακροατής και δώστε του ένα όνομα, π.χ. Ήχος κρίσιμης επιτυχίας.',
          'Πατήστε Αλλαγή δίπλα στο Αποτέλεσμα ζαριάς και επιλέξτε Κρίσιμη επιτυχία.',
          'Πατήστε Ορισμός εντολών και εισάγετε τι θα εκτελεστεί, για παράδειγμα !roll20AM --audio,play|Crit.',
          'Πατήστε Δοκιμή για να ελέγξετε τις εντολές και μετά ρίξτε μια επίθεση. Αν δεν ενεργοποιηθεί, χρησιμοποιήστε την Επιθεώρηση επόμενου μηνύματος.',
        ],
      },
      examples: {
        heading: 'Παραδείγματα',
        points: [
          'Ήχος σε κάθε κρίσιμη επιτυχία, από οποιοδήποτε φύλλο: --results crit',
          'Πίνακας αποτυχιών σε φυσικό 1 στο πρότυπο επίθεσης του D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Αντίδραση σε αποτέλεσμα πίνακα ζαριάς: --text Combat',
          'Μόνο για έναν χαρακτήρα: --who Alice',
          'Σύνολο 20 ή περισσότερο στην πρώτη ενσωματωμένη ζαριά μιας ζαριάς «Δύναμη»: --text Δύναμη && ## --total >=20',
        ],
        code: [
          '!crl new Ήχος κρίσιμης επιτυχίας --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Αποτυχία --natural 1 --dice 20 --commands /em αποτυγχάνει παταγωδώς! \\\\ /roll 1t[Αποτυχίες]',
          '!crl new Αφηγητής --results crit fumble --speaker crl --commands /desc ${who} έφερε ${result}!',
        ],
      },
      matching: {
        heading: 'Τι ελέγχει ένας ακροατής',
        points: [
          'Ένας ακροατής ενεργοποιείται όταν ταιριάζουν όλα τα φίλτρα του. Τα κενά φίλτρα ταιριάζουν με όλα.',
          'Πρότυπα ζαριάς: το όνομα του προτύπου, π.χ. atkdmg ή simple. Το «none» ταιριάζει με μηνύματα χωρίς πρότυπο. Πολλά ονόματα σημαίνουν οποιοδήποτε από αυτά.',
          'Τύποι μηνυμάτων: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (φύλλα Beacon) και api. Όταν είναι κενό, ελέγχονται όλοι οι τύποι εκτός από τις εντολές api.',
          'Κείμενο: ένα ή περισσότερα τμήματα κειμένου, χωρισμένα με &&, που πρέπει να εμφανίζονται όλα. Δεν γίνεται διάκριση πεζών-κεφαλαίων. Το κείμενο βρίσκεται και σε σύνολα ζαριών και σε αποτελέσματα πινάκων ζαριάς, καθώς και στο ακατέργαστο περιεχόμενο του μηνύματος, που η Επιθεώρηση εμφανίζει στο Ακατέργαστο περιεχόμενο: για μια κάρτα Beacon, αυτό είναι το HTML της.',
          'Το ## στο κείμενο αντιστοιχεί σε μια ενσωματωμένη ζαριά· οι έλεγχοι ζαριάς εξετάζουν τότε μόνο τις ζαριές που βρέθηκαν εκεί. Χωρίς ##, ελέγχεται κάθε ζαριά του μηνύματος.',
          'Το κείμενο μπορεί να είναι κανονική έκφραση αντί για απλό κείμενο (--regex on).',
          'Εξαιρούμενο κείμενο: τμήματα κειμένου, χωρισμένα με &&, που σταματούν τον ακροατή όταν εμφανιστεί οποιοδήποτε από αυτά, όπως --text sword --exclude dagger. Αναζητούνται όπως το κείμενο και διαβάζονται ως κανονικές εκφράσεις με --regex on.',
          'Ομιλητές / χαρακτήρες: το όνομα που εμφανίζεται στη συνομιλία ή το όνομα χαρακτήρα στο πρότυπο ζαριάς. Παίκτες: το εμφανιζόμενο όνομα του παίκτη.',
          'Πεδία προτύπου: συνθήκες στα πεδία που εμφανίζει η Επιθεώρηση, π.χ. subcategory=Attack ή title~sword, χωρισμένες με &&. Τα = και != συγκρίνουν ολόκληρη την τιμή, τα ~ και !~ αναζητούν κείμενο μέσα της, και δεν γίνεται διάκριση πεζών-κεφαλαίων. Ένα πεδίο που λείπει μετράει ως κενό. Χρησιμοποιήστε το αντί για --text όταν εννοείτε ένα πεδίο, επειδή το --text ψάχνει και στο κρυφό HTML μιας κάρτας Beacon.',
        ],
      },
      templates: {
        heading: 'Ονόματα προτύπων ζαριάς',
        points: [
          'Ένα πρότυπο ζαριάς είναι η διάταξη που χρησιμοποιεί ένα φύλλο για τις κάρτες ζαριάς του. Το όνομά του είναι το τμήμα μετά το template: σε μια μακροεντολή, άρα το &{template:atkdmg} είναι το πρότυπο atkdmg. Κάθε φύλλο έχει τα δικά του ονόματα.',
          'Ο γρηγορότερος τρόπος να βρείτε ένα όνομα: πατήστε Επιθεώρηση επόμενου μηνύματος, ρίξτε από το φύλλο και διαβάστε τη γραμμή Πρότυπο ζαριάς που σας ψιθυρίζει το CRL.',
          'Μπορείτε επίσης να διαβάσετε το όνομα στη μακροεντολή ενός κουμπιού του φύλλου ή στον πηγαίο κώδικα του φύλλου στο GitHub, όπου κάθε πρότυπο είναι ένα <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Πρότυπα συνηθισμένων φύλλων:',
        ],
        colSheet: 'Φύλλο',
        colNames: 'Ονόματα προτύπων',
        anyGame: 'Οποιοδήποτε παιχνίδι (ενσωματωμένα)',
        links: 'Περισσότερα για τα πρότυπα ζαριάς:',
        builtIn: 'Roll20: ενσωματωμένα πρότυπα ζαριάς',
        dnd5e2014: 'Roll20: πρότυπα ζαριάς D&D 5e (2014)',
        sheets: 'Roll20: πηγαίος κώδικας φύλλων χαρακτήρα',
      },
      rolls: {
        heading: 'Έλεγχοι ζαριάς',
        points: [
          'Αποτέλεσμα ζαριάς: κρίσιμη επιτυχία (η μέγιστη έδρα του ζαριού ή το εύρος cs), κρίσιμη αποτυχία (ένα 1 ή το εύρος cf), επιτυχία (τουλάχιστον ένα ζάρι πιάνει τον στόχο που είναι γραμμένος στη ζαριά, όπως 1d20>15 ή η δεξαμενή ζαριών 5d6>4), αποτυχία (ζαριά με στόχο χωρίς επιτυχίες). Πολλά αποτελέσματα σημαίνουν οποιοδήποτε από αυτά.',
          'Η επιτυχία και η αποτυχία λειτουργούν μόνο με ζαριές που έχουν δικό τους στόχο. Οι επιθέσεις, οι ζαριές σωτηρίας και οι έλεγχοι χαρακτηριστικών από φύλλα D&D είναι απλές ζαριές όπως 1d20+5, επειδή το φύλλο δεν γνωρίζει το AC ή το DC, οπότε δεν είναι ποτέ επιτυχία ή αποτυχία. Για να αντιδράσετε όταν πιάνεται ένα AC ή DC, χρησιμοποιήστε το Σύνολο ζαριάς, όπως >=15.',
          'Σύνολο ζαριάς: ένας αριθμός, μια σύγκριση όπως >=15 ή ένα εύρος όπως 19-20.',
          'Φυσικό ζάρι: η έδρα στην οποία έπεσε ένα ζάρι, π.χ. 20 ή <=2.',
          'Ελεγχόμενα ζάρια: το auto εξετάζει μόνο d20 όταν ρίχτηκε κάποιο, ώστε τα ζάρια ζημιάς στη μέγιστη έδρα τους να μη μετρούν ως κρίσιμες επιτυχίες. Επιλέξτε Οποιοδήποτε ζάρι ή ένα μέγεθος όπως d100 για να το αλλάξετε.',
          'Τα ζάρια που απορρίπτονται (πλεονέκτημα και μειονέκτημα) και τα ξαναριγμένα ζάρια αγνοούνται.',
          'Το φύλλο D&D 5E by Roll20 (2014) ρίχνει πάντα δύο d20 (r1 και r2). Το CRL ελέγχει αυτό που κρατά το φύλλο: το r1 σε κανονική ζαριά, το μεγαλύτερο με πλεονέκτημα και το μικρότερο με μειονέκτημα. Όταν το φύλλο είναι ρυθμισμένο να ρίχνει πάντα με πλεονέκτημα, δείχνει και τα δύο και επιλέγει ο παίκτης, οπότε το CRL ελέγχει και τα δύο. Ένας ακροατής με r2=## στο κείμενό του εξακολουθεί να ελέγχει το r2.',
          'Ένας ακροατής ενεργοποιείται όταν τουλάχιστον μία ζαριά πληροί όλους τους ελέγχους ζαριάς.',
        ],
      },
      commands: {
        heading: 'Εντολές συνομιλίας',
        intro:
          'Όλες οι εντολές είναι μόνο για τον GM. Ένας ακροατής μπορεί να δηλωθεί με το όνομα ή το ID του.',
        mods: 'Άλλα mods, όπως το ScriptCards, μπορούν επίσης να στείλουν αυτές τις εντολές. Οι απαντήσεις τους ψιθυρίζονται στον GM.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      options: {
        heading: 'Επιλογές ακροατή',
        intro:
          'Προσθέστε τες στο !crl new ή στο !crl edit. Αφήστε ένα φίλτρο κενό ή χρησιμοποιήστε - για να το διαγράψετε. Το --commands πρέπει να είναι τελευταίο.',
        colOption: 'Επιλογή',
        colDesc: 'Σημασία',
        templates:
          'Ονόματα προτύπων ζαριάς, χωρισμένα με κενά. none = κανένα πρότυπο. Δείτε Ονόματα προτύπων ζαριάς παραπάνω.',
        types: 'Τύποι μηνυμάτων, χωρισμένοι με κενά: {types}.',
        text: 'Κείμενο προς αναζήτηση. Χωρίστε τα τμήματα με &&. Το ## σημαίνει ενσωματωμένη ζαριά.',
        exclude:
          'Κείμενο που σταματά τον ακροατή: αν εμφανιστεί οποιοδήποτε τμήμα, δεν ενεργοποιείται. Χωρίστε τα τμήματα με &&. Αναζητείται όπως το --text.',
        regex: 'on για ανάγνωση του κειμένου ως κανονικές εκφράσεις, off για απλό κείμενο.',
        who: 'Ονόματα ομιλητών ή χαρακτήρων, χωρισμένα με κόμματα.',
        players: 'Εμφανιζόμενα ονόματα παικτών, χωρισμένα με κόμματα.',
        fields:
          'Συνθήκες πεδίων προτύπου, χωρισμένες με &&: name=value (είναι), name!=value (δεν είναι), name~text (περιέχει), name!~text (δεν περιέχει). Με --regex on, το ~ διαβάζει κανονική έκφραση.',
        results:
          'crit, fumble, success και/ή fail. Τα success και fail χρειάζονται στόχο στη ζαριά, όπως 1d20>15.',
        total: 'Σύνολο ζαριάς: 15, >=15, <5 ή 19-20.',
        natural: 'Φυσική έδρα ζαριού: 20, <=2 ή 19-20.',
        dice: 'auto, any ή ένα μέγεθος ζαριού όπως 20.',
        cooldown: 'Δευτερόλεπτα πριν ο ακροατής μπορέσει να ενεργοποιηθεί ξανά.',
        stop: 'on για να μην ελέγχονται οι επόμενοι ακροατές μόλις ενεργοποιηθεί αυτός.',
        speaker: 'default, crl ή roller.',
        buttons:
          'Πώς φαίνονται τα κουμπιά [label](!command): default, roll20 (ροζ) ή crl (σκούρο).',
        hide: 'on για να κρύβονται από τους παίκτες οι εντολές πίσω από τα κουμπιά, off για να μένουν ορατές, ή default.',
        enabled: 'on ή off.',
        name: 'Μετονομάζει τον ακροατή.',
        commands: 'Οι εντολές προς εκτέλεση. Χωρίστε τις γραμμές με \\\\.',
      },
      placeholders: {
        heading: 'Σύμβολα κράτησης θέσης',
        intro: 'Αυτά αντικαθίστανται στις εντολές ενός ακροατή όταν ενεργοποιείται.',
        colName: 'Σύμβολο',
        colDesc: 'Αντικαθίσταται με',
        who: 'Το όνομα που εμφανίζεται στη συνομιλία.',
        character:
          'Το όνομα χαρακτήρα από το πρότυπο ζαριάς ή το όνομα που εμφανίζεται στη συνομιλία.',
        characterid:
          'Το ID του χαρακτήρα που έκανε τη ζαριά, για όταν χαρακτήρες έχουν το ίδιο όνομα. Κενό όταν το φύλλο δίνει μόνο ένα όνομα και αυτό μπορεί να αντιστοιχεί σε περισσότερους από έναν χαρακτήρες.',
        player: 'Το εμφανιζόμενο όνομα του παίκτη.',
        playerid: 'Το ID του παίκτη που έκανε τη ζαριά. Κενό όταν τη ζαριά την έκανε άλλο mod.',
        rollid:
          'Ένας κωδικός που είναι νέος κάθε φορά που ενεργοποιείται ο ακροατής και ίδιος σε όλες τις εντολές του. Το SmartAoE τον χρησιμοποιεί για να δέχεται μόνο το πρώτο κλικ.',
        template: 'Το όνομα του προτύπου ζαριάς.',
        total: 'Το σύνολο της ζαριάς που ταίριαξε (ή της πρώτης ζαριάς).',
        natural: 'Το φυσικό d20 (ή το πρώτο ζάρι) αυτής της ζαριάς.',
        result: 'crit, fumble, success ή fail, όταν ζητήθηκε κάποιο.',
        expression: 'Η έκφραση της ζαριάς, π.χ. 1d20+5.',
        table: 'Τα αποτελέσματα πινάκων ζαριάς αυτής της ζαριάς.',
        listener: 'Το όνομα του ακροατή.',
        field:
          'Ένα πεδίο του προτύπου ζαριάς, π.χ. ${field:rname} (οι ενσωματωμένες ζαριές εμφανίζονται ως σύνολα).',
      },
      running: {
        heading: 'Πώς εκτελούνται οι εντολές',
        points: [
          'Κάθε γραμμή στέλνεται ως ξεχωριστό μήνυμα συνομιλίας, εκτός από ένα μπλοκ {{ … }} που εκτείνεται σε πολλές γραμμές (ένα πρότυπο ζαριάς ή σενάριο ScriptCards), το οποίο μένει ενιαίο.',
          'Οι εντολές στέλνονται ως CRL ή ως ο χαρακτήρας που έριξε, όπως ορίζεται ανά ακροατή ή στις ρυθμίσεις. Τα άλλα mods βλέπουν τις εντολές που στέλνει το CRL ως προερχόμενες από το API.',
          'Οι εντολές μπορούν να χρησιμοποιούν ενσωματωμένες ζαριές, πρότυπα ζαριάς, @{Character|attribute} και %{Character|ability}. Οι αναφορές σε επιλεγμένο πιόνι (@{selected|…}) και τα ερωτήματα (?{…}) δεν λειτουργούν, γιατί δεν υπάρχει κάποιος να ερωτηθεί.',
          'Τα κουμπιά γράφονται [label](!command). Το Στυλ κουμπιών τα εμφανίζει με το ροζ του Roll20 ή με το σκούρο στυλ του CRL.',
          'Η Απόκρυψη εντολών κουμπιών δεν αφήνει τους παίκτες να διαβάσουν τι κάνει ένα κουμπί: το κουμπί έχει μόνο έναν κωδικό και το CRL κρατά την εντολή. Η ετικέτα φαίνεται ακόμα, οπότε μη βάζετε σε αυτήν το ${total} αν θέλετε το σύνολο να μείνει μυστικό. Η ζαριά του ίδιου του φύλλου δεν αλλάζει. Τα ερωτήματα, το @{selected|…} και το @{target|…} στην εντολή λειτουργούν ακόμα όταν γράφονται με &#64; στη θέση του @ και &#63; στη θέση του ?.',
          'Το CRL στέλνει το ίδιο την κρυφή εντολή, οπότε τα άλλα mods τη βλέπουν ως προερχόμενη από το API και όχι από τον παίκτη. Για το SmartAoE, προσθέστε --selectedID|${characterid} --playerID|${playerid}.',
          'Όταν ο παίκτης και ο GM παίρνουν από ένα κουμπί, λειτουργούν και τα δύο. Για το SmartAoE 1.5.0 ή νεότερο, προσθέστε --once|${rollid} και στα δύο: το πρώτο κλικ τοποθετεί το εφέ και όποιος κάνει κλικ αργότερα ενημερώνεται ότι το κουμπί δεν είναι πλέον διαθέσιμο.',
          'Όταν ο παίκτης που έριξε είναι GM, ο ψίθυρος προς αυτόν τον παίκτη παραλείπεται αν ένας ψίθυρος προς gm λέει το ίδιο ή έχει τα ίδια κουμπιά.',
          'Οι ακροατές ελέγχονται με τη σειρά. Ένας ακροατής με Διακοπή μετά από αυτόν εμποδίζει τους επόμενους ακροατές να ενεργοποιηθούν στο ίδιο μήνυμα.',
          'Ο χρόνος αναμονής εμποδίζει έναν ακροατή να ενεργοποιηθεί ξανά για τόσα δευτερόλεπτα.',
          'Το CRL αγνοεί τα δικά του μηνύματα. Αν ένας ακροατής ενεργοποιηθεί πάνω από 20 φορές σε 10 δευτερόλεπτα, απενεργοποιείται και ενημερώνεται ο GM.',
        ],
      },
      inspector: {
        heading: 'Ο Επιθεωρητής',
        points: [
          'Πατήστε Επιθεώρηση επόμενου μηνύματος και μετά ρίξτε. Το CRL ψιθυρίζει τι είδε: τον τύπο μηνύματος, τον ομιλητή, τον χαρακτήρα, το πρότυπο και τα πεδία του, κάθε ζαριά με τα ζάρια της, το κείμενο που αναζητούν οι ακροατές, το ακατέργαστο περιεχόμενο (το μήνυμα όπως το έστειλε το Roll20, με τις ενσωματωμένες εικόνες συντομευμένες, όπου ψάχνει και το --text) και γιατί κάθε ακροατής ενεργοποιήθηκε ή όχι.',
          'Χρησιμοποιήστε τον για να βρείτε το όνομα προτύπου ενός φύλλου ή για να δείτε τι στέλνει ένα φύλλο Beacon (όπως το D&D 2024).',
          'Τα φύλλα Beacon δημοσιεύουν κάρτες ζαριάς αντί για πρότυπα ζαριάς. Το CRL τις διαβάζει: το πρότυπο είναι η πρώτη κλάση της κάρτας (dnd-2024 για το D&D 2024), ο χαρακτήρας, ο τίτλος (π.χ. Έλεγχος Επιδεξιότητας) και το subcategory γίνονται πεδία, και κάθε ζαριά της ανάλυσης είναι μια ζαριά, οπότε λειτουργούν οι έλεγχοι κρίσιμης επιτυχίας, κρίσιμης αποτυχίας, συνόλου και φυσικού ζαριού.',
        ],
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro:
          'Αλλάξτε τες με το !crl config ή το κουμπί Ρυθμίσεις. Κάποιες ορίζονται επίσης στις επιλογές One-Click του mod.',
        colKey: 'Ρύθμιση',
        colName: 'Όνομα',
        colDesc: 'Περιγραφή',
      },
      storage: {
        heading: 'Πού φυλάσσονται οι ακροατές',
        body: 'Κάθε ακροατής είναι μια ικανότητα στον αρχειοθετημένο χαρακτήρα «{character}». Η ικανότητα περιέχει τις εντολές, ώστε να τις επεξεργάζεστε στο Journal με τον πλήρη επεξεργαστή μακροεντολών. Η περιγραφή της περιέχει τους κανόνες του ακροατή, κάτι που επιτρέπει στους ακροατές να διατηρούνται και όταν αντιγράφεται το παιχνίδι. Η διαγραφή μιας ικανότητας διαγράφει τον ακροατή της· μια ικανότητα που προστέθηκε με το χέρι εμφανίζεται στο μενού απενεργοποιημένη.',
      },
      upgrading: {
        heading: 'Αναβάθμιση από την έκδοση 1',
        points: [
          'Οι ακροατές της έκδοσης 1 μετατρέπονται στην πρώτη εκκίνηση και διατηρούν τις εντολές τους.',
          'Κείμενο με μόνο απλούς χαρακτήρες γίνεται απλό κείμενο και πλέον αγνοεί πεζά-κεφαλαία. Κείμενο με σύμβολα κανονικών εκφράσεων παραμένει κανονική έκφραση.',
          'Οι ακροατές με αποτέλεσμα ζαριάς αλλά χωρίς ## αποτύγχαναν με «not parseable»· τώρα ελέγχουν κάθε ζαριά του μηνύματος.',
          'Αποτυχία σημαίνει πλέον ζαριά με στόχο χωρίς επιτυχίες· μια ζαριά ακριβώς στον στόχο είναι επιτυχία.',
          'Η έκδοση 1 έλεγχε κάθε μήνυμα, μαζί με εντολές API όπως η !splay fireballsound, οπότε οι ακροατές που μετατρέπονται ελέγχουν κάθε τύπο μηνύματος. Οι ακροατές που αναβαθμίστηκαν από τις εκδόσεις 2.0.0 έως 2.1.0 παραλείπουν τις εντολές API· την πρώτη φορά που κάποιος θα ταίριαζε με εντολή API, το CRL ψιθυρίζει στον GM ένα κουμπί που το διορθώνει.',
          'Για να διορθώσετε όλους τους αναβαθμισμένους ακροατές μαζί, πληκτρολογήστε !crl allowapi. Αναφέρει τους ακροατές που παραλείπουν εντολές API και ρωτά πριν τους αλλάξει.',
          'Οι εντολές της έκδοσης 1 εξακολουθούν να λειτουργούν:',
        ],
        colV1: 'Έκδοση 1',
        colV2: 'Έκδοση 2',
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Δεν συμβαίνει τίποτα: βεβαιωθείτε ότι η Ακρόαση και ο ακροατής είναι ενεργοί και μετά χρησιμοποιήστε τον επιθεωρητή για να δείτε ποιο φίλτρο αποτυγχάνει.',
          'Οι ζαριές ενός φύλλου δεν αναγνωρίζονται: επιθεωρήστε μία· το όνομα προτύπου και τα πεδία που εμφανίζει είναι αυτά στα οποία φιλτράρετε.',
          'Τα φύλλα Beacon (όπως το D&D 2024) χρειάζονται το Experimental Mod sandbox για να βλέπουν τα mods τις ζαριές τους.',
          'Οι εντολές που χρησιμοποιούν @{…} ή %{…} τα χάνουν όταν πληκτρολογούνται στο !crl· επεξεργαστείτε την ικανότητα στο Journal.',
          'Ζάρια ζημιάς μετρούν ως κρίσιμες επιτυχίες: ορίστε τα Ελεγχόμενα ζάρια σε d20.',
          'Τα σφάλματα γράφονται στην κονσόλα API με το πρόθεμα «Customizable Roll Listener».',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε γλώσσα με το !crl config language ή την επιλογή One-Click Language. Υποστηριζόμενες γλώσσες:',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Αρχικό mod από',
        maintainer: 'Έκδοση 2 από',
        support: 'Αναφέρετε προβλήματα στα φόρουμ του Roll20 ή στο αποθετήριο GitHub.',
        wiki: 'Σελίδα wiki της έκδοσης 1',
      },
    },
    welcome: {
      body: 'Το **Customizable Roll Listener {version}** εγκαταστάθηκε. Εκτελεί εντολές συνομιλίας όταν εμφανίζεται στη συνομιλία μια ζαριά ή ένα μήνυμα που ταιριάζει. Φτιάξτε τον πρώτο σας ακροατή με το «{button}» ή ανοίξτε το φυλλάδιο Βοήθειας.',
    },
    ready: {
      body: 'Το **Customizable Roll Listener {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
  };

  const TRANSLATION$c = {
    titles: {
      settings: 'הגדרות CRL',
      languages: 'בחירת שפה',
      help: 'פקודות CRL',
      confirm: 'נא לאשר',
      inspect: 'בודק CRL',
      listener: 'מאזין: {name}',
      listenerCommands: 'פקודות: {name}',
    },
    menu: {
      listening: 'האזנה',
      listeners: 'מאזינים (נבדקים בסדר הזה)',
      noListeners: 'אין עדיין מאזינים. לחצו על מאזין חדש כדי ליצור אחד.',
      noCommands: 'אין עדיין פקודות.',
      commandsHint:
        "כשמקלידים פקודות בצ'אט, מפרידים שורות ב-\\\\. להפניות @{...} או %{...} ערכו את היכולת ביומן, כי הצ'אט מחליף אותן לפני ש-CRL רואה אותן.",
    },
    buttons: {
      back: 'חזרה',
      change: 'שינוי',
      confirmDelete: 'כן, למחוק',
      delete: 'מחיקה',
      edit: 'עריכה',
      help: 'עזרה',
      inspect: 'בדיקת ההודעה הבאה',
      inspectOff: 'הפסקת הבדיקה',
      new: 'מאזין חדש',
      openJournal: 'פתיחה ביומן',
      rebuildJournal: 'בנייה מחדש של דפי המידע',
      rename: 'שינוי שם',
      setCommands: 'הגדרת פקודות',
      settings: 'הגדרות',
      test: 'ניסיון',
      enable: 'הפעלה',
      disable: 'כיבוי',
      menu: 'מאזינים',
      turnOn: 'הפעלת האזנה',
      turnOff: 'כיבוי האזנה',
      hideReady: 'הסתרה בטעינה',
      allowApi: 'בדיקת פקודות API',
      allowApiAll: 'תיקון כל המאזינים',
      confirmAllowApi: 'כן, לשנות',
    },
    prompts: {
      newName: 'שם המאזין החדש',
      name: 'שם חדש',
      target: 'שם המאזין',
      commands: 'פקודות - מפרידים שורות בשני לוכסנים הפוכים',
      templates:
        'תבניות הטלה מופרדות ברווחים - none ללא תבנית - ריק לכל תבנית - בדיקת ההודעה מציגה את התבנית של הטלה',
      types: 'סוגי הודעות מופרדים ברווחים - ריק לכל סוג מלבד api',
      text: 'טקסט לחיפוש - ראו את דף העזרה - ריק לכל טקסט',
      exclude: 'טקסט שעוצר את המאזין - הפרידו קטעים ב-&& - ריק ללא טקסט',
      regex: 'איך לקרוא את הטקסט',
      who: 'שמות דוברים או דמויות מופרדים בפסיקים - ריק לכולם',
      players: 'שמות שחקנים מופרדים בפסיקים - ריק לכולם',
      fields: 'שדות תבנית כגון subcategory=Attack && title~sword - ריק לכל ערך',
      results: 'תוצאת ההטלה',
      total: 'סכום ההטלה כגון 15 או 19-20 - ראו את דף העזרה - ריק לכל סכום',
      natural: 'תוצאה טבעית של הקובייה כגון 20 או 1-2 - ריק לכל תוצאה',
      dice: 'באילו קוביות הבדיקות מתחשבות',
      cooldown: 'שניות המתנה לפני הפעלה חוזרת - 0 ללא המתנה',
      speaker: 'שליחת הפקודות בשם',
      buttons: 'סגנון הלחצנים',
      hide: 'הסתרת פקודות הלחצנים מהשחקנים',
    },
    choices: {
      critOrFumble: 'קריטי או כישלון חרוץ',
    },
    values: {
      on: 'פעיל',
      off: 'כבוי',
      none: 'ללא',
      any: 'הכול',
      allButApi: 'הכול (בלי פקודות API)',
      plain: 'טקסט רגיל',
      regex: 'ביטוי רגולרי',
      diceAuto: 'אוטומטי (d20 אם הוטלה)',
      diceAny: 'כל קובייה',
      seconds: '{seconds} שנ׳',
      speaker: {
        default: 'ברירת המחדל',
        crl: 'CRL',
        roller: 'המטיל',
      },
      buttons: {
        roll20: 'Roll20 (ורוד)',
        crl: 'CRL (כהה)',
      },
    },
    results: {
      crit: 'קריטי',
      fumble: 'כישלון חרוץ',
      success: 'הצלחה',
      fail: 'כישלון',
    },
    fields: {
      enabled: 'פעיל',
      templates: 'תבניות הטלה',
      types: 'סוגי הודעות',
      text: 'טקסט',
      exclude: 'טקסט מוחרג',
      regex: 'הטקסט הוא',
      who: 'דוברים / דמויות',
      players: 'שחקנים',
      fields: 'שדות התבנית',
      results: 'תוצאת ההטלה',
      total: 'סכום ההטלה',
      natural: 'קובייה טבעית',
      dice: 'קוביות נבדקות',
      cooldown: 'זמן המתנה',
      stop: 'עצירה אחרי מאזין זה',
      speaker: 'שליחה בשם',
      buttons: 'סגנון הלחצנים',
      hide: 'הסתרת פקודות הלחצנים',
      commands: 'פקודות',
    },
    settings: {
      enabled: {
        label: 'האזנה',
        desc: 'מפעיל או מכבה את כל המאזינים בבת אחת.',
      },
      speaker: {
        label: 'שליחת הפקודות בשם',
        desc: 'בשם מי נשלחות פקודות המאזינים, אלא אם מאזין קובע אחרת: CRL, או הדמות (או השחקן) שההודעה שלה הפעילה אותו.',
      },
      buttonStyle: {
        label: 'סגנון הלחצנים',
        desc: 'איך נראים לחצני [label](!command) בפקודות המאזינים, אלא אם מאזין קובע אחרת: הוורוד של Roll20, או הסגנון הכהה של CRL.',
      },
      hideButtonCommands: {
        label: 'הסתרת פקודות הלחצנים',
        desc: 'מסתיר מהשחקנים את הפקודה שמאחורי הלחצן, כולל סכום הנזק אם הוא מופיע בה. לחישות למנחה לא משתנות.',
      },
      listenToMods: {
        label: 'האזנה למודים אחרים',
        desc: "האם הודעות צ'אט ששולחים מודים אחרים יכולות להפעיל מאזינים. CRL לעולם לא מגיב להודעות של עצמו.",
      },
      language: {
        label: 'שפה',
        desc: 'השפה של התפריטים, ההודעות ודפי המידע.',
      },
      showReadyMessage: {
        label: 'הצגת הודעת "מוכן" בטעינה',
        desc: 'לחישת כרטיס קצר למנחה, עם הלחצנים תפריט, עזרה והגדרות, בכל הפעלה של ארגז החול של ה-API.',
      },
    },
    inspect: {
      type: 'סוג',
      who: 'דובר',
      character: 'דמות',
      player: 'שחקן',
      template: 'תבנית הטלה',
      keys: 'מאפייני ההודעה',
      extras: 'נתוני הודעה נוספים',
      fields: 'שדות התבנית',
      rolls: 'הטלות',
      dice: 'קוביות',
      table: 'טבלה',
      target: 'יש יעד הצלחה',
      notKept: 'הגיליון לא שמר אותה, ולכן היא לא נבדקת',
      crit: 'קריטי',
      fumble: 'כישלון חרוץ',
      text: 'טקסט (כפי שהמאזינים קוראים אותו)',
      raw: 'תוכן גולמי',
      listeners: 'מאזינים',
      matched: 'היה מופעל: {result}',
      reasons: {
        disabled: 'כבוי',
        type: 'סוג ההודעה לא תואם',
        template: 'תבנית ההטלה לא תואמת',
        who: 'הדובר או הדמות לא תואמים',
        player: 'השחקן לא תואם',
        field: 'שדה התבנית לא תואם',
        text: 'הטקסט לא נמצא',
        exclude: 'נמצא טקסט מוחרג',
        roll: 'אף הטלה לא עומדת בתנאי ההטלה',
      },
    },
    messages: {
      upgraded: 'שודרג מגרסה 1. {count} מאזינים הומרו והפקודות שלהם נשמרו.',
      restored: 'שוחזרו {count} מאזינים מדמות האחסון.',
      adopted:
        'נמצאו {count} יכולות בדמות האחסון ללא כללי מאזין. הן נוספו במצב כבוי; הגדירו אותן מהתפריט.',
      removed: 'הוסרו {count} מאזינים שהיכולת שלהם נמחקה.',
      listeningOff: 'ההאזנה כבויה. הקלידו !crl on כדי להפעיל אותה.',
      readyHint: '{count} מאזינים. הקלידו !crl לתפריט או !crl help לרשימת כל הפקודות.',
      apiSkipped:
        'המאזין "{name}" היה תואם לפקודת API זו, אך הוא מדלג על פקודות API. מאזינים מגרסה 1 בדקו אותן; שדרוגים לפני 2.2.0 ביטלו זאת.',
      confirmAllowApi:
        'מאזינים שמדלגים על פקודות API ({count}): {names}. לאפשר לכולם לבדוק פקודות API, כמו שעשו מאזינים מגרסה 1? גם מאזינים שנוצרו בגרסה 2 מדלגים על פקודות API, לכן המשיכו רק אם כל אחד מהם צריך להגיב לפקודות כמו !splay.',
      allowApiDone: 'מאזינים שבודקים עכשיו פקודות API: {count}.',
      allowApiNone: 'כל המאזינים כבר בודקים פקודות API.',
      loopStopped:
        'המאזין "{name}" הופעל יותר מדי פעמים בזמן קצר, כנראה כי הפקודות שלו מפעילות אותו שוב, ולכן הוא כובה.',
      noCommands: 'למאזין "{name}" אין פקודות להרצה.',
      tested: 'הורצו הפקודות של "{name}" ({count} הודעות).',
      confirmDelete: 'למחוק את המאזין "{name}" ואת הפקודות שלו? אי אפשר לבטל פעולה זו.',
      deleted: 'המאזין "{name}" נמחק.',
      inspectOn: "הודעת הצ'אט הבאה תיבדק והתוצאה תישלח אליכם בלחישה.",
      inspectOff: 'הבודק כובה.',
      journalRebuilt: 'דפי המידע "{help}" ו-"{deck}" נבנו מחדש.',
    },
    errors: {
      gmOnly: 'רק המנחה יכול להשתמש בפקודות של Customizable Roll Listener.',
      unexpected: 'משהו השתבש: {message}',
      unknownCommand: 'פקודה לא מוכרת "{command}".',
      badOption: 'אפשרות לא מוכרת --{option}.',
      notFound: 'אין מאזין בשם "{name}".',
      nameRequired: 'נא לציין שם מאזין.',
      nameInvalid: 'אי אפשר להשתמש בשם "{name}".',
      nameTaken: 'כבר יש מאזין בשם "{name}".',
      badOnOff: 'הערך "{value}" אינו תקין עבור --{option}.',
      badType: 'סוגי הודעות לא מוכרים: {value}.',
      badRegex: 'הביטוי הרגולרי "{term}" אינו תקין: {error}',
      tooManyTerms: 'מאזין יכול לחפש לכל היותר {max} קטעי טקסט.',
      badField: 'לא ניתן לקרוא את תנאי שדה התבנית "{term}".',
      tooManyFields: 'מאזין יכול לבדוק לכל היותר {max} שדות תבנית.',
      badResult: 'תוצאות הטלה לא מוכרות: {value}.',
      badComparison: 'הערך "{value}" אינו תקין עבור --{option}.',
      badDice: 'הערך "{value}" אינו תקין עבור --dice.',
      badCooldown: 'הערך "{value}" אינו תקין עבור --cooldown.',
      badSpeaker: 'הערך "{value}" אינו תקין עבור --speaker.',
      badButtons: 'הערך "{value}" אינו תקין עבור --buttons.',
      badHide: 'הערך "{value}" אינו תקין עבור --hide.',
      buttonGone: 'הלחצן הזה ישן מדי ואי אפשר להשתמש בו.',
      noStore: 'לא ניתן היה ליצור את דמות האחסון.',
      badSetting: 'הגדרה לא מוכרת "{key}".',
      badSettingValue: 'הערך "{value}" אינו תקין עבור {key}.',
    },
    hints: {
      gmOnly: 'בקשו מהמנחה שלכם להגדיר עבורכם מאזינים.',
      unknownCommand: 'הקלידו !crl help כדי לראות את כל הפקודות.',
      badOption:
        'האפשרויות הן --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ו--commands.',
      notFound: 'הקלידו !crl כדי לראות את רשימת המאזינים.',
      nameInvalid:
        'עד {max} תווים, בלי התווים האלה: | { } [ ] \\ @ % # ? ~ או "--", ובלי "-" בהתחלה.',
      badOnOff: 'השתמשו ב-on או off.',
      badField:
        'השתמשו בשם שדה, אחריו = (שווה), != (לא שווה), ~ (מכיל) או !~ (לא מכיל), ואחריו הערך, כגון subcategory=Attack. בדיקת ההודעה מציגה את השדות של הטלה.',
      badType: 'סוגי ההודעות הם: {types}.',
      badResult: 'השתמשו ב-crit, fumble, success או fail.',
      badComparison: 'השתמשו במספר, בהשוואה כגון >=15 או <3, או בטווח כגון 19-20.',
      badDice: 'השתמשו ב-auto, any, או בגודל קובייה כגון 20 או d20.',
      badCooldown: 'השתמשו במספר שלם של שניות בין 0 ל-3600.',
      badSpeaker: 'השתמשו ב-default, crl או roller.',
      badButtons: 'השתמשו ב-default, roll20 או crl.',
      badHide: 'השתמשו ב-default, on או off.',
      buttonGone: 'CRL שומר רק את {count} הלחצנים המוסתרים האחרונים. הטילו שוב כדי לקבל לחצן חדש.',
      badSetting: 'ההגדרות הן: {keys}.',
      noStore: 'בדקו אם יש שגיאות במסוף ה-API, ואז הפעילו מחדש את ארגז החול.',
    },
    help: {
      menu: 'הצגת רשימת המאזינים.',
      new: 'יצירת מאזין. אפשר להוסיף אפשרויות כבר עכשיו.',
      show: 'הצגת מאזין וההגדרות שלו, עם לחצנים לשינוי.',
      edit: 'שינוי מאזין. השאירו מסנן ריק (או כתבו -) כדי לנקות אותו.',
      commands: 'החלפת הפקודות של מאזין. כל מה שאחרי --commands נלקח, לכן שימו אותו אחרון.',
      enable: 'הפעלה או כיבוי של מאזין.',
      move: 'הזזת מאזין קדימה או אחורה בסדר שבו המאזינים נבדקים.',
      test: 'הרצת הפקודות של מאזין עכשיו, כאילו הוטל 20 טבעי.',
      delete: 'מחיקת מאזין והפקודות שלו (עם בקשת אישור).',
      allowApi:
        'מתן אפשרות לכל מאזין שמדלג על פקודות API לבדוק אותן, כמו מאזינים מגרסה 1 (עם בקשת אישור).',
      inspect: "לחישת פירוט של הודעת הצ'אט הבאה ואילו מאזינים היא הייתה מפעילה.",
      inspectOff: 'הפסקת ההמתנה להודעה לבדיקה.',
      onOff: 'הפעלה או כיבוי של כל ההאזנה.',
      config: 'הצגה או שינוי של ההגדרות הכלליות.',
      journal: 'בנייה מחדש של דפי המידע של העזרה ושל לוח הפקודות.',
      help: 'הצגת הרשימה הזו.',
      optionsTitle: 'אפשרויות',
      options:
        'אפשרויות: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ו--commands. ניתן להשתמש בשמות במקום במזהים.',
      placeholders:
        'פקודות יכולות להשתמש ב-${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} ו-${field:name}.',
      handouts: 'דף המידע "{help}" מסביר הכול; בדף המידע "{deck}" יש לחצנים.',
    },
    store: {
      bio: 'דמות זו שייכת למוד Customizable Roll Listener. כל יכולת היא מאזין אחד: היכולת מכילה את הפקודות להרצה, והתיאור שלה מכיל את כללי המאזין.',
      bioHelp:
        'אפשר לערוך כאן את הפקודות. את הכללים משנים עם !crl או מדף המידע לוח הפקודות. מחיקת יכולת מוחקת את המאזין שלה.',
    },
    deck: {
      subtitle: 'לוח הפקודות',
      listeners: 'מאזינים',
      listenersDesc: 'צפייה, יצירה, שינוי וניסיון של מאזינים.',
      listening: 'האזנה',
      listeningDesc: 'הפעלה או כיבוי של כל המאזינים בבת אחת.',
      tools: 'כלים',
      toolsDesc: "בדיקת הודעת צ'אט, שינוי הגדרות, בנייה מחדש של דפי המידע או קריאת העזרה.",
      footer: 'כל הפקודות מיועדות למנחה בלבד. פרטים בדף המידע "{help}".',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'שומעים את הקוביות, שומעים את האקשן',
      footer: 'לחצנים לכל הפקודות נמצאים בדף המידע "{deck}".',
      overview: {
        heading: 'סקירה כללית',
        body: "Customizable Roll Listener (CRL) עוקב אחרי הצ'אט ומריץ פקודות לבחירתכם כשהודעה תואמת מאזין. מאזין יכול לבדוק את תבנית ההטלה, את הטקסט, את שולח ההודעה ואת ההטלות שבה: פגיעות קריטיות, כישלונות חרוצים, הצלחות, כישלונות, סכומים ותוצאות טבעיות של קוביות. פקודה יכולה להיות כל דבר שאפשר להקליד בצ'אט, כולל פקודות של מודים אחרים, כך ש-CRL יכול להשמיע צלילים, להטיל על טבלאות, לפרסם אמוטים, להוסיף סמני מצב ועוד.",
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          "הקלידו !crl בצ'אט (או לחצו על מאזינים בדף המידע לוח הפקודות).",
          'לחצו על מאזין חדש ותנו לו שם, למשל צליל קריטי.',
          'לחצו על שינוי ליד תוצאת ההטלה ובחרו קריטי.',
          'לחצו על הגדרת פקודות והזינו מה להריץ, למשל !roll20AM --audio,play|Crit.',
          'לחצו על ניסיון כדי לבדוק את הפקודות, ואז הטילו התקפה. אם המאזין לא מופעל, השתמשו בבדיקת ההודעה הבאה.',
        ],
      },
      examples: {
        heading: 'דוגמאות',
        points: [
          'צליל בכל פגיעה קריטית, מכל גיליון: --results crit',
          'טבלת כישלונות חרוצים על 1 טבעי בתבנית ההתקפה של D&D 5e 2014: --templates atkdmg atk --natural 1',
          'תגובה לתוצאה של טבלת הטלה: --text קרב',
          'רק לדמות אחת: --who אליס',
          'סכום 20 ומעלה בהטלה המוטבעת הראשונה של הטלת "כוח": --text כוח && ## --total >=20',
        ],
        code: [
          '!crl new צליל קריטי --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new כישלון חרוץ --natural 1 --dice 20 --commands /em נכשל כישלון חרוץ! \\\\ /roll 1t[Fumbles]',
          '!crl new קריין --results crit fumble --speaker crl --commands /desc ${who} הטיל ${result}!',
        ],
      },
      matching: {
        heading: 'מה מאזין בודק',
        points: [
          'מאזין מופעל כשכל המסננים שלו תואמים. מסנן ריק תואם הכול.',
          'תבניות הטלה: שם התבנית, כגון atkdmg או simple. "none" תואם הודעות ללא תבנית. כמה שמות פירושם כל אחד מהם.',
          'סוגי הודעות: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (גיליונות Beacon) ו-api. אם השדה ריק, נבדקים כל הסוגים מלבד פקודות api.',
          'טקסט: קטע טקסט אחד או יותר, מופרדים ב-&&, שכולם חייבים להופיע. אין הבחנה בין אותיות גדולות לקטנות. הטקסט נמצא גם בסכומי הטלות ובתוצאות של טבלאות הטלה, וגם בתוכן הגולמי של ההודעה, שבדיקת ההודעה מציגה תחת תוכן גולמי: בכרטיס Beacon, זה ה-HTML שלו.',
          '## בטקסט מייצג הטלה מוטבעת; בדיקות ההטלה בודקות אז רק את ההטלות שנמצאו שם. בלי ##, נבדקת כל הטלה בהודעה.',
          'הטקסט יכול להיות ביטוי רגולרי במקום טקסט רגיל (--regex on).',
          'טקסט מוחרג: קטעי טקסט, מופרדים ב-&&, שעוצרים את המאזין כשאחד מהם מופיע, למשל --text sword --exclude dagger. מחפשים אותם כמו את הטקסט, ועם --regex on הם נקראים כביטויים רגולריים.',
          "דוברים / דמויות: השם שמוצג בצ'אט, או שם הדמות בתבנית ההטלה. שחקנים: שם התצוגה של השחקן.",
          'שדות התבנית: תנאים על השדות שבדיקת ההודעה מציגה, כגון subcategory=Attack או title~sword, מופרדים ב-&&. = ו-!= משווים את הערך כולו, ~ ו-!~ מחפשים בו טקסט, ואין הבחנה בין אותיות גדולות לקטנות. שדה חסר נחשב ריק. השתמשו בזה במקום --text כשהכוונה לשדה אחד, כי --text מחפש גם ב-HTML המוסתר של כרטיס Beacon.',
        ],
      },
      templates: {
        heading: 'שמות של תבניות הטלה',
        points: [
          'תבנית הטלה היא הפריסה שגיליון משתמש בה לכרטיסי ההטלה שלו. השם שלה הוא החלק שאחרי template: במאקרו, כך ש-&{template:atkdmg} היא התבנית atkdmg. לכל גיליון יש שמות משלו.',
          'הדרך המהירה ביותר למצוא שם: לחצו על בדיקת ההודעה הבאה, הטילו מהגיליון, וקראו את שורת תבנית ההטלה ש-CRL לוחש לכם.',
          'אפשר גם לקרוא את השם במאקרו של לחצן בגיליון, או בקוד המקור של הגיליון ב-GitHub, שבו כל תבנית היא <rolltemplate class="sheet-rolltemplate-NAME">.',
          'תבניות של גיליונות נפוצים:',
        ],
        colSheet: 'גיליון',
        colNames: 'שמות תבניות',
        anyGame: 'כל משחק (מובנות)',
        links: 'עוד על תבניות הטלה:',
        builtIn: 'Roll20: תבניות הטלה מובנות',
        dnd5e2014: 'Roll20: תבניות הטלה של D&D 5e (2014)',
        sheets: 'קוד המקור של גיליונות הדמות ב-Roll20',
      },
      rolls: {
        heading: 'בדיקות הטלה',
        points: [
          'תוצאת ההטלה: קריטי (הפאה הגבוהה ביותר של הקובייה, או טווח ה-cs), כישלון חרוץ (1, או טווח ה-cf), הצלחה (לפחות קובייה אחת מגיעה ליעד שכתוב בהטלה, כגון 1d20>15 או מאגר הקוביות 5d6>4), כישלון (הטלה עם יעד וללא הצלחות). כמה תוצאות פירושן כל אחת מהן.',
          'הצלחה וכישלון עובדים רק עם הטלות שנושאות יעד משלהן. התקפות, הטלות הצלה ובדיקות מגיליונות D&D הן הטלות רגילות כגון 1d20+5, כי הגיליון לא יודע את ה-AC או את ה-DC, ולכן הן אף פעם לא הצלחה או כישלון. כדי להגיב להשגת AC או DC, השתמשו בסכום ההטלה, כגון >=15.',
          'סכום ההטלה: מספר, השוואה כגון >=15, או טווח כגון 19-20.',
          'קובייה טבעית: הפאה שעליה נחתה הקובייה, כגון 20 או <=2.',
          'קוביות נבדקות: אוטומטי בודק רק קוביות d20 כשהוטלה אחת, כך שקוביות נזק שיצאה בהן הפאה הגבוהה ביותר לא נחשבות קריטי. כדי לשנות זאת, בחרו כל קובייה או גודל כגון d100.',
          'קוביות שהושמטו (יתרון וחיסרון) וקוביות שהוטלו מחדש אינן נלקחות בחשבון.',
          'הגיליון D&D 5E by Roll20 (2014) תמיד מטיל שתי קוביות d20 ‏(r1 ו-r2). CRL בודק את זו שהגיליון שומר: r1 בהטלה רגילה, הגבוהה ביתרון והנמוכה בחיסרון. כשהגיליון מוגדר להטיל תמיד ביתרון, הוא מציג את שתיהן והשחקן בוחר, ולכן CRL בודק את שתיהן. מאזין שבטקסט שלו יש r2=## עדיין בודק את r2.',
          'מאזין מופעל כשלפחות הטלה אחת עומדת בכל בדיקות ההטלה.',
        ],
      },
      commands: {
        heading: "פקודות צ'אט",
        intro: 'כל הפקודות מיועדות למנחה בלבד. אפשר לציין מאזין לפי השם או המזהה שלו.',
        mods: 'מודים אחרים, כמו ScriptCards, יכולים גם הם לשלוח את הפקודות האלה. התשובות שלהם נשלחות בלחישה למנחה.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      options: {
        heading: 'אפשרויות מאזין',
        intro:
          'הוסיפו אותן ל-!crl new או ל-!crl edit. השאירו מסנן ריק, או כתבו -, כדי לנקות אותו. --commands חייב להופיע אחרון.',
        colOption: 'אפשרות',
        colDesc: 'משמעות',
        templates:
          'שמות תבניות הטלה, מופרדים ברווחים. none = ללא תבנית. ראו שמות של תבניות הטלה למעלה.',
        types: 'סוגי הודעות, מופרדים ברווחים: {types}.',
        text: 'טקסט לחיפוש. הפרידו קטעים ב-&&. ## מסמן הטלה מוטבעת.',
        exclude:
          'טקסט שעוצר את המאזין: אם קטע כלשהו מופיע, המאזין לא מופעל. הפרידו קטעים ב-&&. מחפשים אותו כמו את --text.',
        regex: 'on כדי לקרוא את הטקסט כביטויים רגולריים, off לטקסט רגיל.',
        who: 'שמות דוברים או דמויות, מופרדים בפסיקים.',
        players: 'שמות התצוגה של שחקנים, מופרדים בפסיקים.',
        fields:
          'תנאים על שדות התבנית, מופרדים ב-&&: name=value (שווה), name!=value (לא שווה), name~text (מכיל), name!~text (לא מכיל). עם --regex on, ~ קורא ביטוי רגולרי.',
        results: 'crit, fumble, success ו/או fail. success ו-fail דורשים יעד בהטלה, כגון 1d20>15.',
        total: 'סכום ההטלה: 15, >=15, <5 או 19-20.',
        natural: 'הפאה הטבעית של הקובייה: 20, <=2 או 19-20.',
        dice: 'auto, any, או גודל קובייה כגון 20.',
        cooldown: 'שניות עד שהמאזין יכול להיות מופעל שוב.',
        stop: 'on כדי להפסיק לבדוק את המאזינים הבאים אחרי שמאזין זה הופעל.',
        speaker: 'default, crl או roller.',
        buttons: 'איך נראים לחצני [label](!command): default, roll20 (ורוד) או crl (כהה).',
        hide: 'on כדי להסתיר מהשחקנים את הפקודות שמאחורי הלחצנים, off כדי להשאיר אותן, או default.',
        enabled: 'on או off.',
        name: 'משנה את שם המאזין.',
        commands: 'הפקודות להרצה. הפרידו שורות ב-\\\\.',
      },
      placeholders: {
        heading: 'מצייני מקום',
        intro: 'אלה מוחלפים בפקודות של מאזין כשהוא מופעל.',
        colName: 'מציין מקום',
        colDesc: 'מוחלף ב',
        who: "השם שמוצג בצ'אט.",
        character: "שם הדמות מתבנית ההטלה, או השם שמוצג בצ'אט.",
        characterid:
          'המזהה של הדמות שהטילה, למקרה שכמה דמויות חולקות שם. ריק כשהגיליון מספק רק שם והוא יכול להתאים ליותר מדמות אחת.',
        player: 'שם התצוגה של השחקן.',
        playerid: 'המזהה של השחקן שהטיל. ריק כשמוד אחר ביצע את ההטלה.',
        rollid:
          'קוד חדש בכל פעם שהמאזין מופעל, וזהה בכל הפקודות שלו. SmartAoE משתמש בו כדי לקבל רק את הלחיצה הראשונה.',
        template: 'שם תבנית ההטלה.',
        total: 'הסכום של ההטלה שהתאימה (או של ההטלה הראשונה).',
        natural: 'ה-d20 הטבעי (או הקובייה הראשונה) של אותה הטלה.',
        result: 'crit, fumble, success או fail, כשאחת מהן התבקשה.',
        expression: 'ביטוי ההטלה, כגון 1d20+5.',
        table: 'תוצאות טבלאות ההטלה של אותה הטלה.',
        listener: 'שם המאזין.',
        field: 'שדה של תבנית הטלה, כגון ${field:rname} (הטלות מוטבעות מוצגות לפי הסכום שלהן).',
      },
      running: {
        heading: 'איך הפקודות רצות',
        points: [
          "כל שורה נשלחת כהודעת צ'אט נפרדת, חוץ מבלוק {{ … }} שמתפרס על כמה שורות (תבנית הטלה או סקריפט ScriptCards), שנשמר יחד.",
          'הפקודות נשלחות בשם CRL, או בשם הדמות שהטילה, לפי הגדרת המאזין או ההגדרות הכלליות. מודים אחרים רואים פקודות ש-CRL שולח כאילו הגיעו מה-API.',
          'פקודות יכולות להשתמש בהטלות מוטבעות, בתבניות הטלה, ב-@{Character|attribute} וב-%{Character|ability}. הפניות לאסימון הנבחר (@{selected|…}) ושאילתות (?{…}) לא עובדות, כי אין את מי לשאול.',
          'לחצנים נכתבים כך: [label](!command). ההגדרה "סגנון הלחצנים" קובעת אם הם יופיעו בוורוד של Roll20 או בסגנון הכהה של CRL.',
          'ההגדרה "הסתרת פקודות הלחצנים" מונעת מהשחקנים לקרוא מה הלחצן עושה: הלחצן מכיל רק קוד, ו-CRL שומר את הפקודה. התווית עדיין מוצגת, לכן אל תכתבו בה ${total} אם הסכום צריך להישאר סודי. ההטלה של הגיליון עצמו לא משתנה. שאילתות, @{selected|…} ו-@{target|…} בפקודה עדיין עובדות כשכותבים &#64; במקום @ ו-&#63; במקום ?.',
          'CRL שולח פקודה מוסתרת בעצמו, ולכן מודים אחרים רואים אותה כאילו הגיעה מה-API ולא מהשחקן. עבור SmartAoE, הוסיפו --selectedID|${characterid} --playerID|${playerid}.',
          'כשגם השחקן וגם המנחה מקבלים לחצן, שני הלחצנים עובדים. עבור SmartAoE בגרסה 1.5.0 ומעלה, הוסיפו --once|${rollid} לשניהם: הלחיצה הראשונה מציבה את האפקט, ומי שלוחץ אחר כך מקבל הודעה שהלחצן כבר לא זמין.',
          'כשהשחקן שהטיל הוא מנחה, לחישה אליו לא נשלחת אם בלחישה ל-gm יש אותו תוכן או אותם לחצנים.',
          'המאזינים נבדקים לפי הסדר. מאזין שמוגדרת בו עצירה אחרי מאזין זה מונע ממאזינים מאוחרים יותר להיות מופעלים מאותה הודעה.',
          'זמן המתנה מונע ממאזין להיות מופעל שוב במשך מספר השניות הזה.',
          'CRL מתעלם מההודעות של עצמו. אם מאזין בכל זאת מופעל יותר מ-20 פעמים ב-10 שניות, הוא מכובה והמנחה מקבל הודעה.',
        ],
      },
      inspector: {
        heading: 'הבודק',
        points: [
          'לחצו על בדיקת ההודעה הבאה, ואז הטילו. CRL לוחש מה הוא ראה: סוג ההודעה, הדובר, הדמות, התבנית והשדות שלה, כל הטלה עם הקוביות שלה, הטקסט שהמאזינים מחפשים בו, התוכן הגולמי (ההודעה כפי ש-Roll20 שלח אותה, עם תמונות מוטמעות מקוצרות, שגם --text מחפש בה), ולמה כל מאזין הופעל או לא.',
          'השתמשו בו כדי למצוא את שם התבנית של גיליון, או כדי לראות מה גיליון Beacon (כגון D&D 2024) שולח.',
          'גיליונות Beacon מפרסמים כרטיסי הטלה במקום תבניות הטלה. CRL קורא אותם: התבנית היא ה-class הראשון של הכרטיס (dnd-2024 עבור D&D 2024), הדמות, הכותרת (כגון Dexterity Check) ותת-הקטגוריה הופכות לשדות, וכל הטלה בפירוט נחשבת הטלה, כך שבדיקות קריטי, כישלון חרוץ, סכום וקובייה טבעית עובדות.',
        ],
      },
      settings: {
        heading: 'הגדרות',
        intro:
          'שנו אותן עם !crl config או עם הלחצן הגדרות. את חלקן אפשר להגדיר גם באפשרויות One-Click של המוד.',
        colKey: 'הגדרה',
        colName: 'שם',
        colDesc: 'תיאור',
      },
      storage: {
        heading: 'איפה המאזינים נשמרים',
        body: 'כל מאזין הוא יכולת של הדמות "{character}" שבארכיון. היכולת מכילה את הפקודות, כך שאפשר לערוך אותן ביומן עם עורך המאקרו המלא. התיאור שלה מכיל את כללי המאזין, וכך המאזינים שורדים גם העתקה של המשחק. מחיקת יכולת מוחקת את המאזין שלה; יכולת שנוספה ידנית מופיעה בתפריט במצב כבוי.',
      },
      upgrading: {
        heading: 'שדרוג מגרסה 1',
        points: [
          'מאזינים מגרסה 1 מומרים בהפעלה הראשונה ושומרים על הפקודות שלהם.',
          'טקסט שמכיל רק תווים רגילים הופך לטקסט רגיל, ומעכשיו אין בו הבחנה בין אותיות גדולות לקטנות. טקסט שמשתמש בסימנים של ביטוי רגולרי נשאר ביטוי רגולרי.',
          'מאזינים עם תוצאת הטלה אבל בלי ## נכשלו בעבר עם "not parseable"; עכשיו הם בודקים כל הטלה בהודעה.',
          'כישלון פירושו עכשיו הטלה עם יעד ללא הצלחות; הטלה שמגיעה בדיוק ליעד היא הצלחה.',
          'גרסה 1 בדקה כל הודעה, כולל פקודות API כמו !splay fireballsound, ולכן מאזינים שהומרו בודקים כל סוג הודעה. מאזינים ששודרגו בגרסאות 2.0.0 עד 2.1.0 מדלגים על פקודות API; בפעם הראשונה שמאזין כזה היה תואם לפקודת API, CRL לוחש למנחה לחצן שמתקן זאת.',
          'כדי לתקן את כל המאזינים המשודרגים בבת אחת, הקלידו !crl allowapi. הפקודה מציגה את המאזינים שמדלגים על פקודות API ושואלת לפני שהיא משנה אותם.',
          'הפקודות של גרסה 1 עדיין עובדות:',
        ],
        colV1: 'גרסה 1',
        colV2: 'גרסה 2',
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'שום דבר לא קורה: ודאו שההאזנה פעילה ושהמאזין פעיל, ואז השתמשו בבודק כדי לראות איזה מסנן נכשל.',
          'ההטלות של גיליון לא מזוהות: בדקו אחת מהן; שם התבנית והשדות שמוצגים הם מה שצריך לסנן לפיו.',
          'גיליונות Beacon (כגון D&D 2024) דורשים את ארגז החול Experimental Mod כדי שמודים יראו את ההטלות שלהם.',
          'פקודות שמשתמשות ב-@{…} או ב-%{…} מאבדות אותם כשמקלידים אותן ב-!crl; ערכו את היכולת ביומן במקום זאת.',
          'קוביות נזק נספרות כקריטי: הגדירו את קוביות נבדקות ל-d20.',
          'שגיאות נכתבות למסוף ה-API עם הקידומת "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'בחרו שפה עם !crl config language או עם האפשרות Language של One-Click. השפות הנתמכות:',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'המוד המקורי מאת',
        maintainer: 'גרסה 2 מאת',
        support: 'דווחו על בעיות בפורומים של Roll20 או במאגר ב-GitHub.',
        wiki: 'דף הוויקי של גרסה 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** הותקן. הוא מריץ פקודות צ\'אט כשמופיעים בצ\'אט הטלה או הודעה מתאימים. צרו את המאזין הראשון שלכם עם "{button}", או פתחו את דף העזרה.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
  };

  const TRANSLATION$b = {
    titles: {
      settings: 'CRL-beállítások',
      languages: 'Nyelv kiválasztása',
      help: 'CRL-parancsok',
      confirm: 'Megerősítés',
      inspect: 'CRL-vizsgáló',
      listener: 'Figyelő: {name}',
      listenerCommands: 'Parancsok: {name}',
    },
    menu: {
      listening: 'Figyelés',
      listeners: 'Figyelők (ebben a sorrendben ellenőrizve)',
      noListeners: 'Még nincs figyelő. Létrehozáshoz kattintson az Új figyelő gombra.',
      noCommands: 'Még nincsenek parancsok.',
      commandsHint:
        'Ha a chatbe gépeli a parancsokat, a sorokat \\\\ jellel válassza el. @{...} vagy %{...} hivatkozásokhoz inkább a Naplóban szerkessze a képességet, mert a chat lecseréli őket, mielőtt a CRL megkapná.',
    },
    buttons: {
      back: 'Vissza',
      change: 'Módosítás',
      confirmDelete: 'Igen, törlés',
      delete: 'Törlés',
      edit: 'Szerkesztés',
      help: 'Súgó',
      inspect: 'Következő üzenet vizsgálata',
      inspectOff: 'Vizsgálat leállítása',
      new: 'Új figyelő',
      openJournal: 'Megnyitás a Naplóban',
      rebuildJournal: 'Segédanyagok újraépítése',
      rename: 'Átnevezés',
      setCommands: 'Parancsok megadása',
      settings: 'Beállítások',
      test: 'Teszt',
      enable: 'Bekapcsolás',
      disable: 'Kikapcsolás',
      menu: 'Figyelők',
      turnOn: 'Figyelés be',
      turnOff: 'Figyelés ki',
      hideReady: 'Elrejtés betöltéskor',
      allowApi: 'API-parancsok ellenőrzése',
      allowApiAll: 'Összes figyelő javítása',
      confirmAllowApi: 'Igen, módosítás',
    },
    prompts: {
      newName: 'Az új figyelő neve',
      name: 'Új név',
      target: 'Figyelő neve',
      commands: 'Parancsok – a sorokat két fordított perjellel válassza el',
      templates:
        'Dobássablonok szóközzel elválasztva – none: sablon nélkül – üres: bármelyik – a vizsgáló megmutatja egy dobás sablonját',
      types: 'Üzenettípusok szóközzel elválasztva – üres: bármelyik az api kivételével',
      text: 'Keresett szöveg – lásd a Súgó segédanyagot – üres: bármi',
      exclude: 'A figyelőt leállító szöveg – a részeket &&-vel válassza el – üres: nincs',
      regex: 'Hogyan értelmezze a szöveget',
      who: 'Beszélők vagy karakterek nevei vesszővel elválasztva – üres: bárki',
      players: 'Játékosnevek vesszővel elválasztva – üres: bárki',
      fields: 'Sablonmezők (pl. subcategory=Attack && title~sword) – üres: bármelyik',
      results: 'Dobás eredménye',
      total: 'Dobás összege (pl. 15 vagy 19-20) – lásd a Súgó segédanyagot – üres: bármennyi',
      natural: 'Natúr kockaérték (pl. 20 vagy 1-2) – üres: bármennyi',
      dice: 'Mely kockákat nézzék az ellenőrzések',
      cooldown: 'Várakozás másodpercben az újbóli aktiválás előtt – 0: nincs',
      speaker: 'Parancsok küldője',
      buttons: 'Gombok stílusa',
      hide: 'Gombok parancsainak elrejtése a játékosok elől',
    },
    choices: {
      critOrFumble: 'Kritikus vagy kritikus hiba',
    },
    values: {
      on: 'Be',
      off: 'Ki',
      none: 'Nincs',
      any: 'Bármelyik',
      allButApi: 'Bármelyik (API-parancsok nélkül)',
      plain: 'Egyszerű szöveg',
      regex: 'Reguláris kifejezés',
      diceAuto: 'Automatikus (d20, ha dobtak)',
      diceAny: 'Bármely kocka',
      seconds: '{seconds} mp',
      speaker: {
        default: 'Alapbeállítás',
        crl: 'CRL',
        roller: 'A dobó',
      },
      buttons: {
        roll20: 'Roll20 (rózsaszín)',
        crl: 'CRL (sötét)',
      },
    },
    results: {
      crit: 'Kritikus',
      fumble: 'Kritikus hiba',
      success: 'Siker',
      fail: 'Kudarc',
    },
    fields: {
      enabled: 'Bekapcsolva',
      templates: 'Dobássablonok',
      types: 'Üzenettípusok',
      text: 'Szöveg',
      exclude: 'Kizárt szöveg',
      regex: 'Szöveg típusa',
      who: 'Beszélők / karakterek',
      players: 'Játékosok',
      fields: 'Sablonmezők',
      results: 'Dobás eredménye',
      total: 'Dobás összege',
      natural: 'Natúr kocka',
      dice: 'Ellenőrzött kockák',
      cooldown: 'Várakozási idő',
      stop: 'Megállás ez után',
      speaker: 'Küldő',
      buttons: 'Gombok stílusa',
      hide: 'Gombok parancsainak elrejtése',
      commands: 'Parancsok',
    },
    settings: {
      enabled: {
        label: 'Figyelés',
        desc: 'Az összes figyelőt egyszerre be- vagy kikapcsolja.',
      },
      speaker: {
        label: 'Parancsok küldője',
        desc: 'Kinek a nevében mennek el a figyelők parancsai, ha a figyelő mást nem ír elő: a CRL, vagy az a karakter (vagy játékos), akinek az üzenete aktiválta.',
      },
      buttonStyle: {
        label: 'Gombok stílusa',
        desc: 'Hogyan nézzenek ki a figyelők parancsaiban lévő [label](!command) gombok, ha a figyelő mást nem ír elő: a Roll20 saját rózsaszínje vagy a CRL sötét stílusa.',
      },
      hideButtonCommands: {
        label: 'Gombok parancsainak elrejtése',
        desc: 'A játékosok nem látják a gomb mögötti parancsot, sem a benne lévő sebzésösszeget. A KM-nek suttogott üzenetek nem változnak.',
      },
      listenToMods: {
        label: 'Más modok figyelése',
        desc: 'Aktiválhatják-e a figyelőket más modok chatüzenetei. A CRL soha nem reagál a saját üzeneteire.',
      },
      language: {
        label: 'Nyelv',
        desc: 'A menük, üzenetek és segédanyagok nyelve.',
      },
      showReadyMessage: {
        label: 'Kész üzenet megjelenítése betöltéskor',
        desc: 'Az API-sandbox minden indulásakor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
    },
    inspect: {
      type: 'Típus',
      who: 'Beszélő',
      character: 'Karakter',
      player: 'Játékos',
      template: 'Dobássablon',
      keys: 'Üzenet tulajdonságai',
      extras: 'További üzenetadatok',
      fields: 'Sablonmezők',
      rolls: 'Dobások',
      dice: 'kockák',
      table: 'táblázat',
      target: 'van sikercélja',
      notKept: 'a lap nem tartotta meg, ezért nincs ellenőrizve',
      crit: 'kritikus',
      fumble: 'kritikus hiba',
      text: 'Szöveg (ahogy a figyelők látják)',
      raw: 'Nyers tartalom',
      listeners: 'Figyelők',
      matched: 'aktiválódna: {result}',
      reasons: {
        disabled: 'kikapcsolva',
        type: 'az üzenettípus nem egyezik',
        template: 'a dobássablon nem egyezik',
        who: 'a beszélő vagy a karakter nem egyezik',
        player: 'a játékos nem egyezik',
        field: 'a sablonmező nem egyezik',
        text: 'a szöveg nem található',
        exclude: 'kizárt szöveg található',
        roll: 'egyik dobás sem felel meg a dobásfeltételeknek',
      },
    },
    messages: {
      upgraded:
        'Frissítve az 1-es verzióról. {count} figyelő átalakítva, a parancsaik megmaradtak.',
      restored: '{count} figyelő visszaállítva a tároló karakterről.',
      adopted:
        '{count} képesség található a tároló karakteren figyelőszabályok nélkül. Kikapcsolva kerültek be; állítsa be őket a menüből.',
      removed: '{count} figyelő eltávolítva, mert a képességét törölték.',
      listeningOff: 'A figyelés ki van kapcsolva. Bekapcsoláshoz írja be: !crl on',
      readyHint:
        '{count} figyelő. Írja be a !crl parancsot a menühöz, vagy a !crl help parancsot az összes parancshoz.',
      apiSkipped:
        'A(z) „{name}” figyelő illeszkedne erre az API-parancsra, de kihagyja az API-parancsokat. Az 1-es verzió figyelői ellenőrizték őket; a 2.2.0 előtti frissítések ezt elhagyták.',
      confirmAllowApi:
        '{count} figyelő kihagyja az API-parancsokat: {names}. Mindegyik ellenőrizze az API-parancsokat, ahogy az 1-es verzió figyelői tették? A 2-es verzióban létrehozott figyelők is kihagyják az API-parancsokat, ezért csak akkor folytassa, ha mindegyiknek reagálnia kell az olyan parancsokra, mint a !splay.',
      allowApiDone: '{count} figyelő ellenőrzi most az API-parancsokat.',
      allowApiNone: 'Már minden figyelő ellenőrzi az API-parancsokat.',
      loopStopped:
        'A(z) „{name}” figyelő rövid idő alatt túl sokszor aktiválódott, valószínűleg mert a parancsai újra aktiválják, ezért kikapcsoltuk.',
      noCommands: 'A(z) „{name}” figyelőnek nincsenek futtatható parancsai.',
      tested: 'A(z) „{name}” parancsai lefutottak ({count} üzenet).',
      confirmDelete: 'Törli a(z) „{name}” figyelőt és a parancsait? Ez nem vonható vissza.',
      deleted: 'A(z) „{name}” figyelő törölve.',
      inspectOn: 'A következő chatüzenet vizsgálatának eredményét suttogásban kapja meg.',
      inspectOff: 'A vizsgáló kikapcsolva.',
      journalRebuilt: 'A(z) „{help}” és „{deck}” segédanyag újraépítve.',
    },
    errors: {
      gmOnly: 'A Customizable Roll Listener parancsait csak a KM használhatja.',
      unexpected: 'Hiba történt: {message}',
      unknownCommand: 'Ismeretlen parancs: „{command}”.',
      badOption: 'Ismeretlen opció: --{option}.',
      notFound: 'Nincs „{name}” nevű figyelő.',
      nameRequired: 'Adja meg a figyelő nevét.',
      nameInvalid: 'A(z) „{name}” név nem használható.',
      nameTaken: 'Már van „{name}” nevű figyelő.',
      badOnOff: 'A(z) „{value}” érték érvénytelen ehhez: --{option}.',
      badType: 'Ismeretlen üzenettípus(ok): {value}.',
      badRegex: 'A(z) „{term}” reguláris kifejezés érvénytelen: {error}',
      tooManyTerms: 'Egy figyelő legfeljebb {max} szövegrészt kereshet.',
      badField: 'A(z) „{term}” sablonmező-feltétel nem olvasható.',
      tooManyFields: 'Egy figyelő legfeljebb {max} sablonmezőt ellenőrizhet.',
      badResult: 'Ismeretlen dobáseredmény(ek): {value}.',
      badComparison: 'A(z) „{value}” érték érvénytelen ehhez: --{option}.',
      badDice: 'A(z) „{value}” érték érvénytelen ehhez: --dice.',
      badCooldown: 'A(z) „{value}” érték érvénytelen ehhez: --cooldown.',
      badSpeaker: 'A(z) „{value}” érték érvénytelen ehhez: --speaker.',
      badButtons: 'A(z) „{value}” érték érvénytelen ehhez: --buttons.',
      badHide: 'A(z) „{value}” érték érvénytelen ehhez: --hide.',
      buttonGone: 'Ez a gomb túl régi, már nem használható.',
      noStore: 'A tároló karaktert nem sikerült létrehozni.',
      badSetting: 'Ismeretlen beállítás: „{key}”.',
      badSettingValue: 'A(z) „{value}” érték érvénytelen ehhez: {key}.',
    },
    hints: {
      gmOnly: 'Kérje meg a KM-et, hogy állítson be figyelőket.',
      unknownCommand: 'Az összes parancsot a !crl help paranccsal láthatja.',
      badOption:
        'A lehetőségek: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name és --commands.',
      notFound: 'A figyelők listáját a !crl paranccsal láthatja.',
      nameInvalid:
        'Legfeljebb {max} karakter, ezek nélkül: | { } [ ] \\ @ % # ? ~ vagy "--", és nem kezdődhet "-" jellel.',
      badOnOff: 'Használja: on vagy off.',
      badField:
        'Adjon meg egy mezőnevet, majd = (egyenlő), != (nem egyenlő), ~ (tartalmazza) vagy !~ (nem tartalmazza), majd az értéket, pl. subcategory=Attack. A vizsgáló megmutatja egy dobás mezőit.',
      badType: 'Az üzenettípusok a következők: {types}.',
      badResult: 'Használja: crit, fumble, success vagy fail.',
      badComparison:
        'Adjon meg számot, összehasonlítást (pl. >=15 vagy <3) vagy tartományt (pl. 19-20).',
      badDice: 'Használja: auto, any vagy egy kockaméret, pl. 20 vagy d20.',
      badCooldown: 'Adjon meg egész számú másodpercet 0 és 3600 között.',
      badSpeaker: 'Használja: default, crl vagy roller.',
      badButtons: 'Használja: default, roll20 vagy crl.',
      badHide: 'Használja: default, on vagy off.',
      buttonGone:
        'A CRL az utolsó {count} rejtett gombot őrzi meg. Dobjon újra, hogy új gombot kapjon.',
      badSetting: 'A beállítások a következők: {keys}.',
      noStore: 'Nézze meg a hibákat az API-konzolon, majd indítsa újra a sandboxot.',
    },
    help: {
      menu: 'A figyelők listájának megjelenítése.',
      new: 'Figyelő létrehozása. Opciók rögtön megadhatók.',
      show: 'Egy figyelő és beállításai megjelenítése, módosítógombokkal.',
      edit: 'Figyelő módosítása. Szűrő törléséhez hagyja üresen (vagy írjon -).',
      commands:
        'Egy figyelő parancsainak cseréje. A --commands utáni teljes szöveg parancs lesz, ezért ez legyen az utolsó.',
      enable: 'Figyelő be- vagy kikapcsolása.',
      move: 'Figyelő előbbre vagy hátrébb helyezése az ellenőrzési sorrendben.',
      test: 'Egy figyelő parancsainak futtatása most, mintha natúr 20-at dobtak volna.',
      delete: 'Figyelő és parancsainak törlése (előbb rákérdez).',
      allowApi:
        'Minden API-parancsokat kihagyó figyelő ellenőrizze őket, ahogy az 1-es verzió figyelői (előbb rákérdez).',
      inspect:
        'A következő chatüzenet részletezése suttogásban, és hogy mely figyelőket aktiválná.',
      inspectOff: 'A vizsgálandó üzenetre várakozás leállítása.',
      onOff: 'Az összes figyelés be- vagy kikapcsolása.',
      config: 'A globális beállítások megjelenítése vagy módosítása.',
      journal: 'A Súgó és a Parancspult segédanyag újraépítése.',
      help: 'Ez a lista.',
      optionsTitle: 'Opciók',
      options:
        'Opciók: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name és --commands. Az azonosítók helyett nevek is használhatók.',
      placeholders:
        'A parancsok a következőket használhatják: ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} és ${field:name}.',
      handouts:
        'A(z) „{help}” segédanyag mindent elmagyaráz; a(z) „{deck}” segédanyagon gombok vannak.',
    },
    store: {
      bio: 'Ez a karakter a Customizable Roll Listener modhoz tartozik. Minden képesség egy figyelő: a képesség a futtatandó parancsokat, a leírása a figyelő szabályait tartalmazza.',
      bioHelp:
        'A parancsokat itt szerkesztheti. A szabályokat a !crl paranccsal vagy a Parancspult segédanyagból módosíthatja. Egy képesség törlése a figyelőjét is törli.',
    },
    deck: {
      subtitle: 'Parancspult',
      listeners: 'Figyelők',
      listenersDesc: 'Figyelők megtekintése, létrehozása, módosítása és tesztelése.',
      listening: 'Figyelés',
      listeningDesc: 'Az összes figyelő be- vagy kikapcsolása egyszerre.',
      tools: 'Eszközök',
      toolsDesc:
        'Chatüzenet vizsgálata, beállítások módosítása, segédanyagok újraépítése vagy a súgó olvasása.',
      footer: 'Minden parancs csak a KM számára érhető el. Részletek a(z) „{help}” segédanyagban.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Halld a kockát, halld a kalandot',
      footer: 'Minden parancs gombja a(z) „{deck}” segédanyagban található.',
      overview: {
        heading: 'Áttekintés',
        body: 'A Customizable Roll Listener (CRL) figyeli a chatet, és az Ön által választott parancsokat futtatja, ha egy üzenet megfelel egy figyelőnek. A figyelő vizsgálhatja a dobássablont, a szöveget, az üzenet küldőjét és a benne lévő dobásokat: kritikus találatokat, kritikus hibákat, sikereket, kudarcokat, összegeket és natúr kockaértékeket. Parancs bármi lehet, amit a chatbe beírhat, más modok parancsait is beleértve, így a CRL hangokat játszhat le, dobótáblázatokon dobhat, emote-okat küldhet, állapotjelzőket tehet fel és még sok mást.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Írja be a chatbe: !crl (vagy kattintson a Figyelők gombra a Parancspult segédanyagban).',
          'Kattintson az Új figyelő gombra, és adjon neki nevet, például Kritikus hang.',
          'Kattintson a Módosítás gombra a Dobás eredménye mellett, és válassza a Kritikus lehetőséget.',
          'Kattintson a Parancsok megadása gombra, és adja meg, mit futtasson, például !roll20AM --audio,play|Crit.',
          'Kattintson a Teszt gombra a parancsok kipróbálásához, majd dobjon egy támadást. Ha nem aktiválódik, használja a Következő üzenet vizsgálata gombot.',
        ],
      },
      examples: {
        heading: 'Példák',
        points: [
          'Hang minden kritikus találatra, bármely lapról: --results crit',
          'Kritikushiba-táblázat natúr 1-re a D&D 5e 2014 támadássablonjában: --templates atkdmg atk --natural 1',
          'Reagálás egy dobótáblázat eredményére: --text Harc',
          'Csak egy karakternek: --who Alice',
          'Legalább 20-as összeg egy „Erő” dobás első beágyazott dobásán: --text Erő && ## --total >=20',
        ],
        code: [
          '!crl new Kritikus hang --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Kritikus hiba --natural 1 --dice 20 --commands /em kritikus hibát dobott! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrátor --results crit fumble --speaker crl --commands /desc ${who} dobása: ${result}!',
        ],
      },
      matching: {
        heading: 'Mit ellenőriz egy figyelő',
        points: [
          'Egy figyelő akkor aktiválódik, ha minden szűrője egyezik. Az üres szűrő mindenre illeszkedik.',
          'Dobássablonok: a sablon neve, például atkdmg vagy simple. A „none” a sablon nélküli üzenetekre illeszkedik. Több név esetén bármelyik megfelel.',
          'Üzenettípusok: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon lapok) és api. Ha üres, az api-parancsok kivételével minden típust ellenőriz.',
          'Szöveg: egy vagy több szövegrész &&-vel elválasztva, amelyeknek mind szerepelniük kell. A kis- és nagybetű nem számít. A szöveget a dobásösszegekben és a dobótáblázat-eredményekben is keresi, valamint az üzenet nyers tartalmában, amelyet a vizsgáló a Nyers tartalom alatt mutat: Beacon-kártyánál ez a kártya HTML-je.',
          'A ## a szövegben egy beágyazott dobást jelöl; ilyenkor a dobásellenőrzések csak az ott talált dobásokat nézik. ## nélkül az üzenet minden dobását ellenőrzi.',
          'A szöveg egyszerű szöveg helyett reguláris kifejezés is lehet (--regex on).',
          'Kizárt szöveg: &&-vel elválasztott szövegrészek, amelyek leállítják a figyelőt, ha bármelyikük szerepel, például --text sword --exclude dagger. Ugyanúgy keresi őket, mint a szöveget, és --regex on esetén reguláris kifejezésként olvassa.',
          'Beszélők / karakterek: a chatben megjelenő név, vagy a karakter neve a dobássablonban. Játékosok: a játékos megjelenített neve.',
          'Sablonmezők: feltételek a vizsgáló által listázott mezőkre, pl. subcategory=Attack vagy title~sword, &&-vel elválasztva. Az = és a != a teljes értéket hasonlítja össze, a ~ és a !~ szöveget keres benne, a kis- és nagybetű nem számít. A hiányzó mező üresnek számít. Ezt használja --text helyett, ha egy mezőre gondol, mert a --text egy Beacon-kártya rejtett HTML-jében is keres.',
        ],
      },
      templates: {
        heading: 'Dobássablonok nevei',
        points: [
          'A dobássablon az az elrendezés, amelyet egy lap a dobáskártyáihoz használ. A neve a makróban a template: utáni rész, tehát a &{template:atkdmg} az atkdmg sablon. Minden lapnak saját sablonnevei vannak.',
          'A név megtalálásának leggyorsabb módja: kattintson a Következő üzenet vizsgálata gombra, dobjon a lapról, és olvassa el a Dobássablon sort abban, amit a CRL visszasúg.',
          'A nevet egy lapgomb makrójában vagy a lap GitHubon lévő forráskódjában is megtalálja, ahol minden sablon egy <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Gyakori lapok sablonjai:',
        ],
        colSheet: 'Lap',
        colNames: 'Sablonnevek',
        anyGame: 'Bármely játék (beépített)',
        links: 'Bővebben a dobássablonokról:',
        builtIn: 'Roll20: beépített dobássablonok',
        dnd5e2014: 'Roll20: D&D 5e (2014) dobássablonok',
        sheets: 'Roll20 karakterlapok forráskódja',
      },
      rolls: {
        heading: 'Dobásellenőrzések',
        points: [
          'Dobás eredménye: kritikus (a kocka legnagyobb értéke vagy a cs tartomány), kritikus hiba (1-es vagy a cf tartomány), siker (legalább egy kocka eléri a dobásba írt célt, pl. 1d20>15 vagy az 5d6>4 kockakészlet), kudarc (céllal rendelkező dobás siker nélkül). Több eredmény esetén bármelyik megfelel.',
          'A siker és a kudarc csak olyan dobásoknál működik, amelyek saját célt tartalmaznak. A D&D-lapok támadásai, mentődobásai és képességpróbái egyszerű dobások, pl. 1d20+5, mert a lap nem ismeri az AC-t vagy a DC-t, így sosem számítanak sikernek vagy kudarcnak. Ha arra szeretne reagálni, hogy a dobás eléri az AC-t vagy a DC-t, használja a Dobás összege beállítást, pl. >=15.',
          'Dobás összege: szám, összehasonlítás (pl. >=15) vagy tartomány (pl. 19-20).',
          'Natúr kocka: az érték, amelyre a kocka esett, pl. 20 vagy <=2.',
          'Ellenőrzött kockák: az Automatikus csak a d20-akat nézi, ha dobtak ilyet, így a maximumot dobó sebzéskockák nem számítanak kritikusnak. Ezen a Bármely kocka vagy egy méret (pl. d100) választásával változtathat.',
          'Az eldobott kockák (előny és hátrány) és az újradobott kockák nem számítanak.',
          'A D&D 5E by Roll20 (2014) lap mindig két d20-szal dob (r1 és r2). A CRL azt ellenőrzi, amelyiket a lap megtartja: normál dobásnál az r1-et, előnnyel a nagyobbat, hátránnyal a kisebbet. Ha a lap úgy van beállítva, hogy mindig előnnyel dobjon, mindkettőt mutatja, és a játékos választ, ezért a CRL mindkettőt ellenőrzi. Az a figyelő, amelynek szövegében r2=## szerepel, továbbra is az r2-t ellenőrzi.',
          'Egy figyelő akkor aktiválódik, ha legalább egy dobás minden dobásellenőrzésnek megfelel.',
        ],
      },
      commands: {
        heading: 'Chatparancsok',
        intro:
          'Minden parancs csak a KM számára érhető el. A figyelőre a nevével vagy az azonosítójával hivatkozhat.',
        mods: 'Más modok, például a ScriptCards is küldhetik ezeket a parancsokat. Válaszaikat a KM kapja meg suttogásban.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      options: {
        heading: 'Figyelőopciók',
        intro:
          'Ezeket a !crl new vagy a !crl edit után adhatja meg. Szűrő törléséhez hagyja üresen, vagy írjon -. A --commands legyen az utolsó.',
        colOption: 'Opció',
        colDesc: 'Jelentés',
        templates:
          'Dobássablonok nevei szóközzel elválasztva. none = nincs sablon. Lásd fent: Dobássablonok nevei.',
        types: 'Üzenettípusok szóközzel elválasztva: {types}.',
        text: 'Keresett szöveg. A részeket &&-vel válassza el. A ## beágyazott dobást jelöl.',
        exclude:
          'Szöveg, amely leállítja a figyelőt: ha bármelyik rész szerepel, nem aktiválódik. A részeket &&-vel válassza el. Ugyanúgy keresi, mint a --text opciót.',
        regex: 'on: a szöveg reguláris kifejezés, off: egyszerű szöveg.',
        who: 'Beszélők vagy karakterek nevei vesszővel elválasztva.',
        players: 'Játékosok megjelenített nevei vesszővel elválasztva.',
        fields:
          'Sablonmező-feltételek &&-vel elválasztva: name=value (egyenlő), name!=value (nem egyenlő), name~text (tartalmazza), name!~text (nem tartalmazza). --regex on esetén a ~ reguláris kifejezést olvas.',
        results:
          'crit, fumble, success és/vagy fail. A success és a fail csak akkor működik, ha a dobásban van cél, pl. 1d20>15.',
        total: 'Dobás összege: 15, >=15, <5 vagy 19-20.',
        natural: 'Natúr kockaérték: 20, <=2 vagy 19-20.',
        dice: 'auto, any vagy egy kockaméret, pl. 20.',
        cooldown: 'Ennyi másodperc után aktiválódhat újra a figyelő.',
        stop: 'on: ha ez a figyelő aktiválódik, a későbbieket már nem ellenőrzi.',
        speaker: 'default, crl vagy roller.',
        buttons:
          'A [label](!command) gombok kinézete: default, roll20 (rózsaszín) vagy crl (sötét).',
        hide: 'on: elrejti a játékosok elől a gombok mögötti parancsokat, off: láthatók maradnak, vagy default.',
        enabled: 'on vagy off.',
        name: 'Átnevezi a figyelőt.',
        commands: 'A futtatandó parancsok. A sorokat \\\\ jellel válassza el.',
      },
      placeholders: {
        heading: 'Helyőrzők',
        intro: 'Ezek a figyelő parancsaiban lecserélődnek, amikor a figyelő aktiválódik.',
        colName: 'Helyőrző',
        colDesc: 'Mire cserélődik',
        who: 'A chatben megjelenő név.',
        character: 'A karakter neve a dobássablonból, vagy a chatben megjelenő név.',
        characterid:
          'A dobó karakter azonosítója, arra az esetre, ha több karakternek azonos a neve. Üres, ha a lap csak nevet ad meg, és az több karaktert is jelenthet.',
        player: 'A játékos megjelenített neve.',
        playerid: 'A dobó játékos azonosítója. Üres, ha a dobást egy másik mod végezte.',
        rollid:
          'Egy kód, amely a figyelő minden aktiválódásakor új, és a figyelő összes parancsában azonos. A SmartAoE ennek segítségével csak az első kattintást fogadja el.',
        template: 'A dobássablon neve.',
        total: 'Az egyező dobás (vagy az első dobás) összege.',
        natural: 'Annak a dobásnak a natúr d20-a (vagy első kockája).',
        result: 'crit, fumble, success vagy fail, ha a figyelő ilyet keresett.',
        expression: 'A dobáskifejezés, pl. 1d20+5.',
        table: 'Annak a dobásnak a dobótáblázat-eredményei.',
        listener: 'A figyelő neve.',
        field:
          'Egy dobássablon-mező, pl. ${field:rname} (a beágyazott dobások az összegükkel jelennek meg).',
      },
      running: {
        heading: 'Hogyan futnak a parancsok',
        points: [
          'Minden sor külön chatüzenetként megy el, kivéve a több sorra kiterjedő {{ … }} blokkot (dobássablon vagy ScriptCards-szkript), amely egyben marad.',
          'A parancsok a CRL vagy a dobó karakter nevében mennek el, a figyelő vagy a beállítások szerint. Más modok a CRL által küldött parancsokat az API-tól érkezőnek látják.',
          'A parancsokban használhatók beágyazott dobások, dobássablonok, @{Character|attribute} és %{Character|ability}. A kijelölt tokenre mutató hivatkozások (@{selected|…}) és a lekérdezések (?{…}) nem működnek, mert nincs kitől kérdezni.',
          'A gombok formája [label](!command). A Gombok stílusa beállítás a Roll20 rózsaszínjével vagy a CRL sötét stílusával jeleníti meg őket.',
          'A Gombok parancsainak elrejtése beállítással a játékosok nem olvashatják el, mit csinál egy gomb: a gombban csak egy kód van, a parancsot a CRL őrzi. A felirat továbbra is látszik, ezért ne tegye bele a ${total} helyőrzőt, ha az összeget titokban tartaná. A lap saját dobása nem változik. A lekérdezések, a @{selected|…} és a @{target|…} továbbra is működnek a parancsban, ha a @ helyett &#64;, a ? helyett pedig &#63; szerepel.',
          'A rejtett parancsot maga a CRL küldi el, ezért más modok az API-tól érkezőnek látják, nem a játékostól. A SmartAoE használatához adja hozzá ezt: --selectedID|${characterid} --playerID|${playerid}.',
          'Ha a játékos és a KM is kap egy-egy gombot, mindkettő működik. A SmartAoE 1.5.0 vagy újabb verziójához adja hozzá mindkettőhöz ezt: --once|${rollid}. Az első kattintás elhelyezi az effektet, aki pedig később kattint, értesítést kap, hogy a gomb már nem használható.',
          'Ha a dobó játékos KM, a neki szóló suttogás elmarad, ha egy gm címzettnek szóló suttogás ugyanazt tartalmazza, vagy ugyanazok a gombok vannak benne.',
          'A figyelők ellenőrzése sorrendben történik. A Megállás ez után beállítású figyelő megakadályozza, hogy a későbbi figyelők ugyanarra az üzenetre aktiválódjanak.',
          'A várakozási idő alatt a figyelő ennyi másodpercig nem aktiválódhat újra.',
          'A CRL figyelmen kívül hagyja a saját üzeneteit. Ha egy figyelő mégis több mint 20-szor aktiválódik 10 másodpercen belül, a CRL kikapcsolja, és értesíti a KM-et.',
        ],
      },
      inspector: {
        heading: 'A vizsgáló',
        points: [
          'Kattintson a Következő üzenet vizsgálata gombra, majd dobjon. A CRL visszasúgja, mit látott: az üzenet típusát, a beszélőt, a karaktert, a sablont és a mezőit, minden dobást a kockáival, a szöveget, amelyben a figyelők keresnek, a nyers tartalmat (az üzenetet úgy, ahogy a Roll20 elküldte, rövidített beágyazott képekkel; a --text ebben is keres), és hogy az egyes figyelők miért aktiválódtak vagy miért nem.',
          'Ezzel megtalálhatja egy lap sablonnevét, vagy megnézheti, mit küld egy Beacon lap (például a D&D 2024).',
          'A Beacon lapok dobássablonok helyett dobáskártyákat küldenek. A CRL ezeket is beolvassa: a sablon a kártya első osztálya (D&D 2024 esetén dnd-2024), a karakter, a cím (pl. Dexterity Check) és a subcategory mezők lesznek, a lebontás minden dobása pedig dobásnak számít, így a kritikus, kritikus hiba, összeg és natúr ellenőrzések működnek.',
        ],
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'Ezeket a !crl config paranccsal vagy a Beállítások gombbal módosíthatja. Néhány a mod One-Click beállításai között is megadható.',
        colKey: 'Beállítás',
        colName: 'Név',
        colDesc: 'Leírás',
      },
      storage: {
        heading: 'Hol tárolódnak a figyelők',
        body: 'Minden figyelő egy képesség az archivált „{character}” karakteren. A képesség tartalmazza a parancsokat, így a Naplóban a teljes makrószerkesztővel szerkesztheti őket. A leírása tartalmazza a figyelő szabályait, így a figyelők a játék másolását is túlélik. Egy képesség törlése a figyelőjét is törli; a kézzel hozzáadott képesség kikapcsolva jelenik meg a menüben.',
      },
      upgrading: {
        heading: 'Frissítés az 1-es verzióról',
        points: [
          'Az 1-es verzió figyelői az első indításkor átalakulnak, és megtartják a parancsaikat.',
          'A csak egyszerű karaktereket tartalmazó szöveg egyszerű szöveg lesz, és már nem számít benne a kis- és nagybetű. A reguláris kifejezések jeleit használó szöveg reguláris kifejezés marad.',
          'A dobáseredményt figyelő, de ## nélküli figyelők korábban „not parseable” hibával elbuktak; most az üzenet minden dobását ellenőrzik.',
          'A kudarc mostantól siker nélküli céldobást jelent; a pontosan a célt elérő dobás siker.',
          'Az 1-es verzió minden üzenetet ellenőrzött, az olyan API-parancsokat is, mint a !splay fireballsound, ezért az átalakított figyelők minden üzenettípust ellenőriznek. A 2.0.0–2.1.0 verziók által frissített figyelők kihagyják az API-parancsokat; amikor egy ilyen először illeszkedett volna egy API-parancsra, a CRL egy javító gombot suttog a KM-nek.',
          'Az összes frissített figyelő egyszerre javításához írja be: !crl allowapi. Felsorolja az API-parancsokat kihagyó figyelőket, és rákérdez, mielőtt módosítja őket.',
          'Az 1-es verzió parancsai továbbra is működnek:',
        ],
        colV1: '1-es verzió',
        colV2: '2-es verzió',
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Semmi sem történik: ellenőrizze, hogy a Figyelés és a figyelő is be van-e kapcsolva, majd a vizsgálóval nézze meg, melyik szűrő nem egyezik.',
          'Egy lap dobásait nem ismeri fel: vizsgáljon meg egyet; az ott látható sablonnév és mezők alapján szűrhet.',
          'A Beacon lapokhoz (például D&D 2024) az Experimental Mod sandbox kell, hogy a modok lássák a dobásaikat.',
          'A @{…} és %{…} hivatkozások elvesznek, ha a parancsot a !crl után gépeli be; helyette a Naplóban szerkessze a képességet.',
          'A sebzéskockák kritikusnak számítanak: állítsa az Ellenőrzött kockák értékét d20-ra.',
          'A hibák „Customizable Roll Listener” előtaggal kerülnek az API-konzolra.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'Nyelvet a !crl config language paranccsal vagy a Language One-Click opcióval választhat. Támogatott nyelvek:',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját nyelvén',
        switch: 'Kattintson egy kódra az adott nyelvre váltáshoz.',
      },
      credits: {
        heading: 'Köszönetnyilvánítás',
        original: 'Az eredeti modot készítette',
        maintainer: 'A 2-es verziót készítette',
        support: 'Problémákat a Roll20 fórumain vagy a GitHub-tárolóban jelezhet.',
        wiki: 'Az 1-es verzió wikioldala',
      },
    },
    welcome: {
      body: 'A **Customizable Roll Listener {version}** telepítve van. Chatparancsokat futtat, amikor egy illeszkedő dobás vagy üzenet jelenik meg a chatben. Az első figyelőt a(z) {button} gombbal hozhatja létre, vagy nyissa meg a Súgó segédanyagot.',
    },
    ready: {
      body: 'A **Customizable Roll Listener {version}** készen áll.',
      hint: 'Ha az API-sandbox minden indulásakor szeretne egy rövid kész-kártyát látni, kapcsolja be a Beállításokban ezt: „{setting}”.',
    },
  };

  const TRANSLATION$a = {
    titles: {
      settings: 'Impostazioni CRL',
      languages: 'Scegli una lingua',
      help: 'Comandi CRL',
      confirm: 'Conferma',
      inspect: 'Ispettore CRL',
      listener: 'Listener «{name}»',
      listenerCommands: 'Comandi: {name}',
    },
    menu: {
      listening: 'Ascolto',
      listeners: "Listener (controllati in quest'ordine)",
      noListeners: 'Ancora nessun listener. Fai clic su Nuovo listener per crearne uno.',
      noCommands: 'Ancora nessun comando.',
      commandsHint:
        "Separa le righe con \\\\ quando scrivi i comandi in chat. Per i riferimenti @{...} o %{...} modifica invece l'abilità nel Diario, perché la chat li sostituisce prima che CRL li veda.",
    },
    buttons: {
      back: 'Indietro',
      change: 'Cambia',
      confirmDelete: 'Sì, elimina',
      delete: 'Elimina',
      edit: 'Modifica',
      help: 'Aiuto',
      inspect: 'Ispeziona prossimo messaggio',
      inspectOff: 'Smetti di ispezionare',
      new: 'Nuovo listener',
      openJournal: 'Apri nel Diario',
      rebuildJournal: 'Ricrea dispense',
      rename: 'Rinomina',
      setCommands: 'Imposta comandi',
      settings: 'Impostazioni',
      test: 'Prova',
      enable: 'Attiva',
      disable: 'Disattiva',
      menu: 'Listener',
      turnOn: 'Ascolto attivo',
      turnOff: 'Ascolto disattivato',
      hideReady: 'Nascondi al caricamento',
      allowApi: 'Controlla i comandi API',
      allowApiAll: 'Correggi tutti i listener',
      confirmAllowApi: 'Sì, modificali',
    },
    prompts: {
      newName: 'Nome del nuovo listener',
      name: 'Nuovo nome',
      target: 'Nome del listener',
      commands: 'Comandi - separa le righe con due barre rovesciate',
      templates:
        'Template di tiro separati da spazi - none per nessun template - vuoto per qualsiasi - Ispeziona mostra il template di un tiro',
      types: 'Tipi di messaggio separati da spazi - vuoto per tutti tranne api',
      text: 'Testo da cercare - vedi la dispensa Help - vuoto per qualsiasi',
      exclude: 'Testo che ferma il listener - separa i frammenti con && - vuoto per nessuno',
      regex: 'Come leggere il testo',
      who: 'Nomi di mittenti o personaggi separati da virgole - vuoto per chiunque',
      players: 'Nomi dei giocatori separati da virgole - vuoto per chiunque',
      fields: 'Campi del template come subcategory=Attack && title~sword - vuoto per qualsiasi',
      results: 'Risultato del tiro',
      total: 'Totale del tiro come 15 o 19-20 - vedi la dispensa Help - vuoto per qualsiasi',
      natural: 'Risultato naturale del dado come 20 o 1-2 - vuoto per qualsiasi',
      dice: 'Quali dadi esaminano i controlli',
      cooldown: 'Secondi di attesa prima di attivarsi di nuovo - 0 per nessuna attesa',
      speaker: 'Invia i comandi come',
      buttons: 'Stile dei pulsanti',
      hide: 'Nascondi ai giocatori i comandi dei pulsanti',
    },
    choices: {
      critOrFumble: 'Critico o fallimento critico',
    },
    values: {
      on: 'Attivato',
      off: 'Disattivato',
      none: 'Nessuno',
      any: 'Qualsiasi',
      allButApi: 'Qualsiasi (non comandi API)',
      plain: 'Testo semplice',
      regex: 'Espressione regolare',
      diceAuto: 'Auto (d20 se tirati)',
      diceAny: 'Qualsiasi dado',
      seconds: '{seconds} s',
      speaker: {
        default: 'Impostazione predefinita',
        crl: 'CRL',
        roller: 'Chi ha tirato',
      },
      buttons: {
        roll20: 'Roll20 (rosa)',
        crl: 'CRL (scuro)',
      },
    },
    results: {
      crit: 'Critico',
      fumble: 'Fallimento critico',
      success: 'Successo',
      fail: 'Fallimento',
    },
    fields: {
      enabled: 'Attivo',
      templates: 'Template di tiro',
      types: 'Tipi di messaggio',
      text: 'Testo',
      exclude: 'Testo escluso',
      regex: 'Il testo è',
      who: 'Mittenti / personaggi',
      players: 'Giocatori',
      fields: 'Campi del template',
      results: 'Risultato del tiro',
      total: 'Totale del tiro',
      natural: 'Dado naturale',
      dice: 'Dadi controllati',
      cooldown: 'Tempo di ricarica',
      stop: 'Fermati dopo questo',
      speaker: 'Invia come',
      buttons: 'Stile dei pulsanti',
      hide: 'Nascondi i comandi dei pulsanti',
      commands: 'Comandi',
    },
    settings: {
      enabled: {
        label: 'Ascolto',
        desc: 'Attiva o disattiva tutti i listener insieme.',
      },
      speaker: {
        label: 'Invia i comandi come',
        desc: 'A nome di chi vengono inviati i comandi dei listener, se il listener non indica altro: CRL, oppure il personaggio (o giocatore) il cui messaggio lo ha attivato.',
      },
      buttonStyle: {
        label: 'Stile dei pulsanti',
        desc: "L'aspetto dei pulsanti [label](!command) nei comandi dei listener, se il listener non indica altro: il rosa di Roll20 o lo stile scuro di CRL.",
      },
      hideButtonCommands: {
        label: 'Nascondi i comandi dei pulsanti',
        desc: 'Nasconde ai giocatori il comando di un pulsante e gli eventuali totali dei danni che contiene. I sussurri al GM non cambiano.',
      },
      listenToMods: {
        label: 'Ascolta gli altri mod',
        desc: 'Se i messaggi in chat inviati da altri mod possono attivare i listener. CRL non reagisce mai ai propri messaggi.',
      },
      language: {
        label: 'Lingua',
        desc: 'Lingua di menu, messaggi e dispense.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio «pronto» al caricamento',
        desc: "Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
      },
    },
    inspect: {
      type: 'Tipo',
      who: 'Mittente',
      character: 'Personaggio',
      player: 'Giocatore',
      template: 'Template di tiro',
      keys: 'Proprietà del messaggio',
      extras: 'Dati extra del messaggio',
      fields: 'Campi del template',
      rolls: 'Tiri',
      dice: 'dadi',
      table: 'tabella',
      target: 'ha una soglia di successo',
      notKept: 'non tenuto dalla scheda, quindi non controllato',
      crit: 'critico',
      fumble: 'fallimento critico',
      text: 'Testo (come lo leggono i listener)',
      raw: 'Contenuto grezzo',
      listeners: 'Listener',
      matched: 'attiverebbe {result}',
      reasons: {
        disabled: 'disattivato',
        type: 'il tipo di messaggio non corrisponde',
        template: 'il template di tiro non corrisponde',
        who: 'il mittente o il personaggio non corrisponde',
        player: 'il giocatore non corrisponde',
        field: 'il campo del template non corrisponde',
        text: 'testo non trovato',
        exclude: 'testo escluso trovato',
        roll: 'nessun tiro soddisfa le condizioni sui tiri',
      },
    },
    messages: {
      upgraded: 'Aggiornato dalla versione 1. {count} listener convertiti, con i loro comandi.',
      restored: 'Ripristinati {count} listener dal personaggio di archivio.',
      adopted:
        'Trovate {count} abilità sul personaggio di archivio senza regole di listener. Sono state aggiunte disattivate; configurale dal menu.',
      removed: 'Rimossi {count} listener la cui abilità è stata eliminata.',
      listeningOff: "L'ascolto è disattivato. Digita !crl on per attivarlo.",
      readyHint: "{count} listener. Digita !crl per il menu o !crl help per l'elenco dei comandi.",
      apiSkipped:
        'Il listener "{name}" corrisponderebbe a questo comando API, ma salta i comandi API. I listener della versione 1 li controllavano; gli aggiornamenti precedenti alla 2.2.0 lo hanno perso.',
      confirmAllowApi:
        '{count} listener saltano i comandi API: {names}. Far controllare a tutti i comandi API, come facevano i listener della versione 1? Anche i listener creati nella versione 2 saltano i comandi API, quindi continua solo se ognuno di questi deve reagire a comandi come !splay.',
      allowApiDone: '{count} listener ora controllano i comandi API.',
      allowApiNone: 'Tutti i listener controllano già i comandi API.',
      loopStopped:
        'Il listener "{name}" si è attivato troppe volte in poco tempo, probabilmente perché i suoi comandi lo riattivano, quindi è stato disattivato.',
      noCommands: 'Il listener "{name}" non ha comandi da eseguire.',
      tested: 'Eseguiti i comandi di "{name}" ({count} messaggio/i).',
      confirmDelete:
        'Eliminare il listener "{name}" e i suoi comandi? L\'operazione non può essere annullata.',
      deleted: 'Listener "{name}" eliminato.',
      inspectOn:
        'Il prossimo messaggio in chat verrà ispezionato e il risultato ti verrà sussurrato.',
      inspectOff: "L'ispettore è stato disattivato.",
      journalRebuilt: 'Dispense "{help}" e "{deck}" ricreate.',
    },
    errors: {
      gmOnly: 'Solo un GM può usare i comandi di Customizable Roll Listener.',
      unexpected: 'Qualcosa è andato storto: {message}',
      unknownCommand: 'Comando sconosciuto "{command}".',
      badOption: 'Opzione sconosciuta --{option}.',
      notFound: 'Non esiste nessun listener chiamato "{name}".',
      nameRequired: 'Indica il nome di un listener.',
      nameInvalid: 'Il nome "{name}" non può essere usato.',
      nameTaken: 'Esiste già un listener chiamato "{name}".',
      badOnOff: 'Il valore "{value}" non è valido per --{option}.',
      badType: 'Tipi di messaggio sconosciuti: {value}.',
      badRegex: 'L\'espressione regolare "{term}" non è valida: {error}',
      tooManyTerms: 'Un listener può cercare al massimo {max} frammenti di testo.',
      badField: 'La condizione sul campo del template "{term}" non può essere letta.',
      tooManyFields: 'Un listener può controllare al massimo {max} campi del template.',
      badResult: 'Risultati del tiro sconosciuti: {value}.',
      badComparison: 'Il valore "{value}" non è valido per --{option}.',
      badDice: 'Il valore "{value}" non è valido per --dice.',
      badCooldown: 'Il valore "{value}" non è valido per --cooldown.',
      badSpeaker: 'Il valore "{value}" non è valido per --speaker.',
      badButtons: 'Il valore "{value}" non è valido per --buttons.',
      badHide: 'Il valore "{value}" non è valido per --hide.',
      buttonGone: 'Questo pulsante è troppo vecchio per essere usato.',
      noStore: 'Impossibile creare il personaggio di archivio.',
      badSetting: 'Impostazione sconosciuta "{key}".',
      badSettingValue: 'Il valore "{value}" non è valido per {key}.',
    },
    hints: {
      gmOnly: 'Chiedi al tuo GM di configurare i listener per te.',
      unknownCommand: 'Digita !crl help per vedere tutti i comandi.',
      badOption:
        'Le opzioni sono --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands.',
      notFound: "Digita !crl per vedere l'elenco dei listener.",
      nameInvalid:
        'Usa al massimo {max} caratteri, senza questi: | { } [ ] \\ @ % # ? ~ o "--", e non iniziare con "-".',
      badOnOff: 'Usa on o off.',
      badField:
        'Usa un nome di campo, poi = (è), != (non è), ~ (contiene) o !~ (non contiene), poi il valore, ad esempio subcategory=Attack. Ispeziona mostra i campi di un tiro.',
      badType: 'I tipi di messaggio sono: {types}.',
      badResult: 'Usa crit, fumble, success o fail.',
      badComparison: 'Usa un numero, un confronto come >=15 o <3, o un intervallo come 19-20.',
      badDice: 'Usa auto, any o una dimensione di dado come 20 o d20.',
      badCooldown: 'Usa un numero intero di secondi da 0 a 3600.',
      badSpeaker: 'Usa default, crl o roller.',
      badButtons: 'Usa default, roll20 o crl.',
      badHide: 'Usa default, on o off.',
      buttonGone:
        'CRL conserva gli ultimi {count} pulsanti nascosti. Ripeti il tiro per averne uno nuovo.',
      badSetting: 'Le impostazioni sono: {keys}.',
      noStore: 'Controlla gli errori nella console API, poi riavvia la sandbox.',
    },
    help: {
      menu: "Mostra l'elenco dei listener.",
      new: 'Crea un listener. Le opzioni si possono aggiungere subito.',
      show: 'Mostra un listener e le sue impostazioni, con pulsanti per modificarle.',
      edit: 'Modifica un listener. Lascia un filtro vuoto (o usa -) per cancellarlo.',
      commands:
        'Sostituisci i comandi di un listener. Viene usato tutto ciò che segue --commands, quindi mettilo per ultimo.',
      enable: 'Attiva o disattiva un listener.',
      move: "Sposta un listener prima o dopo nell'ordine in cui vengono controllati i listener.",
      test: 'Esegui subito i comandi di un listener, come se fosse uscito un 20 naturale.',
      delete: 'Elimina un listener e i suoi comandi (chiede conferma).',
      allowApi:
        'Fa controllare i comandi API a ogni listener che li salta, come i listener della versione 1 (chiede conferma).',
      inspect: "Sussurra un'analisi del prossimo messaggio in chat e quali listener attiverebbe.",
      inspectOff: 'Smetti di attendere un messaggio da ispezionare.',
      onOff: "Attiva o disattiva tutto l'ascolto.",
      config: 'Mostra o modifica le impostazioni globali.',
      journal: 'Ricrea le dispense Help e Command Deck.',
      help: 'Mostra questo elenco.',
      optionsTitle: 'Opzioni',
      options:
        'Opzioni: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands. Si possono usare i nomi al posto degli ID.',
      placeholders:
        'I comandi possono usare ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} e ${field:name}.',
      handouts: 'La dispensa "{help}" spiega tutto; la dispensa "{deck}" ha i pulsanti.',
    },
    store: {
      bio: "Questo personaggio appartiene al mod Customizable Roll Listener. Ogni abilità è un listener: l'abilità contiene i comandi da eseguire e la sua descrizione contiene le regole del listener.",
      bioHelp:
        "Puoi modificare i comandi qui. Cambia le regole con !crl o dalla dispensa Command Deck (Pannello comandi). Eliminare un'abilità elimina il suo listener.",
    },
    deck: {
      subtitle: 'Pannello comandi',
      listeners: 'Listener',
      listenersDesc: 'Visualizza, crea, modifica e prova i listener.',
      listening: 'Ascolto',
      listeningDesc: 'Attiva o disattiva tutti i listener insieme.',
      tools: 'Strumenti',
      toolsDesc:
        'Ispeziona un messaggio in chat, modifica le impostazioni, ricrea le dispense o leggi la guida.',
      footer: 'Tutti i comandi sono riservati al GM. Vedi la dispensa "{help}" per i dettagli.',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: "Ascolta i dadi, ascolta l'azione",
      footer: 'I pulsanti per tutti i comandi sono nella dispensa "{deck}".',
      overview: {
        heading: 'Panoramica',
        body: 'Customizable Roll Listener (CRL) osserva la chat ed esegue i comandi che scegli quando un messaggio corrisponde a un listener. Un listener può esaminare il template di tiro, il testo, chi ha inviato il messaggio e i tiri che contiene: colpi critici, fallimenti critici, successi, fallimenti, totali e risultati naturali dei dadi. I comandi possono essere qualsiasi cosa tu possa scrivere in chat, compresi i comandi di altri mod, quindi CRL può riprodurre suoni, tirare sulle tabelle casuali, pubblicare emote, applicare segnalini di stato e altro ancora.',
      },
      quickStart: {
        heading: 'Guida rapida',
        steps: [
          'Digita !crl in chat (o fai clic su Listener nella dispensa Command Deck, il Pannello comandi).',
          'Fai clic su Nuovo listener e dagli un nome, ad esempio Suono Critico.',
          'Fai clic su Cambia accanto a Risultato del tiro e scegli Critico.',
          'Fai clic su Imposta comandi e inserisci cosa eseguire, ad esempio !roll20AM --audio,play|Crit.',
          'Fai clic su Prova per verificare i comandi, poi tira un attacco. Se non si attiva, usa Ispeziona prossimo messaggio.',
        ],
      },
      examples: {
        heading: 'Esempi',
        points: [
          'Suono a ogni colpo critico, da qualsiasi scheda: --results crit',
          'Tabella dei fallimenti critici con un 1 naturale nel template di attacco di D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reagire al risultato di una tabella casuale: --text Combat',
          'Solo per un personaggio: --who Alice',
          'Un totale di 20 o più nel primo tiro inline di un tiro di "Strength": --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Suono Critico --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Fallimento --natural 1 --dice 20 --commands /em fa un fallimento clamoroso! \\\\ /roll 1t[Fumbles]',
          '!crl new Narratore --results crit fumble --speaker crl --commands /desc ${who} ha ottenuto un ${result}!',
        ],
      },
      matching: {
        heading: 'Cosa controlla un listener',
        points: [
          'Un listener si attiva quando tutti i suoi filtri corrispondono. I filtri vuoti corrispondono a tutto.',
          'Template di tiro: il nome del template, ad esempio atkdmg o simple. "none" corrisponde ai messaggi senza template. Più nomi indicano uno qualsiasi di essi.',
          'Tipi di messaggio: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (schede Beacon) e api. Se vuoto, vengono controllati tutti i tipi tranne i comandi api.',
          'Testo: uno o più frammenti di testo, separati da &&, che devono comparire tutti. Il confronto ignora maiuscole e minuscole. Il testo viene cercato anche nei totali dei tiri e nei risultati delle tabelle casuali, e nel contenuto grezzo del messaggio, che Ispeziona mostra sotto Contenuto grezzo: per una scheda Beacon, è il suo HTML.',
          '## nel testo indica un tiro inline; i controlli sui tiri esaminano allora solo i tiri trovati lì. Senza ##, viene controllato ogni tiro del messaggio.',
          "Il testo può essere un'espressione regolare invece di testo semplice (--regex on).",
          'Testo escluso: frammenti di testo, separati da &&, che fermano il listener quando ne compare uno qualsiasi, come --text sword --exclude dagger. Vengono cercati come il testo e letti come espressioni regolari con --regex on.',
          'Mittenti / personaggi: il nome mostrato in chat o il nome del personaggio nel template di tiro. Giocatori: il nome visualizzato del giocatore.',
          "Campi del template: condizioni sui campi elencati da Ispeziona, ad esempio subcategory=Attack o title~sword, separate da &&. = e != confrontano l'intero valore, ~ e !~ cercano del testo al suo interno, e maiuscole e minuscole sono ignorate. Un campo mancante conta come vuoto. Usalo al posto di --text quando intendi un solo campo, perché --text cerca anche nell'HTML nascosto di una scheda Beacon.",
        ],
      },
      templates: {
        heading: 'Nomi dei template di tiro',
        points: [
          'Un template di tiro è il layout che una scheda usa per i suoi riquadri di tiro. Il suo nome è la parte dopo template: in una macro, quindi &{template:atkdmg} è il template atkdmg. Ogni scheda ha i suoi nomi.',
          'Il modo più rapido per trovare un nome: fai clic su Ispeziona prossimo messaggio, fai il tiro dalla scheda e leggi la riga Template di tiro che CRL ti sussurra.',
          'Puoi anche leggere il nome nella macro di un pulsante della scheda, o nel sorgente della scheda su GitHub, dove ogni template è un <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Template delle schede più diffuse:',
        ],
        colSheet: 'Scheda',
        colNames: 'Nomi dei template',
        anyGame: 'Qualsiasi gioco (integrato)',
        links: 'Altre informazioni sui template di tiro:',
        builtIn: 'Roll20: template di tiro integrati',
        dnd5e2014: 'Roll20: template di tiro di D&D 5e (2014)',
        sheets: 'Sorgenti delle schede di Roll20',
      },
      rolls: {
        heading: 'Controlli sui tiri',
        points: [
          "Risultato del tiro: critico (la faccia più alta del dado, o l'intervallo cs), fallimento critico (un 1, o l'intervallo cf), successo (almeno un dado raggiunge la soglia scritta nel tiro, come 1d20>15 o la riserva di dadi 5d6>4), fallimento (un tiro con una soglia e nessun successo). Più risultati indicano uno qualsiasi di essi.",
          'Successo e fallimento funzionano solo con tiri che contengono la propria soglia. Attacchi, tiri salvezza e prove delle schede di D&D sono tiri semplici come 1d20+5, perché la scheda non conosce la CA o la CD, quindi non sono mai un successo o un fallimento. Per reagire al raggiungimento di una CA o di una CD, usa Totale del tiro, come >=15.',
          'Totale del tiro: un numero, un confronto come >=15 o un intervallo come 19-20.',
          'Dado naturale: la faccia su cui è caduto un dado, ad esempio 20, o <=2.',
          'Dadi controllati: auto esamina solo i d20 quando ne è stato tirato uno, così i dadi dei danni che fanno il massimo non contano come critici. Scegli qualsiasi dado, o una dimensione come d100, per cambiare questo comportamento.',
          'I dadi scartati (vantaggio e svantaggio) e i dadi ritirati vengono ignorati.',
          'La scheda D&D 5E by Roll20 (2014) tira sempre due d20 (r1 e r2). CRL controlla quello che la scheda tiene: r1 in un tiro normale, il più alto con vantaggio e il più basso con svantaggio. Quando la scheda è impostata per tirare sempre con vantaggio, li mostra entrambi e sceglie il giocatore, quindi CRL li controlla entrambi. Un listener con r2=## nel testo controlla comunque r2.',
          'Un listener si attiva quando almeno un tiro soddisfa tutti i controlli sui tiri.',
        ],
      },
      commands: {
        heading: 'Comandi di chat',
        intro:
          "Tutti i comandi sono riservati al GM. Un listener si può indicare con il nome o con l'ID.",
        mods: 'Anche altri mod, come ScriptCards, possono inviare questi comandi. Le loro risposte vengono sussurrate al GM.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      options: {
        heading: 'Opzioni dei listener',
        intro:
          'Aggiungile a !crl new o !crl edit. Lascia un filtro vuoto, o usa -, per cancellarlo. --commands deve venire per ultimo.',
        colOption: 'Opzione',
        colDesc: 'Significato',
        templates:
          'Nomi dei template di tiro, separati da spazi. none = nessun template. Vedi Nomi dei template di tiro sopra.',
        types: 'Tipi di messaggio, separati da spazi: {types}.',
        text: 'Testo da trovare. Separa i frammenti con &&. ## indica un tiro inline.',
        exclude:
          'Testo che ferma il listener: se compare uno qualsiasi dei frammenti, non si attiva. Separa i frammenti con &&. Cercato come --text.',
        regex: 'on per leggere il testo come espressioni regolari, off per testo semplice.',
        who: 'Nomi di mittenti o personaggi, separati da virgole.',
        players: 'Nomi visualizzati dei giocatori, separati da virgole.',
        fields:
          "Condizioni sui campi del template, separate da &&: name=value (è), name!=value (non è), name~text (contiene), name!~text (non contiene). Con --regex on, ~ legge un'espressione regolare.",
        results:
          'crit, fumble, success e/o fail. success e fail richiedono una soglia nel tiro, come 1d20>15.',
        total: 'Totale del tiro: 15, >=15, <5 o 19-20.',
        natural: 'Faccia del dado naturale: 20, <=2 o 19-20.',
        dice: 'auto, any o una dimensione di dado come 20.',
        cooldown: 'Secondi prima che il listener possa attivarsi di nuovo.',
        stop: 'on per non controllare i listener successivi quando questo si attiva.',
        speaker: 'default, crl o roller.',
        buttons: "L'aspetto dei pulsanti [label](!command): default, roll20 (rosa) o crl (scuro).",
        hide: 'on per nascondere ai giocatori i comandi dei pulsanti, off per lasciarli visibili, oppure default.',
        enabled: 'on o off.',
        name: 'Rinomina il listener.',
        commands: 'I comandi da eseguire. Separa le righe con \\\\.',
      },
      placeholders: {
        heading: 'Segnaposto',
        intro: 'Vengono sostituiti nei comandi di un listener quando si attiva.',
        colName: 'Segnaposto',
        colDesc: 'Sostituito con',
        who: 'Il nome mostrato in chat.',
        character: 'Il nome del personaggio dal template di tiro, o il nome mostrato in chat.',
        characterid:
          'L’ID del personaggio che ha tirato, per quando più personaggi hanno lo stesso nome. Vuoto quando la scheda fornisce solo un nome che potrebbe indicare più di un personaggio.',
        player: 'Il nome visualizzato del giocatore.',
        playerid:
          "L'ID del giocatore che ha tirato. Vuoto quando il tiro è stato fatto da un altro mod.",
        rollid:
          'Un codice nuovo ogni volta che il listener si attiva, e uguale in tutti i suoi comandi. SmartAoE lo usa per accettare solo il primo clic.',
        template: 'Il nome del template di tiro.',
        total: 'Il totale del tiro che corrisponde (o del primo tiro).',
        natural: 'Il d20 naturale (o il primo dado) di quel tiro.',
        result: 'crit, fumble, success o fail, quando ne è stato richiesto uno.',
        expression: "L'espressione del tiro, ad esempio 1d20+5.",
        table: 'I risultati delle tabelle casuali di quel tiro.',
        listener: 'Il nome del listener.',
        field:
          'Un campo del template di tiro, ad esempio ${field:rname} (i tiri inline vengono mostrati come totali).',
      },
      running: {
        heading: 'Come vengono eseguiti i comandi',
        points: [
          'Ogni riga viene inviata come messaggio di chat a sé, tranne un blocco {{ … }} distribuito su più righe (un template di tiro o uno script ScriptCards), che resta unito.',
          "I comandi vengono inviati come CRL, o come il personaggio che ha tirato, secondo l'impostazione del listener o quella generale. Gli altri mod vedono i comandi inviati da CRL come provenienti dall'API.",
          "I comandi possono usare tiri inline, template di tiro, @{Character|attribute} e %{Character|ability}. I riferimenti al token selezionato (@{selected|…}) e le richieste (?{…}) non funzionano, perché non c'è nessuno a cui chiedere.",
          'I pulsanti si scrivono [label](!command). Stile dei pulsanti li mostra nel rosa di Roll20 o nello stile scuro di CRL.',
          "Nascondi i comandi dei pulsanti impedisce ai giocatori di leggere cosa fa un pulsante: il pulsante contiene solo un codice e CRL conserva il comando. L'etichetta resta visibile, quindi non metterci ${total} se vuoi tenere segreto il totale. Il tiro della scheda stessa non cambia. Le richieste, @{selected|…} e @{target|…} nel comando funzionano ancora se scritti con &#64; al posto di @ e &#63; al posto di ?.",
          "CRL invia da sé i comandi nascosti, quindi gli altri mod li vedono come provenienti dall'API e non dal giocatore. Per SmartAoE, aggiungi --selectedID|${characterid} --playerID|${playerid}.",
          "Quando il giocatore e il GM ricevono un pulsante ciascuno, funzionano entrambi. Per SmartAoE 1.5.0 o successivo, aggiungi --once|${rollid} a entrambi: il primo clic piazza l'effetto, e chi fa clic dopo viene avvisato che il pulsante non è più disponibile.",
          'Quando il giocatore che ha tirato è un GM, un sussurro a quel giocatore viene omesso se un sussurro a gm dice la stessa cosa o ha gli stessi pulsanti.',
          'I listener vengono controllati in ordine. Un listener con Fermati dopo questo impedisce ai listener successivi di attivarsi sullo stesso messaggio.',
          'Il tempo di ricarica impedisce a un listener di riattivarsi per quel numero di secondi.',
          'CRL ignora i propri messaggi. Se un listener si attiva comunque più di 20 volte in 10 secondi, viene disattivato e il GM viene avvisato.',
        ],
      },
      inspector: {
        heading: "L'ispettore",
        points: [
          "Fai clic su Ispeziona prossimo messaggio, poi effettua il tiro. CRL sussurra ciò che ha visto: tipo di messaggio, mittente, personaggio, template e i suoi campi, ogni tiro con i suoi dadi, il testo cercato dai listener, il contenuto grezzo (il messaggio così come l'ha inviato Roll20, con le immagini incorporate abbreviate, in cui cerca anche --text) e perché ogni listener si è attivato o no.",
          'Usalo per trovare il nome del template di una scheda o per vedere cosa invia una scheda Beacon (come D&D 2024).',
          'Le schede Beacon pubblicano riquadri di tiro invece dei template di tiro. CRL li legge: il template è la prima classe del riquadro (dnd-2024 per D&D 2024), personaggio, titolo (come Prova di Destrezza) e sottocategoria diventano campi, e ogni tiro nel dettaglio è un tiro, quindi i controlli su critico, fallimento critico, totale e dado naturale funzionano.',
        ],
      },
      settings: {
        heading: 'Impostazioni',
        intro:
          'Modificale con !crl config o con il pulsante Impostazioni. Alcune si possono impostare anche nelle opzioni One-Click del mod.',
        colKey: 'Impostazione',
        colName: 'Nome',
        colDesc: 'Descrizione',
      },
      storage: {
        heading: 'Dove vengono salvati i listener',
        body: "Ogni listener è un'abilità del personaggio archiviato \"{character}\". L'abilità contiene i comandi, quindi puoi modificarli nel Diario con l'editor di macro completo. La sua descrizione contiene le regole del listener, il che permette ai listener anche di sopravvivere alla copia della partita. Eliminare un'abilità elimina il suo listener; un'abilità aggiunta a mano compare nel menu disattivata.",
      },
      upgrading: {
        heading: 'Aggiornamento dalla versione 1',
        points: [
          'I listener della versione 1 vengono convertiti al primo avvio e mantengono i loro comandi.',
          "Il testo che contiene solo caratteri normali diventa testo semplice e ora ignora maiuscole e minuscole. Il testo che usa simboli delle espressioni regolari resta un'espressione regolare.",
          'I listener con un risultato del tiro ma senza ## fallivano con "not parseable"; ora controllano ogni tiro del messaggio.',
          'Fallimento ora indica un tiro con soglia senza successi; un tiro esattamente uguale alla soglia è un successo.',
          'La versione 1 controllava ogni messaggio, compresi i comandi API come !splay fireballsound, quindi i listener convertiti controllano ogni tipo di messaggio. I listener aggiornati dalle versioni da 2.0.0 a 2.1.0 saltano i comandi API; la prima volta che uno avrebbe corrisposto a un comando API, CRL sussurra al GM un pulsante che lo corregge.',
          'Per correggere tutti insieme i listener aggiornati, digita !crl allowapi. Elenca i listener che saltano i comandi API e chiede prima di modificarli.',
          'I comandi della versione 1 funzionano ancora:',
        ],
        colV1: 'Versione 1',
        colV2: 'Versione 2',
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          "Non succede nulla: controlla che Ascolto e il listener siano attivi, poi usa l'ispettore per vedere quale filtro non corrisponde.",
          'I tiri di una scheda non vengono riconosciuti: ispezionane uno; il nome del template e i campi mostrati sono ciò su cui filtrare.',
          'Le schede Beacon (come D&D 2024) richiedono la sandbox Experimental perché i mod possano vederne i tiri.',
          "I comandi che usano @{…} o %{…} li perdono quando vengono scritti in !crl; modifica invece l'abilità nel Diario.",
          'I dadi dei danni contano come critici: imposta Dadi controllati su d20.',
          'Gli errori vengono scritti nella console API con il prefisso "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: "Scegli una lingua con !crl config language o con l'opzione One-Click Language. Lingue supportate:",
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome originale',
        switch: 'Fai clic su un codice per passare a quella lingua.',
      },
      credits: {
        heading: 'Riconoscimenti',
        original: 'Mod originale di',
        maintainer: 'Versione 2 di',
        support: 'Segnala i problemi sui forum di Roll20 o nel repository GitHub.',
        wiki: 'Pagina wiki della versione 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** è installato. Esegue comandi di chat quando in chat compare un tiro o un messaggio corrispondente. Crea il tuo primo listener con {button}, oppure apri la dispensa di aiuto.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** è pronto.',
      hint: "Per vedere un breve riquadro «pronto» ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
  };

  const TRANSLATION$9 = {
    titles: {
      settings: 'CRL 設定',
      languages: '言語の選択',
      help: 'CRL コマンド',
      confirm: '確認',
      inspect: 'CRL インスペクター',
      listener: 'リスナー: {name}',
      listenerCommands: 'コマンド: {name}',
    },
    menu: {
      listening: 'リスニング',
      listeners: 'リスナー（この順にチェック）',
      noListeners: 'リスナーはまだありません。「新規リスナー」をクリックして作成してください。',
      noCommands: 'コマンドはまだありません。',
      commandsHint:
        'チャットでコマンドを入力するときは、行を \\\\ で区切ります。@{...} や %{...} の参照は CRL に届く前にチャットで置き換えられてしまうため、ジャーナルでアビリティを直接編集してください。',
    },
    buttons: {
      back: '戻る',
      change: '変更',
      confirmDelete: 'はい、削除します',
      delete: '削除',
      edit: '編集',
      help: 'ヘルプ',
      inspect: '次のメッセージを検査',
      inspectOff: '検査を中止',
      new: '新規リスナー',
      openJournal: 'ジャーナルで開く',
      rebuildJournal: 'ハンドアウトを再作成',
      rename: '名前を変更',
      setCommands: 'コマンドを設定',
      settings: '設定',
      test: 'テスト',
      enable: 'オンにする',
      disable: 'オフにする',
      menu: 'リスナー',
      turnOn: 'リスニングをオン',
      turnOff: 'リスニングをオフ',
      hideReady: '読み込み時に隠す',
      allowApi: 'API コマンドも確認',
      allowApiAll: 'すべてのリスナーを修正',
      confirmAllowApi: 'はい、変更します',
    },
    prompts: {
      newName: '新しいリスナーの名前',
      name: '新しい名前',
      target: 'リスナー名',
      commands: 'コマンド - 行はバックスラッシュ 2 つで区切る',
      templates:
        'ロールテンプレート（スペース区切り）- テンプレートなしは none - 空欄ですべて - ロールのテンプレートは検査で確認できます',
      types: 'メッセージタイプ（スペース区切り）- 空欄で api 以外すべて',
      text: '検索するテキスト - ヘルプのハンドアウトを参照 - 空欄ですべて',
      exclude: 'リスナーを止めるテキスト - 複数のテキストは && で区切る - 空欄でなし',
      regex: 'テキストの解釈方法',
      who: '発言者名またはキャラクター名（カンマ区切り）- 空欄で全員',
      players: 'プレイヤー名（カンマ区切り）- 空欄で全員',
      fields: 'テンプレートのフィールド（subcategory=Attack && title~sword など）- 空欄ですべて',
      results: 'ロール結果',
      total: 'ロールの合計（15 や 19-20 など）- ヘルプのハンドアウトを参照 - 空欄ですべて',
      natural: 'ダイスの出目（20 や 1-2 など）- 空欄ですべて',
      dice: 'チェック対象のダイス',
      cooldown: '再発動までの待ち時間（秒）- なしは 0',
      speaker: 'コマンドの送信者',
      buttons: 'ボタンのスタイル',
      hide: 'ボタンのコマンドをプレイヤーから隠す',
    },
    choices: {
      critOrFumble: 'クリティカルまたはファンブル',
    },
    values: {
      on: 'オン',
      off: 'オフ',
      none: 'なし',
      any: 'すべて',
      allButApi: 'すべて（API コマンドを除く）',
      plain: 'プレーンテキスト',
      regex: '正規表現',
      diceAuto: '自動（d20 を振ったときは d20）',
      diceAny: 'すべてのダイス',
      seconds: '{seconds} 秒',
      speaker: {
        default: '既定の設定',
        crl: 'CRL',
        roller: 'ロールした人',
      },
      buttons: {
        roll20: 'Roll20（ピンク）',
        crl: 'CRL（ダーク）',
      },
    },
    results: {
      crit: 'クリティカル',
      fumble: 'ファンブル',
      success: '成功',
      fail: '失敗',
    },
    fields: {
      enabled: 'オン',
      templates: 'ロールテンプレート',
      types: 'メッセージタイプ',
      text: 'テキスト',
      exclude: '除外テキスト',
      regex: 'テキストの形式',
      who: '発言者 / キャラクター',
      players: 'プレイヤー',
      fields: 'テンプレートのフィールド',
      results: 'ロール結果',
      total: 'ロールの合計',
      natural: 'ダイスの出目',
      dice: 'チェック対象のダイス',
      cooldown: 'クールダウン',
      stop: 'ここで打ち止め',
      speaker: '送信者',
      buttons: 'ボタンのスタイル',
      hide: 'ボタンのコマンドを隠す',
      commands: 'コマンド',
    },
    settings: {
      enabled: {
        label: 'リスニング',
        desc: 'すべてのリスナーをまとめてオン/オフにします。',
      },
      speaker: {
        label: 'コマンドの送信者',
        desc: 'リスナー側で指定がない場合に、リスナーのコマンドを誰として送信するか: CRL、または発動のきっかけとなったメッセージのキャラクター（またはプレイヤー）。',
      },
      buttonStyle: {
        label: 'ボタンのスタイル',
        desc: 'リスナー側で指定がない場合に、リスナーのコマンドに含まれる [label](!command) ボタンをどう表示するか: Roll20 標準のピンク、または CRL のダークスタイル。',
      },
      hideButtonCommands: {
        label: 'ボタンのコマンドを隠す',
        desc: 'ボタンに割り当てたコマンドと、その中のダメージ合計をプレイヤーに見えないようにします。GM へのウィスパーは変わりません。',
      },
      listenToMods: {
        label: '他の Mod に反応',
        desc: '他の Mod が送信したチャットでもリスナーを発動させるかどうか。CRL は自分のメッセージには決して反応しません。',
      },
      language: {
        label: '言語',
        desc: 'メニュー、メッセージ、ハンドアウトの言語。',
      },
      showReadyMessage: {
        label: '読み込み時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      },
    },
    inspect: {
      type: 'タイプ',
      who: '発言者',
      character: 'キャラクター',
      player: 'プレイヤー',
      template: 'ロールテンプレート',
      keys: 'メッセージのプロパティ',
      extras: 'メッセージの追加データ',
      fields: 'テンプレートのフィールド',
      rolls: 'ロール',
      dice: 'ダイス',
      table: 'テーブル',
      target: '成功目標値あり',
      notKept: 'シートが採用しなかったため、判定しません',
      crit: 'クリティカル',
      fumble: 'ファンブル',
      text: 'テキスト（リスナーが読む形）',
      raw: '元の内容',
      listeners: 'リスナー',
      matched: '発動: {result}',
      reasons: {
        disabled: 'オフになっている',
        type: 'メッセージタイプが一致しない',
        template: 'ロールテンプレートが一致しない',
        who: '発言者またはキャラクターが一致しない',
        player: 'プレイヤーが一致しない',
        field: 'テンプレートのフィールドが一致しない',
        text: 'テキストが見つからない',
        exclude: '除外テキストが見つかった',
        roll: 'ロール条件を満たすロールがない',
      },
    },
    messages: {
      upgraded:
        'バージョン 1 からアップグレードしました。{count} 個のリスナーを変換し、コマンドはそのまま引き継ぎました。',
      restored: '保存用キャラクターから {count} 個のリスナーを復元しました。',
      adopted:
        '保存用キャラクターにリスナーのルールがないアビリティが {count} 個見つかりました。オフの状態で追加したので、メニューから設定してください。',
      removed: 'アビリティが削除された {count} 個のリスナーを削除しました。',
      listeningOff: 'リスニングはオフです。オンにするには !crl on と入力してください。',
      readyHint: 'リスナー {count} 個。!crl でメニュー、!crl help ですべてのコマンドを表示します。',
      apiSkipped:
        'リスナー「{name}」はこの API コマンドに一致しますが、API コマンドをスキップする設定です。バージョン 1 のリスナーは API コマンドも確認していましたが、2.2.0 より前のアップグレードでこの動作が失われました。',
      confirmAllowApi:
        'API コマンドをスキップするリスナーが {count} 個あります: {names}。バージョン 1 のリスナーと同じように、すべてのリスナーで API コマンドも確認するようにしますか？ バージョン 2 で作成したリスナーも API コマンドをスキップするため、どのリスナーも !splay などのコマンドに反応すべき場合にのみ続けてください。',
      allowApiDone: '{count} 個のリスナーが API コマンドも確認するようになりました。',
      allowApiNone: 'すべてのリスナーがすでに API コマンドも確認しています。',
      loopStopped:
        'リスナー「{name}」が短時間に何度も発動したため、オフにしました。コマンドが自身を再び発動させている可能性があります。',
      noCommands: 'リスナー「{name}」には実行するコマンドがありません。',
      tested: '「{name}」のコマンドを実行しました（メッセージ {count} 件）。',
      confirmDelete: 'リスナー「{name}」とそのコマンドを削除しますか？この操作は元に戻せません。',
      deleted: 'リスナー「{name}」を削除しました。',
      inspectOn: '次のチャットメッセージを検査し、結果をウィスパーで送ります。',
      inspectOff: 'インスペクターをオフにしました。',
      journalRebuilt: 'ハンドアウト「{help}」と「{deck}」を再作成しました。',
    },
    errors: {
      gmOnly: 'Customizable Roll Listener のコマンドは GM のみ使用できます。',
      unexpected: '問題が発生しました: {message}',
      unknownCommand: '不明なコマンド「{command}」です。',
      badOption: '不明なオプション --{option} です。',
      notFound: '「{name}」という名前のリスナーはありません。',
      nameRequired: 'リスナー名を指定してください。',
      nameInvalid: '「{name}」という名前は使用できません。',
      nameTaken: '「{name}」という名前のリスナーはすでにあります。',
      badOnOff: '値「{value}」は --{option} には使用できません。',
      badType: '不明なメッセージタイプ: {value}',
      badRegex: '正規表現「{term}」が正しくありません: {error}',
      tooManyTerms: '1 つのリスナーで検索できるテキストは最大 {max} 個です。',
      badField: 'テンプレートのフィールド条件「{term}」を読み取れません。',
      tooManyFields: '1 つのリスナーで確認できるテンプレートのフィールドは最大 {max} 個です。',
      badResult: '不明なロール結果: {value}',
      badComparison: '値「{value}」は --{option} には使用できません。',
      badDice: '値「{value}」は --dice には使用できません。',
      badCooldown: '値「{value}」は --cooldown には使用できません。',
      badSpeaker: '値「{value}」は --speaker には使用できません。',
      badButtons: '値「{value}」は --buttons には使用できません。',
      badHide: '値「{value}」は --hide には使用できません。',
      buttonGone: 'このボタンは古すぎるため使用できません。',
      noStore: '保存用キャラクターを作成できませんでした。',
      badSetting: '不明な設定「{key}」です。',
      badSettingValue: '値「{value}」は {key} には使用できません。',
    },
    hints: {
      gmOnly: 'リスナーの設定は GM に依頼してください。',
      unknownCommand: '!crl help と入力すると、すべてのコマンドを表示します。',
      badOption:
        'オプションは --templates、--types、--text、--exclude、--regex、--who、--players、--fields、--results、--total、--natural、--dice、--cooldown、--stop、--speaker、--buttons、--hide、--enabled、--name、--commands です。',
      notFound: '!crl と入力すると、リスナーの一覧を表示します。',
      nameInvalid:
        '{max} 文字以内で、| { } [ ] \\ @ % # ? ~ と "--" を含めず、"-" で始めないでください。',
      badOnOff: 'on または off を指定してください。',
      badField:
        'フィールド名、= (一致)・!= (不一致)・~ (含む)・!~ (含まない) のいずれか、値の順に指定してください（subcategory=Attack など）。ロールのフィールドは検査で確認できます。',
      badType: 'メッセージタイプ: {types}',
      badResult: 'crit、fumble、success、fail のいずれかを指定してください。',
      badComparison: '数値、>=15 や <3 などの比較、または 19-20 などの範囲を指定してください。',
      badDice: 'auto、any、または 20 や d20 などのダイスの種類を指定してください。',
      badCooldown: '0 から 3600 までの整数（秒）を指定してください。',
      badSpeaker: 'default、crl、roller のいずれかを指定してください。',
      badButtons: 'default、roll20、crl のいずれかを指定してください。',
      badHide: 'default、on、off のいずれかを指定してください。',
      buttonGone:
        'CRL が保持するのは、隠したボタンのうち最新の {count} 個だけです。もう一度ロールすると新しいボタンが表示されます。',
      badSetting: '設定項目: {keys}',
      noStore: 'API コンソールでエラーを確認してから、サンドボックスを再起動してください。',
    },
    help: {
      menu: 'リスナーの一覧を表示します。',
      new: 'リスナーを作成します。オプションも同時に指定できます。',
      show: 'リスナーとその設定を、変更用のボタン付きで表示します。',
      edit: 'リスナーを変更します。フィルターを空欄にする（または - を指定する）と、そのフィルターをクリアします。',
      commands:
        'リスナーのコマンドを置き換えます。--commands 以降はすべてコマンドとして扱われるため、最後に置いてください。',
      enable: 'リスナーをオン/オフにします。',
      move: 'リスナーをチェック順の前または後ろに移動します。',
      test: '出目 20 が出たものとして、リスナーのコマンドを今すぐ実行します。',
      delete: 'リスナーとそのコマンドを削除します（確認あり）。',
      allowApi:
        'API コマンドをスキップしているすべてのリスナーに、バージョン 1 のリスナーと同じく API コマンドも確認させます（確認あり）。',
      inspect: '次のチャットメッセージの内訳と、それで発動するリスナーをウィスパーで送ります。',
      inspectOff: '検査するメッセージの待機を中止します。',
      onOff: 'リスニング全体をオン/オフにします。',
      config: '全体設定を表示または変更します。',
      journal: 'ヘルプとコマンドデッキのハンドアウトを再作成します。',
      help: 'この一覧を表示します。',
      optionsTitle: 'オプション',
      options:
        'オプション: --templates、--types、--text、--exclude、--regex、--who、--players、--fields、--results、--total、--natural、--dice、--cooldown、--stop、--speaker、--buttons、--hide、--enabled、--name、--commands。ID の代わりに名前も使えます。',
      placeholders:
        'コマンドでは ${who}、${character}、${characterid}、${player}、${playerid}、${rollid}、${template}、${total}、${natural}、${result}、${expression}、${table}、${listener}、${field:name} を使えます。',
      handouts:
        'ハンドアウト「{help}」にすべての説明があり、ハンドアウト「{deck}」にはボタンがあります。',
    },
    store: {
      bio: 'このキャラクターは Customizable Roll Listener Mod が使用します。アビリティ 1 つがリスナー 1 つに当たり、アビリティには実行するコマンドが、その説明にはリスナーのルールが保存されています。',
      bioHelp:
        'コマンドはここで編集できます。ルールは !crl またはコマンドデッキのハンドアウトで変更してください。アビリティを削除すると、そのリスナーも削除されます。',
    },
    deck: {
      subtitle: 'コマンドデッキ',
      listeners: 'リスナー',
      listenersDesc: 'リスナーの確認、作成、変更、テストを行います。',
      listening: 'リスニング',
      listeningDesc: 'すべてのリスナーをまとめてオン/オフにします。',
      tools: 'ツール',
      toolsDesc:
        'チャットメッセージの検査、設定の変更、ハンドアウトの再作成、ヘルプの表示を行います。',
      footer: 'すべてのコマンドは GM 専用です。詳しくはハンドアウト「{help}」を参照してください。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'ダイスを聴け、アクションを聴け',
      footer: 'すべてのコマンドのボタンはハンドアウト「{deck}」にあります。',
      overview: {
        heading: '概要',
        body: 'Customizable Roll Listener（CRL）はチャットを監視し、メッセージがリスナーに一致すると、指定したコマンドを実行します。リスナーが調べられるのは、ロールテンプレート、テキスト、メッセージの送信者、そしてメッセージ内のロール（クリティカル、ファンブル、成功、失敗、合計、ダイスの出目）です。コマンドには他の Mod のコマンドを含め、チャットに入力できるものなら何でも使えるので、CRL でサウンドの再生、テーブルでのロール、エモートの投稿、ステータスマーカーの付与などができます。',
      },
      quickStart: {
        heading: 'クイックスタート',
        steps: [
          'チャットに !crl と入力します（またはコマンドデッキのハンドアウトで「リスナー」をクリックします）。',
          '「新規リスナー」をクリックし、「クリティカル音」などの名前を付けます。',
          '「ロール結果」の横の「変更」をクリックし、「クリティカル」を選びます。',
          '「コマンドを設定」をクリックし、実行する内容を入力します（例: !roll20AM --audio,play|Crit）。',
          '「テスト」をクリックしてコマンドを確認し、攻撃ロールをします。発動しない場合は「次のメッセージを検査」を使ってください。',
        ],
      },
      examples: {
        heading: '使用例',
        points: [
          'どのシートでもクリティカルでサウンドを鳴らす: --results crit',
          'D&D 5e 2014 の攻撃テンプレートで出目 1 のときにファンブル表を振る: --templates atkdmg atk --natural 1',
          'ロール可能テーブルの結果に反応する: --text 戦闘',
          '特定のキャラクターだけ: --who アリス',
          '「筋力」ロールの最初のインラインロールで合計 20 以上: --text 筋力 && ## --total >=20',
        ],
        code: [
          '!crl new クリティカル音 --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new ファンブル --natural 1 --dice 20 --commands /em はファンブルした！ \\\\ /roll 1t[Fumbles]',
          '!crl new ナレーター --results crit fumble --speaker crl --commands /desc ${who} の結果は ${result}！',
        ],
      },
      matching: {
        heading: 'リスナーがチェックする内容',
        points: [
          'リスナーは、設定したフィルターがすべて一致すると発動します。空のフィルターは何にでも一致します。',
          'ロールテンプレート: atkdmg や simple などのテンプレート名。「none」はテンプレートのないメッセージに一致します。複数の名前を指定すると、いずれかに一致すれば対象になります。',
          'メッセージタイプ: general、rollresult、gmrollresult、emote、whisper、desc、advancedroll（Beacon シート）、api。空欄の場合は api コマンド以外のすべてのタイプが対象です。',
          'テキスト: && で区切った 1 つ以上のテキストで、すべてが含まれている必要があります。大文字と小文字は区別しません。ロールの合計やロール可能テーブルの結果、そしてメッセージの元の内容からも検索されます。元の内容は検査の「元の内容」に表示され、Beacon カードの場合はその HTML です。',
          'テキスト中の ## はインラインロールを表し、ロールのチェックはそこで見つかったロールだけを対象にします。## がない場合は、メッセージ内のすべてのロールがチェックされます。',
          'テキストはプレーンテキストの代わりに正規表現にもできます（--regex on）。',
          '除外テキスト: && で区切った 1 つ以上のテキストで、どれか 1 つでも含まれているとリスナーを止めます（例: --text sword --exclude dagger）。テキストと同じように検索され、--regex on では正規表現として扱われます。',
          '発言者 / キャラクター: チャットに表示される名前、またはロールテンプレート内のキャラクター名。プレイヤー: プレイヤーの表示名。',
          'テンプレートのフィールド: 検査で一覧表示されるフィールドに対する条件で、subcategory=Attack や title~sword のように && で区切ります。= と != は値全体を比較し、~ と !~ は値に含まれるテキストを探します。大文字と小文字は区別しません。存在しないフィールドは空として扱います。特定のフィールドを指すときは --text ではなくこちらを使ってください。--text は Beacon カードの非表示の HTML も検索するためです。',
        ],
      },
      templates: {
        heading: 'ロールテンプレート名',
        points: [
          'ロールテンプレートは、シートがロールカードに使うレイアウトです。名前はマクロ内の template: の後ろの部分で、&{template:atkdmg} なら atkdmg テンプレートです。名前はシートごとに異なります。',
          '名前を調べるいちばん早い方法: 「次のメッセージを検査」をクリックしてシートからロールし、CRL がウィスパーで返す「ロールテンプレート」の行を読みます。',
          'シートのボタンのマクロや、GitHub にあるシートのソースでも名前を確認できます。ソースでは各テンプレートが <rolltemplate class="sheet-rolltemplate-NAME"> になっています。',
          '主なシートのテンプレート:',
        ],
        colSheet: 'シート',
        colNames: 'テンプレート名',
        anyGame: 'すべてのゲーム（組み込み）',
        links: 'ロールテンプレートの詳細:',
        builtIn: 'Roll20: 組み込みロールテンプレート',
        dnd5e2014: 'Roll20: D&D 5e（2014）のロールテンプレート',
        sheets: 'Roll20 キャラクターシートのソース',
      },
      rolls: {
        heading: 'ロールのチェック',
        points: [
          'ロール結果: クリティカル（ダイスの最大の目、または cs の範囲）、ファンブル（1、または cf の範囲）、成功（ロールに書かれた目標値を少なくとも 1 つのダイスが満たす。例: 1d20>15 やダイスプール 5d6>4）、失敗（目標値付きのロールで成功が 0）。複数の結果を指定すると、いずれかに一致すれば対象になります。',
          '成功と失敗は、ロール自体に目標値が含まれている場合にのみ機能します。D&D シートの攻撃、セーヴ、判定は 1d20+5 のような通常のロールです。シートは AC や DC を知らないため、成功にも失敗にもなりません。AC や DC に達したときに反応させるには、>=15 のように「ロールの合計」を使ってください。',
          'ロールの合計: 数値、>=15 などの比較、または 19-20 などの範囲。',
          'ダイスの出目: ダイスの出た目（20 や <=2 など）。',
          'チェック対象のダイス: auto は d20 を振ったときは d20 だけを見るため、ダメージダイスが最大の目を出してもクリティカルにはなりません。変えるには any か、d100 などのダイスの種類を選びます。',
          '捨てたダイス（有利・不利）と振り直したダイスは無視されます。',
          'D&D 5E by Roll20（2014）シートは常に d20 を 2 個（r1 と r2）振ります。CRL はシートが採用した方を判定します。通常のロールでは r1、有利では高い方、不利では低い方です。シートが「常に有利で振る」設定のときは両方が表示されてプレイヤーが選ぶため、CRL は両方を判定します。テキストに r2=## を含むリスナーは、引き続き r2 を判定します。',
          'リスナーは、少なくとも 1 つのロールがすべてのロール条件を満たすと発動します。',
        ],
      },
      commands: {
        heading: 'チャットコマンド',
        intro: 'すべてのコマンドは GM 専用です。リスナーは名前または ID で指定できます。',
        mods: 'ScriptCards などの他の Mod もこれらのコマンドを送信できます。返信は GM にささやかれます。',
        colCommand: 'コマンド',
        colDesc: '機能',
      },
      options: {
        heading: 'リスナーのオプション',
        intro:
          '!crl new または !crl edit に付けて使います。フィルターを空欄にするか - を指定すると、そのフィルターをクリアします。--commands は最後に置いてください。',
        colOption: 'オプション',
        colDesc: '意味',
        templates:
          'ロールテンプレート名（スペース区切り）。none = テンプレートなし。上の「ロールテンプレート名」を参照してください。',
        types: 'メッセージタイプ（スペース区切り）: {types}。',
        text: '検索するテキスト。複数のテキストは && で区切ります。## はインラインロールを表します。',
        exclude:
          'リスナーを止めるテキスト。どれか 1 つでも含まれていると発動しません。複数のテキストは && で区切ります。--text と同じように検索されます。',
        regex: 'on でテキストを正規表現として、off でプレーンテキストとして扱います。',
        who: '発言者名またはキャラクター名（カンマ区切り）。',
        players: 'プレイヤーの表示名（カンマ区切り）。',
        fields:
          'テンプレートのフィールド条件（&& 区切り）: name=value (一致)、name!=value (不一致)、name~text (含む)、name!~text (含まない)。--regex on の場合、~ は正規表現として読みます。',
        results:
          'crit、fumble、success、fail（複数可）。success と fail には、1d20>15 のようにロールに目標値が必要です。',
        total: 'ロールの合計: 15、>=15、<5、19-20 など。',
        natural: 'ダイスの出目: 20、<=2、19-20 など。',
        dice: 'auto、any、または 20 などのダイスの種類。',
        cooldown: 'リスナーが再び発動できるまでの秒数。',
        stop: 'on にすると、このリスナーが発動したときに以降のリスナーをチェックしません。',
        speaker: 'default、crl、roller のいずれか。',
        buttons:
          '[label](!command) ボタンの見た目: default、roll20（ピンク）、crl（ダーク）のいずれか。',
        hide: 'on でボタンのコマンドをプレイヤーから隠し、off でそのままにします。default も指定できます。',
        enabled: 'on または off。',
        name: 'リスナーの名前を変更します。',
        commands: '実行するコマンド。行は \\\\ で区切ります。',
      },
      placeholders: {
        heading: 'プレースホルダー',
        intro: 'リスナーが発動したとき、コマンド内のこれらが置き換えられます。',
        colName: 'プレースホルダー',
        colDesc: '置き換えられる内容',
        who: 'チャットに表示される名前。',
        character: 'ロールテンプレートのキャラクター名、またはチャットに表示される名前。',
        characterid:
          'ロールしたキャラクターの ID。同じ名前のキャラクターが複数いる場合に使います。シートから名前しか得られず、該当するキャラクターが複数ありうる場合は空になります。',
        player: 'プレイヤーの表示名。',
        playerid: 'ロールしたプレイヤーの ID。他の Mod がロールした場合は空になります。',
        rollid:
          'リスナーが発動するたびに新しくなるコード。同じ発動のコマンドではすべて同じになります。SmartAoE はこれを使って最初のクリックだけを受け付けます。',
        template: 'ロールテンプレート名。',
        total: '一致したロール（または最初のロール）の合計。',
        natural: 'そのロールの d20（または最初のダイス）の出目。',
        result: '指定した場合の crit、fumble、success、fail のいずれか。',
        expression: '1d20+5 などのロール式。',
        table: 'そのロールのロール可能テーブルの結果。',
        listener: 'リスナーの名前。',
        field:
          '${field:rname} などのロールテンプレートのフィールド（インラインロールは合計で表示）。',
      },
      running: {
        heading: 'コマンドの実行方法',
        points: [
          '各行は個別のチャットメッセージとして送信されます。ただし、複数行にわたる {{ … }} ブロック（ロールテンプレートや ScriptCards のスクリプト）はまとめて送信されます。',
          'コマンドは、リスナーごとの設定または全体設定に従い、CRL として、またはロールしたキャラクターとして送信されます。CRL が送信したコマンドは、他の Mod からは API からのものに見えます。',
          'コマンドではインラインロール、ロールテンプレート、@{Character|attribute}、%{Character|ability} を使えます。選択中のトークンの参照（@{selected|…}）とクエリ（?{…}）は、入力する人がいないため使えません。',
          'ボタンは [label](!command) と書きます。「ボタンのスタイル」で、Roll20 のピンクか CRL のダークスタイルかを選べます。',
          '「ボタンのコマンドを隠す」をオンにすると、プレイヤーはボタンの動作を読み取れなくなります。ボタンに入るのはコードだけで、コマンドは CRL が保持します。ラベルは表示されたままなので、合計を秘密にするにはラベルに ${total} を入れないでください。シート自体のロールは変わりません。コマンド内のクエリ、@{selected|…}、@{target|…} は、@ の代わりに &#64;、? の代わりに &#63; と書けば引き続き使えます。',
          '隠したコマンドは CRL 自身が送信するため、他の Mod からはプレイヤーではなく API からのものに見えます。SmartAoE の場合は --selectedID|${characterid} --playerID|${playerid} を付けてください。',
          'プレイヤーと GM がそれぞれボタンを受け取った場合、どちらのボタンも機能します。SmartAoE 1.5.0 以降では、両方に --once|${rollid} を付けてください。最初のクリックで効果が配置され、後からクリックした人にはボタンがもう使えないことが伝えられます。',
          'ロールしたプレイヤーが GM の場合、gm へのウィスパーと内容またはボタンが同じであれば、そのプレイヤーへのウィスパーは省かれます。',
          'リスナーは順番にチェックされます。「ここで打ち止め」を設定したリスナーが発動すると、同じメッセージで以降のリスナーは発動しません。',
          'クールダウンを設定すると、リスナーはその秒数のあいだ再発動しません。',
          'CRL は自分のメッセージを無視します。それでもリスナーが 10 秒間に 20 回を超えて発動した場合は、そのリスナーをオフにして GM に通知します。',
        ],
      },
      inspector: {
        heading: 'インスペクター',
        points: [
          '「次のメッセージを検査」をクリックしてからロールします。CRL は確認した内容をウィスパーで送ります: メッセージタイプ、発言者、キャラクター、テンプレートとそのフィールド、すべてのロールとそのダイス、リスナーが検索するテキスト、元の内容（Roll20 が送信したままのメッセージで、埋め込み画像は短縮され、--text もここを検索します）、そして各リスナーが発動した理由・しなかった理由。',
          'シートのテンプレート名を調べたり、Beacon シート（D&D 2024 など）が何を送信しているかを確認したりするのに使います。',
          'Beacon シートはロールテンプレートの代わりにロールカードを投稿します。CRL はこれも読み取ります。カードの最初のクラスがテンプレート（D&D 2024 では dnd-2024）になり、キャラクター、タイトル（「【敏捷力】判定」など）、サブカテゴリーがフィールドになります。内訳の各ロールもロールとして扱われるので、クリティカル、ファンブル、合計、出目のチェックが機能します。',
        ],
      },
      settings: {
        heading: '設定',
        intro:
          '!crl config または「設定」ボタンで変更します。一部は Mod の One-Click オプションでも設定できます。',
        colKey: '設定キー',
        colName: '名前',
        colDesc: '説明',
      },
      storage: {
        heading: 'リスナーの保存場所',
        body: '各リスナーは、アーカイブされたキャラクター「{character}」のアビリティです。アビリティにはコマンドが保存されているので、ジャーナルの本格的なマクロエディターで編集できます。アビリティの説明にはリスナーのルールが保存されているため、ゲームをコピーしてもリスナーは引き継がれます。アビリティを削除するとそのリスナーも削除され、手動で追加したアビリティはオフの状態でメニューに表示されます。',
      },
      upgrading: {
        heading: 'バージョン 1 からのアップグレード',
        points: [
          'バージョン 1 のリスナーは最初の起動時に変換され、コマンドはそのまま引き継がれます。',
          '通常の文字だけのテキストはプレーンテキストになり、大文字と小文字を区別しなくなります。正規表現の記号を使ったテキストは正規表現のままです。',
          'ロール結果を指定していて ## のないリスナーは、以前は「not parseable」で失敗していましたが、今はメッセージ内のすべてのロールをチェックします。',
          '失敗は、目標値付きのロールで成功が 0 の場合を指すようになりました。目標値ちょうどのロールは成功です。',
          'バージョン 1 は !splay fireballsound のような API コマンドも含めてすべてのメッセージを確認していたため、変換されたリスナーはすべてのメッセージタイプを確認します。バージョン 2.0.0〜2.1.0 でアップグレードされたリスナーは API コマンドをスキップします。そのようなリスナーが初めて API コマンドに一致するはずだったとき、CRL は修正用のボタンを GM にささやきます。',
          'アップグレードしたリスナーをまとめて修正するには、!crl allowapi と入力します。API コマンドをスキップするリスナーを表示し、変更する前に確認します。',
          'バージョン 1 のコマンドも引き続き使えます:',
        ],
        colV1: 'バージョン 1',
        colV2: 'バージョン 2',
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          '何も起こらない: リスニングとそのリスナーがオンになっているか確認し、インスペクターでどのフィルターが一致していないかを調べてください。',
          'シートのロールが認識されない: そのロールを 1 つ検査してください。表示されるテンプレート名とフィールドがフィルターに使える値です。',
          'Beacon シート（D&D 2024 など）のロールを Mod で認識するには、Experimental Mod サンドボックスが必要です。',
          '@{…} や %{…} を含むコマンドは、!crl で入力すると消えてしまいます。ジャーナルでアビリティを直接編集してください。',
          'ダメージダイスがクリティカルとして扱われる: 「チェック対象のダイス」を d20 にしてください。',
          'エラーは「Customizable Roll Listener」という接頭辞付きで API コンソールに出力されます。',
        ],
      },
      languages: {
        heading: '言語',
        body: '言語は !crl config language または One-Click オプションの Language で選択します。対応言語:',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語名',
        switch: 'コードをクリックするとその言語に切り替わります。',
      },
      credits: {
        heading: 'クレジット',
        original: 'オリジナル版の作者:',
        maintainer: 'バージョン 2 の作者:',
        support: '問題は Roll20 フォーラムまたは GitHub リポジトリで報告してください。',
        wiki: 'バージョン 1 の wiki ページ',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** をインストールしました。条件に合うロールやメッセージがチャットに現れると、チャットコマンドを実行します。「{button}」で最初のリスナーを作るか、ヘルプのハンドアウトを開いてください。',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
  };

  const TRANSLATION$8 = {
    titles: {
      settings: 'CRL 설정',
      languages: '언어 선택',
      help: 'CRL 명령어',
      confirm: '확인',
      inspect: 'CRL 검사기',
      listener: '리스너: {name}',
      listenerCommands: '명령어: {name}',
    },
    menu: {
      listening: '감지',
      listeners: '리스너(이 순서대로 확인)',
      noListeners: '아직 리스너가 없습니다. 새 리스너를 클릭해 만드세요.',
      noCommands: '아직 명령어가 없습니다.',
      commandsHint:
        '채팅에서 명령어를 입력할 때는 \\\\로 줄을 구분하세요. @{...}나 %{...} 참조는 CRL에 전달되기 전에 채팅에서 치환되므로, 저널에서 어빌리티를 직접 편집하세요.',
    },
    buttons: {
      back: '뒤로',
      change: '변경',
      confirmDelete: '예, 삭제합니다',
      delete: '삭제',
      edit: '편집',
      help: '도움말',
      inspect: '다음 메시지 검사',
      inspectOff: '검사 중지',
      new: '새 리스너',
      openJournal: '저널에서 열기',
      rebuildJournal: '핸드아웃 다시 만들기',
      rename: '이름 변경',
      setCommands: '명령어 설정',
      settings: '설정',
      test: '테스트',
      enable: '켜기',
      disable: '끄기',
      menu: '리스너',
      turnOn: '감지 켜기',
      turnOff: '감지 끄기',
      hideReady: '불러올 때 숨기기',
      allowApi: 'API 명령어 확인',
      allowApiAll: '모든 리스너 고치기',
      confirmAllowApi: '예, 변경합니다',
    },
    prompts: {
      newName: '새 리스너의 이름',
      name: '새 이름',
      target: '리스너 이름',
      commands: '명령어 - 줄은 백슬래시 두 개로 구분',
      templates:
        '롤 템플릿(공백으로 구분) - 템플릿 없음은 none - 비우면 전체 - 굴림의 템플릿은 검사로 확인',
      types: '메시지 유형(공백으로 구분) - 비우면 api를 제외한 전체',
      text: '찾을 텍스트 - 도움말 핸드아웃 참고 - 비우면 전체',
      exclude: '리스너를 멈추는 텍스트 - 여러 텍스트는 &&로 구분 - 비우면 없음',
      regex: '텍스트 해석 방식',
      who: '발언자 또는 캐릭터 이름(쉼표로 구분) - 비우면 누구나',
      players: '플레이어 이름(쉼표로 구분) - 비우면 누구나',
      fields: '템플릿 필드(예: subcategory=Attack && title~sword) - 비우면 전체',
      results: '굴림 결과',
      total: '굴림 합계(예: 15 또는 19-20) - 도움말 핸드아웃 참고 - 비우면 전체',
      natural: '주사위 눈(예: 20 또는 1-2) - 비우면 전체',
      dice: '확인할 주사위',
      cooldown: '다시 발동하기까지 기다릴 시간(초) - 없으면 0',
      speaker: '명령어 발신자',
      buttons: '버튼 스타일',
      hide: '플레이어에게 버튼 명령어 숨기기',
    },
    choices: {
      critOrFumble: '치명타 또는 펌블',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
      none: '없음',
      any: '전체',
      allButApi: '전체(API 명령어 제외)',
      plain: '일반 텍스트',
      regex: '정규식',
      diceAuto: '자동(d20을 굴렸으면 d20)',
      diceAny: '모든 주사위',
      seconds: '{seconds}초',
      speaker: {
        default: '기본 설정',
        crl: 'CRL',
        roller: '굴린 사람',
      },
      buttons: {
        roll20: 'Roll20 (분홍)',
        crl: 'CRL (어두운색)',
      },
    },
    results: {
      crit: '치명타',
      fumble: '펌블',
      success: '성공',
      fail: '실패',
    },
    fields: {
      enabled: '켜짐',
      templates: '롤 템플릿',
      types: '메시지 유형',
      text: '텍스트',
      exclude: '제외 텍스트',
      regex: '텍스트 형식',
      who: '발언자/캐릭터',
      players: '플레이어',
      fields: '템플릿 필드',
      results: '굴림 결과',
      total: '굴림 합계',
      natural: '주사위 눈',
      dice: '확인할 주사위',
      cooldown: '쿨다운',
      stop: '여기서 확인 중단',
      speaker: '발신자',
      buttons: '버튼 스타일',
      hide: '버튼 명령어 숨기기',
      commands: '명령어',
    },
    settings: {
      enabled: {
        label: '감지',
        desc: '모든 리스너를 한꺼번에 켜거나 끕니다.',
      },
      speaker: {
        label: '명령어 발신자',
        desc: '리스너에서 따로 지정하지 않았을 때 리스너 명령어를 누구 이름으로 보낼지 정합니다. CRL 또는 리스너를 발동시킨 메시지의 캐릭터(또는 플레이어).',
      },
      buttonStyle: {
        label: '버튼 스타일',
        desc: '리스너에서 따로 지정하지 않았을 때 리스너 명령어의 [label](!command) 버튼을 어떤 모양으로 표시할지 정합니다. Roll20 고유의 분홍색 또는 CRL의 어두운 스타일.',
      },
      hideButtonCommands: {
        label: '버튼 명령어 숨기기',
        desc: '버튼에 담긴 명령어와 그 안의 피해 합계를 플레이어가 볼 수 없게 합니다. GM에게 보내는 귓속말은 바뀌지 않습니다.',
      },
      listenToMods: {
        label: '다른 모드에 반응',
        desc: '다른 모드가 보낸 채팅으로도 리스너를 발동할지 정합니다. CRL은 자신의 메시지에는 절대 반응하지 않습니다.',
      },
      language: {
        label: '언어',
        desc: '메뉴, 메시지, 핸드아웃에 쓸 언어입니다.',
      },
      showReadyMessage: {
        label: '불러올 때 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    inspect: {
      type: '유형',
      who: '발언자',
      character: '캐릭터',
      player: '플레이어',
      template: '롤 템플릿',
      keys: '메시지 속성',
      extras: '추가 메시지 데이터',
      fields: '템플릿 필드',
      rolls: '굴림',
      dice: '주사위',
      table: '테이블',
      target: '성공 목표값 있음',
      notKept: '시트가 채택하지 않아 확인하지 않음',
      crit: '치명타',
      fumble: '펌블',
      text: '텍스트(리스너가 읽는 형태)',
      raw: '원본 내용',
      listeners: '리스너',
      matched: '발동: {result}',
      reasons: {
        disabled: '꺼져 있음',
        type: '메시지 유형이 일치하지 않음',
        template: '롤 템플릿이 일치하지 않음',
        who: '발언자 또는 캐릭터가 일치하지 않음',
        player: '플레이어가 일치하지 않음',
        field: '템플릿 필드가 일치하지 않음',
        text: '텍스트를 찾지 못함',
        exclude: '제외 텍스트를 찾음',
        roll: '굴림 조건을 충족하는 굴림이 없음',
      },
    },
    messages: {
      upgraded:
        '버전 1에서 업그레이드했습니다. 리스너 {count}개를 변환했으며 명령어는 그대로 유지했습니다.',
      restored: '저장용 캐릭터에서 리스너 {count}개를 복원했습니다.',
      adopted:
        '저장용 캐릭터에서 리스너 규칙이 없는 어빌리티 {count}개를 찾았습니다. 꺼진 상태로 추가했으니 메뉴에서 설정하세요.',
      removed: '어빌리티가 삭제된 리스너 {count}개를 제거했습니다.',
      listeningOff: '감지가 꺼져 있습니다. 켜려면 !crl on을 입력하세요.',
      readyHint: '리스너 {count}개. 메뉴는 !crl, 전체 명령어는 !crl help를 입력하세요.',
      apiSkipped:
        '리스너 "{name}"은(는) 이 API 명령어와 일치하지만 API 명령어를 건너뜁니다. 버전 1 리스너는 API 명령어도 확인했지만, 2.2.0 이전 업그레이드에서 이 동작이 빠졌습니다.',
      confirmAllowApi:
        'API 명령어를 건너뛰는 리스너 {count}개: {names}. 버전 1 리스너처럼 모두 API 명령어를 확인하게 할까요? 버전 2에서 만든 리스너도 API 명령어를 건너뛰므로, 각 리스너가 모두 !splay 같은 명령어에 반응해야 할 때만 계속하세요.',
      allowApiDone: '이제 리스너 {count}개가 API 명령어를 확인합니다.',
      allowApiNone: '모든 리스너가 이미 API 명령어를 확인합니다.',
      loopStopped:
        '리스너 "{name}"이(가) 짧은 시간에 너무 자주 발동해 꺼졌습니다. 명령어가 리스너를 다시 발동시키는 것으로 보입니다.',
      noCommands: '리스너 "{name}"에는 실행할 명령어가 없습니다.',
      tested: '"{name}"의 명령어를 실행했습니다(메시지 {count}개).',
      confirmDelete: '리스너 "{name}"와(과) 그 명령어를 삭제할까요? 이 작업은 되돌릴 수 없습니다.',
      deleted: '리스너 "{name}"을(를) 삭제했습니다.',
      inspectOn: '다음 채팅 메시지를 검사해 결과를 귓속말로 보내 드립니다.',
      inspectOff: '검사기를 껐습니다.',
      journalRebuilt: '"{help}" 및 "{deck}" 핸드아웃을 다시 만들었습니다.',
    },
    errors: {
      gmOnly: 'Customizable Roll Listener 명령어는 GM만 사용할 수 있습니다.',
      unexpected: '문제가 발생했습니다: {message}',
      unknownCommand: '알 수 없는 명령어 "{command}"입니다.',
      badOption: '알 수 없는 옵션 --{option}입니다.',
      notFound: '"{name}"(이)라는 리스너가 없습니다.',
      nameRequired: '리스너 이름을 입력하세요.',
      nameInvalid: '"{name}"은(는) 이름으로 사용할 수 없습니다.',
      nameTaken: '"{name}"(이)라는 리스너가 이미 있습니다.',
      badOnOff: '"{value}"은(는) --{option}에 사용할 수 없는 값입니다.',
      badType: '알 수 없는 메시지 유형: {value}.',
      badRegex: '정규식 "{term}"이(가) 올바르지 않습니다: {error}',
      tooManyTerms: '리스너 하나가 찾을 수 있는 텍스트는 최대 {max}개입니다.',
      badField: '템플릿 필드 조건 "{term}"을(를) 읽을 수 없습니다.',
      tooManyFields: '리스너 하나가 확인할 수 있는 템플릿 필드는 최대 {max}개입니다.',
      badResult: '알 수 없는 굴림 결과: {value}.',
      badComparison: '"{value}"은(는) --{option}에 사용할 수 없는 값입니다.',
      badDice: '"{value}"은(는) --dice에 사용할 수 없는 값입니다.',
      badCooldown: '"{value}"은(는) --cooldown에 사용할 수 없는 값입니다.',
      badSpeaker: '"{value}"은(는) --speaker에 사용할 수 없는 값입니다.',
      badButtons: '"{value}"은(는) --buttons에 사용할 수 없는 값입니다.',
      badHide: '"{value}"은(는) --hide에 사용할 수 없는 값입니다.',
      buttonGone: '이 버튼은 너무 오래되어 사용할 수 없습니다.',
      noStore: '저장용 캐릭터를 만들 수 없습니다.',
      badSetting: '알 수 없는 설정 "{key}"입니다.',
      badSettingValue: '"{value}"은(는) {key}에 사용할 수 없는 값입니다.',
    },
    hints: {
      gmOnly: 'GM에게 리스너 설정을 요청하세요.',
      unknownCommand: '모든 명령어를 보려면 !crl help를 입력하세요.',
      badOption:
        '옵션은 --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name, --commands입니다.',
      notFound: '!crl을 입력하면 리스너 목록을 볼 수 있습니다.',
      nameInvalid:
        '최대 {max}자까지 쓸 수 있으며, | { } [ ] \\ @ % # ? ~ 와 "--"는 쓸 수 없고 "-"로 시작할 수 없습니다.',
      badOnOff: 'on 또는 off를 사용하세요.',
      badField:
        '필드 이름, 그다음 = (같음), != (같지 않음), ~ (포함) 또는 !~ (포함하지 않음), 그다음 값을 쓰세요. 예: subcategory=Attack. 굴림의 필드는 검사로 확인할 수 있습니다.',
      badType: '메시지 유형: {types}.',
      badResult: 'crit, fumble, success, fail 중 하나를 사용하세요.',
      badComparison: '숫자, >=15나 <3 같은 비교, 또는 19-20 같은 범위를 사용하세요.',
      badDice: 'auto, any, 또는 20이나 d20 같은 주사위 종류를 사용하세요.',
      badCooldown: '0에서 3600 사이의 정수(초)를 사용하세요.',
      badSpeaker: 'default, crl, roller 중 하나를 사용하세요.',
      badButtons: 'default, roll20, crl 중 하나를 사용하세요.',
      badHide: 'default, on, off 중 하나를 사용하세요.',
      buttonGone:
        'CRL은 숨긴 버튼을 최근 {count}개까지만 보관합니다. 다시 굴리면 새 버튼이 나옵니다.',
      badSetting: '설정 항목: {keys}.',
      noStore: 'API 콘솔에서 오류를 확인한 뒤 샌드박스를 다시 시작하세요.',
    },
    help: {
      menu: '리스너 목록을 표시합니다.',
      new: '리스너를 만듭니다. 옵션도 바로 지정할 수 있습니다.',
      show: '리스너와 그 설정을 변경 버튼과 함께 표시합니다.',
      edit: '리스너를 변경합니다. 필터를 비우거나 -를 쓰면 그 필터를 지웁니다.',
      commands:
        '리스너의 명령어를 교체합니다. --commands 뒤의 내용은 모두 명령어로 쓰이므로 맨 마지막에 넣으세요.',
      enable: '리스너를 켜거나 끕니다.',
      move: '리스너를 확인 순서에서 앞이나 뒤로 옮깁니다.',
      test: '주사위 눈 20이 나온 것처럼 리스너의 명령어를 지금 실행합니다.',
      delete: '리스너와 그 명령어를 삭제합니다(먼저 확인).',
      allowApi:
        'API 명령어를 건너뛰는 모든 리스너가 버전 1 리스너처럼 API 명령어를 확인하게 합니다(먼저 확인).',
      inspect: '다음 채팅 메시지의 분석 내용과 그 메시지로 발동할 리스너를 귓속말로 보냅니다.',
      inspectOff: '검사할 메시지 대기를 중지합니다.',
      onOff: '감지 전체를 켜거나 끕니다.',
      config: '전역 설정을 표시하거나 변경합니다.',
      journal: '도움말 및 명령 덱 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 표시합니다.',
      optionsTitle: '옵션',
      options:
        '옵션: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name, --commands. ID 대신 이름을 써도 됩니다.',
      placeholders:
        '명령어에는 ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener}, ${field:name}을(를) 쓸 수 있습니다.',
      handouts: '"{help}" 핸드아웃에 모든 설명이 있고, "{deck}" 핸드아웃에는 버튼이 있습니다.',
    },
    store: {
      bio: '이 캐릭터는 Customizable Roll Listener 모드가 사용합니다. 어빌리티 하나가 리스너 하나이며, 어빌리티에는 실행할 명령어가, 설명에는 리스너의 규칙이 저장됩니다.',
      bioHelp:
        '명령어는 여기에서 편집할 수 있습니다. 규칙은 !crl이나 명령 덱 핸드아웃에서 변경하세요. 어빌리티를 삭제하면 해당 리스너도 삭제됩니다.',
    },
    deck: {
      subtitle: '명령 덱',
      listeners: '리스너',
      listenersDesc: '리스너를 확인하고, 만들고, 변경하고, 테스트합니다.',
      listening: '감지',
      listeningDesc: '모든 리스너를 한꺼번에 켜거나 끕니다.',
      tools: '도구',
      toolsDesc: '채팅 메시지 검사, 설정 변경, 핸드아웃 다시 만들기, 도움말 보기.',
      footer: '모든 명령어는 GM 전용입니다. 자세한 내용은 "{help}" 핸드아웃을 참고하세요.',
    },
    handout: {
      versionLabel: '버전',
      subtitle: '주사위 소리를 듣고, 액션을 들어라',
      footer: '모든 명령어의 버튼은 "{deck}" 핸드아웃에 있습니다.',
      overview: {
        heading: '개요',
        body: 'Customizable Roll Listener(CRL)는 채팅을 지켜보다가 메시지가 리스너와 일치하면 원하는 명령어를 실행합니다. 리스너는 롤 템플릿, 텍스트, 메시지를 보낸 사람, 그리고 메시지 속 굴림(치명타, 펌블, 성공, 실패, 합계, 주사위 눈)을 확인할 수 있습니다. 명령어로는 다른 모드의 명령어를 포함해 채팅에 입력할 수 있는 것은 무엇이든 쓸 수 있으므로, CRL로 소리 재생, 테이블 굴림, 감정 표현 게시, 상태 마커 적용 등을 할 수 있습니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '채팅에 !crl을 입력합니다(또는 명령 덱 핸드아웃에서 리스너를 클릭합니다).',
          '새 리스너를 클릭하고 치명타 소리 같은 이름을 붙입니다.',
          '굴림 결과 옆의 변경을 클릭하고 치명타를 선택합니다.',
          '명령어 설정을 클릭하고 실행할 내용을 입력합니다(예: !roll20AM --audio,play|Crit).',
          '테스트를 클릭해 명령어를 확인한 다음 공격 굴림을 합니다. 발동하지 않으면 다음 메시지 검사를 사용하세요.',
        ],
      },
      examples: {
        heading: '예시',
        points: [
          '어떤 시트든 치명타가 나오면 소리 재생: --results crit',
          'D&D 5e 2014 공격 템플릿에서 주사위 눈 1이 나오면 펌블 표 굴림: --templates atkdmg atk --natural 1',
          '굴림 테이블 결과에 반응: --text 전투',
          '특정 캐릭터만: --who Alice',
          '"근력" 굴림의 첫 번째 인라인 굴림 합계가 20 이상: --text 근력 && ## --total >=20',
        ],
        code: [
          '!crl new 치명타 소리 --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new 펌블 --natural 1 --dice 20 --commands /em 펌블을 냈다! \\\\ /roll 1t[Fumbles]',
          '!crl new 내레이터 --results crit fumble --speaker crl --commands /desc ${who}의 굴림 결과: ${result}!',
        ],
      },
      matching: {
        heading: '리스너가 확인하는 항목',
        points: [
          '리스너는 설정된 필터가 모두 일치하면 발동합니다. 비어 있는 필터는 모든 것과 일치합니다.',
          '롤 템플릿: atkdmg나 simple 같은 템플릿 이름. "none"은 템플릿이 없는 메시지와 일치합니다. 이름을 여러 개 쓰면 그중 하나만 일치해도 됩니다.',
          '메시지 유형: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll(Beacon 시트), api. 비어 있으면 api 명령어를 제외한 모든 유형을 확인합니다.',
          '텍스트: &&로 구분한 하나 이상의 텍스트로, 모두 들어 있어야 합니다. 대소문자는 구분하지 않습니다. 굴림 합계와 굴림 테이블 결과, 그리고 메시지의 원본 내용에서도 찾습니다. 원본 내용은 검사의 원본 내용 항목에 표시되며, Beacon 카드의 경우 그 HTML입니다.',
          '텍스트 속 ##은 인라인 굴림을 나타내며, 이때 굴림 확인은 그 자리에서 찾은 굴림만 봅니다. ##이 없으면 메시지의 모든 굴림을 확인합니다.',
          '텍스트는 일반 텍스트 대신 정규식으로 쓸 수도 있습니다(--regex on).',
          '제외 텍스트: &&로 구분한 텍스트로, 그중 하나라도 들어 있으면 리스너를 멈춥니다(예: --text sword --exclude dagger). 텍스트와 같은 방식으로 찾으며, --regex on이면 정규식으로 읽습니다.',
          '발언자/캐릭터: 채팅에 표시되는 이름, 또는 롤 템플릿 속 캐릭터 이름. 플레이어: 플레이어의 표시 이름.',
          '템플릿 필드: 검사에 나열되는 필드에 대한 조건으로, subcategory=Attack 또는 title~sword처럼 &&로 구분합니다. =와 !=는 값 전체를 비교하고, ~와 !~는 값 안에서 텍스트를 찾으며, 대소문자는 구분하지 않습니다. 없는 필드는 빈 값으로 취급합니다. 필드 하나를 뜻할 때는 --text 대신 이것을 쓰세요. --text는 Beacon 카드의 숨겨진 HTML도 검색하기 때문입니다.',
        ],
      },
      templates: {
        heading: '롤 템플릿 이름',
        points: [
          '롤 템플릿은 시트가 굴림 카드에 쓰는 레이아웃입니다. 이름은 매크로에서 template: 뒤에 오는 부분이므로 &{template:atkdmg}는 atkdmg 템플릿입니다. 이름은 시트마다 다릅니다.',
          '이름을 가장 빨리 찾는 방법: 다음 메시지 검사를 클릭하고 시트에서 굴린 뒤, CRL이 귓속말로 보내 주는 롤 템플릿 줄을 읽습니다.',
          '시트 버튼의 매크로나 GitHub에 있는 시트 소스에서도 이름을 확인할 수 있습니다. 소스에서 각 템플릿은 <rolltemplate class="sheet-rolltemplate-NAME"> 형태입니다.',
          '주요 시트의 템플릿:',
        ],
        colSheet: '시트',
        colNames: '템플릿 이름',
        anyGame: '모든 게임(기본 제공)',
        links: '롤 템플릿 더 알아보기:',
        builtIn: 'Roll20: 기본 제공 롤 템플릿',
        dnd5e2014: 'Roll20: D&D 5e(2014) 롤 템플릿',
        sheets: 'Roll20 캐릭터 시트 소스',
      },
      rolls: {
        heading: '굴림 확인',
        points: [
          '굴림 결과: 치명타(주사위의 최댓값 또는 cs 범위), 펌블(1 또는 cf 범위), 성공(굴림에 적힌 목표값을 주사위 하나 이상이 충족, 예: 1d20>15 또는 주사위 풀 5d6>4), 실패(목표값이 있는 굴림에서 성공이 없음). 여러 결과를 지정하면 그중 하나만 일치해도 됩니다.',
          '성공과 실패는 굴림 자체에 목표값이 있을 때만 작동합니다. D&D 시트의 공격, 내성 굴림, 판정은 1d20+5 같은 일반 굴림입니다. 시트는 AC나 DC를 모르기 때문에 성공이나 실패가 되지 않습니다. AC나 DC에 도달했을 때 반응하려면 >=15 같은 굴림 합계를 사용하세요.',
          '굴림 합계: 숫자, >=15 같은 비교, 또는 19-20 같은 범위.',
          '주사위 눈: 주사위에서 나온 눈(예: 20 또는 <=2).',
          '확인할 주사위: auto는 d20을 굴렸을 때 d20만 보므로, 피해 주사위가 최댓값을 내도 치명타로 치지 않습니다. 바꾸려면 any나 d100 같은 주사위 종류를 고르세요.',
          '버린 주사위(이점과 불리점)와 다시 굴린 주사위는 무시합니다.',
          'D&D 5E by Roll20(2014) 시트는 항상 d20을 두 개(r1과 r2) 굴립니다. CRL은 시트가 채택한 쪽을 확인합니다. 일반 굴림에서는 r1, 이점에서는 높은 쪽, 불리점에서는 낮은 쪽입니다. 시트가 항상 이점으로 굴리도록 설정되어 있으면 둘 다 표시되고 플레이어가 고르므로 CRL은 둘 다 확인합니다. 텍스트에 r2=##가 있는 리스너는 여전히 r2를 확인합니다.',
          '굴림 하나 이상이 모든 굴림 조건을 충족하면 리스너가 발동합니다.',
        ],
      },
      commands: {
        heading: '채팅 명령어',
        intro: '모든 명령어는 GM 전용입니다. 리스너는 이름이나 ID로 지정할 수 있습니다.',
        mods: 'ScriptCards 같은 다른 모드도 이 명령어를 보낼 수 있습니다. 응답은 GM에게 귓속말로 전달됩니다.',
        colCommand: '명령어',
        colDesc: '기능',
      },
      options: {
        heading: '리스너 옵션',
        intro:
          '!crl new 또는 !crl edit에 붙여 씁니다. 필터를 비우거나 -를 쓰면 그 필터를 지웁니다. --commands는 맨 마지막에 와야 합니다.',
        colOption: '옵션',
        colDesc: '의미',
        templates:
          '롤 템플릿 이름(공백으로 구분). none = 템플릿 없음. 위의 롤 템플릿 이름을 참고하세요.',
        types: '메시지 유형(공백으로 구분): {types}.',
        text: '찾을 텍스트. 여러 텍스트는 &&로 구분합니다. ##은 인라인 굴림을 나타냅니다.',
        exclude:
          '리스너를 멈추는 텍스트. 하나라도 들어 있으면 발동하지 않습니다. 여러 텍스트는 &&로 구분합니다. --text와 같은 방식으로 찾습니다.',
        regex: 'on이면 텍스트를 정규식으로, off면 일반 텍스트로 읽습니다.',
        who: '발언자 또는 캐릭터 이름(쉼표로 구분).',
        players: '플레이어 표시 이름(쉼표로 구분).',
        fields:
          '템플릿 필드 조건(&&로 구분): name=value (같음), name!=value (같지 않음), name~text (포함), name!~text (포함하지 않음). --regex on이면 ~는 정규식으로 읽습니다.',
        results:
          'crit, fumble, success, fail 중 하나 이상. success와 fail은 1d20>15처럼 굴림에 목표값이 있어야 합니다.',
        total: '굴림 합계: 15, >=15, <5 또는 19-20.',
        natural: '주사위 눈: 20, <=2 또는 19-20.',
        dice: 'auto, any, 또는 20 같은 주사위 종류.',
        cooldown: '리스너가 다시 발동할 수 있을 때까지의 시간(초).',
        stop: 'on이면 이 리스너가 발동한 뒤 이후 리스너를 확인하지 않습니다.',
        speaker: 'default, crl 또는 roller.',
        buttons: '[label](!command) 버튼의 모양: default, roll20(분홍) 또는 crl(어두운색).',
        hide: 'on이면 버튼의 명령어를 플레이어에게 숨기고, off면 그대로 둡니다. default도 쓸 수 있습니다.',
        enabled: 'on 또는 off.',
        name: '리스너 이름을 바꿉니다.',
        commands: '실행할 명령어. 줄은 \\\\로 구분합니다.',
      },
      placeholders: {
        heading: '플레이스홀더',
        intro: '리스너가 발동하면 명령어 속 이 항목들이 치환됩니다.',
        colName: '플레이스홀더',
        colDesc: '치환되는 값',
        who: '채팅에 표시되는 이름.',
        character: '롤 템플릿의 캐릭터 이름, 또는 채팅에 표시되는 이름.',
        characterid:
          '굴린 캐릭터의 ID. 이름이 같은 캐릭터가 여럿일 때 씁니다. 시트가 이름만 제공하고 그 이름에 해당하는 캐릭터가 둘 이상일 수 있으면 비어 있습니다.',
        player: '플레이어의 표시 이름.',
        playerid: '굴린 플레이어의 ID. 다른 모드가 굴렸으면 비어 있습니다.',
        rollid:
          '리스너가 발동할 때마다 새로 바뀌고, 그 리스너의 모든 명령어에서 같은 코드. SmartAoE는 이 코드로 첫 번째 클릭만 받아들입니다.',
        template: '롤 템플릿 이름.',
        total: '일치한 굴림(또는 첫 번째 굴림)의 합계.',
        natural: '그 굴림의 d20(또는 첫 번째 주사위) 눈.',
        result: '굴림 결과를 지정했을 때 crit, fumble, success, fail 중 하나.',
        expression: '1d20+5 같은 굴림 식.',
        table: '그 굴림의 굴림 테이블 결과.',
        listener: '리스너 이름.',
        field: '${field:rname} 같은 롤 템플릿 필드(인라인 굴림은 합계로 표시).',
      },
      running: {
        heading: '명령어 실행 방식',
        points: [
          '각 줄은 별도의 채팅 메시지로 보내집니다. 단, 여러 줄에 걸친 {{ … }} 블록(롤 템플릿이나 ScriptCards 스크립트)은 하나로 묶어 보냅니다.',
          '명령어는 리스너별 설정이나 전역 설정에 따라 CRL 또는 굴린 캐릭터 이름으로 보내집니다. 다른 모드에는 CRL이 보낸 명령어가 API에서 온 것으로 보입니다.',
          '명령어에는 인라인 굴림, 롤 템플릿, @{Character|attribute}, %{Character|ability}를 쓸 수 있습니다. 선택한 토큰 참조(@{selected|…})와 질의(?{…})는 답할 사람이 없으므로 작동하지 않습니다.',
          '버튼은 [label](!command) 형식으로 씁니다. 버튼 스타일에서 Roll20의 분홍색과 CRL의 어두운 스타일 중 하나를 고릅니다.',
          '버튼 명령어 숨기기를 켜면 플레이어가 버튼의 동작을 읽을 수 없습니다. 버튼에는 코드만 들어가고 명령어는 CRL이 보관합니다. 라벨은 그대로 보이므로 합계를 비밀로 하려면 라벨에 ${total}을 넣지 마세요. 시트 자체의 굴림은 바뀌지 않습니다. 명령어 속 질의, @{selected|…}, @{target|…}는 @ 대신 &#64;, ? 대신 &#63;로 쓰면 그대로 작동합니다.',
          '숨긴 명령어는 CRL이 직접 보내므로 다른 모드에는 플레이어가 아니라 API에서 온 것으로 보입니다. SmartAoE에는 --selectedID|${characterid} --playerID|${playerid} 를 덧붙이세요.',
          '플레이어와 GM이 각각 버튼을 받으면 두 버튼 모두 작동합니다. SmartAoE 1.5.0 이상에서는 두 버튼 모두에 --once|${rollid} 를 덧붙이세요. 첫 번째 클릭이 효과를 배치하고, 나중에 클릭한 사람에게는 버튼을 더 이상 사용할 수 없다고 알립니다.',
          '굴린 플레이어가 GM이면, gm에게 보내는 귓속말과 내용이나 버튼이 같은 경우 그 플레이어에게 보내는 귓속말은 생략됩니다.',
          '리스너는 순서대로 확인합니다. 여기서 확인 중단이 설정된 리스너가 발동하면 같은 메시지로 이후 리스너는 발동하지 않습니다.',
          '쿨다운이 있으면 리스너는 그 시간(초) 동안 다시 발동하지 않습니다.',
          'CRL은 자신의 메시지를 무시합니다. 그래도 리스너가 10초 안에 20번 넘게 발동하면 그 리스너를 끄고 GM에게 알립니다.',
        ],
      },
      inspector: {
        heading: '검사기',
        points: [
          '다음 메시지 검사를 클릭한 뒤 굴립니다. CRL은 확인한 내용을 귓속말로 보냅니다. 메시지 유형, 발언자, 캐릭터, 템플릿과 그 필드, 모든 굴림과 주사위, 리스너가 검색하는 텍스트, 원본 내용(Roll20이 보낸 그대로의 메시지로, 삽입된 이미지는 줄여서 표시하며, --text도 여기서 검색함), 각 리스너가 발동했거나 발동하지 않은 이유.',
          '시트의 템플릿 이름을 찾거나, Beacon 시트(예: D&D 2024)가 무엇을 보내는지 확인할 때 쓰세요.',
          'Beacon 시트는 롤 템플릿 대신 굴림 카드를 게시합니다. CRL은 이것도 읽습니다. 카드의 첫 번째 클래스가 템플릿(D&D 2024는 dnd-2024)이 되고, 캐릭터, 제목(예: 민첩 판정), 하위 분류가 필드가 됩니다. 분석 내역의 각 굴림도 굴림으로 처리되므로 치명타, 펌블, 합계, 주사위 눈 확인이 작동합니다.',
        ],
      },
      settings: {
        heading: '설정',
        intro:
          '!crl config나 설정 버튼으로 변경합니다. 일부는 모드의 One-Click 옵션에서도 설정할 수 있습니다.',
        colKey: '설정 키',
        colName: '이름',
        colDesc: '설명',
      },
      storage: {
        heading: '리스너 저장 위치',
        body: '각 리스너는 보관된 "{character}" 캐릭터의 어빌리티입니다. 어빌리티에 명령어가 저장되므로 저널에서 전체 매크로 편집기로 편집할 수 있습니다. 어빌리티 설명에는 리스너의 규칙이 저장되어, 게임을 복사해도 리스너가 유지됩니다. 어빌리티를 삭제하면 해당 리스너도 삭제되며, 직접 추가한 어빌리티는 꺼진 상태로 메뉴에 나타납니다.',
      },
      upgrading: {
        heading: '버전 1에서 업그레이드',
        points: [
          '버전 1 리스너는 처음 시작할 때 변환되며 명령어는 그대로 유지됩니다.',
          '일반 문자로만 된 텍스트는 일반 텍스트가 되며 이제 대소문자를 구분하지 않습니다. 정규식 기호를 쓴 텍스트는 정규식으로 남습니다.',
          '굴림 결과는 있지만 ##이 없는 리스너는 예전에는 "not parseable" 오류로 실패했지만, 이제는 메시지의 모든 굴림을 확인합니다.',
          '이제 실패는 목표값이 있는 굴림에서 성공이 없는 경우를 뜻합니다. 목표값과 정확히 같은 굴림은 성공입니다.',
          '버전 1은 !splay fireballsound 같은 API 명령어를 포함해 모든 메시지를 확인했으므로, 변환된 리스너는 모든 메시지 유형을 확인합니다. 버전 2.0.0~2.1.0에서 업그레이드된 리스너는 API 명령어를 건너뜁니다. 그런 리스너가 처음으로 API 명령어와 일치하게 되면 CRL이 GM에게 이를 고치는 버튼을 귓속말로 보냅니다.',
          '업그레이드된 리스너를 한 번에 고치려면 !crl allowapi를 입력하세요. API 명령어를 건너뛰는 리스너를 보여 주고 변경하기 전에 묻습니다.',
          '버전 1 명령어도 계속 쓸 수 있습니다:',
        ],
        colV1: '버전 1',
        colV2: '버전 2',
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          '아무 일도 일어나지 않음: 감지와 해당 리스너가 켜져 있는지 확인한 뒤, 검사기로 어느 필터가 일치하지 않는지 확인하세요.',
          '시트의 굴림이 인식되지 않음: 굴림 하나를 검사하세요. 표시되는 템플릿 이름과 필드가 필터에 쓸 값입니다.',
          'Beacon 시트(예: D&D 2024)의 굴림을 모드가 보려면 Experimental Mod 샌드박스가 필요합니다.',
          '@{…}나 %{…}를 쓰는 명령어는 !crl로 입력하면 그 부분이 사라집니다. 저널에서 어빌리티를 직접 편집하세요.',
          '피해 주사위가 치명타로 계산됨: 확인할 주사위를 d20으로 설정하세요.',
          '오류는 "Customizable Roll Listener" 접두어와 함께 API 콘솔에 기록됩니다.',
        ],
      },
      languages: {
        heading: '언어',
        body: '!crl config language 또는 One-Click 옵션 Language로 언어를 선택하세요. 지원 언어:',
        colCode: '코드',
        colName: '언어',
        colNative: '원어 이름',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
      },
      credits: {
        heading: '크레딧',
        original: '원작자:',
        maintainer: '버전 2 제작:',
        support: '문제는 Roll20 포럼이나 GitHub 저장소에 보고하세요.',
        wiki: '버전 1 위키 페이지',
      },
    },
    welcome: {
      body: "**Customizable Roll Listener {version}** 설치 완료. 조건에 맞는 굴림이나 메시지가 채팅에 나타나면 채팅 명령어를 실행합니다. '{button}'로 첫 리스너를 만들거나 도움말 핸드아웃을 여세요.",
    },
    ready: {
      body: '**Customizable Roll Listener {version}** 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
  };

  const TRANSLATION$7 = {
    titles: {
      settings: 'Ustawienia CRL',
      languages: 'Wybierz język',
      help: 'Polecenia CRL',
      confirm: 'Potwierdź',
      inspect: 'Inspektor CRL',
      listener: 'Listener „{name}”',
      listenerCommands: 'Polecenia: {name}',
    },
    menu: {
      listening: 'Nasłuchiwanie',
      listeners: 'Listenery (sprawdzane w tej kolejności)',
      noListeners: 'Nie ma jeszcze listenerów. Kliknij Nowy listener, aby go utworzyć.',
      noCommands: 'Nie ma jeszcze poleceń.',
      commandsHint:
        'Wpisując polecenia na czacie, oddzielaj wiersze znakami \\\\. Przy odwołaniach @{...} lub %{...} edytuj zamiast tego zdolność w Dzienniku, bo czat podmienia je, zanim CRL je zobaczy.',
    },
    buttons: {
      back: 'Wstecz',
      change: 'Zmień',
      confirmDelete: 'Tak, usuń',
      delete: 'Usuń',
      edit: 'Edytuj',
      help: 'Pomoc',
      inspect: 'Zbadaj następną wiadomość',
      inspectOff: 'Przestań badać',
      new: 'Nowy listener',
      openJournal: 'Otwórz w Dzienniku',
      rebuildJournal: 'Odtwórz materiały',
      rename: 'Zmień nazwę',
      setCommands: 'Ustaw polecenia',
      settings: 'Ustawienia',
      test: 'Testuj',
      enable: 'Włącz',
      disable: 'Wyłącz',
      menu: 'Listenery',
      turnOn: 'Nasłuchiwanie wł.',
      turnOff: 'Nasłuchiwanie wył.',
      hideReady: 'Ukryj przy wczytaniu',
      allowApi: 'Sprawdzaj polecenia API',
      allowApiAll: 'Napraw wszystkie listenery',
      confirmAllowApi: 'Tak, zmień je',
    },
    prompts: {
      newName: 'Nazwa nowego listenera',
      name: 'Nowa nazwa',
      target: 'Nazwa listenera',
      commands: 'Polecenia - oddzielaj wiersze dwoma ukośnikami odwrotnymi',
      templates:
        'Szablony rzutów oddzielone spacjami - none = bez szablonu - puste dla dowolnego - Zbadaj pokazuje szablon rzutu',
      types: 'Typy wiadomości oddzielone spacjami - puste dla wszystkich oprócz api',
      text: 'Tekst do wyszukania - zobacz materiał Pomoc - puste dla dowolnego',
      exclude: 'Tekst zatrzymujący listener - fragmenty oddzielaj && - puste aby nic nie wykluczać',
      regex: 'Jak czytać tekst',
      who: 'Nazwy nadawców lub postaci oddzielone przecinkami - puste dla każdego',
      players: 'Nazwy graczy oddzielone przecinkami - puste dla każdego',
      fields: 'Pola szablonu np. subcategory=Attack && title~sword - puste dla dowolnych',
      results: 'Wynik rzutu',
      total: 'Suma rzutu np. 15 lub 19-20 - zobacz materiał Pomoc - puste dla dowolnej',
      natural: 'Naturalny wynik kości np. 20 lub 1-2 - puste dla dowolnego',
      dice: 'Które kości są sprawdzane',
      cooldown: 'Sekundy oczekiwania przed ponownym uruchomieniem - 0 bez czekania',
      speaker: 'Wysyłaj polecenia jako',
      buttons: 'Styl przycisków',
      hide: 'Ukryj polecenia przycisków przed graczami',
    },
    choices: {
      critOrFumble: 'Krytyczny sukces lub krytyczna porażka',
    },
    values: {
      on: 'Włączone',
      off: 'Wyłączone',
      none: 'Brak',
      any: 'Dowolne',
      allButApi: 'Dowolne (bez poleceń API)',
      plain: 'Zwykły tekst',
      regex: 'Wyrażenie regularne',
      diceAuto: 'Auto (d20, jeśli rzucono)',
      diceAny: 'Dowolna kość',
      seconds: '{seconds} s',
      speaker: {
        default: 'Ustawienie domyślne',
        crl: 'CRL',
        roller: 'Rzucający',
      },
      buttons: {
        roll20: 'Roll20 (różowy)',
        crl: 'CRL (ciemny)',
      },
    },
    results: {
      crit: 'Krytyczny sukces',
      fumble: 'Krytyczna porażka',
      success: 'Sukces',
      fail: 'Porażka',
    },
    fields: {
      enabled: 'Włączony',
      templates: 'Szablony rzutów',
      types: 'Typy wiadomości',
      text: 'Tekst',
      exclude: 'Tekst wykluczony',
      regex: 'Tekst to',
      who: 'Nadawcy / postacie',
      players: 'Gracze',
      fields: 'Pola szablonu',
      results: 'Wynik rzutu',
      total: 'Suma rzutu',
      natural: 'Naturalna kość',
      dice: 'Sprawdzane kości',
      cooldown: 'Czas odnowienia',
      stop: 'Zatrzymaj po tym',
      speaker: 'Wysyłaj jako',
      buttons: 'Styl przycisków',
      hide: 'Ukryj polecenia przycisków',
      commands: 'Polecenia',
    },
    settings: {
      enabled: {
        label: 'Nasłuchiwanie',
        desc: 'Włącza lub wyłącza wszystkie listenery naraz.',
      },
      speaker: {
        label: 'Wysyłaj polecenia jako',
        desc: 'Jako kto są wysyłane polecenia listenerów, chyba że listener ustawia inaczej: CRL albo postać (lub gracz), której wiadomość go uruchomiła.',
      },
      buttonStyle: {
        label: 'Styl przycisków',
        desc: 'Jak wyglądają przyciski [label](!command) w poleceniach listenerów, chyba że listener ustawia inaczej: różowy styl Roll20 albo ciemny styl CRL.',
      },
      hideButtonCommands: {
        label: 'Ukryj polecenia przycisków',
        desc: 'Gracze nie widzą polecenia kryjącego się za przyciskiem ani zawartej w nim sumy obrażeń. Szepty do MG pozostają bez zmian.',
      },
      listenToMods: {
        label: 'Słuchaj innych modów',
        desc: 'Czy wiadomości wysyłane na czat przez inne mody mogą uruchamiać listenery. CRL nigdy nie reaguje na własne wiadomości.',
      },
      language: {
        label: 'Język',
        desc: 'Język menu, komunikatów i materiałów.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy wczytaniu',
        desc: 'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      },
    },
    inspect: {
      type: 'Typ',
      who: 'Nadawca',
      character: 'Postać',
      player: 'Gracz',
      template: 'Szablon rzutu',
      keys: 'Właściwości wiadomości',
      extras: 'Dodatkowe dane wiadomości',
      fields: 'Pola szablonu',
      rolls: 'Rzuty',
      dice: 'kości',
      table: 'tabela',
      target: 'ma próg sukcesu',
      notKept: 'karta go nie zachowała, więc nie jest sprawdzany',
      crit: 'krytyczny sukces',
      fumble: 'krytyczna porażka',
      text: 'Tekst (tak, jak czytają go listenery)',
      raw: 'Surowa treść',
      listeners: 'Listenery',
      matched: 'uruchomiłby: {result}',
      reasons: {
        disabled: 'wyłączony',
        type: 'typ wiadomości nie pasuje',
        template: 'szablon rzutu nie pasuje',
        who: 'nadawca lub postać nie pasuje',
        player: 'gracz nie pasuje',
        field: 'pole szablonu nie pasuje',
        text: 'nie znaleziono tekstu',
        exclude: 'znaleziono wykluczony tekst',
        roll: 'żaden rzut nie spełnia warunków rzutu',
      },
    },
    messages: {
      upgraded:
        'Zaktualizowano z wersji 1. Przekonwertowano listenery ({count}) z zachowaniem ich poleceń.',
      restored: 'Przywrócono listenery ({count}) z postaci-magazynu.',
      adopted:
        'Znaleziono zdolności ({count}) na postaci-magazynie bez reguł listenera. Dodano je jako wyłączone; skonfiguruj je w menu.',
      removed: 'Usunięto listenery ({count}), których zdolności zostały skasowane.',
      listeningOff: 'Nasłuchiwanie jest wyłączone. Wpisz !crl on, aby je włączyć.',
      readyHint:
        'Listenery: {count}. Wpisz !crl, aby otworzyć menu, lub !crl help, aby zobaczyć wszystkie polecenia.',
      apiSkipped:
        'Listener „{name}” pasowałby do tego polecenia API, ale pomija polecenia API. Listenery z wersji 1 je sprawdzały; aktualizacje sprzed 2.2.0 to usunęły.',
      confirmAllowApi:
        'Listenery pomijające polecenia API ({count}): {names}. Czy wszystkie mają sprawdzać polecenia API, jak listenery z wersji 1? Listenery utworzone w wersji 2 też pomijają polecenia API, więc kontynuuj tylko wtedy, gdy każdy z nich ma reagować na polecenia takie jak !splay.',
      allowApiDone: 'Listenery sprawdzające teraz polecenia API: {count}.',
      allowApiNone: 'Wszystkie listenery już sprawdzają polecenia API.',
      loopStopped:
        'Listener „{name}” uruchamiał się zbyt często w krótkim czasie, prawdopodobnie dlatego, że jego polecenia uruchamiają go ponownie, więc został wyłączony.',
      noCommands: 'Listener „{name}” nie ma poleceń do wykonania.',
      tested: 'Wykonano polecenia listenera „{name}” (wiadomości: {count}).',
      confirmDelete: 'Usunąć listener „{name}” i jego polecenia? Tej operacji nie można cofnąć.',
      deleted: 'Usunięto listener „{name}”.',
      inspectOn: 'Następna wiadomość na czacie zostanie zbadana, a wynik wysłany Ci szeptem.',
      inspectOff: 'Inspektor został wyłączony.',
      journalRebuilt: 'Odtworzono materiały „{help}” i „{deck}”.',
    },
    errors: {
      gmOnly: 'Tylko MG może używać poleceń Customizable Roll Listener.',
      unexpected: 'Coś poszło nie tak: {message}',
      unknownCommand: 'Nieznane polecenie „{command}”.',
      badOption: 'Nieznana opcja --{option}.',
      notFound: 'Nie ma listenera o nazwie „{name}”.',
      nameRequired: 'Podaj nazwę listenera.',
      nameInvalid: 'Nie można użyć nazwy „{name}”.',
      nameTaken: 'Listener o nazwie „{name}” już istnieje.',
      badOnOff: 'Wartość „{value}” jest nieprawidłowa dla --{option}.',
      badType: 'Nieznane typy wiadomości: {value}.',
      badRegex: 'Wyrażenie regularne „{term}” jest nieprawidłowe: {error}',
      tooManyTerms: 'Listener może szukać najwyżej {max} fragmentów tekstu.',
      badField: 'Nie można odczytać warunku pola szablonu „{term}”.',
      tooManyFields: 'Listener może sprawdzać najwyżej {max} pól szablonu.',
      badResult: 'Nieznane wyniki rzutu: {value}.',
      badComparison: 'Wartość „{value}” jest nieprawidłowa dla --{option}.',
      badDice: 'Wartość „{value}” jest nieprawidłowa dla --dice.',
      badCooldown: 'Wartość „{value}” jest nieprawidłowa dla --cooldown.',
      badSpeaker: 'Wartość „{value}” jest nieprawidłowa dla --speaker.',
      badButtons: 'Wartość „{value}” jest nieprawidłowa dla --buttons.',
      badHide: 'Wartość „{value}” jest nieprawidłowa dla --hide.',
      buttonGone: 'Ten przycisk jest zbyt stary, aby go użyć.',
      noStore: 'Nie udało się utworzyć postaci-magazynu.',
      badSetting: 'Nieznane ustawienie „{key}”.',
      badSettingValue: 'Wartość „{value}” jest nieprawidłowa dla {key}.',
    },
    hints: {
      gmOnly: 'Poproś MG o skonfigurowanie listenerów.',
      unknownCommand: 'Wpisz !crl help, aby zobaczyć wszystkie polecenia.',
      badOption:
        'Opcje to --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name i --commands.',
      notFound: 'Wpisz !crl, aby zobaczyć listę listenerów.',
      nameInvalid:
        'Użyj najwyżej {max} znaków, bez tych: | { } [ ] \\ @ % # ? ~ ani „--”, i nie zaczynaj od „-”.',
      badOnOff: 'Użyj on lub off.',
      badField:
        'Użyj nazwy pola, potem = (jest), != (nie jest), ~ (zawiera) lub !~ (nie zawiera), a potem wartości, np. subcategory=Attack. Zbadaj pokazuje pola rzutu.',
      badType: 'Typy wiadomości to: {types}.',
      badResult: 'Użyj crit, fumble, success lub fail.',
      badComparison: 'Użyj liczby, porównania, np. >=15 lub <3, albo zakresu, np. 19-20.',
      badDice: 'Użyj auto, any lub rozmiaru kości, np. 20 lub d20.',
      badCooldown: 'Użyj liczby całkowitej sekund od 0 do 3600.',
      badSpeaker: 'Użyj default, crl lub roller.',
      badButtons: 'Użyj default, roll20 lub crl.',
      badHide: 'Użyj default, on lub off.',
      buttonGone:
        'CRL przechowuje tylko najnowsze ukryte przyciski (limit: {count}). Wykonaj rzut ponownie, aby dostać nowy.',
      badSetting: 'Ustawienia to: {keys}.',
      noStore: 'Sprawdź błędy w konsoli API, a następnie uruchom ponownie piaskownicę.',
    },
    help: {
      menu: 'Pokaż listę listenerów.',
      new: 'Utwórz listener. Opcje można dodać od razu.',
      show: 'Pokaż listener i jego ustawienia z przyciskami do ich zmiany.',
      edit: 'Zmień listener. Pozostaw filtr pusty (lub użyj -), aby go wyczyścić.',
      commands:
        'Zastąp polecenia listenera. Używane jest wszystko po --commands, więc umieść to na końcu.',
      enable: 'Włącz lub wyłącz listener.',
      move: 'Przesuń listener wcześniej lub później w kolejności sprawdzania listenerów.',
      test: 'Wykonaj teraz polecenia listenera, jakby wypadła naturalna 20.',
      delete: 'Usuń listener i jego polecenia (z potwierdzeniem).',
      allowApi:
        'Każdy listener pomijający polecenia API zacznie je sprawdzać, jak listenery z wersji 1 (z potwierdzeniem).',
      inspect:
        'Wyślij szeptem analizę następnej wiadomości na czacie i listę listenerów, które by uruchomiła.',
      inspectOff: 'Przestań czekać na wiadomość do zbadania.',
      onOff: 'Włącz lub wyłącz całe nasłuchiwanie.',
      config: 'Pokaż lub zmień ustawienia globalne.',
      journal: 'Odtwórz materiały Pomoc i Panel poleceń.',
      help: 'Pokaż tę listę.',
      optionsTitle: 'Opcje',
      options:
        'Opcje: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name i --commands. Zamiast identyfikatorów można używać nazw.',
      placeholders:
        'Polecenia mogą używać ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} i ${field:name}.',
      handouts: 'Materiał „{help}” wyjaśnia wszystko; materiał „{deck}” zawiera przyciski.',
    },
    store: {
      bio: 'Ta postać należy do moda Customizable Roll Listener. Każda zdolność to jeden listener: zdolność zawiera polecenia do wykonania, a jej opis zawiera reguły listenera.',
      bioHelp:
        'Tutaj możesz edytować polecenia. Reguły zmienisz za pomocą !crl lub w materiale Panel poleceń. Usunięcie zdolności usuwa jej listener.',
    },
    deck: {
      subtitle: 'Panel poleceń',
      listeners: 'Listenery',
      listenersDesc: 'Przeglądaj, twórz, zmieniaj i testuj listenery.',
      listening: 'Nasłuchiwanie',
      listeningDesc: 'Włącz lub wyłącz wszystkie listenery naraz.',
      tools: 'Narzędzia',
      toolsDesc:
        'Zbadaj wiadomość na czacie, zmień ustawienia, odtwórz materiały lub przeczytaj pomoc.',
      footer: 'Wszystkie polecenia są tylko dla MG. Szczegóły znajdziesz w materiale „{help}”.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Usłysz kości, usłysz akcję',
      footer: 'Przyciski wszystkich poleceń znajdują się w materiale „{deck}”.',
      overview: {
        heading: 'Przegląd',
        body: 'Customizable Roll Listener (CRL) obserwuje czat i wykonuje wybrane przez Ciebie polecenia, gdy wiadomość pasuje do listenera. Listener może sprawdzać szablon rzutu, tekst, nadawcę wiadomości oraz zawarte w niej rzuty: trafienia krytyczne, krytyczne porażki, sukcesy, porażki, sumy i naturalne wyniki kości. Poleceniem może być wszystko, co możesz wpisać na czacie, także polecenia innych modów, więc CRL może odtwarzać dźwięki, losować z tabel losowych, wysyłać wiadomości /em, nakładać znaczniki stanu i nie tylko.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Wpisz !crl na czacie (lub kliknij Listenery w materiale Panel poleceń).',
          'Kliknij Nowy listener i nadaj mu nazwę, np. Dźwięk krytyka.',
          'Kliknij Zmień obok Wynik rzutu i wybierz Krytyczny sukces.',
          'Kliknij Ustaw polecenia i wpisz, co ma zostać wykonane, np. !roll20AM --audio,play|Crit.',
          'Kliknij Testuj, aby sprawdzić polecenia, a potem wykonaj rzut na atak. Jeśli listener się nie uruchomi, użyj Zbadaj następną wiadomość.',
        ],
      },
      examples: {
        heading: 'Przykłady',
        points: [
          'Dźwięk przy każdym trafieniu krytycznym, z dowolnej karty postaci: --results crit',
          'Tabela krytycznych porażek przy naturalnej 1 w szablonie ataku D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reakcja na wynik tabeli losowej: --text Walka',
          'Tylko dla jednej postaci: --who Alicja',
          'Suma 20 lub więcej w pierwszym rzucie inline rzutu „Siła”: --text Siła && ## --total >=20',
        ],
        code: [
          '!crl new Dźwięk krytyka --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Pech --natural 1 --dice 20 --commands /em zalicza spektakularną wpadkę! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrator --results crit fumble --speaker crl --commands /desc ${who} wyrzuca: ${result}!',
        ],
      },
      matching: {
        heading: 'Co sprawdza listener',
        points: [
          'Listener uruchamia się, gdy pasują wszystkie jego filtry. Puste filtry pasują do wszystkiego.',
          'Szablony rzutów: nazwa szablonu, np. atkdmg lub simple. „none” pasuje do wiadomości bez szablonu. Kilka nazw oznacza dowolną z nich.',
          'Typy wiadomości: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (karty Beacon) i api. Gdy pole jest puste, sprawdzane są wszystkie typy oprócz poleceń api.',
          'Tekst: jeden lub więcej fragmentów tekstu, oddzielonych &&, które muszą wystąpić wszystkie. Wielkość liter nie ma znaczenia. Tekst jest wyszukiwany także w sumach rzutów i wynikach tabel losowych, a także w surowej treści wiadomości, którą Zbadaj pokazuje pod Surowa treść: w przypadku karty Beacon jest to jej HTML.',
          '## w tekście oznacza rzut inline; warunki rzutu dotyczą wtedy tylko znalezionych tam rzutów. Bez ## sprawdzany jest każdy rzut w wiadomości.',
          'Tekst może być wyrażeniem regularnym zamiast zwykłego tekstu (--regex on).',
          'Tekst wykluczony: fragmenty tekstu, oddzielone &&, które zatrzymują listener, gdy wystąpi którykolwiek z nich, np. --text sword --exclude dagger. Są wyszukiwane tak jak tekst, a przy --regex on czytane jako wyrażenia regularne.',
          'Nadawcy / postacie: nazwa wyświetlana na czacie lub nazwa postaci w szablonie rzutu. Gracze: wyświetlana nazwa gracza.',
          'Pola szablonu: warunki na polach, które wyświetla Zbadaj, np. subcategory=Attack lub title~sword, oddzielone &&. = i != porównują całą wartość, ~ i !~ szukają w niej tekstu, a wielkość liter nie ma znaczenia. Brakujące pole liczy się jako puste. Używaj tego zamiast --text, gdy chodzi o jedno pole, bo --text przeszukuje też ukryty HTML karty Beacon.',
        ],
      },
      templates: {
        heading: 'Nazwy szablonów rzutów',
        points: [
          'Szablon rzutu to układ, w jakim karta postaci wyświetla wyniki rzutów. Jego nazwa to część po template: w makrze, więc &{template:atkdmg} to szablon atkdmg. Każda karta ma własne nazwy.',
          'Najszybszy sposób na znalezienie nazwy: kliknij Zbadaj następną wiadomość, wykonaj rzut z karty postaci i odczytaj wiersz Szablon rzutu, który CRL wyśle Ci szeptem.',
          'Nazwę możesz też odczytać w makrze przycisku na karcie postaci albo w źródle karty na GitHubie, gdzie każdy szablon to <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Szablony popularnych kart postaci:',
        ],
        colSheet: 'Karta postaci',
        colNames: 'Nazwy szablonów',
        anyGame: 'Dowolna gra (wbudowane)',
        links: 'Więcej o szablonach rzutów:',
        builtIn: 'Roll20: wbudowane szablony rzutów',
        dnd5e2014: 'Roll20: szablony rzutów D&D 5e (2014)',
        sheets: 'Kod źródłowy kart postaci Roll20',
      },
      rolls: {
        heading: 'Warunki rzutów',
        points: [
          'Wynik rzutu: krytyczny sukces (najwyższa ścianka kości lub zakres cs), krytyczna porażka (1 lub zakres cf), sukces (co najmniej jedna kość osiąga próg zapisany w rzucie, np. 1d20>15 lub pula kości 5d6>4), porażka (rzut z progiem bez sukcesów). Kilka wyników oznacza dowolny z nich.',
          'Sukces i porażka działają tylko z rzutami, które zawierają własny próg. Ataki, rzuty obronne i testy atrybutów z kart D&D to zwykłe rzuty, np. 1d20+5, bo karta nie zna KP ani ST, więc nigdy nie są sukcesem ani porażką. Aby reagować na osiągnięcie KP lub ST, użyj opcji Suma rzutu, np. >=15.',
          'Suma rzutu: liczba, porównanie, np. >=15, lub zakres, np. 19-20.',
          'Naturalna kość: ścianka, na którą upadła kość, np. 20 lub <=2.',
          'Sprawdzane kości: auto bierze pod uwagę tylko d20, jeśli rzucono taką kością, więc kości obrażeń z najwyższym wynikiem nie liczą się jako krytyczne sukcesy. Aby to zmienić, wybierz Dowolna kość lub rozmiar, np. d100.',
          'Odrzucone kości (ułatwienie i utrudnienie) oraz przerzucone kości są ignorowane.',
          'Karta D&D 5E by Roll20 (2014) zawsze rzuca dwiema kośćmi d20 (r1 i r2). CRL sprawdza tę, którą karta zachowuje: r1 przy zwykłym rzucie, wyższą przy ułatwieniu i niższą przy utrudnieniu. Gdy karta jest ustawiona na rzut zawsze z ułatwieniem, pokazuje obie, a gracz wybiera, więc CRL sprawdza obie. Listener z r2=## w tekście nadal sprawdza r2.',
          'Listener uruchamia się, gdy co najmniej jeden rzut spełnia wszystkie warunki rzutu.',
        ],
      },
      commands: {
        heading: 'Polecenia czatu',
        intro:
          'Wszystkie polecenia są tylko dla MG. Listener można wskazać nazwą lub identyfikatorem.',
        mods: 'Inne mody, takie jak ScriptCards, również mogą wysyłać te polecenia. Ich odpowiedzi trafiają szeptem do MG.',
        colCommand: 'Polecenie',
        colDesc: 'Działanie',
      },
      options: {
        heading: 'Opcje listenera',
        intro:
          'Dodaj je do !crl new lub !crl edit. Pozostaw filtr pusty lub użyj -, aby go wyczyścić. --commands musi być ostatnie.',
        colOption: 'Opcja',
        colDesc: 'Znaczenie',
        templates:
          'Nazwy szablonów rzutów oddzielone spacjami. none = bez szablonu. Zobacz Nazwy szablonów rzutów powyżej.',
        types: 'Typy wiadomości oddzielone spacjami: {types}.',
        text: 'Tekst do znalezienia. Fragmenty oddzielaj &&. ## oznacza rzut inline.',
        exclude:
          'Tekst, który zatrzymuje listener: jeśli wystąpi którykolwiek fragment, listener się nie uruchomi. Fragmenty oddzielaj &&. Wyszukiwany tak jak --text.',
        regex: 'on, aby czytać tekst jako wyrażenia regularne, off dla zwykłego tekstu.',
        who: 'Nazwy nadawców lub postaci oddzielone przecinkami.',
        players: 'Wyświetlane nazwy graczy oddzielone przecinkami.',
        fields:
          'Warunki pól szablonu, oddzielone &&: name=value (jest), name!=value (nie jest), name~text (zawiera), name!~text (nie zawiera). Przy --regex on ~ czyta wyrażenie regularne.',
        results:
          'crit, fumble, success i/lub fail. success i fail wymagają progu w rzucie, np. 1d20>15.',
        total: 'Suma rzutu: 15, >=15, <5 lub 19-20.',
        natural: 'Naturalna ścianka kości: 20, <=2 lub 19-20.',
        dice: 'auto, any lub rozmiar kości, np. 20.',
        cooldown: 'Liczba sekund, zanim listener będzie mógł uruchomić się ponownie.',
        stop: 'on, aby po uruchomieniu tego listenera nie sprawdzać kolejnych.',
        speaker: 'default, crl lub roller.',
        buttons: 'Wygląd przycisków [label](!command): default, roll20 (różowy) lub crl (ciemny).',
        hide: 'on, aby ukryć przed graczami polecenia przycisków, off, aby ich nie ukrywać, lub default.',
        enabled: 'on lub off.',
        name: 'Zmienia nazwę listenera.',
        commands: 'Polecenia do wykonania. Oddzielaj wiersze znakami \\\\.',
      },
      placeholders: {
        heading: 'Symbole zastępcze',
        intro: 'Są podmieniane w poleceniach listenera, gdy się uruchomi.',
        colName: 'Symbol zastępczy',
        colDesc: 'Zastępowany przez',
        who: 'Nazwa wyświetlana na czacie.',
        character: 'Nazwa postaci z szablonu rzutu lub nazwa wyświetlana na czacie.',
        characterid:
          'ID postaci, która wykonała rzut, na wypadek gdy kilka postaci ma tę samą nazwę. Puste, gdy karta podaje tylko nazwę, a może ona oznaczać więcej niż jedną postać.',
        player: 'Wyświetlana nazwa gracza.',
        playerid: 'ID gracza, który wykonał rzut. Puste, gdy rzut wykonał inny mod.',
        rollid:
          'Kod, który jest nowy przy każdym uruchomieniu listenera i taki sam we wszystkich jego poleceniach. Dzięki niemu SmartAoE przyjmuje tylko pierwsze kliknięcie.',
        template: 'Nazwa szablonu rzutu.',
        total: 'Suma pasującego rzutu (lub pierwszego rzutu).',
        natural: 'Naturalny wynik d20 (lub pierwszej kości) tego rzutu.',
        result: 'crit, fumble, success lub fail, jeśli o któryś proszono.',
        expression: 'Wyrażenie rzutu, np. 1d20+5.',
        table: 'Wyniki tabel losowych z tego rzutu.',
        listener: 'Nazwa listenera.',
        field:
          'Pole szablonu rzutu, np. ${field:rname} (rzuty inline są pokazywane jako ich sumy).',
      },
      running: {
        heading: 'Jak wykonywane są polecenia',
        points: [
          'Każdy wiersz jest wysyłany jako osobna wiadomość na czacie, z wyjątkiem bloku {{ … }} rozciągniętego na kilka wierszy (szablonu rzutu lub skryptu ScriptCards), który pozostaje w całości.',
          'Polecenia są wysyłane jako CRL lub jako postać, która rzucała, zgodnie z ustawieniem listenera lub ustawieniami ogólnymi. Inne mody widzą polecenia wysłane przez CRL jako pochodzące z API.',
          'Polecenia mogą używać rzutów inline, szablonów rzutów, @{Character|attribute} i %{Character|ability}. Odwołania do zaznaczonego żetonu (@{selected|…}) i zapytania (?{…}) nie działają, bo nie ma kogo zapytać.',
          'Przyciski zapisuje się jako [label](!command). Styl przycisków nadaje im różowy wygląd Roll20 albo ciemny wygląd CRL.',
          'Ukryj polecenia przycisków sprawia, że gracze nie mogą odczytać, co robi przycisk: zawiera on tylko kod, a polecenie przechowuje CRL. Etykieta nadal jest widoczna, więc nie umieszczaj w niej ${total}, jeśli suma ma pozostać tajna. Sam rzut z karty postaci się nie zmienia. Zapytania, @{selected|…} i @{target|…} w poleceniu nadal działają, jeśli zamiast @ wpiszesz &#64;, a zamiast ? wpiszesz &#63;.',
          'Ukryte polecenie wysyła sam CRL, więc inne mody widzą je jako pochodzące z API, a nie od gracza. W przypadku SmartAoE dodaj --selectedID|${characterid} --playerID|${playerid}.',
          'Gdy gracz i MG dostają po przycisku, działają oba. W przypadku SmartAoE 1.5.0 lub nowszego dodaj do obu --once|${rollid}: pierwsze kliknięcie umieszcza efekt, a kto kliknie później, dowie się, że przycisk nie jest już dostępny.',
          'Gdy gracz, który rzucał, jest MG, szept do tego gracza jest pomijany, jeśli szept do gm zawiera to samo lub ma te same przyciski.',
          'Listenery są sprawdzane po kolei. Listener z ustawieniem Zatrzymaj po tym nie pozwala kolejnym listenerom uruchomić się na tej samej wiadomości.',
          'Czas odnowienia nie pozwala listenerowi uruchomić się ponownie przez podaną liczbę sekund.',
          'CRL ignoruje własne wiadomości. Jeśli listener mimo to uruchomi się więcej niż 20 razy w ciągu 10 sekund, zostanie wyłączony, a MG dostanie powiadomienie.',
        ],
      },
      inspector: {
        heading: 'Inspektor',
        points: [
          'Kliknij Zbadaj następną wiadomość, a potem wykonaj rzut. CRL wyśle szeptem to, co zobaczył: typ wiadomości, nadawcę, postać, szablon i jego pola, każdy rzut z kośćmi, tekst przeszukiwany przez listenery, surową treść (wiadomość w postaci wysłanej przez Roll20, ze skróconymi osadzonymi obrazami, którą przeszukuje też --text) oraz powód, dla którego każdy listener się uruchomił lub nie.',
          'Użyj go, aby poznać nazwę szablonu karty postaci lub zobaczyć, co wysyła karta Beacon (np. D&D 2024).',
          'Karty Beacon wysyłają okienka rzutów zamiast szablonów rzutów. CRL je odczytuje: szablon to pierwsza klasa okienka (dnd-2024 dla D&D 2024), postać, tytuł (np. test Zręczności) i subcategory stają się polami, a każdy rzut w rozbiciu jest rzutem, więc warunki krytycznego sukcesu, krytycznej porażki, sumy i naturalnej kości działają.',
        ],
      },
      settings: {
        heading: 'Ustawienia',
        intro:
          'Zmieniaj je za pomocą !crl config lub przycisku Ustawienia. Niektóre można też ustawić w opcjach One-Click moda.',
        colKey: 'Ustawienie',
        colName: 'Nazwa',
        colDesc: 'Opis',
      },
      storage: {
        heading: 'Gdzie przechowywane są listenery',
        body: 'Każdy listener to zdolność zarchiwizowanej postaci „{character}”. Zdolność przechowuje polecenia, więc możesz je edytować w Dzienniku w pełnym edytorze makr. Jej opis zawiera reguły listenera, dzięki czemu listenery przetrwają też skopiowanie gry. Usunięcie zdolności usuwa jej listener; zdolność dodana ręcznie pojawia się w menu jako wyłączona.',
      },
      upgrading: {
        heading: 'Aktualizacja z wersji 1',
        points: [
          'Listenery z wersji 1 są konwertowane przy pierwszym uruchomieniu i zachowują swoje polecenia.',
          'Tekst zawierający tylko zwykłe znaki staje się zwykłym tekstem i teraz nie rozróżnia wielkości liter. Tekst z symbolami wyrażeń regularnych pozostaje wyrażeniem regularnym.',
          'Listenery z wynikiem rzutu, ale bez ##, kończyły się wcześniej błędem „not parseable”; teraz sprawdzają każdy rzut w wiadomości.',
          'Porażka oznacza teraz rzut z progiem bez sukcesów; rzut równy progowi jest sukcesem.',
          'Wersja 1 sprawdzała każdą wiadomość, w tym polecenia API takie jak !splay fireballsound, więc przekonwertowane listenery sprawdzają każdy typ wiadomości. Listenery zaktualizowane przez wersje od 2.0.0 do 2.1.0 pomijają polecenia API; gdy taki listener po raz pierwszy pasowałby do polecenia API, CRL szepcze MG przycisk, który to naprawia.',
          'Aby naprawić naraz wszystkie zaktualizowane listenery, wpisz !crl allowapi. Polecenie wymienia listenery pomijające polecenia API i pyta przed ich zmianą.',
          'Polecenia z wersji 1 nadal działają:',
        ],
        colV1: 'Wersja 1',
        colV2: 'Wersja 2',
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Nic się nie dzieje: sprawdź, czy Nasłuchiwanie i listener są włączone, a potem użyj inspektora, aby zobaczyć, który filtr nie pasuje.',
          'Rzuty z karty postaci nie są rozpoznawane: zbadaj jeden z nich; nazwa szablonu i pola, które zobaczysz, to właśnie to, po czym należy filtrować.',
          'Karty Beacon (np. D&D 2024) wymagają piaskownicy Experimental, aby mody widziały ich rzuty.',
          'Polecenia używające @{…} lub %{…} tracą je po wpisaniu do !crl; zamiast tego edytuj zdolność w Dzienniku.',
          'Kości obrażeń liczone jako krytyczne sukcesy: ustaw Sprawdzane kości na d20.',
          'Błędy są zapisywane w konsoli API z przedrostkiem „Customizable Roll Listener”.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język za pomocą !crl config language lub opcji One-Click Language. Obsługiwane języki:',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Oryginalny mod autorstwa',
        maintainer: 'Wersja 2 autorstwa',
        support: 'Zgłaszaj problemy na forach Roll20 lub w repozytorium GitHub.',
        wiki: 'Strona wiki wersji 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** jest zainstalowany. Uruchamia polecenia czatu, gdy na czacie pojawi się pasujący rzut lub wiadomość. Utwórz pierwszego listenera przyciskiem {button} albo otwórz materiał Pomoc.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
  };

  const TRANSLATION$6 = {
    titles: {
      settings: 'Definições do CRL',
      languages: 'Escolha um idioma',
      help: 'Comandos do CRL',
      confirm: 'Confirme, por favor',
      inspect: 'Inspetor do CRL',
      listener: 'Ouvinte: {name}',
      listenerCommands: 'Comandos: {name}',
    },
    menu: {
      listening: 'Escuta',
      listeners: 'Ouvintes (verificados por esta ordem)',
      noListeners: 'Ainda não há ouvintes. Clique em Novo ouvinte para criar um.',
      noCommands: 'Ainda não há comandos.',
      commandsHint:
        'Separe as linhas com \\\\ ao escrever comandos no chat. Para referências @{...} ou %{...}, edite a habilidade no Diário, porque o chat substitui-as antes de o CRL as ver.',
    },
    buttons: {
      back: 'Voltar',
      change: 'Alterar',
      confirmDelete: 'Sim, apagar',
      delete: 'Apagar',
      edit: 'Editar',
      help: 'Ajuda',
      inspect: 'Inspecionar próxima mensagem',
      inspectOff: 'Parar de inspecionar',
      new: 'Novo ouvinte',
      openJournal: 'Abrir no Diário',
      rebuildJournal: 'Recriar folhetos',
      rename: 'Mudar o nome',
      setCommands: 'Definir comandos',
      settings: 'Definições',
      test: 'Testar',
      enable: 'Ligar',
      disable: 'Desligar',
      menu: 'Ouvintes',
      turnOn: 'Ligar escuta',
      turnOff: 'Desligar escuta',
      hideReady: 'Ocultar ao carregar',
      allowApi: 'Verificar comandos API',
      allowApiAll: 'Corrigir todos os ouvintes',
      confirmAllowApi: 'Sim, alterar',
    },
    prompts: {
      newName: 'Nome do novo ouvinte',
      name: 'Novo nome',
      target: 'Nome do ouvinte',
      commands: 'Comandos - separe as linhas com duas barras invertidas',
      templates:
        'Modelos de lançamento separados por espaços - none para nenhum modelo - vazio para qualquer um - Inspecionar mostra o modelo de um lançamento',
      types: 'Tipos de mensagem separados por espaços - vazio para qualquer um exceto api',
      text: 'Texto a procurar - consulte o folheto Help - vazio para qualquer um',
      exclude: 'Texto que bloqueia o ouvinte - separe os excertos com && - vazio para nenhum',
      regex: 'Como interpretar o texto',
      who: 'Nomes de autores ou personagens separados por vírgulas - vazio para qualquer um',
      players: 'Nomes de jogadores separados por vírgulas - vazio para qualquer um',
      fields: 'Campos do modelo como subcategory=Attack && title~sword - vazio para qualquer um',
      results: 'Resultado do lançamento',
      total:
        'Total do lançamento como 15 ou 19-20 - consulte o folheto Help - vazio para qualquer um',
      natural: 'Resultado natural do dado como 20 ou 1-2 - vazio para qualquer um',
      dice: 'Que dados as verificações consideram',
      cooldown: 'Segundos de espera antes de voltar a ser acionado - 0 para nenhum',
      speaker: 'Enviar comandos como',
      buttons: 'Estilo dos botões',
      hide: 'Ocultar aos jogadores os comandos dos botões',
    },
    choices: {
      critOrFumble: 'Crítico ou falha crítica',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      none: 'Nenhum',
      any: 'Qualquer um',
      allButApi: 'Qualquer um (exceto comandos da API)',
      plain: 'Texto simples',
      regex: 'Expressão regular',
      diceAuto: 'Auto (d20 se houver)',
      diceAny: 'Qualquer dado',
      seconds: '{seconds} s',
      speaker: {
        default: 'Definição predefinida',
        crl: 'CRL',
        roller: 'Quem lançou',
      },
      buttons: {
        roll20: 'Roll20 (rosa)',
        crl: 'CRL (escuro)',
      },
    },
    results: {
      crit: 'Crítico',
      fumble: 'Falha crítica',
      success: 'Sucesso',
      fail: 'Falha',
    },
    fields: {
      enabled: 'Ligado',
      templates: 'Modelos de lançamento',
      types: 'Tipos de mensagem',
      text: 'Texto',
      exclude: 'Texto excluído',
      regex: 'O texto é',
      who: 'Autores / personagens',
      players: 'Jogadores',
      fields: 'Campos do modelo',
      results: 'Resultado do lançamento',
      total: 'Total do lançamento',
      natural: 'Dado natural',
      dice: 'Dados verificados',
      cooldown: 'Tempo de espera',
      stop: 'Parar após este',
      speaker: 'Enviar como',
      buttons: 'Estilo dos botões',
      hide: 'Ocultar os comandos dos botões',
      commands: 'Comandos',
    },
    settings: {
      enabled: {
        label: 'Escuta',
        desc: 'Liga ou desliga todos os ouvintes de uma só vez.',
      },
      speaker: {
        label: 'Enviar comandos como',
        desc: 'Como são enviados os comandos dos ouvintes, salvo indicação em contrário do ouvinte: como CRL, ou como a personagem (ou jogador) cuja mensagem o acionou.',
      },
      buttonStyle: {
        label: 'Estilo dos botões',
        desc: 'O aspeto dos botões [label](!command) nos comandos dos ouvintes, salvo indicação em contrário do ouvinte: o rosa do próprio Roll20 ou o estilo escuro do CRL.',
      },
      hideButtonCommands: {
        label: 'Ocultar os comandos dos botões',
        desc: 'Oculta aos jogadores o comando de um botão e qualquer total de dano que este contenha. Os sussurros ao Mestre não mudam.',
      },
      listenToMods: {
        label: 'Ouvir outros mods',
        desc: 'Se as mensagens de chat enviadas por outros mods podem acionar ouvintes. O CRL nunca reage às suas próprias mensagens.',
      },
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens e folhetos.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
    },
    inspect: {
      type: 'Tipo',
      who: 'Autor',
      character: 'Personagem',
      player: 'Jogador',
      template: 'Modelo de lançamento',
      keys: 'Propriedades da mensagem',
      extras: 'Dados adicionais da mensagem',
      fields: 'Campos do modelo',
      rolls: 'Lançamentos',
      dice: 'dados',
      table: 'tabela',
      target: 'tem um alvo de sucesso',
      notKept: 'não mantido pela ficha, por isso não é verificado',
      crit: 'crítico',
      fumble: 'falha crítica',
      text: 'Texto (tal como os ouvintes o leem)',
      raw: 'Conteúdo em bruto',
      listeners: 'Ouvintes',
      matched: 'acionaria {result}',
      reasons: {
        disabled: 'desligado',
        type: 'o tipo de mensagem não corresponde',
        template: 'o modelo de lançamento não corresponde',
        who: 'o autor ou a personagem não corresponde',
        player: 'o jogador não corresponde',
        field: 'o campo do modelo não corresponde',
        text: 'texto não encontrado',
        exclude: 'texto excluído encontrado',
        roll: 'nenhum lançamento cumpre as condições de lançamento',
      },
    },
    messages: {
      upgraded:
        'Atualizado a partir da versão 1. {count} ouvinte(s) foram convertidos e os seus comandos mantidos.',
      restored: '{count} ouvinte(s) restaurado(s) a partir da personagem de armazenamento.',
      adopted:
        'Encontrada(s) {count} habilidade(s) na personagem de armazenamento sem regras de ouvinte. Foram adicionadas desligadas; configure-as a partir do menu.',
      removed: '{count} ouvinte(s) removido(s) porque a respetiva habilidade foi apagada.',
      listeningOff: 'A escuta está desligada. Escreva !crl on para a ligar.',
      readyHint:
        '{count} ouvinte(s). Escreva !crl para ver o menu ou !crl help para ver todos os comandos.',
      apiSkipped:
        'O ouvinte "{name}" corresponderia a este comando API, mas ignora comandos API. Os ouvintes da versão 1 verificavam-nos; as atualizações anteriores à 2.2.0 perderam isso.',
      confirmAllowApi:
        '{count} ouvinte(s) ignoram os comandos API: {names}. Fazer com que todos verifiquem os comandos API, como faziam os ouvintes da versão 1? Os ouvintes criados na versão 2 também ignoram os comandos API, por isso continue apenas se cada um deles deve reagir a comandos como !splay.',
      allowApiDone: '{count} ouvinte(s) verificam agora os comandos API.',
      allowApiNone: 'Todos os ouvintes já verificam os comandos API.',
      loopStopped:
        'O ouvinte "{name}" foi acionado demasiadas vezes em pouco tempo, provavelmente porque os seus comandos o voltam a acionar, por isso foi desligado.',
      noCommands: 'O ouvinte "{name}" não tem comandos para executar.',
      tested: 'Comandos de "{name}" executados ({count} mensagem(ns)).',
      confirmDelete:
        'Apagar o ouvinte "{name}" e os seus comandos? Esta ação não pode ser anulada.',
      deleted: 'O ouvinte "{name}" foi apagado.',
      inspectOn: 'A próxima mensagem do chat será inspecionada e o resultado ser-lhe-á sussurrado.',
      inspectOff: 'O inspetor foi desligado.',
      journalRebuilt: 'Os folhetos "{help}" e "{deck}" foram recriados.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode utilizar os comandos do Customizable Roll Listener.',
      unexpected: 'Algo correu mal: {message}',
      unknownCommand: 'Comando desconhecido "{command}".',
      badOption: 'Opção desconhecida --{option}.',
      notFound: 'Não existe nenhum ouvinte chamado "{name}".',
      nameRequired: 'Indique o nome de um ouvinte.',
      nameInvalid: 'O nome "{name}" não pode ser utilizado.',
      nameTaken: 'Já existe um ouvinte chamado "{name}".',
      badOnOff: 'O valor "{value}" não é válido para --{option}.',
      badType: 'Tipo(s) de mensagem desconhecido(s): {value}.',
      badRegex: 'A expressão regular "{term}" não é válida: {error}',
      tooManyTerms: 'Um ouvinte pode procurar no máximo {max} excertos de texto.',
      badField: 'Não é possível ler a condição de campo do modelo "{term}".',
      tooManyFields: 'Um ouvinte pode verificar no máximo {max} campos do modelo.',
      badResult: 'Resultado(s) de lançamento desconhecido(s): {value}.',
      badComparison: 'O valor "{value}" não é válido para --{option}.',
      badDice: 'O valor "{value}" não é válido para --dice.',
      badCooldown: 'O valor "{value}" não é válido para --cooldown.',
      badSpeaker: 'O valor "{value}" não é válido para --speaker.',
      badButtons: 'O valor "{value}" não é válido para --buttons.',
      badHide: 'O valor "{value}" não é válido para --hide.',
      buttonGone: 'Este botão é demasiado antigo para ser utilizado.',
      noStore: 'Não foi possível criar a personagem de armazenamento.',
      badSetting: 'Definição desconhecida "{key}".',
      badSettingValue: 'O valor "{value}" não é válido para {key}.',
    },
    hints: {
      gmOnly: 'Peça ao seu Mestre que configure ouvintes por si.',
      unknownCommand: 'Escreva !crl help para ver todos os comandos.',
      badOption:
        'As opções são --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands.',
      notFound: 'Escreva !crl para ver a lista de ouvintes.',
      nameInvalid:
        'Utilize até {max} caracteres, sem estes: | { } [ ] \\ @ % # ? ~ nem "--", e não comece por "-".',
      badOnOff: 'Utilize on ou off.',
      badField:
        'Utilize um nome de campo, depois = (é), != (não é), ~ (contém) ou !~ (não contém), depois o valor, como subcategory=Attack. Inspecionar mostra os campos de um lançamento.',
      badType: 'Os tipos de mensagem são: {types}.',
      badResult: 'Utilize crit, fumble, success ou fail.',
      badComparison:
        'Utilize um número, uma comparação como >=15 ou <3, ou um intervalo como 19-20.',
      badDice: 'Utilize auto, any ou um tamanho de dado como 20 ou d20.',
      badCooldown: 'Utilize um número inteiro de segundos entre 0 e 3600.',
      badSpeaker: 'Utilize default, crl ou roller.',
      badButtons: 'Utilize default, roll20 ou crl.',
      badHide: 'Utilize default, on ou off.',
      buttonGone:
        'O CRL guarda os últimos {count} botões ocultos. Repita o lançamento para obter um novo.',
      badSetting: 'As definições são: {keys}.',
      noStore: 'Verifique se há erros na consola da API e reinicie a sandbox.',
    },
    help: {
      menu: 'Mostra a lista de ouvintes.',
      new: 'Cria um ouvinte. Pode acrescentar opções logo de seguida.',
      show: 'Mostra um ouvinte e as suas definições, com botões para as alterar.',
      edit: 'Altera um ouvinte. Deixe um filtro vazio (ou use -) para o limpar.',
      commands:
        'Substitui os comandos de um ouvinte. É usado tudo o que vem depois de --commands, por isso coloque esta opção no fim.',
      enable: 'Liga ou desliga um ouvinte.',
      move: 'Move um ouvinte para antes ou depois na ordem pela qual os ouvintes são verificados.',
      test: 'Executa já os comandos de um ouvinte, como se tivesse saído um 20 natural.',
      delete: 'Apaga um ouvinte e os seus comandos (pede confirmação).',
      allowApi:
        'Faz com que cada ouvinte que ignora os comandos API os verifique, como os ouvintes da versão 1 (pede confirmação).',
      inspect: 'Sussurra uma análise da próxima mensagem do chat e dos ouvintes que acionaria.',
      inspectOff: 'Deixa de esperar por uma mensagem para inspecionar.',
      onOff: 'Liga ou desliga toda a escuta.',
      config: 'Mostra ou altera as definições globais.',
      journal: 'Recria os folhetos Help e Command Deck.',
      help: 'Mostra esta lista.',
      optionsTitle: 'Opções',
      options:
        'Opções: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands. Pode usar nomes em vez de IDs.',
      placeholders:
        'Os comandos podem utilizar ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} e ${field:name}.',
      handouts: 'O folheto "{help}" explica tudo; o folheto "{deck}" tem botões.',
    },
    store: {
      bio: 'Esta personagem pertence ao mod Customizable Roll Listener. Cada habilidade é um ouvinte: a habilidade guarda os comandos a executar e a sua descrição guarda as regras do ouvinte.',
      bioHelp:
        'Pode editar os comandos aqui. Altere as regras com !crl ou a partir do folheto Command Deck (Painel de comandos). Apagar uma habilidade apaga o respetivo ouvinte.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      listeners: 'Ouvintes',
      listenersDesc: 'Veja, crie, altere e teste ouvintes.',
      listening: 'Escuta',
      listeningDesc: 'Liga ou desliga todos os ouvintes de uma só vez.',
      tools: 'Ferramentas',
      toolsDesc:
        'Inspecione uma mensagem do chat, altere as definições, recrie os folhetos ou leia a ajuda.',
      footer:
        'Todos os comandos são exclusivos do Mestre. Consulte o folheto "{help}" para mais pormenores.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ouça os dados, ouça a ação',
      footer: 'Os botões de todos os comandos estão no folheto "{deck}".',
      overview: {
        heading: 'Visão geral',
        body: 'O Customizable Roll Listener (CRL) vigia o chat e executa os comandos que escolher quando uma mensagem corresponde a um ouvinte. Um ouvinte pode analisar o modelo de lançamento, o texto, quem enviou a mensagem e os lançamentos que contém: acertos críticos, falhas críticas, sucessos, falhas, totais e resultados naturais dos dados. Os comandos podem ser tudo o que escreveria no chat, incluindo comandos de outros mods, por isso o CRL pode tocar sons, lançar em tabelas, publicar emotes, aplicar marcadores de estado e muito mais.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Escreva !crl no chat (ou clique em Ouvintes no folheto Command Deck, o Painel de comandos).',
          'Clique em Novo ouvinte e dê-lhe um nome, como Som de Crítico.',
          'Clique em Alterar junto a Resultado do lançamento e escolha Crítico.',
          'Clique em Definir comandos e introduza o que executar, por exemplo !roll20AM --audio,play|Crit.',
          'Clique em Testar para verificar os comandos e, de seguida, faça um lançamento de ataque. Se nada for acionado, utilize Inspecionar próxima mensagem.',
        ],
      },
      examples: {
        heading: 'Exemplos',
        points: [
          'Som em qualquer acerto crítico, de qualquer ficha: --results crit',
          'Tabela de falhas críticas num 1 natural no modelo de ataque do D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reagir ao resultado de uma tabela aleatória: --text Combat',
          'Apenas para uma personagem: --who Alice',
          'Total de 20 ou mais no primeiro lançamento em linha de um lançamento de "Strength": --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Som de Crítico --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Falha Crítica --natural 1 --dice 20 --commands /em falha redondamente! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrador --results crit fumble --speaker crl --commands /desc Resultado de ${who}: ${result}!',
        ],
      },
      matching: {
        heading: 'O que um ouvinte verifica',
        points: [
          'Um ouvinte é acionado quando todos os seus filtros correspondem. Os filtros vazios correspondem a tudo.',
          'Modelos de lançamento: o nome do modelo, como atkdmg ou simple. "none" corresponde a mensagens sem modelo. Vários nomes significam qualquer um deles.',
          'Tipos de mensagem: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (fichas Beacon) e api. Quando vazio, são verificados todos os tipos exceto os comandos da API.',
          'Texto: um ou mais excertos de texto, separados por &&, que têm de aparecer todos. Maiúsculas e minúsculas são ignoradas. O texto também é procurado nos totais dos lançamentos e nos resultados de tabelas aleatórias, e no conteúdo em bruto da mensagem, que Inspecionar apresenta em Conteúdo em bruto: num cartão Beacon, é o seu HTML.',
          '## no texto representa um lançamento em linha; as verificações de lançamento passam então a considerar apenas os lançamentos aí encontrados. Sem ##, são verificados todos os lançamentos da mensagem.',
          'O texto pode ser uma expressão regular em vez de texto simples (--regex on).',
          'Texto excluído: excertos de texto, separados por &&, que bloqueiam o ouvinte quando aparece qualquer um deles, como --text sword --exclude dagger. São procurados como o texto e lidos como expressões regulares com --regex on.',
          'Autores / personagens: o nome apresentado no chat, ou o nome da personagem no modelo de lançamento. Jogadores: o nome de apresentação do jogador.',
          'Campos do modelo: condições sobre os campos que Inspecionar apresenta, como subcategory=Attack ou title~sword, separadas por &&. = e != comparam o valor completo, ~ e !~ procuram texto nele, e maiúsculas e minúsculas são ignoradas. Um campo em falta conta como vazio. Utilize-o em vez de --text quando pretender um único campo, porque --text também procura no HTML oculto de um cartão Beacon.',
        ],
      },
      templates: {
        heading: 'Nomes de modelos de lançamento',
        points: [
          'Um modelo de lançamento é o esquema que uma ficha usa nos seus cartões de lançamento. O nome é o que vem depois de template: numa macro, por isso &{template:atkdmg} é o modelo atkdmg. Cada ficha tem os seus próprios nomes.',
          'A forma mais rápida de descobrir um nome: clique em Inspecionar próxima mensagem, faça o lançamento a partir da ficha e leia a linha Modelo de lançamento que o CRL lhe sussurra.',
          'Também pode ler o nome na macro de um botão da ficha, ou no código-fonte da ficha no GitHub, onde cada modelo é um <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Modelos de fichas comuns:',
        ],
        colSheet: 'Ficha',
        colNames: 'Nomes de modelos',
        anyGame: 'Qualquer jogo (incorporado)',
        links: 'Mais sobre modelos de lançamento:',
        builtIn: 'Roll20: modelos de lançamento incorporados',
        dnd5e2014: 'Roll20: modelos de lançamento do D&D 5e (2014)',
        sheets: 'Código-fonte das fichas de personagem do Roll20',
      },
      rolls: {
        heading: 'Verificações de lançamento',
        points: [
          'Resultado do lançamento: crítico (a face mais alta do dado, ou o intervalo cs), falha crítica (um 1, ou o intervalo cf), sucesso (pelo menos um dado atinge o alvo escrito no lançamento, como em 1d20>15 ou na reserva de dados 5d6>4), falha (um lançamento com alvo e nenhum sucesso). Vários resultados significam qualquer um deles.',
          'Sucesso e falha só funcionam com lançamentos que trazem o seu próprio alvo. Ataques, testes de resistência e testes de atributo das fichas de D&D são lançamentos simples como 1d20+5, porque a ficha não conhece a CA nem a CD, pelo que nunca são um sucesso nem uma falha. Para reagir quando uma CA ou CD é alcançada, utilize Total do lançamento, como >=15.',
          'Total do lançamento: um número, uma comparação como >=15 ou um intervalo como 19-20.',
          'Dado natural: a face em que o dado caiu, como 20 ou <=2.',
          'Dados verificados: auto considera apenas os d20 quando foi lançado algum, por isso os dados de dano que tiram a face mais alta não contam como críticos. Escolha Qualquer dado, ou um tamanho como d100, para mudar isto.',
          'Os dados descartados (vantagem e desvantagem) e os dados relançados são ignorados.',
          'A ficha D&D 5E by Roll20 (2014) lança sempre dois d20 (r1 e r2). O CRL verifica o que a ficha mantém: r1 num lançamento normal, o mais alto com vantagem e o mais baixo com desvantagem. Quando a ficha está configurada para lançar sempre com vantagem, mostra ambos e o jogador escolhe, por isso o CRL verifica ambos. Um ouvinte com r2=## no texto continua a verificar r2.',
          'Um ouvinte é acionado quando pelo menos um lançamento cumpre todas as verificações de lançamento.',
        ],
      },
      commands: {
        heading: 'Comandos de chat',
        intro:
          'Todos os comandos são exclusivos do Mestre. Um ouvinte pode ser indicado pelo nome ou pelo ID.',
        mods: 'Outros mods, como o ScriptCards, também podem enviar estes comandos. As suas respostas são sussurradas ao Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      options: {
        heading: 'Opções do ouvinte',
        intro:
          'Acrescente-as a !crl new ou !crl edit. Deixe um filtro vazio, ou use -, para o limpar. --commands tem de vir em último lugar.',
        colOption: 'Opção',
        colDesc: 'Significado',
        templates:
          'Nomes de modelos de lançamento, separados por espaços. none = sem modelo. Consulte Nomes de modelos de lançamento acima.',
        types: 'Tipos de mensagem, separados por espaços: {types}.',
        text: 'Texto a procurar. Separe os excertos com &&. ## marca um lançamento em linha.',
        exclude:
          'Texto que bloqueia o ouvinte: se aparecer qualquer excerto, não é acionado. Separe os excertos com &&. Procurado como --text.',
        regex: 'on para ler o texto como expressões regulares, off para texto simples.',
        who: 'Nomes de autores ou personagens, separados por vírgulas.',
        players: 'Nomes de apresentação dos jogadores, separados por vírgulas.',
        fields:
          'Condições sobre campos do modelo, separadas por &&: name=value (é), name!=value (não é), name~text (contém), name!~text (não contém). Com --regex on, ~ lê uma expressão regular.',
        results:
          'crit, fumble, success e/ou fail. success e fail precisam de um alvo no lançamento, como 1d20>15.',
        total: 'Total do lançamento: 15, >=15, <5 ou 19-20.',
        natural: 'Face natural do dado: 20, <=2 ou 19-20.',
        dice: 'auto, any ou um tamanho de dado como 20.',
        cooldown: 'Segundos até o ouvinte poder voltar a ser acionado.',
        stop: 'on para deixar de verificar os ouvintes seguintes quando este for acionado.',
        speaker: 'default, crl ou roller.',
        buttons: 'O aspeto dos botões [label](!command): default, roll20 (rosa) ou crl (escuro).',
        hide: 'on para ocultar aos jogadores os comandos dos botões, off para os deixar visíveis, ou default.',
        enabled: 'on ou off.',
        name: 'Muda o nome do ouvinte.',
        commands: 'Os comandos a executar. Separe as linhas com \\\\.',
      },
      placeholders: {
        heading: 'Marcadores',
        intro: 'São substituídos nos comandos de um ouvinte quando este é acionado.',
        colName: 'Marcador',
        colDesc: 'Substituído por',
        who: 'O nome apresentado no chat.',
        character: 'O nome da personagem no modelo de lançamento, ou o nome apresentado no chat.',
        characterid:
          'O ID da personagem que fez o lançamento, para quando várias personagens têm o mesmo nome. Vazio quando a ficha indica apenas um nome e este pode corresponder a mais do que uma personagem.',
        player: 'O nome de apresentação do jogador.',
        playerid:
          'O ID do jogador que fez o lançamento. Vazio quando o lançamento foi feito por outro mod.',
        rollid:
          'Um código que é novo cada vez que o ouvinte é acionado, e o mesmo em todos os seus comandos. O SmartAoE usa-o para aceitar só o primeiro clique.',
        template: 'O nome do modelo de lançamento.',
        total: 'O total do lançamento que correspondeu (ou do primeiro lançamento).',
        natural: 'O d20 natural (ou o primeiro dado) desse lançamento.',
        result: 'crit, fumble, success ou fail, quando foi pedido algum.',
        expression: 'A expressão do lançamento, como 1d20+5.',
        table: 'Resultados de tabelas aleatórias desse lançamento.',
        listener: 'O nome do ouvinte.',
        field:
          'Um campo do modelo de lançamento, como ${field:rname} (os lançamentos em linha aparecem como os seus totais).',
      },
      running: {
        heading: 'Como os comandos são executados',
        points: [
          'Cada linha é enviada como uma mensagem de chat separada, exceto um bloco {{ … }} distribuído por várias linhas (um modelo de lançamento ou um script do ScriptCards), que é mantido junto.',
          'Os comandos são enviados como CRL, ou como a personagem que lançou, conforme definido em cada ouvinte ou nas definições. Os outros mods veem os comandos enviados pelo CRL como vindos da API.',
          'Os comandos podem usar lançamentos em linha, modelos de lançamento, @{Character|attribute} e %{Character|ability}. As referências ao token selecionado (@{selected|…}) e as consultas (?{…}) não funcionam, porque não há ninguém a quem perguntar.',
          'Os botões escrevem-se [label](!command). Estilo dos botões mostra-os no rosa do Roll20 ou no estilo escuro do CRL.',
          'Ocultar os comandos dos botões impede os jogadores de lerem o que um botão faz: o botão leva apenas um código e o CRL guarda o comando. O texto do botão continua visível, por isso não inclua nele ${total} se quiser manter o total em segredo. O lançamento da própria ficha não muda. As consultas, @{selected|…} e @{target|…} continuam a funcionar no comando se forem escritos com &#64; em vez de @ e &#63; em vez de ?.',
          'É o próprio CRL que envia um comando oculto, por isso os outros mods veem-no como vindo da API e não do jogador. Para o SmartAoE, acrescente --selectedID|${characterid} --playerID|${playerid}.',
          'Quando o jogador e o Mestre recebem um botão cada um, ambos funcionam. Para o SmartAoE 1.5.0 ou posterior, acrescente --once|${rollid} aos dois: o primeiro clique coloca o efeito, e quem clicar depois é avisado de que o botão já não está disponível.',
          'Quando o jogador que fez o lançamento é um Mestre, um sussurro a esse jogador é omitido se um sussurro a gm disser o mesmo ou tiver os mesmos botões.',
          'Os ouvintes são verificados por ordem. Um ouvinte com Parar após este impede que os ouvintes seguintes sejam acionados pela mesma mensagem.',
          'O tempo de espera impede que um ouvinte volte a ser acionado durante esse número de segundos.',
          'O CRL ignora as suas próprias mensagens. Se, mesmo assim, um ouvinte for acionado mais de 20 vezes em 10 segundos, é desligado e o Mestre é avisado.',
        ],
      },
      inspector: {
        heading: 'O inspetor',
        points: [
          'Clique em Inspecionar próxima mensagem e faça o lançamento. O CRL sussurra o que viu: o tipo de mensagem, o autor, a personagem, o modelo e os seus campos, cada lançamento com os seus dados, o texto em que os ouvintes procuram, o conteúdo em bruto (a mensagem tal como o Roll20 a enviou, com as imagens incorporadas encurtadas, onde --text também procura) e porque é que cada ouvinte foi ou não acionado.',
          'Utilize-o para descobrir o nome do modelo de uma ficha, ou para ver o que uma ficha Beacon (como a de D&D 2024) envia.',
          'As fichas Beacon publicam cartões de lançamento em vez de modelos de lançamento. O CRL lê-os: o modelo é a primeira classe do cartão (dnd-2024 para D&D 2024), a personagem, o título (como Teste de Destreza) e a subcategoria tornam-se campos, e cada lançamento do detalhe é um lançamento, por isso as verificações de crítico, falha crítica, total e dado natural funcionam.',
        ],
      },
      settings: {
        heading: 'Definições',
        intro:
          'Altere-as com !crl config ou com o botão Definições. Algumas também podem ser definidas nas opções One-Click do mod.',
        colKey: 'Definição',
        colName: 'Nome',
        colDesc: 'Descrição',
      },
      storage: {
        heading: 'Onde são guardados os ouvintes',
        body: 'Cada ouvinte é uma habilidade da personagem arquivada "{character}". A habilidade guarda os comandos, por isso pode editá-los no Diário com o editor de macros completo. A sua descrição guarda as regras do ouvinte, o que também permite que os ouvintes se mantenham quando o jogo é copiado. Apagar uma habilidade apaga o respetivo ouvinte; uma habilidade adicionada à mão aparece desligada no menu.',
      },
      upgrading: {
        heading: 'Atualização a partir da versão 1',
        points: [
          'Os ouvintes da versão 1 são convertidos no primeiro arranque e mantêm os seus comandos.',
          'O texto que só contém caracteres comuns passa a texto simples e agora ignora maiúsculas e minúsculas. O texto que usa símbolos de expressão regular continua a ser uma expressão regular.',
          'Os ouvintes com resultado de lançamento mas sem ## falhavam com "not parseable"; agora verificam todos os lançamentos da mensagem.',
          'Falha significa agora um lançamento com alvo sem nenhum sucesso; um lançamento exatamente no alvo é um sucesso.',
          'A versão 1 verificava todas as mensagens, incluindo comandos API como !splay fireballsound, por isso os ouvintes convertidos verificam todos os tipos de mensagem. Os ouvintes atualizados pelas versões 2.0.0 a 2.1.0 ignoram comandos API; na primeira vez que um deles corresponderia a um comando API, o CRL sussurra ao Mestre um botão que corrige isso.',
          'Para corrigir todos os ouvintes atualizados de uma só vez, escreva !crl allowapi. Indica os ouvintes que ignoram os comandos API e pergunta antes de os alterar.',
          'Os comandos da versão 1 continuam a funcionar:',
        ],
        colV1: 'Versão 1',
        colV2: 'Versão 2',
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Não acontece nada: verifique se a Escuta e o ouvinte estão ligados e, de seguida, utilize o inspetor para ver que filtro falha.',
          'Os lançamentos de uma ficha não são reconhecidos: inspecione um; o nome do modelo e os campos que mostra são o que deve usar nos filtros.',
          'As fichas Beacon (como a de D&D 2024) precisam da sandbox Experimental de mods para que os mods vejam os seus lançamentos.',
          'Os comandos que usam @{…} ou %{…} perdem-nos quando são escritos em !crl; nesse caso, edite a habilidade no Diário.',
          'Dados de dano contados como críticos: defina Dados verificados como d20.',
          'Os erros são registados na consola da API com o prefixo "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma com !crl config language ou com a opção Language do One-Click. Idiomas disponíveis:',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique num código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versão 2 de',
        support: 'Comunique problemas nos fóruns do Roll20 ou no repositório do GitHub.',
        wiki: 'Página da wiki da versão 1',
      },
    },
    welcome: {
      body: 'O **Customizable Roll Listener {version}** está instalado. Executa comandos de chat quando aparece no chat um lançamento ou uma mensagem correspondente. Crie o primeiro ouvinte com {button}, ou abra o folheto de Ajuda.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
  };

  const TRANSLATION$5 = {
    titles: {
      settings: 'Configurações do CRL',
      languages: 'Escolha um idioma',
      help: 'Comandos do CRL',
      confirm: 'Confirme, por favor',
      inspect: 'Inspetor do CRL',
      listener: 'Ouvinte: {name}',
      listenerCommands: 'Comandos: {name}',
    },
    menu: {
      listening: 'Escuta',
      listeners: 'Ouvintes (verificados nesta ordem)',
      noListeners: 'Ainda não há ouvintes. Clique em Novo ouvinte para criar um.',
      noCommands: 'Ainda não há comandos.',
      commandsHint:
        'Separe as linhas com \\\\ ao digitar comandos no chat. Para referências @{...} ou %{...}, edite a habilidade no Diário, porque o chat as substitui antes que o CRL as veja.',
    },
    buttons: {
      back: 'Voltar',
      change: 'Alterar',
      confirmDelete: 'Sim, excluir',
      delete: 'Excluir',
      edit: 'Editar',
      help: 'Ajuda',
      inspect: 'Inspecionar próxima mensagem',
      inspectOff: 'Parar de inspecionar',
      new: 'Novo ouvinte',
      openJournal: 'Abrir no Diário',
      rebuildJournal: 'Recriar folhetos',
      rename: 'Renomear',
      setCommands: 'Definir comandos',
      settings: 'Configurações',
      test: 'Testar',
      enable: 'Ligar',
      disable: 'Desligar',
      menu: 'Ouvintes',
      turnOn: 'Ligar escuta',
      turnOff: 'Desligar escuta',
      hideReady: 'Ocultar ao carregar',
      allowApi: 'Verificar comandos API',
      allowApiAll: 'Corrigir todos os ouvintes',
      confirmAllowApi: 'Sim, alterar',
    },
    prompts: {
      newName: 'Nome do novo ouvinte',
      name: 'Novo nome',
      target: 'Nome do ouvinte',
      commands: 'Comandos - separe as linhas com duas barras invertidas',
      templates:
        'Modelos de rolagem separados por espaços - none para nenhum modelo - vazio para qualquer um - Inspecionar mostra o modelo de uma rolagem',
      types: 'Tipos de mensagem separados por espaços - vazio para qualquer um exceto api',
      text: 'Texto a procurar - veja o folheto Help - vazio para qualquer um',
      exclude: 'Texto que bloqueia o ouvinte - separe os trechos com && - vazio para nenhum',
      regex: 'Como ler o texto',
      who: 'Nomes de autores ou personagens separados por vírgulas - vazio para qualquer um',
      players: 'Nomes de jogadores separados por vírgulas - vazio para qualquer um',
      fields: 'Campos do modelo como subcategory=Attack && title~sword - vazio para qualquer um',
      results: 'Resultado da rolagem',
      total: 'Total da rolagem como 15 ou 19-20 - veja o folheto Help - vazio para qualquer um',
      natural: 'Resultado natural do dado como 20 ou 1-2 - vazio para qualquer um',
      dice: 'Quais dados as verificações consideram',
      cooldown: 'Segundos de espera antes de acionar novamente - 0 para nenhum',
      speaker: 'Enviar comandos como',
      buttons: 'Estilo dos botões',
      hide: 'Ocultar dos jogadores os comandos dos botões',
    },
    choices: {
      critOrFumble: 'Crítico ou falha crítica',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      none: 'Nenhum',
      any: 'Qualquer um',
      allButApi: 'Qualquer um (exceto comandos de API)',
      plain: 'Texto simples',
      regex: 'Expressão regular',
      diceAuto: 'Auto (d20 se houver)',
      diceAny: 'Qualquer dado',
      seconds: '{seconds} s',
      speaker: {
        default: 'Configuração padrão',
        crl: 'CRL',
        roller: 'Quem rolou',
      },
      buttons: {
        roll20: 'Roll20 (rosa)',
        crl: 'CRL (escuro)',
      },
    },
    results: {
      crit: 'Crítico',
      fumble: 'Falha crítica',
      success: 'Sucesso',
      fail: 'Falha',
    },
    fields: {
      enabled: 'Ligado',
      templates: 'Modelos de rolagem',
      types: 'Tipos de mensagem',
      text: 'Texto',
      exclude: 'Texto excluído',
      regex: 'O texto é',
      who: 'Autores / personagens',
      players: 'Jogadores',
      fields: 'Campos do modelo',
      results: 'Resultado da rolagem',
      total: 'Total da rolagem',
      natural: 'Dado natural',
      dice: 'Dados verificados',
      cooldown: 'Recarga',
      stop: 'Parar após este',
      speaker: 'Enviar como',
      buttons: 'Estilo dos botões',
      hide: 'Ocultar os comandos dos botões',
      commands: 'Comandos',
    },
    settings: {
      enabled: {
        label: 'Escuta',
        desc: 'Liga ou desliga todos os ouvintes de uma vez.',
      },
      speaker: {
        label: 'Enviar comandos como',
        desc: 'Como os comandos dos ouvintes são enviados, a menos que o ouvinte defina outra coisa: como CRL, ou como o personagem (ou jogador) cuja mensagem o acionou.',
      },
      buttonStyle: {
        label: 'Estilo dos botões',
        desc: 'A aparência dos botões [label](!command) nos comandos dos ouvintes, a menos que o ouvinte defina outra coisa: o rosa do próprio Roll20 ou o estilo escuro do CRL.',
      },
      hideButtonCommands: {
        label: 'Ocultar os comandos dos botões',
        desc: 'Oculta dos jogadores o comando de um botão e qualquer total de dano contido nele. Os sussurros ao Mestre não mudam.',
      },
      listenToMods: {
        label: 'Ouvir outros mods',
        desc: 'Se mensagens de chat enviadas por outros mods podem acionar ouvintes. O CRL nunca reage às próprias mensagens.',
      },
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, mensagens e folhetos.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API inicia.',
      },
    },
    inspect: {
      type: 'Tipo',
      who: 'Autor',
      character: 'Personagem',
      player: 'Jogador',
      template: 'Modelo de rolagem',
      keys: 'Propriedades da mensagem',
      extras: 'Dados extras da mensagem',
      fields: 'Campos do modelo',
      rolls: 'Rolagens',
      dice: 'dados',
      table: 'tabela',
      target: 'tem um alvo de sucesso',
      notKept: 'não mantido pela ficha, então não é verificado',
      crit: 'crítico',
      fumble: 'falha crítica',
      text: 'Texto (como os ouvintes o leem)',
      raw: 'Conteúdo bruto',
      listeners: 'Ouvintes',
      matched: 'acionaria {result}',
      reasons: {
        disabled: 'desligado',
        type: 'o tipo de mensagem não corresponde',
        template: 'o modelo de rolagem não corresponde',
        who: 'o autor ou o personagem não corresponde',
        player: 'o jogador não corresponde',
        field: 'o campo do modelo não corresponde',
        text: 'texto não encontrado',
        exclude: 'texto excluído encontrado',
        roll: 'nenhuma rolagem atende às condições de rolagem',
      },
    },
    messages: {
      upgraded:
        'Atualizado da versão 1. {count} ouvinte(s) foram convertidos e seus comandos mantidos.',
      restored: '{count} ouvinte(s) restaurado(s) a partir do personagem de armazenamento.',
      adopted:
        'Encontrada(s) {count} habilidade(s) no personagem de armazenamento sem regras de ouvinte. Elas foram adicionadas desligadas; configure-as pelo menu.',
      removed: '{count} ouvinte(s) removido(s) porque a habilidade foi excluída.',
      listeningOff: 'A escuta está desligada. Digite !crl on para ligá-la.',
      readyHint:
        '{count} ouvinte(s). Digite !crl para ver o menu ou !crl help para ver todos os comandos.',
      apiSkipped:
        'O ouvinte "{name}" corresponderia a este comando API, mas ignora comandos API. Os ouvintes da versão 1 os verificavam; atualizações anteriores à 2.2.0 perderam isso.',
      confirmAllowApi:
        '{count} ouvinte(s) ignoram comandos API: {names}. Fazer todos verificarem comandos API, como os ouvintes da versão 1 faziam? Ouvintes criados na versão 2 também ignoram comandos API, então continue só se cada um deles deve reagir a comandos como !splay.',
      allowApiDone: '{count} ouvinte(s) agora verificam comandos API.',
      allowApiNone: 'Todos os ouvintes já verificam comandos API.',
      loopStopped:
        'O ouvinte "{name}" foi acionado vezes demais em pouco tempo, provavelmente porque seus comandos o acionam de novo, então ele foi desligado.',
      noCommands: 'O ouvinte "{name}" não tem comandos para executar.',
      tested: 'Comandos de "{name}" executados ({count} mensagem(ns)).',
      confirmDelete: 'Excluir o ouvinte "{name}" e seus comandos? Isso não pode ser desfeito.',
      deleted: 'O ouvinte "{name}" foi excluído.',
      inspectOn:
        'A próxima mensagem do chat será inspecionada e o resultado será sussurrado para você.',
      inspectOff: 'O inspetor foi desligado.',
      journalRebuilt: 'Os folhetos "{help}" e "{deck}" foram recriados.',
    },
    errors: {
      gmOnly: 'Somente o Mestre pode usar os comandos do Customizable Roll Listener.',
      unexpected: 'Algo deu errado: {message}',
      unknownCommand: 'Comando desconhecido "{command}".',
      badOption: 'Opção desconhecida --{option}.',
      notFound: 'Não existe ouvinte chamado "{name}".',
      nameRequired: 'Informe o nome de um ouvinte.',
      nameInvalid: 'O nome "{name}" não pode ser usado.',
      nameTaken: 'Já existe um ouvinte chamado "{name}".',
      badOnOff: 'O valor "{value}" não é válido para --{option}.',
      badType: 'Tipo(s) de mensagem desconhecido(s): {value}.',
      badRegex: 'A expressão regular "{term}" não é válida: {error}',
      tooManyTerms: 'Um ouvinte pode procurar no máximo {max} trechos de texto.',
      badField: 'A condição de campo do modelo "{term}" não pode ser lida.',
      tooManyFields: 'Um ouvinte pode verificar no máximo {max} campos do modelo.',
      badResult: 'Resultado(s) de rolagem desconhecido(s): {value}.',
      badComparison: 'O valor "{value}" não é válido para --{option}.',
      badDice: 'O valor "{value}" não é válido para --dice.',
      badCooldown: 'O valor "{value}" não é válido para --cooldown.',
      badSpeaker: 'O valor "{value}" não é válido para --speaker.',
      badButtons: 'O valor "{value}" não é válido para --buttons.',
      badHide: 'O valor "{value}" não é válido para --hide.',
      buttonGone: 'Este botão é antigo demais para ser usado.',
      noStore: 'Não foi possível criar o personagem de armazenamento.',
      badSetting: 'Configuração desconhecida "{key}".',
      badSettingValue: 'O valor "{value}" não é válido para {key}.',
    },
    hints: {
      gmOnly: 'Peça ao seu Mestre para configurar ouvintes para você.',
      unknownCommand: 'Digite !crl help para ver todos os comandos.',
      badOption:
        'As opções são --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands.',
      notFound: 'Digite !crl para ver a lista de ouvintes.',
      nameInvalid:
        'Use até {max} caracteres, sem estes: | { } [ ] \\ @ % # ? ~ ou "--", e não comece com "-".',
      badOnOff: 'Use on ou off.',
      badField:
        'Use um nome de campo, depois = (é), != (não é), ~ (contém) ou !~ (não contém), depois o valor, como subcategory=Attack. Inspecionar mostra os campos de uma rolagem.',
      badType: 'Os tipos de mensagem são: {types}.',
      badResult: 'Use crit, fumble, success ou fail.',
      badComparison: 'Use um número, uma comparação como >=15 ou <3, ou um intervalo como 19-20.',
      badDice: 'Use auto, any ou um tamanho de dado como 20 ou d20.',
      badCooldown: 'Use um número inteiro de segundos de 0 a 3600.',
      badSpeaker: 'Use default, crl ou roller.',
      badButtons: 'Use default, roll20 ou crl.',
      badHide: 'Use default, on ou off.',
      buttonGone:
        'O CRL guarda os últimos {count} botões ocultos. Refaça a rolagem para obter um novo.',
      badSetting: 'As configurações são: {keys}.',
      noStore: 'Procure erros no console da API e reinicie o sandbox.',
    },
    help: {
      menu: 'Mostra a lista de ouvintes.',
      new: 'Cria um ouvinte. As opções podem ser adicionadas na hora.',
      show: 'Mostra um ouvinte e suas configurações, com botões para alterá-las.',
      edit: 'Altera um ouvinte. Deixe um filtro vazio (ou use -) para limpá-lo.',
      commands:
        'Substitui os comandos de um ouvinte. Tudo depois de --commands é usado, então coloque essa opção por último.',
      enable: 'Liga ou desliga um ouvinte.',
      move: 'Move um ouvinte para antes ou depois na ordem em que os ouvintes são verificados.',
      test: 'Executa os comandos de um ouvinte agora, como se tivesse saído um 20 natural.',
      delete: 'Exclui um ouvinte e seus comandos (pede confirmação).',
      allowApi:
        'Faz todo ouvinte que ignora comandos API verificá-los, como os ouvintes da versão 1 (pede confirmação).',
      inspect:
        'Sussurra uma análise da próxima mensagem do chat e de quais ouvintes ela acionaria.',
      inspectOff: 'Para de esperar uma mensagem para inspecionar.',
      onOff: 'Liga ou desliga toda a escuta.',
      config: 'Mostra ou altera as configurações globais.',
      journal: 'Recria os folhetos Help e Command Deck.',
      help: 'Mostra esta lista.',
      optionsTitle: 'Opções',
      options:
        'Opções: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name e --commands. É possível usar nomes em vez de IDs.',
      placeholders:
        'Os comandos podem usar ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} e ${field:name}.',
      handouts: 'O folheto "{help}" explica tudo; o folheto "{deck}" tem botões.',
    },
    store: {
      bio: 'Este personagem pertence ao mod Customizable Roll Listener. Cada habilidade é um ouvinte: a habilidade guarda os comandos a executar, e sua descrição guarda as regras do ouvinte.',
      bioHelp:
        'Você pode editar os comandos aqui. Altere as regras com !crl ou pelo folheto Command Deck (Painel de comandos). Excluir uma habilidade exclui o ouvinte dela.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      listeners: 'Ouvintes',
      listenersDesc: 'Veja, crie, altere e teste ouvintes.',
      listening: 'Escuta',
      listeningDesc: 'Liga ou desliga todos os ouvintes de uma vez.',
      tools: 'Ferramentas',
      toolsDesc:
        'Inspecione uma mensagem do chat, altere as configurações, recrie os folhetos ou leia a ajuda.',
      footer:
        'Todos os comandos são exclusivos do Mestre. Veja o folheto "{help}" para mais detalhes.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Ouça os dados, ouça a ação',
      footer: 'Os botões de todos os comandos estão no folheto "{deck}".',
      overview: {
        heading: 'Visão geral',
        body: 'O Customizable Roll Listener (CRL) observa o chat e executa os comandos que você escolher quando uma mensagem corresponde a um ouvinte. Um ouvinte pode analisar o modelo de rolagem, o texto, quem enviou a mensagem e as rolagens que ela contém: acertos críticos, falhas críticas, sucessos, falhas, totais e resultados naturais dos dados. Os comandos podem ser qualquer coisa que você digitaria no chat, inclusive comandos de outros mods, então o CRL pode tocar sons, rolar em tabelas, postar emotes, aplicar marcadores de status e muito mais.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Digite !crl no chat (ou clique em Ouvintes no folheto Command Deck, o Painel de comandos).',
          'Clique em Novo ouvinte e dê um nome a ele, como Som de Crítico.',
          'Clique em Alterar ao lado de Resultado da rolagem e escolha Crítico.',
          'Clique em Definir comandos e informe o que executar, por exemplo !roll20AM --audio,play|Crit.',
          'Clique em Testar para conferir os comandos e depois role um ataque. Se nada for acionado, use Inspecionar próxima mensagem.',
        ],
      },
      examples: {
        heading: 'Exemplos',
        points: [
          'Som em qualquer acerto crítico, de qualquer ficha: --results crit',
          'Tabela de falhas críticas com 1 natural no modelo de ataque do D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reagir ao resultado de uma tabela rolável: --text Combat',
          'Só para um personagem: --who Alice',
          'Total de 20 ou mais na primeira rolagem em linha de uma rolagem de "Strength": --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Som de Crítico --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Falha Crítica --natural 1 --dice 20 --commands /em erra feio! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrador --results crit fumble --speaker crl --commands /desc Resultado de ${who}: ${result}!',
        ],
      },
      matching: {
        heading: 'O que um ouvinte verifica',
        points: [
          'Um ouvinte é acionado quando todos os seus filtros correspondem. Filtros vazios correspondem a tudo.',
          'Modelos de rolagem: o nome do modelo, como atkdmg ou simple. "none" corresponde a mensagens sem modelo. Vários nomes significam qualquer um deles.',
          'Tipos de mensagem: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (fichas Beacon) e api. Quando vazio, todos os tipos são verificados, exceto comandos de API.',
          'Texto: um ou mais trechos de texto, separados por &&, que precisam aparecer todos. Maiúsculas e minúsculas são ignoradas. O texto também é procurado nos totais das rolagens e nos resultados de tabelas roláveis, e no conteúdo bruto da mensagem, que Inspecionar mostra em Conteúdo bruto: em um cartão do Beacon, é o HTML dele.',
          '## no texto representa uma rolagem em linha; as verificações de rolagem então consideram só as rolagens encontradas ali. Sem ##, todas as rolagens da mensagem são verificadas.',
          'O texto pode ser uma expressão regular em vez de texto simples (--regex on).',
          'Texto excluído: trechos de texto, separados por &&, que bloqueiam o ouvinte quando qualquer um deles aparece, como --text sword --exclude dagger. Eles são procurados como o texto e lidos como expressões regulares com --regex on.',
          'Autores / personagens: o nome mostrado no chat, ou o nome do personagem no modelo de rolagem. Jogadores: o nome de exibição do jogador.',
          'Campos do modelo: condições sobre os campos que Inspecionar lista, como subcategory=Attack ou title~sword, separadas por &&. = e != comparam o valor inteiro, ~ e !~ procuram texto nele, e maiúsculas e minúsculas são ignoradas. Um campo ausente conta como vazio. Use isso em vez de --text quando quiser um único campo, porque --text também procura no HTML oculto de um cartão do Beacon.',
        ],
      },
      templates: {
        heading: 'Nomes de modelos de rolagem',
        points: [
          'Um modelo de rolagem é o layout que uma ficha usa nos seus cartões de rolagem. O nome dele é o que vem depois de template: em uma macro, então &{template:atkdmg} é o modelo atkdmg. Cada ficha tem seus próprios nomes.',
          'O jeito mais rápido de descobrir um nome: clique em Inspecionar próxima mensagem, faça a rolagem pela ficha e leia a linha Modelo de rolagem que o CRL sussurra de volta.',
          'Você também pode ler o nome na macro de um botão da ficha, ou no código-fonte da ficha no GitHub, onde cada modelo é um <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Modelos de fichas comuns:',
        ],
        colSheet: 'Ficha',
        colNames: 'Nomes de modelos',
        anyGame: 'Qualquer jogo (nativo)',
        links: 'Mais sobre modelos de rolagem:',
        builtIn: 'Roll20: modelos de rolagem nativos',
        dnd5e2014: 'Roll20: modelos de rolagem do D&D 5e (2014)',
        sheets: 'Código-fonte das fichas de personagem do Roll20',
      },
      rolls: {
        heading: 'Verificações de rolagem',
        points: [
          'Resultado da rolagem: crítico (a face mais alta do dado, ou o intervalo cs), falha crítica (um 1, ou o intervalo cf), sucesso (pelo menos um dado atinge o alvo escrito na rolagem, como em 1d20>15 ou na parada de dados 5d6>4), falha (uma rolagem com alvo e nenhum sucesso). Vários resultados significam qualquer um deles.',
          'Sucesso e falha só funcionam com rolagens que trazem o próprio alvo. Ataques, testes de resistência e testes de habilidade das fichas de D&D são rolagens simples como 1d20+5, porque a ficha não conhece a CA nem a CD, então nunca são um sucesso nem uma falha. Para reagir quando uma CA ou CD é alcançada, use Total da rolagem, como >=15.',
          'Total da rolagem: um número, uma comparação como >=15 ou um intervalo como 19-20.',
          'Dado natural: a face que o dado mostrou, como 20 ou <=2.',
          'Dados verificados: auto considera só os d20 quando algum foi rolado, então dados de dano que tiram a face mais alta não contam como críticos. Escolha Qualquer dado, ou um tamanho como d100, para mudar isso.',
          'Dados descartados (vantagem e desvantagem) e dados rerrolados são ignorados.',
          'A ficha D&D 5E by Roll20 (2014) sempre rola dois d20 (r1 e r2). O CRL verifica o que a ficha mantém: r1 em uma rolagem normal, o maior com vantagem e o menor com desvantagem. Quando a ficha está configurada para sempre rolar com vantagem, ela mostra os dois e o jogador escolhe, então o CRL verifica os dois. Um ouvinte com r2=## no texto continua verificando r2.',
          'Um ouvinte é acionado quando pelo menos uma rolagem atende a todas as verificações de rolagem.',
        ],
      },
      commands: {
        heading: 'Comandos de chat',
        intro:
          'Todos os comandos são exclusivos do Mestre. Um ouvinte pode ser indicado pelo nome ou pelo ID.',
        mods: 'Outros mods, como ScriptCards, também podem enviar esses comandos. Suas respostas são sussurradas para o Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      options: {
        heading: 'Opções do ouvinte',
        intro:
          'Adicione-as a !crl new ou !crl edit. Deixe um filtro vazio, ou use -, para limpá-lo. --commands deve vir por último.',
        colOption: 'Opção',
        colDesc: 'Significado',
        templates:
          'Nomes de modelos de rolagem, separados por espaços. none = sem modelo. Veja Nomes de modelos de rolagem acima.',
        types: 'Tipos de mensagem, separados por espaços: {types}.',
        text: 'Texto a procurar. Separe os trechos com &&. ## marca uma rolagem em linha.',
        exclude:
          'Texto que bloqueia o ouvinte: se qualquer trecho aparecer, ele não é acionado. Separe os trechos com &&. Procurado como --text.',
        regex: 'on para ler o texto como expressões regulares, off para texto simples.',
        who: 'Nomes de autores ou personagens, separados por vírgulas.',
        players: 'Nomes de exibição dos jogadores, separados por vírgulas.',
        fields:
          'Condições sobre campos do modelo, separadas por &&: name=value (é), name!=value (não é), name~text (contém), name!~text (não contém). Com --regex on, ~ lê uma expressão regular.',
        results:
          'crit, fumble, success e/ou fail. success e fail precisam de um alvo na rolagem, como 1d20>15.',
        total: 'Total da rolagem: 15, >=15, <5 ou 19-20.',
        natural: 'Face natural do dado: 20, <=2 ou 19-20.',
        dice: 'auto, any ou um tamanho de dado como 20.',
        cooldown: 'Segundos até o ouvinte poder ser acionado de novo.',
        stop: 'on para parar de verificar os ouvintes seguintes quando este for acionado.',
        speaker: 'default, crl ou roller.',
        buttons:
          'A aparência dos botões [label](!command): default, roll20 (rosa) ou crl (escuro).',
        hide: 'on para ocultar dos jogadores os comandos dos botões, off para deixá-los visíveis, ou default.',
        enabled: 'on ou off.',
        name: 'Renomeia o ouvinte.',
        commands: 'Os comandos a executar. Separe as linhas com \\\\.',
      },
      placeholders: {
        heading: 'Marcadores',
        intro: 'São substituídos nos comandos de um ouvinte quando ele é acionado.',
        colName: 'Marcador',
        colDesc: 'Substituído por',
        who: 'O nome mostrado no chat.',
        character: 'O nome do personagem no modelo de rolagem, ou o nome mostrado no chat.',
        characterid:
          'O ID do personagem que fez a rolagem, para quando vários personagens têm o mesmo nome. Vazio quando a ficha informa apenas um nome e ele pode corresponder a mais de um personagem.',
        player: 'O nome de exibição do jogador.',
        playerid:
          'O ID do jogador que fez a rolagem. Vazio quando a rolagem foi feita por outro mod.',
        rollid:
          'Um código que é novo cada vez que o ouvinte é acionado, e o mesmo em todos os comandos dele. O SmartAoE o usa para aceitar só o primeiro clique.',
        template: 'O nome do modelo de rolagem.',
        total: 'O total da rolagem que correspondeu (ou da primeira rolagem).',
        natural: 'O d20 natural (ou o primeiro dado) dessa rolagem.',
        result: 'crit, fumble, success ou fail, quando algum foi pedido.',
        expression: 'A expressão da rolagem, como 1d20+5.',
        table: 'Resultados de tabelas roláveis dessa rolagem.',
        listener: 'O nome do ouvinte.',
        field:
          'Um campo do modelo de rolagem, como ${field:rname} (rolagens em linha aparecem como seus totais).',
      },
      running: {
        heading: 'Como os comandos são executados',
        points: [
          'Cada linha é enviada como uma mensagem de chat separada, exceto um bloco {{ … }} distribuído em várias linhas (um modelo de rolagem ou um script do ScriptCards), que é mantido junto.',
          'Os comandos são enviados como CRL, ou como o personagem que rolou, conforme definido em cada ouvinte ou nas configurações. Outros mods veem os comandos enviados pelo CRL como vindos da API.',
          'Os comandos podem usar rolagens em linha, modelos de rolagem, @{Character|attribute} e %{Character|ability}. Referências ao token selecionado (@{selected|…}) e consultas (?{…}) não funcionam, porque não há ninguém a quem perguntar.',
          'Os botões são escritos como [label](!command). Estilo dos botões os mostra no rosa do Roll20 ou no estilo escuro do CRL.',
          'Ocultar os comandos dos botões impede que os jogadores leiam o que um botão faz: o botão leva apenas um código e o CRL guarda o comando. O texto do botão continua visível, então não inclua ${total} nele se quiser manter o total em segredo. A rolagem da própria ficha não muda. Consultas, @{selected|…} e @{target|…} continuam funcionando no comando se forem escritos com &#64; no lugar de @ e &#63; no lugar de ?.',
          'O próprio CRL envia um comando oculto, então outros mods o veem como vindo da API e não do jogador. Para o SmartAoE, adicione --selectedID|${characterid} --playerID|${playerid}.',
          'Quando o jogador e o Mestre recebem um botão cada um, os dois funcionam. Para o SmartAoE 1.5.0 ou posterior, adicione --once|${rollid} aos dois: o primeiro clique coloca o efeito, e quem clicar depois é avisado de que o botão não está mais disponível.',
          'Quando o jogador que fez a rolagem é um Mestre, um sussurro para esse jogador é omitido se um sussurro para gm disser o mesmo ou tiver os mesmos botões.',
          'Os ouvintes são verificados em ordem. Um ouvinte com Parar após este impede que os ouvintes seguintes sejam acionados pela mesma mensagem.',
          'A recarga impede que um ouvinte seja acionado de novo durante esse número de segundos.',
          'O CRL ignora as próprias mensagens. Se mesmo assim um ouvinte for acionado mais de 20 vezes em 10 segundos, ele é desligado e o Mestre é avisado.',
        ],
      },
      inspector: {
        heading: 'O inspetor',
        points: [
          'Clique em Inspecionar próxima mensagem e faça a rolagem. O CRL sussurra o que viu: o tipo de mensagem, o autor, o personagem, o modelo e seus campos, cada rolagem com seus dados, o texto em que os ouvintes procuram, o conteúdo bruto (a mensagem como o Roll20 a enviou, com as imagens incorporadas encurtadas, em que --text também procura) e por que cada ouvinte foi ou não acionado.',
          'Use-o para descobrir o nome do modelo de uma ficha, ou para ver o que uma ficha Beacon (como a de D&D 2024) envia.',
          'As fichas Beacon publicam cartões de rolagem em vez de modelos de rolagem. O CRL os lê: o modelo é a primeira classe do cartão (dnd-2024 para D&D 2024), o personagem, o título (como Teste de Destreza) e a subcategoria viram campos, e cada rolagem do detalhamento é uma rolagem, então as verificações de crítico, falha crítica, total e dado natural funcionam.',
        ],
      },
      settings: {
        heading: 'Configurações',
        intro:
          'Altere-as com !crl config ou com o botão Configurações. Algumas também podem ser definidas nas opções One-Click do mod.',
        colKey: 'Configuração',
        colName: 'Nome',
        colDesc: 'Descrição',
      },
      storage: {
        heading: 'Onde os ouvintes ficam guardados',
        body: 'Cada ouvinte é uma habilidade do personagem arquivado "{character}". A habilidade guarda os comandos, então você pode editá-los no Diário com o editor de macros completo. A descrição dela guarda as regras do ouvinte, o que também faz os ouvintes sobreviverem à cópia do jogo. Excluir uma habilidade exclui o ouvinte dela; uma habilidade adicionada à mão aparece desligada no menu.',
      },
      upgrading: {
        heading: 'Atualização da versão 1',
        points: [
          'Os ouvintes da versão 1 são convertidos na primeira inicialização e mantêm seus comandos.',
          'Texto com apenas caracteres comuns vira texto simples e agora ignora maiúsculas e minúsculas. Texto com símbolos de expressão regular continua sendo uma expressão regular.',
          'Ouvintes com resultado de rolagem mas sem ## falhavam com "not parseable"; agora eles verificam todas as rolagens da mensagem.',
          'Falha agora significa uma rolagem com alvo sem nenhum sucesso; uma rolagem exatamente no alvo é um sucesso.',
          'A versão 1 verificava todas as mensagens, incluindo comandos API como !splay fireballsound, então os ouvintes convertidos verificam todos os tipos de mensagem. Ouvintes atualizados pelas versões 2.0.0 a 2.1.0 ignoram comandos API; na primeira vez que um deles corresponderia a um comando API, o CRL sussurra ao Mestre um botão que corrige isso.',
          'Para corrigir todos os ouvintes atualizados de uma vez, digite !crl allowapi. Ele lista os ouvintes que ignoram comandos API e pergunta antes de alterá-los.',
          'Os comandos da versão 1 continuam funcionando:',
        ],
        colV1: 'Versão 1',
        colV2: 'Versão 2',
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Nada acontece: confira se a Escuta e o ouvinte estão ligados e use o inspetor para ver qual filtro falha.',
          'As rolagens de uma ficha não são reconhecidas: inspecione uma; o nome do modelo e os campos que ela mostra são o que usar nos filtros.',
          'Fichas Beacon (como a de D&D 2024) precisam do sandbox Experimental de mods para que os mods vejam suas rolagens.',
          'Comandos que usam @{…} ou %{…} os perdem quando digitados em !crl; nesse caso, edite a habilidade no Diário.',
          'Dados de dano contados como críticos: defina Dados verificados como d20.',
          'Os erros são gravados no console da API com o prefixo "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma com !crl config language ou com a opção Language do One-Click. Idiomas disponíveis:',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique em um código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versão 2 de',
        support: 'Relate problemas nos fóruns do Roll20 ou no repositório do GitHub.',
        wiki: 'Página da wiki da versão 1',
      },
    },
    welcome: {
      body: 'O **Customizable Roll Listener {version}** está instalado. Ele executa comandos de chat quando uma rolagem ou mensagem correspondente aparece no chat. Crie seu primeiro ouvinte com {button}, ou abra o folheto de ajuda.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
  };

  const TRANSLATION$4 = {
    titles: {
      settings: 'Настройки CRL',
      languages: 'Выбор языка',
      help: 'Команды CRL',
      confirm: 'Подтвердите действие',
      inspect: 'Инспектор CRL',
      listener: 'Слушатель: {name}',
      listenerCommands: 'Команды: {name}',
    },
    menu: {
      listening: 'Прослушивание',
      listeners: 'Слушатели (проверяются в этом порядке)',
      noListeners: 'Слушателей пока нет. Нажмите «Новый слушатель», чтобы создать его.',
      noCommands: 'Команд пока нет.',
      commandsHint:
        'При вводе команд в чате разделяйте строки символами \\\\. Для ссылок @{...} или %{...} редактируйте способность в Журнале: чат подставляет их значения раньше, чем их увидит CRL.',
    },
    buttons: {
      back: 'Назад',
      change: 'Изменить',
      confirmDelete: 'Да, удалить',
      delete: 'Удалить',
      edit: 'Изменить',
      help: 'Справка',
      inspect: 'Проверить следующее сообщение',
      inspectOff: 'Остановить проверку',
      new: 'Новый слушатель',
      openJournal: 'Открыть в Журнале',
      rebuildJournal: 'Пересоздать раздаточные материалы',
      rename: 'Переименовать',
      setCommands: 'Задать команды',
      settings: 'Настройки',
      test: 'Тест',
      enable: 'Включить',
      disable: 'Выключить',
      menu: 'Слушатели',
      turnOn: 'Слушать: вкл.',
      turnOff: 'Слушать: выкл.',
      hideReady: 'Скрыть при загрузке',
      allowApi: 'Проверять команды API',
      allowApiAll: 'Исправить всех слушателей',
      confirmAllowApi: 'Да, изменить',
    },
    prompts: {
      newName: 'Имя нового слушателя',
      name: 'Новое имя',
      target: 'Имя слушателя',
      commands: 'Команды — строки разделяются двумя обратными косыми чертами',
      templates:
        'Шаблоны бросков через пробел — none для бросков без шаблона — пусто для любого — инспектор покажет шаблон броска',
      types: 'Типы сообщений через пробел — пусто для любых кроме api',
      text: 'Искомый текст — подробнее в справке — пусто для любого',
      exclude:
        'Исключённый текст останавливает слушателя — фрагменты разделяются && — пусто: без исключений',
      regex: 'Как читать текст',
      who: 'Имена отправителей или персонажей через запятую — пусто для всех',
      players: 'Имена игроков через запятую — пусто для всех',
      fields: 'Поля шаблона (например subcategory=Attack && title~sword) — пусто для любых',
      results: 'Результат броска',
      total: 'Сумма броска (например 15 или 19-20) — подробнее в справке — пусто для любой',
      natural: 'Натуральный результат кубика (например 20 или 1-2) — пусто для любого',
      dice: 'Какие кубики проверяются',
      cooldown: 'Сколько секунд ждать до повторного срабатывания — 0 без перезарядки',
      speaker: 'Отправлять команды от имени',
      buttons: 'Стиль кнопок',
      hide: 'Скрывать команды кнопок от игроков',
    },
    choices: {
      critOrFumble: 'Критический успех или провал',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
      none: 'Нет',
      any: 'Любой',
      allButApi: 'Любой (кроме команд API)',
      plain: 'Обычный текст',
      regex: 'Регулярное выражение',
      diceAuto: 'Авто (d20, если брошены)',
      diceAny: 'Любой кубик',
      seconds: '{seconds} с',
      speaker: {
        default: 'Как в настройках',
        crl: 'CRL',
        roller: 'Бросающий',
      },
      buttons: {
        roll20: 'Roll20 (розовый)',
        crl: 'CRL (тёмный)',
      },
    },
    results: {
      crit: 'Критический успех',
      fumble: 'Критический провал',
      success: 'Успех',
      fail: 'Провал',
    },
    fields: {
      enabled: 'Включён',
      templates: 'Шаблоны бросков',
      types: 'Типы сообщений',
      text: 'Текст',
      exclude: 'Исключённый текст',
      regex: 'Текст как',
      who: 'Отправители / персонажи',
      players: 'Игроки',
      fields: 'Поля шаблона',
      results: 'Результат броска',
      total: 'Сумма броска',
      natural: 'Натуральный результат',
      dice: 'Проверяемые кубики',
      cooldown: 'Перезарядка',
      stop: 'Остановиться на этом',
      speaker: 'От имени',
      buttons: 'Стиль кнопок',
      hide: 'Скрывать команды кнопок',
      commands: 'Команды',
    },
    settings: {
      enabled: {
        label: 'Прослушивание',
        desc: 'Включает или выключает сразу всех слушателей.',
      },
      speaker: {
        label: 'Отправлять команды от имени',
        desc: 'От чьего имени отправляются команды слушателей, если в слушателе не указано иное: CRL или персонаж (или игрок), чьё сообщение вызвало срабатывание.',
      },
      buttonStyle: {
        label: 'Стиль кнопок',
        desc: 'Как выглядят кнопки [label](!command) в командах слушателей, если в слушателе не указано иное: розовые, как в Roll20, или в тёмном стиле CRL.',
      },
      hideButtonCommands: {
        label: 'Скрывать команды кнопок',
        desc: 'Игроки не увидят команду, спрятанную за кнопкой, и сумму урона в ней. Сообщения шёпотом мастеру не меняются.',
      },
      listenToMods: {
        label: 'Слушать другие моды',
        desc: 'Могут ли сообщения других модов вызывать срабатывание слушателей. На собственные сообщения CRL никогда не реагирует.',
      },
      language: {
        label: 'Язык',
        desc: 'Язык меню, сообщений и раздаточных материалов.',
      },
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при загрузке',
        desc: 'При каждом запуске песочницы API присылать мастеру шёпотом короткую карточку с кнопками «Меню», «Справка» и «Настройки».',
      },
    },
    inspect: {
      type: 'Тип',
      who: 'Отправитель',
      character: 'Персонаж',
      player: 'Игрок',
      template: 'Шаблон броска',
      keys: 'Свойства сообщения',
      extras: 'Дополнительные данные сообщения',
      fields: 'Поля шаблона',
      rolls: 'Броски',
      dice: 'кубики',
      table: 'таблица',
      target: 'есть порог успеха',
      notKept: 'лист не оставил этот бросок, поэтому он не проверяется',
      crit: 'крит. успех',
      fumble: 'крит. провал',
      text: 'Текст (как его видят слушатели)',
      raw: 'Исходное содержимое',
      listeners: 'Слушатели',
      matched: 'сработает: {result}',
      reasons: {
        disabled: 'выключен',
        type: 'тип сообщения не совпадает',
        template: 'шаблон броска не совпадает',
        who: 'отправитель или персонаж не совпадает',
        player: 'игрок не совпадает',
        field: 'поле шаблона не совпадает',
        text: 'текст не найден',
        exclude: 'найден исключённый текст',
        roll: 'ни один бросок не подходит под условия броска',
      },
    },
    messages: {
      upgraded:
        'Выполнено обновление с версии 1. Преобразовано слушателей: {count}, их команды сохранены.',
      restored: 'Восстановлено слушателей из персонажа-хранилища: {count}.',
      adopted:
        'У персонажа-хранилища найдено способностей без правил слушателя: {count}. Они добавлены выключенными; настройте их через меню.',
      removed: 'Удалено слушателей, чья способность была удалена: {count}.',
      listeningOff: 'Прослушивание выключено. Введите !crl on, чтобы включить его.',
      readyHint:
        'Слушателей: {count}. Введите !crl, чтобы открыть меню, или !crl help, чтобы увидеть все команды.',
      apiSkipped:
        'Слушатель «{name}» совпал бы с этой командой API, но он пропускает команды API. Слушатели версии 1 их проверяли; обновления до 2.2.0 это убрали.',
      confirmAllowApi:
        'Слушатели, пропускающие команды API ({count}): {names}. Разрешить им всем проверять команды API, как это делали слушатели версии 1? Слушатели, созданные в версии 2, тоже пропускают команды API, поэтому продолжайте, только если каждый из них должен реагировать на команды вроде !splay.',
      allowApiDone: 'Слушатели, теперь проверяющие команды API: {count}.',
      allowApiNone: 'Все слушатели уже проверяют команды API.',
      loopStopped:
        'Слушатель «{name}» срабатывал слишком часто за короткое время — вероятно, его команды снова его запускают, — поэтому он выключен.',
      noCommands: 'У слушателя «{name}» нет команд для выполнения.',
      tested: 'Выполнены команды слушателя «{name}» (сообщений: {count}).',
      confirmDelete: 'Удалить слушателя «{name}» и его команды? Это действие нельзя отменить.',
      deleted: 'Слушатель «{name}» удалён.',
      inspectOn: 'Следующее сообщение в чате будет проверено, а результат придёт вам шёпотом.',
      inspectOff: 'Инспектор выключен.',
      journalRebuilt: 'Раздаточные материалы «{help}» и «{deck}» пересозданы.',
    },
    errors: {
      gmOnly: 'Команды Customizable Roll Listener доступны только мастеру.',
      unexpected: 'Что-то пошло не так: {message}',
      unknownCommand: 'Неизвестная команда «{command}».',
      badOption: 'Неизвестный параметр --{option}.',
      notFound: 'Слушателя с именем «{name}» нет.',
      nameRequired: 'Укажите имя слушателя.',
      nameInvalid: 'Имя «{name}» использовать нельзя.',
      nameTaken: 'Слушатель с именем «{name}» уже существует.',
      badOnOff: 'Значение «{value}» недопустимо для --{option}.',
      badType: 'Неизвестные типы сообщений: {value}.',
      badRegex: 'Регулярное выражение «{term}» недопустимо: {error}',
      tooManyTerms: 'Слушатель может искать не более {max} фрагментов текста.',
      badField: 'Не удаётся прочитать условие поля шаблона «{term}».',
      tooManyFields: 'Слушатель может проверять не более {max} полей шаблона.',
      badResult: 'Неизвестные результаты броска: {value}.',
      badComparison: 'Значение «{value}» недопустимо для --{option}.',
      badDice: 'Значение «{value}» недопустимо для --dice.',
      badCooldown: 'Значение «{value}» недопустимо для --cooldown.',
      badSpeaker: 'Значение «{value}» недопустимо для --speaker.',
      badButtons: 'Значение «{value}» недопустимо для --buttons.',
      badHide: 'Значение «{value}» недопустимо для --hide.',
      buttonGone: 'Эта кнопка устарела, её уже нельзя использовать.',
      noStore: 'Не удалось создать персонажа-хранилище.',
      badSetting: 'Неизвестная настройка «{key}».',
      badSettingValue: 'Значение «{value}» недопустимо для {key}.',
    },
    hints: {
      gmOnly: 'Попросите мастера настроить для вас слушателей.',
      unknownCommand: 'Введите !crl help, чтобы увидеть все команды.',
      badOption:
        'Доступные параметры: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name и --commands.',
      notFound: 'Введите !crl, чтобы увидеть список слушателей.',
      nameInvalid:
        'Не более {max} символов, без следующих: | { } [ ] \\ @ % # ? ~ и «--»; имя не должно начинаться с «-».',
      badOnOff: 'Используйте on или off.',
      badField:
        'Укажите имя поля, затем = (равно), != (не равно), ~ (содержит) или !~ (не содержит), затем значение, например subcategory=Attack. Инспектор показывает поля броска.',
      badType: 'Типы сообщений: {types}.',
      badResult: 'Используйте crit, fumble, success или fail.',
      badComparison:
        'Используйте число, сравнение, например >=15 или <3, или диапазон, например 19-20.',
      badDice: 'Используйте auto, any или размер кубика, например 20 или d20.',
      badCooldown: 'Используйте целое число секунд от 0 до 3600.',
      badSpeaker: 'Используйте default, crl или roller.',
      badButtons: 'Используйте default, roll20 или crl.',
      badHide: 'Используйте default, on или off.',
      buttonGone:
        'CRL хранит только последние скрытые кнопки (не более {count}). Сделайте бросок ещё раз, чтобы получить новую.',
      badSetting: 'Настройки: {keys}.',
      noStore: 'Проверьте консоль API на наличие ошибок, затем перезапустите песочницу.',
    },
    help: {
      menu: 'Показать список слушателей.',
      new: 'Создать слушателя. Параметры можно указать сразу.',
      show: 'Показать слушателя и его настройки с кнопками для их изменения.',
      edit: 'Изменить слушателя. Оставьте фильтр пустым (или укажите -), чтобы очистить его.',
      commands:
        'Заменить команды слушателя. Используется всё, что идёт после --commands, поэтому ставьте его последним.',
      enable: 'Включить или выключить слушателя.',
      move: 'Переместить слушателя выше или ниже в порядке проверки.',
      test: 'Выполнить команды слушателя сейчас, как будто выпала натуральная 20.',
      delete: 'Удалить слушателя и его команды (с подтверждением).',
      allowApi:
        'Разрешить каждому слушателю, пропускающему команды API, проверять их, как в версии 1 (с подтверждением).',
      inspect:
        'Прислать шёпотом разбор следующего сообщения в чате и список слушателей, которые на него сработают.',
      inspectOff: 'Перестать ждать сообщение для проверки.',
      onOff: 'Включить или выключить всё прослушивание.',
      config: 'Показать или изменить общие настройки.',
      journal: 'Пересоздать раздаточные материалы со справкой и панелью команд.',
      help: 'Показать этот список.',
      optionsTitle: 'Параметры',
      options:
        'Параметры: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name и --commands. Вместо ID можно указывать имена.',
      placeholders:
        'В командах можно использовать ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} и ${field:name}.',
      handouts:
        'В раздаточном материале «{help}» всё подробно объяснено, а в «{deck}» есть кнопки.',
    },
    store: {
      bio: 'Этот персонаж принадлежит моду Customizable Roll Listener. Каждая способность — это один слушатель: в самой способности хранятся выполняемые команды, а в её описании — правила слушателя.',
      bioHelp:
        'Здесь можно редактировать команды. Правила меняются через !crl или на панели команд (раздаточный материал Command Deck). Удаление способности удаляет и её слушателя.',
    },
    deck: {
      subtitle: 'Панель команд',
      listeners: 'Слушатели',
      listenersDesc: 'Просмотр, создание, изменение и тестирование слушателей.',
      listening: 'Прослушивание',
      listeningDesc: 'Включить или выключить сразу всех слушателей.',
      tools: 'Инструменты',
      toolsDesc:
        'Проверить сообщение в чате, изменить настройки, пересоздать раздаточные материалы или открыть справку.',
      footer:
        'Все команды доступны только мастеру. Подробности — в раздаточном материале «{help}».',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Услышь кубики — услышь действие',
      footer: 'Кнопки для всех команд — в раздаточном материале «{deck}».',
      overview: {
        heading: 'Обзор',
        body: 'Customizable Roll Listener (CRL) следит за чатом и выполняет выбранные вами команды, когда сообщение подходит под слушателя. Слушатель может учитывать шаблон броска, текст, отправителя сообщения и броски в нём: критические успехи, критические провалы, успехи, провалы, суммы и натуральные результаты кубиков. Командой может быть всё, что можно ввести в чат, включая команды других модов, поэтому CRL может проигрывать звуки, бросать по таблицам, отправлять эмоуты, ставить маркеры состояний и многое другое.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Введите !crl в чате (или нажмите «Слушатели» на панели команд — в раздаточном материале Command Deck).',
          'Нажмите «Новый слушатель» и задайте имя, например «Звук крита».',
          'Нажмите «Изменить» рядом с пунктом «Результат броска» и выберите «Критический успех».',
          'Нажмите «Задать команды» и введите, что нужно выполнить, например !roll20AM --audio,play|Crit.',
          'Нажмите «Тест», чтобы проверить команды, затем сделайте бросок атаки. Если слушатель не срабатывает, воспользуйтесь кнопкой «Проверить следующее сообщение».',
        ],
      },
      examples: {
        heading: 'Примеры',
        points: [
          'Звук при любом критическом попадании, с любого листа: --results crit',
          'Таблица критических провалов при натуральной 1 в шаблоне атаки D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Реакция на результат таблицы бросков: --text Бой',
          'Только для одного персонажа: --who Алиса',
          'Сумма 20 или больше в первом встроенном броске проверки «Сила»: --text Сила && ## --total >=20',
        ],
        code: [
          '!crl new Звук крита --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Критпровал --natural 1 --dice 20 --commands /em проваливается! \\\\ /roll 1t[Fumbles]',
          '!crl new Рассказчик --results crit fumble --speaker crl --commands /desc ${who} выбрасывает ${result}!',
        ],
      },
      matching: {
        heading: 'Что проверяет слушатель',
        points: [
          'Слушатель срабатывает, когда совпадают все заданные в нём фильтры. Пустой фильтр подходит подо всё.',
          'Шаблоны бросков: имя шаблона, например atkdmg или simple. «none» подходит для сообщений без шаблона. Если указано несколько имён, подходит любое из них.',
          'Типы сообщений: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (листы Beacon) и api. Если поле пустое, проверяются все типы, кроме команд api.',
          'Текст: один или несколько фрагментов текста через &&, которые должны встретиться все. Регистр букв не учитывается. Текст ищется также в суммах бросков и результатах таблиц бросков, а также в исходном содержимом сообщения, которое инспектор показывает в разделе «Исходное содержимое»: для карточки Beacon это её HTML.',
          '## в тексте обозначает встроенный бросок; тогда проверки броска смотрят только на найденные там броски. Без ## проверяется каждый бросок в сообщении.',
          'Вместо обычного текста можно использовать регулярное выражение (--regex on).',
          'Исключённый текст: фрагменты текста через &&, которые останавливают слушателя, если встретится любой из них, например --text sword --exclude dagger. Они ищутся так же, как текст, а с --regex on читаются как регулярные выражения.',
          'Отправители / персонажи: имя, показанное в чате, или имя персонажа в шаблоне броска. Игроки: отображаемое имя игрока.',
          'Поля шаблона: условия на поля, которые показывает инспектор, например subcategory=Attack или title~sword, через &&. = и != сравнивают значение целиком, ~ и !~ ищут в нём текст, регистр букв не учитывается. Отсутствующее поле считается пустым. Используйте это вместо --text, когда имеете в виду одно поле, потому что --text ищет и в скрытом HTML карточки Beacon.',
        ],
      },
      templates: {
        heading: 'Имена шаблонов бросков',
        points: [
          'Шаблон броска — это оформление карточек бросков, которое использует лист. Его имя — часть после template: в макросе, то есть &{template:atkdmg} — это шаблон atkdmg. У каждого листа свои имена.',
          'Быстрее всего узнать имя так: нажмите «Проверить следующее сообщение», сделайте бросок с листа и прочитайте строку «Шаблон броска» в ответе CRL.',
          'Имя также можно найти в макросе кнопки листа или в исходном коде листа на GitHub, где каждый шаблон — это <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Шаблоны популярных листов:',
        ],
        colSheet: 'Лист',
        colNames: 'Имена шаблонов',
        anyGame: 'Любая игра (встроенные)',
        links: 'Подробнее о шаблонах бросков:',
        builtIn: 'Roll20: встроенные шаблоны бросков',
        dnd5e2014: 'Roll20: шаблоны бросков D&D 5e (2014)',
        sheets: 'Исходный код листов персонажей Roll20',
      },
      rolls: {
        heading: 'Проверки броска',
        points: [
          'Результат броска: критический успех (максимальная грань кубика или диапазон cs), критический провал (1 или диапазон cf), успех (хотя бы один кубик достиг порога, записанного в броске, например 1d20>15 или пул кубиков 5d6>4), провал (бросок с порогом без единого успеха). Если указано несколько результатов, подходит любой.',
          'Успех и провал работают только с бросками, в которых записан собственный порог. Атаки, спасброски и проверки из листов D&D — это обычные броски вроде 1d20+5: лист не знает КД или Сл, поэтому они никогда не бывают успехом или провалом. Чтобы реагировать на достижение КД или Сл, используйте «Сумма броска», например >=15.',
          'Сумма броска: число, сравнение, например >=15, или диапазон, например 19-20.',
          'Натуральный результат: грань, выпавшая на кубике, например 20 или <=2.',
          'Проверяемые кубики: auto смотрит только на d20, если они были брошены, поэтому максимальная грань на кубиках урона не считается критом. Чтобы это изменить, выберите любой кубик или размер, например d100.',
          'Отброшенные кубики (преимущество и помеха) и переброшенные кубики не учитываются.',
          'Лист D&D 5E by Roll20 (2014) всегда бросает две d20 (r1 и r2). CRL проверяет ту, которую оставляет лист: r1 при обычном броске, большую при преимуществе и меньшую при помехе. Если лист настроен всегда бросать с преимуществом, он показывает обе и выбирает игрок, поэтому CRL проверяет обе. Слушатель с r2=## в тексте по-прежнему проверяет r2.',
          'Слушатель срабатывает, когда хотя бы один бросок проходит все проверки броска.',
        ],
      },
      commands: {
        heading: 'Команды чата',
        intro: 'Все команды доступны только мастеру. Слушателя можно указать по имени или по ID.',
        mods: 'Другие моды, такие как ScriptCards, тоже могут отправлять эти команды. Их ответы приходят мастеру шёпотом.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      options: {
        heading: 'Параметры слушателя',
        intro:
          'Добавляйте их к !crl new или !crl edit. Чтобы очистить фильтр, оставьте его пустым или укажите -. --commands должен идти последним.',
        colOption: 'Параметр',
        colDesc: 'Значение',
        templates:
          'Имена шаблонов бросков через пробел. none — без шаблона. См. «Имена шаблонов бросков» выше.',
        types: 'Типы сообщений через пробел: {types}.',
        text: 'Искомый текст. Фрагменты разделяются &&. ## обозначает встроенный бросок.',
        exclude:
          'Текст, который останавливает слушателя: если встретится любой фрагмент, он не сработает. Фрагменты разделяются &&. Ищется так же, как --text.',
        regex: 'on — читать текст как регулярные выражения, off — как обычный текст.',
        who: 'Имена отправителей или персонажей через запятую.',
        players: 'Отображаемые имена игроков через запятую.',
        fields:
          'Условия на поля шаблона через &&: name=value (равно), name!=value (не равно), name~text (содержит), name!~text (не содержит). При --regex on ~ читает регулярное выражение.',
        results:
          'crit, fumble, success и/или fail. Для success и fail нужен порог в броске, например 1d20>15.',
        total: 'Сумма броска: 15, >=15, <5 или 19-20.',
        natural: 'Натуральный результат кубика: 20, <=2 или 19-20.',
        dice: 'auto, any или размер кубика, например 20.',
        cooldown: 'Сколько секунд должно пройти до повторного срабатывания слушателя.',
        stop: 'on — не проверять следующих слушателей, если сработал этот.',
        speaker: 'default, crl или roller.',
        buttons:
          'Как выглядят кнопки [label](!command): default, roll20 (розовые) или crl (тёмные).',
        hide: 'on — скрыть от игроков команды кнопок, off — не скрывать, или default.',
        enabled: 'on или off.',
        name: 'Переименовывает слушателя.',
        commands: 'Выполняемые команды. Строки разделяются символами \\\\.',
      },
      placeholders: {
        heading: 'Подстановки',
        intro: 'Заменяются в командах слушателя при его срабатывании.',
        colName: 'Подстановка',
        colDesc: 'Заменяется на',
        who: 'Имя, показанное в чате.',
        character: 'Имя персонажа из шаблона броска или имя, показанное в чате.',
        characterid:
          'ID персонажа, сделавшего бросок, на случай если у нескольких персонажей одинаковое имя. Пусто, если лист передаёт только имя, а оно может относиться к нескольким персонажам.',
        player: 'Отображаемое имя игрока.',
        playerid: 'ID игрока, сделавшего бросок. Пусто, если бросок сделал другой мод.',
        rollid:
          'Код, который создаётся заново при каждом срабатывании слушателя и одинаков во всех его командах. По нему SmartAoE принимает только первое нажатие.',
        template: 'Имя шаблона броска.',
        total: 'Сумма подошедшего броска (или первого броска).',
        natural: 'Натуральный результат d20 (или первого кубика) этого броска.',
        result: 'crit, fumble, success или fail, если такой результат был задан.',
        expression: 'Выражение броска, например 1d20+5.',
        table: 'Результаты таблиц бросков в этом броске.',
        listener: 'Имя слушателя.',
        field:
          'Поле шаблона броска, например ${field:rname} (встроенные броски показываются как их суммы).',
      },
      running: {
        heading: 'Как выполняются команды',
        points: [
          'Каждая строка отправляется отдельным сообщением в чат; исключение — блок {{ … }} на несколько строк (шаблон броска или скрипт ScriptCards), он отправляется целиком.',
          'Команды отправляются от имени CRL или бросавшего персонажа — как задано в слушателе или в настройках. Другие моды видят команды, отправленные CRL, как пришедшие от API.',
          'В командах можно использовать встроенные броски, шаблоны бросков, @{Character|attribute} и %{Character|ability}. Ссылки на выбранный токен (@{selected|…}) и запросы (?{…}) не работают, потому что спрашивать некого.',
          'Кнопки записываются как [label](!command). Настройка «Стиль кнопок» делает их розовыми, как в Roll20, или тёмными, в стиле CRL.',
          'Настройка «Скрывать команды кнопок» не даёт игрокам прочитать, что делает кнопка: в кнопке остаётся только код, а команду хранит CRL. Надпись по-прежнему видна, поэтому не вставляйте в неё ${total}, если сумма должна остаться в тайне. Сам бросок листа не меняется. Запросы, @{selected|…} и @{target|…} в команде по-прежнему работают, если вместо @ написать &#64;, а вместо ? — &#63;.',
          'Скрытую команду отправляет сам CRL, поэтому другие моды видят её как пришедшую от API, а не от игрока. Для SmartAoE добавьте --selectedID|${characterid} --playerID|${playerid}.',
          'Если и игрок, и мастер получают по кнопке, работают обе. Для SmartAoE 1.5.0 или новее добавьте к обеим --once|${rollid}: первое нажатие разместит эффект, а нажавший позже получит сообщение, что кнопка больше недоступна.',
          'Если бросавший игрок — мастер, шёпот этому игроку не отправляется, когда шёпот для gm содержит то же самое или те же кнопки.',
          'Слушатели проверяются по порядку. Слушатель с включённым «Остановиться на этом» не даёт следующим слушателям сработать на то же сообщение.',
          'Перезарядка не даёт слушателю сработать повторно в течение указанного числа секунд.',
          'CRL не реагирует на собственные сообщения. Если слушатель всё же срабатывает больше 20 раз за 10 секунд, он выключается, а мастер получает уведомление.',
        ],
      },
      inspector: {
        heading: 'Инспектор',
        points: [
          'Нажмите «Проверить следующее сообщение», затем сделайте бросок. CRL шёпотом сообщит, что увидел: тип сообщения, отправителя, персонажа, шаблон и его поля, каждый бросок с кубиками, текст, в котором ищут слушатели, исходное содержимое (сообщение в том виде, в каком его отправил Roll20, с сокращёнными встроенными изображениями; в нём ищет и --text), и почему каждый слушатель сработал или нет.',
          'Так можно узнать имя шаблона листа или посмотреть, что отправляет лист Beacon (например, D&D 2024).',
          'Листы Beacon публикуют карточки бросков вместо шаблонов бросков. CRL их читает: шаблоном считается первый класс карточки (dnd-2024 для D&D 2024), персонаж, заголовок (например, «Проверка Ловкости») и подкатегория становятся полями, а каждый бросок из расшифровки — отдельным броском, так что проверки критического успеха, критического провала, суммы и натурального результата работают.',
        ],
      },
      settings: {
        heading: 'Настройки',
        intro:
          'Меняются командой !crl config или кнопкой «Настройки». Некоторые также можно задать в параметрах One-Click мода.',
        colKey: 'Настройка',
        colName: 'Название',
        colDesc: 'Описание',
      },
      storage: {
        heading: 'Где хранятся слушатели',
        body: 'Каждый слушатель — это способность архивного персонажа «{character}». В способности хранятся команды, поэтому их можно редактировать в Журнале в полноценном редакторе макросов. В её описании хранятся правила слушателя, благодаря чему слушатели сохраняются и при копировании игры. Удаление способности удаляет её слушателя; способность, добавленная вручную, появляется в меню выключенной.',
      },
      upgrading: {
        heading: 'Обновление с версии 1',
        points: [
          'Слушатели версии 1 преобразуются при первом запуске и сохраняют свои команды.',
          'Текст из одних обычных символов становится обычным текстом и теперь ищется без учёта регистра. Текст с символами регулярных выражений остаётся регулярным выражением.',
          'Слушатели с результатом броска, но без ##, раньше завершались ошибкой «not parseable»; теперь они проверяют каждый бросок в сообщении.',
          'fail теперь означает бросок с порогом без единого успеха; бросок, ровно достигший порога, — успех.',
          'Версия 1 проверяла каждое сообщение, включая команды API вроде !splay fireballsound, поэтому преобразованные слушатели проверяют все типы сообщений. Слушатели, обновлённые версиями 2.0.0–2.1.0, пропускают команды API; когда такой слушатель впервые совпал бы с командой API, CRL шёпотом присылает мастеру кнопку, которая это исправляет.',
          'Чтобы исправить всех обновлённых слушателей сразу, введите !crl allowapi. Команда покажет слушателей, пропускающих команды API, и спросит перед изменением.',
          'Команды версии 1 по-прежнему работают:',
        ],
        colV1: 'Версия 1',
        colV2: 'Версия 2',
      },
      troubleshooting: {
        heading: 'Решение проблем',
        points: [
          'Ничего не происходит: убедитесь, что прослушивание и сам слушатель включены, затем с помощью инспектора посмотрите, какой фильтр не проходит.',
          'Броски листа не распознаются: проверьте один из них инспектором; фильтровать нужно по показанному имени шаблона и полям.',
          'Чтобы моды видели броски листов Beacon (например, D&D 2024), нужна песочница Experimental Mod.',
          'Команды с @{…} или %{…} теряют их при вводе через !crl; редактируйте способность в Журнале.',
          'Кубики урона считаются критами: установите «Проверяемые кубики» на d20.',
          'Ошибки записываются в консоль API с префиксом «Customizable Roll Listener».',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык командой !crl config language или в параметре One-Click «Language». Поддерживаемые языки:',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Самоназвание',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
      },
      credits: {
        heading: 'Авторы',
        original: 'Автор оригинального мода:',
        maintainer: 'Версия 2:',
        support: 'Сообщайте о проблемах на форумах Roll20 или в репозитории GitHub.',
        wiki: 'Вики-страница версии 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** установлен. Он выполняет команды чата, когда в чате появляется подходящий бросок или сообщение. Создайте первого слушателя кнопкой «{button}» или откройте раздаточный материал со справкой.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
  };

  const TRANSLATION$3 = {
    titles: {
      settings: 'Ajustes de CRL',
      languages: 'Elige un idioma',
      help: 'Comandos de CRL',
      confirm: 'Confirma, por favor',
      inspect: 'Inspector de CRL',
      listener: 'Oyente: {name}',
      listenerCommands: 'Comandos: {name}',
    },
    menu: {
      listening: 'Escucha',
      listeners: 'Oyentes (se comprueban en este orden)',
      noListeners: 'Aún no hay oyentes. Haz clic en Nuevo oyente para crear uno.',
      noCommands: 'Aún no hay comandos.',
      commandsHint:
        'Separa las líneas con \\\\ al escribir comandos en el chat. Para referencias @{...} o %{...}, edita la habilidad en el Diario, porque el chat las sustituye antes de que CRL las vea.',
    },
    buttons: {
      back: 'Atrás',
      change: 'Cambiar',
      confirmDelete: 'Sí, eliminar',
      delete: 'Eliminar',
      edit: 'Editar',
      help: 'Ayuda',
      inspect: 'Inspeccionar siguiente mensaje',
      inspectOff: 'Dejar de inspeccionar',
      new: 'Nuevo oyente',
      openJournal: 'Abrir en el Diario',
      rebuildJournal: 'Regenerar documentos',
      rename: 'Renombrar',
      setCommands: 'Definir comandos',
      settings: 'Ajustes',
      test: 'Probar',
      enable: 'Activar',
      disable: 'Desactivar',
      menu: 'Oyentes',
      turnOn: 'Activar escucha',
      turnOff: 'Desactivar escucha',
      hideReady: 'Ocultar al cargar',
      allowApi: 'Comprobar comandos API',
      allowApiAll: 'Corregir todos los oyentes',
      confirmAllowApi: 'Sí, cambiarlos',
    },
    prompts: {
      newName: 'Nombre del nuevo oyente',
      name: 'Nuevo nombre',
      target: 'Nombre del oyente',
      commands: 'Comandos: separa las líneas con dos barras invertidas',
      templates:
        'Plantillas de tirada separadas por espacios - none para sin plantilla - vacío para cualquiera - Inspeccionar muestra la plantilla de una tirada',
      types: 'Tipos de mensaje separados por espacios - vacío para cualquiera excepto api',
      text: 'Texto que buscar - consulta el documento de ayuda - vacío para cualquiera',
      exclude: 'Texto que detiene al oyente - separa los fragmentos con && - vacío para ninguno',
      regex: 'Cómo interpretar el texto',
      who: 'Nombres de autores o personajes separados por comas - vacío para cualquiera',
      players: 'Nombres de jugadores separados por comas - vacío para cualquiera',
      fields:
        'Campos de la plantilla como subcategory=Attack && title~sword - vacío para cualquiera',
      results: 'Resultado de la tirada',
      total:
        'Total de la tirada como 15 o 19-20 - consulta el documento de ayuda - vacío para cualquiera',
      natural: 'Resultado natural del dado como 20 o 1-2 - vacío para cualquiera',
      dice: 'Qué dados miran las comprobaciones',
      cooldown: 'Segundos de espera antes de volver a activarse - 0 para ninguno',
      speaker: 'Enviar comandos como',
      buttons: 'Estilo de los botones',
      hide: 'Ocultar a los jugadores los comandos de los botones',
    },
    choices: {
      critOrFumble: 'Crítico o pifia',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
      none: 'Ninguno',
      any: 'Cualquiera',
      allButApi: 'Cualquiera (excepto comandos de API)',
      plain: 'Texto normal',
      regex: 'Expresión regular',
      diceAuto: 'Auto (d20 si se tiran)',
      diceAny: 'Cualquier dado',
      seconds: '{seconds} s',
      speaker: {
        default: 'Ajuste por defecto',
        crl: 'CRL',
        roller: 'Quien tira',
      },
      buttons: {
        roll20: 'Roll20 (rosa)',
        crl: 'CRL (oscuro)',
      },
    },
    results: {
      crit: 'Crítico',
      fumble: 'Pifia',
      success: 'Éxito',
      fail: 'Fallo',
    },
    fields: {
      enabled: 'Activo',
      templates: 'Plantillas de tirada',
      types: 'Tipos de mensaje',
      text: 'Texto',
      exclude: 'Texto excluido',
      regex: 'El texto es',
      who: 'Autores / personajes',
      players: 'Jugadores',
      fields: 'Campos de la plantilla',
      results: 'Resultado de la tirada',
      total: 'Total de la tirada',
      natural: 'Dado natural',
      dice: 'Dados comprobados',
      cooldown: 'Enfriamiento',
      stop: 'Detenerse tras este',
      speaker: 'Enviar como',
      buttons: 'Estilo de los botones',
      hide: 'Ocultar los comandos de los botones',
      commands: 'Comandos',
    },
    settings: {
      enabled: {
        label: 'Escucha',
        desc: 'Activa o desactiva todos los oyentes a la vez.',
      },
      speaker: {
        label: 'Enviar comandos como',
        desc: 'Como quién se envían los comandos de los oyentes, salvo que un oyente indique otra cosa: CRL, o el personaje (o jugador) cuyo mensaje lo activó.',
      },
      buttonStyle: {
        label: 'Estilo de los botones',
        desc: 'Aspecto de los botones [label](!command) en los comandos de los oyentes, salvo que un oyente indique otra cosa: el rosa propio de Roll20 o el estilo oscuro de CRL.',
      },
      hideButtonCommands: {
        label: 'Ocultar los comandos de los botones',
        desc: 'Oculta a los jugadores el comando de un botón y cualquier total de daño que contenga. Los susurros al DJ no cambian.',
      },
      listenToMods: {
        label: 'Escuchar a otros mods',
        desc: 'Si los mensajes de chat enviados por otros mods pueden activar oyentes. CRL nunca reacciona a sus propios mensajes.',
      },
      language: {
        label: 'Idioma',
        desc: 'Idioma de los menús, mensajes y documentos.',
      },
      showReadyMessage: {
        label: 'Mostrar el aviso de listo al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      },
    },
    inspect: {
      type: 'Tipo',
      who: 'Autor',
      character: 'Personaje',
      player: 'Jugador',
      template: 'Plantilla de tirada',
      keys: 'Propiedades del mensaje',
      extras: 'Datos adicionales del mensaje',
      fields: 'Campos de la plantilla',
      rolls: 'Tiradas',
      dice: 'dados',
      table: 'tabla',
      target: 'tiene un objetivo de éxito',
      notKept: 'la hoja no lo conserva, así que no se comprueba',
      crit: 'crítico',
      fumble: 'pifia',
      text: 'Texto (tal como lo leen los oyentes)',
      raw: 'Contenido sin procesar',
      listeners: 'Oyentes',
      matched: 'se activaría {result}',
      reasons: {
        disabled: 'desactivado',
        type: 'el tipo de mensaje no coincide',
        template: 'la plantilla de tirada no coincide',
        who: 'el autor o el personaje no coincide',
        player: 'el jugador no coincide',
        field: 'el campo de la plantilla no coincide',
        text: 'texto no encontrado',
        exclude: 'texto excluido encontrado',
        roll: 'ninguna tirada cumple las condiciones de tirada',
      },
    },
    messages: {
      upgraded:
        'Actualizado desde la versión 1. Se convirtieron {count} oyente(s) y se conservaron sus comandos.',
      restored: 'Se restauraron {count} oyente(s) desde el personaje de almacenamiento.',
      adopted:
        'Se encontraron {count} habilidad(es) en el personaje de almacenamiento sin reglas de oyente. Se han añadido desactivadas; configúralas desde el menú.',
      removed: 'Se eliminaron {count} oyente(s) cuya habilidad se había borrado.',
      listeningOff: 'La escucha está desactivada. Escribe !crl on para activarla.',
      readyHint:
        '{count} oyente(s). Escribe !crl para ver el menú o !crl help para ver todos los comandos.',
      apiSkipped:
        'El oyente "{name}" coincidiría con este comando API, pero omite los comandos API. Los oyentes de la versión 1 los comprobaban; las actualizaciones anteriores a la 2.2.0 lo perdieron.',
      confirmAllowApi:
        '{count} oyente(s) omiten los comandos API: {names}. ¿Hacer que todos comprueben los comandos API, como hacían los oyentes de la versión 1? Los oyentes creados en la versión 2 también omiten los comandos API, así que continúa solo si cada uno de ellos debe reaccionar a comandos como !splay.',
      allowApiDone: '{count} oyente(s) comprueban ahora los comandos API.',
      allowApiNone: 'Todos los oyentes ya comprueban los comandos API.',
      loopStopped:
        'El oyente "{name}" se activó demasiadas veces en poco tiempo, probablemente porque sus comandos lo vuelven a activar, así que se ha desactivado.',
      noCommands: 'El oyente "{name}" no tiene comandos que ejecutar.',
      tested: 'Se ejecutaron los comandos de "{name}" ({count} mensaje(s)).',
      confirmDelete: '¿Eliminar el oyente "{name}" y sus comandos? No se puede deshacer.',
      deleted: 'Se eliminó el oyente "{name}".',
      inspectOn: 'Se inspeccionará el siguiente mensaje del chat y se te susurrará el resultado.',
      inspectOff: 'Se ha desactivado el inspector.',
      journalRebuilt: 'Se regeneraron los documentos "{help}" y "{deck}".',
    },
    errors: {
      gmOnly: 'Solo un DJ puede usar los comandos de Customizable Roll Listener.',
      unexpected: 'Algo ha fallado: {message}',
      unknownCommand: 'Comando desconocido "{command}".',
      badOption: 'Opción desconocida --{option}.',
      notFound: 'No hay ningún oyente llamado "{name}".',
      nameRequired: 'Indica el nombre de un oyente.',
      nameInvalid: 'No se puede usar el nombre "{name}".',
      nameTaken: 'Ya hay un oyente llamado "{name}".',
      badOnOff: 'El valor "{value}" no es válido para --{option}.',
      badType: 'Tipo(s) de mensaje desconocido(s): {value}.',
      badRegex: 'La expresión regular "{term}" no es válida: {error}',
      tooManyTerms: 'Un oyente puede buscar como máximo {max} fragmentos de texto.',
      badField: 'No se puede leer la condición de campo de plantilla "{term}".',
      tooManyFields: 'Un oyente puede comprobar como máximo {max} campos de la plantilla.',
      badResult: 'Resultado(s) de tirada desconocido(s): {value}.',
      badComparison: 'El valor "{value}" no es válido para --{option}.',
      badDice: 'El valor "{value}" no es válido para --dice.',
      badCooldown: 'El valor "{value}" no es válido para --cooldown.',
      badSpeaker: 'El valor "{value}" no es válido para --speaker.',
      badButtons: 'El valor "{value}" no es válido para --buttons.',
      badHide: 'El valor "{value}" no es válido para --hide.',
      buttonGone: 'Este botón es demasiado antiguo para usarlo.',
      noStore: 'No se pudo crear el personaje de almacenamiento.',
      badSetting: 'Ajuste desconocido "{key}".',
      badSettingValue: 'El valor "{value}" no es válido para {key}.',
    },
    hints: {
      gmOnly: 'Pide a tu DJ que configure los oyentes por ti.',
      unknownCommand: 'Escribe !crl help para ver todos los comandos.',
      badOption:
        'Las opciones son --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name y --commands.',
      notFound: 'Escribe !crl para ver la lista de oyentes.',
      nameInvalid:
        'Usa hasta {max} caracteres, sin estos: | { } [ ] \\ @ % # ? ~ ni "--", y no empieces por "-".',
      badOnOff: 'Usa on u off.',
      badField:
        'Usa un nombre de campo, luego = (es), != (no es), ~ (contiene) o !~ (no contiene), y luego el valor, como subcategory=Attack. Inspeccionar muestra los campos de una tirada.',
      badType: 'Los tipos de mensaje son: {types}.',
      badResult: 'Usa crit, fumble, success o fail.',
      badComparison: 'Usa un número, una comparación como >=15 o <3, o un rango como 19-20.',
      badDice: 'Usa auto, any o un tamaño de dado como 20 o d20.',
      badCooldown: 'Usa un número entero de segundos entre 0 y 3600.',
      badSpeaker: 'Usa default, crl o roller.',
      badButtons: 'Usa default, roll20 o crl.',
      badHide: 'Usa default, on u off.',
      buttonGone:
        'CRL guarda los últimos {count} botones ocultos. Repite la tirada para obtener uno nuevo.',
      badSetting: 'Los ajustes son: {keys}.',
      noStore: 'Revisa si hay errores en la consola de la API y reinicia el sandbox.',
    },
    help: {
      menu: 'Muestra la lista de oyentes.',
      new: 'Crea un oyente. Puedes añadir opciones directamente.',
      show: 'Muestra un oyente y sus ajustes, con botones para cambiarlos.',
      edit: 'Cambia un oyente. Deja un filtro vacío (o usa -) para borrarlo.',
      commands:
        'Sustituye los comandos de un oyente. Se usa todo lo que va después de --commands, así que ponlo al final.',
      enable: 'Activa o desactiva un oyente.',
      move: 'Adelanta o retrasa un oyente en el orden en que se comprueban los oyentes.',
      test: 'Ejecuta ahora los comandos de un oyente, como si se hubiera sacado un 20 natural.',
      delete: 'Elimina un oyente y sus comandos (pide confirmación).',
      allowApi:
        'Hace que todos los oyentes que omiten los comandos API los comprueben, como los oyentes de la versión 1 (pide confirmación).',
      inspect: 'Susurra un desglose del siguiente mensaje del chat y qué oyentes activaría.',
      inspectOff: 'Deja de esperar un mensaje que inspeccionar.',
      onOff: 'Activa o desactiva toda la escucha.',
      config: 'Muestra o cambia los ajustes globales.',
      journal: 'Regenera los documentos Help y Command Deck.',
      help: 'Muestra esta lista.',
      optionsTitle: 'Opciones',
      options:
        'Opciones: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name y --commands. Se pueden usar nombres en lugar de ID.',
      placeholders:
        'Los comandos pueden usar ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} y ${field:name}.',
      handouts: 'El documento "{help}" lo explica todo; el documento "{deck}" tiene botones.',
    },
    store: {
      bio: 'Este personaje pertenece al mod Customizable Roll Listener. Cada habilidad es un oyente: la habilidad contiene los comandos que se ejecutan y su descripción contiene las reglas del oyente.',
      bioHelp:
        'Aquí puedes editar los comandos. Cambia las reglas con !crl o desde el documento Command Deck (Panel de comandos). Borrar una habilidad borra su oyente.',
    },
    deck: {
      subtitle: 'Panel de comandos',
      listeners: 'Oyentes',
      listenersDesc: 'Consulta, crea, cambia y prueba oyentes.',
      listening: 'Escucha',
      listeningDesc: 'Activa o desactiva todos los oyentes a la vez.',
      tools: 'Herramientas',
      toolsDesc:
        'Inspecciona un mensaje del chat, cambia los ajustes, regenera los documentos o lee la ayuda.',
      footer:
        'Todos los comandos son solo para el DJ. Consulta el documento "{help}" para más detalles.',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Escucha los dados, escucha la acción',
      footer: 'Los botones de todos los comandos están en el documento "{deck}".',
      overview: {
        heading: 'Descripción general',
        body: 'Customizable Roll Listener (CRL) vigila el chat y ejecuta los comandos que elijas cuando un mensaje coincide con un oyente. Un oyente puede fijarse en la plantilla de tirada, el texto, quién envió el mensaje y las tiradas que contiene: críticos, pifias, éxitos, fallos, totales y resultados naturales de los dados. Los comandos pueden ser cualquier cosa que escribirías en el chat, incluidos comandos de otros mods, así que CRL puede reproducir sonidos, tirar en tablas, publicar emotes, aplicar marcadores de estado y mucho más.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Escribe !crl en el chat (o haz clic en Oyentes en el documento Command Deck, el Panel de comandos).',
          'Haz clic en Nuevo oyente y ponle un nombre, como Sonido Crítico.',
          'Haz clic en Cambiar junto a Resultado de la tirada y elige Crítico.',
          'Haz clic en Definir comandos e introduce lo que se debe ejecutar, por ejemplo !roll20AM --audio,play|Crit.',
          'Haz clic en Probar para comprobar los comandos y luego haz una tirada de ataque. Si no se activa, usa Inspeccionar siguiente mensaje.',
        ],
      },
      examples: {
        heading: 'Ejemplos',
        points: [
          'Sonido con cualquier crítico, desde cualquier hoja: --results crit',
          'Tabla de pifias con un 1 natural en la plantilla de ataque de D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reaccionar al resultado de una tabla aleatoria: --text Combat',
          'Solo para un personaje: --who Alice',
          'Un total de 20 o más en la primera tirada en línea de una tirada de "Strength": --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Sonido Crítico --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Pifia --natural 1 --dice 20 --commands /em ¡comete una pifia! \\\\ /roll 1t[Fumbles]',
          '!crl new Narrador --results crit fumble --speaker crl --commands /desc ¡Resultado de ${who}: ${result}!',
        ],
      },
      matching: {
        heading: 'Qué comprueba un oyente',
        points: [
          'Un oyente se activa cuando coinciden todos sus filtros. Los filtros vacíos coinciden con todo.',
          'Plantillas de tirada: el nombre de la plantilla, como atkdmg o simple. "none" coincide con los mensajes sin plantilla. Si hay varios nombres, vale cualquiera de ellos.',
          'Tipos de mensaje: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (hojas Beacon) y api. Si está vacío, se comprueban todos los tipos excepto los comandos de la API.',
          'Texto: uno o más fragmentos de texto, separados por &&, que deben aparecer todos. No se distingue entre mayúsculas y minúsculas. El texto también se busca en los totales de las tiradas y en los resultados de tablas aleatorias, y en el contenido sin procesar del mensaje, que Inspeccionar muestra en Contenido sin procesar: en una tarjeta de Beacon, es su HTML.',
          '## en el texto representa una tirada en línea; entonces las comprobaciones de tirada solo miran las tiradas que haya ahí. Sin ##, se comprueban todas las tiradas del mensaje.',
          'El texto puede ser una expresión regular en lugar de texto normal (--regex on).',
          'Texto excluido: fragmentos de texto, separados por &&, que detienen al oyente cuando aparece cualquiera de ellos, como --text sword --exclude dagger. Se buscan como el texto y se leen como expresiones regulares con --regex on.',
          'Autores / personajes: el nombre que se muestra en el chat, o el nombre del personaje en la plantilla de tirada. Jugadores: el nombre visible del jugador.',
          'Campos de la plantilla: condiciones sobre los campos que lista Inspeccionar, como subcategory=Attack o title~sword, separadas por &&. = y != comparan el valor completo, ~ y !~ buscan texto en él, y no se distingue entre mayúsculas y minúsculas. Un campo que falta cuenta como vacío. Úsalo en lugar de --text cuando te refieras a un solo campo, porque --text también busca en el HTML oculto de una tarjeta de Beacon.',
        ],
      },
      templates: {
        heading: 'Nombres de plantillas de tirada',
        points: [
          'Una plantilla de tirada es el diseño que usa una hoja para sus tarjetas de tirada. Su nombre es lo que va tras template: en una macro, así que &{template:atkdmg} es la plantilla atkdmg. Cada hoja tiene sus propios nombres.',
          'La forma más rápida de encontrar un nombre: haz clic en Inspeccionar siguiente mensaje, haz la tirada desde la hoja y lee la línea Plantilla de tirada que te susurra CRL.',
          'También puedes leer el nombre en la macro de un botón de la hoja, o en el código fuente de la hoja en GitHub, donde cada plantilla es un <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Plantillas de hojas comunes:',
        ],
        colSheet: 'Hoja',
        colNames: 'Nombres de plantilla',
        anyGame: 'Cualquier juego (integrado)',
        links: 'Más sobre las plantillas de tirada:',
        builtIn: 'Roll20: plantillas de tirada integradas',
        dnd5e2014: 'Roll20: plantillas de tirada de D&D 5e (2014)',
        sheets: 'Código fuente de las hojas de personaje de Roll20',
      },
      rolls: {
        heading: 'Comprobaciones de tirada',
        points: [
          'Resultado de la tirada: crítico (la cara más alta del dado, o el rango cs), pifia (un 1, o el rango cf), éxito (al menos un dado alcanza el objetivo escrito en la tirada, como en 1d20>15 o la reserva de dados 5d6>4), fallo (una tirada con objetivo y ningún éxito). Si hay varios resultados, vale cualquiera de ellos.',
          'El éxito y el fallo solo funcionan con tiradas que llevan su propio objetivo. Los ataques, tiradas de salvación y pruebas de las hojas de D&D son tiradas simples como 1d20+5, porque la hoja no conoce la CA ni la CD, así que nunca son un éxito ni un fallo. Para reaccionar cuando se alcanza una CA o una CD, usa Total de la tirada, como >=15.',
          'Total de la tirada: un número, una comparación como >=15 o un rango como 19-20.',
          'Dado natural: la cara en la que cayó un dado, como 20 o <=2.',
          'Dados comprobados: auto solo mira los d20 cuando se ha tirado alguno, así que los dados de daño que sacan su cara más alta no cuentan como críticos. Elige Cualquier dado, o un tamaño como d100, para cambiarlo.',
          'Se ignoran los dados descartados (ventaja y desventaja) y los dados que se vuelven a tirar.',
          'La hoja D&D 5E by Roll20 (2014) siempre tira dos d20 (r1 y r2). CRL comprueba el que conserva la hoja: r1 en una tirada normal, el más alto con ventaja y el más bajo con desventaja. Cuando la hoja está configurada para tirar siempre con ventaja, muestra los dos y el jugador elige, así que CRL comprueba los dos. Un oyente con r2=## en su texto sigue comprobando r2.',
          'Un oyente se activa cuando al menos una tirada cumple todas las comprobaciones de tirada.',
        ],
      },
      commands: {
        heading: 'Comandos de chat',
        intro:
          'Todos los comandos son solo para el DJ. Un oyente se puede indicar por su nombre o por su ID.',
        mods: 'Otros mods, como ScriptCards, también pueden enviar estos comandos. Sus respuestas se susurran al DJ.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      options: {
        heading: 'Opciones del oyente',
        intro:
          'Añádelas a !crl new o !crl edit. Deja un filtro vacío, o usa -, para borrarlo. --commands debe ir al final.',
        colOption: 'Opción',
        colDesc: 'Significado',
        templates:
          'Nombres de plantillas de tirada, separados por espacios. none = sin plantilla. Consulta Nombres de plantillas de tirada más arriba.',
        types: 'Tipos de mensaje, separados por espacios: {types}.',
        text: 'Texto que buscar. Separa los fragmentos con &&. ## marca una tirada en línea.',
        exclude:
          'Texto que detiene al oyente: si aparece cualquier fragmento, no se activa. Separa los fragmentos con &&. Se busca como --text.',
        regex: 'on para leer el texto como expresiones regulares, off para texto normal.',
        who: 'Nombres de autores o personajes, separados por comas.',
        players: 'Nombres visibles de los jugadores, separados por comas.',
        fields:
          'Condiciones sobre campos de la plantilla, separadas por &&: name=value (es), name!=value (no es), name~text (contiene), name!~text (no contiene). Con --regex on, ~ lee una expresión regular.',
        results:
          'crit, fumble, success y/o fail. success y fail necesitan un objetivo en la tirada, como 1d20>15.',
        total: 'Total de la tirada: 15, >=15, <5 o 19-20.',
        natural: 'Cara natural del dado: 20, <=2 o 19-20.',
        dice: 'auto, any o un tamaño de dado como 20.',
        cooldown: 'Segundos antes de que el oyente pueda volver a activarse.',
        stop: 'on para dejar de comprobar los oyentes siguientes cuando este se active.',
        speaker: 'default, crl o roller.',
        buttons: 'Aspecto de los botones [label](!command): default, roll20 (rosa) o crl (oscuro).',
        hide: 'on para ocultar a los jugadores los comandos de los botones, off para dejarlos a la vista, o default.',
        enabled: 'on u off.',
        name: 'Cambia el nombre del oyente.',
        commands: 'Los comandos que se ejecutan. Separa las líneas con \\\\.',
      },
      placeholders: {
        heading: 'Marcadores de posición',
        intro: 'Se sustituyen en los comandos de un oyente cuando se activa.',
        colName: 'Marcador',
        colDesc: 'Se sustituye por',
        who: 'El nombre que se muestra en el chat.',
        character:
          'El nombre del personaje de la plantilla de tirada, o el nombre que se muestra en el chat.',
        characterid:
          'El ID del personaje que hizo la tirada, para cuando varios personajes comparten nombre. Queda vacío si la hoja solo da un nombre y este podría corresponder a más de un personaje.',
        player: 'El nombre visible del jugador.',
        playerid:
          'El ID del jugador que hizo la tirada. Queda vacío si la tirada la hizo otro mod.',
        rollid:
          'Un código que es nuevo cada vez que se activa el oyente, y el mismo en todos sus comandos. SmartAoE lo usa para aceptar solo el primer clic.',
        template: 'El nombre de la plantilla de tirada.',
        total: 'El total de la tirada que coincidió (o de la primera tirada).',
        natural: 'El d20 natural (o el primer dado) de esa tirada.',
        result: 'crit, fumble, success o fail, cuando se pidió alguno.',
        expression: 'La expresión de la tirada, como 1d20+5.',
        table: 'Resultados de tablas aleatorias de esa tirada.',
        listener: 'El nombre del oyente.',
        field:
          'Un campo de la plantilla de tirada, como ${field:rname} (las tiradas en línea se muestran como sus totales).',
      },
      running: {
        heading: 'Cómo se ejecutan los comandos',
        points: [
          'Cada línea se envía como un mensaje de chat independiente, salvo un bloque {{ … }} repartido en varias líneas (una plantilla de tirada o un script de ScriptCards), que se mantiene unido.',
          'Los comandos se envían como CRL o como el personaje que tiró, según lo que indique cada oyente o los ajustes. Otros mods ven los comandos enviados por CRL como procedentes de la API.',
          'Los comandos pueden usar tiradas en línea, plantillas de tirada, @{Character|attribute} y %{Character|ability}. Las referencias a la ficha seleccionada (@{selected|…}) y las consultas (?{…}) no funcionan, porque no hay nadie a quien preguntar.',
          'Los botones se escriben [label](!command). Estilo de los botones los muestra en el rosa de Roll20 o en el estilo oscuro de CRL.',
          'Ocultar los comandos de los botones impide que los jugadores lean lo que hace un botón: el botón solo lleva un código y CRL guarda el comando. La etiqueta se sigue viendo, así que no pongas ${total} en ella si quieres mantener el total en secreto. La tirada de la propia hoja no cambia. Las consultas, @{selected|…} y @{target|…} siguen funcionando en el comando si se escriben con &#64; en lugar de @ y &#63; en lugar de ?.',
          'CRL envía por sí mismo los comandos ocultos, así que otros mods los ven como procedentes de la API y no del jugador. Para SmartAoE, añade --selectedID|${characterid} --playerID|${playerid}.',
          'Cuando el jugador y el DJ reciben un botón cada uno, ambos funcionan. Para SmartAoE 1.5.0 o posterior, añade --once|${rollid} a los dos: el primer clic coloca el efecto, y a quien haga clic después se le avisa de que el botón ya no está disponible.',
          'Cuando el jugador que tiró es un DJ, se omite un susurro a ese jugador si un susurro a gm dice lo mismo o tiene los mismos botones.',
          'Los oyentes se comprueban en orden. Un oyente con Detenerse tras este impide que los oyentes siguientes se activen con el mismo mensaje.',
          'El enfriamiento impide que un oyente vuelva a activarse durante esos segundos.',
          'CRL ignora sus propios mensajes. Si aun así un oyente se activa más de 20 veces en 10 segundos, se desactiva y se avisa al DJ.',
        ],
      },
      inspector: {
        heading: 'El inspector',
        points: [
          'Haz clic en Inspeccionar siguiente mensaje y haz la tirada. CRL te susurra lo que ha visto: el tipo de mensaje, el autor, el personaje, la plantilla y sus campos, cada tirada con sus dados, el texto en el que buscan los oyentes, el contenido sin procesar (el mensaje tal como lo envió Roll20, con las imágenes incrustadas acortadas, donde --text también busca) y por qué cada oyente se activó o no.',
          'Úsalo para averiguar el nombre de plantilla de una hoja, o para ver qué envía una hoja Beacon (como D&D 2024).',
          'Las hojas Beacon publican tarjetas de tirada en lugar de plantillas de tirada. CRL las lee: la plantilla es la primera clase de la tarjeta (dnd-2024 para D&D 2024), el personaje, el título (como Prueba de Destreza) y la subcategoría pasan a ser campos, y cada tirada del desglose es una tirada, así que funcionan las comprobaciones de crítico, pifia, total y dado natural.',
        ],
      },
      settings: {
        heading: 'Ajustes',
        intro:
          'Cámbialos con !crl config o con el botón Ajustes. Algunos también se pueden definir en las opciones One-Click del mod.',
        colKey: 'Ajuste',
        colName: 'Nombre',
        colDesc: 'Descripción',
      },
      storage: {
        heading: 'Dónde se guardan los oyentes',
        body: 'Cada oyente es una habilidad del personaje archivado "{character}". La habilidad contiene los comandos, así que puedes editarlos en el Diario con el editor de macros completo. Su descripción contiene las reglas del oyente, lo que además permite que los oyentes se conserven al copiar la partida. Borrar una habilidad borra su oyente; una habilidad añadida a mano aparece desactivada en el menú.',
      },
      upgrading: {
        heading: 'Actualizar desde la versión 1',
        points: [
          'Los oyentes de la versión 1 se convierten en el primer arranque y conservan sus comandos.',
          'El texto que solo contiene caracteres normales pasa a ser texto normal y ahora no distingue entre mayúsculas y minúsculas. El texto que usa símbolos de expresiones regulares sigue siendo una expresión regular.',
          'Los oyentes con un resultado de tirada pero sin ## fallaban antes con "not parseable"; ahora comprueban todas las tiradas del mensaje.',
          'Fallo ahora significa una tirada con objetivo sin ningún éxito; una tirada que iguala exactamente el objetivo es un éxito.',
          'La versión 1 comprobaba todos los mensajes, incluidos comandos API como !splay fireballsound, así que los oyentes convertidos comprueban todos los tipos de mensaje. Los oyentes actualizados por las versiones 2.0.0 a 2.1.0 omiten los comandos API; la primera vez que uno habría coincidido con un comando API, CRL susurra al DJ un botón que lo arregla.',
          'Para corregir todos los oyentes actualizados a la vez, escribe !crl allowapi. Muestra los oyentes que omiten los comandos API y pregunta antes de cambiarlos.',
          'Los comandos de la versión 1 siguen funcionando:',
        ],
        colV1: 'Versión 1',
        colV2: 'Versión 2',
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'No pasa nada: comprueba que la Escucha y el oyente estén activados y luego usa el inspector para ver qué filtro falla.',
          'No se reconocen las tiradas de una hoja: inspecciona una; filtra por el nombre de plantilla y los campos que muestra.',
          'Las hojas Beacon (como D&D 2024) necesitan el sandbox Experimental de mods para que los mods vean sus tiradas.',
          'Los comandos que usan @{…} o %{…} los pierden al escribirlos en !crl; edita la habilidad en el Diario en su lugar.',
          'Los dados de daño cuentan como críticos: pon Dados comprobados en d20.',
          'Los errores se escriben en la consola de la API con el prefijo "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige un idioma con !crl config language o con la opción Language de One-Click. Idiomas disponibles:',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Versión 2 de',
        support: 'Informa de problemas en los foros de Roll20 o en el repositorio de GitHub.',
        wiki: 'Página de la wiki de la versión 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** está instalado. Ejecuta comandos de chat cuando aparece en el chat una tirada o un mensaje que coincide. Crea tu primer oyente con {button}, o abre el documento de ayuda.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa "{setting}" en Ajustes.',
    },
  };

  const TRANSLATION$2 = {
    titles: {
      settings: 'CRL-inställningar',
      languages: 'Välj språk',
      help: 'CRL-kommandon',
      confirm: 'Bekräfta',
      inspect: 'CRL-inspektör',
      listener: 'Lyssnare: {name}',
      listenerCommands: 'Kommandon: {name}',
    },
    menu: {
      listening: 'Lyssning',
      listeners: 'Lyssnare (kontrolleras i denna ordning)',
      noListeners: 'Inga lyssnare än. Klicka på Ny lyssnare för att skapa en.',
      noCommands: 'Inga kommandon än.',
      commandsHint:
        'Skilj rader åt med \\\\ när du skriver kommandon i chatten. För @{...}- eller %{...}-referenser redigerar du förmågan i journalen i stället, eftersom chatten ersätter dem innan CRL ser dem.',
    },
    buttons: {
      back: 'Tillbaka',
      change: 'Ändra',
      confirmDelete: 'Ja, ta bort',
      delete: 'Ta bort',
      edit: 'Redigera',
      help: 'Hjälp',
      inspect: 'Inspektera nästa meddelande',
      inspectOff: 'Sluta inspektera',
      new: 'Ny lyssnare',
      openJournal: 'Öppna i journalen',
      rebuildJournal: 'Bygg om handouts',
      rename: 'Byt namn',
      setCommands: 'Ange kommandon',
      settings: 'Inställningar',
      test: 'Testa',
      enable: 'Slå på',
      disable: 'Stäng av',
      menu: 'Lyssnare',
      turnOn: 'Lyssning på',
      turnOff: 'Lyssning av',
      hideReady: 'Dölj vid laddning',
      allowApi: 'Kontrollera API-kommandon',
      allowApiAll: 'Åtgärda alla lyssnare',
      confirmAllowApi: 'Ja, ändra dem',
    },
    prompts: {
      newName: 'Namn på den nya lyssnaren',
      name: 'Nytt namn',
      target: 'Lyssnarens namn',
      commands: 'Kommandon - skilj rader åt med två omvända snedstreck',
      templates:
        'Slagmallar åtskilda med mellanslag - none för ingen mall - tomt för alla - Inspektera visar vilken mall ett slag har',
      types: 'Meddelandetyper åtskilda med mellanslag - tomt för alla utom api',
      text: 'Text att leta efter - se Hjälp-handouten - tomt för all text',
      exclude: 'Text som stoppar lyssnaren - skilj bitarna åt med && - tomt för ingen',
      regex: 'Hur texten ska läsas',
      who: 'Talar- eller karaktärsnamn åtskilda med kommatecken - tomt för alla',
      players: 'Spelarnamn åtskilda med kommatecken - tomt för alla',
      fields: 'Mallfält som subcategory=Attack && title~sword - tomt för alla',
      results: 'Slagresultat',
      total: 'Slagsumma som 15 eller 19-20 - se Hjälp-handouten - tomt för alla',
      natural: 'Naturligt tärningsresultat som 20 eller 1-2 - tomt för alla',
      dice: 'Vilka tärningar kontrollerna tittar på',
      cooldown: 'Sekunder att vänta innan den kan utlösas igen - 0 för ingen väntan',
      speaker: 'Skicka kommandon som',
      buttons: 'Knappstil',
      hide: 'Dölj knappkommandon för spelare',
    },
    choices: {
      critOrFumble: 'Kritiskt eller fummel',
    },
    values: {
      on: 'På',
      off: 'Av',
      none: 'Ingen',
      any: 'Alla',
      allButApi: 'Alla (utom API-kommandon)',
      plain: 'Vanlig text',
      regex: 'Reguljärt uttryck',
      diceAuto: 'Auto (d20 om sådana slogs)',
      diceAny: 'Valfri tärning',
      seconds: '{seconds} s',
      speaker: {
        default: 'Standardinställning',
        crl: 'CRL',
        roller: 'Den som slog',
      },
      buttons: { roll20: 'Roll20 (rosa)', crl: 'CRL (mörk)' },
    },
    results: {
      crit: 'Kritiskt',
      fumble: 'Fummel',
      success: 'Lyckat',
      fail: 'Misslyckat',
    },
    fields: {
      enabled: 'På',
      templates: 'Slagmallar',
      types: 'Meddelandetyper',
      text: 'Text',
      exclude: 'Utesluten text',
      regex: 'Texten är',
      who: 'Talare / karaktärer',
      players: 'Spelare',
      fields: 'Mallfält',
      results: 'Slagresultat',
      total: 'Slagsumma',
      natural: 'Naturlig tärning',
      dice: 'Kontrollerade tärningar',
      cooldown: 'Väntetid',
      stop: 'Stoppa efter denna',
      speaker: 'Skicka som',
      buttons: 'Knappstil',
      hide: 'Dölj knappkommandon',
      commands: 'Kommandon',
    },
    settings: {
      enabled: {
        label: 'Lyssning',
        desc: 'Slår på eller av alla lyssnare på en gång.',
      },
      speaker: {
        label: 'Skicka kommandon som',
        desc: 'Vem lyssnarnas kommandon skickas som, om inte lyssnaren anger annat: CRL, eller karaktären (eller spelaren) vars meddelande utlöste den.',
      },
      buttonStyle: {
        label: 'Knappstil',
        desc: 'Hur [label](!command)-knappar i lyssnarnas kommandon ser ut, om inte lyssnaren anger annat: Roll20:s egen rosa eller CRL:s mörka stil.',
      },
      hideButtonCommands: {
        label: 'Dölj knappkommandon',
        desc: 'Håller kommandot bakom en knapp, och en eventuell skadesumma i det, dolt för spelarna. Viskningar till SL:en ändras inte.',
      },
      listenToMods: {
        label: 'Lyssna på andra mods',
        desc: 'Om chattmeddelanden från andra mods kan utlösa lyssnare. CRL reagerar aldrig på sina egna meddelanden.',
      },
      language: {
        label: 'Språk',
        desc: 'Språk för menyer, meddelanden och handouts.',
      },
      showReadyMessage: {
        label: 'Visa klar-meddelandet vid laddning',
        desc: 'Viskar ett litet kort med knapparna Meny, Hjälp och Inställningar till SL:en varje gång API-sandlådan startar.',
      },
    },
    inspect: {
      type: 'Typ',
      who: 'Talare',
      character: 'Karaktär',
      player: 'Spelare',
      template: 'Slagmall',
      keys: 'Meddelandeegenskaper',
      extras: 'Extra meddelandedata',
      fields: 'Mallfält',
      rolls: 'Slag',
      dice: 'tärningar',
      table: 'tabell',
      target: 'har ett mål för lyckat',
      notKept: 'behålls inte av formuläret, så kontrolleras inte',
      crit: 'kritiskt',
      fumble: 'fummel',
      text: 'Text (som lyssnarna läser den)',
      raw: 'Råinnehåll',
      listeners: 'Lyssnare',
      matched: 'skulle utlösa {result}',
      reasons: {
        disabled: 'avstängd',
        type: 'meddelandetypen matchar inte',
        template: 'slagmallen matchar inte',
        who: 'talare eller karaktär matchar inte',
        player: 'spelaren matchar inte',
        field: 'mallfält matchar inte',
        text: 'texten hittades inte',
        exclude: 'utesluten text hittades',
        roll: 'inget slag uppfyller slagvillkoren',
      },
    },
    messages: {
      upgraded:
        'Uppgraderad från version 1. {count} lyssnare konverterades och deras kommandon behölls.',
      restored: 'Återställde {count} lyssnare från lagringskaraktären.',
      adopted:
        'Hittade {count} förmåga(or) på lagringskaraktären utan lyssnarregler. De har lagts till avstängda; ställ in dem från menyn.',
      removed: 'Tog bort {count} lyssnare vars förmåga hade tagits bort.',
      listeningOff: 'Lyssningen är avstängd. Skriv !crl on för att slå på den.',
      readyHint: '{count} lyssnare. Skriv !crl för menyn eller !crl help för alla kommandon.',
      apiSkipped:
        'Lyssnaren "{name}" skulle matcha detta API-kommando, men den hoppar över API-kommandon. Lyssnare från version 1 kontrollerade dem; uppgraderingar före 2.2.0 tog bort det.',
      confirmAllowApi:
        '{count} lyssnare hoppar över API-kommandon: {names}. Ska alla kontrollera API-kommandon, som lyssnare i version 1 gjorde? Lyssnare som skapats i version 2 hoppar också över API-kommandon, så fortsätt bara om var och en av dem ska reagera på kommandon som !splay.',
      allowApiDone: '{count} lyssnare kontrollerar nu API-kommandon.',
      allowApiNone: 'Alla lyssnare kontrollerar redan API-kommandon.',
      loopStopped:
        'Lyssnaren "{name}" utlöstes för ofta på kort tid, troligen för att dess kommandon utlöser den igen, så den har stängts av.',
      noCommands: 'Lyssnaren "{name}" har inga kommandon att köra.',
      tested: 'Körde kommandona för "{name}" ({count} meddelande(n)).',
      confirmDelete: 'Ta bort lyssnaren "{name}" och dess kommandon? Detta kan inte ångras.',
      deleted: 'Tog bort lyssnaren "{name}".',
      inspectOn: 'Nästa chattmeddelande inspekteras och resultatet viskas till dig.',
      inspectOff: 'Inspektören har stängts av.',
      journalRebuilt: 'Byggde om handouterna "{help}" och "{deck}".',
    },
    errors: {
      gmOnly: 'Endast en SL kan använda kommandona i Customizable Roll Listener.',
      unexpected: 'Något gick fel: {message}',
      unknownCommand: 'Okänt kommando "{command}".',
      badOption: 'Okänt alternativ --{option}.',
      notFound: 'Det finns ingen lyssnare som heter "{name}".',
      nameRequired: 'Ange ett lyssnarnamn.',
      nameInvalid: 'Namnet "{name}" kan inte användas.',
      nameTaken: 'Det finns redan en lyssnare som heter "{name}".',
      badOnOff: 'Värdet "{value}" är inte giltigt för --{option}.',
      badType: 'Okänd(a) meddelandetyp(er): {value}.',
      badRegex: 'Det reguljära uttrycket "{term}" är inte giltigt: {error}',
      tooManyTerms: 'En lyssnare kan leta efter högst {max} textbitar.',
      badField: 'Mallfältsvillkoret "{term}" kan inte läsas.',
      tooManyFields: 'En lyssnare kan kontrollera högst {max} mallfält.',
      badResult: 'Okänt/okända slagresultat: {value}.',
      badComparison: 'Värdet "{value}" är inte giltigt för --{option}.',
      badDice: 'Värdet "{value}" är inte giltigt för --dice.',
      badCooldown: 'Värdet "{value}" är inte giltigt för --cooldown.',
      badSpeaker: 'Värdet "{value}" är inte giltigt för --speaker.',
      badButtons: 'Värdet "{value}" är inte giltigt för --buttons.',
      badHide: 'Värdet "{value}" är inte giltigt för --hide.',
      buttonGone: 'Den här knappen är för gammal för att användas.',
      noStore: 'Lagringskaraktären kunde inte skapas.',
      badSetting: 'Okänd inställning "{key}".',
      badSettingValue: 'Värdet "{value}" är inte giltigt för {key}.',
    },
    hints: {
      gmOnly: 'Be din SL att ställa in lyssnare åt dig.',
      unknownCommand: 'Skriv !crl help för att se alla kommandon.',
      badOption:
        'Alternativen är --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name och --commands.',
      notFound: 'Skriv !crl för att se listan över lyssnare.',
      nameInvalid:
        'Använd högst {max} tecken, utan dessa: | { } [ ] \\ @ % # ? ~ eller "--", och börja inte med "-".',
      badOnOff: 'Använd on eller off.',
      badField:
        'Använd ett fältnamn, sedan = (är), != (är inte), ~ (innehåller) eller !~ (innehåller inte), sedan värdet, till exempel subcategory=Attack. Inspektera visar fälten i ett slag.',
      badType: 'Meddelandetyperna är: {types}.',
      badResult: 'Använd crit, fumble, success eller fail.',
      badComparison:
        'Använd ett tal, en jämförelse som >=15 eller <3, eller ett intervall som 19-20.',
      badDice: 'Använd auto, any eller en tärningsstorlek som 20 eller d20.',
      badCooldown: 'Använd ett heltal sekunder från 0 till 3600.',
      badSpeaker: 'Använd default, crl eller roller.',
      badButtons: 'Använd default, roll20 eller crl.',
      badHide: 'Använd default, on eller off.',
      buttonGone: 'CRL sparar de senaste {count} dolda knapparna. Slå igen för att få en ny.',
      badSetting: 'Inställningarna är: {keys}.',
      noStore: 'Kontrollera API-konsolen efter fel och starta sedan om sandlådan.',
    },
    help: {
      menu: 'Visa listan över lyssnare.',
      new: 'Skapa en lyssnare. Alternativ kan anges direkt.',
      show: 'Visa en lyssnare och dess inställningar, med knappar för att ändra dem.',
      edit: 'Ändra en lyssnare. Lämna ett filter tomt (eller använd -) för att rensa det.',
      commands: 'Ersätt en lyssnares kommandon. Allt efter --commands används, så lägg det sist.',
      enable: 'Slå på eller av en lyssnare.',
      move: 'Flytta en lyssnare tidigare eller senare i den ordning lyssnarna kontrolleras.',
      test: 'Kör en lyssnares kommandon nu, som om en naturlig 20 hade slagits.',
      delete: 'Ta bort en lyssnare och dess kommandon (frågar först).',
      allowApi:
        'Låter varje lyssnare som hoppar över API-kommandon kontrollera dem, som lyssnare i version 1 (frågar först).',
      inspect: 'Viska en genomgång av nästa chattmeddelande och vilka lyssnare det skulle utlösa.',
      inspectOff: 'Sluta vänta på ett meddelande att inspektera.',
      onOff: 'Slå på eller av all lyssning.',
      config: 'Visa eller ändra de globala inställningarna.',
      journal: 'Bygg om handouterna Hjälp och Kommandopanel.',
      help: 'Visa den här listan.',
      optionsTitle: 'Alternativ',
      options:
        'Alternativ: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name och --commands. Namn kan användas i stället för ID.',
      placeholders:
        'Kommandon kan använda ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} och ${field:name}.',
      handouts: 'Handouten "{help}" förklarar allt; handouten "{deck}" har knappar.',
    },
    store: {
      bio: 'Den här karaktären tillhör modden Customizable Roll Listener. Varje förmåga är en lyssnare: förmågan innehåller kommandona som ska köras och dess beskrivning innehåller lyssnarens regler.',
      bioHelp:
        'Du kan redigera kommandona här. Ändra reglerna med !crl eller från handouten Kommandopanel. Tar du bort en förmåga tas dess lyssnare bort.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      listeners: 'Lyssnare',
      listenersDesc: 'Visa, skapa, ändra och testa lyssnare.',
      listening: 'Lyssning',
      listeningDesc: 'Slå på eller av alla lyssnare på en gång.',
      tools: 'Verktyg',
      toolsDesc:
        'Inspektera ett chattmeddelande, ändra inställningar, bygg om handouterna eller läs hjälpen.',
      footer: 'Alla kommandon är endast för SL:en. Se handouten "{help}" för detaljer.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hör tärningarna, hör äventyret',
      footer: 'Knappar för alla kommandon finns i handouten "{deck}".',
      overview: {
        heading: 'Översikt',
        body: 'Customizable Roll Listener (CRL) bevakar chatten och kör kommandon du väljer när ett meddelande matchar en lyssnare. En lyssnare kan titta på slagmallen, texten, vem som skickade meddelandet och slagen i det: kritiska träffar, fummel, lyckade och misslyckade slag, summor och naturliga tärningsresultat. Kommandon kan vara allt du kan skriva i chatten, även andra mods kommandon, så CRL kan spela ljud, slå på slumptabeller, skicka emotes, sätta statusmarkörer med mera.',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Skriv !crl i chatten (eller klicka på Lyssnare i handouten Kommandopanel).',
          'Klicka på Ny lyssnare och ge den ett namn, till exempel Kritljud.',
          'Klicka på Ändra bredvid Slagresultat och välj Kritiskt.',
          'Klicka på Ange kommandon och skriv vad som ska köras, till exempel !roll20AM --audio,play|Crit.',
          'Klicka på Testa för att prova kommandona och slå sedan en attack. Använd Inspektera nästa meddelande om den inte utlöses.',
        ],
      },
      examples: {
        heading: 'Exempel',
        points: [
          'Ljud vid varje kritisk träff, från vilket formulär som helst: --results crit',
          'Fummeltabell vid en naturlig 1:a i attackmallen för D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Reagera på ett resultat från en slumptabell: --text Strid',
          'Bara för en karaktär: --who Alice',
          'En summa på 20 eller mer på det första inline-slaget i ett "Styrka"-slag: --text Styrka && ## --total >=20',
        ],
        code: [
          '!crl new Kritljud --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Fummel --natural 1 --dice 20 --commands /em fumlar! \\\\ /roll 1t[Fumbles]',
          '!crl new Berättare --results crit fumble --speaker crl --commands /desc ${who} slog ${result}!',
        ],
      },
      matching: {
        heading: 'Vad en lyssnare kontrollerar',
        points: [
          'En lyssnare utlöses när alla dess filter matchar. Tomma filter matchar allt.',
          'Slagmallar: mallens namn, till exempel atkdmg eller simple. "none" matchar meddelanden utan mall. Flera namn betyder vilket som helst av dem.',
          'Meddelandetyper: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon-formulär) och api. Om fältet är tomt kontrolleras alla typer utom api-kommandon.',
          'Text: en eller flera textbitar, åtskilda med &&, som alla måste förekomma. Matchningen skiljer inte på stora och små bokstäver. Text hittas även i slagsummor och resultat från slumptabeller, och i meddelandets råinnehåll, som Inspektera visar under Råinnehåll: för ett Beacon-kort är det kortets HTML.',
          '## i texten står för ett inline-slag; slagkontrollerna tittar då bara på slagen som finns där. Utan ## kontrolleras alla slag i meddelandet.',
          'Texten kan vara ett reguljärt uttryck i stället för vanlig text (--regex on).',
          'Utesluten text: textbitar, åtskilda med &&, som stoppar lyssnaren när någon av dem förekommer, till exempel --text sword --exclude dagger. De söks som texten och läses som reguljära uttryck med --regex on.',
          'Talare / karaktärer: namnet som visas i chatten, eller karaktärsnamnet i slagmallen. Spelare: spelarens visningsnamn.',
          'Mallfält: villkor på fälten som Inspektera listar, till exempel subcategory=Attack eller title~sword, åtskilda med &&. = och != jämför hela värdet, ~ och !~ letar efter text i det, och matchningen skiljer inte på stora och små bokstäver. Ett fält som saknas räknas som tomt. Använd det i stället för --text när du menar ett enda fält, eftersom --text även söker i ett Beacon-korts dolda HTML.',
        ],
      },
      templates: {
        heading: 'Namn på slagmallar',
        points: [
          'En slagmall är den layout ett formulär använder för sina slagkort. Namnet är delen efter template: i ett makro, så &{template:atkdmg} är mallen atkdmg. Varje formulär har sina egna namn.',
          'Snabbaste sättet att hitta ett namn: klicka på Inspektera nästa meddelande, slå slaget från formuläret och läs raden Slagmall som CRL viskar tillbaka.',
          'Du kan också läsa namnet i makrot för en knapp i formuläret, eller i formulärets källkod på GitHub, där varje mall är en <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Mallar för vanliga formulär:',
        ],
        colSheet: 'Formulär',
        colNames: 'Mallnamn',
        anyGame: 'Alla spel (inbyggda)',
        links: 'Mer om slagmallar:',
        builtIn: 'Roll20: inbyggda slagmallar',
        dnd5e2014: 'Roll20: slagmallar för D&D 5e (2014)',
        sheets: 'Källkod för Roll20:s formulär',
      },
      rolls: {
        heading: 'Slagkontroller',
        points: [
          'Slagresultat: kritiskt (tärningens högsta sida, eller cs-intervallet), fummel (en 1:a, eller cf-intervallet), lyckat (minst en tärning når målet som står i slaget, som 1d20>15 eller tärningspölen 5d6>4), misslyckat (ett slag med mål och inga lyckade). Flera resultat betyder vilket som helst av dem.',
          'Lyckat och misslyckat fungerar bara med slag som har ett eget mål. Attacker, räddningsslag och färdighetsslag från D&D-rollformulär är vanliga slag som 1d20+5, eftersom formuläret inte känner till AC eller DC, så de blir aldrig lyckade eller misslyckade. För att reagera när en AC eller DC nås, använd Slagsumma, som >=15.',
          'Slagsumma: ett tal, en jämförelse som >=15, eller ett intervall som 19-20.',
          'Naturlig tärning: sidan en tärning landade på, till exempel 20, eller <=2.',
          'Kontrollerade tärningar: auto tittar bara på d20 när en sådan slogs, så skadetärningar som visar sin högsta sida räknas inte som kritiska. Välj Valfri tärning, eller en storlek som d100, för att ändra det.',
          'Bortvalda tärningar (fördel och nackdel) och omslagna tärningar ignoreras.',
          'Formuläret D&D 5E by Roll20 (2014) slår alltid två d20 (r1 och r2). CRL kontrollerar den som formuläret behåller: r1 vid ett vanligt slag, den högre med fördel och den lägre med nackdel. När formuläret är inställt på att alltid slå med fördel visar det båda och spelaren väljer, så CRL kontrollerar båda. En lyssnare med r2=## i sin text kontrollerar fortfarande r2.',
          'En lyssnare utlöses när minst ett slag uppfyller alla slagkontroller.',
        ],
      },
      commands: {
        heading: 'Chattkommandon',
        intro:
          'Alla kommandon är endast för SL:en. En lyssnare kan anges med sitt namn eller sitt ID.',
        mods: 'Andra mods, som ScriptCards, kan också skicka dessa kommandon. Deras svar viskas till SL:en.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      options: {
        heading: 'Lyssnaralternativ',
        intro:
          'Lägg till dessa i !crl new eller !crl edit. Lämna ett filter tomt, eller använd -, för att rensa det. --commands måste komma sist.',
        colOption: 'Alternativ',
        colDesc: 'Betydelse',
        templates:
          'Namn på slagmallar, åtskilda med mellanslag. none = ingen mall. Se Namn på slagmallar ovan.',
        types: 'Meddelandetyper, åtskilda med mellanslag: {types}.',
        text: 'Text att hitta. Skilj bitarna åt med &&. ## markerar ett inline-slag.',
        exclude:
          'Text som stoppar lyssnaren: om någon av bitarna förekommer utlöses den inte. Skilj bitarna åt med &&. Söks som --text.',
        regex: 'on för att läsa texten som reguljära uttryck, off för vanlig text.',
        who: 'Talar- eller karaktärsnamn, åtskilda med kommatecken.',
        players: 'Spelarnas visningsnamn, åtskilda med kommatecken.',
        fields:
          'Villkor för mallfält, åtskilda med &&: name=value (är), name!=value (är inte), name~text (innehåller), name!~text (innehåller inte). Med --regex on läser ~ ett reguljärt uttryck.',
        results:
          'crit, fumble, success och/eller fail. success och fail kräver ett mål i slaget, som 1d20>15.',
        total: 'Slagsumma: 15, >=15, <5 eller 19-20.',
        natural: 'Naturlig tärningssida: 20, <=2 eller 19-20.',
        dice: 'auto, any eller en tärningsstorlek som 20.',
        cooldown: 'Sekunder innan lyssnaren kan utlösas igen.',
        stop: 'on för att sluta kontrollera senare lyssnare när denna utlöses.',
        speaker: 'default, crl eller roller.',
        buttons: 'Hur [label](!command)-knappar ser ut: default, roll20 (rosa) eller crl (mörk).',
        hide: 'on för att dölja kommandona bakom knappar för spelarna, off för att låta dem vara, eller default.',
        enabled: 'on eller off.',
        name: 'Byter namn på lyssnaren.',
        commands: 'Kommandona som ska köras. Skilj rader åt med \\\\.',
      },
      placeholders: {
        heading: 'Platshållare',
        intro: 'Dessa ersätts i en lyssnares kommandon när den utlöses.',
        colName: 'Platshållare',
        colDesc: 'Ersätts med',
        who: 'Namnet som visas i chatten.',
        character: 'Karaktärsnamnet från slagmallen, eller namnet som visas i chatten.',
        characterid:
          'ID:t för karaktären som slog, för när flera karaktärer har samma namn. Tomt när formuläret bara anger ett namn och det kan gälla mer än en karaktär.',
        player: 'Spelarens visningsnamn.',
        playerid: 'ID:t för spelaren som slog. Tomt när en annan Mod gjorde slaget.',
        rollid:
          'En kod som är ny varje gång lyssnaren utlöses och densamma i alla dess kommandon. SmartAoE använder den för att bara godta det första klicket.',
        template: 'Slagmallens namn.',
        total: 'Summan av slaget som matchade (eller det första slaget).',
        natural: 'Den naturliga d20:n (eller första tärningen) i det slaget.',
        result: 'crit, fumble, success eller fail, när ett sådant efterfrågades.',
        expression: 'Slaguttrycket, till exempel 1d20+5.',
        table: 'Resultat från slumptabeller i det slaget.',
        listener: 'Lyssnarens namn.',
        field:
          'Ett slagmallsfält, till exempel ${field:rname} (inline-slag visas som sina summor).',
      },
      running: {
        heading: 'Hur kommandon körs',
        points: [
          'Varje rad skickas som ett eget chattmeddelande, förutom att ett {{ … }}-block över flera rader (en slagmall eller ett ScriptCards-skript) hålls ihop.',
          'Kommandon skickas som CRL, eller som karaktären som slog, enligt lyssnarens inställning eller inställningarna. Andra mods ser kommandon som CRL skickar som om de kom från API:t.',
          'Kommandon kan använda inline-slag, slagmallar, @{Character|attribute} och %{Character|ability}. Referenser till markerad token (@{selected|…}) och frågor (?{…}) fungerar inte, eftersom det inte finns någon att fråga.',
          'Knappar skrivs som [label](!command). Knappstil ritar dem i Roll20:s rosa eller i CRL:s mörka stil.',
          'Dölj knappkommandon hindrar spelarna från att läsa vad en knapp gör: knappen innehåller bara en kod och CRL behåller kommandot. Knappens text syns fortfarande, så utelämna ${total} ur den för att hålla summan hemlig. Formulärets eget slag ändras inte. Frågor, @{selected|…} och @{target|…} i kommandot fungerar fortfarande när de skrivs med &#64; i stället för @ och &#63; i stället för ?.',
          'CRL skickar själv ett dolt kommando, så andra Mods ser det som om det kom från API:t och inte från spelaren. För SmartAoE lägger du till --selectedID|${characterid} --playerID|${playerid}.',
          'När spelaren och SL får varsin knapp fungerar båda. För SmartAoE 1.5.0 eller senare lägger du till --once|${rollid} i båda: det första klicket placerar effekten, och den som klickar senare får veta att knappen inte längre är tillgänglig.',
          'När spelaren som slog är SL utelämnas en viskning till den spelaren om en viskning till gm säger samma sak eller har samma knappar.',
          'Lyssnarna kontrolleras i ordning. En lyssnare med Stoppa efter denna hindrar senare lyssnare från att utlösas av samma meddelande.',
          'En väntetid hindrar en lyssnare från att utlösas igen under så många sekunder.',
          'CRL ignorerar sina egna meddelanden. Om en lyssnare ändå utlöses mer än 20 gånger på 10 sekunder stängs den av och SL:en meddelas.',
        ],
      },
      inspector: {
        heading: 'Inspektören',
        points: [
          'Klicka på Inspektera nästa meddelande och slå sedan slaget. CRL viskar vad den såg: meddelandetyp, talare, karaktär, mall och dess fält, varje slag med sina tärningar, texten som lyssnarna söker i, råinnehållet (meddelandet som Roll20 skickade det, med inbäddade bilder förkortade, som --text också söker i) och varför varje lyssnare utlöstes eller inte.',
          'Använd den för att hitta ett formulärs mallnamn, eller för att se vad ett Beacon-formulär (som D&D 2024) skickar.',
          'Beacon-formulär skickar slagkort i stället för slagmallar. CRL läser dem: mallen är kortets första klass (dnd-2024 för D&D 2024), karaktären, titeln (som Dexterity Check) och subcategory blir fält, och varje slag i uppdelningen är ett slag, så kontroller av kritiskt, fummel, summa och naturlig tärning fungerar.',
        ],
      },
      settings: {
        heading: 'Inställningar',
        intro:
          'Ändra dessa med !crl config eller knappen Inställningar. Vissa kan också ställas in i moddens One-Click-alternativ.',
        colKey: 'Inställning',
        colName: 'Namn',
        colDesc: 'Beskrivning',
      },
      storage: {
        heading: 'Var lyssnarna sparas',
        body: 'Varje lyssnare är en förmåga på den arkiverade karaktären "{character}". Förmågan innehåller kommandona, så du kan redigera dem i journalen med den fullständiga makroredigeraren. Dess beskrivning innehåller lyssnarens regler, vilket också gör att lyssnarna följer med när spelet kopieras. Tar du bort en förmåga tas dess lyssnare bort; en förmåga som läggs till för hand visas avstängd i menyn.',
      },
      upgrading: {
        heading: 'Uppgradera från version 1',
        points: [
          'Lyssnare från version 1 konverteras vid första starten och behåller sina kommandon.',
          'Text som bara innehåller vanliga tecken blir vanlig text och skiljer nu inte på stora och små bokstäver. Text med tecken för reguljära uttryck förblir ett reguljärt uttryck.',
          'Lyssnare med ett slagresultat men utan ## misslyckades förut med "not parseable"; nu kontrollerar de alla slag i meddelandet.',
          'Misslyckat betyder nu ett slag mot mål utan lyckade; ett slag exakt på målet är lyckat.',
          'Version 1 kontrollerade varje meddelande, även API-kommandon som !splay fireballsound, så konverterade lyssnare kontrollerar alla meddelandetyper. Lyssnare som uppgraderats av version 2.0.0 till 2.1.0 hoppar över API-kommandon; första gången en sådan skulle ha matchat ett API-kommando viskar CRL en knapp till SL:en som rättar det.',
          'Skriv !crl allowapi för att åtgärda alla uppgraderade lyssnare på en gång. Det visar lyssnarna som hoppar över API-kommandon och frågar innan de ändras.',
          'Kommandona från version 1 fungerar fortfarande:',
        ],
        colV1: 'Version 1',
        colV2: 'Version 2',
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Ingenting händer: kontrollera att Lyssning är på och att lyssnaren är på, och använd sedan inspektören för att se vilket filter som inte matchar.',
          'Ett formulärs slag känns inte igen: inspektera ett; mallnamnet och fälten som visas är det du ska filtrera på.',
          'Beacon-formulär (som D&D 2024) kräver sandlådan Experimental för att mods ska se deras slag.',
          'Kommandon som använder @{…} eller %{…} förlorar dem när de skrivs in i !crl; redigera förmågan i journalen i stället.',
          'Skadetärningar räknas som kritiska: ställ in Kontrollerade tärningar på d20.',
          'Fel skrivs till API-konsolen med prefixet "Customizable Roll Listener".',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Välj språk med !crl config language eller One-Click-alternativet Language. Språk som stöds:',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
        switch: 'Klicka på en kod för att byta till det språket.',
      },
      credits: {
        heading: 'Tack till',
        original: 'Ursprunglig mod av',
        maintainer: 'Version 2 av',
        support: 'Rapportera problem på Roll20-forumen eller i GitHub-repot.',
        wiki: 'Wikisida för version 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** är installerat. Det kör chattkommandon när ett matchande slag eller meddelande dyker upp i chatten. Skapa din första lyssnare med {button}, eller öppna Hjälp-handouten.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett litet klar-kort varje gång API-sandlådan startar.',
    },
  };

  const TRANSLATION$1 = {
    titles: {
      settings: 'CRL Ayarları',
      languages: 'Dil Seçin',
      help: 'CRL Komutları',
      confirm: 'Lütfen Onaylayın',
      inspect: 'CRL İnceleyicisi',
      listener: 'Dinleyici: {name}',
      listenerCommands: 'Komutlar: {name}',
    },
    menu: {
      listening: 'Dinleme',
      listeners: 'Dinleyiciler (bu sırayla kontrol edilir)',
      noListeners: "Henüz dinleyici yok. Oluşturmak için Yeni Dinleyici'ye tıklayın.",
      noCommands: 'Henüz komut yok.',
      commandsHint:
        "Sohbette komut yazarken satırları \\\\ ile ayırın. @{...} veya %{...} başvuruları için yeteneği Günlük'te düzenleyin; sohbet bunları CRL görmeden önce değiştirir.",
    },
    buttons: {
      back: 'Geri',
      change: 'Değiştir',
      confirmDelete: 'Evet, Sil',
      delete: 'Sil',
      edit: 'Düzenle',
      help: 'Yardım',
      inspect: 'Sonraki Mesajı İncele',
      inspectOff: 'İncelemeyi Durdur',
      new: 'Yeni Dinleyici',
      openJournal: "Günlük'te Aç",
      rebuildJournal: 'Belgeleri Yeniden Oluştur',
      rename: 'Yeniden Adlandır',
      setCommands: 'Komutları Ayarla',
      settings: 'Ayarlar',
      test: 'Test Et',
      enable: 'Aç',
      disable: 'Kapat',
      menu: 'Dinleyiciler',
      turnOn: 'Dinlemeyi Aç',
      turnOff: 'Dinlemeyi Kapat',
      hideReady: 'Yüklemede gizle',
      allowApi: 'API Komutlarını Denetle',
      allowApiAll: 'Tüm Dinleyicileri Düzelt',
      confirmAllowApi: 'Evet, Değiştir',
    },
    prompts: {
      newName: 'Yeni dinleyicinin adı',
      name: 'Yeni ad',
      target: 'Dinleyici adı',
      commands: 'Komutlar - satırları iki ters eğik çizgiyle ayırın',
      templates:
        'Boşlukla ayrılmış atış şablonları - şablonsuz için none - hepsi için boş - İnceleyici atışın şablonunu gösterir',
      types: 'Boşlukla ayrılmış mesaj türleri - api dışındaki hepsi için boş',
      text: 'Aranacak metin - Yardım belgesine bakın - hepsi için boş',
      exclude: 'Dinleyiciyi durduran metin - parçaları && ile ayırın - hiçbiri için boş',
      regex: 'Metin nasıl okunsun',
      who: 'Virgülle ayrılmış gönderen veya karakter adları - herkes için boş',
      players: 'Virgülle ayrılmış oyuncu adları - herkes için boş',
      fields: 'subcategory=Attack && title~sword gibi şablon alanları - hepsi için boş',
      results: 'Atış sonucu',
      total: '15 veya 19-20 gibi atış toplamı - Yardım belgesine bakın - hepsi için boş',
      natural: '20 veya 1-2 gibi doğal zar sonucu - hepsi için boş',
      dice: 'Kontrollerin baktığı zarlar',
      cooldown: 'Yeniden tetiklenmeden önce beklenecek saniye - beklemesiz için 0',
      speaker: 'Komutlar kimin adına gönderilsin',
      buttons: 'Düğme stili',
      hide: 'Düğme komutlarını oyunculardan gizle',
    },
    choices: {
      critOrFumble: 'Kritik başarı veya kritik başarısızlık',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
      none: 'Yok',
      any: 'Hepsi',
      allButApi: 'Hepsi (API komutları hariç)',
      plain: 'Düz metin',
      regex: 'Düzenli ifade',
      diceAuto: "Otomatik (atıldıysa d20'ler)",
      diceAny: 'Herhangi bir zar',
      seconds: '{seconds} sn',
      speaker: {
        default: 'Varsayılan ayar',
        crl: 'CRL',
        roller: 'Atışı yapan',
      },
      buttons: {
        roll20: 'Roll20 (pembe)',
        crl: 'CRL (koyu)',
      },
    },
    results: {
      crit: 'Kritik başarı',
      fumble: 'Kritik başarısızlık',
      success: 'Başarı',
      fail: 'Başarısızlık',
    },
    fields: {
      enabled: 'Açık',
      templates: 'Atış şablonları',
      types: 'Mesaj türleri',
      text: 'Metin',
      exclude: 'Hariç tutulan metin',
      regex: 'Metin türü',
      who: 'Gönderenler / karakterler',
      players: 'Oyuncular',
      fields: 'Şablon alanları',
      results: 'Atış sonucu',
      total: 'Atış toplamı',
      natural: 'Doğal zar',
      dice: 'Kontrol edilen zarlar',
      cooldown: 'Bekleme süresi',
      stop: 'Bundan sonra dur',
      speaker: 'Kimin adına',
      buttons: 'Düğme stili',
      hide: 'Düğme komutlarını gizle',
      commands: 'Komutlar',
    },
    settings: {
      enabled: {
        label: 'Dinleme',
        desc: 'Tüm dinleyicileri tek seferde açar veya kapatır.',
      },
      speaker: {
        label: 'Komutlar kimin adına gönderilir',
        desc: 'Dinleyici aksini belirtmedikçe dinleyici komutlarının kimin adına gönderileceği: CRL ya da mesajı dinleyiciyi tetikleyen karakter (veya oyuncu).',
      },
      buttonStyle: {
        label: 'Düğme stili',
        desc: "Dinleyici aksini belirtmedikçe dinleyici komutlarındaki [label](!command) düğmelerinin nasıl görüneceği: Roll20'nin kendi pembesi ya da CRL'nin koyu stili.",
      },
      hideButtonCommands: {
        label: 'Düğme komutlarını gizle',
        desc: "Düğmenin arkasındaki komutu ve içindeki hasar toplamını oyunculardan gizler. GM'ye giden fısıltılar değişmez.",
      },
      listenToMods: {
        label: 'Diğer modları dinle',
        desc: 'Diğer modların gönderdiği sohbet mesajlarının dinleyicileri tetikleyip tetikleyemeyeceği. CRL kendi mesajlarına asla tepki vermez.',
      },
      language: {
        label: 'Dil',
        desc: 'Menüler, mesajlar ve belgeler için dil.',
      },
      showReadyMessage: {
        label: 'Yüklemede hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmelerini içeren kısa bir kart fısıldanır.",
      },
    },
    inspect: {
      type: 'Tür',
      who: 'Gönderen',
      character: 'Karakter',
      player: 'Oyuncu',
      template: 'Atış şablonu',
      keys: 'Mesaj özellikleri',
      extras: 'Ek mesaj verileri',
      fields: 'Şablon alanları',
      rolls: 'Atışlar',
      dice: 'zarlar',
      table: 'tablo',
      target: 'başarı hedefi var',
      notKept: 'sayfa bu atışı tutmadı, bu yüzden kontrol edilmez',
      crit: 'kritik başarı',
      fumble: 'kritik başarısızlık',
      text: 'Metin (dinleyicilerin okuduğu hâliyle)',
      raw: 'Ham içerik',
      listeners: 'Dinleyiciler',
      matched: 'tetiklenir: {result}',
      reasons: {
        disabled: 'kapalı',
        type: 'mesaj türü eşleşmiyor',
        template: 'atış şablonu eşleşmiyor',
        who: 'gönderen veya karakter eşleşmiyor',
        player: 'oyuncu eşleşmiyor',
        field: 'şablon alanı eşleşmiyor',
        text: 'metin bulunamadı',
        exclude: 'hariç tutulan metin bulundu',
        roll: 'hiçbir atış atış koşullarını karşılamıyor',
      },
    },
    messages: {
      upgraded: "Sürüm 1'den yükseltildi. {count} dinleyici dönüştürüldü ve komutları korundu.",
      restored: 'Depo karakterinden {count} dinleyici geri yüklendi.',
      adopted:
        'Depo karakterinde dinleyici kuralı olmayan {count} yetenek bulundu. Kapalı olarak eklendiler; menüden ayarlayın.',
      removed: 'Yeteneği silinen {count} dinleyici kaldırıldı.',
      listeningOff: 'Dinleme kapalı. Açmak için !crl on yazın.',
      readyHint: '{count} dinleyici. Menü için !crl, tüm komutlar için !crl help yazın.',
      apiSkipped:
        '"{name}" dinleyicisi bu API komutuyla eşleşirdi, ancak API komutlarını atlıyor. Sürüm 1 dinleyicileri bunları denetliyordu; 2.2.0 öncesi yükseltmeler bunu kaldırdı.',
      confirmAllowApi:
        "API komutlarını atlayan dinleyiciler ({count}): {names}. Hepsi, sürüm 1 dinleyicilerinin yaptığı gibi API komutlarını denetlesin mi? Sürüm 2'de oluşturulan dinleyiciler de API komutlarını atlar; bu yüzden yalnızca her biri !splay gibi komutlara tepki vermeliyse devam edin.",
      allowApiDone: 'Artık API komutlarını denetleyen dinleyiciler: {count}.',
      allowApiNone: 'Tüm dinleyiciler zaten API komutlarını denetliyor.',
      loopStopped:
        '"{name}" dinleyicisi kısa sürede çok sık tetiklendiği için kapatıldı; büyük olasılıkla komutları onu yeniden tetikliyor.',
      noCommands: '"{name}" dinleyicisinin çalıştıracak komutu yok.',
      tested: '"{name}" dinleyicisinin komutları çalıştırıldı ({count} mesaj).',
      confirmDelete: '"{name}" dinleyicisi ve komutları silinsin mi? Bu işlem geri alınamaz.',
      deleted: '"{name}" dinleyicisi silindi.',
      inspectOn: 'Bir sonraki sohbet mesajı incelenecek ve sonuç size fısıltıyla gönderilecek.',
      inspectOff: 'İnceleyici kapatıldı.',
      journalRebuilt: '"{help}" ve "{deck}" belgeleri yeniden oluşturuldu.',
    },
    errors: {
      gmOnly: 'Customizable Roll Listener komutlarını yalnızca GM kullanabilir.',
      unexpected: 'Bir şeyler ters gitti: {message}',
      unknownCommand: 'Bilinmeyen komut "{command}".',
      badOption: 'Bilinmeyen seçenek --{option}.',
      notFound: '"{name}" adında bir dinleyici yok.',
      nameRequired: 'Lütfen bir dinleyici adı verin.',
      nameInvalid: '"{name}" adı kullanılamaz.',
      nameTaken: '"{name}" adında bir dinleyici zaten var.',
      badOnOff: '"{value}" değeri --{option} için geçerli değil.',
      badType: 'Bilinmeyen mesaj türleri: {value}.',
      badRegex: '"{term}" düzenli ifadesi geçerli değil: {error}',
      tooManyTerms: 'Bir dinleyici en fazla {max} metin parçası arayabilir.',
      badField: '"{term}" şablon alanı koşulu okunamıyor.',
      tooManyFields: 'Bir dinleyici en fazla {max} şablon alanını denetleyebilir.',
      badResult: 'Bilinmeyen atış sonuçları: {value}.',
      badComparison: '"{value}" değeri --{option} için geçerli değil.',
      badDice: '"{value}" değeri --dice için geçerli değil.',
      badCooldown: '"{value}" değeri --cooldown için geçerli değil.',
      badSpeaker: '"{value}" değeri --speaker için geçerli değil.',
      badButtons: '"{value}" değeri --buttons için geçerli değil.',
      badHide: '"{value}" değeri --hide için geçerli değil.',
      buttonGone: 'Bu düğme artık kullanılamayacak kadar eski.',
      noStore: 'Depo karakteri oluşturulamadı.',
      badSetting: 'Bilinmeyen ayar "{key}".',
      badSettingValue: '"{value}" değeri {key} için geçerli değil.',
    },
    hints: {
      gmOnly: "GM'inizden sizin için dinleyici ayarlamasını isteyin.",
      unknownCommand: 'Tüm komutları görmek için !crl help yazın.',
      badOption:
        'Seçenekler: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ve --commands.',
      notFound: 'Dinleyici listesini görmek için !crl yazın.',
      nameInvalid:
        'En fazla {max} karakter kullanın; şunları kullanmayın: | { } [ ] \\ @ % # ? ~ veya "--". Ad "-" ile başlamamalı.',
      badOnOff: 'on veya off kullanın.',
      badField:
        'Bir alan adı, ardından = (eşittir), != (eşit değildir), ~ (içerir) veya !~ (içermez), ardından değeri yazın; örneğin subcategory=Attack. İnceleyici atışın alanlarını gösterir.',
      badType: 'Mesaj türleri: {types}.',
      badResult: 'crit, fumble, success veya fail kullanın.',
      badComparison:
        'Bir sayı, >=15 veya <3 gibi bir karşılaştırma ya da 19-20 gibi bir aralık kullanın.',
      badDice: 'auto, any veya 20 ya da d20 gibi bir zar boyutu kullanın.',
      badCooldown: '0 ile 3600 arasında tam sayı olarak saniye kullanın.',
      badSpeaker: 'default, crl veya roller kullanın.',
      badButtons: 'default, roll20 veya crl kullanın.',
      badHide: 'default, on veya off kullanın.',
      buttonGone:
        'CRL yalnızca son {count} gizli düğmeyi saklar. Yeni bir düğme için atışı tekrar yapın.',
      badSetting: 'Ayarlar: {keys}.',
      noStore:
        'API konsolunda hata olup olmadığını kontrol edin, ardından korumalı alanı yeniden başlatın.',
    },
    help: {
      menu: 'Dinleyici listesini gösterir.',
      new: 'Dinleyici oluşturur. Seçenekler hemen eklenebilir.',
      show: 'Bir dinleyiciyi ve ayarlarını, değiştirme düğmeleriyle birlikte gösterir.',
      edit: 'Bir dinleyiciyi değiştirir. Bir filtreyi temizlemek için boş bırakın (veya - kullanın).',
      commands:
        'Dinleyicinin komutlarını değiştirir. --commands sonrasındaki her şey kullanılır, bu yüzden en sona koyun.',
      enable: 'Bir dinleyiciyi açar veya kapatır.',
      move: 'Bir dinleyiciyi kontrol sırasında öne veya arkaya taşır.',
      test: 'Dinleyicinin komutlarını, doğal 20 atılmış gibi hemen çalıştırır.',
      delete: 'Bir dinleyiciyi ve komutlarını siler (önce sorar).',
      allowApi:
        'API komutlarını atlayan her dinleyicinin, sürüm 1 dinleyicileri gibi onları denetlemesini sağlar (önce sorar).',
      inspect:
        'Bir sonraki sohbet mesajının dökümünü ve hangi dinleyicileri tetikleyeceğini fısıltıyla gönderir.',
      inspectOff: 'İncelenecek mesajı beklemeyi bırakır.',
      onOff: 'Tüm dinlemeyi açar veya kapatır.',
      config: 'Genel ayarları gösterir veya değiştirir.',
      journal: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
      optionsTitle: 'Seçenekler',
      options:
        'Seçenekler: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name ve --commands. Kimlik yerine ad kullanılabilir.',
      placeholders:
        'Komutlarda şunlar kullanılabilir: ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} ve ${field:name}.',
      handouts: '"{help}" belgesi her şeyi açıklar; "{deck}" belgesinde düğmeler bulunur.',
    },
    store: {
      bio: 'Bu karakter Customizable Roll Listener moduna aittir. Her yetenek bir dinleyicidir: yetenek çalıştırılacak komutları, açıklaması ise dinleyicinin kurallarını tutar.',
      bioHelp:
        'Komutları burada düzenleyebilirsiniz. Kuralları !crl ile veya Komut Paneli belgesinden değiştirin. Bir yeteneği silmek dinleyicisini de siler.',
    },
    deck: {
      subtitle: 'Komut Paneli',
      listeners: 'Dinleyiciler',
      listenersDesc: 'Dinleyicileri görün, oluşturun, değiştirin ve test edin.',
      listening: 'Dinleme',
      listeningDesc: 'Tüm dinleyicileri tek seferde açın veya kapatın.',
      tools: 'Araçlar',
      toolsDesc:
        'Bir sohbet mesajını inceleyin, ayarları değiştirin, belgeleri yeniden oluşturun veya yardımı okuyun.',
      footer: 'Tüm komutlar yalnızca GM içindir. Ayrıntılar için "{help}" belgesine bakın.',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Zarları duy, aksiyonu duy',
      footer: 'Tüm komutların düğmeleri "{deck}" belgesindedir.',
      overview: {
        heading: 'Genel Bakış',
        body: 'Customizable Roll Listener (CRL) sohbeti izler ve bir mesaj bir dinleyiciyle eşleştiğinde seçtiğiniz komutları çalıştırır. Bir dinleyici atış şablonuna, metne, mesajı kimin gönderdiğine ve içindeki atışlara bakabilir: kritik vuruşlar, kritik başarısızlıklar, başarılar, başarısızlıklar, toplamlar ve doğal zar sonuçları. Komut olarak, diğer modların komutları dahil sohbete yazabileceğiniz her şey kullanılabilir; böylece CRL ses çalabilir, tablolardan atış yapabilir, emote gönderebilir, durum işaretleri ekleyebilir ve daha fazlasını yapabilir.',
      },
      quickStart: {
        heading: 'Hızlı Başlangıç',
        steps: [
          "Sohbete !crl yazın (veya Komut Paneli belgesinde Dinleyiciler'e tıklayın).",
          "Yeni Dinleyici'ye tıklayın ve Kritik Sesi gibi bir ad verin.",
          "Atış sonucu'nun yanındaki Değiştir'e tıklayın ve Kritik başarı'yı seçin.",
          "Komutları Ayarla'ya tıklayın ve çalıştırılacak komutu girin, örneğin !roll20AM --audio,play|Crit.",
          "Komutları denemek için Test Et'e tıklayın, ardından bir saldırı atışı yapın. Tetiklenmezse Sonraki Mesajı İncele'yi kullanın.",
        ],
      },
      examples: {
        heading: 'Örnekler',
        points: [
          'Herhangi bir sayfadan gelen her kritik vuruşta ses: --results crit',
          "D&D 5e 2014 saldırı şablonunda doğal 1'de kritik başarısızlık tablosu: --templates atkdmg atk --natural 1",
          'Bir atış tablosu sonucuna tepki: --text Savaş',
          'Yalnızca tek bir karakter için: --who Ayşe',
          'Bir "Strength" atışının ilk satır içi atışında 20 veya daha yüksek toplam: --text Strength && ## --total >=20',
        ],
        code: [
          '!crl new Kritik Sesi --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Kritik Başarısızlık --natural 1 --dice 20 --commands /em feci şekilde başarısız oldu! \\\\ /roll 1t[Fumbles]',
          '!crl new Anlatıcı --results crit fumble --speaker crl --commands /desc ${who} bir ${result} attı!',
        ],
      },
      matching: {
        heading: 'Dinleyici Neleri Kontrol Eder',
        points: [
          'Bir dinleyici, sahip olduğu tüm filtreler eşleştiğinde tetiklenir. Boş filtreler her şeyle eşleşir.',
          'Atış şablonları: atkdmg veya simple gibi şablon adı. "none", şablonu olmayan mesajlarla eşleşir. Birden fazla ad, bunlardan herhangi biri anlamına gelir.',
          'Mesaj türleri: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (Beacon sayfaları) ve api. Boş olduğunda api komutları dışındaki tüm türler kontrol edilir.',
          "Metin: && ile ayrılmış, hepsinin geçmesi gereken bir veya daha fazla metin parçası. Eşleştirmede büyük/küçük harf ayrımı yapılmaz. Metin, atış toplamlarında ve atış tablosu sonuçlarında ve mesajın ham içeriğinde de aranır; İnceleyici bunu Ham içerik başlığı altında gösterir: bir Beacon kartı için bu, kartın HTML'idir.",
          'Metindeki ## bir satır içi atışı temsil eder; atış kontrolleri bu durumda yalnızca orada bulunan atışlara bakar. ## yoksa mesajdaki her atış kontrol edilir.',
          'Metin, düz metin yerine düzenli ifade olabilir (--regex on).',
          'Hariç tutulan metin: && ile ayrılmış, herhangi biri geçtiğinde dinleyiciyi durduran metin parçaları; örneğin --text sword --exclude dagger. Metin gibi aranır ve --regex on ile düzenli ifade olarak okunur.',
          'Gönderenler / karakterler: sohbette görünen ad veya atış şablonundaki karakter adı. Oyuncular: oyuncunun görünen adı.',
          "Şablon alanları: İnceleyicinin listelediği alanlara ilişkin, && ile ayrılmış koşullar; örneğin subcategory=Attack veya title~sword. = ve != tüm değeri karşılaştırır, ~ ve !~ içinde metin arar ve büyük/küçük harf ayrımı yapılmaz. Eksik bir alan boş sayılır. Tek bir alanı kastettiğinizde --text yerine bunu kullanın, çünkü --text bir Beacon kartının gizli HTML'inde de arama yapar.",
        ],
      },
      templates: {
        heading: 'Atış Şablonu Adları',
        points: [
          'Atış şablonu, bir karakter sayfasının atış kartları için kullandığı düzendir. Adı, makroda template: ifadesinden sonraki kısımdır; yani &{template:atkdmg} atkdmg şablonudur. Her sayfanın kendi adları vardır.',
          "Adı bulmanın en hızlı yolu: Sonraki Mesajı İncele'ye tıklayın, sayfadan atış yapın ve CRL'nin fısıldadığı Atış şablonu satırını okuyun.",
          'Adı, sayfadaki bir düğmenin makrosunda veya her şablonun bir <rolltemplate class="sheet-rolltemplate-NAME"> olduğu GitHub\'daki sayfa kaynağında da bulabilirsiniz.',
          'Yaygın sayfaların şablonları:',
        ],
        colSheet: 'Sayfa',
        colNames: 'Şablon adları',
        anyGame: 'Her oyun (yerleşik)',
        links: 'Atış şablonları hakkında daha fazlası:',
        builtIn: 'Roll20: yerleşik atış şablonları',
        dnd5e2014: 'Roll20: D&D 5e (2014) atış şablonları',
        sheets: 'Roll20 karakter sayfası kaynak kodu',
      },
      rolls: {
        heading: 'Atış Kontrolleri',
        points: [
          'Atış sonucu: kritik başarı (zarın en yüksek yüzü veya cs aralığı), kritik başarısızlık (1 veya cf aralığı), başarı (en az bir zar, atışa yazılmış hedefi tutturur; örneğin 1d20>15 veya 5d6>4 zar havuzu), başarısızlık (hedefi olan ama hiç başarı içermeyen atış). Birden fazla sonuç, bunlardan herhangi biri anlamına gelir.',
          "Başarı ve başarısızlık yalnızca kendi hedefini taşıyan atışlarda çalışır. D&D karakter sayfalarındaki saldırılar, kurtarma atışları ve yetenek kontrolleri 1d20+5 gibi düz atışlardır; sayfa AC'yi veya DC'yi bilmediği için bunlar asla başarı ya da başarısızlık olmaz. Bir AC'ye veya DC'ye ulaşıldığında tepki vermek için >=15 gibi Atış toplamı kullanın.",
          'Atış toplamı: bir sayı, >=15 gibi bir karşılaştırma veya 19-20 gibi bir aralık.',
          'Doğal zar: zarın geldiği yüz, örneğin 20 veya <=2.',
          "Kontrol edilen zarlar: auto, d20 atıldıysa yalnızca d20'lere bakar; böylece en yüksek yüzü gelen hasar zarları kritik sayılmaz. Bunu değiştirmek için herhangi bir zarı ya da d100 gibi bir boyutu seçin.",
          'Düşürülen zarlar (avantaj ve dezavantaj) ve yeniden atılan zarlar dikkate alınmaz.',
          "D&D 5E by Roll20 (2014) karakter sayfası her zaman iki d20 atar (r1 ve r2). CRL, sayfanın tuttuğu zarı kontrol eder: normal atışta r1, avantajda yüksek olanı, dezavantajda düşük olanı. Sayfa her zaman avantajla atacak şekilde ayarlıysa ikisini de gösterir ve oyuncu seçer, bu yüzden CRL ikisini de kontrol eder. Metninde r2=## olan bir dinleyici yine r2'yi kontrol eder.",
          'Bir dinleyici, en az bir atış tüm atış kontrollerini karşıladığında tetiklenir.',
        ],
      },
      commands: {
        heading: 'Sohbet Komutları',
        intro:
          'Tüm komutlar yalnızca GM içindir. Bir dinleyici adıyla veya kimliğiyle belirtilebilir.',
        mods: 'ScriptCards gibi diğer modlar da bu komutları gönderebilir. Yanıtları GM’ye fısıldanır.',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      options: {
        heading: 'Dinleyici Seçenekleri',
        intro:
          'Bunları !crl new veya !crl edit komutlarına ekleyin. Bir filtreyi temizlemek için boş bırakın veya - kullanın. --commands en sonda olmalıdır.',
        colOption: 'Seçenek',
        colDesc: 'Anlamı',
        templates:
          'Boşlukla ayrılmış atış şablonu adları. none = şablon yok. Yukarıdaki Atış Şablonu Adları bölümüne bakın.',
        types: 'Boşlukla ayrılmış mesaj türleri: {types}.',
        text: 'Aranacak metin. Parçaları && ile ayırın. ## bir satır içi atışı işaretler.',
        exclude:
          'Dinleyiciyi durduran metin: herhangi bir parça geçerse dinleyici tetiklenmez. Parçaları && ile ayırın. --text gibi aranır.',
        regex: 'Metni düzenli ifade olarak okumak için on, düz metin için off.',
        who: 'Virgülle ayrılmış gönderen veya karakter adları.',
        players: 'Virgülle ayrılmış oyuncu görünen adları.',
        fields:
          '&& ile ayrılmış şablon alanı koşulları: name=value (eşittir), name!=value (eşit değildir), name~text (içerir), name!~text (içermez). --regex on olduğunda ~ düzenli ifade olarak okunur.',
        results:
          'crit, fumble, success ve/veya fail. success ve fail için atışta bir hedef olmalıdır, örneğin 1d20>15.',
        total: 'Atış toplamı: 15, >=15, <5 veya 19-20.',
        natural: 'Doğal zar yüzü: 20, <=2 veya 19-20.',
        dice: 'auto, any veya 20 gibi bir zar boyutu.',
        cooldown: 'Dinleyicinin yeniden tetiklenebilmesi için geçmesi gereken saniye.',
        stop: 'on: bu dinleyici tetiklenince sonraki dinleyiciler kontrol edilmez.',
        speaker: 'default, crl veya roller.',
        buttons:
          '[label](!command) düğmelerinin görünümü: default, roll20 (pembe) veya crl (koyu).',
        hide: 'on: düğmelerin arkasındaki komutlar oyunculardan gizlenir; off: olduğu gibi bırakılır; default da kullanılabilir.',
        enabled: 'on veya off.',
        name: 'Dinleyiciyi yeniden adlandırır.',
        commands: 'Çalıştırılacak komutlar. Satırları \\\\ ile ayırın.',
      },
      placeholders: {
        heading: 'Yer Tutucular',
        intro: 'Dinleyici tetiklendiğinde komutlarındaki bu ifadeler değiştirilir.',
        colName: 'Yer tutucu',
        colDesc: 'Yerine gelen',
        who: 'Sohbette görünen ad.',
        character: 'Atış şablonundaki karakter adı veya sohbette görünen ad.',
        characterid:
          'Atışı yapan karakterin kimliği (ID); aynı adı taşıyan karakterler olduğunda kullanılır. Karakter sayfası yalnızca bir ad veriyorsa ve bu ad birden fazla karaktere ait olabilirse boş kalır.',
        player: 'Oyuncunun görünen adı.',
        playerid: 'Atışı yapan oyuncunun kimliği (ID). Atışı başka bir mod yaptıysa boş kalır.',
        rollid:
          'Dinleyici her tetiklendiğinde yenilenen ve dinleyicinin tüm komutlarında aynı olan bir kod. SmartAoE bunu yalnızca ilk tıklamayı kabul etmek için kullanır.',
        template: 'Atış şablonunun adı.',
        total: 'Eşleşen atışın (veya ilk atışın) toplamı.',
        natural: "O atışın doğal d20'si (veya ilk zarı).",
        result: 'İstenmişse crit, fumble, success veya fail.',
        expression: '1d20+5 gibi atış ifadesi.',
        table: 'O atıştaki atış tablosu sonuçları.',
        listener: 'Dinleyicinin adı.',
        field:
          '${field:rname} gibi bir atış şablonu alanı (satır içi atışlar toplamlarıyla gösterilir).',
      },
      running: {
        heading: 'Komutlar Nasıl Çalışır',
        points: [
          'Her satır ayrı bir sohbet mesajı olarak gönderilir; yalnızca birkaç satıra yayılan bir {{ … }} bloğu (atış şablonu veya ScriptCards betiği) bir arada tutulur.',
          "Komutlar, dinleyicide veya ayarlarda belirlendiği gibi CRL adına ya da atışı yapan karakter adına gönderilir. Diğer modlar, CRL'nin gönderdiği komutları API'den gelmiş gibi görür.",
          'Komutlarda satır içi atışlar, atış şablonları, @{Character|attribute} ve %{Character|ability} kullanılabilir. Seçili token başvuruları (@{selected|…}) ve sorgular (?{…}) çalışmaz, çünkü soracak kimse yoktur.',
          "Düğmeler [label](!command) biçiminde yazılır. Düğme stili, bunların Roll20'nin pembesiyle mi yoksa CRL'nin koyu stiliyle mi çizileceğini belirler.",
          'Düğme komutlarını gizle seçeneği, oyuncuların bir düğmenin ne yaptığını okumasını engeller: düğmede yalnızca bir kod bulunur, komutu CRL saklar. Etiket yine görünür; toplamı gizli tutmak için etikette ${total} kullanmayın. Karakter sayfasının kendi atışı değişmez. Komuttaki sorgular, @{selected|…} ve @{target|…}, @ yerine &#64; ve ? yerine &#63; yazıldığında çalışmaya devam eder.',
          "Gizli komutu CRL kendisi gönderir; bu yüzden diğer modlar onu oyuncudan değil, API'den gelmiş gibi görür. SmartAoE için --selectedID|${characterid} --playerID|${playerid} ekleyin.",
          'Oyuncu ve GM birer düğme aldığında ikisi de çalışır. SmartAoE 1.5.0 veya sonraki sürümler için ikisine de --once|${rollid} ekleyin: efekti ilk tıklama yerleştirir, daha sonra tıklayana ise düğmenin artık kullanılamadığı bildirilir.',
          'Atışı yapan oyuncu bir GM ise ve gm için gönderilen fısıltı aynı şeyi söylüyor ya da aynı düğmeleri içeriyorsa, o oyuncuya giden fısıltı gönderilmez.',
          'Dinleyiciler sırayla kontrol edilir. Bundan sonra dur seçeneği açık olan bir dinleyici, sonraki dinleyicilerin aynı mesajda tetiklenmesini engeller.',
          'Bekleme süresi, dinleyicinin o kadar saniye boyunca yeniden tetiklenmesini engeller.',
          "CRL kendi mesajlarını yok sayar. Bir dinleyici yine de 10 saniyede 20'den fazla tetiklenirse kapatılır ve GM bilgilendirilir.",
        ],
      },
      inspector: {
        heading: 'İnceleyici',
        points: [
          "Sonraki Mesajı İncele'ye tıklayın, ardından atışı yapın. CRL gördüklerini fısıldar: mesaj türü, gönderen, karakter, şablon ve alanları, zarlarıyla birlikte her atış, dinleyicilerin aradığı metin, ham içerik (mesajın Roll20'nin gönderdiği hâli, gömülü görseller kısaltılmış olarak; --text de burada arar) ve her dinleyicinin neden tetiklendiği ya da tetiklenmediği.",
          'Bir sayfanın şablon adını bulmak veya bir Beacon sayfasının (D&D 2024 gibi) ne gönderdiğini görmek için kullanın.',
          'Beacon sayfaları atış şablonları yerine atış kartları gönderir. CRL bunları okur: şablon, kartın ilk sınıfıdır (D&D 2024 için dnd-2024); karakter, başlık (Dexterity Check gibi) ve alt kategori alan olur; dökümdeki her atış bir atış sayılır, böylece kritik başarı, kritik başarısızlık, toplam ve doğal zar kontrolleri çalışır.',
        ],
      },
      settings: {
        heading: 'Ayarlar',
        intro:
          'Bunları !crl config ile veya Ayarlar düğmesiyle değiştirin. Bazıları modun One-Click seçeneklerinden de ayarlanabilir.',
        colKey: 'Ayar',
        colName: 'Ad',
        colDesc: 'Açıklama',
      },
      storage: {
        heading: 'Dinleyiciler Nerede Saklanır',
        body: 'Her dinleyici, arşivlenmiş "{character}" karakterindeki bir yetenektir. Yetenek komutları tutar, böylece bunları Günlük\'te tam makro düzenleyiciyle düzenleyebilirsiniz. Açıklaması ise dinleyicinin kurallarını tutar; bu sayede dinleyiciler oyun kopyalandığında da korunur. Bir yeteneği silmek dinleyicisini de siler; elle eklenen bir yetenek menüde kapalı olarak görünür.',
      },
      upgrading: {
        heading: "Sürüm 1'den Yükseltme",
        points: [
          'Sürüm 1 dinleyicileri ilk başlatmada dönüştürülür ve komutlarını korur.',
          'Yalnızca düz karakterler içeren metin düz metne dönüşür ve artık büyük/küçük harf ayrımı yapmaz. Düzenli ifade sembolleri kullanan metin düzenli ifade olarak kalır.',
          'Atış sonucu olan ama ## içermeyen dinleyiciler eskiden "not parseable" hatasıyla başarısız oluyordu; artık mesajdaki her atışı kontrol ederler.',
          'fail artık hiç başarı olmayan hedefli atış anlamına gelir; hedefi tam tutturan atış başarıdır.',
          'Sürüm 1, !splay fireballsound gibi API komutları dahil her mesajı denetliyordu, bu yüzden dönüştürülen dinleyiciler her mesaj türünü denetler. 2.0.0–2.1.0 sürümlerinin yükselttiği dinleyiciler API komutlarını atlar; böyle bir dinleyici ilk kez bir API komutuyla eşleşecek olduğunda CRL, GM’ye bunu düzelten bir düğme fısıldar.',
          'Yükseltilen tüm dinleyicileri bir kerede düzeltmek için !crl allowapi yazın. API komutlarını atlayan dinleyicileri listeler ve değiştirmeden önce sorar.',
          'Sürüm 1 komutları hâlâ çalışır:',
        ],
        colV1: 'Sürüm 1',
        colV2: 'Sürüm 2',
      },
      troubleshooting: {
        heading: 'Sorun Giderme',
        points: [
          "Hiçbir şey olmuyor: Dinleme'nin ve dinleyicinin açık olduğunu kontrol edin, ardından hangi filtrenin tutmadığını görmek için inceleyiciyi kullanın.",
          'Bir sayfanın atışları tanınmıyor: birini inceleyin; gösterilen şablon adı ve alanlar filtrelemeniz gereken şeylerdir.',
          'Modların Beacon sayfalarının (D&D 2024 gibi) atışlarını görebilmesi için Experimental Mod korumalı alanı gerekir.',
          "@{…} veya %{…} kullanan komutlar !crl ile yazıldığında bunları kaybeder; bunun yerine yeteneği Günlük'te düzenleyin.",
          "Hasar zarları kritik sayılıyor: Kontrol edilen zarlar'ı d20 olarak ayarlayın.",
          'Hatalar API konsoluna "Customizable Roll Listener" önekiyle yazılır.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Dili !crl config language ile veya Language One-Click seçeneğiyle seçin. Desteklenen diller:',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel adı',
        switch: 'O dile geçmek için bir koda tıklayın.',
      },
      credits: {
        heading: 'Emeği Geçenler',
        original: 'Orijinal mod:',
        maintainer: 'Sürüm 2:',
        support: 'Sorunları Roll20 forumlarında veya GitHub deposunda bildirin.',
        wiki: 'Sürüm 1 wiki sayfası',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** kuruldu. Sohbette eşleşen bir zar atışı ya da mesaj göründüğünde sohbet komutlarını çalıştırır. İlk dinleyicinizi {button} ile oluşturun ya da Yardım belgesini açın.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
  };

  const TRANSLATION = {
    titles: {
      settings: 'Налаштування CRL',
      languages: 'Вибір мови',
      help: 'Команди CRL',
      confirm: 'Підтвердьте дію',
      inspect: 'Інспектор CRL',
      listener: 'Слухач: {name}',
      listenerCommands: 'Команди: {name}',
    },
    menu: {
      listening: 'Прослуховування',
      listeners: 'Слухачі (перевіряються в такому порядку)',
      noListeners: 'Слухачів ще немає. Натисніть «Новий слухач», щоб створити його.',
      noCommands: 'Команд ще немає.',
      commandsHint:
        'Під час введення команд у чаті розділяйте рядки символами \\\\. Для посилань @{...} або %{...} редагуйте здібність у Журналі: чат підставляє їхні значення раніше, ніж їх побачить CRL.',
    },
    buttons: {
      back: 'Назад',
      change: 'Змінити',
      confirmDelete: 'Так, видалити',
      delete: 'Видалити',
      edit: 'Змінити',
      help: 'Довідка',
      inspect: 'Перевірити наступне повідомлення',
      inspectOff: 'Зупинити перевірку',
      new: 'Новий слухач',
      openJournal: 'Відкрити в Журналі',
      rebuildJournal: 'Перестворити роздаткові матеріали',
      rename: 'Перейменувати',
      setCommands: 'Задати команди',
      settings: 'Налаштування',
      test: 'Тест',
      enable: 'Увімкнути',
      disable: 'Вимкнути',
      menu: 'Слухачі',
      turnOn: 'Слухати: увімк.',
      turnOff: 'Слухати: вимк.',
      hideReady: 'Не показувати при запуску',
      allowApi: 'Перевіряти команди API',
      allowApiAll: 'Виправити всіх слухачів',
      confirmAllowApi: 'Так, змінити',
    },
    prompts: {
      newName: 'Ім’я нового слухача',
      name: 'Нове ім’я',
      target: 'Ім’я слухача',
      commands: 'Команди — рядки розділяються двома зворотними скісними рисками',
      templates:
        'Шаблони кидків через пробіл — none для кидків без шаблону — порожньо для будь-якого — інспектор покаже шаблон кидка',
      types: 'Типи повідомлень через пробіл — порожньо для будь-яких крім api',
      text: 'Текст для пошуку — докладніше в довідці — порожньо для будь-якого',
      exclude:
        'Виключений текст зупиняє слухача — фрагменти розділяються && — порожньо: без винятків',
      regex: 'Як читати текст',
      who: 'Імена відправників або персонажів через кому — порожньо для всіх',
      players: 'Імена гравців через кому — порожньо для всіх',
      fields: 'Поля шаблону (наприклад subcategory=Attack && title~sword) — порожньо для будь-яких',
      results: 'Результат кидка',
      total: 'Сума кидка (наприклад 15 або 19-20) — докладніше в довідці — порожньо для будь-якої',
      natural: 'Натуральний результат кубика (наприклад 20 або 1-2) — порожньо для будь-якого',
      dice: 'Які кубики перевіряються',
      cooldown: 'Скільки секунд чекати до повторного спрацювання — 0 без перезарядки',
      speaker: 'Надсилати команди від імені',
      buttons: 'Стиль кнопок',
      hide: 'Приховувати команди кнопок від гравців',
    },
    choices: {
      critOrFumble: 'Критичний успіх або провал',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
      none: 'Немає',
      any: 'Будь-який',
      allButApi: 'Будь-який (крім команд API)',
      plain: 'Звичайний текст',
      regex: 'Регулярний вираз',
      diceAuto: 'Авто (d20, якщо їх кинуто)',
      diceAny: 'Будь-який кубик',
      seconds: '{seconds} с',
      speaker: {
        default: 'Як у налаштуваннях',
        crl: 'CRL',
        roller: 'Той, хто кидав',
      },
      buttons: {
        roll20: 'Roll20 (рожевий)',
        crl: 'CRL (темний)',
      },
    },
    results: {
      crit: 'Критичний успіх',
      fumble: 'Критичний провал',
      success: 'Успіх',
      fail: 'Провал',
    },
    fields: {
      enabled: 'Увімкнено',
      templates: 'Шаблони кидків',
      types: 'Типи повідомлень',
      text: 'Текст',
      exclude: 'Виключений текст',
      regex: 'Текст як',
      who: 'Відправники / персонажі',
      players: 'Гравці',
      fields: 'Поля шаблону',
      results: 'Результат кидка',
      total: 'Сума кидка',
      natural: 'Натуральний результат',
      dice: 'Кубики, що перевіряються',
      cooldown: 'Перезарядка',
      stop: 'Зупинитися на цьому',
      speaker: 'Від імені',
      buttons: 'Стиль кнопок',
      hide: 'Приховувати команди кнопок',
      commands: 'Команди',
    },
    settings: {
      enabled: {
        label: 'Прослуховування',
        desc: 'Вмикає або вимикає одразу всіх слухачів.',
      },
      speaker: {
        label: 'Надсилати команди від імені',
        desc: 'Від чийого імені надсилаються команди слухачів, якщо в слухачі не вказано інше: CRL або персонаж (чи гравець), чиє повідомлення викликало спрацювання.',
      },
      buttonStyle: {
        label: 'Стиль кнопок',
        desc: 'Який вигляд мають кнопки [label](!command) у командах слухачів, якщо в слухачі не вказано інше: рожеві, як у Roll20, або в темному стилі CRL.',
      },
      hideButtonCommands: {
        label: 'Приховувати команди кнопок',
        desc: 'Гравці не побачать команду, сховану за кнопкою, і суму шкоди в ній. Повідомлення пошепки майстру не змінюються.',
      },
      listenToMods: {
        label: 'Слухати інші моди',
        desc: 'Чи можуть повідомлення інших модів викликати спрацювання слухачів. На власні повідомлення CRL ніколи не реагує.',
      },
      language: {
        label: 'Мова',
        desc: 'Мова меню, повідомлень і роздаткових матеріалів.',
      },
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність під час завантаження',
        desc: 'Під час кожного запуску пісочниці API надсилати майстру пошепки коротку картку з кнопками «Меню», «Довідка» та «Налаштування».',
      },
    },
    inspect: {
      type: 'Тип',
      who: 'Відправник',
      character: 'Персонаж',
      player: 'Гравець',
      template: 'Шаблон кидка',
      keys: 'Властивості повідомлення',
      extras: 'Додаткові дані повідомлення',
      fields: 'Поля шаблону',
      rolls: 'Кидки',
      dice: 'кубики',
      table: 'таблиця',
      target: 'є поріг успіху',
      notKept: 'аркуш не залишив цей кидок, тому він не перевіряється',
      crit: 'крит. успіх',
      fumble: 'крит. провал',
      text: 'Текст (як його бачать слухачі)',
      raw: 'Вихідний вміст',
      listeners: 'Слухачі',
      matched: 'спрацює: {result}',
      reasons: {
        disabled: 'вимкнено',
        type: 'тип повідомлення не збігається',
        template: 'шаблон кидка не збігається',
        who: 'відправник або персонаж не збігається',
        player: 'гравець не збігається',
        field: 'поле шаблону не збігається',
        text: 'текст не знайдено',
        exclude: 'знайдено виключений текст',
        roll: 'жоден кидок не відповідає умовам кидка',
      },
    },
    messages: {
      upgraded:
        'Виконано оновлення з версії 1. Перетворено слухачів: {count}, їхні команди збережено.',
      restored: 'Відновлено слухачів із персонажа-сховища: {count}.',
      adopted:
        'У персонажа-сховища знайдено здібностей без правил слухача: {count}. Їх додано вимкненими; налаштуйте їх через меню.',
      removed: 'Видалено слухачів, чию здібність було видалено: {count}.',
      listeningOff: 'Прослуховування вимкнено. Введіть !crl on, щоб увімкнути його.',
      readyHint:
        'Слухачів: {count}. Введіть !crl, щоб відкрити меню, або !crl help, щоб побачити всі команди.',
      apiSkipped:
        'Слухач «{name}» збігся б із цією командою API, але він пропускає команди API. Слухачі версії 1 їх перевіряли; оновлення до 2.2.0 це прибрали.',
      confirmAllowApi:
        'Слухачі, що пропускають команди API ({count}): {names}. Дозволити їм усім перевіряти команди API, як це робили слухачі версії 1? Слухачі, створені у версії 2, теж пропускають команди API, тож продовжуйте, лише якщо кожен із них має реагувати на команди на кшталт !splay.',
      allowApiDone: 'Слухачі, які тепер перевіряють команди API: {count}.',
      allowApiNone: 'Усі слухачі вже перевіряють команди API.',
      loopStopped:
        'Слухач «{name}» спрацьовував надто часто за короткий час — імовірно, його команди знову його запускають, — тому його вимкнено.',
      noCommands: 'Слухач «{name}» не має команд для виконання.',
      tested: 'Виконано команди слухача «{name}» (повідомлень: {count}).',
      confirmDelete: 'Видалити слухача «{name}» і його команди? Цю дію не можна скасувати.',
      deleted: 'Слухача «{name}» видалено.',
      inspectOn: 'Наступне повідомлення в чаті буде перевірено, а результат надійде вам пошепки.',
      inspectOff: 'Інспектор вимкнено.',
      journalRebuilt: 'Роздаткові матеріали «{help}» і «{deck}» перестворено.',
    },
    errors: {
      gmOnly: 'Команди Customizable Roll Listener доступні лише майстру.',
      unexpected: 'Щось пішло не так: {message}',
      unknownCommand: 'Невідома команда «{command}».',
      badOption: 'Невідомий параметр --{option}.',
      notFound: 'Слухача з ім’ям «{name}» немає.',
      nameRequired: 'Вкажіть ім’я слухача.',
      nameInvalid: 'Ім’я «{name}» використовувати не можна.',
      nameTaken: 'Слухач з ім’ям «{name}» уже існує.',
      badOnOff: 'Значення «{value}» неприпустиме для --{option}.',
      badType: 'Невідомі типи повідомлень: {value}.',
      badRegex: 'Регулярний вираз «{term}» неприпустимий: {error}',
      tooManyTerms: 'Слухач може шукати щонайбільше {max} фрагментів тексту.',
      badField: 'Не вдається прочитати умову поля шаблону «{term}».',
      tooManyFields: 'Слухач може перевіряти щонайбільше {max} полів шаблону.',
      badResult: 'Невідомі результати кидка: {value}.',
      badComparison: 'Значення «{value}» неприпустиме для --{option}.',
      badDice: 'Значення «{value}» неприпустиме для --dice.',
      badCooldown: 'Значення «{value}» неприпустиме для --cooldown.',
      badSpeaker: 'Значення «{value}» неприпустиме для --speaker.',
      badButtons: 'Значення «{value}» неприпустиме для --buttons.',
      badHide: 'Значення «{value}» неприпустиме для --hide.',
      buttonGone: 'Ця кнопка застаріла, її вже не можна використати.',
      noStore: 'Не вдалося створити персонажа-сховище.',
      badSetting: 'Невідоме налаштування «{key}».',
      badSettingValue: 'Значення «{value}» неприпустиме для {key}.',
    },
    hints: {
      gmOnly: 'Попросіть майстра налаштувати для вас слухачів.',
      unknownCommand: 'Введіть !crl help, щоб побачити всі команди.',
      badOption:
        'Доступні параметри: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name і --commands.',
      notFound: 'Введіть !crl, щоб побачити список слухачів.',
      nameInvalid:
        'Не більше {max} символів, без таких: | { } [ ] \\ @ % # ? ~ і «--»; ім’я не повинно починатися з «-».',
      badOnOff: 'Використовуйте on або off.',
      badField:
        'Вкажіть ім’я поля, потім = (дорівнює), != (не дорівнює), ~ (містить) або !~ (не містить), потім значення, наприклад subcategory=Attack. Інспектор показує поля кидка.',
      badType: 'Типи повідомлень: {types}.',
      badResult: 'Використовуйте crit, fumble, success або fail.',
      badComparison:
        'Використовуйте число, порівняння, наприклад >=15 або <3, або діапазон, наприклад 19-20.',
      badDice: 'Використовуйте auto, any або розмір кубика, наприклад 20 чи d20.',
      badCooldown: 'Використовуйте ціле число секунд від 0 до 3600.',
      badSpeaker: 'Використовуйте default, crl або roller.',
      badButtons: 'Використовуйте default, roll20 або crl.',
      badHide: 'Використовуйте default, on або off.',
      buttonGone:
        'CRL зберігає лише останні приховані кнопки (не більше {count}). Зробіть кидок ще раз, щоб отримати нову.',
      badSetting: 'Налаштування: {keys}.',
      noStore: 'Перевірте консоль API на наявність помилок, потім перезапустіть пісочницю.',
    },
    help: {
      menu: 'Показати список слухачів.',
      new: 'Створити слухача. Параметри можна вказати одразу.',
      show: 'Показати слухача та його налаштування з кнопками для їх зміни.',
      edit: 'Змінити слухача. Залиште фільтр порожнім (або вкажіть -), щоб очистити його.',
      commands:
        'Замінити команди слухача. Використовується все, що йде після --commands, тому ставте його останнім.',
      enable: 'Увімкнути або вимкнути слухача.',
      move: 'Перемістити слухача вище або нижче в порядку перевірки.',
      test: 'Виконати команди слухача зараз, ніби випало натуральне 20.',
      delete: 'Видалити слухача та його команди (з підтвердженням).',
      allowApi:
        'Дозволити кожному слухачу, що пропускає команди API, перевіряти їх, як у версії 1 (з підтвердженням).',
      inspect:
        'Надіслати пошепки розбір наступного повідомлення в чаті та список слухачів, які на нього спрацюють.',
      inspectOff: 'Перестати чекати повідомлення для перевірки.',
      onOff: 'Увімкнути або вимкнути все прослуховування.',
      config: 'Показати або змінити загальні налаштування.',
      journal: 'Перестворити роздаткові матеріали з довідкою та панеллю команд.',
      help: 'Показати цей список.',
      optionsTitle: 'Параметри',
      options:
        'Параметри: --templates, --types, --text, --exclude, --regex, --who, --players, --fields, --results, --total, --natural, --dice, --cooldown, --stop, --speaker, --buttons, --hide, --enabled, --name і --commands. Замість ID можна вказувати імена.',
      placeholders:
        'У командах можна використовувати ${who}, ${character}, ${characterid}, ${player}, ${playerid}, ${rollid}, ${template}, ${total}, ${natural}, ${result}, ${expression}, ${table}, ${listener} і ${field:name}.',
      handouts: 'У роздатковому матеріалі «{help}» усе докладно пояснено, а в «{deck}» є кнопки.',
    },
    store: {
      bio: 'Цей персонаж належить моду Customizable Roll Listener. Кожна здібність — це один слухач: у самій здібності зберігаються команди для виконання, а в її описі — правила слухача.',
      bioHelp:
        'Тут можна редагувати команди. Правила змінюються через !crl або на панелі команд (роздатковий матеріал Command Deck). Видалення здібності видаляє і її слухача.',
    },
    deck: {
      subtitle: 'Панель команд',
      listeners: 'Слухачі',
      listenersDesc: 'Перегляд, створення, зміна та тестування слухачів.',
      listening: 'Прослуховування',
      listeningDesc: 'Увімкнути або вимкнути одразу всіх слухачів.',
      tools: 'Інструменти',
      toolsDesc:
        'Перевірити повідомлення в чаті, змінити налаштування, перестворити роздаткові матеріали або відкрити довідку.',
      footer: 'Усі команди доступні лише майстру. Подробиці — у роздатковому матеріалі «{help}».',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Почуй кубики — почуй дію',
      footer: 'Кнопки для всіх команд — у роздатковому матеріалі «{deck}».',
      overview: {
        heading: 'Огляд',
        body: 'Customizable Roll Listener (CRL) стежить за чатом і виконує вибрані вами команди, коли повідомлення відповідає слухачу. Слухач може враховувати шаблон кидка, текст, відправника повідомлення та кидки в ньому: критичні успіхи, критичні провали, успіхи, провали, суми й натуральні результати кубиків. Командою може бути все, що можна ввести в чат, зокрема команди інших модів, тож CRL може програвати звуки, кидати по таблицях, надсилати емоути, ставити маркери станів і багато іншого.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Введіть !crl у чаті (або натисніть «Слухачі» на панелі команд — у роздатковому матеріалі Command Deck).',
          'Натисніть «Новий слухач» і задайте ім’я, наприклад «Звук крита».',
          'Натисніть «Змінити» поруч із пунктом «Результат кидка» та виберіть «Критичний успіх».',
          'Натисніть «Задати команди» та введіть, що потрібно виконати, наприклад !roll20AM --audio,play|Crit.',
          'Натисніть «Тест», щоб перевірити команди, потім зробіть кидок атаки. Якщо слухач не спрацьовує, скористайтеся кнопкою «Перевірити наступне повідомлення».',
        ],
      },
      examples: {
        heading: 'Приклади',
        points: [
          'Звук на будь-яке критичне влучання, з будь-якого аркуша: --results crit',
          'Таблиця критичних провалів на натуральній 1 у шаблоні атаки D&D 5e 2014: --templates atkdmg atk --natural 1',
          'Реакція на результат таблиці кидків: --text Бій',
          'Лише для одного персонажа: --who Аліса',
          'Сума 20 або більше в першому вбудованому кидку перевірки «Сила»: --text Сила && ## --total >=20',
        ],
        code: [
          '!crl new Звук крита --results crit --commands !roll20AM --audio,play|Crit',
          '!crl new Критпровал --natural 1 --dice 20 --commands /em провалюється! \\\\ /roll 1t[Fumbles]',
          '!crl new Оповідач --results crit fumble --speaker crl --commands /desc ${who} викидає ${result}!',
        ],
      },
      matching: {
        heading: 'Що перевіряє слухач',
        points: [
          'Слухач спрацьовує, коли збігаються всі задані в ньому фільтри. Порожній фільтр підходить під усе.',
          'Шаблони кидків: ім’я шаблону, наприклад atkdmg або simple. «none» підходить для повідомлень без шаблону. Якщо вказано кілька імен, підходить будь-яке з них.',
          'Типи повідомлень: general, rollresult, gmrollresult, emote, whisper, desc, advancedroll (аркуші Beacon) і api. Якщо поле порожнє, перевіряються всі типи, крім команд api.',
          'Текст: один або кілька фрагментів тексту через &&, які мають трапитися всі. Регістр літер не враховується. Текст шукається також у сумах кидків і результатах таблиць кидків, а також у вихідному вмісті повідомлення, який інспектор показує в розділі «Вихідний вміст»: для картки Beacon це її HTML.',
          '## у тексті позначає вбудований кидок; тоді перевірки кидка дивляться лише на знайдені там кидки. Без ## перевіряється кожен кидок у повідомленні.',
          'Замість звичайного тексту можна використати регулярний вираз (--regex on).',
          'Виключений текст: фрагменти тексту через &&, які зупиняють слухача, якщо трапиться будь-який із них, наприклад --text sword --exclude dagger. Вони шукаються так само, як текст, а з --regex on читаються як регулярні вирази.',
          'Відправники / персонажі: ім’я, показане в чаті, або ім’я персонажа в шаблоні кидка. Гравці: відображуване ім’я гравця.',
          'Поля шаблону: умови на поля, які показує інспектор, наприклад subcategory=Attack або title~sword, через &&. = і != порівнюють значення цілком, ~ і !~ шукають у ньому текст, регістр літер не враховується. Відсутнє поле вважається порожнім. Використовуйте це замість --text, коли маєте на увазі одне поле, бо --text шукає і в прихованому HTML картки Beacon.',
        ],
      },
      templates: {
        heading: 'Імена шаблонів кидків',
        points: [
          'Шаблон кидка — це оформлення карток кидків, яке використовує аркуш. Його ім’я — частина після template: у макросі, тобто &{template:atkdmg} — це шаблон atkdmg. Кожен аркуш має свої імена.',
          'Найшвидше дізнатися ім’я так: натисніть «Перевірити наступне повідомлення», зробіть кидок з аркуша й прочитайте рядок «Шаблон кидка» у відповіді CRL.',
          'Ім’я також можна знайти в макросі кнопки аркуша або у вихідному коді аркуша на GitHub, де кожен шаблон — це <rolltemplate class="sheet-rolltemplate-NAME">.',
          'Шаблони поширених аркушів:',
        ],
        colSheet: 'Аркуш',
        colNames: 'Імена шаблонів',
        anyGame: 'Будь-яка гра (вбудовані)',
        links: 'Докладніше про шаблони кидків:',
        builtIn: 'Roll20: вбудовані шаблони кидків',
        dnd5e2014: 'Roll20: шаблони кидків D&D 5e (2014)',
        sheets: 'Вихідний код аркушів персонажів Roll20',
      },
      rolls: {
        heading: 'Перевірки кидка',
        points: [
          'Результат кидка: критичний успіх (найвища грань кубика або діапазон cs), критичний провал (1 або діапазон cf), успіх (хоча б один кубик досяг порогу, записаного в кидку, наприклад 1d20>15 або пул кубиків 5d6>4), провал (кидок із порогом без жодного успіху). Якщо вказано кілька результатів, підходить будь-який.',
          'Успіх і провал працюють лише з кидками, у яких записано власний поріг. Атаки, рятівні кидки й перевірки з аркушів D&D — це звичайні кидки на кшталт 1d20+5: аркуш не знає AC чи DC, тому вони ніколи не бувають успіхом чи провалом. Щоб реагувати на досягнення AC чи DC, використовуйте «Сума кидка», наприклад >=15.',
          'Сума кидка: число, порівняння, наприклад >=15, або діапазон, наприклад 19-20.',
          'Натуральний результат: грань, що випала на кубику, наприклад 20 або <=2.',
          'Кубики, що перевіряються: auto дивиться лише на d20, якщо їх кидали, тож найвища грань на кубиках шкоди не вважається критом. Щоб це змінити, виберіть будь-який кубик або розмір, наприклад d100.',
          'Відкинуті кубики (перевага й перешкода) та перекинуті кубики не враховуються.',
          'Аркуш D&D 5E by Roll20 (2014) завжди кидає дві d20 (r1 і r2). CRL перевіряє ту, яку залишає аркуш: r1 при звичайному кидку, більшу з перевагою і меншу з перешкодою. Якщо аркуш налаштовано завжди кидати з перевагою, він показує обидві, а вибирає гравець, тому CRL перевіряє обидві. Слухач із r2=## у тексті все одно перевіряє r2.',
          'Слухач спрацьовує, коли хоча б один кидок проходить усі перевірки кидка.',
        ],
      },
      commands: {
        heading: 'Команди чату',
        intro: 'Усі команди доступні лише майстру. Слухача можна вказати за ім’ям або за ID.',
        mods: 'Інші моди, такі як ScriptCards, також можуть надсилати ці команди. Їхні відповіді надходять майстру пошепки.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      options: {
        heading: 'Параметри слухача',
        intro:
          'Додавайте їх до !crl new або !crl edit. Щоб очистити фільтр, залиште його порожнім або вкажіть -. --commands має йти останнім.',
        colOption: 'Параметр',
        colDesc: 'Значення',
        templates:
          'Імена шаблонів кидків через пробіл. none — без шаблону. Див. «Імена шаблонів кидків» вище.',
        types: 'Типи повідомлень через пробіл: {types}.',
        text: 'Текст для пошуку. Фрагменти розділяються &&. ## позначає вбудований кидок.',
        exclude:
          'Текст, який зупиняє слухача: якщо трапиться будь-який фрагмент, він не спрацює. Фрагменти розділяються &&. Шукається так само, як --text.',
        regex: 'on — читати текст як регулярні вирази, off — як звичайний текст.',
        who: 'Імена відправників або персонажів через кому.',
        players: 'Відображувані імена гравців через кому.',
        fields:
          'Умови на поля шаблону через &&: name=value (дорівнює), name!=value (не дорівнює), name~text (містить), name!~text (не містить). За --regex on ~ читає регулярний вираз.',
        results:
          'crit, fumble, success і/або fail. Для success і fail потрібен поріг у кидку, наприклад 1d20>15.',
        total: 'Сума кидка: 15, >=15, <5 або 19-20.',
        natural: 'Натуральний результат кубика: 20, <=2 або 19-20.',
        dice: 'auto, any або розмір кубика, наприклад 20.',
        cooldown: 'Скільки секунд має минути до повторного спрацювання слухача.',
        stop: 'on — не перевіряти наступних слухачів, якщо спрацював цей.',
        speaker: 'default, crl або roller.',
        buttons:
          'Який вигляд мають кнопки [label](!command): default, roll20 (рожеві) або crl (темні).',
        hide: 'on — приховати від гравців команди кнопок, off — не приховувати, або default.',
        enabled: 'on або off.',
        name: 'Перейменовує слухача.',
        commands: 'Команди для виконання. Рядки розділяються символами \\\\.',
      },
      placeholders: {
        heading: 'Підстановки',
        intro: 'Замінюються в командах слухача, коли він спрацьовує.',
        colName: 'Підстановка',
        colDesc: 'Замінюється на',
        who: 'Ім’я, показане в чаті.',
        character: 'Ім’я персонажа з шаблону кидка або ім’я, показане в чаті.',
        characterid:
          'ID персонажа, який зробив кидок, — на випадок, коли кілька персонажів мають однакове ім’я. Порожньо, якщо аркуш передає лише ім’я і воно може належати кільком персонажам.',
        player: 'Відображуване ім’я гравця.',
        playerid: 'ID гравця, який зробив кидок. Порожньо, якщо кидок зробив інший мод.',
        rollid:
          'Код, який створюється заново при кожному спрацьовуванні слухача й однаковий у всіх його командах. За ним SmartAoE приймає лише перше натискання.',
        template: 'Ім’я шаблону кидка.',
        total: 'Сума кидка, що підійшов (або першого кидка).',
        natural: 'Натуральний результат d20 (або першого кубика) цього кидка.',
        result: 'crit, fumble, success або fail, якщо такий результат було задано.',
        expression: 'Вираз кидка, наприклад 1d20+5.',
        table: 'Результати таблиць кидків у цьому кидку.',
        listener: 'Ім’я слухача.',
        field:
          'Поле шаблону кидка, наприклад ${field:rname} (вбудовані кидки показуються як їхні суми).',
      },
      running: {
        heading: 'Як виконуються команди',
        points: [
          'Кожен рядок надсилається окремим повідомленням у чат; виняток — блок {{ … }} на кілька рядків (шаблон кидка або скрипт ScriptCards), він надсилається цілим.',
          'Команди надсилаються від імені CRL або персонажа, який кидав, — як задано в слухачі чи в налаштуваннях. Інші моди бачать команди, надіслані CRL, як такі, що надійшли від API.',
          'У командах можна використовувати вбудовані кидки, шаблони кидків, @{Character|attribute} і %{Character|ability}. Посилання на вибраний токен (@{selected|…}) і запити (?{…}) не працюють, бо питати нікого.',
          'Кнопки записуються як [label](!command). Налаштування «Стиль кнопок» робить їх рожевими, як у Roll20, або темними, у стилі CRL.',
          'Налаштування «Приховувати команди кнопок» не дає гравцям прочитати, що робить кнопка: у кнопці лишається тільки код, а команду зберігає CRL. Напис і далі видно, тож не вставляйте в нього ${total}, якщо сума має лишитися таємною. Сам кидок аркуша не змінюється. Запити, @{selected|…} і @{target|…} у команді й далі працюють, якщо замість @ написати &#64;, а замість ? — &#63;.',
          'Приховану команду надсилає сам CRL, тож інші моди бачать її як таку, що надійшла від API, а не від гравця. Для SmartAoE додайте --selectedID|${characterid} --playerID|${playerid}.',
          'Якщо і гравець, і майстер отримують по кнопці, працюють обидві. Для SmartAoE 1.5.0 або новішої версії додайте до обох --once|${rollid}: перше натискання розмістить ефект, а той, хто натисне пізніше, отримає повідомлення, що кнопка більше недоступна.',
          'Якщо гравець, який кидав, — майстер, шепіт цьому гравцеві не надсилається, коли шепіт для gm містить те саме або ті самі кнопки.',
          'Слухачі перевіряються по черзі. Слухач з увімкненим «Зупинитися на цьому» не дає наступним слухачам спрацювати на те саме повідомлення.',
          'Перезарядка не дає слухачу спрацювати повторно протягом указаної кількості секунд.',
          'CRL не реагує на власні повідомлення. Якщо слухач усе ж спрацьовує понад 20 разів за 10 секунд, його вимикають, а майстер отримує сповіщення.',
        ],
      },
      inspector: {
        heading: 'Інспектор',
        points: [
          'Натисніть «Перевірити наступне повідомлення», потім зробіть кидок. CRL пошепки повідомить, що побачив: тип повідомлення, відправника, персонажа, шаблон і його поля, кожен кидок із кубиками, текст, у якому шукають слухачі, вихідний вміст (повідомлення в тому вигляді, в якому його надіслав Roll20, зі скороченими вбудованими зображеннями; у ньому шукає і --text), і чому кожен слухач спрацював чи ні.',
          'Так можна дізнатися ім’я шаблону аркуша або подивитися, що надсилає аркуш Beacon (наприклад, D&D 2024).',
          'Аркуші Beacon публікують картки кидків замість шаблонів кидків. CRL їх читає: шаблоном вважається перший клас картки (dnd-2024 для D&D 2024), персонаж, заголовок (наприклад, «Перевірка Спритності») і підкатегорія стають полями, а кожен кидок із розшифровки — окремим кидком, тож перевірки критичного успіху, критичного провалу, суми й натурального результату працюють.',
        ],
      },
      settings: {
        heading: 'Налаштування',
        intro:
          'Змінюються командою !crl config або кнопкою «Налаштування». Деякі також можна задати в параметрах One-Click мода.',
        colKey: 'Налаштування',
        colName: 'Назва',
        colDesc: 'Опис',
      },
      storage: {
        heading: 'Де зберігаються слухачі',
        body: 'Кожен слухач — це здібність архівного персонажа «{character}». У здібності зберігаються команди, тож їх можна редагувати в Журналі в повноцінному редакторі макросів. В її описі зберігаються правила слухача, завдяки чому слухачі зберігаються й під час копіювання гри. Видалення здібності видаляє її слухача; здібність, додана вручну, з’являється в меню вимкненою.',
      },
      upgrading: {
        heading: 'Оновлення з версії 1',
        points: [
          'Слухачі версії 1 перетворюються під час першого запуску й зберігають свої команди.',
          'Текст лише зі звичайних символів стає звичайним текстом і тепер шукається без урахування регістру. Текст із символами регулярних виразів залишається регулярним виразом.',
          'Слухачі з результатом кидка, але без ##, раніше завершувалися помилкою «not parseable»; тепер вони перевіряють кожен кидок у повідомленні.',
          'fail тепер означає кидок із порогом без жодного успіху; кидок, що рівно досяг порогу, — успіх.',
          'Версія 1 перевіряла кожне повідомлення, зокрема команди API на кшталт !splay fireballsound, тому перетворені слухачі перевіряють усі типи повідомлень. Слухачі, оновлені версіями 2.0.0–2.1.0, пропускають команди API; коли такий слухач уперше збігся б із командою API, CRL надсилає майстру пошепки кнопку, яка це виправляє.',
          'Щоб виправити всіх оновлених слухачів одразу, введіть !crl allowapi. Команда покаже слухачів, що пропускають команди API, і запитає перед зміною.',
          'Команди версії 1 досі працюють:',
        ],
        colV1: 'Версія 1',
        colV2: 'Версія 2',
      },
      troubleshooting: {
        heading: 'Усунення проблем',
        points: [
          'Нічого не відбувається: переконайтеся, що прослуховування і сам слухач увімкнені, потім за допомогою інспектора подивіться, який фільтр не проходить.',
          'Кидки аркуша не розпізнаються: перевірте один із них інспектором; фільтрувати слід за показаним ім’ям шаблону та полями.',
          'Щоб моди бачили кидки аркушів Beacon (наприклад, D&D 2024), потрібна пісочниця Experimental Mod.',
          'Команди з @{…} або %{…} втрачають їх під час введення через !crl; редагуйте здібність у Журналі.',
          'Кубики шкоди вважаються критами: встановіть «Кубики, що перевіряються» на d20.',
          'Помилки записуються в консоль API з префіксом «Customizable Roll Listener».',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Виберіть мову командою !crl config language або в параметрі One-Click «Language». Підтримувані мови:',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Власна назва',
        switch: 'Натисніть код, щоб перейти на цю мову.',
      },
      credits: {
        heading: 'Автори',
        original: 'Автор оригінального мода:',
        maintainer: 'Версія 2:',
        support: 'Повідомляйте про проблеми на форумах Roll20 або в репозиторії GitHub.',
        wiki: 'Вікі-сторінка версії 1',
      },
    },
    welcome: {
      body: '**Customizable Roll Listener {version}** встановлено. Він виконує команди чату, коли в чаті з’являється відповідний кидок або повідомлення. Створіть першого слухача кнопкою «{button}» або відкрийте роздатковий матеріал із довідкою.',
    },
    ready: {
      body: '**Customizable Roll Listener {version}** готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {})
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {})
  );
  SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: TRANSLATION$m,
    ca: TRANSLATION$l,
    'zh-TW': TRANSLATION$k,
    cs: TRANSLATION$j,
    da: TRANSLATION$i,
    nl: TRANSLATION$h,
    'en-US': localeEnUS,
    fi: TRANSLATION$g,
    fr: TRANSLATION$f,
    de: TRANSLATION$e,
    el: TRANSLATION$d,
    he: TRANSLATION$c,
    hu: TRANSLATION$b,
    it: TRANSLATION$a,
    ja: TRANSLATION$9,
    ko: TRANSLATION$8,
    pl: TRANSLATION$7,
    'pt-PT': TRANSLATION$6,
    'pt-BR': TRANSLATION$5,
    ru: TRANSLATION$4,
    es: TRANSLATION$3,
    sv: TRANSLATION$2,
    tr: TRANSLATION$1,
    uk: TRANSLATION,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (Object.hasOwn(LOCALE_ALIASES, s)) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return (
      found ||
      Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
      ''
    );
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the raw translated value (string, array or object) for a key,
   * falling back to en-US when the key is missing in the requested locale.
   *
   * @param {string} key Dot-separated translation key.
   * @param {string} locale Locale code.
   * @returns {*} Raw value, or undefined when not found.
   */
  function tRaw(key, locale) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    const value = getNestedValue(TRANSLATIONS[lang], parts);
    return value === undefined && lang !== DEFAULT_LOCALE
      ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts)
      : value;
  }

  /**
   * Says whether a locale is written from right to left.
   *
   * @param {string} locale Locale code.
   * @returns {boolean} True for a right-to-left locale.
   */
  function isRtl(locale) {
    const lang = getLocale(locale);
    return LOCALE_DEFINITIONS.find((d) => d.code === lang)?.direction === 'rtl';
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    return isRtl(locale) ? 'direction:rtl;text-align:right;' : '';
  }

  // Keeps code left to right inside right-to-left text: a block of code, and
  // code in a sentence.
  const LTR_BLOCK_STYLE = 'direction:ltr;text-align:left;';
  const LTR_CODE_STYLE = `${LTR_BLOCK_STYLE}unicode-bidi:embed;display:inline-block;`;

  // Where code starts in escaped text: a command (!crl), an option (--text), a
  // comparison (>=15, but not the end of 1d20>15) or a placeholder (${who}).
  // One hyphen does not start an option inside a word; two do, as Hebrew joins
  // "and" to the word after it.
  const CODE_START = String.raw`(?:--|(?<![\p{L}\p{N}-])[+-]|(?<![\p{L}\p{N}])!)(?=[a-z])|(?<![\p{L}\p{N}])&[gl]t;=?(?=\d)|[$](?=&#123;)`;

  // The rest of a word of code. A full stop or comma at its end, and quotes,
  // belong to the sentence.
  const CODE_WORD = String.raw`(?:[\w:=|~-]|[,.](?=\w)|&(?:[gl]t|amp|#[1-9]\d*);)+`;

  // Code, with the words in Latin letters, options and comparisons after it.
  const CODE_IN_TEXT = new RegExp(`(?:${CODE_START})${CODE_WORD}(?: !?${CODE_WORD})*`, 'giu');

  /**
   * Returns the CSS that keeps code in a sentence left to right in a
   * right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_CODE_STYLE : '';
  }

  /**
   * Returns the CSS that keeps a block of code left to right in a
   * right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeBlockDirectionStyle(locale) {
    return isRtl(locale) ? LTR_BLOCK_STYLE : '';
  }

  /**
   * Keeps the commands, options and other code shown in a message or handout
   * left to right, so a right-to-left language does not move a command's "!"
   * to its far end. Code that is left to right already is left alone, and
   * other languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML, with "<" and ">" escaped in its text and attributes.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    const spans = (text) =>
      text.replaceAll(CODE_IN_TEXT, (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`);
    // Only text is searched: a tag holds the commands of links.
    const [start, ...rest] = html.split('<');
    // The closing tag of the code being passed over.
    let codeEnd = '';
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      let tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (codeEnd) {
        codeEnd = tag === codeEnd ? '' : codeEnd;
      } else if (tag === 'code' || tag.includes(LTR_BLOCK_STYLE)) {
        codeEnd = `/${tag.split(' ', 1)[0]}`;
        tag = tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
      }
      return `<${tag}>${codeEnd ? text : spans(text)}`;
    });
    return spans(start) + parts.join('');
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // Decides whether a listener matches an analysed chat message. Pure
  // functions only, so the inspector can explain a verdict and tests need no
  // Roll20.

  // Placeholder a listener's text uses for "an inline roll goes here".
  const ROLL_PLACEHOLDER = '##';

  const MARKER_PATTERN = String.raw`\$\[\[\d+\]\]`;
  const MARKER_GLOBAL = /\$\[\[(\d+)\]\]/g;

  /**
   * Parses a comparison typed by the GM: "15", "=15", ">=15", ">15", "<=5",
   * "<5" or a range "19-20".
   *
   * @param {*} raw Raw text.
   * @returns {{test: (n: number) => boolean, text: string}|null} Parsed check, or
   *          null when the text is empty or invalid.
   */
  function parseComparison(raw) {
    const text = toText(raw).replaceAll(/\s+/g, '');
    if (!text) {
      return null;
    }
    const range = /^(-?\d+)(?:\.\.|-)(-?\d+)$/.exec(text);
    if (range) {
      const low = Number(range[1]);
      const high = Number(range[2]);
      const [min, max] = low <= high ? [low, high] : [high, low];
      return { test: (n) => n >= min && n <= max, text: `${min}-${max}` };
    }
    const single = /^(>=|<=|==|=|>|<)?(-?\d+)$/.exec(text);
    if (!single) {
      return null;
    }
    const comp = single[1] || '=';
    const point = Number(single[2]);
    return {
      test: (n) => compare(n, comp, point),
      text: `${comp === '==' ? '=' : comp}${point}`,
    };
  }

  /**
   * Parses a die-size filter: "auto", "any", "20" or "d20".
   *
   * @param {*} raw Raw text.
   * @returns {string|number|null} 'auto', 'any', a die size, or null when invalid.
   */
  function parseDice(raw) {
    const text = toText(raw).toLowerCase();
    if (!text || text === 'auto') {
      return 'auto';
    }
    if (text === 'any' || text === 'all') {
      return 'any';
    }
    const match = /^d?(\d+)$/.exec(text);
    return match && Number(match[1]) > 1 ? Number(match[1]) : null;
  }

  /**
   * Compiles one text term into a regular expression. In plain mode the term
   * is literal text; in either mode "##" stands for an inline roll.
   *
   * @param {string} term Term typed by the GM.
   * @param {boolean} regex Whether the term is a regular expression.
   * @returns {RegExp} Compiled pattern (case-insensitive, global).
   * @throws {SyntaxError} When a regular expression is invalid.
   */
  function compileTerm(term, regex) {
    const pieces = String(term).split(ROLL_PLACEHOLDER);
    const source = pieces
      .map((piece) => (regex ? piece : escapeRegExp(piece)))
      .join(MARKER_PATTERN);
    return new RegExp(source, 'gi');
  }

  /**
   * Returns the first invalid regular expression in a list of terms.
   *
   * @param {string[]} terms Terms.
   * @returns {{term: string, error: string}|null} The problem, or null when all compile.
   */
  function findInvalidTerm(terms) {
    for (const term of terms) {
      try {
        compileTerm(term, true);
      } catch (err) {
        return { term, error: err?.message || String(err) };
      }
    }
    return null;
  }

  /**
   * Looks for every text term in a message.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {{ok: boolean, rollIndexes: Set<number>, usedPlaceholder: boolean}}
   *          Whether every term was found, and the inline rolls the terms' "##"
   *          placeholders matched.
   */
  function matchText(listener, message) {
    const rollIndexes = new Set();
    let usedPlaceholder = false;
    for (const term of listener.text) {
      const hasPlaceholder = term.includes(ROLL_PLACEHOLDER);
      usedPlaceholder ||= hasPlaceholder;
      if (!termFound(term, hasPlaceholder, listener.regex, message, rollIndexes)) {
        return { ok: false, rollIndexes, usedPlaceholder };
      }
    }
    return { ok: true, rollIndexes, usedPlaceholder };
  }

  /**
   * Looks for one text term in a message. A term with "##" is searched in the
   * raw content and adds the inline rolls it matched to rollIndexes; a term
   * without one may also be found in the readable text, so roll totals and
   * rollable table results can be matched.
   *
   * @param {string} term Term typed by the GM.
   * @param {boolean} hasPlaceholder Whether the term contains "##".
   * @param {boolean} regex Whether the term is a regular expression.
   * @param {object} message Analysed message.
   * @param {Set<number>} rollIndexes Matched inline rolls (added to).
   * @returns {boolean} True when the term was found.
   */
  function termFound(term, hasPlaceholder, regex, message, rollIndexes) {
    let pattern;
    try {
      pattern = compileTerm(term, regex);
    } catch {
      return false;
    }
    const hits = [...message.raw.matchAll(pattern)].filter((hit) => hit[0].length > 0);
    if (hasPlaceholder) {
      for (const hit of hits) {
        for (const marker of hit[0].matchAll(MARKER_GLOBAL)) {
          rollIndexes.add(Number(marker[1]));
        }
      }
      return hits.length > 0;
    }
    pattern.lastIndex = 0;
    return hits.length > 0 || pattern.test(message.text);
  }

  /**
   * Returns true when any of a listener's excluded pieces of text appears in
   * a message, searched like its text: the raw content, then the readable
   * text.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {boolean} True when an excluded piece is found.
   */
  function matchExclude(listener, message) {
    return listener.exclude.some((term) => {
      let pattern;
      try {
        pattern = compileTerm(term, listener.regex);
      } catch {
        return false;
      }
      const found = (source) => [...source.matchAll(pattern)].some((hit) => hit[0].length > 0);
      return found(message.raw) || found(message.text);
    });
  }

  /**
   * Parses a template field condition such as "subcategory=Attack" or
   * "title~sword".
   *
   * @param {string} term Condition typed by the GM.
   * @returns {{name: string, op: string, value: string}|null} Parsed condition,
   *          or null when it has no field name or operator.
   */
  function parseFieldTerm(term) {
    // Name, operator (= is, != is not, ~ contains, !~ does not contain) and value.
    const text = toText(term).trim();
    const at = text.search(/[=~!]/);
    if (at < 1) {
      return null;
    }
    let op = text[at];
    if (op === '!') {
      op += text[at + 1] ?? '';
      if (op !== '!=' && op !== '!~') {
        return null;
      }
    }
    return { name: text.slice(0, at).trim(), op, value: text.slice(at + op.length).trim() };
  }

  /**
   * Returns the first field condition that cannot be used: one without a
   * field name and operator, or, in regular expression mode, a ~ value that
   * does not compile.
   *
   * @param {string[]} terms Conditions.
   * @param {boolean} regex Whether ~ values are regular expressions.
   * @returns {{term: string, error: string}|null} The problem (error is empty
   *          when the condition cannot be read at all), or null.
   */
  function findInvalidField(terms, regex) {
    for (const term of terms) {
      const parsed = parseFieldTerm(term);
      if (!parsed) {
        return { term, error: '' };
      }
      if (regex && parsed.op.endsWith('~')) {
        try {
          new RegExp(parsed.value, 'i');
        } catch (err) {
          return { term: parsed.value, error: err?.message || String(err) };
        }
      }
    }
    return null;
  }

  /**
   * Checks every template field condition of a listener. A missing field
   * counts as empty, and comparisons ignore case.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {boolean} True when every condition holds.
   */
  function matchFields(listener, message) {
    return listener.fields.every((term) => {
      const parsed = parseFieldTerm(term);
      if (!parsed) {
        return false;
      }
      const actual = readField(message, parsed.name).toLowerCase();
      const value = parsed.value.toLowerCase();
      let found;
      if (parsed.op.endsWith('=')) {
        found = actual === value;
      } else if (listener.regex) {
        try {
          found = new RegExp(parsed.value, 'i').test(actual);
        } catch {
          return false;
        }
      } else {
        found = actual.includes(value);
      }
      return parsed.op.startsWith('!') ? !found : found;
    });
  }

  /**
   * Returns true when a name list contains a name (case-insensitive).
   *
   * @param {string[]} list Names.
   * @param {...string} names Names to look for.
   * @returns {boolean} True when one is listed.
   */
  function listHas(list, ...names) {
    const wanted = new Set(list.map((n) => n.toLowerCase()));
    return names.some((name) => name && wanted.has(name.toLowerCase()));
  }

  /**
   * Returns the dice of a roll a listener's checks look at.
   *
   * @param {object} roll Roll description.
   * @param {string|number} dice Die-size filter ('any' or a size).
   * @returns {object[]} Dice.
   */
  function diceFor(roll, dice) {
    return dice === 'any' ? roll.dice : roll.dice.filter((d) => d.sides === dice);
  }

  /**
   * Checks one roll against a listener's roll conditions.
   *
   * @param {object} roll Roll description.
   * @param {object} checks Parsed checks.
   * @returns {string|null} The matched result ('' when none was asked for), or
   *          null when the roll fails.
   */
  function checkRoll(roll, checks) {
    const dice = diceFor(roll, checks.dice);
    if (checks.total && (roll.total === null || !checks.total.test(roll.total))) {
      return null;
    }
    if (checks.natural && !dice.some((d) => checks.natural.test(d.value))) {
      return null;
    }
    if (checks.results.length === 0) {
      return '';
    }
    const scored = dice.filter((d) => d.success !== null);
    const found = checks.results.find((result) => {
      switch (result) {
        case 'crit':
          return dice.some((d) => d.crit);
        case 'fumble':
          return dice.some((d) => d.fumble);
        case 'success':
          return scored.some((d) => d.success);
        case 'fail':
          return roll.hasTarget && !scored.some((d) => d.success);
        default:
          return false;
      }
    });
    return found ?? null;
  }

  /**
   * Returns true when a message's type is one a listener listens to. Without a
   * list, every type but 'api' (Mod commands) counts.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {boolean} True when the type matches.
   */
  function typeMatches(listener, message) {
    return listener.types.length > 0
      ? listener.types.includes(message.type)
      : message.type !== 'api';
  }

  /**
   * Returns true when a message uses one of a listener's roll templates.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {boolean} True when it does, or when the listener has no list.
   */
  function templateMatches(listener, message) {
    if (listener.templates.length === 0) {
      return true;
    }
    const template = message.template.toLowerCase();
    return listener.templates.some((t) =>
      t.toLowerCase() === TEMPLATE_NONE ? !template : t.toLowerCase() === template
    );
  }

  /**
   * Returns the first of a listener's message filters (everything but text and
   * roll checks) that a message fails.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {string} The failed filter's reason, or '' when all pass.
   */
  function failedFilter(listener, message) {
    const filters = [
      ['disabled', () => listener.enabled],
      ['type', () => typeMatches(listener, message)],
      ['template', () => templateMatches(listener, message)],
      [
        'who',
        () => listener.who.length === 0 || listHas(listener.who, message.who, message.character),
      ],
      [
        'player',
        () => listener.players.length === 0 || listHas(listener.players, message.playerName),
      ],
      ['field', () => listener.fields.length === 0 || matchFields(listener, message)],
    ];
    return filters.find(([, passes]) => !passes())?.[0] ?? '';
  }

  /**
   * Picks the die size auto checks look at. Most crit and fumble rules are
   * about the d20, so when the rolls include one, damage dice rolling their
   * highest face do not count as crits. Beacon sheets post damage on its own
   * card; its dice are never crits.
   *
   * @param {object} message Analysed message.
   * @param {object[]} scope Rolls being checked.
   * @returns {number|string} 20 or 'any'.
   */
  function autoDice(message, scope) {
    const damageCard = /^damage$/i.test(message.fields?.subcategory || '');
    return damageCard || scope.some((r) => r.dice.some((d) => d.sides === 20)) ? 20 : 'any';
  }

  /**
   * Tests a listener against an analysed message.
   *
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {{ok: boolean, reason: string, roll: object|null, result: string}}
   *          Verdict. `reason` names the first filter that failed.
   */
  function matchListener(listener, message) {
    const fail = (reason) => ({ ok: false, reason, roll: null, result: '' });

    const failed = failedFilter(listener, message);
    if (failed) {
      return fail(failed);
    }

    const text = matchText(listener, message);
    if (!text.ok) {
      return fail('text');
    }
    if (listener.exclude.length > 0 && matchExclude(listener, message)) {
      return fail('exclude');
    }

    const checks = {
      results: listener.results,
      total: parseComparison(listener.total),
      natural: parseComparison(listener.natural),
      dice: parseDice(listener.dice) ?? 'auto',
    };
    const needsRoll = checks.results.length > 0 || checks.total || checks.natural;
    // A listener that names a roll with "##" checks that roll; otherwise rolls
    // the sheet did not keep (the hidden or losing d20 of a 2014 sheet) are left out.
    const scope = text.usedPlaceholder
      ? message.rolls.filter((r) => text.rollIndexes.has(r.index))
      : message.rolls.filter((r) => !r.unkept);
    if (!needsRoll) {
      return { ok: true, reason: '', roll: scope[0] || null, result: '' };
    }
    if (checks.dice === 'auto') {
      checks.dice = autoDice(message, scope);
    }
    for (const roll of scope) {
      const result = checkRoll(roll, checks);
      if (result !== null) {
        return { ok: true, reason: '', roll, result };
      }
    }
    return fail('roll');
  }

  // Persistent state: global settings and each listener's rules. A listener's
  // commands live in an ability on the store character (see store.js), and its
  // rules are mirrored into that ability's description so they survive a game
  // being copied (Roll20 does not copy the state object).

  /**
   * Returns the mod's state branch, creating it when missing.
   *
   * @returns {object} State.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY])) {
      state[STATE_KEY] = {};
    }
    return state[STATE_KEY];
  }

  /**
   * Brings the state up to the current schema.
   *
   * @returns {number|null} 1 when a version 1 install was upgraded, otherwise null.
   */
  function initialiseState() {
    const s = getState();
    const migratedFrom = s.schemaVersion === SCHEMA_VERSION ? null : migrateState(s);
    s.config = { ...DEFAULT_CONFIG, ...(isRecord(s.config) ? s.config : {}) };
    s.config.language = getLocale(s.config.language);
    s.listeners = isRecord(s.listeners) ? s.listeners : {};
    s.order = Array.isArray(s.order) ? s.order.filter((id) => Object.hasOwn(s.listeners, id)) : [];
    for (const id of Object.keys(s.listeners)) {
      s.listeners[id] = normaliseListener(s.listeners[id]);
      if (!s.order.includes(id)) {
        s.order.push(id);
      }
    }
    s.notices = isRecord(s.notices) ? s.notices : {};
    return migratedFrom;
  }

  /**
   * Rewrites an older state in the current schema, keeping what it can.
   *
   * @param {object} s State (changed in place).
   * @returns {number|null} 1 when it was a version 1 install, otherwise null.
   */
  function migrateState(s) {
    // Version 1 kept {version: 1, help: characterId, listen: 'on'|'off'}.
    const fromV1 =
      s.schemaVersion === undefined && ('help' in s || 'listen' in s || 'version' in s);
    const config = { ...DEFAULT_CONFIG, ...(isRecord(s.config) ? s.config : {}) };
    if (fromV1) {
      config.enabled = s.listen !== 'off';
    }
    const fresh = {
      schemaVersion: SCHEMA_VERSION,
      config,
      characterId: toText(s.characterId || s.help),
      listeners: isRecord(s.listeners) ? s.listeners : {},
      order: Array.isArray(s.order) ? s.order : [],
      notices: isRecord(s.notices) ? s.notices : {},
    };
    for (const key of Object.keys(s)) {
      delete s[key];
    }
    Object.assign(s, fresh);
    return fromV1 ? 1 : null;
  }

  /**
   * Returns the global settings.
   *
   * @returns {object} Settings.
   */
  function getConfig() {
    return getState().config;
  }

  /**
   * Validates and stores a global setting.
   *
   * @param {string} key Setting key.
   * @param {*} raw Raw value.
   * @returns {boolean} True when stored, false when the value is invalid.
   */
  function setConfigValue(key, raw) {
    const config = getConfig();
    switch (key) {
      case 'language': {
        const lang = normalizeLocale(raw);
        if (!lang) {
          return false;
        }
        config.language = lang;
        return true;
      }
      case 'enabled':
      case 'hideButtonCommands':
      case 'listenToMods':
      case 'showReadyMessage': {
        const value = parseBoolean(raw);
        if (value === null) {
          return false;
        }
        config[key] = value;
        return true;
      }
      case 'speaker': {
        const value = toText(raw).toLowerCase();
        if (!SPEAKER_OPTIONS.includes(value)) {
          return false;
        }
        config.speaker = value;
        return true;
      }
      case 'buttonStyle': {
        const value = toText(raw).toLowerCase();
        if (!BUTTON_OPTIONS.includes(value)) {
          return false;
        }
        config.buttonStyle = value;
        return true;
      }
      default:
        return false;
    }
  }

  /**
   * Returns a One-Click useroption's value for setConfigValue. Roll20 sends an
   * unticked checkbox as an empty string, which means off.
   *
   * @param {string} key Setting key.
   * @param {*} raw Value from globalconfig.
   * @returns {*} Value to store.
   */
  function useroptionValue(key, raw) {
    return CHECKBOX_USEROPTIONS.has(key) && toText(raw) === '' ? false : raw;
  }

  /**
   * Applies the One-Click useroptions when the GM has changed them.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return;
    }
    const branch =
      globalconfig.crl ||
      globalconfig.CRL ||
      globalconfig['customizable roll listener'] ||
      globalconfig['Customizable Roll Listener'];
    if (!isRecord(branch)) {
      return;
    }
    const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
    const s = getState();
    // useroptions only change when the GM edits them, so remember what was last
    // applied and only re-apply on change; otherwise chat changes would be
    // overwritten on every restart.
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    for (const key of USEROPTION_KEYS) {
      if (key in options && options[key] !== applied[key]) {
        setConfigValue(key, useroptionValue(key, options[key]));
        applied[key] = options[key];
      }
    }
    s.notices.useroptions = applied;
  }

  /**
   * Returns a cleaned list of strings.
   *
   * @param {*} value Raw list.
   * @param {number} [limit] Maximum items.
   * @returns {string[]} Items.
   */
  function cleanList(value, limit = MAX_LIST_ITEMS) {
    let items = [];
    if (Array.isArray(value)) {
      items = value;
    } else if (toText(value)) {
      items = [value];
    }
    return [...new Set(items.map(toText).filter(Boolean))].slice(0, limit);
  }

  /**
   * Returns the known roll results in a list, under their usual names.
   *
   * @param {*} value Raw list.
   * @returns {string[]} Results.
   */
  function knownResults(value) {
    const names = cleanList(value).map((r) => r.toLowerCase());
    const known = names.filter((r) => Object.hasOwn(RESULT_ALIASES, r));
    return [...new Set(known.map((r) => RESULT_ALIASES[r]))];
  }

  /**
   * Returns a listener record with every field present and valid.
   *
   * @param {*} raw Stored or imported rules.
   * @returns {object} Listener rules.
   */
  function normaliseListener(raw) {
    const src = isRecord(raw) ? raw : {};
    const cooldown = Number(src.cooldown);
    const results = knownResults(src.results);
    // Without its roll results a listener would fire on every message, so one
    // saved with none that CRL knows is switched off.
    const lostResults = results.length === 0 && (src.results?.length ?? 0) > 0;
    return {
      name: toText(src.name),
      enabled: src.enabled !== false && !lostResults,
      templates: cleanList(src.templates),
      types: cleanList(src.types).map((t) => t.toLowerCase()),
      text: cleanList(src.text, MAX_TEXT_TERMS),
      exclude: cleanList(src.exclude, MAX_TEXT_TERMS),
      regex: src.regex === true,
      who: cleanList(src.who),
      players: cleanList(src.players),
      fields: cleanList(src.fields, MAX_TEXT_TERMS),
      results,
      total: toText(src.total),
      natural: toText(src.natural),
      dice: toText(src.dice) || DEFAULT_LISTENER.dice,
      cooldown: Number.isFinite(cooldown)
        ? Math.min(MAX_COOLDOWN_SECONDS, Math.max(0, cooldown))
        : 0,
      stop: src.stop === true,
      speaker: LISTENER_SPEAKER_OPTIONS.includes(src.speaker) ? src.speaker : 'default',
      buttons: LISTENER_BUTTON_OPTIONS.includes(src.buttons) ? src.buttons : 'default',
      hide: LISTENER_HIDE_OPTIONS.includes(src.hide) ? src.hide : 'default',
    };
  }

  /**
   * Converts the rules version 1 kept as JSON in an ability description:
   * {txt, templates, roll}. Version 1 turned the first "##" of each text into
   * the pattern \$\[\[\d\]\] and matched text as a regular expression; text
   * that only holds plain characters becomes plain text, anything else stays
   * a regular expression. Version 1 checked every message, API commands such
   * as "!splay fireballsound" included, so the listener gets every type.
   *
   * @param {object} rules Version 1 rules.
   * @param {string} name Listener name.
   * @returns {object} Listener rules.
   */
  function convertV1Rules(rules, name) {
    const toList = (value) => (Array.isArray(value) ? value : []);
    const text = toList(rules.txt)
      .map((term) => toText(term).replaceAll(String.raw`\$\[\[\d\]\]`, ROLL_PLACEHOLDER))
      .filter(Boolean);
    const regex = text.some((term) =>
      /[\\^$.|?*+()[\]{}]/.test(term.replaceAll(ROLL_PLACEHOLDER, ''))
    );
    return normaliseListener({
      name,
      templates: toList(rules.templates),
      types: [...MESSAGE_TYPES],
      text,
      regex,
      // Unknown names are left out first, so an upgrade never switches a listener off.
      results: knownResults(toList(rules.roll)),
    });
  }

  /**
   * Reads listener rules from an ability description: version 2 JSON, or the
   * version 1 JSON this mod used to store there.
   *
   * @param {string} description Ability description.
   * @param {string} name Ability name.
   * @returns {{rules: object, version: number}|null} Rules, or null when none are stored.
   */
  function parseStoredRules(description, name) {
    let parsed;
    try {
      parsed = JSON.parse(toText(description));
    } catch {
      return null;
    }
    if (!isRecord(parsed)) {
      return null;
    }
    if (parsed[RULES_MARKER] === SCHEMA_VERSION) {
      return { rules: normaliseListener({ ...parsed, name }), version: 2 };
    }
    if ('txt' in parsed || 'templates' in parsed || 'roll' in parsed) {
      return { rules: convertV1Rules(parsed, name), version: 1 };
    }
    return null;
  }

  /**
   * Serialises listener rules for an ability description.
   *
   * @param {object} listener Listener rules.
   * @returns {string} JSON text.
   */
  function serialiseRules(listener) {
    const rules = { ...listener };
    delete rules.name;
    return JSON.stringify({ [RULES_MARKER]: SCHEMA_VERSION, ...rules });
  }

  /**
   * Returns every listener in evaluation order.
   *
   * @returns {{id: string, listener: object}[]} Listeners.
   */
  function getListeners() {
    const s = getState();
    return s.order
      .filter((id) => Object.hasOwn(s.listeners, id))
      .map((id) => ({ id, listener: s.listeners[id] }));
  }

  /**
   * Returns a listener by ability ID.
   *
   * @param {string} id Ability ID.
   * @returns {object|null} Listener rules.
   */
  function getListener(id) {
    const { listeners } = getState();
    // A name typed in chat may be one every object has, such as "constructor".
    return Object.hasOwn(listeners, id) ? listeners[id] : null;
  }

  /**
   * Stores a listener's rules.
   *
   * @param {string} id Ability ID.
   * @param {object} listener Listener rules.
   * @returns {object} Stored rules.
   */
  function putListener(id, listener) {
    const s = getState();
    s.listeners[id] = normaliseListener(listener);
    if (!s.order.includes(id)) {
      s.order.push(id);
    }
    return s.listeners[id];
  }

  /**
   * Forgets a listener.
   *
   * @param {string} id Ability ID.
   * @returns {void}
   */
  function deleteListener(id) {
    const s = getState();
    delete s.listeners[id];
    s.order = s.order.filter((other) => other !== id);
  }

  /**
   * Moves a listener one place up or down the evaluation order.
   *
   * @param {string} id Ability ID.
   * @param {number} step -1 to move up, 1 to move down.
   * @returns {boolean} True when it moved.
   */
  function moveListener(id, step) {
    const s = getState();
    const from = s.order.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= s.order.length) {
      return false;
    }
    [s.order[from], s.order[to]] = [s.order[to], s.order[from]];
    return true;
  }

  /**
   * Parses a cooldown typed by the GM.
   *
   * @param {*} raw Seconds.
   * @returns {number|null} Seconds, or null when invalid.
   */
  function parseCooldown(raw) {
    if (!toText(raw)) {
      return 0;
    }
    const value = parseStrictInt(toText(raw).replace(/s$/i, ''));
    return value === null || value < 0 || value > MAX_COOLDOWN_SECONDS ? null : value;
  }

  // Buttons in a listener's commands, written [label](!command): draws them in
  // CRL's own style, and keeps their commands out of the players' sight.

  // A chat button, read as Roll20 reads one: the command ends at the first ")".
  const BUTTON = /\[([^[\]]+)\]\(([!~][^)]*)\)/g;

  // Between the answers a hidden button sends back.
  const ANSWER_SEPARATOR = ';;';

  const BUTTON_STYLE = [
    'display:inline-block',
    `background:${COLOR_BUTTON_ALT_BG}`,
    `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
    'border-radius:3px',
    `color:${COLOR_TEXT}`,
    'padding:2px 8px',
    'margin:1px 0',
    'text-decoration:none',
    'font-weight:bold',
  ].join(';');

  /**
   * Lists the buttons in a message.
   *
   * @param {string} text Message.
   * @returns {string[]} Each button's command.
   */
  function buttonCommands(text) {
    return Array.from(String(text).matchAll(BUTTON), (match) => match[2].trim());
  }

  /**
   * Fills in a message's placeholders and draws its buttons as asked. The
   * buttons are found before the placeholders are filled in, so text from a
   * player's roll can never become a button of its own.
   *
   * @param {string} text Message from the listener's commands.
   * @param {object} values Placeholder values.
   * @param {{style?: string, hide?: boolean}} options Button style ('roll20' or
   *        'crl') and whether to hide the commands.
   * @returns {string} Message to send.
   */
  function renderMessage(text, values, { style = 'roll20', hide = false } = {}) {
    // An API command's text belongs to the Mod it is for.
    if (text.startsWith('!') || (style !== 'crl' && !hide)) {
      return fillPlaceholders(text, values);
    }
    // The GM may see what a button does, and an unhidden one passes on the
    // GM's selected token.
    const hideHere = hide && !/^\/w(?:hisper)?\s+"?gm"?\s/i.test(text);
    let out = '';
    let from = 0;
    for (const match of text.matchAll(BUTTON)) {
      out += fillPlaceholders(text.slice(from, match.index), values);
      out += drawButton(match[1], match[2], values, { style, hide: hideHere });
      from = match.index + match[0].length;
    }
    return out + fillPlaceholders(text.slice(from), values);
  }

  /**
   * Draws one button.
   *
   * @param {string} label Label, with placeholders.
   * @param {string} command Command, with placeholders.
   * @param {object} values Placeholder values.
   * @param {{style: string, hide: boolean}} options Style, and whether to hide the command.
   * @returns {string} Button for the message.
   */
  function drawButton(label, command, values, { style, hide }) {
    const hidden = hide && command.startsWith('!') ? hideCommand(command, values) : null;
    if (style !== 'crl') {
      return `[${fillPlaceholders(label, values)}](${hidden ?? fillPlaceholders(command, values)})`;
    }
    const href = hidden ?? fillPlaceholders(quoteSafe(command), values, escapeAttr);
    const text = fillPlaceholders(quoteSafe(label), values, escapeHtml);
    return `<a href="${href}" style="${BUTTON_STYLE}">${text}</a>`;
  }

  /**
   * Makes the GM's own text safe in HTML. Entities are left alone, because
   * macros use them for characters Roll20 would act on.
   *
   * @param {string} text Text.
   * @returns {string} Text without quotes or angle brackets.
   */
  function quoteSafe(text) {
    return text.replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }

  /**
   * Splits a command at the parts only the person clicking can answer: queries
   * and references to the selected or target token.
   *
   * @param {string} command Command.
   * @returns {{parts: string[], asks: string[]}} The text around the questions, and the questions.
   */
  function splitQuestions(command) {
    const parts = [];
    const asks = [];
    let from = 0;
    const start = /\?\{|@\{(?:selected|target)\|/gi;
    for (let match = start.exec(command); match; match = start.exec(command)) {
      const end = closingBrace(command, match.index + 1);
      if (end < 0) {
        break;
      }
      parts.push(command.slice(from, match.index));
      asks.push(command.slice(match.index, end + 1));
      from = end + 1;
      start.lastIndex = from;
    }
    parts.push(command.slice(from));
    return { parts, asks };
  }

  /**
   * Finds the brace that closes another.
   *
   * @param {string} text Text.
   * @param {number} open Position of the opening brace.
   * @returns {number} Position, or -1 when it is never closed.
   */
  function closingBrace(text, open) {
    let depth = 0;
    for (let i = open; i < text.length; i += 1) {
      if (text[i] === '{') {
        depth += 1;
      } else if (text[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          return i;
        }
      }
    }
    return -1;
  }

  /**
   * Keeps a button's command in state and returns the command its button runs
   * instead, which says nothing about it. Only the questions stay in the
   * button, because Roll20 has to ask them when it is clicked.
   *
   * @param {string} command Command, with placeholders.
   * @param {object} values Placeholder values.
   * @returns {string} The button's command, escaped for an attribute.
   */
  function hideCommand(command, values) {
    const { parts, asks } = splitQuestions(decodeEntities(command));
    const code = newCode();
    const s = getState();
    s.hiddenButtons = [
      ...(Array.isArray(s.hiddenButtons) ? s.hiddenButtons : []),
      { code, parts: parts.map((part) => fillPlaceholders(part, values)) },
    ].slice(-MAX_HIDDEN_BUTTONS);
    const questions = asks
      .map((ask) => escapeAttr(fillPlaceholders(ask, values)).replaceAll('@', '&#64;'))
      .join(` ${ANSWER_SEPARATOR} `);
    return `${COMMAND} press ${code} ${questions}`.trim();
  }

  /**
   * Runs the command behind a hidden button.
   *
   * @param {string} text Text after "press": the button's code, then the answers.
   * @returns {boolean} False when CRL no longer has the button.
   */
  function pressButton(text) {
    const [code] = text.split(/\s/, 1);
    const buttons = getState().hiddenButtons;
    const button = Array.isArray(buttons) ? buttons.find((b) => b.code === code) : null;
    if (!button) {
      return false;
    }
    // A reference typed as an answer would be looked up with the Mod's rights.
    const answers = text
      .slice(code.length)
      .split(ANSWER_SEPARATOR)
      .map((answer) => decodeEntities(toText(answer)).replaceAll(/[@%]\{/g, ''));
    const command = button.parts.map((part, i) => (i === 0 ? part : (answers[i - 1] ?? '') + part));
    sendChat(CRL_SPEAKER, command.join(''));
    return true;
  }

  // Runs a matched listener's commands: fills in placeholders, works out who
  // to send them as, applies cooldowns and stops runaway loops.

  // Last time each listener fired, and its recent firing times for loop protection.
  const lastFired = new Map();
  const recentFires = new Map();

  /**
   * Works out the ID of the character who rolled. D&D 2024 (Beacon) rolls and
   * clicks on a legacy sheet carry it. A legacy sheet's macros and token actions
   * only give a name, which counts when it can mean one character: the only one
   * so called, or the only one the roller controls.
   *
   * @param {object} message Analysed message.
   * @returns {string} Character ID, or '' when it is not certain.
   */
  function rollerCharacterId(message) {
    if (message.characterId) {
      return message.characterId;
    }
    const named = message.character
      ? findObjs({ _type: 'character', name: message.character })
      : [];
    if (named.length === 1) {
      return named[0].id;
    }
    const own = named.filter((character) =>
      toText(character.get('controlledby')).split(',').includes(message.playerId)
    );
    return own.length === 1 ? own[0].id : '';
  }

  /**
   * Builds the values placeholders are replaced with.
   *
   * @param {object} message Analysed message.
   * @param {object} verdict Match verdict ({roll, result}).
   * @param {string} listenerName Listener name.
   * @returns {object} Placeholder values.
   */
  function buildPlaceholderValues(message, verdict, listenerName) {
    const roll = verdict.roll || message.rolls[0] || null;
    const natural = roll?.dice.find((d) => d.sides === 20) || roll?.dice[0];
    return {
      who: message.who,
      character: message.character,
      // Looked up only when a command asks for it.
      get characterid() {
        return rollerCharacterId(message);
      },
      player: message.playerName,
      // The same in every command of one trigger, so another Mod can tell its buttons belong together.
      rollid: newCode(),
      playerid: message.playerId === API_PLAYER_ID ? '' : message.playerId,
      template: message.template,
      total: roll?.total ?? '',
      natural: natural?.value ?? '',
      expression: roll?.expression ?? '',
      result: verdict.result || '',
      table: roll?.tableItems.join(', ') ?? '',
      listener: listenerName,
      fields: message.fields,
      rolls: message.rolls,
    };
  }

  /**
   * Splits an ability's commands into chat messages. Each line is a message,
   * except that lines inside an unclosed {{ }} block (a multi-line roll
   * template or ScriptCards script) stay together, as they do in a macro.
   *
   * @param {string} commands Commands.
   * @returns {string[]} Messages.
   */
  function splitCommands(commands) {
    const messages = [];
    let current = [];
    let depth = 0;
    for (const line of String(commands).split(/\r?\n/)) {
      if (current.length === 0 && !line.trim()) {
        continue;
      }
      current.push(line.trim());
      depth += (line.match(/\{\{/g) || []).length - (line.match(/\}\}/g) || []).length;
      if (depth <= 0) {
        depth = 0;
        const joiner = current[0].startsWith('!') ? '\n' : ' ';
        messages.push(current.filter(Boolean).join(joiner));
        current = [];
      }
    }
    if (current.length > 0) {
      messages.push(current.filter(Boolean).join(current[0].startsWith('!') ? '\n' : ' '));
    }
    return messages.filter(Boolean);
  }

  /**
   * Works out who a listener's commands are sent as.
   *
   * @param {string} mode 'crl' or 'roller'.
   * @param {object} message Analysed message.
   * @returns {string} sendChat speaker.
   */
  function resolveSpeaker(mode, message) {
    if (mode !== 'roller') {
      return CRL_SPEAKER;
    }
    if (message.characterId && getObj('character', message.characterId)) {
      return `character|${message.characterId}`;
    }
    for (const name of [message.character, message.who]) {
      const character = name ? findObjs({ _type: 'character', name })[0] : null;
      if (character) {
        return `character|${character.id}`;
      }
    }
    if (message.playerId && message.playerId !== 'API') {
      return `player|${message.playerId}`;
    }
    return CRL_SPEAKER;
  }

  /**
   * Returns true when a listener is still cooling down.
   *
   * @param {string} id Listener ID.
   * @param {number} cooldown Cooldown in seconds.
   * @param {number} now Current time in milliseconds.
   * @returns {boolean} True when it must wait.
   */
  function isCoolingDown(id, cooldown, now) {
    const last = lastFired.get(id);
    return cooldown > 0 && last !== undefined && now - last < cooldown * 1000;
  }

  /**
   * Records that a listener fired and reports whether it is looping.
   *
   * @param {string} id Listener ID.
   * @param {number} now Current time in milliseconds.
   * @returns {boolean} True when it has fired too often to be anything but a loop.
   */
  function recordFire(id, now) {
    lastFired.set(id, now);
    const times = (recentFires.get(id) || []).filter((time) => now - time < LOOP_WINDOW_MS);
    times.push(now);
    recentFires.set(id, times);
    return times.length > LOOP_LIMIT;
  }

  /**
   * Forgets a listener's firing history.
   *
   * @param {string} id Listener ID.
   * @returns {void}
   */
  function resetFires(id) {
    lastFired.delete(id);
    recentFires.delete(id);
  }

  /**
   * Reads who a message is whispered to.
   *
   * @param {string} text Message.
   * @returns {{to: string, body: string}|null} Target in lower case and the text, or null when it is not a whisper.
   */
  function readWhisper(text) {
    const match = /^\/w(?:hisper)?\s+(?:"([^"]*)"|(\S+))\s+/i.exec(text);
    return match
      ? { to: (match[1] ?? match[2]).toLowerCase(), body: text.slice(match[0].length).trim() }
      : null;
  }

  /**
   * Finds the whispers a GM would get twice: a listener often whispers a button
   * to the player who rolled and to the GM, who may be the same person. The
   * roller's copy is left out when a whisper to the GM says the same or has all
   * of its buttons.
   *
   * @param {string[]} messages Messages, with placeholders.
   * @param {object} values Placeholder values.
   * @returns {Set<number>} Positions of the messages to leave out.
   */
  function repeatedWhispers(messages, values) {
    const repeated = new Set();
    const roller = toText(values.player).toLowerCase();
    if (!roller || roller === 'gm' || !values.playerid || !playerIsGM(values.playerid)) {
      return repeated;
    }
    const whispers = messages.map((text) => readWhisper(fillPlaceholders(text, values)));
    const toGm = whispers.filter((w) => w?.to === 'gm');
    whispers.forEach((w, i) => {
      if (w?.to !== roller) {
        return;
      }
      const buttons = buttonCommands(w.body);
      const covered = toGm.some((gm) => {
        const gmButtons = buttonCommands(gm.body);
        return (
          gm.body === w.body || (buttons.length > 0 && buttons.every((b) => gmButtons.includes(b)))
        );
      });
      if (covered) {
        repeated.add(i);
      }
    });
    return repeated;
  }

  /**
   * Sends a listener's commands.
   *
   * @param {string} commands Commands from the listener's ability.
   * @param {string} speaker sendChat speaker.
   * @param {object} values Placeholder values.
   * @param {{style: string, hide: boolean}} [buttons] How to draw buttons (see renderMessage).
   * @returns {number} Number of messages sent.
   */
  function runCommands(commands, speaker, values, buttons) {
    const all = splitCommands(commands);
    const repeated = repeatedWhispers(all, values);
    const messages = all.filter((_, i) => !repeated.has(i));
    for (const text of messages) {
      sendChat(speaker, renderMessage(text, values, buttons));
    }
    return messages.length;
  }

  // Chat output in the house style shared by MidNiteShadow7's Mods: cards
  // with the Mod's icon in the header, one-line messages, buttons and the
  // warning and error boxes. Every message sets its own background and text
  // colour, so it reads the same in Roll20's light and dark themes.

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // A one-line message (a confirmation, a short notice): a small box with its
  // own background and text colour.
  const LINE_STYLE = [
    `border:1px solid ${COLOR_BORDER}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'border-radius:3px',
    'padding:3px 6px',
    'margin:2px 0',
    `background:${COLOR_CARD_BG_BOTTOM}`,
    `color:${COLOR_TEXT}`,
    'font-size:0.92em',
  ].join(';');

  // Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
  // button in a grid or a column of rows has the same width and height and
  // lines up with its neighbours. Each button is a one-cell table with a set
  // height, inside a cell of a fixed width: labels wrap instead of widening a
  // button (never cut short), the height is set from the longest label, worked
  // out once per card, so a wrapped label does not leave the other buttons
  // shorter, and a row made taller by its label does not stretch the button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and a button.
  const VALUE_BUTTON_PX = 90;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  // Handouts draw a frame round every table and cell, so these set border:none.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  // Matches the section headings of the Command Deck handout.
  const SECTION_LABEL_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_ACCENT}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'padding:2px 8px',
    'font-variant:small-caps',
    'font-weight:bold',
    'letter-spacing:0.05em',
    'margin:8px 0 3px 0',
  ].join(';');

  // Small print under an item or at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

  const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';

  /**
   * Draws a message's box in the text direction of the language in use. The
   * direction goes last in the style, because it has to win over a card's own
   * text-align.
   *
   * @param {string} style CSS declarations.
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function buildBox(style, html) {
    const lang = getConfig().language;
    const direction = getDirectionStyle(lang);
    const css = direction ? `${style};${direction}` : style;
    return keepCodeLtr(`<div style="${css}">${html}</div>`, lang);
  }

  /**
   * Returns the whisper target for a player, falling back to all GMs.
   *
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string} [playerId] Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function whisperTarget(playerId) {
    const player = playerId ? getObj('player', playerId) : null;
    if (!player) {
      return 'gm';
    }
    return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
  }

  /**
   * Keeps chat HTML on one line. Roll20 only whispers the first line of a
   * message and posts the rest publicly, so a stray line break would leak
   * the end of a GM card to the players.
   *
   * @param {string} html Chat HTML.
   * @returns {string} The same HTML without line breaks.
   */
  function oneLine(html) {
    return String(html).replaceAll(/\r?\n/g, ' ');
  }

  /**
   * Whispers HTML to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} html Chat HTML.
   * @returns {void}
   */
  function whisperHtml(playerId, html) {
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${oneLine(html)}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends a styled card whispered to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content.
   * @returns {void}
   */
  function whisper(playerId, title, content) {
    const body = Array.isArray(content) ? content.join('') : content;
    whisperHtml(playerId, buildCard(title, body));
  }

  /**
   * Sends a one-line message whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} html Trusted HTML.
   * @returns {void}
   */
  function whisperLine(playerId, html) {
    whisperHtml(playerId, buildLine(html));
  }

  /**
   * Sends a warning whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message Warning text.
   * @returns {void}
   */
  function whisperWarning(playerId, message) {
    const style = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
    whisperHtml(playerId, buildBox(style, escapeHtml(message)));
  }

  /**
   * Sends an error whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message What went wrong.
   * @param {string} [hint] How to fix it.
   * @returns {void}
   */
  function whisperError(playerId, message, hint) {
    const style = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;
    const hintHtml = hint
      ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
      : '';
    whisperHtml(playerId, buildBox(style, `<strong>${escapeHtml(message)}</strong>${hintHtml}`));
  }

  /**
   * Builds a styled chat card, with the Mod's icon before the title.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    const header = `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`;
    const content = `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`;
    return buildBox(CHAT_CARD_STYLE, `${header}${content}`);
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line
   * that does not need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @param {string} [extraStyle=''] More CSS, such as 'font-style:italic'.
   * @returns {string} HTML string.
   */
  function buildLine(html, extraStyle = '') {
    const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
    return buildBox(style, html);
  }

  /**
   * Describes a primary action button, for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @returns {{label: string, command: string, primary: boolean}} Button.
   */
  function buildButton(label, command) {
    return { label: String(label), command, primary: true };
  }

  /**
   * Describes a secondary action button, for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @returns {{label: string, command: string, primary: boolean}} Button.
   */
  function buildSecondaryButton(label, command) {
    return { label: String(label), command, primary: false };
  }

  /**
   * Guesses how many lines the longest label needs in a button of a given width.
   *
   * @param {Array<object|null|undefined|false|''>} buttons Buttons; empty items are skipped.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function buttonLines(buttons, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
    return Math.max(1, ...lines);
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    // CJK, Hangul and full-width forms.
    if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%≤✕@▲▼]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is
   * `room` pixels wide, wrapping between words as the browser does (and inside
   * a word that is longer than a line).
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function textLines(text, room) {
    const space = charWidth(' ');
    let lines = 1;
    let used = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
      const needed = used ? used + space + width : width;
      if (needed <= room) {
        used = needed;
      } else if (width <= room) {
        lines += used ? 1 : 0;
        used = width;
      } else {
        lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
        used = width % room;
      }
    }
    return lines;
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {{label: string, command: string, primary: boolean}} b Button.
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
      `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:break-word',
    ].join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a
    // wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeAttr(b.command)}" style="${anchor}">${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined|false|''>} buttons Buttons; empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {{widthPx?: number, lines?: number}} [layout] Width the grid has, and a
   *        height in lines for the whole card (worked out from the labels when left out).
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, layout = {}) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const lines = layout.lines || buttonLines(list, (layout.widthPx || CHAT_BODY_PX) / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};padding:0;border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} text Text (escaped).
   * @returns {string} HTML string.
   */
  function buildNote(text) {
    return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text.
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a horizontal divider.
   *
   * @returns {string} HTML string.
   */
  function buildDivider() {
    return `<hr style="${DIVIDER_STYLE}">`;
  }

  /**
   * Builds rows of a label (with an optional value under it) and a button. The
   * buttons form one column of a fixed width at the right-hand edge, so they
   * line up and share one height; long labels wrap inside the button.
   *
   * @param {{label: string, value?: string, button: object}[]} rows Label and
   *        value text (escaped here) and a button.
   * @param {{lines?: number}} [layout] Height in lines for the whole card
   *        (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const lines =
      layout.lines ||
      buttonLines(
        rows.map((row) => row.button),
        VALUE_BUTTON_PX
      );
    const body = rows.map((row) => {
      const value = row.value
        ? `<div style="color:${COLOR_TEXT}">${escapeHtml(row.value)}</div>`
        : '';
      return [
        '<tr>',
        `<td style="font-size:0.9em;vertical-align:middle;padding:0 4px 0 0;overflow-wrap:anywhere;border:none">`,
        `<div style="color:${COLOR_MUTED}">${escapeHtml(row.label)}</div>${value}</td>`,
        buttonCell(row.button, { lines, width: `${VALUE_BUTTON_PX}px` }),
        '</tr>',
      ].join('');
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  /**
   * Builds a block of monospace text, keeping line breaks. It is code, so it
   * stays left to right in every language.
   *
   * @param {string} text Text (escaped here).
   * @returns {string} HTML string.
   */
  function buildCode(text) {
    const style = `font-family:monospace;font-size:0.85em;white-space:pre-wrap;word-break:break-word;background:rgba(0,0,0,0.25);color:${COLOR_TEXT};padding:3px 5px;border-radius:3px;margin:2px 0`;
    const direction = getCodeBlockDirectionStyle(getConfig().language);
    const css = direction ? `${style};${direction}` : style;
    return `<div style="${css}">${escapeHtml(text).replaceAll(/\r?\n/g, '<br>')}</div>`;
  }

  // Journal handouts: the Help handout and the Command Deck.

  const STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#f3d48b;',
    pre: 'font-family:monospace;color:#f3d48b;background:rgba(0,0,0,0.25);padding:6px 8px;border-radius:3px;white-space:pre-wrap;margin:6px 0;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  // Makes a language button fill its cell in the Languages table's code
  // column, so every code has the same width.
  const HANDOUT_BUTTON_FILL = 'display:block;margin:0;text-align:center;';

  // Aligned buttons: the Command Deck's groups are grids of four equal columns
  // (the handout body is about 460 px wide), all one height.
  const DECK_COLUMNS = 4;
  const HANDOUT_BODY_PX = 460;

  /**
   * Builds a table.
   *
   * @param {string} lang Locale code.
   * @param {string[]} headings Column headings (escaped).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string[]} [widths] Fixed widths of the first columns (CSS lengths).
   * @returns {string} HTML string.
   */
  function table(lang, headings, rows, widths = []) {
    // After the heading's own text-align, so it wins.
    const direction = getDirectionStyle(lang);
    const width = (i) => (widths[i] ? `width:${widths[i]};` : '');
    const head = headings
      .map((h, i) => `<th style="${STYLE.th}${width(i)}${direction}">${escapeHtml(h)}</th>`)
      .join('');
    const cell = (c, i) => `<td style="${STYLE.td}${width(i)}">${c}</td>`;
    const body = rows
      .map((cells) => `<tr>${cells.map((c, i) => cell(c, i)).join('')}</tr>`)
      .join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a handout's header: the title and a line of small print under it
   * (both escaped). The Mod's icon is the handout's journal avatar, which
   * Roll20 shows above the notes, so the header does not repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML string.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds a list from a translated array.
   *
   * @param {*} items Translated value (array of strings expected).
   * @param {boolean} [ordered=false] Use a numbered list.
   * @returns {string} HTML string.
   */
  function list(items, ordered = false) {
    const tag = ordered ? 'ol' : 'ul';
    const lis = (Array.isArray(items) ? items : [])
      .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
      .join('');
    return `<${tag}>${lis}</${tag}>`;
  }

  /**
   * Builds a link.
   *
   * @param {string} url URL.
   * @param {string} label Link text.
   * @returns {string} HTML anchor.
   */
  function link(url, label) {
    return `<a href="${escapeAttr(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
  }

  /**
   * Builds a Twemoji asset URL for a locale flag. Roll20 does not draw flag
   * emoji (Windows shows them as letters), so handouts use the image instead.
   *
   * @param {string} flag Unicode regional-indicator flag.
   * @returns {string} SVG asset URL or an empty string.
   */
  function flagAssetUrl(flag) {
    const codepoints = Array.from(String(flag || '').trim())
      .map((character) => character.codePointAt(0).toString(16))
      .join('-');
    return codepoints
      ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
      : '';
  }

  /**
   * Builds an accessible flag image for a locale.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} Flag HTML, or an empty string when the locale has no flag.
   */
  function localeFlag(locale) {
    const url = flagAssetUrl(locale.flag);
    if (!url) {
      return '';
    }
    const label = escapeAttr(locale.flagLabel || locale.name);
    return `<img src="${escapeAttr(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds the first cell of a Languages table row: the flag and code as a
   * button that switches CRL to that language. The language in use is a
   * primary button; the others are secondary ones.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale code in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    const command = `${COMMAND} config language ${locale.code}`;
    return `<a href="${escapeAttr(command)}" style="${style}${HANDOUT_BUTTON_FILL}white-space:nowrap;">${localeFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds the Help handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
    const raw = (key) => tRaw(`handout.${key}`, lang);
    const code = (text) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
    const pre = (text) =>
      `<div style="${STYLE.pre}${getCodeBlockDirectionStyle(lang)}">${escapeHtml(text)}</div>`;
    const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

    const commands = [
      ['', 'menu'],
      ['new <name> [--option value …] [--commands …]', 'new'],
      ['show <name>', 'show'],
      ['edit <name> --option value …', 'edit'],
      [String.raw`edit <name> --commands line 1 \\ line 2`, 'commands'],
      ['enable <name> / disable <name>', 'enable'],
      ['up <name> / down <name>', 'move'],
      ['test <name>', 'test'],
      ['delete <name>', 'delete'],
      ['allowapi', 'allowApi'],
      ['inspect', 'inspect'],
      ['inspect off', 'inspectOff'],
      ['on / off', 'onOff'],
      ['config [setting value]', 'config'],
      ['journal', 'journal'],
      ['help', 'help'],
    ].map(([cmd, key]) => [code(`${COMMAND} ${cmd}`.trim()), escapeHtml(t(`help.${key}`, lang))]);

    const options = [
      ['--templates', 'templates'],
      ['--types', 'types'],
      ['--text', 'text'],
      ['--exclude', 'exclude'],
      ['--regex', 'regex'],
      ['--who', 'who'],
      ['--players', 'players'],
      ['--fields', 'fields'],
      ['--results', 'results'],
      ['--total', 'total'],
      ['--natural', 'natural'],
      ['--dice', 'dice'],
      ['--cooldown', 'cooldown'],
      ['--stop', 'stop'],
      ['--speaker', 'speaker'],
      ['--buttons', 'buttons'],
      ['--hide', 'hide'],
      ['--enabled', 'enabled'],
      ['--name', 'name'],
      ['--commands', 'commands'],
    ].map(([opt, key]) => [
      code(opt),
      escapeHtml(t(`handout.options.${key}`, lang, { types: MESSAGE_TYPES.join(', ') })),
    ]);

    const placeholders = [
      'who',
      'character',
      'characterid',
      'player',
      'playerid',
      'rollid',
      'template',
      'total',
      'natural',
      'result',
      'expression',
      'table',
      'listener',
    ]
      .map((name) => [code(`\${${name}}`), escapeHtml(t(`handout.placeholders.${name}`, lang))])
      .concat([[code('${field:key}'), escapeHtml(t('handout.placeholders.field', lang))]]);

    const settings = SETTING_KEYS.map((key) => [
      code(key),
      escapeHtml(t(`settings.${key}.label`, lang)),
      escapeHtml(t(`settings.${key}.desc`, lang)),
    ]);

    const legacy = [
      [
        String.raw`!crl \\create,name=N,text=T,template=a b,roll=critical \\cmd`,
        `${COMMAND} new N --text T --templates a b --results crit --commands cmd`,
      ],
      [String.raw`!crl \\edit,name=N,…`, `${COMMAND} edit N --…`],
      [String.raw`!crl \\delete,name=N`, `${COMMAND} delete N`],
      [String.raw`!crl \\config[,menu=N]`, `${COMMAND} / ${COMMAND} show N`],
      [String.raw`!crl \\set,listen=on|off`, `${COMMAND} on / ${COMMAND} off`],
    ].map(([v1, v2]) => [code(v1), code(v2)]);

    const templates = COMMON_TEMPLATES.map(({ sheet, key, names }) => [
      escapeHtml(sheet ?? t(`handout.templates.${key}`, lang)),
      names
        .split(', ')
        .map((name) => code(name))
        .join(' '),
    ]);
    const templateLinks = Object.entries(TEMPLATE_LINKS)
      .map(([key, url]) => link(url, t(`handout.templates.${key}`, lang)))
      .join(' • ');

    const locales = SUPPORTED_LOCALES.map((c) => LOCALE_DEFINITIONS.find((d) => d.code === c)).map(
      (locale) => [
        buildLocaleButton(locale, lang),
        escapeHtml(locale.name),
        escapeHtml(locale.nativeName || locale.name),
      ]
    );
    const { original, maintainer } = AUTHOR_LINKS;

    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('examples', `${list(raw('examples.points'))}${pre(raw('examples.code')?.join?.('\n') || '')}`)}
    ${section('matching', list(raw('matching.points')))}
    ${section(
      'templates',
      `${list(raw('templates.points'))}${table(lang, [t('handout.templates.colSheet', lang), t('handout.templates.colNames', lang)], templates)}
       <p style="${STYLE.p}">${h('templates.links')} ${templateLinks}</p>`
    )}
    ${section('rolls', list(raw('rolls.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${table(lang, [t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('options', `<p style="${STYLE.p}">${h('options.intro')}</p>${table(lang, [t('handout.options.colOption', lang), t('handout.options.colDesc', lang)], options)}`)}
    ${section('placeholders', `<p style="${STYLE.p}">${h('placeholders.intro')}</p>${table(lang, [t('handout.placeholders.colName', lang), t('handout.placeholders.colDesc', lang)], placeholders)}`)}
    ${section('running', list(raw('running.points')))}
    ${section('inspector', list(raw('inspector.points')))}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table(lang, [t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('storage', `<p style="${STYLE.p}">${h('storage.body', { character: STORE_CHARACTER_NAME })}</p>`)}
    ${section('upgrading', `${list(raw('upgrading.points'))}${table(lang, [t('handout.upgrading.colV1', lang), t('handout.upgrading.colV2', lang)], legacy)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')}</p><p style="${STYLE.p}">${h('languages.switch')}</p>${table(lang, [t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, ['7.5em'])}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.wiki, t('handout.credits.wiki', lang))}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Builds the Command Deck handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildDeckHtml(locale) {
    const lang = getLocale(locale);
    const tr = (key, vars) => t(key, lang, vars);
    const q = (key) => {
      const prompt = tr('prompts.' + key).replaceAll(/[|{},]/g, ' ');
      return `?{${prompt}|}`;
    };
    const btn = (key, cmd, dark = false) =>
      (dark ? buildSecondaryButton : buildButton)(
        tr('buttons.' + key),
        (COMMAND + ' ' + cmd).trim()
      );
    const groups = [
      [
        'deck.listeners',
        'deck.listenersDesc',
        [
          btn('menu', ''),
          btn('new', `new ${q('newName')}`),
          btn('edit', `show ${q('target')}`, true),
          btn('test', `test ${q('target')}`, true),
        ],
      ],
      ['deck.listening', 'deck.listeningDesc', [btn('turnOn', 'on'), btn('turnOff', 'off', true)]],
      [
        'deck.tools',
        'deck.toolsDesc',
        [
          btn('inspect', 'inspect'),
          btn('inspectOff', 'inspect off', true),
          btn('settings', 'config', true),
          btn('rebuildJournal', 'journal', true),
          btn('help', 'help', true),
        ],
      ],
    ];
    // Every group is a grid of four equal columns and one height, so the
    // buttons line up down the handout.
    const layout = {
      widthPx: HANDOUT_BODY_PX,
      lines: buttonLines(
        groups.flatMap(([, , buttons]) => buttons),
        HANDOUT_BODY_PX / DECK_COLUMNS
      ),
    };
    const group = ([titleKey, descKey, buttons]) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, layout)}`;

    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${groups.map(group).join('\n    ')}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(name, html) {
    const existing = findObjs({ _type: 'handout', name });
    const [primary, ...duplicates] = existing;
    const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
    if (!handout) {
      return;
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  /**
   * Creates or refreshes the Help and Command Deck handouts in the current language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const lang = getConfig().language;
    upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
    upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
  }

  // Version 1 command syntax, kept so existing macros, buttons and forum
  // examples still work:
  //   !crl \\create,name=Name,text=Text,template=a b,roll=critical \\cmd 1 \\cmd 2
  //   !crl \\edit,name=Name,... \\cmd    !crl \\delete,name=Name
  //   !crl \\config[,menu=Name]          !crl \\set,listen=on|off

  const ACTIONS = ['create', 'edit', 'delete', 'set', 'config'];

  /**
   * Returns true when a command uses the version 1 syntax.
   *
   * @param {string} content Message content.
   * @returns {boolean} True for "!crl \\action".
   */
  function isLegacyCommand(content) {
    return /^!crl\s+\\\\/i.test(toText(content));
  }

  /**
   * Returns true when version 1 text needs to stay a regular expression:
   * version 1 matched text as one, so anything beyond plain characters
   * (and the "##" roll placeholder) may rely on that.
   *
   * @param {string[]} terms Text terms.
   * @returns {boolean} True when regular expression mode is needed.
   */
  function needsRegex(terms) {
    return terms.some((term) => /[\\^$.|?*+()[\]{}]/.test(term.replaceAll('##', '')));
  }

  /**
   * Parses a version 1 command.
   *
   * @param {string} content Message content.
   * @returns {{action: string, name: string, menu: string, listen: string,
   *            options: object, commands: string|null}|null} Parsed command, or
   *          null when no action keyword was given.
   */
  function parseLegacyCommand(content) {
    // Pieces start at a "\\" after a space; the spaces before it are trimmed later.
    const [, details = '', ...commands] = toText(content).split(/\s\\\\/);
    const action = ACTIONS.find((a) => details.toLowerCase().startsWith(a));
    if (!action) {
      return null;
    }
    const values = {};
    for (const piece of details.slice(action.length).split(',')) {
      const match = /^\s*(name|template|text|roll|listen|menu)\s*[:=]([\s\S]+)$/i.exec(piece);
      if (match) {
        values[match[1].toLowerCase()] = match[2].trim();
      }
    }
    const options = {};
    if ('template' in values) {
      options.templates = values.template;
    }
    if ('text' in values) {
      const terms = values.text
        .split('&&')
        .map((term) => term.trim())
        .filter(Boolean);
      options.regex = needsRegex(terms) ? 'on' : 'off';
      options.text = terms.join(' && ');
    }
    if ('roll' in values) {
      options.results = values.roll;
    }
    const lines = commands.map((line) => line.trim()).filter(Boolean);
    return {
      action,
      name: values.name || '',
      menu: values.menu || '',
      listen: values.listen || '',
      options,
      commands: lines.length > 0 ? lines.join('\n') : null,
    };
  }

  // The store character: a hidden, archived character whose abilities hold each
  // listener's commands. Version 1 used the same character, so upgrading keeps
  // every command and any macro that calls %{Customizable Roll Listener|name}.

  /**
   * Returns the store character, finding or creating it as needed.
   *
   * @returns {object|null} Roll20 character.
   */
  function getStoreCharacter() {
    const s = getState();
    let character = s.characterId ? getObj('character', s.characterId) : null;
    if (!character) {
      character =
        findObjs({ _type: 'character', name: STORE_CHARACTER_NAME })[0] ||
        createObj('character', { name: STORE_CHARACTER_NAME, archived: true });
      s.characterId = character ? character.id : '';
    }
    return character || null;
  }

  /**
   * Returns the URL that opens the store character in the Journal.
   *
   * @returns {string} URL, or an empty string when there is no character.
   */
  function getStoreLink() {
    const character = getStoreCharacter();
    return character ? `https://journal.roll20.net/character/${character.id}` : '';
  }

  /**
   * Keeps the store character hidden from players and explains it in its bio.
   *
   * @returns {void}
   */
  function prepareStoreCharacter() {
    const character = getStoreCharacter();
    if (!character) {
      return;
    }
    const lang = getConfig().language;
    character.set({ inplayerjournals: '', controlledby: '' });
    character.set(
      'bio',
      `<p>${escapeHtml(t('store.bio', lang))}</p><p>${escapeHtml(t('store.bioHelp', lang))}</p>`
    );
  }

  /**
   * Returns every ability on the store character.
   *
   * @returns {object[]} Roll20 abilities.
   */
  function getStoreAbilities() {
    const character = getStoreCharacter();
    return character ? findObjs({ _type: 'ability', _characterid: character.id }) : [];
  }

  /**
   * Returns a listener's ability.
   *
   * @param {string} id Ability ID.
   * @returns {object|null} Roll20 ability.
   */
  function getAbility(id) {
    return getObj('ability', id) || null;
  }

  /**
   * Returns true when an ability belongs to the store character.
   *
   * @param {object} ability Roll20 ability.
   * @returns {boolean} True when it is a listener's ability.
   */
  function isStoreAbility(ability) {
    const id = getState().characterId;
    return Boolean(id) && ability?.get('_characterid') === id;
  }

  /**
   * Writes a listener's rules into its ability description.
   *
   * @param {string} id Ability ID.
   * @returns {void}
   */
  function mirrorRules(id) {
    const ability = getAbility(id);
    const listener = getListener(id);
    if (!ability || !listener) {
      return;
    }
    const text = serialiseRules(listener);
    if (ability.get('description') !== text) {
      ability.set('description', text);
    }
  }

  /**
   * Takes on an ability that has no listener record yet: rules stored in its
   * description (version 2, or version 1 JSON) are used; an ability without
   * rules becomes a switched-off listener so the GM can see and set it up.
   *
   * @param {object} ability Roll20 ability.
   * @returns {'upgraded'|'restored'|'adopted'} What happened.
   */
  function adoptAbility(ability) {
    const name = toText(ability.get('name'));
    const stored = parseStoredRules(ability.get('description'), name);
    if (stored) {
      putListener(ability.id, stored.rules);
    } else {
      putListener(ability.id, normaliseListener({ name, enabled: false }));
    }
    mirrorRules(ability.id);
    if (!stored) {
      return 'adopted';
    }
    return stored.version === 1 ? 'upgraded' : 'restored';
  }

  /**
   * Brings listener records and the store character's abilities into line.
   *
   * @returns {{upgraded: number, restored: number, adopted: number, removed: number}}
   *          Counts of what changed.
   */
  function syncListeners() {
    const counts = { upgraded: 0, restored: 0, adopted: 0, removed: 0 };
    const abilities = getStoreAbilities();
    const ids = new Set(abilities.map((a) => a.id));
    for (const { id } of getListeners()) {
      if (!ids.has(id)) {
        deleteListener(id);
        counts.removed++;
      }
    }
    for (const ability of abilities) {
      const listener = getListener(ability.id);
      if (listener) {
        listener.name = toText(ability.get('name'));
        mirrorRules(ability.id);
      } else {
        counts[adoptAbility(ability)]++;
      }
    }
    return counts;
  }

  /**
   * Creates the ability for a new listener.
   *
   * @param {string} name Listener name.
   * @param {string} commands Commands, one per line.
   * @returns {object|null} Roll20 ability.
   */
  function createListenerAbility(name, commands) {
    const character = getStoreCharacter();
    if (!character) {
      return null;
    }
    return (
      createObj('ability', {
        characterid: character.id,
        name,
        action: commands,
        description: '',
        istokenaction: false,
      }) || null
    );
  }

  /**
   * Returns a listener's commands.
   *
   * @param {string} id Ability ID.
   * @returns {string} Commands, one per line.
   */
  function getCommands(id) {
    return toText(getAbility(id)?.get('action'));
  }

  /**
   * Replaces a listener's commands.
   *
   * @param {string} id Ability ID.
   * @param {string} commands Commands, one per line.
   * @returns {void}
   */
  function setCommands(id, commands) {
    getAbility(id)?.set('action', commands);
  }

  /**
   * Renames a listener's ability.
   *
   * @param {string} id Ability ID.
   * @param {string} name New name.
   * @returns {void}
   */
  function renameAbility(id, name) {
    getAbility(id)?.set('name', name);
  }

  /**
   * Removes a listener's ability.
   *
   * @param {string} id Ability ID.
   * @returns {void}
   */
  function removeAbility(id) {
    getAbility(id)?.remove();
  }

  /**
   * Keeps records in step when the GM edits an ability in the Journal.
   *
   * @param {object} ability Roll20 ability.
   * @returns {void}
   */
  function handleAbilityChanged(ability) {
    if (!isStoreAbility(ability)) {
      return;
    }
    const listener = getListener(ability.id);
    if (!listener) {
      adoptAbility(ability);
      return;
    }
    const name = toText(ability.get('name'));
    const stored = parseStoredRules(ability.get('description'), name);
    if (stored?.version === 2) {
      // The GM edited the rules JSON by hand.
      putListener(ability.id, stored.rules);
    } else {
      listener.name = name;
    }
    mirrorRules(ability.id);
  }

  /**
   * Forgets a listener whose ability was deleted in the Journal.
   *
   * @param {object} ability Roll20 ability.
   * @returns {void}
   */
  function handleAbilityDestroyed(ability) {
    if (getListener(ability.id)) {
      deleteListener(ability.id);
    }
  }

  // Listens to chat: checks every message against the listeners, runs the
  // commands of those that match, and feeds the inspector.

  // Player waiting for the next chat message to be inspected.
  let inspectFor = null;

  // Callbacks registered through the public API.
  const observers = [];

  // Listeners the GM has already been told skip API commands (this session).
  const apiHinted = new Set();

  /**
   * Translates a key in the active locale.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Translated text.
   */
  function tr$2(key, vars) {
    return t(key, getConfig().language, vars);
  }

  /**
   * Sets (or clears) the player waiting for the next message to be inspected.
   *
   * @param {string|null} playerId Player ID, or null to stop.
   * @returns {void}
   */
  function setInspector(playerId) {
    inspectFor = playerId;
  }

  /**
   * Registers a callback run whenever a listener matches.
   *
   * @param {Function} fn Callback, given {listener, id, message, verdict}.
   * @returns {void}
   */
  function addObserver(fn) {
    if (typeof fn === 'function') {
      observers.push(fn);
    }
  }

  /**
   * Returns true for messages CRL sent itself: menus, and listener commands sent as CRL.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {boolean} True when the message came from CRL.
   */
  function isOwnMessage(msg) {
    return msg.playerid === 'API' && [CRL_SPEAKER, SCRIPT_NAME].includes(toText(msg.who));
  }

  /**
   * Returns the display name of the player who sent a message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {string} Display name, or an empty string.
   */
  function playerNameOf(msg) {
    const player = msg.playerid && msg.playerid !== 'API' ? getObj('player', msg.playerid) : null;
    return toText(player?.get('displayname'));
  }

  /**
   * Shortens embedded data such as a Beacon card's weapon icon
   * (src="data:image/svg+xml,…"), which can fill the inspector's limit before
   * the attributes a GM may want to match.
   *
   * @param {string} text Raw content.
   * @returns {string} Content with each quoted data: URI cut to its type.
   */
  function shortenDataUris(text) {
    const source = String(text);
    let out = '';
    let from = 0;
    for (const start of source.matchAll(/(["'])data:/gi)) {
      if (start.index < from) {
        continue;
      }
      const quote = start[1];
      const bodyStart = start.index + start[0].length;
      const end = nextQuote(source, bodyStart);
      // A data: URI ends at the same quote it started with.
      if (end < 0 || source[end] !== quote) {
        continue;
      }
      const body = source.slice(bodyStart, end);
      const typeEnd = body.search(/[,;]/);
      const type = typeEnd < 0 ? body : body.slice(0, typeEnd);
      out += `${source.slice(from, start.index)}${quote}data:${type},…${quote}`;
      from = end + 1;
    }
    return out + source.slice(from);
  }

  /**
   * Returns the position of the next single or double quote.
   *
   * @param {string} text Text.
   * @param {number} from Position to search from.
   * @returns {number} Position, or -1 when there is none.
   */
  function nextQuote(text, from) {
    const double = text.indexOf('"', from);
    const single = text.indexOf("'", from);
    if (double < 0 || single < 0) {
      return Math.max(double, single);
    }
    return Math.min(double, single);
  }

  /**
   * Shortens text for display.
   *
   * @param {string} text Text.
   * @returns {string} Text, cut to the inspector limit.
   */
  function truncate(text) {
    return text.length > INSPECT_CONTENT_LIMIT ? `${text.slice(0, INSPECT_CONTENT_LIMIT)}…` : text;
  }

  /**
   * Describes one roll for the inspector.
   *
   * @param {object} roll Roll description.
   * @returns {string} Plain text.
   */
  function describeRollLine(roll) {
    const dice = roll.dice
      .map((d) => {
        const flags = [d.crit && tr$2('inspect.crit'), d.fumble && tr$2('inspect.fumble')]
          .filter(Boolean)
          .join(', ');
        const die = d.sides ? `d${d.sides}` : '?';
        const note = flags ? ' (' + flags + ')' : '';
        return `${die}:${d.value}${note}`;
      })
      .join(' ');
    const label = roll.name ? `${roll.name}: ` : `$[[${roll.index}]] `;
    const parts = [`${label}${roll.expression || '?'} = ${roll.total ?? '?'}`];
    if (dice) {
      parts.push(`${tr$2('inspect.dice')}: ${dice}`);
    }
    if (roll.tableItems.length > 0) {
      parts.push(`${tr$2('inspect.table')}: ${roll.tableItems.join(', ')}`);
    }
    if (roll.hasTarget) {
      parts.push(tr$2('inspect.target'));
    }
    if (roll.unkept) {
      parts.push(tr$2('inspect.notKept'));
    }
    return parts.join(' • ');
  }

  /**
   * Whispers a breakdown of a message and how every listener judged it.
   *
   * @param {string} playerId Player to whisper.
   * @param {object} message Analysed message.
   * @returns {void}
   */
  function sendInspection(playerId, message) {
    const row = (label, value) =>
      `<div><span style="color:${COLOR_MUTED}">${escapeHtml(label)}:</span> ${escapeHtml(value || tr$2('values.none'))}</div>`;
    const lines = [
      row(tr$2('inspect.type'), message.type),
      row(tr$2('inspect.who'), message.who),
      row(tr$2('inspect.character'), message.character),
      row(tr$2('inspect.player'), message.playerName || (message.playerId === 'API' ? 'API' : '')),
      row(tr$2('inspect.template'), message.template),
    ];
    lines.push(row(tr$2('inspect.keys'), (message.keys || []).join(', ')));
    const fieldNames = Object.keys(message.fields);
    if (fieldNames.length > 0) {
      lines.push(
        row(
          tr$2('inspect.fields'),
          fieldNames.map((k) => `${k}=${message.fields[k].slice(0, 40)}`).join(', ')
        )
      );
    }
    lines.push(
      buildSectionLabel(tr$2('inspect.rolls')),
      message.rolls.length > 0
        ? buildCode(message.rolls.map(describeRollLine).join('\n'))
        : `<div>${escapeHtml(tr$2('values.none'))}</div>`,
      buildSectionLabel(tr$2('inspect.text')),
      buildCode(truncate(message.text)),
      buildSectionLabel(tr$2('inspect.raw')),
      buildCode(truncate(shortenDataUris(message.raw))),
      buildSectionLabel(tr$2('inspect.listeners'))
    );
    const listeners = getListeners();
    if (listeners.length === 0) {
      lines.push(`<div>${escapeHtml(tr$2('menu.noListeners'))}</div>`);
    }
    for (const { listener } of listeners) {
      const verdict = matchListener(listener, message);
      const mark = verdict.ok
        ? `<span style="color:${COLOR_SUCCESS}">✔</span>`
        : `<span style="color:${COLOR_FAILURE}">✘</span>`;
      const why = verdict.ok
        ? tr$2('inspect.matched', {
            result: verdict.result ? tr$2(`results.${verdict.result}`) : '',
          })
        : tr$2(`inspect.reasons.${verdict.reason}`);
      lines.push(
        `<div>${mark} <strong>${escapeHtml(listener.name)}</strong> — ${escapeHtml(why)}</div>`
      );
    }
    const again = buildButton(tr$2('buttons.inspect'), `${COMMAND} inspect`);
    lines.push(buildButtonGrid([again]));
    whisper(playerId, tr$2('titles.inspect'), lines);
    // Extra data (Beacon's roll objects and so on) goes in its own whisper to
    // keep each message a reasonable size.
    const extras = JSON.stringify(message.extras || {}, null, 1);
    if (extras !== '{}') {
      whisper(playerId, tr$2('inspect.extras'), buildCode(truncate(extras)));
    }
  }

  /**
   * Switches off a listener that keeps triggering, and tells the GM.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @returns {void}
   */
  function stopLoop(id, listener) {
    listener.enabled = false;
    mirrorRules(id);
    resetFires(id);
    const text = tr$2('messages.loopStopped', { name: listener.name });
    const gms = getGmPlayerIds();
    for (const gm of gms.length > 0 ? gms : [null]) {
      whisperWarning(gm, text);
    }
    log(`${SCRIPT_NAME}: ${text}`);
  }

  /**
   * Checks a chat message against every listener and runs those that match.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleChatMessage(msg) {
    if (isOwnMessage(msg)) {
      return;
    }
    const config = getConfig();
    const message = analyseMessage(msg, { playerName: playerNameOf(msg) });

    if (inspectFor) {
      const playerId = inspectFor;
      inspectFor = null;
      sendInspection(playerId, message);
    }

    if (!config.enabled || (!config.listenToMods && msg.playerid === 'API')) {
      return;
    }

    const now = Date.now();
    for (const { id, listener } of getListeners()) {
      const verdict = matchListener(listener, message);
      if (verdict.ok && !isCoolingDown(id, listener.cooldown, now)) {
        const fired = fireListener(id, listener, message, verdict, now);
        if (fired && listener.stop) {
          break;
        }
      } else if (verdict.reason === 'type') {
        hintApiCommands(id, listener, message);
      }
    }
  }

  /**
   * Tells the GM, once a session, about a listener that would have matched an
   * API command (such as "!splay fireballsound") if it checked API commands.
   * Listeners upgraded by 2.0.0 to 2.1.0 lost version 1's habit of checking
   * every message, so this points at the one-click fix, and at
   * "!crl allowapi" when more listeners skip API commands.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @returns {void}
   */
  function hintApiCommands(id, listener, message) {
    if (
      message.type !== 'api' ||
      listener.types.length > 0 ||
      apiHinted.has(id) ||
      /^!crl\b/i.test(message.text) ||
      !matchListener({ ...listener, types: ['api'] }, message).ok
    ) {
      return;
    }
    apiHinted.add(id);
    const text = escapeHtml(tr$2('messages.apiSkipped', { name: listener.name }));
    const buttons = [
      buildButton(
        tr$2('buttons.allowApi'),
        `${COMMAND} edit ${id} --types ${MESSAGE_TYPES.join(',')}`
      ),
    ];
    // Upgraded games usually have many such listeners: offer to fix them all.
    if (getListeners().filter((entry) => entry.listener.types.length === 0).length > 1) {
      buttons.push(buildButton(tr$2('buttons.allowApiAll'), `${COMMAND} allowapi`));
    }
    const gms = getGmPlayerIds();
    for (const gm of gms.length > 0 ? gms : [null]) {
      whisperLine(gm, `${text}${buildButtonGrid(buttons)}`);
    }
  }

  /**
   * Sends a listener's commands, with its own options or the settings.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @param {object} verdict Match verdict.
   * @returns {number} Number of messages sent.
   */
  function sendCommands(id, listener, message, verdict) {
    const config = getConfig();
    const pick = (value, setting) => (value === 'default' ? setting : value);
    return runCommands(
      getCommands(id),
      resolveSpeaker(pick(listener.speaker, config.speaker), message),
      buildPlaceholderValues(message, verdict, listener.name),
      {
        style: pick(listener.buttons, config.buttonStyle),
        hide: pick(listener.hide, config.hideButtonCommands ? 'on' : 'off') === 'on',
      }
    );
  }

  /**
   * Runs a matched listener's commands and tells the observers, unless it
   * keeps triggering itself, in which case it is switched off.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @param {object} message Analysed message.
   * @param {object} verdict Match verdict.
   * @param {number} now Time in milliseconds.
   * @returns {boolean} True when its commands ran.
   */
  function fireListener(id, listener, message, verdict, now) {
    if (recordFire(id, now)) {
      stopLoop(id, listener);
      return false;
    }
    sendCommands(id, listener, message, verdict);
    for (const fn of observers) {
      try {
        fn({ id, listener: { ...listener }, message, verdict });
      } catch (err) {
        log(`${SCRIPT_NAME}: observer failed: ${err?.message || err}`);
      }
    }
    return true;
  }

  /**
   * Runs a listener's commands straight away with sample values, so the GM can
   * check them without rolling.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @param {string} playerId Player who asked.
   * @returns {number} Number of messages sent.
   */
  function testListener(id, listener, playerId) {
    const player = getObj('player', playerId);
    const name = toText(player?.get('displayname')) || CRL_SPEAKER;
    const sample = {
      who: name,
      playerId,
      playerName: name,
      character: name,
      template: listener.templates[0] || '',
      fields: {},
      rolls: [
        {
          index: 0,
          expression: '1d20',
          total: 20,
          dice: [{ sides: 20, value: 20, crit: true, fumble: false, success: null }],
          tableItems: [],
          hasTarget: false,
        },
      ],
    };
    const verdict = { roll: sample.rolls[0], result: listener.results[0] || '' };
    return sendCommands(id, listener, sample, verdict);
  }

  // Chat commands (!crl ...), the chat menus, and the version 1 command syntax.

  // Option names accepted after "--", mapped to listener fields.
  const OPTION_KEYS = {
    name: 'name',
    rename: 'name',
    template: 'templates',
    templates: 'templates',
    type: 'types',
    types: 'types',
    text: 'text',
    exclude: 'exclude',
    not: 'exclude',
    regex: 'regex',
    mode: 'regex',
    who: 'who',
    character: 'who',
    characters: 'who',
    speaker: 'speaker',
    as: 'speaker',
    sendas: 'speaker',
    button: 'buttons',
    buttons: 'buttons',
    hide: 'hide',
    hidden: 'hide',
    player: 'players',
    players: 'players',
    field: 'fields',
    fields: 'fields',
    result: 'results',
    results: 'results',
    roll: 'results',
    total: 'total',
    natural: 'natural',
    nat: 'natural',
    dice: 'dice',
    die: 'dice',
    cooldown: 'cooldown',
    stop: 'stop',
    enabled: 'enabled',
  };

  // Fields shown on a listener's card, in order.
  const LISTENER_ROWS = [
    'enabled',
    'templates',
    'types',
    'text',
    'exclude',
    'regex',
    'who',
    'players',
    'fields',
    'results',
    'total',
    'natural',
    'dice',
    'cooldown',
    'stop',
    'speaker',
    'buttons',
    'hide',
  ];

  // Typed as a value, these clear a list or comparison.
  const CLEAR_VALUES = new Set(['', '-', 'clear', 'any']);

  /**
   * Translates a key in the active locale.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Translated text.
   */
  function tr$1(key, vars) {
    return t(key, getConfig().language, vars);
  }

  /**
   * Whispers a translated error with its hint.
   *
   * @param {string} playerId Player ID.
   * @param {string} key Key under `errors.` (the hint lives under `hints.`).
   * @param {object} [vars] Interpolation variables.
   * @returns {void}
   */
  function fail(playerId, key, vars) {
    const hint = t(`hints.${key}`, getConfig().language, vars);
    whisperError(playerId, tr$1(`errors.${key}`, vars), hint === `hints.${key}` ? '' : hint);
  }

  /**
   * Whispers a short translated confirmation.
   *
   * @param {string} playerId Player ID.
   * @param {string} key Key under `messages.`.
   * @param {object} [vars] Interpolation variables.
   * @returns {void}
   */
  function done(playerId, key, vars) {
    whisperLine(playerId, escapeHtml(tr$1(`messages.${key}`, vars)));
  }

  /**
   * Makes text safe inside a Roll20 ?{query}.
   *
   * @param {string} text Text.
   * @returns {string} Text without query syntax characters.
   */
  function queryText(text) {
    return String(text).replaceAll(/[|{},]/g, ' ');
  }

  /**
   * Builds a free-text Roll20 query.
   *
   * @param {string} promptKey Key under `prompts.`.
   * @returns {string} Query.
   */
  function textQuery(promptKey) {
    const prompt = queryText(tr$1(`prompts.${promptKey}`));
    return `?{${prompt}|}`;
  }

  /**
   * Builds a drop-down Roll20 query.
   *
   * @param {string} promptKey Key under `prompts.`.
   * @param {[string, string][]} options Label/value pairs.
   * @returns {string} Query.
   */
  function choiceQuery(promptKey, options) {
    const list = options.map(([label, value]) => `${queryText(label)},${value}`).join('|');
    const prompt = queryText(tr$1(`prompts.${promptKey}`));
    return `?{${prompt}|${list}}`;
  }

  // ---------------------------------------------------------------------------
  // Parsing
  // ---------------------------------------------------------------------------

  /**
   * Puts back what Roll20 processed before CRL saw the command: inline rolls
   * become their [[expression]] again, and a roll template is restored, so a
   * listener's commands can contain them.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {string} Command text.
   */
  function restoreCommandText(msg) {
    let content = toText(msg.content).replaceAll(/\$\[\[(\d+)\]\]/g, (marker, index) => {
      const expression = msg.inlinerolls?.[Number(index)]?.expression;
      return expression ? `[[${expression}]]` : marker;
    });
    const template = toText(msg.rolltemplate);
    if (template && !content.includes('&{template:')) {
      const at = content.indexOf('{{');
      if (at >= 0) {
        content = `${content.slice(0, at)}&{template:${template}} ${content.slice(at)}`;
      }
    }
    return content;
  }

  /**
   * Splits "!crl <sub> <target> --option value ... --commands rest".
   *
   * @param {string} text Text after "!crl".
   * @returns {{sub: string, target: string, options: object, commands: string|null,
   *            unknown: string[]}} Parsed parts.
   */
  function parseArguments(text) {
    let body = String(text);
    let commands = null;
    const commandsAt = /(^|\s)--(?:commands|command|do)(?=\s|$)/i.exec(body);
    if (commandsAt) {
      commands = body.slice(commandsAt.index + commandsAt[0].length).trim();
      body = body.slice(0, commandsAt.index);
    }
    const [head, ...pieces] = body.split(/(?:^|\s)--(?=[a-z])/i);
    const options = {};
    const unknown = [];
    for (const piece of pieces) {
      const text = piece.trim();
      const word = /^[a-z]+/i.exec(text)?.[0];
      if (!word) {
        continue;
      }
      const name = word.toLowerCase();
      if (Object.hasOwn(OPTION_KEYS, name)) {
        options[OPTION_KEYS[name]] = text.slice(word.length).trim();
      } else {
        unknown.push(word);
      }
    }
    const trimmed = head.trim();
    const sub = trimmed.split(/\s+/, 1)[0] || '';
    return {
      sub: sub.toLowerCase(),
      target: trimmed.slice(sub.length).trim(),
      options,
      commands,
      unknown,
    };
  }

  /**
   * Splits commands typed in chat into lines: "\\" separates lines, as in
   * version 1, and so do real line breaks.
   *
   * @param {string} text Commands text.
   * @returns {string} Commands, one per line.
   */
  function commandLines(text) {
    return String(text)
      .split(/\\\\|\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .join('\n');
  }

  /**
   * Finds a listener by ability ID or (case-insensitive) name.
   *
   * @param {string} target ID or name.
   * @returns {{id: string, listener: object}|null} Listener.
   */
  function findListener(target) {
    const text = toText(target);
    if (!text) {
      return null;
    }
    const byId = getListener(text);
    if (byId) {
      return { id: text, listener: byId };
    }
    const lower = text.toLowerCase();
    return getListeners().find(({ listener }) => listener.name.toLowerCase() === lower) || null;
  }

  /**
   * Checks a listener name.
   *
   * @param {string} name Proposed name.
   * @param {string|null} ownId The listener being renamed, if any.
   * @returns {string|null} Error key, or null when the name is fine.
   */
  function nameProblem(name, ownId) {
    if (!name) {
      return 'nameRequired';
    }
    if (
      name.length > MAX_NAME_LENGTH ||
      name.startsWith('-') ||
      name.includes('--') ||
      /[|{}\\[\]@%#?~\r\n]/.test(name)
    ) {
      return 'nameInvalid';
    }
    const lower = name.toLowerCase();
    const taken = getListeners().some(
      ({ id, listener }) => id !== ownId && listener.name.toLowerCase() === lower
    );
    return taken ? 'nameTaken' : null;
  }

  /**
   * Applies typed options to a copy of a listener.
   *
   * @param {object} base Listener rules.
   * @param {object} options Options from parseArguments.
   * @param {string|null} ownId Listener ID when editing.
   * @returns {{listener: object, errors: {key: string, vars: object}[]}} The
   *          updated copy and any problems.
   */
  function applyOptions(base, options, ownId) {
    const next = { ...base };
    const errors = [];
    const problem = (key, vars = {}) => errors.push({ key, vars });
    // In this order: text, exclude and fields are checked with the new regex mode.
    for (const apply of OPTION_STEPS) {
      apply(next, options, problem, ownId);
    }
    return { listener: normaliseListener(next), errors };
  }

  /**
   * Returns true when a typed value clears a list or comparison.
   *
   * @param {*} value Typed value.
   * @returns {boolean} True for '', '-', 'clear' and 'any'.
   */
  function isCleared(value) {
    return CLEAR_VALUES.has(toText(value).toLowerCase());
  }

  /**
   * Splits typed text into terms separated by "&&".
   *
   * @param {*} raw Typed text.
   * @returns {string[]} Terms.
   */
  function splitTerms(raw) {
    return toText(raw)
      .split('&&')
      .map((term) => term.trim())
      .filter(Boolean);
  }

  /**
   * Applies --name.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @param {string|null} ownId Listener ID when editing.
   * @returns {void}
   */
  function applyName(next, options, problem, ownId) {
    if (!('name' in options)) {
      return;
    }
    const name = toText(options.name);
    const err = nameProblem(name, ownId);
    if (err) {
      problem(err, { name, max: MAX_NAME_LENGTH });
    } else {
      next.name = name;
    }
  }

  /**
   * Applies an on/off option such as --regex, --stop or --enabled.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @param {string} key Option.
   * @returns {void}
   */
  function applySwitch(next, options, problem, key) {
    if (!(key in options)) {
      return;
    }
    const value = parseBoolean(options[key]);
    if (value === null) {
      problem('badOnOff', { option: key, value: options[key] });
    } else {
      next[key] = value;
    }
  }

  /**
   * Applies --templates.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @returns {void}
   */
  function applyTemplates(next, options) {
    if ('templates' in options) {
      next.templates = isCleared(options.templates) ? [] : splitList(options.templates);
    }
  }

  /**
   * Applies --types.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @returns {void}
   */
  function applyTypes(next, options, problem) {
    if (!('types' in options)) {
      return;
    }
    const types = isCleared(options.types) ? [] : splitList(options.types.toLowerCase());
    const bad = types.filter((type) => !MESSAGE_TYPES.includes(type));
    if (bad.length > 0) {
      problem('badType', { value: bad.join(', '), types: MESSAGE_TYPES.join(', ') });
    } else {
      next.types = types;
    }
  }

  /**
   * Applies --text or --exclude. When only --regex changed, the listener's
   * current terms are checked against the new mode.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @param {string} key 'text' or 'exclude'.
   * @returns {void}
   */
  function applyTerms(next, options, problem, key) {
    if (!(key in options)) {
      const invalid = 'regex' in options && next.regex ? findInvalidTerm(next[key]) : null;
      if (invalid) {
        problem('badRegex', invalid);
      }
      return;
    }
    const raw = toText(options[key]);
    // "any" clears --exclude, but is ordinary text for --text.
    const clear = isCleared(raw) && !(key === 'text' && raw === 'any');
    const terms = clear ? [] : splitTerms(raw);
    const invalid = next.regex ? findInvalidTerm(terms) : null;
    if (terms.length > MAX_TEXT_TERMS) {
      problem('tooManyTerms', { max: MAX_TEXT_TERMS });
    } else if (invalid) {
      problem('badRegex', invalid);
    } else {
      next[key] = terms;
    }
  }

  /**
   * Applies --fields. When only --regex changed, the listener's current
   * conditions are checked against the new mode.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @returns {void}
   */
  function applyFields(next, options, problem) {
    const report = (invalid) => problem(invalid.error ? 'badRegex' : 'badField', invalid);
    if (!('fields' in options)) {
      const invalid = 'regex' in options && next.regex ? findInvalidField(next.fields, true) : null;
      if (invalid) {
        report(invalid);
      }
      return;
    }
    const terms = isCleared(options.fields) ? [] : splitTerms(options.fields);
    const invalid = findInvalidField(terms, next.regex);
    if (terms.length > MAX_TEXT_TERMS) {
      problem('tooManyFields', { max: MAX_TEXT_TERMS });
    } else if (invalid) {
      report(invalid);
    } else {
      next.fields = terms;
    }
  }

  /**
   * Applies --who or --players (comma-separated names).
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {string} key 'who' or 'players'.
   * @returns {void}
   */
  function applyNames(next, options, key) {
    if (key in options) {
      next[key] = isCleared(options[key]) ? [] : splitList(options[key], ',');
    }
  }

  /**
   * Applies --results.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @returns {void}
   */
  function applyResults(next, options, problem) {
    if (!('results' in options)) {
      return;
    }
    const words = isCleared(options.results) ? [] : splitList(options.results.toLowerCase());
    const bad = words.filter((word) => !Object.hasOwn(RESULT_ALIASES, word));
    if (bad.length > 0) {
      problem('badResult', { value: bad.join(', ') });
    } else {
      next.results = [...new Set(words.map((word) => RESULT_ALIASES[word]))];
    }
  }

  /**
   * Applies --total or --natural.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @param {string} key 'total' or 'natural'.
   * @returns {void}
   */
  function applyComparison(next, options, problem, key) {
    if (!(key in options)) {
      return;
    }
    if (isCleared(options[key])) {
      next[key] = '';
      return;
    }
    const parsed = parseComparison(options[key]);
    if (parsed) {
      next[key] = parsed.text;
    } else {
      problem('badComparison', { option: key, value: options[key] });
    }
  }

  /**
   * Applies --dice.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @returns {void}
   */
  function applyDice(next, options, problem) {
    if (!('dice' in options)) {
      return;
    }
    const dice = parseDice(options.dice);
    if (dice === null) {
      problem('badDice', { value: options.dice });
    } else {
      next.dice = String(dice);
    }
  }

  /**
   * Applies --cooldown.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @returns {void}
   */
  function applyCooldown(next, options, problem) {
    if (!('cooldown' in options)) {
      return;
    }
    const cooldown = parseCooldown(options.cooldown);
    if (cooldown === null) {
      problem('badCooldown', { value: options.cooldown });
    } else {
      next.cooldown = cooldown;
    }
  }

  /**
   * Applies an option that takes one of a few words: --speaker, --buttons or --hide.
   *
   * @param {object} next Listener copy (changed).
   * @param {object} options Typed options.
   * @param {Function} problem Records a problem (key, vars).
   * @param {{key: string, choices: string[], error: string}} option Field, its values and the error for others.
   * @returns {void}
   */
  function applyChoice(next, options, problem, { key, choices, error }) {
    if (!(key in options)) {
      return;
    }
    const value = toText(options[key]).toLowerCase();
    if (choices.includes(value)) {
      next[key] = value;
    } else {
      problem(error, { value: options[key] });
    }
  }

  const CHOICE_OPTIONS = [
    { key: 'speaker', choices: LISTENER_SPEAKER_OPTIONS, error: 'badSpeaker' },
    { key: 'buttons', choices: LISTENER_BUTTON_OPTIONS, error: 'badButtons' },
    { key: 'hide', choices: LISTENER_HIDE_OPTIONS, error: 'badHide' },
  ];

  // Every option, in the order applyOptions applies and reports them.
  const OPTION_STEPS = [
    applyName,
    (next, options, problem) => applySwitch(next, options, problem, 'regex'),
    applyTemplates,
    applyTypes,
    (next, options, problem) => applyTerms(next, options, problem, 'text'),
    (next, options, problem) => applyTerms(next, options, problem, 'exclude'),
    applyFields,
    (next, options) => applyNames(next, options, 'who'),
    (next, options) => applyNames(next, options, 'players'),
    applyResults,
    (next, options, problem) => applyComparison(next, options, problem, 'total'),
    (next, options, problem) => applyComparison(next, options, problem, 'natural'),
    applyDice,
    applyCooldown,
    (next, options, problem) => applySwitch(next, options, problem, 'stop'),
    (next, options, problem) => applySwitch(next, options, problem, 'enabled'),
    ...CHOICE_OPTIONS.map(
      (option) => (next, options, problem) => applyChoice(next, options, problem, option)
    ),
  ];

  /**
   * Whispers every problem found in a command.
   *
   * @param {string} playerId Player ID.
   * @param {{key: string, vars: object}[]} errors Problems.
   * @returns {void}
   */
  function reportErrors(playerId, errors) {
    for (const { key, vars } of errors) {
      fail(playerId, key, vars);
    }
  }

  // ---------------------------------------------------------------------------
  // Menus
  // ---------------------------------------------------------------------------

  /**
   * Formats a listener field for display.
   *
   * @param {object} listener Listener rules.
   * @param {string} key Field.
   * @returns {string} Display text.
   */
  function formatField(listener, key) {
    const value = listener[key];
    const format = FIELD_FORMATS[key];
    if (format) {
      return format(value);
    }
    if (Array.isArray(value)) {
      return listOr(value, ', ', 'values.any');
    }
    return toText(value) || tr$1('values.any');
  }

  /**
   * Joins a list for display, or names what an empty list means.
   *
   * @param {string[]} items Items.
   * @param {string} separator Separator.
   * @param {string} emptyKey Translation key shown for an empty list.
   * @returns {string} Display text.
   */
  function listOr(items, separator, emptyKey) {
    return items.length > 0 ? items.join(separator) : tr$1(emptyKey);
  }

  /**
   * Formats a listener's die-size filter.
   *
   * @param {string} value 'auto', 'any' or a die size.
   * @returns {string} Display text.
   */
  function formatDice(value) {
    if (value === 'auto') {
      return tr$1('values.diceAuto');
    }
    return value === 'any' ? tr$1('values.diceAny') : `d${value}`;
  }

  // Display formats of the listener fields that need one.
  const FIELD_FORMATS = {
    enabled: (value) => tr$1(value ? 'values.on' : 'values.off'),
    stop: (value) => tr$1(value ? 'values.on' : 'values.off'),
    regex: (value) => tr$1(value ? 'values.regex' : 'values.plain'),
    text: (value) => listOr(value, ' && ', 'values.any'),
    fields: (value) => listOr(value, ' && ', 'values.any'),
    exclude: (value) => listOr(value, ' && ', 'values.none'),
    results: (value) =>
      listOr(
        value.map((r) => tr$1(`results.${r}`)),
        ', ',
        'values.any'
      ),
    types: (value) => listOr(value, ', ', 'values.allButApi'),
    dice: formatDice,
    cooldown: (value) =>
      value > 0 ? tr$1('values.seconds', { seconds: value }) : tr$1('values.off'),
    speaker: (value) => tr$1(`values.speaker.${value}`),
    buttons: (value) =>
      tr$1(value === 'default' ? 'values.speaker.default' : `values.buttons.${value}`),
    hide: (value) => tr$1(value === 'default' ? 'values.speaker.default' : `values.${value}`),
  };

  /**
   * Returns the command a listener card's Change button runs for a field.
   *
   * @param {string} id Listener ID.
   * @param {object} listener Listener rules.
   * @param {string} key Field.
   * @returns {string} Command.
   */
  function changeCommand(id, listener, key) {
    const edit = (option, value) => `${COMMAND} edit ${id} --${option} ${value}`;
    switch (key) {
      case 'enabled':
        return edit('enabled', listener.enabled ? 'off' : 'on');
      case 'stop':
        return edit('stop', listener.stop ? 'off' : 'on');
      case 'regex':
        return edit(
          'regex',
          choiceQuery('regex', [
            [tr$1('values.plain'), 'off'],
            [tr$1('values.regex'), 'on'],
          ])
        );
      case 'results':
        return edit(
          'results',
          choiceQuery('results', [
            [tr$1('values.any'), '-'],
            [tr$1('results.crit'), 'crit'],
            [tr$1('results.fumble'), 'fumble'],
            [tr$1('choices.critOrFumble'), 'crit fumble'],
            [tr$1('results.success'), 'success'],
            [tr$1('results.fail'), 'fail'],
          ])
        );
      case 'dice':
        return edit(
          'dice',
          choiceQuery('dice', [
            [tr$1('values.diceAuto'), 'auto'],
            [tr$1('values.diceAny'), 'any'],
            ...[20, 100, 12, 10, 8, 6, 4].map((n) => [`d${n}`, String(n)]),
          ])
        );
      case 'speaker':
        return edit(
          'speaker',
          choiceQuery(
            'speaker',
            LISTENER_SPEAKER_OPTIONS.map((value) => [tr$1(`values.speaker.${value}`), value])
          )
        );
      case 'buttons':
      case 'hide':
        return edit(
          key,
          choiceQuery(
            key,
            (key === 'hide' ? LISTENER_HIDE_OPTIONS : LISTENER_BUTTON_OPTIONS).map((value) => [
              FIELD_FORMATS[key](value),
              value,
            ])
          )
        );
      default:
        return edit(key, textQuery(key));
    }
  }

  /**
   * Whispers the main menu: global switch and the list of listeners.
   *
   * @param {string|null} playerId Player ID.
   * @returns {void}
   */
  function showMainMenu(playerId) {
    const config = getConfig();
    const toggle = buildSecondaryButton(
      tr$1(config.enabled ? 'values.on' : 'values.off'),
      `${COMMAND} ${config.enabled ? 'off' : 'on'}`
    );
    const listeners = getListeners().map(({ id, listener }) => ({
      listener,
      buttons: [
        buildSecondaryButton(tr$1('buttons.edit'), `${COMMAND} show ${id}`),
        buildSecondaryButton(
          tr$1(listener.enabled ? 'buttons.disable' : 'buttons.enable'),
          `${COMMAND} ${listener.enabled ? 'disable' : 'enable'} ${id}`
        ),
        buildSecondaryButton('▲', `${COMMAND} up ${id}`),
        buildSecondaryButton('▼', `${COMMAND} down ${id}`),
      ],
    }));
    const footer = [
      buildButton(tr$1('buttons.new'), `${COMMAND} new ${textQuery('newName')}`),
      buildButton(tr$1('buttons.inspect'), `${COMMAND} inspect`),
      buildSecondaryButton(tr$1('buttons.settings'), `${COMMAND} config`),
      buildSecondaryButton(tr$1('buttons.help'), `${COMMAND} help`),
    ];
    // One button height for the whole card.
    const layout = {
      lines: Math.max(
        buttonLines([toggle], VALUE_BUTTON_PX),
        buttonLines([...footer, ...listeners.flatMap((l) => l.buttons)], CHAT_BODY_PX / 2)
      ),
    };
    const lines = [
      buildButtonRows([{ label: tr$1('menu.listening'), button: toggle }], layout),
      buildSectionLabel(tr$1('menu.listeners')),
    ];
    if (listeners.length === 0) {
      lines.push(`<div style="color:${COLOR_MUTED}">${escapeHtml(tr$1('menu.noListeners'))}</div>`);
    }
    for (const { listener, buttons } of listeners) {
      const colour = listener.enabled ? COLOR_SUCCESS : COLOR_FAILURE;
      const label = `<span style="color:${colour}">●</span> ${escapeHtml(listener.name)}`;
      lines.push(
        `<div style="margin-top:4px;overflow-wrap:anywhere">${label}</div>`,
        buildButtonGrid(buttons, 2, layout)
      );
    }
    lines.push(buildDivider(), buildButtonGrid(footer, 2, layout));
    whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, lines);
  }

  /**
   * Whispers a listener's card.
   *
   * @param {string|null} playerId Player ID.
   * @param {string} id Listener ID.
   * @returns {void}
   */
  function showListener(playerId, id) {
    const listener = getListener(id);
    if (!listener) {
      showMainMenu(playerId);
      return;
    }
    const lines = [
      buildButtonRows(
        LISTENER_ROWS.map((key) => ({
          label: tr$1(`fields.${key}`),
          value: formatField(listener, key),
          button: buildSecondaryButton(tr$1('buttons.change'), changeCommand(id, listener, key)),
        }))
      ),
    ];
    // Roll20 silently drops very long chat messages, so the card is sent in
    // two parts: the rules, then the commands and actions.
    whisper(playerId, tr$1('titles.listener', { name: listener.name }), lines);
    lines.length = 0;
    const commands = getCommands(id);
    const link = getStoreLink();
    const commandButtons = [
      buildSecondaryButton(
        tr$1('buttons.setCommands'),
        `${COMMAND} edit ${id} --commands ${textQuery('commands')}`
      ),
      link ? buildSecondaryButton(tr$1('buttons.openJournal'), link) : '',
    ];
    const actionButtons = [
      buildButton(tr$1('buttons.test'), `${COMMAND} test ${id}`),
      buildSecondaryButton(
        tr$1('buttons.rename'),
        `${COMMAND} edit ${id} --name ${textQuery('name')}`
      ),
      buildSecondaryButton(tr$1('buttons.delete'), `${COMMAND} delete ${id}`),
      buildSecondaryButton(tr$1('buttons.back'), COMMAND),
    ];
    // One button height for the whole card.
    const layout = {
      lines: buttonLines([...commandButtons, ...actionButtons], CHAT_BODY_PX / 2),
    };
    lines.push(
      commands
        ? buildCode(commands)
        : `<div style="color:${COLOR_MUTED}">${escapeHtml(tr$1('menu.noCommands'))}</div>`,
      buildButtonGrid(commandButtons, 2, layout),
      `<div style="font-size:0.85em;color:${COLOR_MUTED}">${escapeHtml(tr$1('menu.commandsHint'))}</div>`,
      buildDivider(),
      buildButtonGrid(actionButtons, 2, layout)
    );
    whisper(playerId, tr$1('titles.listenerCommands', { name: listener.name }), lines);
  }

  /**
   * Whispers the global settings.
   *
   * @param {string|null} playerId Player ID.
   * @returns {void}
   */
  function showConfig(playerId) {
    const config = getConfig();
    const row = (key, value, command) => ({
      label: tr$1(`settings.${key}.label`),
      value,
      button: buildSecondaryButton(tr$1('buttons.change'), command),
    });
    const rows = [
      row(
        'enabled',
        tr$1(config.enabled ? 'values.on' : 'values.off'),
        `${COMMAND} config enabled ${config.enabled ? 'off' : 'on'}`
      ),
      row(
        'speaker',
        tr$1(`values.speaker.${config.speaker}`),
        `${COMMAND} config speaker ${choiceQuery(
          'speaker',
          SPEAKER_OPTIONS.map((value) => [tr$1(`values.speaker.${value}`), value])
        )}`
      ),
      row(
        'buttonStyle',
        tr$1(`values.buttons.${config.buttonStyle}`),
        `${COMMAND} config buttonStyle ${choiceQuery(
          'buttons',
          BUTTON_OPTIONS.map((value) => [tr$1(`values.buttons.${value}`), value])
        )}`
      ),
      row(
        'hideButtonCommands',
        tr$1(config.hideButtonCommands ? 'values.on' : 'values.off'),
        `${COMMAND} config hideButtonCommands ${config.hideButtonCommands ? 'off' : 'on'}`
      ),
      row(
        'listenToMods',
        tr$1(config.listenToMods ? 'values.on' : 'values.off'),
        `${COMMAND} config listenToMods ${config.listenToMods ? 'off' : 'on'}`
      ),
      row(
        'language',
        LOCALE_LABELS[config.language] || config.language,
        `${COMMAND} config language ?{${queryText(tr$1('settings.language.label'))}|${SUPPORTED_LOCALES.join('|')}}`
      ),
      row(
        'showReadyMessage',
        tr$1(config.showReadyMessage ? 'values.on' : 'values.off'),
        `${COMMAND} config showReadyMessage ${config.showReadyMessage ? 'off' : 'on'}`
      ),
    ];
    const footer = [
      buildSecondaryButton(tr$1('buttons.rebuildJournal'), `${COMMAND} journal`),
      buildSecondaryButton(tr$1('buttons.back'), COMMAND),
    ];
    // One button height for the whole card.
    const layout = {
      lines: Math.max(
        buttonLines(
          rows.map((row) => row.button),
          VALUE_BUTTON_PX
        ),
        buttonLines(footer, CHAT_BODY_PX / 2)
      ),
    };
    const lines = [buildButtonRows(rows, layout)];
    for (const key of SETTING_KEYS) {
      const label = escapeHtml(tr$1(`settings.${key}.label`));
      const desc = escapeHtml(tr$1(`settings.${key}.desc`));
      lines.push(`<div style="font-size:0.8em;color:${COLOR_MUTED}">${label}: ${desc}</div>`);
    }
    lines.push(buildDivider(), buildButtonGrid(footer, 2, layout));
    whisper(playerId, tr$1('titles.settings'), lines);
  }

  /**
   * Whispers the command reference.
   *
   * @param {string|null} playerId Player ID.
   * @returns {void}
   */
  function showHelp(playerId) {
    const rows = [
      ['', 'menu'],
      ['new <name> [--option value]', 'new'],
      ['show <name>', 'show'],
      ['edit <name> --option value', 'edit'],
      ['edit <name> --commands …', 'commands'],
      ['enable <name> / disable <name>', 'enable'],
      ['up <name> / down <name>', 'move'],
      ['test <name>', 'test'],
      ['delete <name>', 'delete'],
      ['allowapi', 'allowApi'],
      ['inspect', 'inspect'],
      ['on / off', 'onOff'],
      ['config [setting value]', 'config'],
      ['journal', 'journal'],
      ['help', 'help'],
    ];
    const lines = rows.map(([cmd, key]) => {
      const command = escapeHtml(`${COMMAND} ${cmd}`.trim());
      const text = escapeHtml(tr$1(`help.${key}`));
      return `<div><code>${command}</code><br><span style="font-size:0.9em;color:${COLOR_MUTED}">${text}</span></div>`;
    });
    lines.push(
      buildSectionLabel(tr$1('help.optionsTitle')),
      `<div style="font-size:0.9em">${escapeHtml(tr$1('help.options'))}</div>`,
      `<div style="font-size:0.9em;margin-top:3px">${escapeHtml(tr$1('help.placeholders'))}</div>`,
      `<div style="font-size:0.9em;margin-top:3px">${escapeHtml(tr$1('help.handouts', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))}</div>`
    );
    whisper(playerId, tr$1('titles.help'), lines);
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /**
   * Creates a listener.
   *
   * @param {string} playerId Player ID.
   * @param {string} name Listener name.
   * @param {object} options Options.
   * @param {string|null} commands Commands text.
   * @returns {string|null} New listener ID.
   */
  function createListener(playerId, name, options, commands) {
    const { listener, errors } = applyOptions({ ...DEFAULT_LISTENER }, { ...options, name }, null);
    if (errors.length > 0) {
      reportErrors(playerId, errors);
      return null;
    }
    const ability = createListenerAbility(listener.name, commands ? commandLines(commands) : '');
    if (!ability) {
      fail(playerId, 'noStore');
      return null;
    }
    putListener(ability.id, listener);
    mirrorRules(ability.id);
    showListener(playerId, ability.id);
    return ability.id;
  }

  /**
   * Changes a listener.
   *
   * @param {string} playerId Player ID.
   * @param {string} id Listener ID.
   * @param {object} options Options.
   * @param {string|null} commands Commands text, or null to keep them.
   * @param {boolean} [show=true] Show the listener's card afterwards.
   * @returns {boolean} True when saved.
   */
  function editListener(playerId, id, options, commands, show = true) {
    const current = getListener(id);
    const { listener, errors } = applyOptions(current, options, id);
    if (errors.length > 0) {
      reportErrors(playerId, errors);
      return false;
    }
    if (listener.name !== current.name) {
      renameAbility(id, listener.name);
    }
    if (commands !== null) {
      setCommands(id, commandLines(commands));
    }
    if (!listener.enabled || listener.cooldown !== current.cooldown) {
      resetFires(id);
    }
    putListener(id, listener);
    mirrorRules(id);
    if (show) {
      showListener(playerId, id);
    }
    return true;
  }

  /**
   * Deletes a listener and its ability.
   *
   * @param {string} id Listener ID.
   * @returns {void}
   */
  function removeListener(id) {
    removeAbility(id);
    deleteListener(id);
    resetFires(id);
  }

  /**
   * Changes a global setting from chat.
   *
   * @param {string} playerId Player ID.
   * @param {string} key Setting key as typed.
   * @param {string} value Value.
   * @returns {void}
   */
  function changeConfig(playerId, key, value) {
    const setting = SETTING_KEYS.find((name) => name.toLowerCase() === key.toLowerCase());
    if (!setting) {
      fail(playerId, 'badSetting', { key, keys: SETTING_KEYS.join(', ') });
      return;
    }
    if (!value && setting === 'language') {
      whisper(
        playerId,
        tr$1('titles.languages'),
        buildButtonGrid(
          SUPPORTED_LOCALES.map((code) =>
            buildSecondaryButton(LOCALE_LABELS[code], `${COMMAND} config language ${code}`)
          ),
          // One column: every language name fits on one line, so the buttons stay short.
          1
        )
      );
      return;
    }
    if (!setConfigValue(setting, value)) {
      fail(playerId, 'badSettingValue', { key: setting, value });
      return;
    }
    if (setting === 'language') {
      installHandouts();
      prepareStoreCharacter();
    }
    showConfig(playerId);
  }

  /**
   * Runs a version 1 command.
   *
   * @param {string} playerId Player ID.
   * @param {string} content Restored command text.
   * @returns {void}
   */
  function routeLegacy(playerId, content) {
    const parsed = parseLegacyCommand(content);
    const handler = parsed ? LEGACY_HANDLERS.get(parsed.action) : null;
    if (handler) {
      handler(playerId, parsed, findListener(parsed.name));
    } else {
      showHelp(playerId);
    }
  }

  // Version 1 actions: (playerId, parsed command, listener it names or null).
  const LEGACY_HANDLERS = new Map([
    [
      'create',
      (playerId, parsed, found) => {
        if (!parsed.name) {
          fail(playerId, 'nameRequired');
        } else if (found) {
          fail(playerId, 'nameTaken', { name: parsed.name });
        } else {
          // Version 1 checked every message, API commands included.
          const options = { types: MESSAGE_TYPES.join(','), ...parsed.options };
          createListener(playerId, parsed.name, options, parsed.commands);
        }
      },
    ],
    [
      'edit',
      (playerId, parsed, found) => {
        if (found) {
          editListener(playerId, found.id, parsed.options, parsed.commands);
        } else {
          fail(playerId, 'notFound', { name: parsed.name });
        }
      },
    ],
    [
      'delete',
      (playerId, parsed, found) => {
        if (found) {
          removeListener(found.id);
          showMainMenu(playerId);
        } else {
          fail(playerId, 'notFound', { name: parsed.name });
        }
      },
    ],
    [
      'config',
      (playerId, parsed) => {
        const menu = findListener(parsed.menu);
        if (menu) {
          showListener(playerId, menu.id);
        } else {
          showMainMenu(playerId);
        }
      },
    ],
    [
      'set',
      (playerId, parsed) => {
        const value = parseBoolean(parsed.listen);
        if (value !== null) {
          setConfigValue('enabled', value);
        }
        showMainMenu(playerId);
      },
    ],
  ]);

  /**
   * Runs a "!crl" command.
   *
   * @param {string} playerId Player ID.
   * @param {string} content Restored command text.
   * @returns {void}
   */
  function routeCommand(playerId, content) {
    const args = parseArguments(content.slice(COMMAND.length));
    if (args.unknown.length > 0) {
      fail(playerId, 'badOption', { option: args.unknown.join(', --') });
      return;
    }
    // "delete <name> confirm" is the second step of deleting.
    const confirm = DELETE_COMMANDS.has(args.sub) ? /\sconfirm$/i.exec(args.target) : null;
    args.confirmed = Boolean(confirm);
    if (confirm) {
      args.target = args.target.slice(0, confirm.index).trimEnd();
    }
    const handler = COMMAND_HANDLERS.get(args.sub);
    if (!handler) {
      fail(playerId, 'unknownCommand', { command: args.sub });
      return;
    }
    let found = null;
    if (NEEDS_LISTENER.has(args.sub)) {
      found = findListener(args.target);
      if (!found) {
        fail(playerId, args.target ? 'notFound' : 'nameRequired', { name: args.target });
        return;
      }
    }
    handler(playerId, args, found);
  }

  // Commands that delete a listener, and every command that names one.
  const DELETE_COMMANDS = new Set(['delete', 'remove']);
  const NEEDS_LISTENER = new Set([
    'show',
    'view',
    'edit',
    'set',
    'delete',
    'remove',
    'enable',
    'disable',
    'toggle',
    'up',
    'down',
    'test',
  ]);

  /**
   * "!crl edit <name>": changes a listener, or shows its card when nothing
   * was given to change.
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @param {{id: string, listener: object}} found Listener.
   * @returns {void}
   */
  function commandEdit(playerId, args, found) {
    const hasOptions = Object.keys(args.options).length > 0 || args.commands !== null;
    if (hasOptions) {
      editListener(playerId, found.id, args.options, args.commands);
    } else {
      showListener(playerId, found.id);
    }
  }

  /**
   * "!crl test <name>": runs a listener's commands with sample values.
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @param {{id: string, listener: object}} found Listener.
   * @returns {void}
   */
  function commandTest(playerId, args, found) {
    const sent = testListener(found.id, found.listener, playerId);
    if (sent === 0) {
      whisperWarning(playerId, tr$1('messages.noCommands', { name: found.listener.name }));
    } else {
      done(playerId, 'tested', { name: found.listener.name, count: sent });
    }
  }

  /**
   * "!crl delete <name>": asks first, then deletes on "confirm".
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @param {{id: string, listener: object}} found Listener.
   * @returns {void}
   */
  function commandDelete(playerId, args, found) {
    if (!args.confirmed) {
      const question = escapeHtml(tr$1('messages.confirmDelete', { name: found.listener.name }));
      const yes = buildButton(
        tr$1('buttons.confirmDelete'),
        `${COMMAND} delete ${found.id} confirm`
      );
      const back = buildSecondaryButton(tr$1('buttons.back'), `${COMMAND} show ${found.id}`);
      whisper(playerId, tr$1('titles.confirm'), [
        `<div>${question}</div>`,
        buildButtonGrid([yes, back]),
      ]);
      return;
    }
    removeListener(found.id);
    done(playerId, 'deleted', { name: found.listener.name });
    showMainMenu(playerId);
  }

  /**
   * "!crl inspect [off]": inspects the next chat message, or stops waiting.
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @returns {void}
   */
  function commandInspect(playerId, args) {
    if (/^(off|stop|cancel)$/i.test(args.target)) {
      setInspector(null);
      done(playerId, 'inspectOff');
    } else {
      setInspector(playerId);
      done(playerId, 'inspectOn');
    }
  }

  /**
   * "!crl config [setting value]": shows or changes the settings.
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @returns {void}
   */
  function commandConfig(playerId, args) {
    const [key = '', ...value] = args.target.split(/\s+/).filter(Boolean);
    if (key) {
      changeConfig(playerId, key, value.join(' '));
    } else {
      showConfig(playerId);
    }
  }

  /**
   * "!crl allowapi [confirm]": lets every listener that skips API commands
   * check them, as version 1 listeners did. Asks first, naming the listeners,
   * because listeners made in version 2 skip API commands too.
   *
   * @param {string} playerId Player ID.
   * @param {object} args Parsed arguments.
   * @returns {void}
   */
  function commandAllowApi(playerId, args) {
    const skipping = getListeners().filter(({ listener }) => listener.types.length === 0);
    if (skipping.length === 0) {
      done(playerId, 'allowApiNone');
      return;
    }
    if (!/^confirm$/i.test(args.target)) {
      const names = skipping.map(({ listener }) => `"${listener.name}"`).join(', ');
      const question = escapeHtml(
        tr$1('messages.confirmAllowApi', { count: skipping.length, names })
      );
      const yes = buildButton(tr$1('buttons.confirmAllowApi'), `${COMMAND} allowapi confirm`);
      const back = buildSecondaryButton(tr$1('buttons.back'), COMMAND);
      whisper(playerId, tr$1('titles.confirm'), [
        `<div>${question}</div>`,
        buildButtonGrid([yes, back]),
      ]);
      return;
    }
    const types = MESSAGE_TYPES.join(',');
    const changed = skipping.filter(({ id }) => editListener(playerId, id, { types }, null, false));
    done(playerId, 'allowApiDone', { count: changed.length });
    showMainMenu(playerId);
  }

  /**
   * "!crl journal": rebuilds the handouts and the store character.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function commandJournal(playerId) {
    installHandouts();
    prepareStoreCharacter();
    done(playerId, 'journalRebuilt', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME });
  }

  const showMenuCommand = (playerId) => showMainMenu(playerId);
  const newCommand = (playerId, args) =>
    createListener(playerId, args.target, args.options, args.commands);
  const showCommand = (playerId, args, found) => showListener(playerId, found.id);
  const enableCommand = (playerId, args, found) => {
    editListener(
      playerId,
      found.id,
      { enabled: args.sub === 'enable' ? 'on' : 'off' },
      null,
      false
    );
    showMainMenu(playerId);
  };
  const toggleCommand = (playerId, args, found) =>
    editListener(playerId, found.id, { enabled: found.listener.enabled ? 'off' : 'on' }, null);
  const moveCommand = (playerId, args, found) => {
    moveListener(found.id, args.sub === 'up' ? -1 : 1);
    showMainMenu(playerId);
  };
  const onOffCommand = (playerId, args) => {
    setConfigValue('enabled', args.sub);
    showMainMenu(playerId);
  };

  // "!crl <sub>" handlers: (playerId, parsed arguments, listener or null).
  const COMMAND_HANDLERS = new Map([
    ['', showMenuCommand],
    ['menu', showMenuCommand],
    ['list', showMenuCommand],
    ['help', (playerId) => showHelp(playerId)],
    ['new', newCommand],
    ['create', newCommand],
    ['add', newCommand],
    ['show', showCommand],
    ['view', showCommand],
    ['edit', commandEdit],
    ['set', commandEdit],
    ['enable', enableCommand],
    ['disable', enableCommand],
    ['toggle', toggleCommand],
    ['up', moveCommand],
    ['down', moveCommand],
    ['test', commandTest],
    ['delete', commandDelete],
    ['remove', commandDelete],
    ['inspect', commandInspect],
    ['on', onOffCommand],
    ['off', onOffCommand],
    ['config', commandConfig],
    ['settings', commandConfig],
    ['journal', commandJournal],
    ['allowapi', commandAllowApi],
    ['handouts', commandJournal],
  ]);

  /**
   * Handles "!crl" chat commands.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {boolean} True when the message was a CRL command.
   */
  function handleCommand(msg) {
    if (msg.type !== 'api') {
      return false;
    }
    const content = toText(msg.content);
    if (!/^!crl(?:\s|$)/i.test(content)) {
      return false;
    }
    // Hidden buttons are for whoever was sent one, players included.
    const press = /^!crl\s+press(?:\s+|$)/i.exec(content);
    if (press) {
      const text = restoreCommandText({ ...msg, content }).slice(press[0].length);
      if (!pressButton(text)) {
        fail(msg.playerid, 'buttonGone', { count: MAX_HIDDEN_BUTTONS });
      }
      return true;
    }
    // Commands sent by other Mods (ScriptCards, macros run by the API) come from
    // the player "API". Replies to them go to the GM.
    if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
      fail(msg.playerid, 'gmOnly');
      return true;
    }
    try {
      const restored = restoreCommandText(msg);
      if (isLegacyCommand(restored)) {
        routeLegacy(msg.playerid, restored);
      } else {
        routeCommand(msg.playerid, restored);
      }
    } catch (err) {
      log(`${SCRIPT_NAME} ERROR: ${err?.message || err}`);
      if (err?.stack) {
        log(err.stack);
      }
      fail(msg.playerid, 'unexpected', { message: err?.message || String(err) });
    }
    return true;
  }

  // The welcome card (first install), the ready card (each sandbox start, when
  // the GM turns on "Show the ready message at load") and the start-up notices.
  // House pattern shared by MidNiteShadow7's Mods: the ready card is off by
  // default and has Menu, Help, Settings and Hide-at-load buttons.

  /**
   * Translates a key in the active locale.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Translated text.
   */
  function tr(key, vars) {
    return t(key, getConfig().language, vars);
  }

  /**
   * Translates a key and turns its **bold** parts into <strong>.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} HTML.
   */
  function rich(key, vars) {
    return escapeHtml(tr(key, vars)).replaceAll(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>');
  }

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @returns {string} HTML anchor.
   */
  function helpButton() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    const target = handout ? `https://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
    return buildSecondaryButton(tr('buttons.help'), target);
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody() {
    const parts = [`<div>${rich('ready.body', { version: SCRIPT_VERSION })}</div>`];
    if (!getConfig().enabled) {
      parts.push(buildNote(tr('messages.listeningOff')));
    }
    parts.push(
      buildNote(tr('messages.readyHint', { count: getListeners().length })),
      buildButtonGrid([
        buildButton(tr('buttons.menu'), COMMAND),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} config`),
        buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} config showReadyMessage off`),
      ])
    );
    return parts;
  }

  /**
   * Builds the welcome card's body (first install only).
   *
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody() {
    return [
      `<div>${rich('welcome.body', { version: SCRIPT_VERSION, button: tr('buttons.new') })}</div>`,
      buildButtonGrid([
        buildButton(tr('buttons.menu'), COMMAND),
        buildButton(tr('buttons.new'), `${COMMAND} new ${textQuery('newName')}`),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} config`),
      ]),
      buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
    ];
  }

  /**
   * Lists what start-up changed that the GM should know about: listeners
   * upgraded from version 1, restored from their abilities, adopted or removed.
   *
   * @param {{upgraded: number, restored: number, adopted: number, removed: number}} counts
   *        What syncListeners did.
   * @param {number|null} migratedFrom 1 when a version 1 install was upgraded.
   * @returns {string[]} One-line messages (HTML).
   */
  function buildStartNotices(counts, migratedFrom) {
    const notices = [];
    if (migratedFrom === 1 || counts.upgraded > 0) {
      notices.push(['messages.upgraded', counts.upgraded]);
    }
    for (const key of ['restored', 'adopted', 'removed']) {
      if (counts[key] > 0) {
        notices.push([`messages.${key}`, counts[key]]);
      }
    }
    return notices.map(([key, count]) => buildLine(escapeHtml(tr(key, { count }))));
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Start-up notices go on that card, or on a card of their
   * own when neither is shown. Call once from the ready handler, after the
   * handouts are made (so the Help button can open the Help handout).
   *
   * @param {object} counts What syncListeners did.
   * @param {number|null} migratedFrom 1 when a version 1 install was upgraded.
   * @returns {'welcome'|'ready'|'notices'|''} Which card was sent.
   */
  function sendStartMessage(counts, migratedFrom) {
    const s = getState();
    const notices = buildStartNotices(counts, migratedFrom);
    if (!s.notices.installed) {
      s.notices.installed = true;
      whisper(null, SCRIPT_NAME, [...buildWelcomeBody(), ...notices]);
      return 'welcome';
    }
    if (getConfig().showReadyMessage) {
      whisper(null, SCRIPT_NAME, [...buildReadyBody(), ...notices]);
      return 'ready';
    }
    if (notices.length > 0) {
      whisper(null, SCRIPT_NAME, notices);
      return 'notices';
    }
    return '';
  }

  let ready = false;

  /**
   * Runs a handler, logging instead of crashing the sandbox on errors.
   *
   * @param {string} label Handler name for the log.
   * @param {Function} fn Handler.
   * @returns {Function} Wrapped handler.
   */
  function guarded(label, fn) {
    return (...args) => {
      if (!ready) {
        return;
      }
      try {
        fn(...args);
      } catch (err) {
        log(`${SCRIPT_NAME} ERROR in ${label}: ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
      }
    };
  }

  /**
   * Handles every chat message: CRL commands first, then the listeners.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleChat(msg) {
    if (!handleCommand(msg)) {
      handleChatMessage(msg);
    }
  }

  /**
   * Publishes the API other mods can call.
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.CRL = Object.freeze({
      version: SCRIPT_VERSION,
      /**
       * Describes a chat message the way listeners see it.
       *
       * @param {object} msg Roll20 chat message.
       * @returns {object} Message description.
       */
      analyse(msg) {
        return analyseMessage(msg);
      },
      /**
       * Returns the names of the listeners a chat message would trigger.
       *
       * @param {object} msg Roll20 chat message.
       * @returns {string[]} Listener names.
       */
      matches(msg) {
        const message = analyseMessage(msg);
        return getListeners()
          .filter(({ listener }) => matchListener(listener, message).ok)
          .map(({ listener }) => listener.name);
      },
      /**
       * Registers a callback run whenever a listener matches.
       *
       * @param {Function} fn Callback, given {id, listener, message, verdict}.
       * @returns {void}
       */
      onMatch(fn) {
        addObserver(fn);
      },
    });
  }

  /**
   * Startup: migrate state, take on the store character, install handouts and
   * greet the GM (welcome card on first install, ready card when the GM has
   * turned it on, and any start-up notices).
   *
   * @returns {void}
   */
  function checkInstall() {
    const migratedFrom = initialiseState();
    applyGlobalConfig();
    prepareStoreCharacter();
    const counts = syncListeners();
    installHandouts();
    publishApi();
    ready = true;

    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

    sendStartMessage(counts, migratedFrom);
    if (migratedFrom === 1 || counts.upgraded > 0) {
      showMainMenu(null);
    }
  }

  /**
   * Registers all Roll20 event handlers.
   *
   * @returns {void}
   */
  function registerEventHandlers() {
    on('ready', () => {
      try {
        checkInstall();
      } catch (err) {
        log(`${SCRIPT_NAME} ERROR during startup: ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
      }
    });
    on('chat:message', guarded('chat:message', handleChat));
    on('add:ability', guarded('add:ability', handleAbilityChanged));
    on('change:ability', guarded('change:ability', handleAbilityChanged));
    on('destroy:ability', guarded('destroy:ability', handleAbilityDestroyed));
  }

  registerEventHandlers();
})();
