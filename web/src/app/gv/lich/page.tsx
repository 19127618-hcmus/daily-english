import Link from "next/link";
import { requireTeacher, type ClassRow } from "@/lib/auth";
import { todayVN } from "@/lib/dates";
import { Board } from "./Board";

export const metadata = { title: "Lịch giao bài" };

export default async function SchedulePage({ searchParams }: PageProps<"/gv/lich">) {
  const { supabase } = await requireTeacher();
  const sp = await searchParams;
  const { data: classes } = await supabase.from("classes").select("*").order("name");
  if (!classes?.length) return <div className="empty">Chưa có lớp nào. <Link href="/gv/lop">Tạo lớp trước</Link> rồi quay lại giao bài nhé.</div>;
  const cls = (classes.find((c) => c.id === sp.lop) ?? classes[0]) as ClassRow;
  const [{ data: lessons }, { data: sched }] = await Promise.all([
    supabase.from("lessons").select("id,title,type").order("created_at"),
    supabase.from("schedule").select("lesson_id,open_date").eq("class_id", cls.id),
  ]);
  return (
    <>
      <div className="top">
        <div>
          <h1>Lịch giao bài</h1>
          <p className="muted">Kéo bài từ ngân hàng thả vào ngày muốn mở. Mỗi ngày có thể mở 1 hay nhiều bài. Bài đã mở thì không đóng lại.</p>
        </div>
      </div>
      <div className="tabs">
        {classes.map((c) => <Link key={c.id} href={`/gv/lich?lop=${c.id}`} className={c.id === cls.id ? "on" : ""}>{c.name}</Link>)}
      </div>
      <Board key={cls.id} cls={cls} lessons={lessons ?? []} sched={sched ?? []} today={todayVN()} />
    </>
  );
}
