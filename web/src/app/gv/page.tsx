import Link from "next/link";
import { Icon } from "@/components/Icons";
import { requireTeacher, type ClassRow } from "@/lib/auth";
import { WD, fmtD, todayVN } from "@/lib/dates";
import { TYPES, type LessonType } from "@/lib/questions";

export default async function Overview() {
  const { supabase, profile } = await requireTeacher();
  const today = todayVN();
  const [{ data: classes }, { data: students }, { data: sched }, { data: results }, { count: lessonCount }, { data: lessons }] = await Promise.all([
    supabase.from("classes").select("*").order("name"),
    supabase.from("profiles").select("id,full_name,class_id").eq("role", "student").order("full_name"),
    supabase.from("schedule").select("class_id,lesson_id,open_date").lte("open_date", today),
    supabase.from("results").select("student_id,lesson_id"),
    supabase.from("lessons").select("id", { count: "exact", head: true }),
    supabase.from("lessons").select("id,title,type"),
  ]);
  const L = new Map((lessons ?? []).map((l) => [l.id, l]));
  const done = new Set((results ?? []).map((r) => `${r.student_id}|${r.lesson_id}`));
  return (
    <>
      <div className="top">
        <div>
          <h1>Chào {profile.full_name}!</h1>
          <p className="muted">{fmtD(today)} · {classes?.length ?? 0} lớp · {students?.length ?? 0} học sinh · {lessonCount ?? 0} bài trong ngân hàng</p>
        </div>
        <Link className="btn" href="/gv/lich"><Icon name="cal" /> Giao bài</Link>
      </div>
      {!classes?.length && <div className="empty">Chưa có lớp nào. <Link href="/gv/lop">Tạo lớp đầu tiên</Link>.</div>}
      <div className="kpis">
        {(classes as ClassRow[] | null)?.map((c) => {
          const st = (students ?? []).filter((s) => s.class_id === c.id);
          const rows = (sched ?? []).filter((s) => s.class_id === c.id);
          const opened = [...new Set(rows.map((r) => r.lesson_id))];
          const doneN = st.reduce((a, s) => a + opened.filter((l) => done.has(`${s.id}|${l}`)).length, 0);
          const pct = st.length && opened.length ? Math.round((doneN / (st.length * opened.length)) * 100) : 0;
          const latest = [...rows].sort((a, b) => b.open_date.localeCompare(a.open_date))[0];
          const miss = latest ? st.filter((s) => !done.has(`${s.id}|${latest.lesson_id}`)) : [];
          const tod = rows.filter((r) => r.open_date === today).map((r) => L.get(r.lesson_id)).filter(Boolean);
          return (
            <div className="card" key={c.id} style={{ display: "grid", gap: 12 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <h2>{c.name}</h2>
                <span className="pill" style={{ background: "var(--brand-s)", color: "var(--brand-d)" }}>
                  {c.mode === "weekly" ? "Theo thứ: " + (c.days.map((d) => WD[d]).join(", ") || "chưa chọn") : "Mở từng ngày"}
                </span>
              </div>
              <div>
                <div className="row" style={{ justifyContent: "space-between" }}><span className="small muted">Hoàn thành bài đã mở</span><b>{pct}%</b></div>
                <div className="meter"><i style={{ width: `${pct}%` }} /></div>
              </div>
              <div className="small">
                <b>Hôm nay mở: </b>
                {tod.length ? tod.map((l) => <span key={l!.id} className={`pill t t-${TYPES[l!.type as LessonType].c}`} style={{ marginRight: 4 }}>{l!.title}</span>) : <span className="muted">không có bài</span>}
              </div>
              <div className="small">
                <b>Chưa làm bài mới nhất</b>{latest && L.get(latest.lesson_id) ? ` (${L.get(latest.lesson_id)!.title})` : ""}:{" "}
                {miss.length ? miss.map((s) => s.full_name).join(", ") : <span className="muted">{latest ? "tất cả đã làm" : "chưa mở bài nào"}</span>}
              </div>
              <div className="row">
                <Link className="btn sm ghost" href={`/gv/lop?lop=${c.id}`}>Xem kết quả</Link>
                <Link className="btn sm ghost" href={`/gv/lich?lop=${c.id}`}>Sửa lịch</Link>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
