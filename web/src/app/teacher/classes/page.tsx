import Link from "next/link";
import { Fragment } from "react";
import { LookPicker } from "@/components/LookPicker";
import { requireTeacher, type ClassRow } from "@/lib/auth";
import { todayVN } from "@/lib/dates";
import { getLang } from "@/lib/i18n-server";
import { makeTr } from "@/lib/i18n";
import { TYPES, stars, type LessonType } from "@/lib/questions";
import { setClassLook } from "../actions";
import { AddStudent, AllowPick, DeleteClass, NewClass, RenameClass, ResetLooks, StudentActions } from "./ClassTools";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Lớp & học sinh" : "Classes & students" };
}

export default async function ClassesPage({ searchParams }: PageProps<"/teacher/classes">) {
  const [{ supabase }, lang] = await Promise.all([requireTeacher(), getLang()]);
  const tr = makeTr(lang);
  const H = { s: tr("Student", "Học sinh"), u: tr("Username", "Tên đăng nhập"), d: tr("Done", "Đã làm"), a: tr("Average", "Điểm TB"), st: tr("Stars", "Sao") };
  const sp = await searchParams;
  const { data: classes } = await supabase.from("classes").select("*").order("name");
  const counts = new Map<string, number>();
  const { data: allSt } = await supabase.from("profiles").select("class_id").eq("role", "student");
  (allSt ?? []).forEach((s) => s.class_id && counts.set(s.class_id, (counts.get(s.class_id) ?? 0) + 1));

  const header = (
    <div className="top">
      <div><h1>{tr("Classes & students", "Lớp & học sinh")}</h1><p className="muted">{tr("You create student accounts here, no email needed. A password is shown only once, when it is created or reset.", "Tài khoản học sinh do cô tạo, không cần email. Mật khẩu chỉ hiện một lần khi tạo hoặc đặt lại.")}</p></div>
      <NewClass />
    </div>
  );
  if (!classes?.length) return <>{header}<div className="empty">{tr("No classes yet. Click “New class” to start.", "Chưa có lớp nào. Bấm “Tạo lớp” để bắt đầu.")}</div></>;

  const c = (classes.find((x) => x.id === sp.class) ?? classes[0]) as ClassRow;
  const today = todayVN();
  const [{ data: students }, { data: sched }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,theme,bg").eq("role", "student").eq("class_id", c.id).order("full_name"),
    supabase.from("schedule").select("lesson_id,open_date").eq("class_id", c.id).lte("open_date", today).order("open_date"),
  ]);
  const openedIds = [...new Set((sched ?? []).map((s) => s.lesson_id))];
  const [{ data: lessons }, { data: results }] = await Promise.all([
    openedIds.length ? supabase.from("lessons").select("id,title,type").in("id", openedIds) : Promise.resolve({ data: [] as { id: string; title: string; type: string }[] }),
    (students ?? []).length ? supabase.from("results").select("student_id,lesson_id,best_score,total").in("student_id", students!.map((s) => s.id)) : Promise.resolve({ data: [] as { student_id: string; lesson_id: string; best_score: number; total: number }[] }),
  ]);
  const LM = new Map((lessons ?? []).map((l) => [l.id, l]));
  const opened = openedIds.filter((id) => LM.has(id));
  const R = new Map((results ?? []).map((r) => [`${r.student_id}|${r.lesson_id}`, r]));
  const ownLooks = (students ?? []).filter((s) => s.theme || s.bg).length;

  return (
    <>
      {header}
      <div className="tabs">
        {classes.map((x) => <Link key={x.id} href={`/teacher/classes?class=${x.id}`} className={x.id === c.id ? "on" : ""}>{x.name}<span className="count" aria-label={tr("students", "học sinh")}>{counts.get(x.id) ?? 0}</span></Link>)}
      </div>

      {/* key: đổi lớp thì làm mới trạng thái các ô nhập/menu */}
      <Fragment key={c.id}>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <h2>{c.name}</h2>
          <div className="row" style={{ gap: 6 }}>
            <RenameClass id={c.id} name={c.name} />
            {!students?.length && <DeleteClass id={c.id} name={c.name} />}
          </div>
        </div>
        {students?.length ? (
          <table className="stack">
            <thead><tr><th>{H.s}</th><th>{H.u}</th><th>{H.d}</th><th className="n">{H.a}</th><th className="n">{H.st}</th><th></th></tr></thead>
            <tbody>
              {students.map((s) => {
                const rs = opened.map((l) => R.get(`${s.id}|${l}`)).filter(Boolean) as { best_score: number; total: number }[];
                const avg = rs.length ? Math.round((rs.reduce((a, x) => a + x.best_score / x.total, 0) / rs.length) * 100) : null;
                return (
                  <tr key={s.id}>
                    <td data-l={H.s}><b>{s.full_name}</b></td>
                    <td data-l={H.u}><code>{s.username}</code></td>
                    <td data-l={H.d}>
                      <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                        <div className="meter" style={{ width: 90 }}><i style={{ width: `${opened.length ? (rs.length / opened.length) * 100 : 0}%` }} /></div>
                        <span className="small">{rs.length}/{opened.length}</span>
                      </div>
                    </td>
                    <td data-l={H.a} className="n">{avg === null ? "–" : `${avg}%`}</td>
                    <td data-l={H.st} className="n">{rs.reduce((a, x) => a + stars(x.best_score, x.total), 0)}</td>
                    <td data-l=""><StudentActions id={s.id} name={s.full_name} classId={c.id} classes={classes.map((x) => ({ id: x.id, name: x.name }))} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty">{tr("This class has no students yet.", "Lớp chưa có học sinh.")}</div>
        )}
        <AddStudent classId={c.id} />
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <h2>{tr(`Colours for ${c.name}`, `Giao diện của ${c.name}`)}</h2>
            <p className="muted small" style={{ margin: "4px 0 0" }}>{tr("Students in this class see these colours when they sign in, whatever their device's light/dark mode.", "Học sinh trong lớp sẽ thấy màu này khi đăng nhập, không phụ thuộc chế độ sáng/tối của máy.")}</p>
          </div>
          <AllowPick id={c.id} allow={c.allow_pick} />
        </div>
        <LookPicker cur={{ a: c.theme ?? "lav", bg: c.bg ?? "demo" }} onSet={setClassLook.bind(null, c.id)} />
        {ownLooks > 0 && c.allow_pick && <ResetLooks id={c.id} n={ownLooks} />}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>{tr("Results by lesson", "Kết quả từng bài")}</h3>
        {opened.length && students?.length ? (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>{H.s}</th>
                  {opened.map((id) => {
                    const l = LM.get(id)!;
                    return <th key={id} className="n" title={l.title}><span className={`pill t t-${TYPES[l.type as LessonType].c}`}>{l.title.length > 16 ? l.title.slice(0, 15) + "…" : l.title}</span></th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td style={{ whiteSpace: "nowrap" }}><b>{s.full_name}</b></td>
                    {opened.map((id) => {
                      const r = R.get(`${s.id}|${id}`);
                      if (!r) return <td key={id} className="n"><span className="sc" style={{ background: "var(--bad-s)", color: "var(--bad)" }}>{tr("not yet", "chưa")}</span></td>;
                      const p = r.best_score / r.total;
                      const k = p >= 0.9 ? "ok" : p >= 0.6 ? "gt" : "ph";
                      return <td key={id} className="n"><span className="sc" style={{ background: `var(--${k}-s)`, color: `var(--${k})` }}>{r.best_score}/{r.total}</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{tr("No lessons opened or no students in this class yet.", "Lớp chưa có bài nào được mở hoặc chưa có học sinh.")}</div>
        )}
      </div>
      </Fragment>
    </>
  );
}
