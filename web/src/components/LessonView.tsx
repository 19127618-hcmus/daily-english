import Link from "next/link";
import { Player } from "./player/Player";
import { TYPES, seedOf, toPublic } from "@/lib/questions";
import type { LessonRow } from "@/lib/data";
import { youtubeId } from "@/lib/youtube";

/** Trang làm bài: video YouTube + trình làm bài. Dùng cho học sinh và cho giáo viên xem thử. */
export function LessonView({ lesson, preview, backHref, backLabel }: { lesson: LessonRow; preview?: boolean; backHref: string; backLabel: string }) {
  const t = TYPES[lesson.type];
  const vid = youtubeId(lesson.video_url);
  const pub = lesson.questions.map((q, i) => toPublic(q, seedOf(lesson.id, i)));
  return (
    <>
      <div className="top">
        <div>
          <Link className="btn sm ghost" href={backHref}>← {backLabel}</Link>
          <h1 style={{ marginTop: 12 }}>{lesson.title}</h1>
        </div>
        <span className={`pill t t-${t.c}`} style={{ fontSize: 15 }}>{t.n}{preview ? " · Xem thử" : ""}</span>
      </div>
      <div className="lesson">
        <div className={`card t-${t.c}`}>
          <h3 style={{ marginBottom: 10 }}>Video bài học</h3>
          {vid ? (
            <iframe className="video-frame" src={`https://www.youtube-nocookie.com/embed/${vid}?rel=0`} title={`Video: ${lesson.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          ) : lesson.video_url ? (
            <a className="video" href={lesson.video_url} target="_blank" rel="noopener noreferrer">
              <span className="pl"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg></span>
              <span className="cap">Xem video trên YouTube</span>
            </a>
          ) : (
            <div className="empty">Bài này chưa có video.</div>
          )}
          <p className="note">Xem video trước rồi làm bài tập nhé!</p>
        </div>
        <div className="card">
          <Player lessonId={lesson.id} questions={pub} answers={lesson.questions} preview={preview} backHref={backHref} backLabel={backLabel} />
        </div>
      </div>
    </>
  );
}
