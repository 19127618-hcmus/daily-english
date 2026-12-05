import Link from "next/link";
import { Stars } from "./Brand";
import { TYPES, stars, type LessonType } from "@/lib/questions";
import { fmtD } from "@/lib/dates";

export type LessonStatus = "done" | "late" | "todo";

/** Thẻ bài của học sinh: đã làm (dấu tích, mờ nhẹ), trễ hạn (viền đỏ), còn hạn (hiện hạn còn lại). */
export function LessonCard({ id, title, type, qcount, date, today, due, left, status, result }: {
  id: string; title: string; type: LessonType; qcount: number; date: string; today: string;
  due: string; left: number; status: LessonStatus;
  result?: { best_score: number; total: number } | null;
}) {
  const t = TYPES[type];
  const label = status === "done" ? "Đã làm" : status === "late" ? "Trễ hạn" : "Chưa làm";
  return (
    <Link href={`/hs/bai/${id}`} className={`lcard t-${t.c} st-${status}`} aria-label={`${title}, ${label}`}>
      <div className="tp">
        <span className="pill t" style={{ background: "var(--panel)" }}>{t.n}</span>
        {status === "done" ? (
          <div className="ic ok" aria-hidden><svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        ) : (
          <div className="ic">{t.l}</div>
        )}
      </div>
      <div className="bd">
        <h3>{title}</h3>
        <span className="muted small">{qcount} bài tập · mở {date === today ? "hôm nay" : fmtD(date)}</span>
        <div className="row" style={{ gap: 8 }}>
          {status === "done" && result ? (
            <>
              <span className="pill st done">✓ Đã làm</span>
              <Stars n={stars(result.best_score, result.total)} />
              <span className="small muted">{result.best_score}/{result.total} điểm</span>
            </>
          ) : status === "late" ? (
            <>
              <span className="pill st late">Trễ hạn {-left} ngày</span>
              <span className="small muted">Hạn: {fmtD(due)}</span>
            </>
          ) : (
            <>
              <span className={`pill st ${left <= 1 ? "soon" : "todo"}`}>{left === 0 ? "Hạn hôm nay" : left === 1 ? "Hạn ngày mai" : `Còn ${left} ngày`}</span>
              <span className="small muted">Hạn: {fmtD(due)}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
