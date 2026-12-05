"use server";
import { cookies } from "next/headers";
import { LANG_COOKIE, isLang } from "./i18n";

/** Change language: stores a cookie for 1 year. A Server Action that sets a cookie refreshes the page. */
export async function setLang(lang: string) {
  if (!isLang(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
