"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { submitLesson } from "@/app/student/actions";
import { Star } from "@/components/Brand";
import { Icon } from "@/components/Icons";
import { MAX_STARS, QT, fillOk, grade, isPic, norm, points, reveal, seedOf, stars, totalPoints, type AnswerState, type PublicQuestion, type Question, type Reveal } from "@/lib/questions";
import { PARK } from "./park";
import { useTr } from "@/components/Lang";

const PC = ["#8068b4", "#c0618a", "#4f7fb8", "#c9773f", "#4f9a7a", "#5b67b8"];

function say(text?: string) {
  if (!text) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch {
    /* the browser has no speech synthesis */
  }
}

// answers: the full version, used to mark on the device instantly (no server round trip). The saved score is still re-marked by the server on submit.
type Props = { lessonId: string; questions: PublicQuestion[]; answers: Question[]; preview?: boolean; backHref: string; backLabel: string };

export function Player({ lessonId, questions, answers, preview, backHref, backLabel }: Props) {
  const tr = useTr();
  const [i, setI] = useState(0);
  const [sts, setSts] = useState<AnswerState[]>(() => questions.map(() => ({})));
  const [rv, setRv] = useState<(Reveal | null)[]>(() => questions.map(() => null));
  const [got, setGot] = useState<number[]>(() => questions.map(() => 0));
  const [max, setMax] = useState<number[]>(() => questions.map(() => 0));
  const [done, setDone] = useState<{ score: number; total: number } | null>(null);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  if (!questions.length) return <div className="empty">{tr("This lesson has no exercises yet.", "Bài này chưa có bài tập.")}</div>;

  const setSt = (s: AnswerState) => setSts((a) => a.map((x, k) => (k === i ? s : x)));
  const restart = () => {
    setI(0);
    setSts(questions.map(() => ({})));
    setRv(questions.map(() => null));
    setGot(questions.map(() => 0));
    setDone(null);
  };

  const retrySave = () =>
    start(async () => {
      setErr("");
      const res = await submitLesson(lessonId, sts).catch(() => ({ error: tr("Connection lost", "Mất kết nối") }));
      if ("error" in res) setErr(tr(`Your score was not saved (${res.error}).`, `Chưa lưu được điểm (${res.error}).`));
    });

  if (done) {
    const n = stars(done.score, done.total);
    return (
      <div className="result">
        <h2>{n === MAX_STARS ? tr("Excellent!", "Xuất sắc!") : n >= 3 ? tr("Well done!", "Làm tốt lắm!") : tr("Keep trying!", "Cố gắng thêm nhé!")}</h2>
        <div className="big">{Array.from({ length: MAX_STARS }, (_, k) => <Star key={k} on={k < n} />)}</div>
        <p style={{ fontSize: 20 }}>{tr("You got", "Em được")} <b>{done.score}/{done.total}</b> {tr("points", "điểm")}</p>
        {preview ? <p className="note">{tr("Preview mode: results are not saved.", "Chế độ xem thử: kết quả không được lưu.")}</p>
          : pending ? <p className="note">{tr("Saving your score…", "Đang lưu điểm…")}</p>
          : err ? <p className="fb bad">{err} <button className="btn sm" onClick={retrySave}>{tr("Save again", "Lưu lại")}</button></p> : null}
        <div className="row" style={{ justifyContent: "center", marginTop: 16 }}>
          <button className="btn ghost" onClick={restart}>{tr("Try again", "Làm lại")}</button>
          <Link className="btn" href={backHref}>{backLabel}</Link>
        </div>
      </div>
    );
  }

  const q = questions[i];
  const st = sts[i];
  const r = rv[i];

  const check = () => {
    const seed = seedOf(lessonId, i);
    const a = answers[i];
    setRv((x) => x.map((v, k) => (k === i ? reveal(a, seed) : v)));
    setGot((x) => x.map((v, k) => (k === i ? grade(a, st, seed) : v)));
    setMax((x) => x.map((v, k) => (k === i ? points(a) : v)));
  };
  const next = () => {
    if (i < questions.length - 1) return setI(i + 1);
    // Show the result at once; save the score in the background (the server re-marks the answers and never trusts a score from the browser)
    const score = answers.reduce((a, q, k) => a + grade(q, sts[k] ?? {}, seedOf(lessonId, k)), 0);
    setDone({ score, total: totalPoints(answers) });
    if (preview) return;
    start(async () => {
      setErr("");
      const res = await submitLesson(lessonId, sts).catch(() => ({ error: tr("Connection lost", "Mất kết nối") }));
      if ("error" in res) setErr(tr(`Your score was not saved (${res.error}). Tap "Save again".`, `Chưa lưu được điểm (${res.error}). Em bấm "Lưu lại" nhé.`));
    });
  };
  return (
    <div>
      <div className="prog">
        {questions.map((_, k) => <i key={k} className={rv[k] ? "d" : k === i ? "c" : ""} />)}
      </div>
      <div className="qhead">
        <span className="muted small"><b>{tr("Question", "Câu")} {i + 1}/{questions.length}</b> · {tr(...QT[q.type])}</span>
      </div>
      <div className="qt">{q.q}</div>
      <QuestionView key={i} q={q} st={st} setSt={setSt} r={r} />
      {r && (
        <div className={`fb ${got[i] === max[i] ? "ok" : "bad"}`}>
          {got[i] === max[i] ? tr("Correct! Great job!", "Chính xác! Giỏi quá!") : tr(`You got ${got[i]}/${max[i]} right. The correct answers are shown in green.`, `Em đúng ${got[i]}/${max[i]}. Xem đáp án đúng màu xanh nhé.`)}
        </div>
      )}
      {err && <div className="fb bad">{err}</div>}
      <div className="qfoot">
        <button className="btn ghost" onClick={() => setSt({})} disabled={!!r}>{tr("Redo this question", "Làm lại câu này")}</button>
        {r ? (
          <button className="btn" onClick={next}>{i < questions.length - 1 ? tr("Next →", "Câu tiếp →") : tr("See results", "Xem kết quả")}</button>
        ) : (
          <button className="btn okb" onClick={check}>{tr("Check", "Kiểm tra")}</button>
        )}
      </div>
    </div>
  );
}

type QV = { q: PublicQuestion; st: AnswerState; setSt: (s: AnswerState) => void; r: Reveal | null };

function SayBtn({ text, label }: { text?: string; label?: string }) {
  const tr = useTr();
  if (!text) return null;
  return (
    <button className="say" onClick={() => say(text)}>
      <Icon name="sound" size={22} /> {label ?? tr("Listen", "Nghe")}
    </button>
  );
}

function QuestionView(p: QV) {
  switch (p.q.type) {
    case "mcq":
    case "listen":
      return <Choice {...p} q={p.q} />;
    case "fill":
      return <Fill {...p} q={p.q} />;
    case "order":
      return <Order {...p} q={p.q} />;
    case "match":
      return <Match {...p} q={p.q} />;
    case "drop":
      return <Drop {...p} q={p.q} />;
    case "lines":
      return <Lines {...p} q={p.q} />;
  }
}

function Choice({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "mcq" | "listen" }> }) {
  const pic = q.opts.every(isPic);
  const ans = r && "ans" in r && typeof r.ans === "number" ? r.ans : -1;
  return (
    <>
      <SayBtn text={q.say} />
      <div className="opts">
        {q.opts.map((o, k) => (
          <button key={k} disabled={!!r} onClick={() => setSt({ pick: k })}
            className={`opt ${pic ? "pic" : ""} ${r ? (k === ans ? "ok" : st.pick === k ? "bad" : "") : st.pick === k ? "sel" : ""}`}>
            {o}
          </button>
        ))}
      </div>
    </>
  );
}

function Fill({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "fill" }> }) {
  const tr = useTr();
  const parts = q.q.split("___");
  const v = st.v ?? [];
  const ans = r?.type === "fill" ? r.ans : null;
  return (
    <div className="sent">
      {parts.map((s, j) => (
        <span key={j}>
          {s}
          {j < parts.length - 1 && (() => {
            const ok = ans ? fillOk(ans[j], v[j]) : null;
            return (
              <>
                <input value={v[j] ?? ""} disabled={!!r} autoComplete="off" autoCapitalize="off" aria-label={tr(`Blank ${j + 1}`, `Chỗ trống ${j + 1}`)}
                  className={ok === null ? "" : ok ? "ok" : "bad"}
                  onChange={(e) => { const n = [...v]; n[j] = e.target.value; setSt({ v: n }); }} />
                {ans && !ok && <span className="fix">{ans[j].split("|")[0]}</span>}
              </>
            );
          })()}
        </span>
      ))}
    </div>
  );
}

function Order({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "order" }> }) {
  const tr = useTr();
  const seq = st.seq ?? [];
  const ans = r?.type === "order" ? r.ans : null;
  const ok = ans !== null && norm(seq.map((k) => q.words[k]).join(" ")) === norm(ans);
  return (
    <>
      <div className={`answer ${ans !== null ? (ok ? "ok" : "bad") : ""}`}>
        {seq.length ? seq.map((k, n) => (
          <button key={n} className="chip" disabled={!!r} onClick={() => setSt({ seq: seq.filter((_, x) => x !== n) })}>{q.words[k]}</button>
        )) : <span className="muted">{tr("Tap the words below to build the sentence", "Bấm vào các từ bên dưới để ghép câu")}</span>}
      </div>
      <div className="chips">
        {q.words.map((w, k) => !seq.includes(k) && (
          <button key={k} className="chip" disabled={!!r} onClick={() => setSt({ seq: [...seq, k] })}>{w}</button>
        ))}
      </div>
      {ans !== null && !ok && <p className="fix" style={{ fontSize: 17 }}>{tr("Answer", "Đáp án")}: {ans}</p>}
    </>
  );
}

function Match({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "match" }> }) {
  const tr = useTr();
  const m = (st.m ?? {}) as Record<string, number>;
  const [sel, setSel] = useState<number | null>(null);
  const perm = r?.type === "match" ? r.perm : null;
  const ownerOf = (p: number) => Object.keys(m).find((k) => m[k] === p);
  const col = (k: number) => PC[k % PC.length];
  return (
    <>
      <p className="muted small" style={{ marginTop: -8 }}>{tr("Tap a word on the left, then tap its match on the right.", "Bấm một từ bên trái, rồi bấm ô tương ứng bên phải.")}</p>
      <div className="match">
        {q.left.map((L, li) => {
          const pos = li; // row li: left is word li, right is position li in the shuffled list
          const linked = m[li] !== undefined;
          const ro = ownerOf(pos);
          const lc = perm ? (linked && perm[m[li]] === li ? "ok" : "bad") : sel === li ? "sel" : "";
          const rc = perm ? (ro !== undefined ? (perm[pos] === Number(ro) ? "ok" : "bad") : "") : "";
          return [
            <button key={`l${li}`} className={`mi ${lc}`} disabled={!!perm}
              onClick={() => { const n = { ...m }; delete n[li]; setSt({ m: n }); setSel(li); }}>
              <span className="dot" style={linked ? { background: col(li) } : undefined} />{L}
            </button>,
            <button key={`r${pos}`} className={`mi ${isPic(q.right[pos]) ? "isp" : ""} ${rc}`} disabled={!!perm}
              onClick={() => {
                if (sel === null) return;
                const n = { ...m };
                for (const k in n) if (n[k] === pos) delete n[k];
                n[sel] = pos;
                setSt({ m: n });
                setSel(null);
              }}>
              <span className="dot" style={ro !== undefined ? { background: col(Number(ro)) } : undefined} />{q.right[pos]}
            </button>,
          ];
        })}
      </div>
      {r?.type === "match" && <p className="note">{tr("Answer", "Đáp án")}: {r.pairs.map((p) => `${p[0]} – ${p[1]}`).join(" · ")}</p>}
    </>
  );
}

function Drop({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "drop" }> }) {
  const tr = useTr();
  const m = (st.m ?? {}) as Record<string, string>;
  const [sel, setSel] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const ans = r?.type === "drop" ? r.ans : null;
  const used = Object.values(m);
  const put = (k: number, w: string) => { setSt({ m: { ...m, [k]: w } }); setSel(null); };
  return (
    <>
      <div className="drop">
        {q.pics.map((pic, k) => {
          const v = m[k];
          return (
            <div className="dcard" key={k}>
              <div className="pic">{pic}</div>
              <div className={`slot ${ans ? (v === ans[k] ? "ok" : "bad") : ""} ${over === k ? "over" : ""}`}
                onClick={() => { if (ans) return; if (sel) put(k, sel); else if (v) { const n = { ...m }; delete n[k]; setSt({ m: n }); } }}
                onDragOver={(e) => { if (!ans) { e.preventDefault(); setOver(k); } }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => { e.preventDefault(); setOver(null); const w = e.dataTransfer.getData("text/plain"); if (w) put(k, w); }}>
                {v || <span className="muted small">{tr("drop here", "thả vào đây")}</span>}
              </div>
              {ans && v !== ans[k] && <span className="fix">{ans[k]}</span>}
            </div>
          );
        })}
      </div>
      <div className="chips">
        {q.bank.map((w, k) => !used.includes(w) && (
          <button key={k} className={`chip ${sel === w ? "sel" : ""}`} disabled={!!ans} draggable={!ans}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", w)} onClick={() => setSel(sel === w ? null : w)}>{w}</button>
        ))}
      </div>
      {!ans && <p className="note">{tr("Drag a word into the box under a picture, or tap a word and then tap a box.", "Kéo từ vào ô dưới hình, hoặc bấm chọn từ rồi bấm vào ô.")}</p>}
    </>
  );
}

const W = 800, TOP = 76;

function Lines({ q, st, setSt, r }: Omit<QV, "q"> & { q: Extract<PublicQuestion, { type: "lines" }> }) {
  const tr = useTr();
  const m = (st.m ?? {}) as Record<string, number>;
  const H = q.h || 460;
  const n = q.names.length;
  const nx = (k: number) => ((k + 0.5) * W) / n;
  const sp = q.spots.map((s) => ({ x: s.x * W, y: s.y * H + TOP }));
  const svg = useRef<SVGSVGElement>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ nm: string; x0: number; sx: number; sy: number; x: number; y: number } | null>(null);
  const spotOf = r?.type === "lines" ? r.spotOf : null;

  const pt = (e: React.PointerEvent) => {
    const s = svg.current!;
    const o = s.createSVGPoint();
    o.x = e.clientX;
    o.y = e.clientY;
    return o.matrixTransform(s.getScreenCTM()!.inverse());
  };
  const near = (v: { x: number; y: number }) => {
    let b = -1, bd = 60;
    sp.forEach((s, j) => { const d = Math.hypot(s.x - v.x, s.y - v.y); if (d < bd) { bd = d; b = j; } });
    return b;
  };
  const connect = (nm: string, j: number) => {
    if (j === q.exSpot) return;
    const nm2 = { ...m };
    for (const k in nm2) if (nm2[k] === j) delete nm2[k];
    nm2[nm] = j;
    setSt({ m: nm2 });
    setSel(null);
  };

  const lineColor = (nm: string, k: number, j: number) =>
    nm === q.ex ? "#3b2f4f" : spotOf ? (spotOf[nm] === j ? "var(--ok)" : "var(--bad)") : PC[k % PC.length];

  return (
    <>
      <SayBtn text={q.say} label={tr("Listen", "Nghe bài")} />
      <div className="lines">
        <svg ref={svg} viewBox={`0 0 ${W} ${H + TOP}`}
          onPointerDown={(e) => {
            if (spotOf) return;
            const g = (e.target as Element).closest("[data-name]") as SVGGElement | null;
            if (g) {
              const nm = g.dataset.name!;
              if (nm === q.ex) return;
              const v = pt(e);
              svg.current!.setPointerCapture(e.pointerId);
              setDrag({ nm, x0: nx(q.names.indexOf(nm)), sx: v.x, sy: v.y, x: v.x, y: v.y });
              e.preventDefault();
              return;
            }
            if (sel) { const j = near(pt(e)); if (j >= 0) connect(sel, j); }
          }}
          onPointerMove={(e) => { if (drag) { const v = pt(e); setDrag({ ...drag, x: v.x, y: v.y }); } }}
          onPointerUp={(e) => {
            if (!drag) return;
            const v = pt(e), d = drag;
            setDrag(null);
            if (Math.hypot(v.x - d.sx, v.y - d.sy) < 10) {
              const n2 = { ...m };
              delete n2[d.nm];
              setSt({ m: n2 });
              setSel(sel === d.nm ? null : d.nm);
              return;
            }
            const j = near(v);
            if (j >= 0) connect(d.nm, j);
          }}
          onPointerCancel={() => setDrag(null)}>
          {q.scene === "park" ? (
            <g transform={`translate(0 ${TOP})`}>
              <clipPath id="clp"><rect width="800" height={H} rx="16" /></clipPath>
              <g clipPath="url(#clp)" dangerouslySetInnerHTML={{ __html: PARK }} />
            </g>
          ) : (
            <image href={q.img} x="0" y={TOP} width={W} height={H} preserveAspectRatio="xMidYMid meet" />
          )}
          {sp.map((s, j) => (
            <circle key={j} cx={s.x} cy={s.y} r="34" fill={sel && !spotOf ? "color-mix(in srgb,var(--brand) 15%,transparent)" : "transparent"}
              stroke={sel && !spotOf ? "var(--brand)" : "none"} strokeWidth="2" strokeDasharray="5 5" />
          ))}
          {spotOf && q.names.filter((nm) => nm !== q.ex && m[nm] !== spotOf[nm]).map((nm) => {
            const j = spotOf[nm];
            return <line key={`fix${nm}`} x1={nx(q.names.indexOf(nm))} y1="54" x2={sp[j].x} y2={sp[j].y} stroke="var(--ok)" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" />;
          })}
          {q.names.map((nm, k) => {
            const j = nm === q.ex ? q.exSpot : m[nm];
            if (j === undefined || j < 0 || !sp[j]) return null;
            const c = lineColor(nm, k, j);
            return (
              <g key={`ln${nm}`}>
                <line x1={nx(k)} y1="54" x2={sp[j].x} y2={sp[j].y} stroke="#fff" strokeWidth="9" strokeLinecap="round" />
                <line x1={nx(k)} y1="54" x2={sp[j].x} y2={sp[j].y} stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray={nm === q.ex ? "10 8" : undefined} />
                <circle cx={sp[j].x} cy={sp[j].y} r="8" fill={c} stroke="#fff" strokeWidth="3" />
              </g>
            );
          })}
          {drag && <line x1={drag.x0} y1="54" x2={drag.x} y2={drag.y} stroke="var(--brand)" strokeWidth="5" strokeLinecap="round" />}
          {q.names.map((nm, k) => (
            <g key={nm} className="nm" data-name={nm}>
              <rect x={nx(k) - 62} y="6" width="124" height="38" rx="12" fill={sel === nm ? "#f1edf8" : "#fff"} stroke={sel === nm ? "#8068b4" : "#d9d2e6"} strokeWidth="2.5" />
              <text x={nx(k)} y="32" textAnchor="middle" fontFamily="Inter,sans-serif" fontWeight="800" fontSize="22" fill="#2b2340">{nm}</text>
              <circle cx={nx(k)} cy="54" r="9" fill={nm === q.ex ? "#3b2f4f" : PC[k % PC.length]} stroke="#fff" strokeWidth="3" />
            </g>
          ))}
        </svg>
      </div>
      {!spotOf && <p className="note">{tr("Drag from the dot under a name to the person in the picture (or tap a name, then tap the person). Tap a name again to redo it.", "Kéo từ chấm dưới tên tới bạn trong tranh (hoặc bấm tên rồi bấm vào bạn đó). Bấm lại vào tên để nối lại.")}</p>}
    </>
  );
}
