// Writes the GM menu, a few chat cards and the Help handout to one HTML page, for a quick look in
// a browser: node tests/render-preview.mjs <out.html> [language]

import { writeFileSync } from 'node:fs';
import { createSandbox } from './roll20-stub.mjs';

const [out = 'preview.html', language = 'en-US'] = process.argv.slice(2);
const g = createSandbox();
g.token({ name: 'Goblin', hp: 10, max: 10 });
await g.ready();
if (language !== 'en-US') await g.command(`!aura set language ${language}`);
await g.command('!aura');
await g.command('!aura listfx');
await g.command('!aura nosuchthing');
const chat = g.chat.map((c) => `<div style="margin:6px 0">${c.text.replace(/^\/w (gm|GM|"[^"]*") /, '')}</div>`);
const page = `<!DOCTYPE html><meta charset="utf-8"><title>HealthColors preview</title>
<body style="display:flex;gap:24px;font-family:Arial;background:#f5f5f5;padding:12px">
<div style="flex:0 0 280px;background:#fff;padding:6px">${chat.join('')}</div>
<div style="flex:0 0 280px;background:#222;padding:6px">${chat.join('')}</div>
<div style="flex:1;max-width:760px">${g.handouts()[0].get('notes')}</div></body>`;
writeFileSync(out, page);
g.stop();
console.log(`Wrote ${out}`);
