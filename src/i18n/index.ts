import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from './translations';

const resources = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((lang) => [
    lang.code,
    { translation: TRANSLATIONS[lang.code] ?? TRANSLATIONS.en },
  ]),
);

const savedLang =
  typeof window !== 'undefined' ? window.localStorage.getItem('skyscrapers_lang') : null;
const browserLang =
  typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en';
const initialLang =
  savedLang && resources[savedLang]
    ? savedLang
    : resources[browserLang]
      ? browserLang
      : 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function applyLanguageDirection(code: string) {
  if (typeof document === 'undefined') return;
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  document.documentElement.lang = code;
  document.documentElement.dir = lang?.dir ?? 'ltr';
}

applyLanguageDirection(initialLang);

export default i18n;
