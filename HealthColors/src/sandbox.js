import { gmWhisper } from './chat.js';
import { BEACON_SANDBOX_MIN_VERSION, SCRIPT_NAME } from './constants.js';
import { getDeathSaveAttrAliases } from './deathsave-fields.js';
import { escapeForChat } from './utils.js';

export const beaconReadRiskChecked = new Set();
let beaconReadRiskWarned = false;
/**
 * Returns the Mod Script Sandbox version this game runs on, as Roll20 reports it.
 * Since the September 2026 rename the sandboxes are v1.0 (formerly "Default") and
 * v1.5 (formerly "Experimental"), and `Campaign().sandboxVersion` exposes the version
 * as a plain property (not via `get`) on both. Returns '' when the property is absent,
 * i.e. a sandbox build that predates it.
 *
 * @returns {string} '1.0', '1.5', or '' when unknown.
 */
export function getSandboxVersion() {
  try {
    const campaign = typeof Campaign === 'function' ? Campaign() : null;
    return String(campaign?.sandboxVersion ?? '').trim();
  } catch (err) {
    // An older sandbox without Campaign() or the property: the version is simply unknown.
    log(`${SCRIPT_NAME}: could not read the Mod Script Sandbox version: ${err?.message || err}`);
    return '';
  }
}
/**
 * Whether this sandbox reads Beacon sheet values live through the sheet-item API.
 * On v1.0 `getSheetItem` only wraps `getAttrByName`, so Beacon fields come back as
 * sheet defaults.
 *
 * @returns {boolean|null} True on v1.5 or later, false on v1.0, null when unknown.
 */
export function isBeaconCapableSandbox() {
  const version = Number.parseFloat(getSandboxVersion());
  if (Number.isNaN(version)) return null;
  return version >= BEACON_SANDBOX_MIN_VERSION;
}
/**
 * Sandbox label for logs, whispers, and the menu footer.
 *
 * @returns {string} e.g. 'v1.5', or 'unknown' when the sandbox does not report one.
 */
export function describeSandbox() {
  const version = getSandboxVersion();
  return version ? `v${version}` : 'unknown';
}
/**
 * Sandbox note shown under the Death Save Integration heading in the GM menu.
 * Empty on a sandbox that reads Beacon values live (v1.5 or later), since the
 * note would be redundant there; on v1.0, or when the version is not reported,
 * it states the requirement and what this game runs.
 *
 * @returns {string} HTML span, or '' when no note is needed.
 */
export function sandboxDeathSaveIntegrationNote() {
  if (isBeaconCapableSandbox() === true) return '';
  return `<span>Beacon sheets need Mod Script Sandbox v${BEACON_SANDBOX_MIN_VERSION} for live death-save syncing (this game: ${escapeForChat(describeSandbox())}).</span>`;
}
/**
 * One-time GM heads-up when a watched PC stores death saves outside legacy
 * attribute objects (Beacon-model sheets like D&D 2024) and the sandbox cannot
 * read them live. The sheet-item API only returns current Beacon values on Mod
 * Script Sandbox v1.5 or later; on v1.0 it returns sheet defaults. The sandbox
 * version comes from `Campaign().sandboxVersion`, so the notice is skipped on a
 * capable sandbox and only tells the GM to check the startup banner when the
 * version is not reported. Whispered at most once per sandbox session.
 *
 * @param {object} character - Roll20 character object.
 * @param {object} snapshot  - Legacy-attribute snapshot for the watched fields.
 * @param {string[]} watched - Configured watched attribute names.
 */
export function maybeWarnBeaconSheetRead(character, snapshot, watched) {
  if (beaconReadRiskWarned || beaconReadRiskChecked.has(character.id)) return;
  beaconReadRiskChecked.add(character.id);

  const anyLegacyHit = watched.some((name) => getDeathSaveAttrAliases(name).some((alias) => snapshot?.[alias]?.exists));
  if (anyLegacyHit) return;

  const beaconCapable = isBeaconCapableSandbox();
  if (beaconCapable === true) return;

  beaconReadRiskWarned = true;
  const sandbox = escapeForChat(describeSandbox());
  const needed = `Mod Script Sandbox v${BEACON_SANDBOX_MIN_VERSION}`;
  const lines = [
    `⚠ <strong>${escapeForChat(character.get('name'))}</strong>'s death saves are not stored as legacy attributes (Beacon-model sheet, e.g. D&amp;D 2024).`,
    `HealthColors reads them via the sheet-item API, which only returns <strong>live</strong> values on <strong>${needed}</strong> or later.`,
  ];
  if (beaconCapable === false) {
    lines.push(
      `This game runs <strong>Mod Script Sandbox ${sandbox}</strong>, so reads return sheet defaults (often all 0) and markers will NOT track the sheet.`,
      `Switch via Game Settings → Mod (API) Scripts → Mod Script Sandbox → <strong>v1.5 (Latest)</strong>, then Restart. The API console startup banner should then read <strong>Sandbox [v1.5 …]</strong>.`,
    );
  } else {
    lines.push(
      'This sandbox did not report its version, so check the API console startup banner:',
      '• <strong>Sandbox [v1.0 …]</strong> → reads return sheet defaults (often all 0) and markers will NOT track the sheet. Switch via Game Settings → Mod (API) Scripts → Mod Script Sandbox → <strong>v1.5 (Latest)</strong>, then Restart.',
      '• <strong>Sandbox [v1.5 …]</strong> → you are set; ignore this notice.',
    );
  }
  lines.push('<i>(Shown once per sandbox session. !aura deathsaves debug includes these details per token.)</i>');
  gmWhisper(lines.join('<br>'));
}
