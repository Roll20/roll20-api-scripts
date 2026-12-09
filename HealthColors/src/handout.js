import {
  BEACON_SANDBOX_MIN_VERSION,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HANDOUT_NAME,
  SCRIPT_NAME,
  VERSION,
} from './constants.js';
import { COLOR_PALETTES, DEFAULTS } from './defaults.js';
import { getTokenObserverScripts, isObserverScriptAvailable } from './observers.js';
import { deathTrackerInstalled } from './owners.js';
import { describeSandbox } from './sandbox.js';

/**
 * Command reference shown in the help handout, grouped by section. Each row is
 * [command, description]. Keep this in step with the chat handler and README.
 */
export const HANDOUT_COMMANDS = [
  [
    'General',
    [
      ['!aura', 'Open the interactive GM settings menu.'],
      ['!aura settings', 'Post a read-only settings snapshot to game chat.'],
      ['!aura handout', 'Rebuild this help handout.'],
      ['!aura on / !aura off', 'Turn HealthColors on or off for the whole game.'],
      ['!aura forceall', 'Re-colour every token on the Objects layer.'],
      ['!aura update', 'Re-colour the selected tokens only.'],
      ['!aura reset', 'Reset all settings to factory defaults.'],
      ['!aura reset-all', 'Restore defaults, rebuild the default FX and refresh every token.'],
    ],
  ],
  [
    'Who handles what (shared with DeathTracker)',
    [
      [
        '!aura owner deathsaves <HealthColors|DeathTracker|off>',
        'Who tracks death saves and sets the dying, stable and dead markers.',
      ],
      ['!aura owner colours <HealthColors|DeathTracker|off>', 'Who colours tokens by health (aura or tint).'],
      ['!aura owner effects <HealthColors|DeathTracker|off>', 'Who plays the hurt and heal effects.'],
    ],
  ],
  [
    'Health tracking',
    [
      ['!aura bar <1-4>', 'Choose the token bar that holds HP. Bar 4 needs Maximum Token Bubbles/Bars set to 4.'],
      ['!aura tint', 'Switch between Aura 1 mode and Tint mode.'],
      ['!aura palette <default|colorblind>', 'Choose the health colour palette.'],
      ['!aura perc <PC> <NPC>', 'HP % at or below which colour shows: 0 = never, 100 = always.'],
      ['!aura pc / !aura npc', 'Track health on player-character / NPC tokens.'],
      ['!aura dead / !aura deadPC', 'Add the dead (Red X) marker to NPCs / PCs at 0 HP.'],
      ['!aura oneoff', 'Also track tokens that are not linked to a character.'],
    ],
  ],
  [
    'Aura 1 health ring (aura mode)',
    [
      ['!aura size <n>', 'Ring radius in page units (usually feet) beyond the token edge. Default 0.35.'],
      [
        '!aura a1shape <shape>',
        'Ring shape: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border or Hex Border.',
      ],
      ['!aura opacity <1-100>', 'Ring opacity in percent. 100 = solid.'],
      ['!aura lock', 'Stop (or allow) controlling players editing Aura 1.'],
    ],
  ],
  [
    'Reference values (not applied to tokens)',
    [
      ['!aura a1tint <hex>', 'Aura 1 colour reference (aura mode colours the ring by health).'],
      ['!aura a2size <n>', 'Aura 2 radius reference.'],
      ['!aura a2shape <shape>', 'Aura 2 shape reference (any of the six Roll20 shapes).'],
      ['!aura a2tint <hex>', 'Aura 2 colour reference.'],
    ],
  ],
  [
    'Nameplates',
    [
      ['!aura gmpc <Yes|No|Off>', 'GM sees PC nameplates: Yes = always, No = never, Off = leave Roll20 setting.'],
      ['!aura gmnpc <Yes|No|Off>', 'GM sees NPC nameplates.'],
      ['!aura pcpc <Yes|No|Off>', 'Players see PC nameplates.'],
      ['!aura pcnpc <Yes|No|Off>', 'Players see NPC nameplates.'],
    ],
  ],
  [
    'Effects and sound',
    [
      ['!aura fx', 'Turn heal/hurt particle effects on or off.'],
      [
        '!aura heal <effect>',
        'Heal effect: a hex colour, a built-in effect (glow-holy), a custom FX name/id, or default.',
      ],
      ['!aura hurt <effect>', 'Hurt effect: same formats as heal (e.g. explode-blood).'],
      ['!aura listfx', 'List custom FX with Heal/Hurt buttons, plus the built-in effect names.'],
      ['!aura reset-fx', 'Rebuild the -DefaultHeal and -DefaultHurt custom FX.'],
      ['!aura deadfx <track>', 'Jukebox track(s) to play when a token dies (comma-separate for random), or None.'],
    ],
  ],
  [
    'Death Save Integration (optional, PCs only)',
    [
      ['!aura deathsaves on / off / toggle', 'Turn Death Save Integration on or off.'],
      ['!aura deathsaves success <attr,…>', 'Success field name(s).'],
      ['!aura deathsaves failure <attr,…>', 'Failure field name(s).'],
      ['!aura deathsaves dyingmarker <tag>', 'Marker for a dying PC (default skull).'],
      ['!aura deathsaves stablemarker <tag>', 'Marker for a stable PC (default green).'],
      ['!aura deathsaves markers', "List the campaign's status-marker tags."],
      ['!aura deathsaves sync', 'Re-check death-save markers for the selected tokens now.'],
      ['!aura deathsaves debug', 'Diagnostic report for the selected tokens.'],
      ['!aura deathsaves watch [status|reset|off]', 'Debug watcher for the configured fields.'],
      ['!aura deathsaves watchstatus', 'Debug: show the watched fields and characters.'],
      ['!aura deathsaves attrs [filter]', "Debug: list the selected character's legacy attributes."],
    ],
  ],
];
/** Per-character attributes for the help handout: [name, controls, values]. */
export const HANDOUT_ATTRIBUTES = [
  ['USECOLOR', 'Health colour', 'YES = colour this character by health · NO = never colour its tokens.'],
  [
    'USEBLOOD',
    'Hurt FX',
    'DEFAULT = global hurt effect · OFF / NO = no HealthColors FX at all for this character · a hex colour · one or more effect names (built-in or custom), comma-separated.',
  ],
  [
    'USEHEAL',
    'Heal FX',
    'DEFAULT = global heal effect · OFF / NO = no heal FX for this character · a hex colour · one or more effect names, comma-separated.',
  ],
];
/** Optional integrations (besides Death Save Integration) for the help handout: [title, text]. */
export const HANDOUT_INTEGRATIONS = [
  [
    'TokenMod',
    'When TokenMod is installed, HealthColors listens for its token changes, so HP set with !token-mod updates colours, markers and FX like a manual edit.',
  ],
  [
    'SmartAoE',
    "When SmartAoE is installed, HealthColors listens for its token changes, so area damage and healing it applies re-colour tokens and update dead markers. If an AoE has a zeroHPmarker set, SmartAoE's marker is used instead: HealthColors adds no dead (or dying) marker to a token at 0 HP that already carries a SmartAoE 0 HP marker. The death sound still plays.",
  ],
  [
    'DeathTracker',
    "HealthColors and DeathTracker 1.0 or later can both track death saves with the dying, stable and dead markers, colour tokens by health, and play hurt and heal effects. 'Who handles what' in the menu chooses HealthColors, DeathTracker or Off for each, and DeathTracker's settings show the same choice: changing it in either Mod changes it for both. At first DeathTracker handles death saves and HealthColors the colours and effects; without DeathTracker, HealthColors handles all three. The death sound and nameplates are always HealthColors', and the bloodied marker always DeathTracker's.",
  ],
  [
    'AlterBars, ChatSetAttr and other attribute scripts',
    'Scripts that change the HP attribute instead of the token bar are picked up by the attribute listener; no set-up is needed.',
  ],
  [
    'One-Click install options',
    'Every setting can be pre-set in the One-Click install dialog. Values are applied on first start and whenever the dialog is saved; in-game !aura changes are kept between saves.',
  ],
  [
    'Script API',
    "Other scripts can ask HealthColors to re-colour a token with HealthColors.Update(token, prev), where prev is the token's previous values (or {}).",
  ],
];
/** Tips & troubleshooting entries for the help handout: [title, text]. Mirrors the README. */
export const HANDOUT_TIPS = [
  [
    'Aura visibility',
    'The ring radius is in page units from the token edge. The default 0.35 can look subtle; raise it (e.g. 3) or use a border shape for a bolder ring.',
  ],
  [
    'Manual changes',
    'In aura mode, manual Aura 1 colour, radius or shape changes are put back when HP changes or the token is saved. Use Shape Keep to manage shapes yourself, or tint mode to keep Aura 1 free.',
  ],
  [
    'Auto shape',
    'Auto uses Hex on hex-grid pages (vertical or horizontal) once the radius is at least one grid cell (e.g. 5 ft), and Circle otherwise. Roll20 draws hex and square auras in whole grid cells, so a small radius shows little or nothing with those shapes.',
  ],
  [
    'Upgraded from 2.3 or earlier',
    'If Aura 1 Shape shows Keep, the old default Circle was switched so existing shapes were not changed. Pick Auto or another shape to let HealthColors manage it.',
  ],
  [
    'Palette changes',
    'Changing the palette, radius, shape, opacity or player lock refreshes every token straight away.',
  ],
  ['One-off tokens', 'Turn on One Offs to colour tokens that are not linked to a character.'],
  ['Missing max HP', 'A token with no max in the health bar is left uncoloured until a max is set.'],
  ['Bar 4', 'Bar 4 only works when Game Settings → Maximum Token Bubbles/Bars is set to 4.'],
  [
    '"FX … not found" whisper',
    "A configured custom FX (global heal/hurt or a character's USEBLOOD/USEHEAL) no longer exists. Run !aura listfx and choose a valid effect; the default burst plays meanwhile.",
  ],
  [
    'FX colours look wrong',
    'Some sandbox/browser combinations draw FX colours inaccurately. HealthColors updates its default FX objects and spawns them by id to keep colours consistent; !aura reset-fx rebuilds them.',
  ],
  [
    'Death-save markers not updating',
    'On D&D 2024 sheets switch the game to Mod Script Sandbox v1.5. Use !aura deathsaves debug on the token, and !aura deathsaves sync to force a re-check.',
  ],
  [
    'This handout',
    'It is rebuilt when the script loads and after each setting change. Run !aura handout if it goes missing.',
  ],
];
/**
 * Inline styles for the help handout (matches the GM menu's colours). Roll20 strips <style> blocks, so there is no
 * dark-mode media query: body text inherits the theme's colour, accents are mid-tones that read on light and dark
 * backgrounds, and tints are semi-transparent grey.
 */
export const HANDOUT_STYLE = {
  outer: 'font-family:Arial,sans-serif;font-size:13px;',
  header: 'background-color:#2e5d78;color:#fff;padding:10px 12px;border-radius:6px;',
  h1: 'margin:0;font-size:20px;color:#fff;',
  subtitle: 'margin:4px 0 0 0;font-size:12px;color:#d8e8f2;',
  h2: 'margin:18px 0 6px 0;font-size:16px;color:#3d8bbd;border-bottom:2px solid #76ADD6;padding-bottom:2px;',
  h3: 'margin:12px 0 4px 0;font-size:14px;color:#3d8bbd;',
  p: 'margin:4px 0 8px 0;line-height:1.4;',
  table: 'width:100%;border-collapse:collapse;margin:4px 0 10px 0;',
  th: 'background-color:#2e6f96;color:#fff;text-align:left;padding:4px 6px;',
  td: 'padding:4px 6px;border-bottom:1px solid rgba(128,128,128,0.35);vertical-align:top;',
  code: 'font-family:monospace;white-space:nowrap;',
  footer: 'margin-top:16px;font-size:11px;opacity:0.75;',
};
/**
 * Escapes text for handout HTML.
 *
 * @param {*} text - Value to escape.
 * @returns {string} HTML-safe text.
 */
export function escapeHandoutHtml(text) {
  return String(text ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}
/**
 * Builds a handout table.
 *
 * @param {string[]}   headings - Column headings.
 * @param {string[][]} rows     - Cell values (already HTML) per row.
 * @returns {string} Table HTML.
 */
export function handoutTable(headings, rows) {
  const S = HANDOUT_STYLE;
  const head = headings.map((h) => `<th style="${S.th}">${h}</th>`).join('');
  const body = rows.map((cells) => `<tr>${cells.map((c) => `<td style="${S.td}">${c}</td>`).join('')}</tr>`).join('');
  return `<table style="${S.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
/**
 * Wraps text as inline code in the handout.
 *
 * @param {string} text - Plain text.
 * @returns {string} HTML.
 */
export function handoutCode(text) {
  return `<span style="${HANDOUT_STYLE.code}">${escapeHandoutHtml(text)}</span>`;
}
/**
 * Generates the help handout HTML, including a snapshot of the current settings.
 *
 * @returns {string} Handout notes HTML.
 */
export function buildHandoutHtml() {
  const S = HANDOUT_STYLE;
  const s = state.HealthColors || DEFAULTS;
  const yesNo = (v) => (v ? 'Yes' : 'No');
  const p = (html) => `<p style="${S.p}">${html}</p>`;

  const overview =
    `<h2 style="${S.h2}">Overview</h2>` +
    p(
      'HealthColors colours each token by its health so everyone can see how hurt it is at a glance. ' +
        'In <b>aura mode</b> it draws an Aura 1 health ring; in <b>tint mode</b> it tints the whole token. ' +
        'Colours move from healthy to hurt along the chosen palette, turn black at 0 HP and blue above max HP. ' +
        `Type ${handoutCode('!aura')} for the settings menu. This handout is GM-only and is rebuilt every time the script loads or a setting changes.`,
    );

  const shapes =
    `<h2 style="${S.h2}">Aura shapes &amp; appearance</h2>` +
    p('In aura mode HealthColors owns Aura 1 on every coloured token and sets:') +
    handoutTable(
      ['Setting', 'Command', 'What it does'],
      [
        ['Radius', handoutCode('!aura size <n>'), 'Page units beyond the token edge (feet on a standard 5 ft grid).'],
        [
          'Shape',
          handoutCode('!aura a1shape <shape>'),
          '<b>Auto</b> = Hex on hex-grid pages when the radius is at least one grid cell, otherwise Circle. <b>Auto Border</b> = the outline versions. ' +
            "<b>Keep</b> = never change the token's shape. Or pick Circle, Square, Hex, Circle Border, Square Border or Hex Border. " +
            'Border shapes draw an outline without shading the token. Two-word shapes can be typed with or without the space.',
        ],
        ['Opacity', handoutCode('!aura opacity <1-100>'), 'Below 100 the map shows through the ring.'],
        [
          'Player lock',
          handoutCode('!aura lock'),
          'Stops controlling players editing Aura 1 while HealthColors manages it.',
        ],
      ],
    ) +
    p(
      'Changing any of these refreshes every token straight away. Manual Aura 1 changes in aura mode are put back when HP changes or the token is saved ' +
        '(use Shape <b>Keep</b> to manage shapes yourself). Switching to tint mode clears Aura 1, returns its shape to Circle (unless Keep) and lets players edit it again. ' +
        'Aura 2 is never touched by HealthColors.',
    );

  const commands =
    `<h2 style="${S.h2}">Commands</h2>` +
    HANDOUT_COMMANDS.map(
      ([section, rows]) =>
        `<h3 style="${S.h3}">${escapeHandoutHtml(section)}</h3>` +
        handoutTable(
          ['Command', 'Description'],
          rows.map(([cmd, desc]) => [handoutCode(cmd), escapeHandoutHtml(desc)]),
        ),
    ).join('');

  const swatch = (rgb) => {
    // eslint-disable-next-line no-bitwise
    const hex = `#${((1 << 24) + (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]).toString(16).slice(1).toUpperCase()}`;
    return `<span style="display:inline-block;width:14px;height:14px;border:1px solid #888;vertical-align:middle;background-color:${hex};"></span> ${hex}`;
  };
  const palettes =
    `<h2 style="${S.h2}">Colour palettes</h2>` +
    p(
      `Choose with ${handoutCode('!aura palette <name>')}; all tokens refresh straight away. Colours blend smoothly from High (100 % HP) through Mid (50 %) to Low (just above 0).`,
    ) +
    handoutTable(
      ['Palette', 'High (100 %)', 'Mid (50 %)', 'Low (near 0)', 'Dead (0 HP)'],
      Object.entries(COLOR_PALETTES).map(([name, c]) => [
        `${handoutCode(name)}${name === s.colorPalette ? ' <b>(in use)</b>' : ''}`,
        swatch(c.high),
        swatch(c.mid),
        swatch(c.low),
        swatch(c.dead),
      ]),
    ) +
    p(`Above max HP (temporary HP) the colour is always blue ${swatch([0, 0, 255])}.`);

  const attributes =
    `<h2 style="${S.h2}">Attribute reference</h2>` +
    p(
      'HealthColors adds these attributes to a character the first time it processes it (USECOLOR as <b>YES</b>, the others as <b>DEFAULT</b>). ' +
        'Edit them on the Attributes &amp; Abilities tab to make one character differ from the global settings.',
    ) +
    handoutTable(
      ['Attribute', 'Controls', 'Values'],
      HANDOUT_ATTRIBUTES.map(([name, controls, values]) => [
        handoutCode(name),
        escapeHandoutHtml(controls),
        escapeHandoutHtml(values),
      ]),
    ) +
    p(
      'A list such as <i>splatter-blood, Bone Shards</i> plays every entry. A custom FX that no longer exists falls back to the default effect and the GM is whispered once.',
    );

  const integrations =
    `<h2 style="${S.h2}">Optional integrations</h2>` +
    `<h3 style="${S.h3}">Death Save Integration${s.deathSavesOn ? ' (on)' : ' (off)'}</h3>` +
    p(
      `Off by default; turn on with ${handoutCode('!aura deathsaves on')}. For player characters at 0 HP it shows <b>dying</b> (default ${handoutCode('skull')}), ` +
        `<b>stable</b> after 3 successes (default ${handoutCode('green')}) and <b>dead</b> after 3 failures (Red X), updating automatically from the watched death-save fields. ` +
        'NPCs keep the plain dead marker. Rules in order: 3+ failures = dead, else 3+ successes = stable, else dying. Healing above 0 HP clears the markers.',
    ) +
    p(
      `Watched fields: success ${handoutCode(s.dsSuccessAttr)}, failure ${handoutCode(s.dsFailureAttr)}. ` +
        `For a custom marker such as Unconscious, get its exact tag from ${handoutCode('!aura deathsaves markers')}. ` +
        `D&amp;D 2024 (Beacon) sheets need Mod Script Sandbox v${BEACON_SANDBOX_MIN_VERSION} (Game Settings → Mod Scripts). This game's sandbox: ${escapeHandoutHtml(describeSandbox())}.`,
    ) +
    HANDOUT_INTEGRATIONS.map(([title, body]) => {
      const isObserver = getTokenObserverScripts().some((e) => e.name === title);
      let status = '';
      if (isObserver) status = isObserverScriptAvailable(title) ? ' (detected)' : ' (not installed)';
      if (title === 'DeathTracker') status = deathTrackerInstalled() ? ' (detected)' : ' (not installed)';
      return `<h3 style="${S.h3}">${escapeHandoutHtml(title + status)}</h3>${p(escapeHandoutHtml(body))}`;
    }).join('');

  const tips =
    `<h2 style="${S.h2}">Tips &amp; troubleshooting</h2>` +
    `<ul style="${S.p}">${HANDOUT_TIPS.map(([title, body]) => `<li style="margin-bottom:4px;"><b>${escapeHandoutHtml(title)}:</b> ${escapeHandoutHtml(body)}</li>`).join('')}</ul>`;

  const current =
    `<h2 style="${S.h2}">Current settings</h2>` +
    handoutTable(
      ['Setting', 'Value'],
      [
        ['Enabled', yesNo(s.auraColorOn)],
        ['Health bar', s.auraBar],
        ['Mode', s.auraTint ? 'Tint' : 'Aura 1'],
        ['Palette', s.colorPalette],
        ['Show at or below HP % (PC / NPC)', `${s.auraPercPC} / ${s.auraPerc}`],
        ['Track PCs / NPCs', `${yesNo(s.PCAura)} / ${yesNo(s.NPCAura)}`],
        ['Dead marker on PCs / NPCs', `${yesNo(s.auraDeadPC)} / ${yesNo(s.auraDead)}`],
        ['Aura 1 radius (units)', s.AuraSize],
        ['Aura 1 shape', s.Aura1Shape],
        ['Aura 1 opacity %', s.auraOpacity],
        ['Lock Aura 1 (players)', yesNo(s.auraLockPlayers)],
        ['One-off tokens', yesNo(s.OneOff)],
        ['Heal / hurt FX', `${yesNo(s.FX)} (${s.HealFX} / ${s.HurtFX})`],
        ['Death sound', s.auraDeadFX],
        ['Death Save Integration', yesNo(s.deathSavesOn)],
      ].map(([k, v]) => [escapeHandoutHtml(k), escapeHandoutHtml(v)]),
    );

  const footer = `<p style="${S.footer}">${SCRIPT_NAME} v${VERSION} · Original author DXWarlock · 1.7.1 edit by Surok · v2 by MidNiteShadow7</p>`;

  return (
    `<div style="${S.outer}">` +
    `<div style="${S.header}"><h1 style="${S.h1}">${SCRIPT_NAME}</h1>` +
    `<p style="${S.subtitle}">Version ${VERSION} · Help &amp; Reference</p></div>` +
    `${overview}${commands}${shapes}${palettes}${attributes}${integrations}${tips}${current}${footer}</div>`
  );
}
/**
 * Creates the GM-only help handout, or rewrites its notes when it already exists.
 * Extra handouts with the same name are left alone (only the first is updated).
 *
 * @returns {object|undefined} The handout object.
 */
export function installHandout() {
  try {
    const html = buildHandoutHtml();
    const handout =
      findObjs({ _type: 'handout', name: HANDOUT_NAME })[0] ||
      createObj('handout', {
        name: HANDOUT_NAME,
        inplayerjournals: '',
        controlledby: '',
        avatar: HANDOUT_ICON,
      });
    if (!handout) return undefined;
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    return handout;
  } catch (err) {
    log(`${SCRIPT_NAME}: could not update the help handout: ${err?.message || err}`);
    return undefined;
  }
}
/**
 * Journal link to the help handout for chat buttons.
 *
 * @returns {string} URL, or the rebuild command when the handout cannot be found.
 */
export function handoutLink() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_NAME })[0];
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : '!aura handout';
}
