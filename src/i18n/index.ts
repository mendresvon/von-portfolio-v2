import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en.json";
import zhTW from "./locales/zh-TW.json";

export type SupportedLanguage = "en" | "zh-TW";

const resources = {
  en: {
    translation: en,
  },
  "zh-TW": {
    translation: zhTW,
  },
};

i18n
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: ["en", "zh-TW"],
    detection: {
      order: ["cookie", "localStorage", "navigator", "htmlTag", "path", "subdomain"],
      caches: ["cookie", "localStorage"],
      convertDetectedLanguage: (lng) => (/^zh-(Hant|TW|HK|MO)\b/i.test(lng) ? "zh-TW" : lng),
    },
    interpolation: {
      escapeValue: false, // react handles xss
    },
  });

export function useLanguage() {
  const { i18n: i18nInstance } = useTranslation();
  const isZh = i18nInstance.language.startsWith("zh");
  const lang: SupportedLanguage = isZh ? "zh-TW" : "en";

  return {
    lang,
    isZh,
    setLanguage: (next: SupportedLanguage) => i18nInstance.changeLanguage(next),
  };
}

export default i18n;
