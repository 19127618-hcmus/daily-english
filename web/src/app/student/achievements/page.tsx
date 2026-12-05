import { Star, Stars } from "@/components/Brand";
import { requireStudent } from "@/lib/auth";
import { getLang } from "@/lib/i18n-server";
import { makeTr } from "@/lib/i18n";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_STARS, TYPES, stars, type LessonType } from "@/lib/questions";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Thành tích" : "Achievements" };
}

export default async function Achievements() {
  const [{ profile, supabase }, lang] = await Promise.all([requireStudent(), getLang()]);
  const tr = makeTr(lang);
  const { data: results } = await supabase.from("results").select("*").eq("student_id", profile.id).order("updated_at", { ascending: false });
  const ids = (results ?? []).map((r) => r.lesson_id);
  const { data: lessons } = ids.length ? await createAdminClient().from("lessons").select("id,title,type").in("id", ids) : { data: [] };
  const L = new Map((lessons ?? []).map((l) => [l.id, l]));
  const rows = (results ?? []).filter((r) => L.has(r.lesson_id));
  const H = { l: tr("Lesson", "Bài"), t: tr("Type", "Dạng"), d: tr("Last done", "Lần cuối"), b: tr("Best score", "Điểm cao nhất"), a: tr("Attempts", "Số lần làm"), s: tr("Stars", "Sao") };
  const total = rows.reduce((a, r) => a + stars(r.best_score, r.total), 0);
  return (
    <>
      <div className="top">
        <div>
          <h1>{tr("My achievements", "Thành tích của em")}</h1>
          <p className="muted">{tr(`Each lesson gives up to ${MAX_STARS} stars. Try again to earn more!`, `Mỗi bài được tối đa ${MAX_STARS} ngôi sao. Làm lại để được nhiều sao hơn!`)}</p>
        </div>
        <div className="card row" style={{ padding: "14px 20px" }}><Star on size={34} /><h2>{total}</h2><span className="muted">{tr(total === 1 ? "star" : "stars", "ngôi sao")}</span></div>
      </div>
      {rows.length ? (
        <div className="card scroll">
          <table className="stack">
            <thead><tr><th>{H.l}</th><th>{H.t}</th><th>{H.d}</th><th className="n">{H.b}</th><th className="n">{H.a}</th><th>{H.s}</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const l = L.get(r.lesson_id)!;
                const t = TYPES[l.type as LessonType];
                return (
                  <tr key={r.lesson_id}>
                    <td data-l={H.l}><b>{l.title}</b></td>
                    <td data-l={H.t}><span className={`pill t t-${t.c}`}>{tr(t.en, t.vi)}</span></td>
                    <td data-l={H.d}>{new Date(r.updated_at).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                    <td data-l={H.b} className="n">{r.best_score}/{r.total}</td>
                    <td data-l={H.a} className="n">{r.attempts}</td>
                    <td data-l={H.s}><Stars n={stars(r.best_score, r.total)} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">{tr("You haven't done any lessons yet.", "Em chưa làm bài nào.")}</div>
      )}
    </>
  );
}
