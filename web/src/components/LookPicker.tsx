"use client";
import { useTransition } from "react";
import { useTr } from "./Lang";
import { ACC, BGS, bgHex, hexOk, type Look } from "@/lib/theme";

type Kind = "theme" | "bg";

type CardProps = { on: boolean; b: string; label: string; onClick: () => void; bgsw?: boolean; style?: React.CSSProperties };
function Card({ on, b, label, onClick, bgsw, style }: CardProps) {
  const tr = useTr();
  return (
    <button type="button" className={`tc ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick} style={{ ["--b" as string]: b }}>
      <div className={`sw ${bgsw ? "bgsw" : ""}`} style={style}>{bgsw ? <b /> : <><i /><i /></>}</div>
      <span>{label}{on && <small>{tr("In use", "Đang dùng")}</small>}</span>
    </button>
  );
}

/** Accent + background colour picker. `cur` may be empty while the inherited colours are used. */
export function LookPicker({ cur, inherit, onSet }: {
  cur: { a: string | null; bg: string | null };
  inherit?: Look & { label: string };
  onSet: (kind: Kind, value: string | null) => Promise<void>;
}) {
  const tr = useTr();
  const [pending, start] = useTransition();
  const set = (k: Kind, v: string | null) => start(() => onSet(k, v));
  const custom = hexOk(cur.bg);
  return (
    <div className={pending ? "spin" : ""}>
      <h3 style={{ marginBottom: 10 }}>{tr("Main colour", "Màu chủ đạo")}</h3>
      <div className="th">
        {inherit && (
          <Card on={!cur.a} b={ACC[inherit.a].b} label={inherit.label} onClick={() => set("theme", null)}
            style={{ background: `repeating-linear-gradient(135deg,${ACC[inherit.a].b} 0 12px,${ACC[inherit.a].d} 12px 24px)` }} />
        )}
        {Object.entries(ACC).map(([k, t]) => <Card key={k} on={cur.a === k} b={t.b} label={tr(t.en, t.vi)} onClick={() => set("theme", k)} />)}
      </div>
      <h3 style={{ margin: "22px 0 10px" }}>{tr("Background", "Màu nền")}</h3>
      <div className="th">
        {inherit && <Card on={!cur.bg} b={bgHex(inherit.bg)} label={inherit.label} bgsw onClick={() => set("bg", null)} />}
        {Object.entries(BGS).map(([k, b]) => <Card key={k} on={cur.bg === k} b={b.c} label={tr(b.en, b.vi)} bgsw onClick={() => set("bg", k)} />)}
        <label className={`tc ${custom ? "on" : ""}`} style={{ ["--b" as string]: custom ? cur.bg! : "#ffffff", cursor: "pointer" }}>
          <div className="sw bgsw" style={custom ? undefined : { background: "conic-gradient(#fbe6ee,#e6effb,#e4f2e9,#fbf1dc,#fbe6ee)" }}><b /></div>
          <span>
            {tr("Custom", "Tự chọn màu")}
            <input type="color" defaultValue={custom ? cur.bg! : "#f8f6fc"} aria-label={tr("Choose background colour", "Chọn màu nền")}
              onChange={(e) => set("bg", e.target.value)} style={{ width: 34, height: 26, padding: 0, border: 0, background: "none" }} />
          </span>
        </label>
      </div>
    </div>
  );
}
