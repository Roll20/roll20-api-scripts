import { SCRIPT_NAME, VERSION } from './constants.js';
import { handoutLink } from './handout.js';
import { OWNER_AREAS, deathTrackerInstalled, describeOwner, ownsArea } from './owners.js';
import { sandboxDeathSaveIntegrationNote } from './sandbox.js';
import { AURA1_SHAPE_CHOICES, AURA2_SHAPE_CHOICES } from './shapes.js';
import { escapeForChat, isHex6 } from './utils.js';

/** Colours and inline styles shared by the GM menu and the settings snapshot. */
export const MENU_STYLE = {
  outer:
    'border:1px solid #2e5d78;border-radius:6px;overflow:hidden;background-color:#f4f8fb;color:#1b2b36;font-size:9pt;box-shadow:2px 2px 2px #9aa9b5',
  header: 'background-color:#2e5d78;color:#fff;text-align:center;font-weight:bold;font-size:10pt;padding:4px 6px',
  subheader: 'font-weight:normal;font-size:8pt;color:#d8e8f2',
  actions: 'text-align:center;padding:4px 2px;background-color:#dfeaf2;border-bottom:1px solid #b8ccd9',
  section:
    'background-color:#76add6;color:#fff;font-weight:bold;font-size:8.5pt;padding:2px 6px;letter-spacing:0.3px;text-transform:uppercase',
  table: 'width:100%;border-collapse:collapse',
  label: 'padding:2px 6px;text-align:left;vertical-align:middle',
  control: 'padding:2px 4px;text-align:right;vertical-align:middle;white-space:nowrap',
  note: 'padding:2px 6px 4px 6px;font-size:8pt;line-height:1.25em;color:#5b6b78;text-align:left',
  warn: 'padding:2px 6px 4px 6px;font-size:8pt;line-height:1.25em;color:#8a5a00;text-align:left',
  gridHead: 'padding:2px 4px;text-align:center;font-size:8pt;color:#5b6b78',
  btn: 'display:inline-block;min-width:40px;padding:1px 6px;margin:1px;border:1px solid #1f4f6b;border-radius:4px;background-color:#3b82ad;color:#fff;font-size:8.5pt;font-weight:bold;text-align:center;text-decoration:none',
  off: 'background-color:#a84d4d;border-color:#6e2b2b',
  neutral: 'background-color:#9aa5ad;border-color:#6b757c',
  action: 'background-color:#2e5d78;border-color:#1b3a4c',
};
/**
 * Builds one control for the menu (a clickable button) or the snapshot (a read-only pill).
 *
 * @param {boolean} interactive  - True for a chat button, false for a read-only pill.
 * @param {string}  label        - Visible text (already escaped where needed).
 * @param {string}  [href]       - API command run by the button.
 * @param {object}  [opts]       - Extra options.
 * @param {string}  [opts.style] - Additional inline CSS.
 * @param {string}  [opts.title] - Hover tooltip.
 * @returns {string} HTML for the control.
 */
export function menuControl(interactive, label, href, { style = '', title = '' } = {}) {
  const css = `${MENU_STYLE.btn};${style}`;
  const tip = title ? ` title="${escapeForChat(title)}"` : '';
  return interactive && href
    ? `<a style="${css}" href="${href}"${tip}>${label}</a>`
    : `<span style="${css}"${tip}>${label}</span>`;
}
/**
 * Builds a Yes/No control, red when off.
 *
 * @param {boolean} interactive - Button or pill.
 * @param {boolean} value       - Current value.
 * @param {string}  href        - Toggle command.
 * @returns {string} HTML for the control.
 */
export function menuToggle(interactive, value, href) {
  return menuControl(interactive, value ? 'Yes' : 'No', href, { style: value ? '' : MENU_STYLE.off });
}
/**
 * Builds a Yes/No/Off nameplate control: red for No, grey for Off.
 *
 * @param {boolean} interactive - Button or pill.
 * @param {string}  value       - 'Yes', 'No' or 'Off'.
 * @param {string}  href        - Command prefix; the value prompt is appended.
 * @returns {string} HTML for the control.
 */
export function menuName(interactive, value, href) {
  let style = '';
  if (value === 'No') style = MENU_STYLE.off;
  if (value === 'Off') style = MENU_STYLE.neutral;
  return menuControl(interactive, value, `${href} ?{Setting|Yes|No|Off}`, {
    style,
    title: 'Yes = always show, No = always hide, Off = leave the token setting alone',
  });
}
/**
 * Builds a titled menu section: a header bar followed by label/control rows.
 *
 * @param {string}   title - Section title.
 * @param {string[]} rows  - Row HTML from menuRow / menuNote.
 * @returns {string} Section HTML.
 */
export function menuSection(title, rows) {
  return `<div style="${MENU_STYLE.section}">${title}</div><table style="${MENU_STYLE.table}">${rows.join('')}</table>`;
}
/**
 * Builds one label/control row.
 *
 * @param {string} label   - Setting name.
 * @param {string} control - Control HTML.
 * @returns {string} Table row HTML.
 */
export function menuRow(label, control) {
  return `<tr><td style="${MENU_STYLE.label}">${label}</td><td style="${MENU_STYLE.control}">${control}</td></tr>`;
}
/**
 * Builds a full-width note row (small grey text, or amber for warnings).
 *
 * @param {string}  html   - Note content.
 * @param {boolean} [warn] - Use the warning colour.
 * @returns {string} Table row HTML ('' when html is empty).
 */
export function menuNote(html, warn = false) {
  return html ? `<tr><td colspan="2" style="${warn ? MENU_STYLE.warn : MENU_STYLE.note}">${html}</td></tr>` : '';
}
/**
 * Short label for a comma-separated list setting, e.g. "3 fields"; the full value goes in the tooltip.
 *
 * @param {string} list - Comma-separated names.
 * @returns {string} Summary label.
 */
export function listSummary(list) {
  const items = String(list || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (items.length === 0) return 'none';
  return items.length === 1 ? escapeForChat(items[0]) : `${items.length} fields`;
}
/**
 * Builds the settings panel shared by the GM menu (interactive) and the `!aura settings`
 * snapshot (read-only), so the two always show the same settings in the same layout.
 *
 * @param {boolean} interactive - True for the whispered GM menu, false for the public snapshot.
 * @returns {string} Panel HTML.
 */
export function buildSettingsPanel(interactive) {
  const s = state.HealthColors;
  const c = (label, href, opts) => menuControl(interactive, label, href, opts);
  const t = (value, href) => menuToggle(interactive, value, href);
  const n = (value, href) => menuName(interactive, value, href);
  const swatch = (hex) => `background-color:#${hex};color:#111;border-color:#555`;

  const actions = interactive
    ? `<div style="${MENU_STYLE.actions}">${[
        c('Update Selected', '!aura update', {
          style: MENU_STYLE.action,
          title: 'Re-colour the selected token(s) now',
        }),
        c('Refresh All', '!aura forceall', {
          style: MENU_STYLE.action,
          title: 'Re-colour every token on the page',
        }),
        c('Post Settings', '!aura settings', {
          style: MENU_STYLE.action,
          title: 'Post a read-only copy of these settings to game chat',
        }),
      ].join('')}</div>`
    : '';

  const ownerRow = (area, word) =>
    menuRow(
      OWNER_AREAS[area].label,
      c(
        escapeForChat(describeOwner(area)),
        `!aura owner ${word} ?{${OWNER_AREAS[area].label.replace('&amp;', 'and')}|HealthColors|DeathTracker|Off,off}`,
        { style: ownsArea(area) ? '' : MENU_STYLE.neutral },
      ),
    );
  const owners = menuSection('Who handles what', [
    ownerRow('deathSaves', 'deathsaves'),
    ownerRow('colours', 'colours'),
    ownerRow('effects', 'effects'),
    menuNote(
      deathTrackerInstalled()
        ? 'Shared with DeathTracker: changing these here changes them there too.'
        : 'DeathTracker is not installed, so HealthColors handles these unless set to Off.',
    ),
  ]);

  const general = menuSection('General', [
    menuRow('Enabled', t(s.auraColorOn, s.auraColorOn ? '!aura off' : '!aura on')),
    menuRow('Health bar', c(s.auraBar, '!aura bar ?{Health bar|1|2|3|4}')),
    menuRow(
      'Colour with',
      c(s.auraTint ? 'Tint' : 'Aura 1', '!aura tint', { title: 'Switch between Aura 1 ring and token tint' }),
    ),
    menuRow('Palette', c(s.colorPalette, '!aura palette ?{Palette|default|colorblind}')),
    menuRow(
      'Show at or below HP %',
      c(`PC ${s.auraPercPC} / NPC ${s.auraPerc}`, '!aura perc ?{PC percent|100} ?{NPC percent|100}', {
        title: '0 = never, 100 = always',
      }),
    ),
    menuRow('Track unlinked tokens', t(s.OneOff, '!aura oneoff')),
  ]);

  const tracking = menuSection('Tracking &amp; markers', [
    menuRow('Track PCs / NPCs', `${t(s.PCAura, '!aura pc')}${t(s.NPCAura, '!aura npc')}`),
    menuRow('Dead marker PCs / NPCs', `${t(s.auraDeadPC, '!aura deadPC')}${t(s.auraDead, '!aura dead')}`),
  ]);

  const names =
    `<div style="${MENU_STYLE.section}">Nameplates</div><table style="${MENU_STYLE.table}">` +
    `<tr><td></td><td style="${MENU_STYLE.gridHead}">PCs</td><td style="${MENU_STYLE.gridHead}">NPCs</td></tr>` +
    `<tr><td style="${MENU_STYLE.label}">GM sees</td><td style="${MENU_STYLE.control};text-align:center">${n(s.GM_PCNames, '!aura gmpc')}</td><td style="${MENU_STYLE.control};text-align:center">${n(s.GM_NPCNames, '!aura gmnpc')}</td></tr>` +
    `<tr><td style="${MENU_STYLE.label}">Players see</td><td style="${MENU_STYLE.control};text-align:center">${n(s.PCNames, '!aura pcpc')}</td><td style="${MENU_STYLE.control};text-align:center">${n(s.NPCNames, '!aura pcnpc')}</td></tr></table>`;

  const aura = menuSection('Aura 1 ring', [
    menuRow('Radius (units)', c(String(s.AuraSize), `!aura size ?{Radius in page units|${s.AuraSize}}`)),
    menuRow('Shape', c(escapeForChat(s.Aura1Shape), `!aura a1shape ?{Shape|${AURA1_SHAPE_CHOICES}}`)),
    menuRow('Opacity %', c(String(s.auraOpacity), `!aura opacity ?{Opacity % (1-100)|${s.auraOpacity}}`)),
    menuRow('Lock for players', t(s.auraLockPlayers, '!aura lock')),
    menuNote(s.auraTint ? 'Tint mode is on: these apply when you switch back to Aura 1.' : ''),
  ]);

  const fx = menuSection('Effects &amp; sound', [
    menuRow('Heal / hurt FX', t(s.FX, '!aura fx')),
    menuRow(
      'Heal effect',
      c(escapeForChat(s.HealFX), `!aura heal ?{Heal FX (hex colour, effect name or default)|${s.HealFX}}`, {
        style: isHex6(s.HealFX) ? swatch(s.HealFX) : '',
      }),
    ),
    menuRow(
      'Hurt effect',
      c(escapeForChat(s.HurtFX), `!aura hurt ?{Hurt FX (hex colour, effect name or default)|${s.HurtFX}}`, {
        style: isHex6(s.HurtFX) ? swatch(s.HurtFX) : '',
      }),
    ),
    menuRow('Death sound', c(escapeForChat(s.auraDeadFX), `!aura deadfx ?{Jukebox track(s) or None|${s.auraDeadFX}}`)),
    interactive ? menuRow('Effect list', c('List FX', '!aura listfx')) : '',
  ]);

  const deathSaves = menuSection('Death Save Integration', [
    menuNote(interactive ? sandboxDeathSaveIntegrationNote() : '', true),
    menuNote(
      ownsArea('deathSaves')
        ? ''
        : `Death saves and 0 HP markers are handled by ${describeOwner('deathSaves')}, so these settings are not used.`,
      true,
    ),
    menuRow('Enabled', t(s.deathSavesOn, '!aura deathsaves toggle')),
    menuRow(
      'Success fields',
      c(
        listSummary(s.dsSuccessAttr),
        `!aura deathsaves success ?{Success field(s), comma-separated|${s.dsSuccessAttr}}`,
        {
          title: s.dsSuccessAttr,
        },
      ),
    ),
    menuRow(
      'Failure fields',
      c(
        listSummary(s.dsFailureAttr),
        `!aura deathsaves failure ?{Failure field(s), comma-separated|${s.dsFailureAttr}}`,
        {
          title: s.dsFailureAttr,
        },
      ),
    ),
    menuRow(
      'Dying / stable marker',
      `${c(escapeForChat(s.dsDyingMarker || 'none'), `!aura deathsaves dyingmarker ?{Dying marker|${s.dsDyingMarker}}`)}` +
        `${c(escapeForChat(s.dsStableMarker || 'none'), `!aura deathsaves stablemarker ?{Stable marker|${s.dsStableMarker}}`)}`,
    ),
    menuRow('Dead marker', menuControl(false, 'Red X', '', { style: MENU_STYLE.neutral })),
    interactive
      ? menuRow('Tools', `${c('Sync Selected', '!aura deathsaves sync')}${c('Markers', '!aura deathsaves markers')}`)
      : '',
  ]);

  const reference = menuSection('Reference values (not applied)', [
    menuRow(
      'Aura 1 colour',
      c(s.Aura1Color, `!aura a1tint ?{Colour (6-digit hex)|${s.Aura1Color}}`, { style: swatch(s.Aura1Color) }),
    ),
    menuRow(
      'Aura 2 radius / shape',
      `${c(String(s.Aura2Size), `!aura a2size ?{Radius|${s.Aura2Size}}`)}${c(
        escapeForChat(s.Aura2Shape),
        `!aura a2shape ?{Shape|${AURA2_SHAPE_CHOICES}}`,
      )}`,
    ),
    menuRow(
      'Aura 2 colour',
      c(s.Aura2Color, `!aura a2tint ?{Colour (6-digit hex)|${s.Aura2Color}}`, { style: swatch(s.Aura2Color) }),
    ),
  ]);

  const footer = interactive
    ? `<div style="${MENU_STYLE.actions};border-top:1px solid #b8ccd9;border-bottom:0">${c('Open Help', handoutLink())}${c(
        'Rebuild Help',
        '!aura handout',
      )}</div>`
    : '';

  const title = interactive ? 'HealthColors' : 'HealthColors Settings';
  return [
    `<div style="${MENU_STYLE.outer}">`,
    `<div style="${MENU_STYLE.header}">${title} <span style="${MENU_STYLE.subheader}">v${VERSION}</span></div>`,
    actions,
    owners,
    general,
    tracking,
    names,
    aura,
    fx,
    deathSaves,
    reference,
    footer,
    `</div>`,
  ].join('');
}
/**
 * Renders and whispers the interactive HealthColors settings menu to the GM.
 */
export function showMenu() {
  sendChat(SCRIPT_NAME, `/w GM ${buildSettingsPanel(true)}`);
}
/**
 * Posts a read-only settings snapshot to public game chat (all players).
 * Triggered by `!aura settings` on demand; not called automatically after changes.
 */
export function showSettingsInGameChat() {
  sendChat(SCRIPT_NAME, buildSettingsPanel(false));
}
