// Runs a developer script safely: loaded before it (node --import), so that a
// file of the Mod that the test has put in a temporary folder is read from
// there, everything the script writes goes there, nothing reaches the network
// and no wait takes long. What the script asked the translator, and how long
// it meant to wait, go in log.txt.

import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import https from 'node:https';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP = process.env.SANDBOX_DIR;
// Replies of the translator by text: {status, body, error, hang, times}
const REPLIES = JSON.parse(process.env.SANDBOX_REPLIES || '{}');

const append = fs.appendFileSync;
const note = (line) => append(path.join(TEMP, 'log.txt'), `${line}\n`);

/**
 * Finds where a file of the Mod is in the temporary folder.
 *
 * @param {*} file Path.
 * @returns {string|null} Path, or null for a file outside the Mod.
 */
function inTemp(file) {
  if (typeof file !== 'string') {
    return null;
  }
  const relative = path.relative(ROOT, path.resolve(file));
  return relative.startsWith('..') || path.isAbsolute(relative) ? null : path.join(TEMP, relative);
}

const exists = fs.existsSync;
for (const name of ['readFileSync', 'readdirSync', 'statSync']) {
  const real = fs[name];
  fs[name] = (file, ...args) => {
    const temp = inTemp(file);
    return real(temp && exists(temp) ? temp : file, ...args);
  };
}
const write = fs.writeFileSync;
fs.writeFileSync = (file, ...args) => {
  const temp = inTemp(file);
  if (temp) {
    fs.mkdirSync(path.dirname(temp), { recursive: true });
  }
  write(temp ?? file, ...args);
};

registerHooks({
  resolve(specifier, context, next) {
    const found = next(specifier, context);
    const url = found.url.startsWith('file:') ? new URL(found.url) : null;
    const temp = url && inTemp(fileURLToPath(url));
    // A file in the temporary folder may load the real one it stands in for
    const fromTemp = context.parentURL?.startsWith(pathToFileURL(TEMP).href);
    return temp && !fromTemp && exists(temp)
      ? { ...found, url: pathToFileURL(temp).href + url.search }
      : found;
  },
});

https.request = ({ path: address }, onResponse) => {
  const asked = new URL(address, 'https://translator.test').searchParams;
  const text = asked.get('q');
  const language = asked.get('tl');
  note(`ask ${language}: ${text}`);
  const request = new EventEmitter();
  const rule = REPLIES[text]?.times === 0 ? {} : (REPLIES[text] ?? {});
  if (rule.times) {
    rule.times -= 1;
  }
  let timedOut = () => {};
  request.setTimeout = (_, fn) => {
    timedOut = fn;
  };
  request.destroy = (error) => request.emit('error', error);
  request.end = () =>
    setImmediate(() => {
      if (rule.error) {
        request.emit('error', new Error(rule.error));
      } else if (rule.hang) {
        timedOut();
      } else {
        const response = new EventEmitter();
        response.statusCode = rule.status ?? 200;
        response.setEncoding = () => {};
        onResponse(response);
        response.emit('data', rule.body ?? JSON.stringify([[[`${language}(`], [text], [')']]]));
        response.emit('end');
      }
    });
  return request;
};

const later = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...args) => {
  if (ms >= 1000) {
    note(`wait ${ms}`);
  }
  return later(fn, Math.min(ms ?? 0, 1), ...args);
};

if (process.env.SANDBOX_TTY) {
  process.stdin.isTTY = true;
  process.stdout.isTTY = true;
}

syncBuiltinESMExports();
