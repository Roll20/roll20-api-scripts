// The template format (TEMPLATE_FORMAT.md): finding and replacing %%…%%
// placeholders, and swapping a hand-typed row's references for placeholders.
// Pure text work: nothing here touches Roll20.

// %%word%% or %%word:body%%. The word must start straight after %%, so
// "%NEWLINE%%%row%%" is read as %NEWLINE% followed by %%row%%.
const PLACEHOLDER = /%%([a-z]+)(?::([^%]*))?%%/gi;
const SIMPLE = new Set(['row', 'name', 'character', 'characterid']);
const BAD_LABEL = /[%|{},]/;

/**
 * @typedef {object} Placeholder
 * @property {'row'|'name'|'character'|'characterid'|'ask'|'pick'|'attr'|'field'|'calc'} kind What it is.
 * @property {string} [label] ask: the label.
 * @property {string[]} [options] ask: the options (one is a starting value, more a list).
 * @property {string} [key] pick: "section" or "section#tag".
 * @property {string} [section] pick: the section.
 * @property {string} [field] pick: the field to read, when the value is wanted and not the ID.
 * @property {string} [attr] attr: the attribute of the target character.
 * @property {string} [name] field: the field of the new row itself.
 * @property {'current'|'max'} [which] attr: which value.
 * @property {object} [tree] calc: the calculation, read into a tree.
 */

// --- Calculations: %%calc:…%% -------------------------------------------

const CALC_FUNCTIONS = {
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
};
// The kinds of token in a calculation, tried in this order at each position.
const CALC_TOKENS = [
  [/(\d+(?:\.\d+)?|\.\d+)/y, (m) => ({ type: 'num', value: Number(m[1]) })],
  [
    /@\{([^}|]+)(?:\|(max))?\}/iy,
    (m) => ({ type: 'ref', name: m[1].trim(), which: m[2] ? 'max' : 'current' }),
  ],
  [/([a-z_]\w*)/iy, (m) => ({ type: 'id', value: m[1] })],
  [/(<=|>=|==|!=|[-+*/(),<>])/y, (m) => ({ type: 'op', value: m[1] })],
];
const CALC_SPACE = /\s+/y;
// Comparisons give 1 or 0.
const CALC_OPERATORS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => {
    if (b === 0) {
      throw new Error('cannot divide by zero');
    }
    return a / b;
  },
  '<': (a, b) => Number(a < b),
  '>': (a, b) => Number(a > b),
  '<=': (a, b) => Number(a <= b),
  '>=': (a, b) => Number(a >= b),
  '==': (a, b) => Number(a === b),
  '!=': (a, b) => Number(a !== b),
};
// How many times a value that is itself one reference is followed.
const CALC_FOLLOW = 5;
// A plain number, as text.
const PLAIN_NUMBER = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;

/**
 * Reads the token that starts at a position.
 *
 * @param {string} source The calculation.
 * @param {number} at Where the token starts.
 * @returns {{token: object, end: number}|null} The token and where it ends, or null.
 */
function readCalcToken(source, at) {
  for (const [re, make] of CALC_TOKENS) {
    re.lastIndex = at;
    const m = re.exec(source);
    if (m) {
      return { token: make(m), end: re.lastIndex };
    }
  }
  return null;
}

/**
 * Splits a calculation into tokens.
 *
 * @param {string} source The calculation.
 * @returns {object[]|null} The tokens, or null when some text is not a token.
 */
function tokenizeCalc(source) {
  const tokens = [];
  let at = 0;
  while (at < source.length) {
    CALC_SPACE.lastIndex = at;
    if (CALC_SPACE.exec(source)) {
      at = CALC_SPACE.lastIndex;
      continue;
    }
    const read = readCalcToken(source, at);
    if (!read) {
      return null;
    }
    tokens.push(read.token);
    at = read.end;
  }
  return tokens;
}

/**
 * A recursive-descent reader over calculation tokens.
 */
class CalcParser {
  /**
   * @param {object[]} tokens The tokens.
   */
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  fail() {
    throw new Error('syntax');
  }

  take(value) {
    const token = this.tokens[this.pos];
    if (token?.type === 'op' && token.value === value) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  expect(value) {
    if (!this.take(value)) {
      this.fail();
    }
  }

  binary(next, ops) {
    let left = next();
    while (this.tokens[this.pos]?.type === 'op' && ops.includes(this.tokens[this.pos].value)) {
      const op = this.tokens[this.pos].value;
      this.pos += 1;
      left = { op, left, right: next() };
    }
    return left;
  }

  comparison() {
    return this.binary(() => this.sum(), ['<', '>', '<=', '>=', '==', '!=']);
  }

  sum() {
    return this.binary(() => this.product(), ['+', '-']);
  }

  product() {
    return this.binary(() => this.primary(), ['*', '/']);
  }

  // A name is a function only when a bracket follows; otherwise it is a reference.
  nameOrCall(name) {
    const fn = name.toLowerCase();
    if (!Object.hasOwn(CALC_FUNCTIONS, fn) || !this.take('(')) {
      return { ref: name, which: 'current' };
    }
    const args = [];
    do {
      args.push(this.comparison());
    } while (this.take(','));
    this.expect(')');
    return { fn, args };
  }

  primary() {
    const token = this.tokens[this.pos];
    if (!token) {
      return this.fail();
    }
    this.pos += 1;
    switch (token.type) {
      case 'num':
        return { num: token.value };
      case 'ref':
        return { ref: token.name, which: token.which };
      case 'id':
        return this.nameOrCall(token.value);
      default:
        return this.operator(token.value);
    }
  }

  operator(value) {
    if (value === '(') {
      const inner = this.comparison();
      this.expect(')');
      return inner;
    }
    if (value === '-') {
      return { op: '*', left: { num: -1 }, right: this.primary() };
    }
    if (value === '+') {
      return this.primary();
    }
    return this.fail();
  }
}

/**
 * Reads a calculation into a tree. Numbers, + - * /, brackets, comparisons
 * (which give 1 or 0), the functions floor, ceil, round, abs, min and max, and
 * references: @{name}, @{name|max}, or a bare name, which can be typed in a
 * chat command where Roll20 would try to fill in @{name} itself.
 *
 * @param {string} text The calculation.
 * @returns {object|null} The tree, or null when the text is not a calculation.
 */
export function parseCalc(text) {
  const tokens = tokenizeCalc(String(text ?? ''));
  if (!tokens) {
    return null;
  }
  const parser = new CalcParser(tokens);
  try {
    const tree = parser.comparison();
    return parser.pos === tokens.length ? tree : null;
  } catch {
    // A parse error means the calculation is not valid: the caller reports it.
    return null;
  }
}

/**
 * Turns a looked-up value into a number. Nothing and an empty value count as
 * 0. A value that is itself one @{reference} is followed.
 *
 * @param {string} name The name looked up.
 * @param {'current'|'max'} which Which value.
 * @param {(name: string, which: string) => string|undefined} lookup Finds a value.
 * @returns {number} The number.
 */
function calcNumber(name, which, lookup) {
  let value = lookup(name, which);
  for (let i = 0; i < CALC_FOLLOW; i += 1) {
    const text = String(value ?? '').trim();
    if (text === '') {
      return 0;
    }
    if (PLAIN_NUMBER.test(text)) {
      return Number(text);
    }
    const again = /^@\{([^}|]+)(?:\|(max))?\}$/.exec(text);
    if (!again) {
      break;
    }
    value = lookup(again[1].trim(), again[2] ? 'max' : 'current');
  }
  throw new Error(`"${name}" is not a number`);
}

/**
 * Works out a calculation tree.
 *
 * @param {object} tree Tree from parseCalc.
 * @param {(name: string, which: string) => string|undefined} lookup Finds the value of a reference.
 * @returns {number} The result.
 */
export function evaluateCalc(tree, lookup) {
  if ('num' in tree) {
    return tree.num;
  }
  if ('ref' in tree) {
    return calcNumber(tree.ref, tree.which, lookup);
  }
  if ('fn' in tree) {
    return CALC_FUNCTIONS[tree.fn](...tree.args.map((arg) => evaluateCalc(arg, lookup)));
  }
  return CALC_OPERATORS[tree.op](evaluateCalc(tree.left, lookup), evaluateCalc(tree.right, lookup));
}

/**
 * Writes a calculated number as text: whole numbers plainly, others to four places.
 *
 * @param {number} value The number.
 * @returns {string} Text.
 */
function calcText(value) {
  return String(Number.isInteger(value) ? value : Math.round(value * 1e4) / 1e4);
}

/**
 * Reads one placeholder.
 *
 * @param {string} word The word after %%.
 * @param {string|undefined} body The text after the colon.
 * @returns {Placeholder|null} What it is, or null when it is not a placeholder.
 */
export function readPlaceholder(word, body) {
  const kind = word.toLowerCase();
  if (SIMPLE.has(kind)) {
    return body === undefined ? { kind } : null;
  }
  if (body === undefined || !Object.hasOwn(PLACEHOLDER_READERS, kind)) {
    return null;
  }
  return PLACEHOLDER_READERS[kind](body);
}

/**
 * Splits a placeholder body at its bars, checking the part before the first.
 *
 * @param {string} body The text after the colon.
 * @returns {{first: string, rest: string[]}|null} The parts, or null when the first is not a label.
 */
function labelParts(body) {
  const [head, ...rest] = body.split('|');
  const first = head.trim();
  return !first || BAD_LABEL.test(first) ? null : { first, rest };
}

/**
 * Reads the body of %%attr:name%% or %%attr:name|max%%.
 *
 * @param {string} body The text after the colon.
 * @returns {Placeholder|null} The placeholder.
 */
function readAttrPlaceholder(body) {
  const parts = body.trim().split('|');
  const attr = parts[0].trim();
  if (!attr || /[{}]/.test(attr) || parts.length > 2) {
    return null;
  }
  if (parts.length === 2 && parts[1].trim().toLowerCase() !== 'max') {
    return null;
  }
  return { kind: 'attr', attr, which: parts.length === 2 ? 'max' : 'current' };
}

/**
 * Reads the body of %%pick:section%%, %%pick:section#tag%% or %%pick:section|field%%.
 *
 * @param {string} body The text after the colon.
 * @returns {Placeholder|null} The placeholder.
 */
function readPickPlaceholder(body) {
  const parts = labelParts(body);
  if (!parts) {
    return null;
  }
  const { first, rest } = parts;
  const field = (rest[0] || '').trim();
  if (rest.length > 1 || !/^[^_#\s]+(#\w+)?$/.test(first) || (rest.length === 1 && !field)) {
    return null;
  }
  const [section, tag] = first.split('#');
  const key = tag ? `${section.toLowerCase()}#${tag}` : section.toLowerCase();
  return { kind: 'pick', key, section, field };
}

// Readers for placeholders that need a body, by kind.
const PLACEHOLDER_READERS = {
  calc: (body) => {
    const tree = parseCalc(body);
    return tree ? { kind: 'calc', tree } : null;
  },
  field: (body) => {
    const name = body.trim();
    return /^[\w-]+$/.test(name) ? { kind: 'field', name } : null;
  },
  attr: readAttrPlaceholder,
  ask: (body) => {
    const parts = labelParts(body);
    return parts ? { kind: 'ask', label: parts.first, options: parts.rest } : null;
  },
  pick: readPickPlaceholder,
};

/**
 * Lists what a set of values asks for.
 *
 * @param {string[]} values Field values, in order.
 * @returns {{asks: {label: string, options: string[]}[], picks: {key: string, section: string}[], unknown: string[]}} What is needed and what was not understood.
 */
export function scanValues(values) {
  const asks = new Map();
  const picks = new Map();
  const unknown = new Set();
  for (const value of values) {
    for (const m of String(value ?? '').matchAll(PLACEHOLDER)) {
      const found = readPlaceholder(m[1], m[2]);
      if (!found) {
        unknown.add(m[0]);
      } else if (found.kind === 'ask') {
        // The first use of a label that gives options supplies them.
        const known = asks.get(found.label);
        if (!known || (known.options.length === 0 && found.options.length > 0)) {
          asks.set(found.label, { label: found.label, options: found.options });
        }
      } else if (found.kind === 'pick' && !picks.has(found.key)) {
        picks.set(found.key, { key: found.key, section: found.section });
      }
    }
  }
  return { asks: [...asks.values()], picks: [...picks.values()], unknown: [...unknown] };
}

/**
 * @typedef {object} RenderContext
 * @property {string} row The new row's ID.
 * @property {string} name The new row's name.
 * @property {string} character The target character's name.
 * @property {string} characterId The target character's ID.
 * @property {Record<string, string>} ask Answers by label.
 * @property {Record<string, string>} pick Chosen row IDs by key.
 * @property {(section: string, rowId: string, field: string) => string|undefined} [readField] Reads a field of a chosen row.
 * @property {(name: string, which: string) => string|undefined} [readAttr] Reads an attribute of the target character.
 * @property {(name: string, which: string) => string|undefined} [lookup] Finds what a reference in a calculation stands for.
 * @property {(name: string) => string|undefined} [field] Reads a field of the new row itself, as it will be written.
 */

/**
 * Replaces the placeholders in a value. Text that is not a placeholder, and
 * placeholders with no answer, are left as they are.
 *
 * @param {string} value Field value.
 * @param {RenderContext} ctx What to replace them with.
 * @param {Set<string>} [missing] Gathers what had no answer: "ask:Label" or "pick:key".
 * @param {Set<string>} [problems] Gathers why a calculation could not be worked out.
 * @returns {string} The value with placeholders replaced.
 */
export function renderValue(value, ctx, missing, problems) {
  return String(value ?? '').replaceAll(PLACEHOLDER, (whole, word, body) => {
    const found = readPlaceholder(word, body);
    if (!found) {
      return whole;
    }
    const render = PLACEHOLDER_RENDERERS[found.kind];
    return render ? render(found, ctx, whole, missing, problems) : (ctx[found.kind] ?? '');
  });
}

/**
 * Wraps a renderer that can fail: the reason is gathered and the placeholder left.
 *
 * @param {(found: Placeholder, ctx: RenderContext) => string} fn The renderer.
 * @returns {Function} The wrapped renderer.
 */
function reporting(fn) {
  return (found, ctx, whole, missing, problems) => {
    try {
      return fn(found, ctx);
    } catch (e) {
      problems?.add(e.message);
      return whole;
    }
  };
}

// How each placeholder kind is filled in; the plain kinds read ctx[kind].
const PLACEHOLDER_RENDERERS = {
  ask: (found, ctx, whole, missing) => {
    if (ctx.ask && Object.hasOwn(ctx.ask, found.label)) {
      return String(ctx.ask[found.label]);
    }
    missing?.add(`ask:${found.label}`);
    return whole;
  },
  pick: (found, ctx, whole, missing) => {
    const rowId = ctx.pick && Object.hasOwn(ctx.pick, found.key) ? ctx.pick[found.key] : undefined;
    if (!rowId) {
      missing?.add(`pick:${found.key}`);
      return whole;
    }
    return found.field ? (ctx.readField?.(found.section, rowId, found.field) ?? '') : rowId;
  },
  attr: (found, ctx) => ctx.readAttr?.(found.attr, found.which) ?? '',
  field: reporting((found, ctx) => ctx.field?.(found.name) ?? ''),
  calc: reporting((found, ctx) =>
    calcText(evaluateCalc(found.tree, ctx.lookup || (() => undefined)))
  ),
  characterid: (found, ctx) => ctx.characterId ?? '',
};

/**
 * Escapes text for use inside a regular expression.
 *
 * @param {string} text Text.
 * @returns {string} Escaped text.
 */
function escapeRegExp(text) {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/**
 * @typedef {object} AdoptSource
 * @property {string} section The row's own section.
 * @property {string} rowId The row's own ID.
 * @property {number} index The row's own position in its section.
 * @property {string} name The row's own name.
 * @property {{section: string, rowIds: string[]}[]} links Linked sections and the IDs of their rows, in sheet order.
 */

/**
 * Makes a swapper that turns a hand-typed row's references into placeholders
 * (TEMPLATE_FORMAT.md, section 9). One swapper is used for all of a row's
 * values so the same linked row always gets the same placeholder.
 *
 * @param {AdoptSource} source The row being turned into a master.
 * @returns {{swap: (value: string, isNameField?: boolean) => string, report: () => {self: number, linked: Record<string, number>, named: number, left: string[]}}} The swapper and what it did.
 */
export function createAdopter(source) {
  const counts = { self: 0, linked: {}, named: 0 };
  const left = new Set();
  // Per linked section: which row (by position or ID) got which pick key.
  const keys = new Map();
  const linkBySection = new Map(source.links.map((l) => [l.section.toLowerCase(), l]));

  const pickFor = (link, rowKey) => {
    const lower = link.section.toLowerCase();
    if (!keys.has(lower)) {
      keys.set(lower, new Map());
    }
    const known = keys.get(lower);
    if (!known.has(rowKey)) {
      known.set(rowKey, known.size === 0 ? link.section : `${link.section}#${known.size + 1}`);
    }
    counts.linked[lower] = (counts.linked[lower] || 0) + 1;
    return `%%pick:${known.get(rowKey)}%%`;
  };

  // A linked row is one row whether a value names it by position or by ID.
  const rowKeyOf = (link, position, rowId) => {
    if (rowId) {
      const at = link.rowIds.findIndex((id) => id.toLowerCase() === rowId.toLowerCase());
      return at >= 0 ? `#${at}` : rowId.toLowerCase();
    }
    return `#${position}`;
  };

  const swap = (value, isNameField = false) => {
    let text = String(value ?? '');
    if (isNameField) {
      return text;
    }
    // References by position: repeating_<section>_$<n>_
    text = text.replaceAll(/repeating_([^_\s|{}@]+)_\$(\d+)_/gi, (whole, section, n) => {
      const lower = section.toLowerCase();
      if (lower === source.section.toLowerCase()) {
        if (Number(n) === source.index) {
          counts.self += 1;
          return `repeating_${section}_%%row%%_`;
        }
        left.add(whole);
        return whole;
      }
      const link = linkBySection.get(lower);
      if (link) {
        return `repeating_${section}_${pickFor(link, rowKeyOf(link, Number(n)))}_`;
      }
      left.add(whole);
      return whole;
    });
    // The row's own ID.
    text = text.replaceAll(new RegExp(escapeRegExp(source.rowId), 'gi'), () => {
      counts.self += 1;
      return '%%row%%';
    });
    // IDs of rows in linked sections.
    for (const link of source.links) {
      for (const rowId of link.rowIds) {
        text = text.replaceAll(new RegExp(escapeRegExp(rowId), 'gi'), () =>
          pickFor(link, rowKeyOf(link, -1, rowId))
        );
      }
    }
    // The row's own name.
    if (source.name.length >= 3) {
      text = text.replaceAll(source.name, () => {
        counts.named += 1;
        return '%%name%%';
      });
    }
    return text;
  };

  return { swap, report: () => ({ ...counts, left: [...left] }) };
}
