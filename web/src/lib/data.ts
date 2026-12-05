import "server-only";
import { cache } from "react";
import { createAdminClient } from "./supabase/admin";
import { todayVN } from "./dates";
import type { ClassRow, Profile } from "./auth";
import type { LessonType, Question } from "./questions";

export type LessonRow = {
  id: string;
  title: string;
  type: LessonType;
  video_url: string;
  material_text: string;
  pdf_url: string;
  questions: Question[];
  created_at?: string;
  updated_at?: string;
};
export type LessonMeta = Pick<LessonRow, "id" | "title" | "type"> & { qcount: number };
export type ResultRow = { student_id: string; lesson_id: string; best_score: number; last_score: number; total: number; attempts: number; updated_at: string };

/** Lessons opened for a class (earliest open date per lesson), newest first.
 *  `added` is the later of when the lesson was created and when it was scheduled, so lessons opening on the same day still sort by recency. */
export async function openedForClass(classId: string, today = todayVN()) {
  // One query: opened schedule rows with lesson info (lessons embedded through the foreign key)
  const { data } = await createAdminClient()
    .from("schedule")
    .select("open_date, created_at, lessons(id,title,type,questions,created_at)")
    .eq("class_id", classId)
    .lte("open_date", today)
    .order("open_date", { ascending: true });
  type Row = { open_date: string; created_at: string; lessons: { id: string; title: string; type: LessonType; questions: unknown[]; created_at: string } | null };
  const first = new Map<string, { id: string; title: string; type: LessonType; qcount: number; date: string; added: string }>();
  for (const r of (data ?? []) as unknown as Row[]) {
    const l = r.lessons;
    if (l && !first.has(l.id)) first.set(l.id, { id: l.id, title: l.title, type: l.type, qcount: l.questions.length, date: r.open_date, added: maxIso(r.created_at, l.created_at) });
  }
  return [...first.values()].sort(newestFirst);
}

const maxIso = (a: string, b: string) => (a > b ? a : b);

/** Newest open date first; same day → most recently added first; then by title. */
export function newestFirst(a: { date: string; added: string; title: string }, b: { date: string; added: string; title: string }) {
  return b.date.localeCompare(a.date) || b.added.localeCompare(a.added) || a.title.localeCompare(b.title);
}

/** Load a lesson with answers, only if the user may do or view it. */
export async function lessonForUser(profile: Profile, lessonId: string): Promise<LessonRow | null> {
  const admin = createAdminClient();
  const getLesson = admin.from("lessons").select("*").eq("id", lessonId).maybeSingle<LessonRow>();
  if (profile.role !== "student") return (await getLesson).data;
  if (!profile.class_id) return null;
  // Check the schedule and load the lesson in parallel; return it only if it is open for the student's class
  const [{ count }, { data }] = await Promise.all([
    admin.from("schedule").select("id", { count: "exact", head: true }).eq("class_id", profile.class_id).eq("lesson_id", lessonId).lte("open_date", todayVN()),
    getLesson,
  ]);
  return count ? data : null;
}

// cache: when the layout and the page both call this in one request, query only once
export const classOf = cache(async (profile: Profile): Promise<ClassRow | null> => {
  if (!profile.class_id) return null;
  const { data } = await createAdminClient().from("classes").select("*").eq("id", profile.class_id).maybeSingle<ClassRow>();
  return data;
});
