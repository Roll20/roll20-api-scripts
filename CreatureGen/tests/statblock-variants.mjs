// The shapes a statblock reaches the Mod in, made from one plain-text copy,
// so the parser can be checked against each of them.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CORPUS_DIR = path.join(here, 'statblocks');
export const EXPECTED_DIR = path.join(CORPUS_DIR, 'expected');

/**
 * Lists the corpus statblocks.
 *
 * @returns {{name: string, text: string}[]} Name (file name without .txt) and text.
 */
export function corpus() {
  return fs
    .readdirSync(CORPUS_DIR)
    .filter((f) => f.endsWith('.txt'))
    .sort()
    .map((f) => ({
      name: f.replace(/\.txt$/, ''),
      text: fs.readFileSync(path.join(CORPUS_DIR, f), 'utf8').replaceAll('\r\n', '\n'),
    }));
}

const HEADINGS = /^(Defense|Offense|Tactics|Statistics|Base Statistics|Special Abilities|Ecology)$/;

/** Token GM notes before 2018: escape()d, lines joined with <br>. */
export function legacyGmNotes(text) {
  return escape(text.trim().split('\n').join('<br>'));
}

/** Rich-text GM notes: one paragraph per line, entities for special characters. */
export function richTextNotes(text) {
  return text
    .trim()
    .split('\n')
    .map(
      (l) =>
        `<p>${l
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll(' ', (m, i) => (i % 7 === 0 ? '&nbsp;' : m))}</p>`
    )
    .join('');
}

/** Rich-text GM notes stored escape()d. */
export function escapedRichText(text) {
  return escape(richTextNotes(text));
}

/** GM notes formatted as "code": one <pre> block. */
export function codeBlockNotes(text) {
  return `<pre>${text.trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>`;
}

/** PRD and d20pfsrd style: headings in capitals. */
export function capitalHeadings(text) {
  return text
    .split('\n')
    .map((l) => (HEADINGS.test(l.trim()) ? l.trim().toUpperCase() : l))
    .join('\n');
}

/**
 * Text copied from a PDF: every line after the name line wrapped at about
 * `width` characters on word boundaries.
 *
 * @param {string} text Plain text.
 * @param {number} [width=60] Wrap width.
 * @returns {string} Wrapped text.
 */
export function pdfWrapped(text, width = 60) {
  const out = [];
  for (const line of text.trim().split('\n')) {
    let rest = line;
    while (rest.length > width) {
      let cut = rest.lastIndexOf(' ', width);
      if (cut <= 0) {
        break;
      }
      // Never leave a lone word that looks like a label at the start of a line.
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut + 1);
    }
    out.push(rest);
  }
  return out.join('\n');
}
