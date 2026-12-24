import { brand } from "../config/brand";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { safeStorage } from "../lib/safeStorage";
import ar from "./locales/ar.json";
import en from "./locales/en.json";

const localeKey = "lms.locale";
export type Locale = "ar" | "en";

export function readLocale(): Locale {
  return safeStorage.getItem(localeKey) === "en" ? "en" : "ar";
}

const i18n = createInstance();

function applyLanguage(language: string) {
  if (typeof document === "undefined") return;
  const locale: Locale = language === "en" ? "en" : "ar";
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  document.title = i18n.t("appTitle", { lng: locale, brandName: brand.name });
}

void i18n.use(initReactI18next).init({
  lng: readLocale(),
  supportedLngs: ["ar", "en"],
  fallbackLng: "en",
  resources: { ar: { translation: ar }, en: { translation: en } },
  initAsync: false,
  interpolation: { escapeValue: false },
});

applyLanguage(i18n.language);
i18n.on("languageChanged", (language) => {
  safeStorage.setItem(localeKey, language);
  applyLanguage(language);
});

export default i18n;
