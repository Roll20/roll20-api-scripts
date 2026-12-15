export const DEFAULT_LOCALE = 'en-US';

/** The languages by code, in menu order. The flag is the country's; text runs left to right unless direction says so. */
const LOCALES = {
  af: { name: 'Afrikaans', flag: '🇿🇦', country: 'South Africa' },
  ca: { name: 'Catalan', nativeName: 'Català', flag: '🇪🇸', country: 'Spain' },
  'zh-TW': { name: 'Chinese (Traditional)', nativeName: '正體中文', aliases: ['zh'], flag: '🇹🇼', country: 'Taiwan' },
  cs: { name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿', country: 'Czechia' },
  da: { name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', country: 'Denmark' },
  nl: { name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', country: 'the Netherlands' },
  'en-US': { name: 'English', nativeName: 'English', aliases: ['en'], flag: '🇺🇸', country: 'the United States' },
  fi: { name: 'Finnish', nativeName: 'Suomeksi', flag: '🇫🇮', country: 'Finland' },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', country: 'France' },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', country: 'Germany' },
  el: { name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', country: 'Greece' },
  he: { name: 'Hebrew', nativeName: 'עברית', direction: 'rtl', flag: '🇮🇱', country: 'Israel' },
  hu: { name: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺', country: 'Hungary' },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', country: 'Italy' },
  ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', country: 'Japan' },
  ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷', country: 'South Korea' },
  pl: { name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', country: 'Poland' },
  'pt-PT': {
    name: 'Portuguese (Portugal)',
    nativeName: 'Português - Portugal',
    aliases: ['pt'],
    flag: '🇵🇹',
    country: 'Portugal',
  },
  'pt-BR': { name: 'Portuguese (Brazil)', nativeName: 'Português - Brasil', flag: '🇧🇷', country: 'Brazil' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', country: 'Russia' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', country: 'Spain' },
  sv: { name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', country: 'Sweden' },
  tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', country: 'Turkey' },
  uk: { name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', country: 'Ukraine' },
};

export const LOCALE_DEFINITIONS = Object.freeze(
  Object.entries(LOCALES).map(([code, { country, ...locale }]) => ({
    code,
    direction: 'ltr',
    ...locale,
    flagLabel: `Flag of ${country}`,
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
