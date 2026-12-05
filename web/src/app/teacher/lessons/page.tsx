import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { getLang } from "@/lib/i18n-server";
import { makeTr, pl } from "@/lib/i18n";
import { QT, TYPES, totalPoints, type LessonType, type Question } from "@/lib/questions";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Bài học" : "Lessons" };
}

export default async function LessonBank({ searchParams }: PageProps<"/teacher/lessons">) {
  const [{ supabase }, lang] = await Promise.all([requireTeacher(), getLang()]);
  const tr = makeTr(lang);
  const f = (await searchParams).type as LessonType | undefined;
  const { data } = await supabase.from("lessons").select("id,title,type,questions").order("created_at");
  const all = data ?? [];
  const list = all.filter((l) => !f || l.type === f);
  const tabs: [LessonType | undefined, string][] = [[undefined, tr("All", "Tất cả")], ...Object.entries(TYPES).map(([k, v]) => [k as LessonType, tr(v.en, v.vi)] as [LessonType, string])];
  return (
    <>
      <div className="top">
        <div><h1>{tr("Lesson bank", "Ngân hàng bài")}</h1><p className="muted">{tr(`${pl(all.length, "lesson")} · each has exercises and a video, text or PDF`, `${all.length} bài · mỗi bài gồm bài tập và video, đoạn văn hoặc PDF`)}</p></div>
        <Link className="btn" href="/teacher/lessons/new">{tr("+ New lesson", "+ Tạo bài mới")}</Link>
      </div>
      <div className="tabs">
        {tabs.map(([k, n]) => (
          <Link key={n} href={k ? `/teacher/lessons?type=${k}` : "/teacher/lessons"} className={f === k ? "on" : ""}>
            {n}&nbsp;<span className="muted">{k ? all.filter((l) => l.type === k).length : all.length}</span>
          </Link>
        ))}
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((l) => {
            const t = TYPES[l.type as LessonType];
            const qs = l.questions as Question[];
            return (
              <div key={l.id} className={`card t-${t.c}`} style={{ display: "grid", gap: 10, borderTop: "6px solid var(--c)" }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span className="pill t">{tr(t.en, t.vi)}</span>
                  <span className="small muted">{tr(`${pl(qs.length, "question")} · ${pl(totalPoints(qs), "point")}`, `${qs.length} câu · ${totalPoints(qs)} điểm`)}</span>
                </div>
                <h3>{l.title}</h3>
                <div className="chips">
                  {[...new Set(qs.map((q) => q.type))].map((q) => (
                    <span key={q} className="pill" style={{ background: "var(--brand-s)", color: "var(--brand-d)" }}>{tr(...QT[q])}</span>
                  ))}
                </div>
                <div className="row" style={{ marginTop: "auto" }}>
                  <Link className="btn sm" href={`/teacher/lessons/${l.id}/preview`}>{tr("Preview", "Xem thử")}</Link>
                  <Link className="btn sm ghost" href={`/teacher/lessons/${l.id}`}>{tr("Edit", "Sửa")}</Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">{tr("No lessons yet.", "Chưa có bài nào.")} <Link href="/teacher/lessons/new">{tr("Create your first lesson", "Tạo bài đầu tiên")}</Link>.</div>
      )}
    </>
  );
}
