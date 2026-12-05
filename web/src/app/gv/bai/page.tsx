import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { QT, TYPES, totalPoints, type LessonType, type Question } from "@/lib/questions";

export const metadata = { title: "Bài học" };

export default async function LessonBank({ searchParams }: PageProps<"/gv/bai">) {
  const { supabase } = await requireTeacher();
  const f = (await searchParams).loai as LessonType | undefined;
  const { data } = await supabase.from("lessons").select("id,title,type,questions").order("created_at");
  const all = data ?? [];
  const list = all.filter((l) => !f || l.type === f);
  const tabs: [LessonType | undefined, string][] = [[undefined, "Tất cả"], ...Object.entries(TYPES).map(([k, v]) => [k as LessonType, v.n] as [LessonType, string])];
  return (
    <>
      <div className="top">
        <div><h1>Ngân hàng bài</h1><p className="muted">{all.length} bài · mỗi bài gồm video YouTube và các bài tập</p></div>
        <Link className="btn" href="/gv/bai/moi">+ Tạo bài mới</Link>
      </div>
      <div className="tabs">
        {tabs.map(([k, n]) => (
          <Link key={n} href={k ? `/gv/bai?loai=${k}` : "/gv/bai"} className={f === k ? "on" : ""}>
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
                  <span className="pill t">{t.n}</span>
                  <span className="small muted">{qs.length} câu · {totalPoints(qs)} điểm</span>
                </div>
                <h3>{l.title}</h3>
                <div className="chips">
                  {[...new Set(qs.map((q) => q.type))].map((q) => (
                    <span key={q} className="pill" style={{ background: "var(--brand-s)", color: "var(--brand-d)" }}>{QT[q]}</span>
                  ))}
                </div>
                <div className="row" style={{ marginTop: "auto" }}>
                  <Link className="btn sm" href={`/gv/bai/${l.id}/xem-thu`}>Xem thử</Link>
                  <Link className="btn sm ghost" href={`/gv/bai/${l.id}`}>Sửa</Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">Chưa có bài nào. <Link href="/gv/bai/moi">Tạo bài đầu tiên</Link>.</div>
      )}
    </>
  );
}
