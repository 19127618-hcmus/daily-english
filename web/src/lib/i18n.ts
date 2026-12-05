// Song ngữ Anh/Việt. Mỗi chuỗi viết cạnh nhau: tr("English", "Tiếng Việt").
// Dùng được ở cả server và client (không import gì của server).
export type Lang = "en" | "vi";
export const DEFAULT_LANG: Lang = "en";
export const LANG_COOKIE = "lang";
export const isLang = (v: unknown): v is Lang => v === "en" || v === "vi";
export type Tr = <T>(en: T, vi: T) => T;
export const makeTr = (lang: Lang): Tr => (en, vi) => (lang === "vi" ? vi : en);
/** "1 lesson" / "3 lessons" (tiếng Anh). */
export const pl = (n: number, word: string, plural = word + "s") => `${n} ${n === 1 ? word : plural}`;
