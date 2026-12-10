/**
 * Measures the tests' line coverage of SpawnDefaultToken.js and writes
 * coverage/lcov.info for SonarQube.
 *
 * The tests load the Mod into a Roll20-like sandbox (a vm context), which
 * SonarQube cannot see into, so this runs them with raw V8 coverage and turns
 * the result into a report. Blank lines, comments and lines holding only
 * brackets are left out, so they cannot raise the figure. No extra packages
 * are needed.
 *
 * Usage: npm run coverage
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'coverage');
const rawDir = path.join(outDir, 'v8');
const modName = 'SpawnDefaultToken.js';
const modPath = path.join(rootDir, modName);
const modUrl = pathToFileURL(modPath).href;
const code = fs.readFileSync(modPath, 'utf8');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(rawDir, { recursive: true });

const run = spawnSync(process.execPath, ['--test', 'tests/*.test.mjs'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, NODE_V8_COVERAGE: rawDir },
});

// The lines that hold code: number (from 1) and offset of the first character
function codeLines() {
  const lines = [];
  let start = 0;
  let inComment = false;
  code.split('\n').forEach((text, index) => {
    const trimmed = text.trim();
    const opens = trimmed.startsWith('/*');
    const skipped =
      inComment || opens || trimmed.startsWith('//') || /^[\s()[\]{};,]*$/.test(trimmed);
    if (!skipped) {
      lines.push({ number: index + 1, offset: start + text.search(/\S/) });
    }
    inComment = (inComment || opens) && !trimmed.includes('*/');
    start += text.length + 1;
  });
  return lines;
}

// How often each character ran in one load of the Mod: inner V8 ranges
// overwrite the outer ones that hold them
function charCounts(functions) {
  const counts = new Int32Array(code.length);
  functions
    .flatMap((f) => f.ranges)
    .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset)
    .forEach((r) => counts.fill(r.count, r.startOffset, r.endOffset));
  return counts;
}

const hits = new Map(codeLines().map((line) => [line.number, { ...line, count: 0 }]));
for (const name of fs.readdirSync(rawDir)) {
  const { result } = JSON.parse(fs.readFileSync(path.join(rawDir, name), 'utf8'));
  for (const script of result.filter((s) => s.url === modUrl)) {
    const counts = charCounts(script.functions);
    hits.forEach((line) => {
      line.count += counts[line.offset];
    });
  }
}

const lines = [...hits.values()];
const missed = lines.filter((line) => line.count === 0);
const covered = lines.length - missed.length;
const report = [
  `SF:${modName}`,
  ...lines.map((line) => `DA:${line.number},${line.count}`),
  `LF:${lines.length}`,
  `LH:${covered}`,
  'end_of_record',
];
fs.writeFileSync(path.join(outDir, 'lcov.info'), report.join('\n') + '\n');
fs.rmSync(rawDir, { recursive: true, force: true });

console.log(`\nLine coverage of ${modName}: ${((100 * covered) / lines.length).toFixed(1)}%`);
console.log(`Lines not run: ${missed.map((line) => line.number).join(', ') || 'none'}`);
process.exit(run.status ?? 1);
