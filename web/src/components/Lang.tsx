"use client";
import { createContext, useContext, useTransition } from "react";
import { DEFAULT_LANG, makeTr, type Lang } from "@/lib/i18n";
import { setLang } from "@/lib/lang-action";

const Ctx = createContext<Lang>(DEFAULT_LANG);
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export const useTr = () => makeTr(useContext(Ctx));

const OPTS: [Lang, string, string][] = [
  ["en", "English", "EN"],
  ["vi", "Tiếng Việt", "VI"],
];

/** Language picker (on the Settings page). */
export function LangSwitch() {
  const lang = useLang();
  const [pending, start] = useTransition();
  return (
    <div className={`seg ${pending ? "spin" : ""}`} role="radiogroup" aria-label="Language" style={{ maxWidth: 360 }}>
      {OPTS.map(([k, label, code]) => (
        <button key={k} role="radio" aria-checked={lang === k} className={lang === k ? "on" : ""} lang={k}
          onClick={() => lang !== k && start(() => setLang(k))}>
          <b style={{ opacity: 0.6, marginRight: 6 }}>{code}</b>{label}
        </button>
      ))}
    </div>
  );
}

/** Compact EN/VI toggle (on public pages). */
export function LangToggle() {
  const lang = useLang();
  const [pending, start] = useTransition();
  return (
    <div className={`seg sm ${pending ? "spin" : ""}`} role="radiogroup" aria-label="Language">
      {OPTS.map(([k, label, code]) => (
        <button key={k} role="radio" aria-checked={lang === k} aria-label={label} className={lang === k ? "on" : ""} lang={k}
          onClick={() => lang !== k && start(() => setLang(k))}>
          {code}
        </button>
      ))}
    </div>
  );
}
