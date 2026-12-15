// Safe structured expressions (plan §4.3). Expressions are JSON trees, never
// source code: no eval, no functions, no prototype walking, no regular
// expressions. Missing values stay missing and never turn into zero.
// Pure: references are resolved through a callback supplied by the caller.

import { DEFAULT_LIMITS } from './constants.js';
import { isRecord, parseMarkers, parseStrictNumber, parseBoolean } from './utils.js';

/** The typed "no value" result. Comparisons with it are false. */
export const MISSING = Object.freeze({ missing: true });

const BINARY = new Set([
  'eq',
  'ne',
  'lt',
  'lte',
  'gt',
  'gte',
  'add',
  'sub',
  'mul',
  'div',
  'mod',
  'contains',
  'startsWith',
  'endsWith',
  'hasMarker',
  'in',
]);
const UNARY = new Set([
  'not',
  'neg',
  'abs',
  'round',
  'floor',
  'ceil',
  'exists',
  'number',
  'string',
  'boolean',
  'lower',
  'upper',
  'trim',
  'length',
]);
const NARY = new Set([
  'all',
  'any',
  'min',
  'max',
  'concat',
  'coalesce',
  'crossBelow',
  'crossAbove',
  'randomInt',
]);
const ARITY = { crossBelow: 3, crossAbove: 3, randomInt: 2 };

export const OPERATORS = Object.freeze([...BINARY, ...UNARY, ...NARY, 'if']);

const REF_PATTERN = /^[A-Za-z_]\w*(\.\w+)*$/;

/**
 * Returns true when a value is the MISSING sentinel.
 *
 * @param {*} value Value.
 * @returns {boolean} True when missing.
 */
export function isMissing(value) {
  return value === MISSING;
}

/**
 * Returns whether an evaluated value counts as true. Missing is false.
 *
 * @param {*} value Value.
 * @returns {boolean} Truthiness.
 */
export function truthy(value) {
  if (value === MISSING || value === null || value === undefined) {
    return false;
  }
  return Boolean(value);
}

/**
 * Validates an expression tree.
 *
 * @param {*} node Expression.
 * @param {object} options Options.
 * @param {Set<string>} options.roots Reference roots allowed here (e.g. param, var, event).
 * @param {string} [options.path='$'] Location for error messages.
 * @param {object} [options.limits] Depth/node/string limits.
 * @returns {{path: string, code: string, vars?: object}[]} Errors (empty when valid).
 */
export function validateExpression(node, { roots, path = '$', limits = DEFAULT_LIMITS }) {
  const st = { errors: [], count: 0, roots, limits };
  validateNode(st, node, 0, path);
  return st.errors;
}

/**
 * Validates one expression node, recursing into its operands.
 *
 * @param {object} st Shared validation state (errors, count, roots, limits).
 * @param {*} n Node.
 * @param {number} depth Nesting depth.
 * @param {string} at Location for error messages.
 * @returns {void}
 */
function validateNode(st, n, depth, at) {
  const { errors, limits } = st;
  st.count += 1;
  if (st.count > limits.expressionNodes) {
    errors.push({ path: at, code: 'exprTooLarge', vars: { max: limits.expressionNodes } });
    return;
  }
  if (depth > limits.expressionDepth) {
    errors.push({ path: at, code: 'exprTooDeep', vars: { max: limits.expressionDepth } });
    return;
  }
  if (validateScalar(st, n, at)) {
    return;
  }
  if (!isRecord(n)) {
    errors.push({ path: at, code: 'exprShape' });
    return;
  }
  if ('value' in n) {
    if (Object.keys(n).length !== 1) {
      errors.push({ path: at, code: 'unknownField', vars: { field: Object.keys(n).join(', ') } });
    }
    return;
  }
  if ('ref' in n) {
    validateRefNode(st, n, at);
    return;
  }
  validateOpNode(st, n, depth, at);
}

/**
 * Validates a scalar node (null, boolean, number or string).
 *
 * @param {object} st Shared validation state.
 * @param {*} n Node.
 * @param {string} at Location for error messages.
 * @returns {boolean} True when the node was a scalar and has been checked.
 */
function validateScalar(st, n, at) {
  if (n === null || typeof n === 'boolean') {
    return true;
  }
  if (typeof n === 'number') {
    if (!Number.isFinite(n)) {
      st.errors.push({ path: at, code: 'notFinite' });
    }
    return true;
  }
  if (typeof n === 'string') {
    if (n.length > st.limits.stringLength) {
      st.errors.push({ path: at, code: 'stringTooLong', vars: { max: st.limits.stringLength } });
    }
    return true;
  }
  return false;
}

/**
 * Validates a `{ref, as?, default?}` node.
 *
 * @param {object} st Shared validation state.
 * @param {object} n Reference node.
 * @param {string} at Location for error messages.
 * @returns {void}
 */
function validateRefNode(st, n, at) {
  const { errors, roots } = st;
  for (const key of Object.keys(n)) {
    if (!['ref', 'as', 'default'].includes(key)) {
      errors.push({ path: `${at}.${key}`, code: 'unknownField', vars: { field: key } });
    }
  }
  if (typeof n.ref !== 'string' || !REF_PATTERN.test(n.ref)) {
    errors.push({ path: `${at}.ref`, code: 'badRef', vars: { ref: String(n.ref) } });
    return;
  }
  const root = n.ref.split('.')[0];
  if (!roots.has(root)) {
    errors.push({
      path: `${at}.ref`,
      code: 'refRoot',
      vars: { root, allowed: [...roots].join(', ') },
    });
  }
  if (n.as !== undefined && !['number', 'string', 'boolean'].includes(n.as)) {
    errors.push({ path: `${at}.as`, code: 'badConversion', vars: { as: String(n.as) } });
  }
  if (n.default !== undefined && n.default !== null && typeof n.default === 'object') {
    errors.push({ path: `${at}.default`, code: 'defaultScalar' });
  }
}

/**
 * Returns the named operand fields of an operator, or null when it takes an
 * `args` list.
 *
 * @param {string} op Operator.
 * @returns {string[]|null} Operand fields.
 */
function operandFields(op) {
  if (BINARY.has(op)) {
    return ['left', 'right'];
  }
  if (UNARY.has(op)) {
    return ['arg'];
  }
  if (op === 'if') {
    return ['cond', 'then', 'else'];
  }
  return null;
}

/**
 * Validates an `{op, ...}` node.
 *
 * @param {object} st Shared validation state.
 * @param {object} n Operator node.
 * @param {number} depth Nesting depth.
 * @param {string} at Location for error messages.
 * @returns {void}
 */
function validateOpNode(st, n, depth, at) {
  if (typeof n.op !== 'string' || !OPERATORS.includes(n.op)) {
    st.errors.push({ path: `${at}.op`, code: 'badOperator', vars: { op: String(n.op) } });
    return;
  }
  const fields = operandFields(n.op);
  if (fields) {
    validateOperandFields(st, n, fields, depth, at);
  } else {
    validateArgs(st, n, depth, at);
  }
  const allowed = new Set(['op', ...(fields ?? ['args'])]);
  for (const key of Object.keys(n)) {
    if (!allowed.has(key)) {
      st.errors.push({ path: `${at}.${key}`, code: 'unknownField', vars: { field: key } });
    }
  }
}

/**
 * Validates the named operands of an operator node.
 *
 * @param {object} st Shared validation state.
 * @param {object} n Operator node.
 * @param {string[]} fields Operand fields.
 * @param {number} depth Nesting depth.
 * @param {string} at Location for error messages.
 * @returns {void}
 */
function validateOperandFields(st, n, fields, depth, at) {
  for (const field of fields) {
    if (field in n) {
      validateNode(st, n[field], depth + 1, `${at}.${field}`);
    } else {
      st.errors.push({ path: at, code: 'missingOperand', vars: { field, op: n.op } });
    }
  }
}

/**
 * Validates the `args` list of an n-ary operator node.
 *
 * @param {object} st Shared validation state.
 * @param {object} n Operator node.
 * @param {number} depth Nesting depth.
 * @param {string} at Location for error messages.
 * @returns {void}
 */
function validateArgs(st, n, depth, at) {
  if (!Array.isArray(n.args) || n.args.length === 0) {
    st.errors.push({ path: at, code: 'missingOperand', vars: { field: 'args', op: n.op } });
    return;
  }
  if (ARITY[n.op] && n.args.length !== ARITY[n.op]) {
    st.errors.push({
      path: `${at}.args`,
      code: 'arity',
      vars: { op: n.op, count: ARITY[n.op] },
    });
  }
  n.args.forEach((arg, i) => validateNode(st, arg, depth + 1, `${at}.args.${i}`));
}

/**
 * Lists the reference paths used by an expression (for dependency checks).
 *
 * @param {*} node Expression.
 * @returns {string[]} Reference paths.
 */
export function collectRefs(node) {
  const refs = [];
  const visit = (n) => {
    if (!isRecord(n)) {
      return;
    }
    if (typeof n.ref === 'string') {
      refs.push(n.ref);
      return;
    }
    for (const key of ['left', 'right', 'arg', 'cond', 'then', 'else']) {
      if (key in n) {
        visit(n[key]);
      }
    }
    if (Array.isArray(n.args)) {
      n.args.forEach(visit);
    }
  };
  visit(node);
  return refs;
}

/**
 * Converts a value as `ref.as` asks. Malformed numbers are missing, not zero.
 *
 * @param {*} value Value.
 * @param {string} [as] Target type.
 * @returns {*} Converted value or MISSING.
 */
export function convert(value, as) {
  if (value === MISSING || value === undefined) {
    return MISSING;
  }
  if (as === 'number') {
    const n = parseStrictNumber(value);
    return n === null ? MISSING : n;
  }
  if (as === 'string') {
    return convertToString(value);
  }
  if (as === 'boolean') {
    const b = parseBoolean(value);
    return b === null ? MISSING : b;
  }
  return value;
}

/**
 * Converts a value to a string. Null becomes empty; objects are missing.
 *
 * @param {*} value Value.
 * @returns {string|object} String or MISSING.
 */
function convertToString(value) {
  if (value === null) {
    return '';
  }
  if (typeof value === 'object') {
    return MISSING;
  }
  return String(value);
}

/**
 * Compares two values without coercion. Mismatched types and missing values
 * are not equal and not ordered.
 *
 * @param {string} op Comparison operator.
 * @param {*} a Left.
 * @param {*} b Right.
 * @returns {boolean} Result.
 */
function compare(op, a, b) {
  if (a === MISSING || b === MISSING) {
    return op === 'ne' ? a !== b : false;
  }
  if (op === 'eq') {
    return a === b;
  }
  if (op === 'ne') {
    return a !== b;
  }
  const bothNumbers = typeof a === 'number' && typeof b === 'number';
  const bothStrings = typeof a === 'string' && typeof b === 'string';
  if (!bothNumbers && !bothStrings) {
    return false;
  }
  switch (op) {
    case 'lt':
      return a < b;
    case 'lte':
      return a <= b;
    case 'gt':
      return a > b;
    case 'gte':
      return a >= b;
    default:
      return false;
  }
}

/**
 * Returns a finite number or MISSING.
 *
 * @param {*} value Value.
 * @returns {number|object} Number or MISSING.
 */
function finite(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : MISSING;
}

/**
 * Evaluates an expression.
 *
 * @param {*} node Validated expression.
 * @param {object} ctx Context.
 * @param {(path: string) => {found: boolean, value?: *}} ctx.resolve Reference resolver.
 * @param {() => number} [ctx.random] Random source in [0, 1).
 * @param {number} [ctx.maxString] Longest string result.
 * @returns {*} Value or MISSING.
 */
export function evaluate(node, ctx) {
  if (isLiteral(node)) {
    return node;
  }
  if (!isRecord(node)) {
    return MISSING;
  }
  if ('value' in node) {
    return node.value;
  }
  if ('ref' in node) {
    return evalRef(node, ctx);
  }
  const op = node.op;
  if (!Object.hasOwn(EVALUATORS, op)) {
    return MISSING;
  }
  return EVALUATORS[op](node, ctx, op);
}

/**
 * Evaluates a `{ref, as?, default?}` node.
 *
 * @param {object} node Reference node.
 * @param {object} ctx Evaluation context.
 * @returns {*} Value or MISSING.
 */
function evalRef(node, ctx) {
  const found = ctx.resolve(node.ref);
  let value = found.found ? found.value : MISSING;
  if (value !== MISSING && node.as) {
    value = convert(value, node.as);
  }
  if (value === MISSING && node.default !== undefined) {
    return node.default;
  }
  return value;
}

/**
 * Evaluates a comparison operator.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {boolean} Result.
 */
function evalCompare(node, ctx, op) {
  return compare(op, evaluate(node.left, ctx), evaluate(node.right, ctx));
}

/**
 * Evaluates a binary arithmetic operator.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {number|object} Finite number or MISSING.
 */
function evalArithmetic(node, ctx, op) {
  const a = finite(evaluate(node.left, ctx));
  const b = finite(evaluate(node.right, ctx));
  if (typeof a !== 'number' || typeof b !== 'number') {
    return MISSING;
  }
  const result = { add: a + b, sub: a - b, mul: a * b, div: a / b, mod: a % b }[op];
  return finite(result);
}

/**
 * Evaluates a unary numeric operator.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {number|object} Number or MISSING.
 */
function evalUnaryMath(node, ctx, op) {
  const a = finite(evaluate(node.arg, ctx));
  if (typeof a !== 'number') {
    return MISSING;
  }
  return {
    neg: -a,
    abs: Math.abs(a),
    round: Math.round(a),
    floor: Math.floor(a),
    ceil: Math.ceil(a),
  }[op];
}

/**
 * Evaluates `min` or `max`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {number|object} Number or MISSING.
 */
function evalMinMax(node, ctx, op) {
  const values = node.args.map((arg) => finite(evaluate(arg, ctx)));
  if (values.includes(MISSING)) {
    return MISSING;
  }
  return op === 'min' ? Math.min(...values) : Math.max(...values);
}

/**
 * Evaluates `not`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {boolean|object} Negation or MISSING.
 */
function evalNot(node, ctx) {
  const a = evaluate(node.arg, ctx);
  return a === MISSING ? MISSING : !truthy(a);
}

/** String case and trim operations, by operator. */
const STRING_OPS = {
  lower: (s) => s.toLowerCase(),
  upper: (s) => s.toUpperCase(),
  trim: (s) => s.trim(),
};

/**
 * Evaluates `lower`, `upper` or `trim`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {string|object} String or MISSING.
 */
function evalStringOp(node, ctx, op) {
  const a = evaluate(node.arg, ctx);
  if (typeof a !== 'string') {
    return MISSING;
  }
  return STRING_OPS[op](a);
}

/**
 * Evaluates `length`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {number|object} Length or MISSING.
 */
function evalLength(node, ctx) {
  const a = evaluate(node.arg, ctx);
  return typeof a === 'string' || Array.isArray(a) ? a.length : MISSING;
}

/**
 * Evaluates `concat`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {string|object} Joined text or MISSING.
 */
function evalConcat(node, ctx) {
  const maxString = ctx.maxString ?? DEFAULT_LIMITS.stringLength;
  const parts = node.args.map((arg) => evaluate(arg, ctx));
  if (parts.includes(MISSING)) {
    return MISSING;
  }
  const text = parts.map((p) => (p === null ? '' : String(p))).join('');
  return text.length > maxString ? MISSING : text;
}

/** Substring tests, by operator. */
const SUBSTRING_OPS = {
  contains: (a, b) => a.includes(b),
  startsWith: (a, b) => a.startsWith(b),
  endsWith: (a, b) => a.endsWith(b),
};

/**
 * Evaluates `contains`, `startsWith` or `endsWith`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {boolean} Result.
 */
function evalSubstring(node, ctx, op) {
  const a = evaluate(node.left, ctx);
  const b = evaluate(node.right, ctx);
  if (typeof a !== 'string' || typeof b !== 'string') {
    return Array.isArray(a) && op === 'contains' && b !== MISSING ? a.includes(b) : false;
  }
  return SUBSTRING_OPS[op](a, b);
}

/**
 * Evaluates `in`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {boolean} Result.
 */
function evalIn(node, ctx) {
  const a = evaluate(node.left, ctx);
  const list = evaluate(node.right, ctx);
  return a !== MISSING && Array.isArray(list) && list.includes(a);
}

/**
 * Evaluates `hasMarker`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {boolean} Result.
 */
function evalHasMarker(node, ctx) {
  const markers = evaluate(node.left, ctx);
  const tag = evaluate(node.right, ctx);
  if (typeof markers !== 'string' || typeof tag !== 'string') {
    return false;
  }
  return parseMarkers(markers).some((m) => m.tag === tag);
}

/**
 * Evaluates `coalesce`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {*} First present value or MISSING.
 */
function evalCoalesce(node, ctx) {
  for (const arg of node.args) {
    const v = evaluate(arg, ctx);
    if (v !== MISSING && v !== null) {
      return v;
    }
  }
  return MISSING;
}

/**
 * Evaluates `crossBelow` or `crossAbove`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {boolean} Result.
 */
function evalCross(node, ctx, op) {
  const [oldV, newV, threshold] = node.args.map((arg) =>
    finite(convert(evaluate(arg, ctx), 'number'))
  );
  if ([oldV, newV, threshold].includes(MISSING)) {
    return false;
  }
  return op === 'crossBelow'
    ? oldV > threshold && newV <= threshold
    : oldV < threshold && newV >= threshold;
}

/**
 * Evaluates `randomInt`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {number|object} Integer or MISSING.
 */
function evalRandomInt(node, ctx) {
  const [lo, hi] = node.args.map((arg) => finite(evaluate(arg, ctx)));
  if (lo === MISSING || hi === MISSING || hi < lo) {
    return MISSING;
  }
  const rand = ctx.random ? ctx.random() : Math.random();
  return Math.floor(lo + rand * (Math.floor(hi) - Math.ceil(lo) + 1));
}

/**
 * Evaluates `if`.
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @returns {*} Value of the chosen branch.
 */
function evalIf(node, ctx) {
  return truthy(evaluate(node.cond, ctx)) ? evaluate(node.then, ctx) : evaluate(node.else, ctx);
}

/**
 * Evaluates a type conversion operator (`number`, `string` or `boolean`).
 *
 * @param {object} node Operator node.
 * @param {object} ctx Evaluation context.
 * @param {string} op Operator.
 * @returns {*} Converted value or MISSING.
 */
function evalConversion(node, ctx, op) {
  return convert(evaluate(node.arg, ctx), op);
}

/** Operator evaluators, called as `(node, ctx, op)`. */
const EVALUATORS = {
  eq: evalCompare,
  ne: evalCompare,
  lt: evalCompare,
  lte: evalCompare,
  gt: evalCompare,
  gte: evalCompare,
  add: evalArithmetic,
  sub: evalArithmetic,
  mul: evalArithmetic,
  div: evalArithmetic,
  mod: evalArithmetic,
  neg: evalUnaryMath,
  abs: evalUnaryMath,
  round: evalUnaryMath,
  floor: evalUnaryMath,
  ceil: evalUnaryMath,
  min: evalMinMax,
  max: evalMinMax,
  all: (node, ctx) => node.args.every((arg) => truthy(evaluate(arg, ctx))),
  any: (node, ctx) => node.args.some((arg) => truthy(evaluate(arg, ctx))),
  not: evalNot,
  exists: (node, ctx) => evaluate(node.arg, ctx) !== MISSING,
  number: evalConversion,
  string: evalConversion,
  boolean: evalConversion,
  lower: evalStringOp,
  upper: evalStringOp,
  trim: evalStringOp,
  length: evalLength,
  concat: evalConcat,
  contains: evalSubstring,
  startsWith: evalSubstring,
  endsWith: evalSubstring,
  in: evalIn,
  hasMarker: evalHasMarker,
  coalesce: evalCoalesce,
  crossBelow: evalCross,
  crossAbove: evalCross,
  randomInt: evalRandomInt,
  if: evalIf,
};

/**
 * Returns true for JSON scalars, which evaluate to themselves.
 *
 * @param {*} node Node.
 * @returns {boolean} True for literals.
 */
function isLiteral(node) {
  return node === null || ['string', 'number', 'boolean'].includes(typeof node);
}

/**
 * Renders a text template. `{{path}}` placeholders are replaced by declared
 * scalar values; the caller escapes the result for its context. Values are
 * flattened to one line so they cannot add commands.
 *
 * @param {string} template Template text.
 * @param {(path: string) => {found: boolean, value?: *}} resolve Resolver.
 * @param {(value: string) => string} sanitise Per-context escaping.
 * @returns {{text: string, missing: string[]}} Text and unresolved placeholders.
 */
export function renderTemplate(template, resolve, sanitise) {
  const missing = [];
  const text = String(template).replaceAll(
    /\{\{\s*([A-Za-z_][A-Za-z0-9_.]*)\s*\}\}/g,
    (_, path) => {
      const found = resolve(path);
      if (!found.found || found.value === null || typeof found.value === 'object') {
        missing.push(path);
        return '';
      }
      return sanitise(String(found.value));
    }
  );
  return { text, missing };
}

/**
 * Lists the placeholder paths in a template.
 *
 * @param {string} template Template text.
 * @returns {string[]} Paths.
 */
export function templatePaths(template) {
  return [...String(template).matchAll(/\{\{\s*([A-Za-z_][A-Za-z0-9_.]*)\s*\}\}/g)].map(
    (m) => m[1]
  );
}
