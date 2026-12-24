import { en, type Dict, type DictKey } from "./locales/en";
import { lv } from "./locales/lv";
import { ru } from "./locales/ru";
import { de } from "./locales/de";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import { es } from "./locales/es";
import { pl } from "./locales/pl";

// The shop speaks eight languages. English is the default and the
// source of truth for the key set; the other seven are full
// translations of the same keys (see locales/).
export const LOCALES = ["en", "lv", "ru", "de", "fr", "it", "es", "pl"] as const;
export type Locale = (typeof LOCALES)[number];

export const DICTS: Record<Locale, Dict> = { en, lv, ru, de, fr, it, es, pl };

const LANG_KEY = "lumenforge-lang";

const isLocale = (v: string | null | undefined): v is Locale =>
  typeof v === "string" && (LOCALES as readonly string[]).includes(v);

// The buyer's language is kept in sessionStorage, like the rest of
// the configurator choice, so a reload reopens the shop in the same
// language. On a first visit it comes from the browser language when
// that is one of the eight; otherwise English.
export function loadLocale(): Locale {
  // The public language URLs (/lv/, /de/, /fr/, /it/, /es/, /pl/) name
  // their language outright — a visitor who follows one gets that
  // language, whatever is saved.
  try {
    const seg = window.location.pathname.split("/").filter(Boolean)[0];
    if (
      seg === "lv" || seg === "de" || seg === "fr" ||
      seg === "it" || seg === "es" || seg === "pl"
    ) {
      return seg;
    }
  } catch {
    // no location to read — fall through to the saved choice
  }
  try {
    const saved = sessionStorage.getItem(LANG_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // storage blocked: fall through to the browser language
  }
  try {
    const nav = (navigator.language ?? "").toLowerCase().split("-")[0];
    if (isLocale(nav)) return nav;
  } catch {
    // no navigator to ask — English it is
  }
  return "en";
}

export function saveLocale(locale: Locale): void {
  try {
    sessionStorage.setItem(LANG_KEY, locale);
  } catch {
    // storage blocked: the choice simply lasts for this page view
  }
}

export type TranslateParams = Record<string, string | number>;
export type TranslateFn = (key: DictKey, params?: TranslateParams) => string;

// Fills {param} placeholders in a dictionary template. Unknown
// placeholders are left as-is, so a missing param shows up in testing
// instead of crashing the shop.
export function translate(dict: Dict, key: DictKey, params?: TranslateParams): string {
  const template = dict[key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
