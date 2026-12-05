"use client";
import { useTransition } from "react";
import { ACC, BGS, bgHex, hexOk, type Look } from "@/lib/theme";

type Kind = "theme" | "bg";

type CardProps = { on: boolean; b: string; label: string; onClick: () => void; bgsw?: boolean; style?: React.CSSProperties };
function Card({ on, b, label, onClick, bgsw, style }: CardProps) {
  return (
    <button type="button" className={`tc ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick} style={{ ["--b" as string]: b }}>
      <div className={`sw ${bgsw ? "bgsw" : ""}`} style={style}>{bgsw ? <b /> : <><i /><i /></>}</div>
      <span>{label}{on && <small>Đang dùng</small>}</span>
    </button>
  );
}

/** Chọn màu chủ đạo + màu nền. `cur` có thể rỗng khi đang dùng màu kế thừa (inherit). */
export function LookPicker({ cur, inherit, onSet }: {
  cur: { a: string | null; bg: string | null };
  inherit?: Look & { label: string };
  onSet: (kind: Kind, value: string | null) => Promise<void>;
}) {
  const [pending, start] = useTransition();
  const set = (k: Kind, v: string | null) => start(() => onSet(k, v));
  const custom = hexOk(cur.bg);
  return (
    <div className={pending ? "spin" : ""}>
      <h3 style={{ marginBottom: 10 }}>Màu chủ đạo</h3>
      <div className="th">
        {inherit && (
          <Card on={!cur.a} b={ACC[inherit.a].b} label={inherit.label} onClick={() => set("theme", null)}
            style={{ background: `repeating-linear-gradient(135deg,${ACC[inherit.a].b} 0 12px,${ACC[inherit.a].d} 12px 24px)` }} />
        )}
        {Object.entries(ACC).map(([k, t]) => <Card key={k} on={cur.a === k} b={t.b} label={t.n} onClick={() => set("theme", k)} />)}
      </div>
      <h3 style={{ margin: "22px 0 10px" }}>Màu nền</h3>
      <div className="th">
        {inherit && <Card on={!cur.bg} b={bgHex(inherit.bg)} label={inherit.label} bgsw onClick={() => set("bg", null)} />}
        {Object.entries(BGS).map(([k, b]) => <Card key={k} on={cur.bg === k} b={b.c} label={b.n} bgsw onClick={() => set("bg", k)} />)}
        <label className={`tc ${custom ? "on" : ""}`} style={{ ["--b" as string]: custom ? cur.bg! : "#ffffff", cursor: "pointer" }}>
          <div className="sw bgsw" style={custom ? undefined : { background: "conic-gradient(#fbe6ee,#e6effb,#e4f2e9,#fbf1dc,#fbe6ee)" }}><b /></div>
          <span>
            Tự chọn màu
            <input type="color" defaultValue={custom ? cur.bg! : "#f8f6fc"} aria-label="Chọn màu nền"
              onChange={(e) => set("bg", e.target.value)} style={{ width: 34, height: 26, padding: 0, border: 0, background: "none" }} />
          </span>
        </label>
      </div>
    </div>
  );
}
