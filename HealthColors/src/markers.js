import { gmWhisper, makeBtn } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { escapeForChat } from './utils.js';

/**
 * Returns true when a marker tag is present in this campaign's marker list. Used to
 * warn the GM when they configure a marker (like a bare `unconscious`) that won't show.
 *
 * @param {string} tag - Bare marker tag (no `status_` prefix).
 * @returns {boolean} True when the marker exists in this game.
 */
export function markerTagExists(tag) {
  if (!tag) return false;
  const lower = tag.toLowerCase();
  let custom = [];
  try {
    custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
  } catch (err) {
    log(`${SCRIPT_NAME}: failed to parse token markers in markerTagExists: ${String(err)}`);
    custom = [];
  }
  // Match the TAG only (not the display name): a marker renders via `status_<tag>`,
  // so a bare name like `unconscious` whose real tag is `Unconscious::9912` is invalid.
  return custom.some((m) => String(m.tag) === tag || String(m.tag).toLowerCase() === lower);
}
/**
 * Builds the confirmation/warning line for a marker setting: confirms the value, or
 * warns it won't render and points to `!aura deathsaves markers` for the real tag.
 *
 * @param {string} label - 'Dying' or 'Stable'.
 * @param {string} tag   - The configured marker tag.
 * @returns {string} A message for gmWhisper.
 */
export function warnIfMarkerMissing(label, tag) {
  if (!tag) return `${label} marker disabled.`;
  const safeTag = escapeForChat(tag);
  if (markerTagExists(tag)) return `${label} marker set to "${safeTag}".`;
  return `${label} marker set to "${safeTag}" — ⚠ this isn't a marker in this game and won't render. Run !aura deathsaves markers to find the exact tag (custom markers look like Name::id).`;
}
/**
 * Whispers the GM the campaign's available status-marker tags so they can pick the
 * exact value for `!aura deathsaves dyingmarker/stablemarker`. Custom/library markers (e.g.
 * the D&D condition markers, including "Unconscious") have non-obvious tags — often
 * `name::id` — which is what must be used; this lists marker visuals + controls.
 */
export function whisperMarkerList() {
  let custom = [];
  try {
    custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
  } catch (err) {
    log(`${SCRIPT_NAME}: failed to parse token markers in whisperMarkerList: ${String(err)}`);
    custom = [];
  }
  const setBtnStyle =
    'width:auto;min-width:56px;padding-left:6px;padding-right:6px;color:#fff;text-decoration:none;font-weight:bold';
  const rows = custom
    .slice()
    .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
    .map((m) => {
      const name = escapeForChat(m.name || '(unnamed)');
      const tag = String(m.tag || m.name || '');
      const safeUrl = escapeForChat(m.url || '');
      const tagString = escapeForChat(tag || '-');
      const rendered = safeUrl
        ? `<img src="${safeUrl}" alt="${name}" title="${name}" style="width:18px;height:18px;vertical-align:middle;border:1px solid #2e5d78;border-radius:2px;background:#fff"/>`
        : `<span style="font-size:9pt;color:#333">(n/a)</span>`;
      const setDying = makeBtn(
        '<span style="color:#fff">Dying</span>',
        `!aura deathsaves dyingmarker ${tag}`,
        setBtnStyle,
      );
      const setStable = makeBtn(
        '<span style="color:#fff">Stable</span>',
        `!aura deathsaves stablemarker ${tag}`,
        setBtnStyle,
      );
      return `<tr><td style="padding:2px 4px;text-align:center">${rendered}</td><td style="padding:2px 4px;text-align:center;white-space:nowrap">${setDying}${setStable}</td><td style="padding:2px 4px;text-align:left"><strong>${tagString}</strong></td></tr>`;
    });

  const table = rows.length
    ? `<table style="width:100%;border-collapse:collapse;border:1px solid #2e5d78;background:#d8eaf5;color:#111"><thead><tr><th style="padding:3px 4px;text-align:center;border-bottom:1px solid #2e5d78">Marker</th><th style="padding:3px 4px;text-align:center;border-bottom:1px solid #2e5d78">Buttons</th><th style="padding:3px 4px;text-align:left;border-bottom:1px solid #2e5d78">Tag String</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
    : '<i>No campaign markers found.</i>';

  gmWhisper(
    `<strong>Campaign markers</strong><br><span style="font-weight:normal">Use buttons below to set <strong>dyingmarker</strong> or <strong>stablemarker</strong>.</span><br>${table}`,
  );
}
