import {
  button,
  buildButtonGrid,
  buildLine,
  buildNote,
  buildTable,
  buttonLines,
  gmWhisper,
  rowButtonWidths,
  VALUE_BUTTON_PX,
} from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { rich, tr } from './text.js';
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
 * Builds the confirmation (or warning) for a marker setting: confirms the value, or warns
 * that it will not show and points to `!aura deathsaves markers` for the real tag.
 *
 * @param {'dying'|'stable'} kind - Which marker.
 * @param {string} tag - The configured marker tag ('' when turned off).
 * @returns {{html: string, ok: boolean}} Message HTML and whether it is fine.
 */
export function describeMarkerSetting(kind, tag) {
  if (!tag) return { html: rich(`deathSaves.${kind}Disabled`), ok: true };
  if (markerTagExists(tag)) return { html: rich(`deathSaves.${kind}Set`, { tag }), ok: true };
  return { html: rich(`deathSaves.${kind}SetMissing`, { tag }), ok: false };
}
/**
 * Whispers the GM the campaign's status-marker tags so they can pick the exact value for
 * `!aura deathsaves dyingmarker/stablemarker`. Custom and library markers (such as the D&D
 * condition markers, including "Unconscious") have tags like `name::id`, which is what
 * must be used; this lists each marker's picture, Set buttons and tag.
 */
export function whisperMarkerList() {
  let custom = [];
  try {
    custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
  } catch (err) {
    log(`${SCRIPT_NAME}: failed to parse token markers in whisperMarkerList: ${String(err)}`);
    custom = [];
  }
  // One height for every row: the longer of the two labels in half the button column.
  const lines = buttonLines([button(rich('buttons.dying')), button(rich('buttons.stable'))], rowButtonWidths(2)[0]);
  const rows = custom
    .slice()
    .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
    .map((m) => {
      const name = escapeForChat(m.name || tr('common.unnamed'));
      const tag = String(m.tag || m.name || '');
      const safeUrl = escapeForChat(m.url || '');
      const picture = safeUrl
        ? `<img src="${safeUrl}" alt="${name}" title="${name}" style="width:18px;height:18px;vertical-align:middle;border-radius:2px;background:#fff">`
        : rich('deathSaves.markers.noImage');
      const buttons = buildButtonGrid(
        [
          button(rich('buttons.dying'), `!aura deathsaves dyingmarker ${tag}`),
          button(rich('buttons.stable'), `!aura deathsaves stablemarker ${tag}`),
        ],
        2,
        { lines },
      );
      return [picture, buttons, `<strong>${escapeForChat(tag || '-')}</strong>`];
    });
  const body = rows.length
    ? buildTable(
        [tr('deathSaves.markers.colMarker'), tr('deathSaves.markers.colButtons'), tr('deathSaves.markers.colTag')],
        rows,
        ['15%', `${VALUE_BUTTON_PX + 14}px`],
      )
    : buildNote(rich('deathSaves.markers.empty'));
  gmWhisper(`${buildLine(rich('deathSaves.markers.intro'))}${body}`, tr('deathSaves.markers.title'));
}
