import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo, Mascot, Star } from "@/components/Brand";
import { Icon } from "@/components/Icons";
import { LangToggle } from "@/components/Lang";
import { getSession } from "@/lib/auth";
import { getTr } from "@/lib/i18n-server";
import { lookStyle } from "@/lib/theme";
import { MAX_STARS } from "@/lib/questions";

// Signed-in users go straight to their area; everyone else sees the introduction page.
export default async function Home() {
  const s = await getSession();
  if (s) redirect(s.profile.role === "teacher" ? "/teacher" : "/student");
  const tr = await getTr();

  const types = [
    { cls: "t-ph", icon: "letters", title: "Phonics", text: tr("Letter sounds, blending and first words, with audio for every sound.", "Âm chữ cái, ghép vần và những từ đầu tiên, có âm thanh cho từng âm.") },
    { cls: "t-ca", icon: "cap", title: "Cambridge", text: tr("Practice in the style of Starters, Movers and Flyers exams.", "Luyện tập theo dạng đề Starters, Movers và Flyers.") },
    { cls: "t-co", icon: "chat", title: tr("Speaking", "Giao tiếp"), text: tr("Everyday phrases and short dialogues to say out loud.", "Mẫu câu hằng ngày và hội thoại ngắn để nói thành tiếng.") },
  ];
  const steps = [
    { n: 1, title: tr("Teacher sets the plan", "Cô giáo lên lịch"), text: tr("Pick lessons and the days they open for the class.", "Chọn bài và ngày mở bài cho cả lớp.") },
    { n: 2, title: tr("A little every day", "Mỗi ngày một chút"), text: tr("Watch a short video or read, then answer fun questions.", "Xem video ngắn hoặc đọc bài, rồi trả lời câu hỏi vui.") },
    { n: 3, title: tr("Collect stars", "Sưu tập ngôi sao"), text: tr(`Earn up to ${MAX_STARS} stars per lesson and keep a daily streak.`, `Nhận tới ${MAX_STARS} sao mỗi bài và giữ chuỗi ngày học.`) },
  ];
  const forStudents = [
    tr("Videos, reading texts and PDFs inside the app", "Video, bài đọc và PDF ngay trong ứng dụng"),
    tr("Tap, drag, match and listen: no typing marathons", "Chạm, kéo, nối và nghe: không phải gõ nhiều"),
    tr("Pick your own colours and track achievements", "Tự chọn màu yêu thích và xem thành tích"),
  ];
  const forTeachers = [
    tr("Build lessons with many question types", "Soạn bài với nhiều dạng câu hỏi"),
    tr("Drag lessons onto a weekly or daily schedule", "Kéo thả bài vào lịch theo tuần hoặc theo ngày"),
    tr("See every student's scores and late lessons at a glance", "Xem điểm và bài trễ hạn của từng học sinh"),
  ];

  return (
    <div className="themed" style={lookStyle({ a: "lav", bg: "demo" })}>
      <div className="landing">
        <header className="lnav">
          <Link href="/" className="row" style={{ textDecoration: "none", gap: 10 }}>
            <Logo size={36} />
            <b style={{ fontSize: 17 }}>Daily English</b>
          </Link>
          <div className="row" style={{ gap: 10 }}>
            <LangToggle />
            <Link href="/login" className="btn sm">{tr("Sign in", "Đăng nhập")}</Link>
          </div>
        </header>

        <section className="lhero">
          <div className="txt">
            <span className="pill t t-co">{tr("For young learners", "Dành cho các bạn nhỏ")}</span>
            <h1>{tr("Learn English a little every day", "Học tiếng Anh mỗi ngày một chút")}</h1>
            <p className="lead">
              {tr(
                "Short, playful lessons in Phonics, Cambridge and Speaking. Your teacher plans them, you learn at home, and every lesson earns stars.",
                "Những bài học ngắn và vui về Phonics, Cambridge và Giao tiếp. Cô giáo lên lịch, em học ở nhà, mỗi bài đều được nhận sao.",
              )}
            </p>
            <div className="row">
              <Link href="/login" className="btn">{tr("Start learning", "Bắt đầu học")} →</Link>
              <a href="#how" className="btn ghost">{tr("How it works", "Cách học")}</a>
            </div>
          </div>
          <div className="art" aria-hidden>
            <Mascot width="100%" height="100%" />
            <div className="badge">
              {Array.from({ length: MAX_STARS }, (_, i) => <Star key={i} on size={22} />)}
              <span>{tr("Great job!", "Giỏi lắm!")}</span>
            </div>
          </div>
        </section>

        <section className="lsec">
          <h2>{tr("Three kinds of lessons", "Ba loại bài học")}</h2>
          <div className="grid">
            {types.map((t) => (
              <article key={t.icon} className={`ltype ${t.cls}`}>
                <div className="ic"><Icon name={t.icon} size={26} /></div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="lsec" id="how">
          <h2>{tr("How it works", "Cách học")}</h2>
          <ol className="steps">
            {steps.map((s) => (
              <li key={s.n}>
                <span className="num">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lsec lduo">
          <div className="card">
            <div className="row"><Icon name="star" size={22} /><h3>{tr("For students", "Cho học sinh")}</h3></div>
            <ul>{forStudents.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="card">
            <div className="row"><Icon name="users" size={22} /><h3>{tr("For teachers", "Cho giáo viên")}</h3></div>
            <ul>{forTeachers.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>

        <section className="lcta">
          <h2>{tr("Ready for today's lesson?", "Sẵn sàng cho bài học hôm nay chưa?")}</h2>
          <p>{tr("Students sign in with the username their teacher gave them.", "Học sinh đăng nhập bằng tên đăng nhập cô giáo đã đưa.")}</p>
          <Link href="/login" className="btn">{tr("Sign in", "Đăng nhập")} →</Link>
        </section>

        <footer className="lfoot muted small">© {new Date().getFullYear()} Daily English</footer>
      </div>
    </div>
  );
}
