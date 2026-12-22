import {
  CANONICAL_CUSTOM_TYPES,
  CANONICAL_TEXT_CONDITIONS,
  COLOR_ACCENT,
  COLOR_HEADER_TEXT,
  CONDITION_ADVANTAGE,
  CONDITION_DISADVANTAGE,
} from './constants.js';
import { customConditionNames, findCustomCondition } from './customConditions.js';
import { DEFAULT_LOCALE, getConditionLocalData, getLocale, t } from './i18n.js';
import { getConfig } from './state.js';
import { getSystemProfile } from './systems/index.js';
import { escapeHtml, normalizeKey, toText } from './utils.js';

/**
 * Returns the system profile for the currently configured game system.
 *
 * @returns {object} Active system profile.
 */
function activeProfile() {
  return getSystemProfile(getConfig().gameSystem);
}

/**
 * Returns true when a condition is any canonical custom effect type.
 * This covers all systems — the wizard limits which types are shown per system.
 *
 * @param {string} condition Canonical condition.
 * @returns {boolean}
 */
export function isCustomEffectType(condition) {
  return CANONICAL_CUSTOM_TYPES.has(condition);
}

/**
 * Returns true when a condition requires free-text details via --other.
 *
 * @param {string} condition Canonical condition.
 * @returns {boolean}
 */
export function isCustomTextCondition(condition) {
  return CANONICAL_TEXT_CONDITIONS.has(condition);
}

/**
 * Returns the canonical condition label for user input.
 * Checks canonical custom types first, then the active system's standard
 * conditions, then the GM's custom conditions.
 *
 * @param {string} value The condition label from chat.
 * @returns {string} The canonical label or an empty string.
 */
export function getCanonicalCondition(value) {
  const key = normalizeKey(value);

  for (const type of CANONICAL_CUSTOM_TYPES) {
    if (normalizeKey(type) === key) {
      return type;
    }
  }

  for (const condition of activeProfile().STANDARD_CONDITIONS) {
    if (normalizeKey(condition) === key) {
      return condition;
    }
  }

  return findCustomCondition(value)?.name || '';
}

/**
 * Returns the conditions the active game system offers: its own, then the
 * GM's custom ones.
 *
 * @returns {{standard: string[], custom: string[]}} Canonical conditions.
 */
export function offeredConditions() {
  const profile = activeProfile();
  return { standard: [...profile.STANDARD_CONDITIONS], custom: customConditionNames(profile) };
}

/**
 * Returns the display name for a condition in the given locale.
 * The system profile may call a custom effect something else (a Spell is a
 * Power in D&D 4e); that name is looked up in the locale's condNames table
 * like any other, and shown as it is when the table lacks it.
 *
 * @param {string} condition Canonical condition.
 * @param {object} profile Active system profile.
 * @param {string} locale Locale string.
 * @returns {string} Display name.
 */
export function getConditionDisplayName(condition, profile, locale) {
  const name = profile?.CUSTOM_EFFECT_LABELS?.[condition] || condition;
  const key = `condNames.${name}`;
  const val = t(key, locale);
  return val === key ? name : val;
}

/**
 * Returns the display name of a condition in the active game system.
 *
 * @param {string} condition Canonical condition.
 * @param {string} locale Locale string.
 * @returns {string} Display name.
 */
export function getConditionLabel(condition, locale) {
  return getConditionDisplayName(condition, activeProfile(), locale);
}

/**
 * Returns the effect to name in a "{source} applies {effect} to {target}"
 * sentence, or '' for a condition with its own wording. Custom effects are
 * named by their text. So is a condition there is no verb for: the GM's own,
 * and in languages other than English one the locale has none for, rather
 * than mixing in the English verb.
 *
 * @param {object} details Display details or condition record.
 * @param {string} locale Locale string.
 * @returns {string} Effect name or ''.
 */
function getNamedEffect(details, locale) {
  const { condition } = details;
  if (isCustomTextCondition(condition)) return details.customText;
  const isWorded =
    isAdvantageType(condition) ||
    getConditionLocalData(condition, locale) ||
    (getLocale(locale) === DEFAULT_LOCALE && activeProfile().CONDITION_DATA[condition]);
  return isWorded ? '' : getConditionLabel(condition, locale);
}

/**
 * Returns the past-tense effect text for a condition in the given locale.
 *
 * @param {string} condition The canonical condition.
 * @param {string} locale Locale string.
 * @returns {string} The past-tense effect text.
 */
function getLocalizedPast(condition, locale) {
  const localData = getConditionLocalData(condition, locale);
  if (localData?.past) return localData.past;
  const data = activeProfile().CONDITION_DATA[condition];
  return data ? data.past : toText(condition).toLowerCase();
}

/**
 * Returns the emoji for a condition, used in Turn Tracker and GM whispers.
 *
 * @param {string} condition Canonical condition.
 * @returns {string} Emoji character.
 */
export function getConditionEmoji(condition) {
  const data = activeProfile().CONDITION_DATA[condition] || findCustomCondition(condition);
  return data?.emoji || '✨';
}

/**
 * Builds the Turn Tracker display text in the given locale.
 * All values are plain text (no HTML).
 *
 * @param {object} details Display details.
 * @param {string} details.condition Canonical condition.
 * @param {string} details.customText Custom effect text.
 * @param {string} details.sourceName Source token name.
 * @param {string} details.targetName Target token name.
 * @param {boolean} [details.isSelfTarget] Whether source and target are the same token.
 * @param {string} [details.subjectName] Subject name for advantage types.
 * @param {boolean} [details.anyAttacker] Advantage types: applies to any attacker of the target.
 * @param {boolean} [details.once] Advantage types: applies to the next attack only.
 * @param {string} [details.reason] Advantage types: reason label (e.g. Help).
 * @param {string} [locale] Output locale.
 * @returns {string} Turn Tracker display text.
 */
export function buildDisplayText(details, locale) {
  const emoji = getConditionEmoji(details.condition);

  const effect = getNamedEffect(details, locale);

  if (effect) {
    return t('templates.display.custom', locale, {
      emoji,
      target: details.targetName,
      effect,
      source: details.sourceName,
    });
  }

  if (isAdvantageType(details.condition)) {
    if (details.anyAttacker) {
      const granter = details.isSelfTarget || isSelfTarget(details) ? '' : details.sourceName;
      return t(`templates.display.${anyAttackerKey(details)}`, locale, {
        emoji,
        target: details.targetName,
        by: buildGrantSuffix(details.reason, granter),
      });
    }

    const tplKey =
      details.condition === CONDITION_DISADVANTAGE
        ? 'templates.display.disadvantage'
        : 'templates.display.advantage';
    return t(tplKey, locale, {
      emoji,
      source: details.sourceName,
      target: details.targetName,
      subject: buildGrantSuffix(details.reason, details.subjectName),
    });
  }

  const localData = getConditionLocalData(details.condition, locale);
  const data = localData || activeProfile().CONDITION_DATA[details.condition];

  if (data?.noBy) {
    return t('templates.display.noBy', locale, {
      emoji,
      target: details.targetName,
      past: data.past,
      source: details.sourceName,
    });
  }

  if (details.isSelfTarget) {
    return t('templates.display.self', locale, {
      emoji,
      target: details.targetName,
      past: getLocalizedPast(details.condition, locale),
    });
  }

  return t('templates.display.standard', locale, {
    emoji,
    target: details.targetName,
    past: getLocalizedPast(details.condition, locale),
    source: details.sourceName,
  });
}

/**
 * Builds the public application announcement in the given locale.
 * HTML-unsafe names are wrapped in pre-built HTML spans by the caller;
 * verb/suffix values are passed pre-escaped.
 *
 * @param {object} details Display details.
 * @param {string} details.condition Canonical condition.
 * @param {string} details.customText Custom effect text.
 * @param {string} details.sourceName Source token name.
 * @param {string} details.targetName Target token name.
 * @param {string} [details.sourceTokenId] Source token id.
 * @param {string} [details.targetTokenId] Target token id.
 * @param {string} [details.subjectName] Subject name.
 * @param {boolean} details.useIcons Whether icons are enabled.
 * @param {string} [locale] Output locale.
 * @returns {string} Public chat text.
 */
export function buildApplyMessage(details, locale) {
  const prefix = buildIconPrefix(details.condition, details.useIcons);
  const src = actorSpan(details.sourceName);
  const tgt = actorSpan(details.targetName);

  const effect = getNamedEffect(details, locale);

  if (effect) {
    return (
      prefix +
      t('templates.apply.custom', locale, {
        source: src,
        effect: effectSpan(effect),
        target: tgt,
      })
    );
  }

  if (isAdvantageType(details.condition)) {
    if (details.anyAttacker) {
      return (
        prefix +
        t(`templates.apply.${anyAttackerKey(details)}`, locale, {
          source: src,
          target: tgt,
          reason: buildReasonSuffix(details.reason),
        })
      );
    }

    const tplKey =
      details.condition === CONDITION_DISADVANTAGE
        ? 'templates.apply.disadvantage'
        : 'templates.apply.advantage';
    return (
      prefix + t(tplKey, locale, { source: src, target: tgt, subject: htmlGrantSuffix(details) })
    );
  }

  const localData = getConditionLocalData(details.condition, locale);
  const data = localData || activeProfile().CONDITION_DATA[details.condition];

  if (isSelfTarget(details)) {
    return (
      prefix +
      t('templates.apply.self', locale, {
        target: tgt,
        past: escapeHtml(getLocalizedPast(details.condition, locale)),
      })
    );
  }

  if (data?.suffix) {
    return (
      prefix +
      t('templates.apply.withSuffix', locale, {
        source: src,
        verb: escapeHtml(data.verb),
        target: tgt,
        suffix: escapeHtml(data.suffix),
      })
    );
  }

  return (
    prefix +
    t('templates.apply.standard', locale, {
      source: src,
      verb: escapeHtml(data?.verb || 'affects'),
      target: tgt,
    })
  );
}

/**
 * Builds the public removal announcement in the given locale.
 *
 * @param {object} condition Active condition record.
 * @param {boolean} useIcons Whether icons are enabled.
 * @param {string} [locale] Output locale.
 * @param {object} [options] Message options.
 * @param {boolean} [options.used] Word Advantage/Disadvantage removal as the effect being used.
 * @returns {string} Public chat text.
 */
export function buildRemovalMessage(condition, useIcons, locale, options = {}) {
  const prefix = buildIconPrefix(condition.condition, useIcons);
  const src = actorSpan(condition.sourceName);
  const tgt = actorSpan(condition.targetName);

  const effect = getNamedEffect(condition, locale);

  if (effect) {
    return (
      prefix +
      t('templates.remove.custom', locale, {
        target: tgt,
        effect: effectSpan(effect),
      })
    );
  }

  if (isAdvantageType(condition.condition)) {
    const type = condition.condition === CONDITION_DISADVANTAGE ? 'disadvantage' : 'advantage';
    if (condition.anyAttacker) {
      const tplKey = options.used ? `${type}Used` : anyAttackerKey(condition);
      return (
        prefix +
        t(`templates.remove.${tplKey}`, locale, {
          target: tgt,
          reason: buildReasonSuffix(condition.reason),
        })
      );
    }

    const tplKey = options.used ? `${type}UsedBy` : type;
    return (
      prefix +
      t(`templates.remove.${tplKey}`, locale, {
        source: src,
        target: tgt,
        subject: htmlGrantSuffix(condition),
      })
    );
  }

  const localData = getConditionLocalData(condition.condition, locale);
  const data = localData || activeProfile().CONDITION_DATA[condition.condition];

  if (data?.noBy) {
    return (
      prefix +
      t('templates.remove.noBy', locale, {
        target: tgt,
        past: escapeHtml(data.past),
      })
    );
  }

  if (isSelfTarget(condition)) {
    return (
      prefix +
      t('templates.remove.self', locale, {
        target: tgt,
        past: escapeHtml(getLocalizedPast(condition.condition, locale)),
      })
    );
  }

  return (
    prefix +
    t('templates.remove.standard', locale, {
      target: tgt,
      past: escapeHtml(getLocalizedPast(condition.condition, locale)),
      source: src,
    })
  );
}

/**
 * Returns a configured icon prefix when enabled.
 *
 * @param {string} condition The canonical condition.
 * @param {boolean} useIcons Whether icons are enabled.
 * @returns {string} Icon prefix or an empty string.
 */
function buildIconPrefix(condition, useIcons) {
  if (!useIcons) {
    return '';
  }

  const data = activeProfile().CONDITION_DATA[condition];
  if (!data) {
    return '[*] ';
  }

  return `${data.icon} `;
}

/**
 * Returns true for Advantage/Disadvantage conditions.
 *
 * @param {string} condition Canonical condition.
 * @returns {boolean} True for advantage-style effects.
 */
export function isAdvantageType(condition) {
  return condition === CONDITION_ADVANTAGE || condition === CONDITION_DISADVANTAGE;
}

/**
 * Returns the template key for an Advantage/Disadvantage that applies to any attacker.
 *
 * @param {object} details Display details or condition record.
 * @returns {string} Template key such as "advantageNext" or "disadvantageAny".
 */
function anyAttackerKey(details) {
  const type = details.condition === CONDITION_DISADVANTAGE ? 'disadvantage' : 'advantage';
  return `${type}${details.once ? 'Next' : 'Any'}`;
}

/**
 * Builds the plain-text trailing label naming why an effect applies and who granted it.
 *
 * @param {string} reason Reason label (e.g. Help), may be empty.
 * @param {string} name Granting creature name, may be empty.
 * @returns {string} Suffix such as " — Help (Owl)", " — Help", " (Owl)", or "".
 */
function buildGrantSuffix(reason, name) {
  const reasonText = toText(reason);
  const nameText = toText(name);
  if (reasonText && nameText) return ` — ${reasonText} (${nameText})`;
  if (reasonText) return ` — ${reasonText}`;
  return nameText ? ` (${nameText})` : '';
}

/**
 * Builds the HTML-escaped grant suffix for chat from a record's reason and subject.
 *
 * @param {object} details Display details or condition record.
 * @returns {string} Escaped suffix.
 */
function htmlGrantSuffix(details) {
  return escapeHtml(buildGrantSuffix(details.reason, details.subjectName));
}

/**
 * Builds the HTML-escaped parenthesised reason for chat announcements.
 *
 * @param {string} reason Reason label, may be empty.
 * @returns {string} Suffix such as " (Help)" or "".
 */
function buildReasonSuffix(reason) {
  const reasonText = toText(reason);
  return reasonText ? ` (${escapeHtml(reasonText)})` : '';
}

/**
 * Returns true when a condition source and target are the same token.
 *
 * @param {object} details Display details.
 * @returns {boolean} True for self-targeted condition application.
 */
function isSelfTarget(details) {
  const sourceTokenId = toText(details.sourceTokenId);
  const targetTokenId = toText(details.targetTokenId);
  return Boolean(sourceTokenId && targetTokenId && sourceTokenId === targetTokenId);
}

/**
 * Wraps an actor name in a coloured bold span.
 *
 * @param {string} name Actor name.
 * @returns {string} HTML span.
 */
function actorSpan(name) {
  return `<span style="color:${COLOR_HEADER_TEXT};font-weight:bold">${escapeHtml(name)}</span>`;
}

/**
 * Wraps an effect label in a coloured italic span.
 *
 * @param {string} label Effect label.
 * @returns {string} HTML span.
 */
function effectSpan(label) {
  return `<span style="color:${COLOR_ACCENT};font-style:italic">${escapeHtml(label)}</span>`;
}
