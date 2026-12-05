import Link from "next/link";
import { Mascot } from "@/components/Brand";
import { LessonCard } from "@/components/LessonCard";
import { requireStudent } from "@/lib/auth";
import { openedForClass } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { fmtD, todayVN } from "@/lib/dates";
import { TYPES, stars, type LessonType } from "@/lib/questions";

export default async function StudentHome({ searchParams }: PageProps<"/hs">) {
  const { profile, supabase } = await requireStudent();
  const f = (await searchParams).loai as string | undefined;
  const today = todayVN();
  if (!profile.class_id) return <div className="empty">Em chưa được xếp vào lớp nào. Em báo cô giáo nhé!</div>;
  const [opened, { data: results }, { data: nextRow }] = await Promise.all([
    openedForClass(profile.class_id, today),
    supabase.from("results").select("lesson_id,best_score,total").eq("student_id", profile.id),
    // Ngày có bài mới tiếp theo (học sinh không xem được nội dung bài tương lai, chỉ biết ngày)
    createAdminClient().from("schedule").select("open_date").eq("class_id", profile.class_id).gt("open_date", today).order("open_date").limit(1).maybeSingle(),
  ]);
  const res = new Map((results ?? []).map((r) => [r.lesson_id as string, r]));
  const todo = opened.filter((o) => !res.has(o.id));
  const starCount = [...res.values()].reduce((a, r) => a + stars(r.best_score, r.total), 0);
  const list = opened.filter((o) => !f || o.type === f);
  const tabs: [string | undefined, string][] = [[undefined, "Tất cả"], ...Object.entries(TYPES).map(([k, v]) => [k, v.n] as [string, string])];
  return (
    <>
      <section className="hero">
        <div>
          <h1>Chào {profile.full_name}!</h1>
          <p>{todo.length ? <>Hôm nay em có <b>{todo.length} bài</b> đang chờ. Cố lên nhé!</> : opened.length ? "Em đã làm hết bài rồi. Giỏi quá!" : "Cô chưa mở bài nào. Em quay lại sau nhé!"}</p>
          <div className="stats">
            <span>{opened.filter((o) => res.has(o.id)).length}/{opened.length} bài đã làm</span>
            <span>{starCount} ngôi sao</span>
            {nextRow && <span>Bài mới: {fmtD(nextRow.open_date)}</span>}
          </div>
        </div>
        <Mascot />
      </section>
      {todo.length > 0 && (
        <>
          <div className="sec"><h2>Bài cần làm</h2></div>
          <div className="grid">{todo.map((o) => <LessonCard key={o.id} {...o} today={today} />)}</div>
        </>
      )}
      <div className="sec"><h2>Tất cả bài đã mở</h2></div>
      <div className="tabs">
        {tabs.map(([k, n]) => (
          <Link key={n} href={k ? `/hs?loai=${k}` : "/hs"} className={f === k ? "on" : ""} aria-current={f === k ? "page" : undefined}>{n}</Link>
        ))}
      </div>
      {list.length ? (
        <div className="grid">{list.map((o) => <LessonCard key={o.id} {...o} type={o.type as LessonType} today={today} result={res.get(o.id)} />)}</div>
      ) : (
        <div className="empty">Chưa có bài nào ở mục này.</div>
      )}
    </>
  );
}
