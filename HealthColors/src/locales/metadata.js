export const DEFAULT_LOCALE = 'en-US';

/**
 * Every language HealthColors speaks, in the order it is listed: code → [English name, its own
 * name ('' when it is the same), flag, the flag's country].
 */
const LOCALES = {
  af: ['Afrikaans', '', '🇿🇦', 'South Africa'],
  ca: ['Catalan', 'Català', '🇪🇸', 'Spain'],
  'zh-TW': ['Chinese (Traditional)', '正體中文', '🇹🇼', 'Taiwan'],
  cs: ['Czech', 'Čeština', '🇨🇿', 'Czechia'],
  da: ['Danish', 'Dansk', '🇩🇰', 'Denmark'],
  nl: ['Dutch', 'Nederlands', '🇳🇱', 'the Netherlands'],
  'en-US': ['English', 'English', '🇺🇸', 'the United States'],
  fi: ['Finnish', 'Suomeksi', '🇫🇮', 'Finland'],
  fr: ['French', 'Français', '🇫🇷', 'France'],
  de: ['German', 'Deutsch', '🇩🇪', 'Germany'],
  el: ['Greek', 'Ελληνικά', '🇬🇷', 'Greece'],
  he: ['Hebrew', 'עברית', '🇮🇱', 'Israel'],
  hu: ['Hungarian', 'Magyar', '🇭🇺', 'Hungary'],
  it: ['Italian', 'Italiano', '🇮🇹', 'Italy'],
  ja: ['Japanese', '日本語', '🇯🇵', 'Japan'],
  ko: ['Korean', '한국어', '🇰🇷', 'South Korea'],
  pl: ['Polish', 'Polski', '🇵🇱', 'Poland'],
  'pt-PT': ['Portuguese (Portugal)', 'Português - Portugal', '🇵🇹', 'Portugal'],
  'pt-BR': ['Portuguese (Brazil)', 'Português - Brasil', '🇧🇷', 'Brazil'],
  ru: ['Russian', 'Русский', '🇷🇺', 'Russia'],
  es: ['Spanish', 'Español', '🇪🇸', 'Spain'],
  sv: ['Swedish', 'Svenska', '🇸🇪', 'Sweden'],
  tr: ['Turkish', 'Türkçe', '🇹🇷', 'Turkey'],
  uk: ['Ukrainian', 'Українська', '🇺🇦', 'Ukraine'],
};

/** What else a language needs: other codes it answers to, or right-to-left text. */
const EXTRAS = {
  'zh-TW': { aliases: ['zh'] },
  'en-US': { aliases: ['en'] },
  he: { direction: 'rtl' },
  'pt-PT': { aliases: ['pt'] },
};

export const LOCALE_DEFINITIONS = Object.freeze(
  Object.entries(LOCALES).map(([code, [name, nativeName, flag, country]]) => ({
    code,
    name,
    nativeName,
    direction: 'ltr',
    flag,
    flagLabel: `Flag of ${country}`,
    ...EXTRAS[code],
  })),
);

export const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
export const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
export const LOCALE_ALIASES = Object.freeze(
  LOCALE_DEFINITIONS.reduce((aliases, locale) => {
    for (const alias of locale.aliases || []) {
      aliases[alias] = locale.code;
    }
    return aliases;
  }, {}),
);
export const LOCALE_LABELS = Object.freeze(
  LOCALE_DEFINITIONS.reduce((labels, locale) => {
    const displayName = locale.nativeName
      ? `${locale.code} - ${locale.name} (${locale.nativeName})`
      : `${locale.code} - ${locale.name}`;
    labels[locale.code] = displayName;
    return labels;
  }, {}),
);
export const SUPPORTED_LOCALE_LIST = SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');
