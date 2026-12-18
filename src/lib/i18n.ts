import fa from "../../messages/fa.json";
import en from "../../messages/en.json";

export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fa";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function direction(locale: Locale) {
  return locale === "fa" ? "rtl" : "ltr";
}

export type Dictionary = typeof fa;

const dictionaries: Record<Locale, Dictionary> = {
  fa,
  en: en as Dictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function localize(locale: Locale, path = "") {
  const suffix = path.replace(/^\//, "");
  return suffix ? `/${locale}/${suffix}` : `/${locale}`;
}
