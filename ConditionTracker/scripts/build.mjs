/**
 * Builds ConditionTracker.js from src/ using Rollup.
 *
 * Version bumping is handled here (not via a package.json prebuild hook) so
 * that an explicit version or --no-bump can be passed through npm run build.
 *
 * Usage:
 *   npm run build                  → auto-bump patch version, then build
 *   npm run build -- 1.5.0         → set version to 1.5.0, then build
 *   npm run build -- --no-bump     → build without changing the version
 *   npm run watch                  → watch mode (no version bump)
 *   node scripts/build.mjs [args]  → same as npm run build
 */

import { execSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rollup, watch } from 'rollup';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

const isWatchMode = process.argv.includes('--watch');
const noBump = process.argv.includes('--no-bump');
// The first argument that doesn't start with '--' is an explicit version.
const versionArg = process.argv.slice(2).find((arg) => !arg.startsWith('--'));

/**
 * Reads script.json afresh (the version may have just changed).
 *
 * @returns {object} Script metadata.
 */
function readMetadata() {
  return JSON.parse(readFileSync(path.join(rootDir, 'script.json'), 'utf8'));
}

/**
 * Loads rollup.config.js after any version bump, bypassing the ESM cache so
 * it reads the latest script.json.
 *
 * @returns {Promise<import('rollup').RollupOptions>} Rollup config.
 */
async function loadRollupConfig() {
  const configUrl = pathToFileURL(path.join(rootDir, 'rollup.config.js'));
  configUrl.searchParams.set('t', Date.now().toString());
  const mod = await import(configUrl.href);
  return mod.default;
}

/**
 * Bumps (or sets) the version unless this is a watch or --no-bump build.
 *
 * @returns {void}
 */
function bumpVersion() {
  if (isWatchMode || noBump) {
    return;
  }
  const result = spawnSync(
    process.execPath,
    ['scripts/bump-version.mjs', ...(versionArg ? [versionArg] : [])],
    { cwd: rootDir, stdio: 'inherit' }
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

/**
 * Syncs the version field in package.json to match script.json.
 *
 * @param {object} metadata Script metadata.
 * @returns {void}
 */
function syncPackageVersion(metadata) {
  const pkgPath = path.join(rootDir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  if (pkg.version !== metadata.version) {
    pkg.version = metadata.version;
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
    execSync(`npx prettier --write "${pkgPath}"`, { stdio: 'inherit' });
    console.log(`Updated package.json version to ${metadata.version}`);
  }
}

/**
 * Formats the generated bundle with Prettier, then copies it into the versioned release folder.
 *
 * @param {object} metadata Script metadata.
 * @returns {void}
 */
function formatAndCopyVersionedOutput(metadata) {
  const source = path.join(rootDir, metadata.script);
  execSync(`npx prettier --write "${source}"`, { stdio: 'inherit' });
  const target = path.join(rootDir, metadata.version, metadata.script);
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(source, target);
}

/**
 * Builds the Roll20 bundle once.
 *
 * @returns {Promise<void>} A promise that resolves when the build is complete.
 */
async function buildOnce() {
  const metadata = readMetadata();
  syncPackageVersion(metadata);
  const config = await loadRollupConfig();
  const bundle = await rollup(config);
  const outputs = Array.isArray(config.output) ? config.output : [config.output];
  for (const output of outputs) {
    await bundle.write(output);
  }
  await bundle.close();
  formatAndCopyVersionedOutput(metadata);
  console.log(`Built ${metadata.script} and ${metadata.version}/${metadata.script}`);
}

/**
 * Starts Rollup watch mode and mirrors completed bundles into the version folder.
 *
 * @returns {Promise<void>}
 */
async function watchBuild() {
  const metadata = readMetadata();
  const watcher = watch(await loadRollupConfig());
  watcher.on('event', (event) => {
    if (event.code === 'ERROR') {
      console.error(event.error);
      return;
    }

    if (event.code === 'END') {
      formatAndCopyVersionedOutput(metadata);
      console.log(`Rebuilt ${metadata.script}`);
    }
  });
}

bumpVersion();
if (isWatchMode) {
  await watchBuild();
} else {
  await buildOnce();
}
