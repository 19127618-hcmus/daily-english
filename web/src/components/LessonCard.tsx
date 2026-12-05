import Link from "next/link";
import { Stars } from "./Brand";
import { Icon } from "./Icons";
import { TYPES, stars, type LessonType } from "@/lib/questions";
import { fmtD } from "@/lib/dates";
import { makeTr } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

export type LessonStatus = "done" | "late" | "todo";

/** Student lesson card: done (check mark, slightly faded), overdue (red border), open (shows time left). */
export async function LessonCard({ id, title, type, qcount, date, today, due, left, status, result }: {
  id: string; title: string; type: LessonType; qcount: number; date: string; today: string;
  due: string; left: number; status: LessonStatus;
  result?: { best_score: number; total: number } | null;
}) {
  const lang = await getLang();
  const tr = makeTr(lang);
  const t = TYPES[type];
  const label = status === "done" ? tr("Done", "Đã làm") : status === "late" ? tr("Overdue", "Trễ hạn") : tr("To do", "Chưa làm");
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  return (
    <Link href={`/student/lessons/${id}`} className={`lcard t-${t.c} st-${status}`} aria-label={`${title}, ${label}`}>
      <div className="tp">
        <span className="pill t" style={{ background: "var(--panel)" }}>{tr(t.en, t.vi)}</span>
        {status === "done" ? (
          <div className="ic ok" aria-hidden><svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        ) : (
          <div className="ic" aria-hidden><Icon name={t.icon} size={26} /></div>
        )}
      </div>
      <div className="bd">
        <h3>{title}</h3>
        <span className="muted small">{tr(`${qcount} ${qcount === 1 ? "exercise" : "exercises"}`, `${qcount} bài tập`)} · {date === today ? tr("opened today", "mở hôm nay") : `${tr("opened", "mở")} ${fmtD(date, lang)}`}</span>
        <div className="row" style={{ gap: 8 }}>
          {status === "done" && result ? (
            <>
              <span className="pill st done">✓ {tr("Done", "Đã làm")}</span>
              <Stars n={stars(result.best_score, result.total)} />
              <span className="small muted">{result.best_score}/{result.total} {tr("points", "điểm")}</span>
            </>
          ) : status === "late" ? (
            <>
              <span className="pill st late">{tr(`${days(-left)} late`, `Trễ hạn ${-left} ngày`)}</span>
              <Stars n={0} />
              <span className="small muted">{tr("Due", "Hạn")}: {fmtD(due, lang)}</span>
            </>
          ) : (
            <>
              <span className={`pill st ${left <= 1 ? "soon" : "todo"}`}>{left === 0 ? tr("Due today", "Hạn hôm nay") : left === 1 ? tr("Due tomorrow", "Hạn ngày mai") : tr(`${days(left)} left`, `Còn ${left} ngày`)}</span>
              <Stars n={0} />
              <span className="small muted">{tr("Due", "Hạn")}: {fmtD(due, lang)}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
