// Measures test coverage and writes coverage/lcov.info for SonarQube.
//
// The main tests load a built bundle into a Roll20-like sandbox (a vm
// context), and Node's own coverage report leaves vm scripts out. So this
// builds a test bundle with a source map, runs the tests with raw V8
// coverage on, and maps the bundle's coverage back to the src/ lines through
// the source map. Files under src/ and scripts/ that a test imports directly
// are counted too. Paths in the report are relative to the Mod folder, so a
// scanner that mounts it elsewhere still finds them. No extra packages are
// needed.
//
// Usage: npm run coverage

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { SourceMap } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rollup } from 'rollup';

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
 * Lists the lines of a script that hold code (not blank, not a comment),
 * with their 0-based number and the offset and column of their first
 * character.
 *
 * @param {string} code Script text.
 * @returns {Array<{line: number, offset: number, column: number}>} Lines.
 */
export function codeLines(code) {
  const lines = [];
  let start = 0;
  code.split('\n').forEach((text, line) => {
    const column = text.search(/\S/);
    if (column >= 0 && !/^(\/\/|\/\*|\*)/.test(text.slice(column))) {
      lines.push({ line, offset: start + column, column });
    }
    start += text.length + 1;
  });
  return lines;
}

/**
 * Builds the same bundle as the build (without formatting), with a source map.
 *
 * @param {string} root Mod folder.
 * @param {string} file Bundle to write.
 * @returns {Promise<{code: string, map: SourceMap}>} Bundle text and its map.
 */
async function buildBundle(root, file) {
  const { default: config } = await import(pathToFileURL(path.join(root, 'rollup.config.js')).href);
  const build = await rollup({ input: config.input, plugins: config.plugins });
  const { intro, outro } = config.output[0];
  const { output } = await build.write({ file, format: 'es', intro, outro, sourcemap: true });
  await build.close();
  const map = new SourceMap(JSON.parse(fs.readFileSync(`${file}.map`, 'utf8')));
  return { code: output[0].code, map };
}

/**
 * Runs every test file with raw V8 coverage.
 *
 * @param {string} root Mod folder.
 * @param {string} bundle Bundle for the sandbox to load.
 * @param {string} raw Folder for the raw coverage.
 * @param {string} stdio Where the tests' output goes.
 * @returns {number} 0 when every test passed, otherwise 1.
 */
function runTests(root, bundle, raw, stdio) {
  const tests = fs
    .readdirSync(path.join(root, 'tests'))
    .filter((f) => f.endsWith('.test.mjs'))
    .map((f) => path.join('tests', f));
  const env = { ...process.env, SS_TEST_BUNDLE: bundle, NODE_V8_COVERAGE: raw };
  // so a run started from inside a test is a run of its own
  delete env.NODE_TEST_CONTEXT;
  const { status } = spawnSync(process.execPath, ['--test', ...tests], { cwd: root, stdio, env });
  return status === 0 ? 0 : 1;
}

/**
 * Finds the src/ line each line of the bundle came from.
 *
 * @param {string} root Mod folder.
 * @param {string} bundleUrl Bundle's file URL.
 * @param {{code: string, map: SourceMap}} built Bundle text and its map.
 * @returns {Array<{file: string, line: number, offset: number}>} Source file and 1-based line, by bundle offset.
 */
function findOrigins(root, bundleUrl, { code, map }) {
  return codeLines(code).flatMap(({ line, offset, column }) => {
    const { originalSource, originalLine } = map.findEntry(line, column);
    if (!originalSource) {
      return [];
    }
    const source = fileURLToPath(new URL(originalSource, bundleUrl));
    return [{ file: path.relative(root, source), line: originalLine + 1, offset }];
  });
}

/**
 * Counts how often each line ran.
 *
 * @param {string} root Mod folder.
 * @param {string} bundle Bundle the tests loaded.
 * @param {{code: string, map: SourceMap}} built Bundle text and its map.
 * @param {string} raw Folder of raw coverage.
 * @returns {Map<string, Map<number, number>>} Times run, by file and 1-based line.
 */
function countLines(root, bundle, built, raw) {
  const hits = new Map();
  const add = (file, line, count) => {
    if (!hits.has(file)) {
      hits.set(file, new Map());
    }
    const lines = hits.get(file);
    lines.set(line, (lines.get(line) ?? 0) + count);
  };
  const bundleUrl = pathToFileURL(bundle).href;
  const origins = findOrigins(root, bundleUrl, built);
  // Each line starts unhit
  origins.forEach(({ file, line }) => add(file, line, 0));
  const srcLines = new Map([...hits].map(([file, lines]) => [file, new Set(lines.keys())]));

  const addBundle = (functions) => {
    const counts = charCounts(built.code, functions);
    origins.forEach(({ file, line, offset }) => add(file, line, counts[offset]));
  };
  // A file a test imported directly; in src/, only the lines the bundle has
  const addFile = (file, functions) => {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const counts = charCounts(text, functions);
    const known = srcLines.get(file);
    codeLines(text)
      .filter(({ line }) => !known || known.has(line + 1))
      .forEach(({ line, offset }) => add(file, line + 1, counts[offset]));
  };

  const scripts = fs
    .readdirSync(raw)
    .flatMap((name) => JSON.parse(fs.readFileSync(path.join(raw, name), 'utf8')).result);
  for (const { url, functions } of scripts) {
    const file = url.startsWith('file:') ? path.relative(root, fileURLToPath(url)) : '';
    if (url === bundleUrl) {
      addBundle(functions);
    } else if (/^(src|scripts)[\\/]/.test(file)) {
      addFile(file, functions);
    }
  }
  return hits;
}

/**
 * Writes the report in lcov format.
 *
 * @param {string} file Report to write.
 * @param {Map<string, Map<number, number>>} hits Times run, by file and line.
 * @returns {string} A summary, one file a line.
 */
function writeReport(file, hits) {
  const row = (name, hit, found) =>
    `${name.padEnd(28)} ${((100 * hit) / found).toFixed(1).padStart(6)}%`;
  const records = [];
  const rows = [];
  let allFound = 0;
  let allHit = 0;
  for (const [name, lines] of [...hits].sort(([a], [b]) => a.localeCompare(b))) {
    const sorted = [...lines].sort(([a], [b]) => a - b);
    const hit = sorted.filter(([, n]) => n > 0).length;
    allFound += sorted.length;
    allHit += hit;
    rows.push(row(name, hit, sorted.length));
    records.push(
      [
        `SF:${name.replaceAll('\\', '/')}`,
        ...sorted.map(([line, n]) => `DA:${line},${n}`),
        `LF:${sorted.length}`,
        `LH:${hit}`,
        'end_of_record',
      ].join('\n')
    );
  }
  fs.writeFileSync(file, records.join('\n') + '\n');
  rows.push(row('all files', allHit, allFound));
  return rows.join('\n');
}

/**
 * Measures a Mod's coverage and writes its coverage/lcov.info.
 *
 * @param {string} root Mod folder.
 * @param {string} [stdio] Where the tests' output goes.
 * @returns {Promise<{status: number, summary: string}>} 0 or 1 from the tests, and a summary.
 */
export async function measure(root, stdio = 'inherit') {
  const out = path.join(root, 'coverage');
  const raw = path.join(out, 'v8');
  const bundle = path.join(out, 'SceneScore.test.js');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(raw, { recursive: true });
  const built = await buildBundle(root, bundle);
  const status = runTests(root, bundle, raw, stdio);
  const hits = countLines(root, bundle, built, raw);
  const summary = writeReport(path.join(out, 'lcov.info'), hits);
  fs.rmSync(raw, { recursive: true, force: true });
  return { status, summary };
}

const self = fileURLToPath(import.meta.url);
if (process.argv[1] === self) {
  const { status, summary } = await measure(path.join(path.dirname(self), '..'));
  console.log(`\nLine coverage (coverage/lcov.info)\n${summary}`);
  process.exitCode = status;
}
