import { embedUrl, type YouTubeVideo } from "@/lib/youtube";

/** Plays a YouTube video inside the page so students never have to leave the app. */
export function YouTubePlayer({ video, title }: { video: YouTubeVideo; title: string }) {
  return (
    <div className={`video-wrap${video.vertical ? " vertical" : ""}`}>
      <iframe
        className="video-frame"
        src={embedUrl(video)}
        title={title}
        loading="lazy"
        // YouTube refuses to play embeds that send no Referer (error 153)
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
