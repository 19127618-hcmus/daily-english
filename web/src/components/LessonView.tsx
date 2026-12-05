import Link from "next/link";
import { Player } from "./player/Player";
import { TYPES, seedOf, toPublic } from "@/lib/questions";
import type { LessonRow } from "@/lib/data";
import { parseYouTube } from "@/lib/youtube";
import { YouTubePlayer } from "./YouTubePlayer";
import { getTr } from "@/lib/i18n-server";

/** Lesson page: YouTube video + exercise player. Used by students and for teacher previews. */
export async function LessonView({ lesson, preview, backHref, backLabel }: { lesson: LessonRow; preview?: boolean; backHref: string; backLabel: string }) {
  const tr = await getTr();
  const t = TYPES[lesson.type];
  const video = parseYouTube(lesson.video_url);
  const pub = lesson.questions.map((q, i) => toPublic(q, seedOf(lesson.id, i)));
  return (
    <>
      <div className="top">
        <div>
          <Link className="btn sm ghost" href={backHref}>← {backLabel}</Link>
          <h1 style={{ marginTop: 12 }}>{lesson.title}</h1>
        </div>
        <span className={`pill t t-${t.c}`} style={{ fontSize: 15 }}>{tr(t.en, t.vi)}{preview ? tr(" · Preview", " · Xem thử") : ""}</span>
      </div>
      <div className="lesson">
        <div className={`card t-${t.c}`}>
          <h3 style={{ marginBottom: 10 }}>{tr("Lesson video", "Video bài học")}</h3>
          {video ? (
            <>
              <YouTubePlayer video={video} title={`Video: ${lesson.title}`} />
              {/* Some owners turn off embedding; then the player shows an error and this link is the way out */}
              <a className="video-alt" href={lesson.video_url} target="_blank" rel="noopener noreferrer">{tr("Video won't play? Open it on YouTube ↗", "Video không phát? Mở trên YouTube ↗")}</a>
            </>
          ) : lesson.video_url ? (
            <a className="video" href={lesson.video_url} target="_blank" rel="noopener noreferrer">
              <span className="pl"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg></span>
              <span className="cap">{tr("Watch on YouTube", "Xem video trên YouTube")}</span>
            </a>
          ) : (
            <div className="empty">{tr("This lesson has no video.", "Bài này chưa có video.")}</div>
          )}
          <p className="note">{tr("Watch the video first, then do the exercises!", "Xem video trước rồi làm bài tập nhé!")}</p>
        </div>
        <div className="card">
          <Player lessonId={lesson.id} questions={pub} answers={lesson.questions} preview={preview} backHref={backHref} backLabel={backLabel} />
        </div>
      </div>
    </>
  );
}
