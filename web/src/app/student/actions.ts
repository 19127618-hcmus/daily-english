"use server";
import { revalidatePath } from "next/cache";
import { assertUser } from "@/lib/auth";
import { classOf, lessonForUser } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { grade, seedOf, totalPoints, type AnswerState } from "@/lib/questions";
import { getTr } from "@/lib/i18n-server";
import { validAccent, validBg } from "@/lib/theme";

export async function submitLesson(lessonId: string, states: AnswerState[]): Promise<{ score: number; total: number } | { error: string }> {
  const [{ profile }, tr] = await Promise.all([assertUser(), getTr()]);
  const admin = createAdminClient();
  // Fetch the lesson and the previous result in parallel to cut waiting time
  const [lesson, { data: old }] = await Promise.all([
    lessonForUser(profile, lessonId),
    admin.from("results").select("best_score,attempts").eq("student_id", profile.id).eq("lesson_id", lessonId).maybeSingle(),
  ]);
  if (!lesson) return { error: tr("Lesson not found", "Không tìm thấy bài") };
  const score = lesson.questions.reduce((a, q, i) => a + grade(q, states?.[i] ?? {}, seedOf(lessonId, i)), 0);
  const total = totalPoints(lesson.questions);
  if (profile.role === "student") {
    const { error } = await admin.from("results").upsert({
      student_id: profile.id,
      lesson_id: lessonId,
      best_score: Math.max(score, old?.best_score ?? 0),
      last_score: score,
      total,
      attempts: (old?.attempts ?? 0) + 1,
      updated_at: new Date().toISOString(),
    });
    if (error) return { error: error.message };
    // No revalidatePath needed: /student is dynamic, so the next visit always loads fresh data
  }
  return { score, total };
}

export async function setMyLook(kind: "theme" | "bg", value: string | null) {
  const [{ profile }, tr] = await Promise.all([assertUser(), getTr()]);
  if (profile.role !== "student") throw new Error(tr("Not allowed", "Không có quyền"));
  const cls = await classOf(profile);
  if (cls && !cls.allow_pick) throw new Error(tr("Your class doesn't allow changing colours", "Lớp không cho đổi màu"));
  const v = value === null ? null : kind === "theme" ? validAccent(value) : validBg(value);
  if (value !== null && !v) throw new Error(tr("Invalid colour", "Màu không hợp lệ"));
  await createAdminClient().from("profiles").update({ [kind]: v }).eq("id", profile.id);
  revalidatePath("/student", "layout");
}
