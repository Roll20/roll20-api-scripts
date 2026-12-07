// Only en-US exists until the translations are made; every other locale
// falls back to it. sync-locales rewrites this file with all 24 imports.
import localeEnUS from './locale/en-US.js';

export {
  DEFAULT_LOCALE,
  LOCALE_ALIASES,
  LOCALE_DEFINITIONS,
  LOCALE_LABELS,
  SUPPORTED_LOCALE_LIST,
  SUPPORTED_LOCALES,
  VALID_LOCALES,
} from './metadata.js';

export const TRANSLATIONS = {
  'en-US': localeEnUS,
};
