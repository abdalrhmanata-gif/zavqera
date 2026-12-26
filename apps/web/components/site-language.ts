import { LANGUAGE_COOKIE, LANGUAGE_STORAGE_KEY, type AppLanguage } from "../lib/i18n-core";

// The language somebody chose for the site, kept on their own device. Only
// a choice is written, never a guess from the browser's languages.

export function applySiteLanguage(language: AppLanguage) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
}

export function writeLanguageCookie(value: AppLanguage) {
  document.cookie = `${LANGUAGE_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
}

export function rememberSiteLanguage(value: AppLanguage) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, value);
  } catch {
    // The cookie still keeps the choice.
  }
  writeLanguageCookie(value);
}
