/** A YouTube link a teacher pasted, reduced to what the embedded player needs. */
export type YouTubeVideo = { id: string | null; playlist: string | null; start: number; vertical: boolean };

const ID = /^[\w-]{11}$/;
const YT_HOST = /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;

/** Parses "90", "1m30s", "1h2m3s" into seconds. */
const seconds = (t: string | null) => {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return Number(t);
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
};

/**
 * Understands watch, youtu.be, shorts, live, embed and playlist links (m., music. and nocookie hosts too).
 * Returns null when the link is not YouTube or points at something that cannot play (search, channel…).
 */
export function parseYouTube(raw: string): YouTubeVideo | null {
  let u: URL;
  try {
    const s = String(raw ?? "").trim();
    u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
  if (!YT_HOST.test(u.hostname)) return null;
  const parts = u.pathname.split("/").filter(Boolean);
  let id: string | null = null;
  if (/youtu\.be$/i.test(u.hostname)) id = parts[0] ?? null;
  else if (parts[0] === "watch") id = u.searchParams.get("v");
  else if (["shorts", "embed", "live", "v", "e"].includes(parts[0])) id = parts[1] ?? null;
  if (id && !ID.test(id)) id = null;
  const playlist = u.searchParams.get("list");
  if (!id && !playlist) return null;
  return { id, playlist, start: seconds(u.searchParams.get("t") ?? u.searchParams.get("start")), vertical: parts[0] === "shorts" };
}

export const youtubeId = (u: string) => parseYouTube(u)?.id ?? null;

/** Privacy-enhanced embed URL (no tracking cookies until the student presses play). */
export function embedUrl(v: YouTubeVideo) {
  const q = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1" });
  if (v.start) q.set("start", String(v.start));
  if (v.playlist) q.set("list", v.playlist);
  const path = v.id ? v.id : "videoseries";
  return `https://www.youtube-nocookie.com/embed/${path}?${q}`;
}
