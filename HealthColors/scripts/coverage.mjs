// Measures test coverage of src/ and writes coverage/lcov.info for SonarQube.
//
// The main tests load a built bundle into a Roll20-like sandbox (a vm
// context), and Node's own coverage report leaves vm scripts out. So this
// builds a test bundle with a source map, runs the tests with raw V8
// coverage on, and maps the bundle's coverage back to the src/ lines through
// the source map. Unit tests that import src/ files directly are counted
// too. Paths in the report are relative to the Mod folder, so a scanner that
// mounts it elsewhere still finds them. No extra packages are needed.
//
// Usage: npm run coverage

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { SourceMap } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rollup } from 'rollup';
import config from '../rollup.config.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'coverage');
const RAW = path.join(OUT, 'v8');
const BUNDLE = path.join(OUT, 'HealthColors.test.js');
const BUNDLE_URL = pathToFileURL(BUNDLE).href;
const SRC_URL = pathToFileURL(path.join(ROOT, 'src')).href + '/';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(RAW, { recursive: true });

// The same bundle as the build (without formatting), with a source map
const { output } = config;
const build = await rollup({ input: config.input, plugins: config.plugins });
const { output: chunks } = await build.write({
  file: BUNDLE,
  format: 'es',
  intro: output[0].intro,
  outro: output[0].outro,
  sourcemap: true,
});
await build.close();
const map = new SourceMap(JSON.parse(fs.readFileSync(`${BUNDLE}.map`, 'utf8')));
const bundleCode = chunks[0].code;

// Run every test file with raw V8 coverage
const tests = fs
  .readdirSync(path.join(ROOT, 'tests'))
  .filter((f) => f.endsWith('.test.mjs'))
  .map((f) => path.join('tests', f));
const run = spawnSync(process.execPath, ['--test', ...tests], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, HC_TEST_BUNDLE: BUNDLE, NODE_V8_COVERAGE: RAW },
});

/**
 * Works out the execution count of every character of a script from V8
 * block coverage: inner ranges overwrite the outer ones that hold them.
 *
 * @param {string} code Script text.
 * @param {Array<object>} functions V8 function coverage.
 * @returns {Int32Array} Count per character.
 */
function charCounts(code, functions) {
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
 * column of their first non-blank character. Blank and comment lines are left
 * out: the source map knows comments too, but they are not code to cover.
 *
 * @param {string} code Script text.
 * @returns {Array<{line: number, offset: number, column: number}>} Lines.
 */
function codeLines(code) {
  const lines = [];
  let start = 0;
  code.split('\n').forEach((text, line) => {
    const column = text.search(/\S/);
    if (column >= 0 && !/^\s*(\/\/|\/\*|\*)/.test(text)) {
      lines.push({ line, offset: start + column, column });
    }
    start += text.length + 1;
  });
  return lines;
}

/**
 * Turns a source map's original source into a path relative to the Mod folder.
 *
 * @param {string} source Original source URL or path from the source map.
 * @returns {string} Path such as src/chat.js.
 */
function sourceFile(source) {
  return path.relative(ROOT, fileURLToPath(new URL(source, BUNDLE_URL)));
}

// Executable lines are the src/ lines the source map knows; each starts unhit
const hits = new Map();
for (const { line, column } of codeLines(bundleCode)) {
  const entry = map.findEntry(line, column);
  const file = entry?.originalSource ? sourceFile(entry.originalSource) : '';
  if (/^src[\\/]/.test(file)) {
    if (!hits.has(file)) {
      hits.set(file, new Map());
    }
    hits.get(file).set(entry.originalLine + 1, 0);
  }
}

/**
 * Adds a count to a src/ line that the source map knows.
 *
 * @param {string} file Path relative to the Mod folder.
 * @param {number} line 1-based line.
 * @param {number} count Times run.
 */
function addHit(file, line, count) {
  const lines = hits.get(file);
  if (lines?.has(line)) {
    lines.set(line, lines.get(line) + count);
  }
}

for (const name of fs.readdirSync(RAW)) {
  const { result } = JSON.parse(fs.readFileSync(path.join(RAW, name), 'utf8'));
  for (const script of result) {
    if (script.url === BUNDLE_URL) {
      const counts = charCounts(bundleCode, script.functions);
      for (const { line, offset, column } of codeLines(bundleCode)) {
        const entry = map.findEntry(line, column);
        if (entry?.originalSource) {
          addHit(sourceFile(entry.originalSource), entry.originalLine + 1, counts[offset]);
        }
      }
    } else if (script.url.startsWith(SRC_URL)) {
      // A src/ file a unit test imported directly
      const file = path.relative(ROOT, fileURLToPath(script.url));
      const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const counts = charCounts(code, script.functions);
      for (const { line, offset } of codeLines(code)) {
        addHit(file, line + 1, counts[offset]);
      }
    }
  }
}

// Write the report, and a summary per file
const records = [];
let found = 0;
let hit = 0;
const rows = [];
for (const [file, lines] of [...hits].sort(([a], [b]) => a.localeCompare(b))) {
  const sorted = [...lines].sort(([a], [b]) => a - b);
  const covered = sorted.filter(([, n]) => n > 0).length;
  found += sorted.length;
  hit += covered;
  rows.push(`${file.padEnd(28)} ${((100 * covered) / sorted.length).toFixed(1).padStart(6)}%`);
  records.push(
    [
      `SF:${file.replaceAll('\\', '/')}`,
      ...sorted.map(([line, n]) => `DA:${line},${n}`),
      `LF:${sorted.length}`,
      `LH:${covered}`,
      'end_of_record',
    ].join('\n'),
  );
}
fs.writeFileSync(path.join(OUT, 'lcov.info'), records.join('\n') + '\n');
fs.rmSync(RAW, { recursive: true, force: true });
console.log(`\nLine coverage of src/ (coverage/lcov.info)\n${rows.join('\n')}`);
console.log(`${'all files'.padEnd(28)} ${((100 * hit) / found).toFixed(1).padStart(6)}%`);
process.exit(run.status ?? 1);
