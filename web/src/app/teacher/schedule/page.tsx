import Link from "next/link";
import { requireTeacher, type ClassRow } from "@/lib/auth";
import { todayVN } from "@/lib/dates";
import { getLang, getTr } from "@/lib/i18n-server";
import { Board } from "./Board";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Lịch giao bài" : "Schedule" };
}

export default async function SchedulePage({ searchParams }: PageProps<"/teacher/schedule">) {
  const [{ supabase }, tr] = await Promise.all([requireTeacher(), getTr()]);
  const sp = await searchParams;
  const { data: classes } = await supabase.from("classes").select("*").order("name");
  if (!classes?.length) return <div className="empty">{tr("No classes yet.", "Chưa có lớp nào.")} <Link href="/teacher/classes">{tr("Create a class first", "Tạo lớp trước")}</Link>{tr(", then come back to assign lessons.", " rồi quay lại giao bài nhé.")}</div>;
  const cls = (classes.find((c) => c.id === sp.class) ?? classes[0]) as ClassRow;
  const [{ data: lessons }, { data: sched }] = await Promise.all([
    supabase.from("lessons").select("id,title,type").order("created_at"),
    supabase.from("schedule").select("lesson_id,open_date").eq("class_id", cls.id),
  ]);
  return (
    <>
      <div className="top">
        <div>
          <h1>{tr("Schedule", "Lịch giao bài")}</h1>
          <p className="muted">{tr("Drag lessons from the bank onto the day they should open. A day can open one or more lessons. Opened lessons stay open.", "Kéo bài từ ngân hàng thả vào ngày muốn mở. Mỗi ngày có thể mở 1 hay nhiều bài. Bài đã mở thì không đóng lại.")}</p>
        </div>
      </div>
      <div className="tabs">
        {classes.map((c) => <Link key={c.id} href={`/teacher/schedule?class=${c.id}`} className={c.id === cls.id ? "on" : ""}>{c.name}</Link>)}
      </div>
      <Board key={cls.id} cls={cls} lessons={lessons ?? []} sched={sched ?? []} today={todayVN()} />
    </>
  );
}
