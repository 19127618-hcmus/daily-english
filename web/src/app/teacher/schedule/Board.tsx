"use client";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import type { ClassRow } from "@/lib/auth";
import { addDays, fmtD, shortD, slotDates, wd, wdf, weekday } from "@/lib/dates";
import { pl } from "@/lib/i18n";
import { useLang, useTr } from "@/components/Lang";
import { TYPES, type LessonType } from "@/lib/questions";
import { autoFill, clearFuture, placeLesson, unplaceLesson, updateClassSchedule } from "../actions";

type L = { id: string; title: string; type: LessonType };
type Drag = { lid: string; from: string | null };
type S = { lesson_id: string; open_date: string };
type Op = { lid: string; date: string; from?: string | null; remove?: boolean };
type Patch = Partial<Pick<ClassRow, "mode" | "days" | "per_session" | "due_days">>;

// Optimistic update: the lesson card shows as soon as it is dropped, the server saves in the background (rolls back on error).
function applyOp(s: S[], o: Op): S[] {
  let r = s;
  if (o.remove) return r.filter((x) => !(x.lesson_id === o.lid && x.open_date === o.date));
  if (o.from) r = r.filter((x) => !(x.lesson_id === o.lid && x.open_date === o.from));
  if (!r.some((x) => x.lesson_id === o.lid && x.open_date === o.date)) r = [...r, { lesson_id: o.lid, open_date: o.date }];
  return r;
}

export function Board({ cls: serverCls, lessons, sched: serverSched, today }: { cls: ClassRow; lessons: L[]; sched: S[]; today: string }) {
  const lang = useLang();
  const tr = useTr();
  const WD = wd(lang), WDF = wdf(lang);
  const [pending, start] = useTransition();
  const [heavy, setHeavy] = useState(false); // dim the board for actions that can't be shown optimistically (auto-fill, clear schedule)
  const [sched, addOp] = useOptimistic(serverSched, applyOp);
  const [cls, patchCls] = useOptimistic(serverCls, (c: ClassRow, p: Patch) => ({ ...c, ...p }));
  const [filter, setFilter] = useState<LessonType | "all">("all");
  const [pick, setPick] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const drag = useRef<Drag | null>(null);
  const cols = useRef<HTMLDivElement>(null);
  const LM = new Map(lessons.map((l) => [l.id, l]));

  const byDate = new Map<string, string[]>();
  for (const s of sched) byDate.set(s.open_date, [...(byDate.get(s.open_date) ?? []), s.lesson_id]);
  const used = new Map<string, number>();
  for (const s of sched) used.set(s.lesson_id, (used.get(s.lesson_id) ?? 0) + 1);

  const from = addDays(today, -7);
  const maxKey = [...byDate.keys()].sort().pop();
  let to = addDays(today, cls.mode === "daily" ? 13 : 27);
  if (maxKey && maxKey > to) to = maxKey;
  const dates = [...new Set([...slotDates(cls, from, to), ...[...byDate.keys()].filter((d) => d >= from)])].sort();
  const older = sched.filter((s) => s.open_date < from).length;

  // On first open: scroll to today
  useEffect(() => {
    const c = cols.current;
    const t = c?.querySelector<HTMLElement>(".today") ?? [...(c?.children ?? [])].find((x) => (x as HTMLElement).dataset.date! > today) as HTMLElement | undefined;
    if (c && t) c.scrollLeft = ((t.previousElementSibling as HTMLElement) ?? t).offsetLeft - c.offsetLeft;
  }, [today]);

  const run = (fn: () => Promise<unknown>, done?: string, optimistic?: () => void, isHeavy = false) =>
    start(async () => {
      setHeavy(isHeavy);
      setMsg(done ?? "");
      optimistic?.();
      try {
        await fn();
      } catch (e) {
        setMsg(tr("Not saved: ", "Chưa lưu được: ") + (e as Error).message);
      } finally {
        setHeavy(false);
      }
    });
  const place = (date: string, lid: string, fromDate: string | null) => {
    if (fromDate === date) return;
    run(() => placeLesson(cls.id, lid, date, fromDate), date <= today ? tr(`Opened “${LM.get(lid)?.title}” for students`, `Đã mở “${LM.get(lid)?.title}” cho học sinh`) : tr(`Lesson will open on ${fmtD(date, lang)}`, `Bài sẽ mở vào ${fmtD(date, lang)}`), () => addOp({ lid, date, from: fromDate }));
  };
  const setSchedule = (p: Patch) => run(() => updateClassSchedule(cls.id, p), undefined, () => patchCls(p));

  const tabs: [LessonType | "all", string][] = [["all", tr("All", "Tất cả")], ...Object.entries(TYPES).map(([k, v]) => [k as LessonType, tr(v.en, v.vi)] as [LessonType, string])];

  return (
    <div className={pending && heavy ? "spin" : ""}>
      <div className="card" style={{ display: "grid", gap: 14, marginBottom: 18 }}>
        <div className="row">
          <div className="seg" style={{ flex: "0 1 380px" }}>
            <button className={cls.mode === "weekly" ? "on" : ""} onClick={() => setSchedule({ mode: "weekly", days: cls.days.length ? cls.days : [1, 3, 5] })}>{tr("Fixed weekdays", "Theo thứ cố định")}</button>
            <button className={cls.mode === "daily" ? "on" : ""} onClick={() => setSchedule({ mode: "daily" })}>{tr("Day by day", "Mở từng ngày")}</button>
          </div>
          {cls.mode === "weekly" && (
            <div className="days">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const on = cls.days.includes(d);
                return (
                  <button key={d} className={on ? "on" : ""} aria-pressed={on}
                    onClick={() => setSchedule({ days: on ? cls.days.filter((x) => x !== d) : [...cls.days, d] })}>{WD[d]}</button>
                );
              })}
            </div>
          )}
        </div>
        <div className="row">
          <label className="row small" style={{ gap: 8, fontWeight: 700 }}>
            {tr("Open", "Mỗi buổi mở")}
            <select value={cls.per_session} style={{ width: "auto" }} onChange={(e) => setSchedule({ per_session: +e.target.value })}>
              {[1, 2, 3].map((n) => <option key={n}>{n}</option>)}
            </select>
            {tr("per session", "bài")}
          </label>
          <label className="row small" style={{ gap: 8, fontWeight: 700 }}>
            {tr("Due", "Hạn làm bài")}
            <select value={cls.due_days ?? 7} style={{ width: "auto" }} onChange={(e) => setSchedule({ due_days: +e.target.value })}>
              {[1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            {tr("days after opening", "ngày sau khi mở")}
          </label>
          <button className="btn sm" onClick={() => run(async () => { const n = await autoFill(cls.id); setMsg(n ? tr(`Placed into the next ${pl(n, "session")}`, `Đã xếp vào ${n} buổi sắp tới`) : tr("No unassigned lessons left", "Không còn bài nào chưa giao")); }, tr("Placing…", "Đang xếp…"), undefined, true)}>{tr("Auto-place unassigned lessons", "Tự xếp các bài chưa giao")}</button>
          <button className="btn sm ghost" onClick={() => run(() => clearFuture(cls.id), tr("Removed lessons that weren't open yet", "Đã xoá các bài chưa mở"), undefined, true)}>{tr("Clear upcoming schedule", "Xoá lịch sắp tới")}</button>
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          {cls.mode === "weekly"
            ? tr(`Lessons open automatically on ${cls.days.map((d) => WDF[d]).join(", ") || "(no days chosen)"}.`, `Bài sẽ tự mở vào các ngày ${cls.days.map((d) => WDF[d]).join(", ") || "(chưa chọn thứ)"}.`)
            : tr("Each day is a column: drop a lesson on a day and it opens that day. Drop it on Today to open it now.", "Mỗi ngày là một cột: thả bài vào ngày nào thì bài mở đúng ngày đó. Thả vào cột Hôm nay để mở ngay.")}{" "}
          {tr(`Lessons not done within ${pl(cls.due_days ?? 7, "day")} show as “Overdue” (students can still do them).`, `Quá ${cls.due_days ?? 7} ngày mà chưa làm thì bài hiện “Trễ hạn” (học sinh vẫn làm được).`)}
        </p>
        {msg && <p className="small" role="status" style={{ margin: 0, fontWeight: 800, color: "var(--brand-d)" }}>{msg}</p>}
      </div>

      <div className="board">
        <div className="card" style={{ padding: 16 }}>
          <h3>{tr("Lesson bank", "Ngân hàng bài")}</h3>
          <div className="tabs" style={{ margin: "10px 0" }}>
            {tabs.map(([k, n]) => (
              <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)} style={{ minHeight: 34, padding: "3px 11px", fontSize: 14 }}>{n}</button>
            ))}
          </div>
          <div className="bank">
            {lessons.filter((l) => filter === "all" || l.type === filter).map((l) => (
              <button key={l.id} className={`bi t-${TYPES[l.type].c} ${pick === l.id ? "sel" : ""}`} draggable
                onDragStart={(e) => { drag.current = { lid: l.id, from: null }; e.dataTransfer.setData("text/plain", l.id); }}
                onClick={() => setPick(pick === l.id ? null : l.id)}>
                <i />
                <span><b>{l.title}</b><small>{tr(TYPES[l.type].en, TYPES[l.type].vi)} · {used.get(l.id) ? tr(`assigned ${used.get(l.id) === 1 ? "once" : `${used.get(l.id)} times`}`, `đã giao ${used.get(l.id)} lần`) : tr("not assigned", "chưa giao")}</small></span>
              </button>
            ))}
            {!lessons.length && <div className="empty">{tr("No lessons yet.", "Chưa có bài nào.")}</div>}
          </div>
          <p className="note">{pick ? tr("Lesson selected. Tap a day to drop it.", "Đã chọn bài. Bấm vào một ngày để thả.") : tr("On a phone: tap a lesson, then tap a day.", "Trên điện thoại: bấm chọn bài, rồi bấm vào ngày.")}</p>
        </div>

        <div style={{ minWidth: 0 }}>
          {older > 0 && <p className="muted small">{tr(`${pl(older, "lesson")} opened earlier.`, `Trước đó đã mở ${older} bài.`)}</p>}
          <div className="cols" ref={cols}>
            {dates.map((d) => {
              const on = cls.mode === "daily" || cls.days.includes(weekday(d));
              return (
                <div key={d} data-date={d} className={`col ${d < today ? "past" : d === today ? "today" : ""} ${over === d ? "over" : ""}`}
                  onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(d); } }}
                  onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
                  onDrop={(e) => { e.preventDefault(); setOver(null); const g = drag.current; drag.current = null; if (g) place(d, g.lid, g.from); }}>
                  <header>
                    <b>{WDF[weekday(d)]}</b>
                    <span className="small muted">{shortD(d, lang)}</span>{" "}
                    {d === today ? <span className="pill" style={{ background: "var(--brand)", color: "#fff" }}>{tr("Today", "Hôm nay")}</span>
                      : d < today ? <span className="pill" style={{ background: "var(--ok-s)", color: "var(--ok)" }}>{tr("Opened", "Đã mở")}</span> : null}
                    {!on && <> <span className="pill" style={{ background: "var(--co-s)", color: "var(--co)" }}>{tr("Off schedule", "Ngoài lịch")}</span></>}
                  </header>
                  <div className="dz" onClick={(e) => {
                    if ((e.target as Element).closest(".lc")) return;
                    if (pick) { const id = pick; setPick(null); place(d, id, null); } else setMsg(tr("Drag a lesson here, or tap a lesson first", "Kéo một bài vào đây, hoặc bấm chọn bài trước"));
                  }}>
                    {(byDate.get(d) ?? []).map((id) => {
                      const l = LM.get(id);
                      if (!l) return null;
                      return (
                        <div key={id} className={`lc t-${TYPES[l.type].c}`} draggable onDragStart={(e) => { drag.current = { lid: id, from: d }; e.dataTransfer.setData("text/plain", id); }}>
                          <span>{l.title}</span>
                          <button aria-label={tr("Remove lesson", "Bỏ bài")} onClick={() => run(() => unplaceLesson(cls.id, id, d), undefined, () => addOp({ lid: id, date: d, remove: true }))}>×</button>
                        </div>
                      );
                    })}
                    <div className="hint">{d < today ? tr("Drop to open late", "Thả để mở bù") : tr("Drop a lesson here", "Thả bài vào đây")}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
