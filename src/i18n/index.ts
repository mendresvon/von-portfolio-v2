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

const detectionOptions = {
  order: ["cookie", "localStorage", "navigator", "htmlTag", "path", "subdomain"],
  caches: ["cookie", "localStorage"],
  convertDetectedLanguage: (lng: string) => (/^zh-(Hant|TW|HK|MO)\b/i.test(lng) ? "zh-TW" : lng),
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  supportedLngs: ["en", "zh-TW"],
  interpolation: {
    escapeValue: false, // react handles xss
  },
});

const languageDetector =
  typeof window !== "undefined" ? new LanguageDetector(i18n.services, detectionOptions) : null;

function normalizeDetectedLanguage(candidate: string): SupportedLanguage | null {
  if (candidate === "zh-TW" || /^zh-(Hant|TW|HK|MO)\b/i.test(candidate)) {
    return "zh-TW";
  }
  if (/^en\b/i.test(candidate)) {
    return "en";
  }
  return null;
}

export function detectInitialLanguage(): SupportedLanguage {
  if (!languageDetector) return "en";

  const raw = languageDetector.detect();
  const candidates = Array.isArray(raw) ? raw : raw ? [raw] : [];
  for (const candidate of candidates) {
    const matched = normalizeDetectedLanguage(candidate);
    if (matched) return matched;
  }

  return "en";
}

export function persistLanguage(lang: SupportedLanguage): void {
  languageDetector?.cacheUserLanguage(lang);
}

export function useLanguage() {
  const { i18n: i18nInstance } = useTranslation();
  const isZh = i18nInstance.language.startsWith("zh");
  const lang: SupportedLanguage = isZh ? "zh-TW" : "en";

  return {
    lang,
    isZh,
    setLanguage: (next: SupportedLanguage) => {
      persistLanguage(next);
      return i18nInstance.changeLanguage(next);
    },
  };
}

export default i18n;
