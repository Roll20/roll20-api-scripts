// The working parts of the coverage report (scripts/coverage.mjs): which lines
// to measure, how often V8 says each ran, and the lcov text.

import { parseAst } from 'rollup/parseAst';

/**
 * Works out the execution count of every character of a script from V8
 * block coverage: inner ranges overwrite the outer ones that hold them.
 *
 * @param {string} code Script text.
 * @param {Array<object>} functions V8 function coverage.
 * @returns {Int32Array} Count per character.
 */
export function charCounts(code, functions) {
  const counts = new Int32Array(code.length);
  const ranges = functions
    .flatMap((f) => f.ranges)
    .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for (const r of ranges) {
    counts.fill(r.count, r.startOffset, Math.min(r.endOffset, code.length));
  }
  return counts;
}

/**
 * Lists the lines of a script with their 0-based number and the offset and
 * column of their first non-blank character (blank lines are left out).
 *
 * @param {string} code Script text.
 * @returns {Array<{line: number, offset: number, column: number}>} Lines.
 */
export function codeLines(code) {
  const lines = [];
  let start = 0;
  code.split('\n').forEach((text, line) => {
    const column = text.search(/\S/);
    if (column >= 0) {
      lines.push({ line, offset: start + column, column });
    }
    start += text.length + 1;
  });
  return lines;
}

/**
 * Lists the 1-based lines of a script on which a statement (or the body of a
 * one-expression arrow function) starts. Comments and the text of a locale
 * are left out: counting them would make the figure look better than it is.
 *
 * @param {string} code Script text.
 * @returns {number[]} Lines, in order.
 */
export function statementLines(code) {
  const lines = new Set();
  const lineAt = (offset) => code.slice(0, offset).split('\n').length;
  const visit = (node) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (typeof node?.type !== 'string') {
      return;
    }
    const isStatement =
      node.type === 'VariableDeclaration' ||
      (node.type.endsWith('Statement') && !/^(Block|Empty)/.test(node.type));
    if (isStatement) {
      lines.add(lineAt(node.start));
    }
    if (node.type === 'ArrowFunctionExpression' && node.body.type !== 'BlockStatement') {
      lines.add(lineAt(node.body.start));
    }
    Object.values(node).forEach(visit);
  };
  visit(parseAst(code).body);
  return [...lines].sort((a, b) => a - b);
}

/**
 * Collects how often each measured line ran.
 *
 * @returns {object} Collector: addFile, has, addHit and report.
 */
export function createCollector() {
  const files = new Map();
  return {
    /**
     * Adds a file whose lines should be measured; each starts unhit.
     *
     * @param {string} file Path relative to the Mod folder.
     * @param {string} code Its text.
     * @returns {void}
     */
    addFile(file, code) {
      const lines = statementLines(code);
      if (lines.length) {
        files.set(file, new Map(lines.map((line) => [line, 0])));
      }
    },
    /**
     * Says whether a file is measured.
     *
     * @param {string} file Path.
     * @returns {boolean} True when it is.
     */
    has(file) {
      return files.has(file);
    },
    /**
     * Adds a count to a line, when it is one to measure.
     *
     * @param {string} file Path.
     * @param {number} line 1-based line.
     * @param {number} count Times run.
     * @returns {void}
     */
    addHit(file, line, count) {
      const lines = files.get(file);
      if (lines?.has(line)) {
        lines.set(line, lines.get(line) + count);
      }
    },
    /**
     * Writes the results as lcov text, with a summary.
     *
     * @returns {{lcov: string, files: Array<{file: string, percent: number}>, percent: number}} Report.
     */
    report() {
      const records = [];
      const summary = [];
      let found = 0;
      let hit = 0;
      for (const [file, lines] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
        const covered = [...lines.values()].filter((n) => n > 0).length;
        found += lines.size;
        hit += covered;
        summary.push({ file, percent: (100 * covered) / lines.size });
        records.push(
          [
            `SF:${file.replaceAll('\\', '/')}`,
            ...[...lines].map(([line, n]) => `DA:${line},${n}`),
            `LF:${lines.size}`,
            `LH:${covered}`,
            'end_of_record',
            '',
          ].join('\n')
        );
      }
      return { lcov: records.join(''), files: summary, percent: found ? (100 * hit) / found : 0 };
    },
  };
}
