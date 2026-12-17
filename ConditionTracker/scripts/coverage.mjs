// Measures test coverage and writes coverage/lcov.info for SonarQube.
//
// The main tests load a built bundle into a Roll20-like sandbox (a vm
// context), and Node's own coverage report leaves vm scripts out. So this
// builds a test bundle with a source map, runs the tests with raw V8
// coverage on, and maps the bundle's coverage back to the src/ lines through
// the source map. Files in src/ and scripts/ that the tests import or run
// directly are counted too. A src/ file the tests never reach counts as not
// covered. Paths in the report are relative to the Mod folder, so a scanner
// that mounts it elsewhere still finds them. No extra packages are needed.
//
// Usage: npm run coverage

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { SourceMap } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rollup } from 'rollup';
import config from '../rollup.config.js';
import { charCounts, codeLines, createCollector } from './coverage-lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'coverage');
const RAW = path.join(OUT, 'v8');
const BUNDLE = path.join(OUT, 'ConditionTracker.test.js');
const BUNDLE_URL = pathToFileURL(BUNDLE).href;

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
  env: { ...process.env, CT_TEST_BUNDLE: BUNDLE, NODE_V8_COVERAGE: RAW },
});

const readMod = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const collector = createCollector();
for (const name of fs.readdirSync(path.join(ROOT, 'src'), { recursive: true })) {
  if (name.endsWith('.js')) {
    const file = path.join('src', name);
    collector.addFile(file, readMod(file));
  }
}

/**
 * Adds the bundle's coverage to the src/ lines it came from.
 *
 * @param {Array<object>} functions V8 function coverage.
 * @returns {void}
 */
function addBundle(functions) {
  const counts = charCounts(bundleCode, functions);
  for (const { line, offset, column } of codeLines(bundleCode)) {
    const entry = map.findEntry(line, column);
    // findEntry falls back to an earlier line when this one has no mapping
    if (entry?.originalSource && entry.generatedLine === line) {
      const file = path.relative(ROOT, fileURLToPath(new URL(entry.originalSource, BUNDLE_URL)));
      collector.addHit(file, entry.originalLine + 1, counts[offset]);
    }
  }
}

/**
 * Finds the Mod folder a script ran in: this one, or the temporary copy that
 * tests/scripts.test.mjs runs the scripts of.
 *
 * @param {string} url Script URL.
 * @returns {string} Folder path.
 */
function modFolder(url) {
  const copy = /^file:.*\/ct-mod-copy-[^/]+(?=\/scripts\/)/.exec(url);
  return copy ? fileURLToPath(copy[0]) : ROOT;
}

/**
 * Adds the coverage of a file in src/ or scripts/ that the tests ran directly.
 *
 * @param {string} url Script URL.
 * @param {Array<object>} functions V8 function coverage.
 * @returns {void}
 */
function addDirect(url, functions) {
  const file = url.startsWith('file:') ? path.relative(modFolder(url), fileURLToPath(url)) : '';
  if (!/^(src|scripts)[\\/]/.test(file)) {
    return;
  }
  const code = readMod(file);
  if (!collector.has(file)) {
    collector.addFile(file, code);
  }
  const counts = charCounts(code, functions);
  for (const { line, offset } of codeLines(code)) {
    collector.addHit(file, line + 1, counts[offset]);
  }
}

for (const name of fs.readdirSync(RAW)) {
  const { result } = JSON.parse(fs.readFileSync(path.join(RAW, name), 'utf8'));
  for (const { url, functions } of result) {
    if (url === BUNDLE_URL) {
      addBundle(functions);
    } else {
      addDirect(url, functions);
    }
  }
}

// Write the report, and a summary per file
const { lcov, files, percent } = collector.report();
fs.writeFileSync(path.join(OUT, 'lcov.info'), lcov);
fs.rmSync(RAW, { recursive: true, force: true });
const row = (name, value) => `${name.padEnd(28)} ${value.toFixed(1).padStart(6)}%`;
console.log('\nLine coverage (coverage/lcov.info)');
files.forEach((f) => console.log(row(f.file, f.percent)));
console.log(row('all files', percent));
process.exit(run.status ?? 1);
