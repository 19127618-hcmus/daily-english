/** What a lesson shows next to its exercises: a YouTube video, a reading text, a PDF, or nothing. */
export type MaterialKind = "video" | "text" | "pdf";

type HasMaterial = { video_url: string; material_text?: string | null; pdf_url?: string | null };

/** Only one kind is stored per lesson (saveLesson clears the others); video wins for older rows. */
export function materialOf(l: HasMaterial): MaterialKind | null {
  if (l.video_url) return "video";
  if (l.pdf_url) return "pdf";
  if (l.material_text?.trim()) return "text";
  return null;
}

export const PDF_BUCKET = "lesson-files";
export const PDF_MAX_BYTES = 20 * 1024 * 1024;
