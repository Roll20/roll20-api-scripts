/**
 * Builds likely alias field names for a watched death-save attribute.
 * This helps bridge naming differences across sheet versions (e.g. succ/success).
 *
 * @param {string} attrName - Raw configured attribute name.
 * @returns {string[]} Lowercase unique candidate names.
 */
export function getDeathSaveAttrAliases(attrName) {
  const base = String(attrName || '')
    .trim()
    .toLowerCase();
  if (!base) return [];

  const variants = new Set([base]);
  const swapPairs = [
    ['succ', 'success'],
    ['success', 'succ'],
    ['fail', 'failure'],
    ['failure', 'fail'],
  ];

  for (const [fromWord, toWord] of swapPairs) {
    if (base.includes(fromWord)) variants.add(base.replace(fromWord, toWord));
  }

  return [...variants].filter(Boolean);
}
/**
 * Returns the expanded unique probe field set for watched attributes.
 *
 * @param {string[]} watched - Configured watched attribute names.
 * @returns {string[]} Watched names plus alias candidates.
 */
export function getDeathSaveProbeFieldSet(watched) {
  return [
    ...new Set(
      watched
        .flatMap((name) => getDeathSaveAttrAliases(name))
        .map((name) =>
          String(name || '')
            .trim()
            .toLowerCase(),
        )
        .filter(Boolean),
    ),
  ];
}
/**
 * Returns the probe candidates for configured fields that did not resolve from
 * legacy attribute objects. When any alias of a configured field already resolved,
 * every alias of that field is skipped. The game-wide field-name status cache then
 * narrows the rest: names known 'bad' are never asked for (both getSheetItem and
 * chat probes make Roll20 log an uncatchable sandbox error per unknown name), and
 * once any alias of a field is known 'ok', only the known-good aliases are used.
 *
 * @param {string[]} watched - Configured watched attribute names.
 * @param {object} snapshot  - Snapshot map built from legacy attribute objects.
 * @param {object} status    - Game-wide field-name status map ('ok'|'bad').
 * @returns {string[]} Unique alias names still requiring fallback resolution.
 */
export function getDeathSaveMissingProbeFields(watched, snapshot, status) {
  const missing = [];
  for (const name of watched) {
    const aliases = getDeathSaveAttrAliases(name);
    if (aliases.some((alias) => snapshot?.[alias]?.exists)) continue;
    const usable = aliases.filter((alias) => status?.[alias] !== 'bad');
    const known = usable.filter((alias) => status?.[alias] === 'ok');
    missing.push(...(known.length ? known : usable));
  }
  return [...new Set(missing)];
}
/**
 * Resolves the best available snapshot entry for a configured watched field.
 * Prefers checked/truthy values when multiple alias candidates exist.
 *
 * @param {object} snapshot  - Snapshot map keyed by watched/probed names.
 * @param {string} attrName  - Configured watched field name.
 * @returns {{exists:boolean, value:string, source:string}} Resolved entry.
 */
export function resolveDeathSaveSnapshotEntry(snapshot, attrName) {
  const candidates = getDeathSaveAttrAliases(attrName);
  let first = null;

  for (const candidate of candidates) {
    const entry = snapshot?.[candidate];
    if (!entry?.exists) continue;
    const value = String(entry.value ?? '');
    if (!first) first = { exists: true, value, source: candidate };
    if (isTruthyAttr(value)) return { exists: true, value, source: candidate };
  }

  return (
    first || {
      exists: false,
      value: '',
      source: String(attrName || '')
        .trim()
        .toLowerCase(),
    }
  );
}
/**
 * Interprets a single resolved death-save value as a ticked checkbox. Strict on
 * purpose: only the known "checked" values count (the 2024 sheet returns 0/1, the
 * 2014 sheet returns 0/"on"), plus any positive number. Crucially, anything that
 * looks like an UNRESOLVED `@{}` reference (or other junk) counts as NOT ticked, so a
 * field that fails to resolve can't inflate the count and wrongly trigger "dead".
 *
 * @param {string|number|undefined} value - Resolved attribute value.
 * @returns {boolean} True only when the box is genuinely ticked.
 */
export function isTruthyAttr(value) {
  const v = String(value ?? '')
    .trim()
    .toLowerCase();
  if (v === '' || v.includes('@{') || v.includes('}')) return false;
  if (['1', 'on', 'true', 'yes', 'checked'].includes(v)) return true;
  const n = Number.parseFloat(v);
  return Number.isFinite(n) && n > 0;
}
/**
 * Counts death saves from a comma-separated, already-resolved value list. A single
 * numeric value is treated as a counter (e.g. "2" → 2); otherwise each entry is a
 * checkbox and the number of genuinely-ticked entries is returned. Unresolved `@{}`
 * references and junk never count.
 *
 * @param {string} csv - Comma-separated resolved values from the chat parser.
 * @returns {number} The death-save count.
 */
export function countDeathSaves(csv) {
  const values = String(csv || '')
    .split(',')
    .map((v) => v.trim());
  if (values.length === 1) {
    const n = Number.parseInt(values[0], 10);
    if (Number.isFinite(n)) return Math.max(0, n);
  }
  return values.reduce((acc, v) => acc + (isTruthyAttr(v) ? 1 : 0), 0);
}
