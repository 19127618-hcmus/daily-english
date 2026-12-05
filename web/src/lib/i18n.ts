// English/Vietnamese. Both versions of each string sit side by side: tr("English", "Tiếng Việt").
// Works on both server and client (imports nothing server-only).
export type Lang = "en" | "vi";
export const DEFAULT_LANG: Lang = "en";
export const LANG_COOKIE = "lang";
export const isLang = (v: unknown): v is Lang => v === "en" || v === "vi";
export type Tr = <T>(en: T, vi: T) => T;
export const makeTr = (lang: Lang): Tr => (en, vi) => (lang === "vi" ? vi : en);
/** "1 lesson" / "3 lessons" (English). */
export const pl = (n: number, word: string, plural = word + "s") => `${n} ${n === 1 ? word : plural}`;
