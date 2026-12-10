// Stands in for Google Translate while tests/sync-locales.test.mjs runs the
// sync script: loaded first with --import, so no test uses the network.
//
// A text comes back with its language in front ("fr:Hello"), except for the
// ones below that go wrong. Each request is added to CT_TRANSLATE_LOG.

import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import https from 'node:https';

// The script's waits between requests, shortened
const wait = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...args) => wait(fn, Math.min(ms, 1), ...args);

let flakyTries = 0;

/** What the service answers for a text: a status and a body, or an error. */
function answer(text, language) {
  if (text === 'Flaky text' && (flakyTries += 1) === 1) return { status: 429, body: '' };
  if (text === 'Down text') return { error: new Error('network down') };
  if (text === 'Html text') return { status: 200, body: '<html>' };
  if (text === 'Odd text') return { status: 200, body: '{}' };
  if (text === 'Slow text') return { timeout: true };
  if (text.startsWith('Loses')) return { status: 200, body: JSON.stringify([[['perdu']]]) };
  // In two parts, as a long text comes, with the mask in lower case
  return { status: 200, body: JSON.stringify([[[`${language}:`], [text.toLowerCase()]]]) };
}

https.request = ({ path }, onResponse) => {
  const query = new URL(path, 'https://localhost').searchParams;
  const text = query.get('q');
  const language = query.get('tl');
  fs.appendFileSync(process.env.CT_TRANSLATE_LOG, `${language}|${text}\n`);
  const { status, body, error, timeout } = answer(text, language);
  const request = new EventEmitter();
  let onTimeout = () => {};
  request.setTimeout = (ms, fn) => {
    onTimeout = fn;
  };
  request.destroy = (reason) => request.emit('error', reason);
  request.end = () => {
    if (timeout) return onTimeout();
    if (error) return request.emit('error', error);
    const response = new EventEmitter();
    response.statusCode = status;
    response.setEncoding = () => {};
    onResponse(response);
    response.emit('data', body);
    return response.emit('end');
  };
  return request;
};
