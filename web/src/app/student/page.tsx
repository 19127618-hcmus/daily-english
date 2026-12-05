import Link from "next/link";
import { Mascot, Star } from "@/components/Brand";
import { SortSelect } from "@/components/SortSelect";
import { LessonCard } from "@/components/LessonCard";
import { requireStudent } from "@/lib/auth";
import { classOf, newestFirst, openedForClass } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLang } from "@/lib/i18n-server";
import { makeTr } from "@/lib/i18n";
import { addDays, diffDays, fmtD, shortD, todayVN } from "@/lib/dates";
import { MAX_STARS, TYPES, stars, type LessonType } from "@/lib/questions";
import type { LessonStatus } from "@/components/LessonCard";

const SORTS = [
  ["", "To do first", "Chưa làm trước"],
  ["newest", "Newest", "Mới nhất"],
  ["oldest", "Oldest", "Cũ nhất"],
] as const;

export default async function StudentHome({ searchParams }: PageProps<"/student">) {
  const [{ profile, supabase }, lang] = await Promise.all([requireStudent(), getLang()]);
  const tr = makeTr(lang);
  const sp = await searchParams;
  const f = typeof sp.type === "string" && sp.type in TYPES ? sp.type : undefined;
  const sort = sp.sort === "newest" || sp.sort === "oldest" ? sp.sort : "";
  const today = todayVN();
  if (!profile.class_id) return <div className="empty">{tr("You are not in a class yet. Please tell your teacher!", "Em chưa được xếp vào lớp nào. Em báo cô giáo nhé!")}</div>;
  const [opened, { data: results }, { data: nextRow }, cls] = await Promise.all([
    openedForClass(profile.class_id, today),
    supabase.from("results").select("lesson_id,best_score,total").eq("student_id", profile.id),
    // Date of the next new lesson (students can't see future lesson content, only the date)
    createAdminClient().from("schedule").select("open_date").eq("class_id", profile.class_id).gt("open_date", today).order("open_date").limit(1).maybeSingle(),
    classOf(profile),
  ]);
  const res = new Map((results ?? []).map((r) => [r.lesson_id as string, r]));
  const dueDays = cls?.due_days ?? 7;

  // Status of each lesson: done / overdue / still open
  const items = opened.map((o) => {
    const due = addDays(o.date, dueDays);
    const result = res.get(o.id) ?? null;
    const left = diffDays(today, due); // days left until due (negative = overdue)
    const status: LessonStatus = result ? "done" : left < 0 ? "late" : "todo";
    return { ...o, type: o.type as LessonType, due, left, result, status };
  });
  const lateN = items.filter((x) => x.status === "late").length;
  const todoN = items.filter((x) => x.status !== "done").length;
  const doneN = items.length - todoN;
  // Stars earned out of the stars possible (MAX_STARS per opened lesson)
  const starCount = items.reduce((a, o) => a + (o.result ? stars(o.result.best_score, o.result.total) : 0), 0);
  const starMax = items.length * MAX_STARS;

  const rank = { late: 0, todo: 1, done: 2 } as const;
  const list = items
    .filter((o) => !f || o.type === f)
    .sort((a, b) =>
      sort === "newest" ? newestFirst(a, b)
      : sort === "oldest" ? newestFirst(b, a)
      // To do first: overdue → open (nearest due date first) → done (newest first)
      : rank[a.status] - rank[b.status] || (a.status === "done" ? b.date.localeCompare(a.date) : a.due.localeCompare(b.due)) || a.title.localeCompare(b.title),
    );

  const href = (p: { type?: string; sort?: string }) => {
    const q = new URLSearchParams();
    const type = "type" in p ? p.type : f;
    const so = "sort" in p ? p.sort : sort;
    if (type) q.set("type", type);
    if (so) q.set("sort", so);
    const s = q.toString();
    return s ? `/student?${s}` : "/student";
  };
  const tabs: [string, string][] = [["", tr("All", "Tất cả")], ...Object.entries(TYPES).map(([k, v]) => [k, tr(v.en, v.vi)] as [string, string])];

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
          <div><dt>{tr("Stars", "Ngôi sao")}</dt><dd>{starCount}<small>/{starMax}</small><Star on size={18} /></dd></div>
          {nextRow && <div><dt>{tr("Next lesson", "Bài mới")}</dt><dd className="d" title={fmtD(nextRow.open_date, lang)}>{shortD(nextRow.open_date, lang)}</dd></div>}
        </dl>
      </section>

      <div className="sec">
        <div>
          <h2>{tr("My lessons", "Bài tập của em")}</h2>
          <div className="muted small">{tr(`Due ${dueDays} ${dueDays === 1 ? "day" : "days"} after opening`, `Hạn làm: ${dueDays} ngày sau khi mở`)}</div>
        </div>
        <SortSelect label={tr("Sort", "Sắp xếp")} value={sort} options={SORTS.map(([k, en, vi]) => ({ key: k, href: href({ sort: k }), label: tr(en, vi) }))} />
      </div>
      <nav className="tabs chiprow" aria-label={tr("Lesson type", "Dạng bài")}>
        {tabs.map(([k, n]) => (
          <Link key={n} href={href({ type: k })} scroll={false} className={(f ?? "") === k ? "on" : ""} aria-current={(f ?? "") === k ? "page" : undefined}>{n}</Link>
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
