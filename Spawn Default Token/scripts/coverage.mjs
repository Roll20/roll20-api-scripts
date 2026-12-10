/**
 * Measures the tests' line coverage of SpawnDefaultToken.js, and of the files in
 * scripts/ that the tests run, and writes coverage/lcov.info for SonarQube.
 *
 * The tests load the Mod into a Roll20-like sandbox (a vm context), which
 * SonarQube cannot see into, so this runs them with raw V8 coverage and turns
 * the result into a report. Only lines that start a statement are counted:
 * comments and the later lines of a long statement would raise the figure.
 * Prettier's parser finds the statements.
 *
 * Usage: npm run coverage (run npm install first)
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parsers } from 'prettier/plugins/acorn';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'coverage');
const rawDir = path.join(outDir, 'v8');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(rawDir, { recursive: true });

const run = spawnSync(process.execPath, ['--test', 'tests/*.test.mjs'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, NODE_V8_COVERAGE: rawDir },
});

// Every statement, and the body of every one-expression arrow function, under node
function* statements(node) {
  if (Array.isArray(node)) {
    for (const child of node) {
      yield* statements(child);
    }
    return;
  }
  if (typeof node?.type !== 'string') {
    return;
  }
  if (
    node.type === 'VariableDeclaration' ||
    (node.type.endsWith('Statement') && !/^(Block|Empty)/.test(node.type))
  ) {
    yield node;
  }
  if (node.type === 'ArrowFunctionExpression' && node.body.type !== 'BlockStatement') {
    yield node.body;
  }
  yield* statements(Object.values(node));
}

// The lines that start a statement: number (from 1) and offset of the first statement
function statementLines(code) {
  const lines = new Map();
  for (const { start } of statements(parsers.acorn.parse(code, {}).body)) {
    const number = code.slice(0, start).split('\n').length;
    if (start < (lines.get(number)?.offset ?? Infinity)) {
      lines.set(number, { number, offset: start, count: 0 });
    }
  }
  return [...lines.values()].sort((a, b) => a.number - b.number);
}

// How often each character ran in one load of a file: inner V8 ranges
// overwrite the outer ones that hold them
function charCounts(code, functions) {
  const counts = new Int32Array(code.length);
  functions
    .flatMap((f) => f.ranges)
    .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset)
    .forEach((r) => counts.fill(r.count, r.startOffset, r.endOffset));
  return counts;
}

// The measured files, by name. The Mod counts even if no test loads it
const files = new Map();
function measure(name) {
  if (!files.has(name)) {
    const code = fs.readFileSync(path.join(rootDir, name), 'utf8');
    files.set(name, { code, lines: statementLines(code) });
  }
  return files.get(name);
}
measure('SpawnDefaultToken.js');

for (const raw of fs.readdirSync(rawDir)) {
  const { result } = JSON.parse(fs.readFileSync(path.join(rawDir, raw), 'utf8'));
  for (const { url, functions } of result.filter((s) => s.url.startsWith('file:'))) {
    const name = path.relative(rootDir, fileURLToPath(url)).replaceAll('\\', '/');
    if (files.has(name) || name.startsWith('scripts/')) {
      const { code, lines } = measure(name);
      const counts = charCounts(code, functions);
      for (const line of lines) {
        line.count += counts[line.offset];
      }
    }
  }
}

const report = [];
const summary = [];
for (const [name, { lines }] of files) {
  const missed = lines.filter((line) => line.count === 0).map((line) => line.number);
  const covered = lines.length - missed.length;
  report.push(
    `SF:${name}`,
    ...lines.map((line) => `DA:${line.number},${line.count}`),
    `LF:${lines.length}`,
    `LH:${covered}`,
    'end_of_record'
  );
  const percent = ((100 * covered) / lines.length).toFixed(1);
  summary.push(`${name}: ${percent}%. Lines not run: ${missed.join(', ') || 'none'}`);
}
fs.writeFileSync(path.join(outDir, 'lcov.info'), report.join('\n') + '\n');
fs.rmSync(rawDir, { recursive: true, force: true });

console.log(`\nLine coverage (coverage/lcov.info)\n${summary.join('\n')}`);
process.exit(run.status ?? 1);
