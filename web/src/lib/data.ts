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
  questions: Question[];
  created_at?: string;
  updated_at?: string;
};
export type LessonMeta = Pick<LessonRow, "id" | "title" | "type"> & { qcount: number };
export type ResultRow = { student_id: string; lesson_id: string; best_score: number; last_score: number; total: number; attempts: number; updated_at: string };

/** Bài đã mở cho lớp (ngày mở sớm nhất của mỗi bài), mới nhất trước. */
export async function openedForClass(classId: string, today = todayVN()) {
  // Một truy vấn: lịch đã mở kèm thông tin bài (nhúng bảng lessons qua khoá ngoại)
  const { data } = await createAdminClient()
    .from("schedule")
    .select("open_date, lessons(id,title,type,questions)")
    .eq("class_id", classId)
    .lte("open_date", today)
    .order("open_date", { ascending: true });
  type Row = { open_date: string; lessons: { id: string; title: string; type: LessonType; questions: unknown[] } | null };
  const first = new Map<string, { id: string; title: string; type: LessonType; qcount: number; date: string }>();
  for (const r of (data ?? []) as unknown as Row[]) {
    const l = r.lessons;
    if (l && !first.has(l.id)) first.set(l.id, { id: l.id, title: l.title, type: l.type, qcount: l.questions.length, date: r.open_date });
  }
  return [...first.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/** Lấy bài kèm đáp án, chỉ khi người dùng được phép làm/xem bài đó. */
export async function lessonForUser(profile: Profile, lessonId: string): Promise<LessonRow | null> {
  const admin = createAdminClient();
  const getLesson = admin.from("lessons").select("*").eq("id", lessonId).maybeSingle<LessonRow>();
  if (profile.role !== "student") return (await getLesson).data;
  if (!profile.class_id) return null;
  // Kiểm tra lịch và lấy bài song song; chỉ trả bài khi đã mở cho lớp của em
  const [{ count }, { data }] = await Promise.all([
    admin.from("schedule").select("id", { count: "exact", head: true }).eq("class_id", profile.class_id).eq("lesson_id", lessonId).lte("open_date", todayVN()),
    getLesson,
  ]);
  return count ? data : null;
}

// cache: layout và trang cùng gọi trong một lần tải thì chỉ truy vấn một lần
export const classOf = cache(async (profile: Profile): Promise<ClassRow | null> => {
  if (!profile.class_id) return null;
  const { data } = await createAdminClient().from("classes").select("*").eq("id", profile.class_id).maybeSingle<ClassRow>();
  return data;
});
