// Loaded before scripts/sync-locales.mjs (node --import) so a test can run it
// on made-up locales: no locale file is read or written, nothing is sent to
// Google, and no time is spent waiting.
//
// FAKE_LOCALES holds the locales as JSON. Each file the script writes is
// printed as "WROTE <name> <JSON text>", each request as "ASKED <text>" and
// each wait as "WAITED <ms>".

import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import https from 'node:https';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';

const LOCALES = JSON.parse(process.env.FAKE_LOCALES);
const LOCALE_FILE = /[\\/]locales[\\/]locale[\\/]([^\\/?]+)\.js/;

const print = (line) => fs.writeSync(1, `${line}\n`);

// The made-up locales need not be languages this Mod has, and their URLs are
// not file URLs, so the coverage report leaves them out.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const code = LOCALE_FILE.exec(specifier)?.[1];
    return code
      ? { url: `fake-locale:${code}`, shortCircuit: true }
      : nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith('fake-locale:')) {
      return nextLoad(url, context);
    }
    const source = `export default ${JSON.stringify(LOCALES[url.slice(url.indexOf(':') + 1)])};`;
    return { format: 'module', source, shortCircuit: true };
  },
});

const { readdirSync, statSync, writeFileSync } = fs;
fs.readdirSync = (dir, ...rest) =>
  String(dir).endsWith(path.join('locales', 'locale'))
    ? [...Object.keys(LOCALES).map((code) => `${code}.js`), 'README.md']
    : readdirSync(dir, ...rest);
fs.statSync = (file, ...rest) =>
  LOCALE_FILE.test(String(file)) ? { mtimeMs: 1 } : statSync(file, ...rest);
fs.writeFileSync = (file, text, ...rest) => {
  if (LOCALE_FILE.test(String(file))) {
    print(`WROTE ${path.basename(file)} ${JSON.stringify(text)}`);
  } else {
    writeFileSync(file, text, ...rest);
  }
};
syncBuiltinESMExports();

const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...rest) => {
  print(`WAITED ${ms}`);
  return realSetTimeout(fn, 0, ...rest);
};

// The fake translator puts the language before the text, in lower case. Some
// words make it misbehave: Busy is refused once, and the others every time.
let busyLeft = 1;

/**
 * Answers a request as Google might.
 *
 * @param {string} text Text to translate.
 * @param {string} language Language code.
 * @returns {{status: number, body: string}|null} Reply, or null for none in time.
 */
function reply(text, language) {
  if (text.includes('Busy') && busyLeft > 0) {
    busyLeft -= 1;
    return { status: 429, body: 'slow down' };
  }
  if (text.includes('Forbidden')) {
    return { status: 403, body: 'no' };
  }
  if (text.includes('Slow')) {
    return null;
  }
  if (text.includes('Garbage')) {
    return { status: 200, body: '<html>' };
  }
  const masksKept = text.toLowerCase();
  const answer = text.includes('Drop') ? 'lost' : `${language} ${masksKept}`;
  return { status: 200, body: JSON.stringify([[[answer]]]) };
}

https.request = ({ path: requestPath }, onResponse) => {
  const query = new URLSearchParams(requestPath.split('?')[1]);
  const text = query.get('q');
  const request = new EventEmitter();
  let onTimeout;
  request.setTimeout = (ms, fn) => {
    onTimeout = fn;
  };
  request.destroy = (error) => request.emit('error', error);
  request.end = () => {
    print(`ASKED ${text}`);
    queueMicrotask(() => {
      const answer = reply(text, query.get('tl'));
      if (!answer) {
        onTimeout();
        return;
      }
      const response = new EventEmitter();
      response.statusCode = answer.status;
      response.setEncoding = () => {};
      onResponse(response);
      response.emit('data', answer.body);
      response.emit('end');
    });
  };
  return request;
};
