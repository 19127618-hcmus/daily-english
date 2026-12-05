import Link from "next/link";
import { Mascot, Star } from "@/components/Brand";
import { SortSelect } from "@/components/SortSelect";
import { LessonCard } from "@/components/LessonCard";
import { requireStudent } from "@/lib/auth";
import { classOf, openedForClass } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLang } from "@/lib/i18n-server";
import { makeTr } from "@/lib/i18n";
import { addDays, diffDays, fmtD, shortD, todayVN } from "@/lib/dates";
import { TYPES, stars, type LessonType } from "@/lib/questions";
import type { LessonStatus } from "@/components/LessonCard";

const SORTS = [
  ["", "To do first", "Chưa làm trước"],
  ["moi", "Newest", "Mới nhất"],
  ["cu", "Oldest", "Cũ nhất"],
] as const;

export default async function StudentHome({ searchParams }: PageProps<"/hs">) {
  const [{ profile, supabase }, lang] = await Promise.all([requireStudent(), getLang()]);
  const tr = makeTr(lang);
  const sp = await searchParams;
  const f = typeof sp.loai === "string" && sp.loai in TYPES ? sp.loai : undefined;
  const sort = sp.sap === "moi" || sp.sap === "cu" ? sp.sap : "";
  const today = todayVN();
  if (!profile.class_id) return <div className="empty">{tr("You are not in a class yet. Please tell your teacher!", "Em chưa được xếp vào lớp nào. Em báo cô giáo nhé!")}</div>;
  const [opened, { data: results }, { data: nextRow }, cls] = await Promise.all([
    openedForClass(profile.class_id, today),
    supabase.from("results").select("lesson_id,best_score,total").eq("student_id", profile.id),
    // Ngày có bài mới tiếp theo (học sinh không xem được nội dung bài tương lai, chỉ biết ngày)
    createAdminClient().from("schedule").select("open_date").eq("class_id", profile.class_id).gt("open_date", today).order("open_date").limit(1).maybeSingle(),
    classOf(profile),
  ]);
  const res = new Map((results ?? []).map((r) => [r.lesson_id as string, r]));
  const dueDays = cls?.due_days ?? 7;

  // Trạng thái từng bài: đã làm / trễ hạn / còn hạn
  const items = opened.map((o) => {
    const due = addDays(o.date, dueDays);
    const result = res.get(o.id) ?? null;
    const left = diffDays(today, due); // số ngày còn lại tới hạn (âm = đã trễ)
    const status: LessonStatus = result ? "done" : left < 0 ? "late" : "todo";
    return { ...o, type: o.type as LessonType, due, left, result, status };
  });
  const lateN = items.filter((x) => x.status === "late").length;
  const todoN = items.filter((x) => x.status !== "done").length;
  const doneN = items.length - todoN;
  const starCount = [...res.values()].reduce((a, r) => a + stars(r.best_score, r.total), 0);

  const rank = { late: 0, todo: 1, done: 2 } as const;
  const list = items
    .filter((o) => !f || o.type === f)
    .sort((a, b) =>
      sort === "moi" ? b.date.localeCompare(a.date) || a.title.localeCompare(b.title)
      : sort === "cu" ? a.date.localeCompare(b.date) || a.title.localeCompare(b.title)
      // Chưa làm trước: trễ hạn → còn hạn (hạn gần nhất trước) → đã làm (mới nhất trước)
      : rank[a.status] - rank[b.status] || (a.status === "done" ? b.date.localeCompare(a.date) : a.due.localeCompare(b.due)) || a.title.localeCompare(b.title),
    );

  const href = (p: { loai?: string; sap?: string }) => {
    const q = new URLSearchParams();
    const loai = "loai" in p ? p.loai : f;
    const sap = "sap" in p ? p.sap : sort;
    if (loai) q.set("loai", loai);
    if (sap) q.set("sap", sap);
    const s = q.toString();
    return s ? `/hs?${s}` : "/hs";
  };
  const tabs: [string, string][] = [["", tr("All", "Tất cả")], ...Object.entries(TYPES).map(([k, v]) => [k, tr(v.e, v.n)] as [string, string])];

  return (
    <>
      <section className="hero">
        <div className="hi">
          <h1>{tr("Hi", "Chào")} {profile.full_name}!</h1>
          <p>
            {lateN ? tr(<>You have <b>{lateN} overdue {lateN === 1 ? "lesson" : "lessons"}</b>. Do {lateN === 1 ? "it" : "them"} now!</>, <>Em có <b>{lateN} bài trễ hạn</b>. Làm ngay nhé!</>)
              : todoN ? tr(<>You have <b>{todoN} {todoN === 1 ? "lesson" : "lessons"}</b> waiting. You can do it!</>, <>Em có <b>{todoN} bài</b> đang chờ. Cố lên nhé!</>)
              : opened.length ? tr("You have finished every lesson. Great job!", "Em đã làm hết bài rồi. Giỏi quá!") : tr("No lessons are open yet. Come back later!", "Cô chưa mở bài nào. Em quay lại sau nhé!")}
          </p>
        </div>
        <Mascot className="mascot" />
        <dl className="stats">
          <div><dt>{tr("Done", "Đã làm")}</dt><dd>{doneN}<small>/{opened.length}</small></dd></div>
          {lateN > 0 && <div className="late"><dt>{tr("Overdue", "Trễ hạn")}</dt><dd>{lateN}</dd></div>}
          <div><dt>{tr("Stars", "Ngôi sao")}</dt><dd>{starCount}<Star on size={18} /></dd></div>
          {nextRow && <div><dt>{tr("Next lesson", "Bài mới")}</dt><dd className="d" title={fmtD(nextRow.open_date, lang)}>{shortD(nextRow.open_date, lang)}</dd></div>}
        </dl>
      </section>

      <div className="sec">
        <div>
          <h2>{tr("My lessons", "Bài tập của em")}</h2>
          <div className="muted small">{tr(`Due ${dueDays} ${dueDays === 1 ? "day" : "days"} after opening`, `Hạn làm: ${dueDays} ngày sau khi mở`)}</div>
        </div>
        <SortSelect label={tr("Sort", "Sắp xếp")} value={sort} options={SORTS.map(([k, en, vi]) => ({ key: k, href: href({ sap: k }), label: tr(en, vi) }))} />
      </div>
      <nav className="tabs chiprow" aria-label={tr("Lesson type", "Dạng bài")}>
        {tabs.map(([k, n]) => (
          <Link key={n} href={href({ loai: k })} scroll={false} className={(f ?? "") === k ? "on" : ""} aria-current={(f ?? "") === k ? "page" : undefined}>{n}</Link>
        ))}
      </nav>
      {list.length ? (
        <div className="grid">{list.map((o) => <LessonCard key={o.id} {...o} today={today} />)}</div>
      ) : (
        <div className="empty">{tr("No lessons here yet.", "Chưa có bài nào ở mục này.")}</div>
      )}
    </>
  );
}
