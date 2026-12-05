import Link from "next/link";
import { Stars } from "./Brand";
import { TYPES, stars, type LessonType } from "@/lib/questions";
import { fmtD } from "@/lib/dates";

export function LessonCard({ id, title, type, qcount, date, today, result }: {
  id: string; title: string; type: LessonType; qcount: number; date: string; today: string;
  result?: { best_score: number; total: number } | null;
}) {
  const t = TYPES[type];
  return (
    <Link href={`/hs/bai/${id}`} className={`lcard t-${t.c}`}>
      <div className="tp">
        <span className="pill t" style={{ background: "var(--panel)" }}>{t.n}</span>
        <div className="ic">{t.l}</div>
      </div>
      <div className="bd">
        <h3>{title}</h3>
        <span className="muted small">{qcount} bài tập · mở {date === today ? "hôm nay" : fmtD(date)}</span>
        <div>
          {result ? (
            <><Stars n={stars(result.best_score, result.total)} /> <span className="small muted">{result.best_score}/{result.total} điểm</span></>
          ) : (
            <span className="pill" style={{ background: "var(--gt-s)", color: "var(--gt)" }}>Chưa làm</span>
          )}
        </div>
      </div>
    </Link>
  );
}
