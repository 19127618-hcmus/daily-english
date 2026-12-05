"use server";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { assertTeacher, studentEmail } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTr } from "@/lib/i18n-server";
import { addDays, slotDates, todayVN } from "@/lib/dates";
import { TYPES, sanitizeQuestions, type LessonType } from "@/lib/questions";
import { validAccent, validBg } from "@/lib/theme";
import { PDF_BUCKET, type MaterialKind } from "@/lib/material";

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const fail = (e: { message: string } | null) => {
  if (e) throw new Error(e.message);
};

/* ---------- Schedule ---------- */
export async function placeLesson(classId: string, lessonId: string, date: string, fromDate?: string | null) {
  const { supabase } = await assertTeacher();
  if (!isDate(date) || (fromDate && !isDate(fromDate))) throw new Error((await getTr())("Invalid date", "Ngày không hợp lệ"));
  if (fromDate === date) return;
  fail((await supabase.from("schedule").upsert({ class_id: classId, lesson_id: lessonId, open_date: date }, { onConflict: "class_id,lesson_id,open_date", ignoreDuplicates: true })).error);
  if (fromDate) fail((await supabase.from("schedule").delete().match({ class_id: classId, lesson_id: lessonId, open_date: fromDate })).error);
  revalidatePath("/teacher", "layout");
}

export async function unplaceLesson(classId: string, lessonId: string, date: string) {
  const { supabase } = await assertTeacher();
  fail((await supabase.from("schedule").delete().match({ class_id: classId, lesson_id: lessonId, open_date: date })).error);
  revalidatePath("/teacher", "layout");
}

export async function updateClassSchedule(classId: string, patch: { mode?: "weekly" | "daily"; days?: number[]; per_session?: number; due_days?: number }) {
  const { supabase } = await assertTeacher();
  const p: Record<string, unknown> = {};
  if (patch.mode === "weekly" || patch.mode === "daily") p.mode = patch.mode;
  if (Array.isArray(patch.days)) p.days = [...new Set(patch.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (patch.per_session) p.per_session = Math.min(5, Math.max(1, Math.round(patch.per_session)));
  if (patch.due_days) p.due_days = Math.min(60, Math.max(1, Math.round(patch.due_days)));
  fail((await supabase.from("classes").update(p).eq("id", classId)).error);
  revalidatePath("/teacher", "layout");
}

/** Put the class's unassigned lessons into the next free sessions, `per_session` lessons each. */
export async function autoFill(classId: string): Promise<number> {
  const { supabase } = await assertTeacher();
  const { data: cls } = await supabase.from("classes").select("mode,days,per_session").eq("id", classId).single();
  if (!cls) throw new Error((await getTr())("Class not found", "Không tìm thấy lớp"));
  const [{ data: lessons }, { data: sched }] = await Promise.all([
    supabase.from("lessons").select("id").order("created_at"),
    supabase.from("schedule").select("lesson_id,open_date").eq("class_id", classId),
  ]);
  const used = new Set((sched ?? []).map((s) => s.lesson_id));
  const busy = new Set((sched ?? []).map((s) => s.open_date));
  const todo = (lessons ?? []).map((l) => l.id).filter((id) => !used.has(id));
  if (!todo.length || (cls.mode === "weekly" && !cls.days.length)) return 0;
  const today = todayVN();
  const rows: { class_id: string; lesson_id: string; open_date: string }[] = [];
  let sessions = 0;
  for (const d of slotDates(cls, today, addDays(today, 365))) {
    if (!todo.length) break;
    if (busy.has(d)) continue;
    todo.splice(0, cls.per_session).forEach((id) => rows.push({ class_id: classId, lesson_id: id, open_date: d }));
    sessions++;
  }
  if (rows.length) fail((await supabase.from("schedule").insert(rows)).error);
  revalidatePath("/teacher", "layout");
  return sessions;
}

export async function clearFuture(classId: string) {
  const { supabase } = await assertTeacher();
  fail((await supabase.from("schedule").delete().eq("class_id", classId).gt("open_date", todayVN())).error);
  revalidatePath("/teacher", "layout");
}

/* ---------- Lessons ---------- */
export async function saveLesson(input: { id?: string; title: string; type: LessonType; material: MaterialKind | null; video_url: string; material_text: string; pdf_url: string; questions: unknown }) {
  const { supabase } = await assertTeacher();
  const title = String(input.title ?? "").trim();
  if (!title) return { error: (await getTr())("Please enter a lesson title", "Cô nhập tên bài nhé") };
  if (!Object.hasOwn(TYPES, input.type)) return { error: (await getTr())("Invalid lesson type", "Dạng bài không hợp lệ") };
  const questions = sanitizeQuestions(input.questions);
  if (!questions.length) return { error: (await getTr())("Add at least one complete exercise", "Cần ít nhất 1 bài tập điền đủ thông tin") };
  const skipped = (Array.isArray(input.questions) ? input.questions.length : 0) - questions.length;
  // Keep only the chosen material so a lesson never shows two (see materialOf)
  const m = input.material;
  const pdf = m === "pdf" ? String(input.pdf_url ?? "").trim() : "";
  if (pdf && !pdf.includes(PDF_MARK)) return { error: (await getTr())("Upload the PDF again", "Cô tải lại file PDF nhé") };
  const row = {
    title, type: input.type, questions, updated_at: new Date().toISOString(),
    video_url: m === "video" ? String(input.video_url ?? "").trim() : "",
    material_text: m === "text" ? String(input.material_text ?? "").trim().slice(0, 20000) : "",
    pdf_url: pdf,
  };
  const old = input.id ? (await supabase.from("lessons").select("questions,pdf_url").eq("id", input.id).single()).data : null;
  const oldImgs = imagePaths(old?.questions);
  const { data, error } = input.id
    ? await supabase.from("lessons").update(row).eq("id", input.id).select("id").single()
    : await supabase.from("lessons").insert(row).select("id").single();
  if (error) return { error: error.message };
  const keep = new Set(imagePaths(questions));
  await removeImages(supabase, oldImgs.filter((p) => !keep.has(p)));
  if (old?.pdf_url && old.pdf_url !== pdf) await removePdf(supabase, old.pdf_url);
  revalidatePath("/teacher", "layout");
  return { id: data.id as string, skipped };
}

export async function deleteLesson(id: string) {
  const { supabase } = await assertTeacher();
  const old = (await supabase.from("lessons").select("questions,pdf_url").eq("id", id).single()).data;
  fail((await supabase.from("lessons").delete().eq("id", id)).error);
  await removeImages(supabase, imagePaths(old?.questions));
  if (old?.pdf_url) await removePdf(supabase, old.pdf_url);
  revalidatePath("/teacher", "layout");
}

/** Paths of images in the lesson-images bucket that a lesson uses. */
function imagePaths(questions: unknown): string[] {
  if (!Array.isArray(questions)) return [];
  const mark = "/storage/v1/object/public/lesson-images/";
  return questions
    .map((q) => (typeof q?.img === "string" && q.img.includes(mark) ? decodeURIComponent(q.img.split(mark)[1]) : ""))
    .filter(Boolean);
}

// Delete images no lesson uses any more from Storage (a failed delete doesn't block saving/deleting the lesson).
async function removeImages(supabase: Awaited<ReturnType<typeof assertTeacher>>["supabase"], paths: string[]) {
  if (paths.length) await supabase.storage.from("lesson-images").remove(paths);
}

const PDF_MARK = `/storage/v1/object/public/${PDF_BUCKET}/`;

// Delete a lesson PDF from Storage once no lesson points at it (a failed delete doesn't block saving).
async function removePdf(supabase: Awaited<ReturnType<typeof assertTeacher>>["supabase"], url: string) {
  if (url.includes(PDF_MARK)) await supabase.storage.from(PDF_BUCKET).remove([decodeURIComponent(url.split(PDF_MARK)[1])]);
}

/* ---------- Classes & students ---------- */
export async function createClass(name: string) {
  const { supabase } = await assertTeacher();
  const n = name.trim();
  if (!n) throw new Error((await getTr())("Enter a class name", "Nhập tên lớp"));
  const { data, error } = await supabase.from("classes").insert({ name: n }).select("id").single();
  fail(error);
  revalidatePath("/teacher", "layout");
  return data!.id as string;
}

export async function renameClass(classId: string, name: string) {
  const { supabase } = await assertTeacher();
  if (!name.trim()) throw new Error((await getTr())("Enter a class name", "Nhập tên lớp"));
  fail((await supabase.from("classes").update({ name: name.trim() }).eq("id", classId)).error);
  revalidatePath("/teacher", "layout");
}

export async function deleteClass(classId: string) {
  const { supabase } = await assertTeacher();
  const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("class_id", classId);
  if (count) return { error: (await getTr())("This class still has students. Move or delete them first.", "Lớp còn học sinh. Chuyển hoặc xoá học sinh trước.") };
  fail((await supabase.from("classes").delete().eq("id", classId)).error);
  revalidatePath("/teacher", "layout");
  return {};
}

export async function setClassLook(classId: string, kind: "theme" | "bg", value: string | null) {
  const { supabase } = await assertTeacher();
  const v = value === null ? null : kind === "theme" ? validAccent(value) : validBg(value);
  if (value !== null && !v) throw new Error((await getTr())("Invalid colour", "Màu không hợp lệ"));
  fail((await supabase.from("classes").update({ [kind]: v }).eq("id", classId)).error);
  revalidatePath("/teacher", "layout");
}

export async function setAllowPick(classId: string, allow: boolean) {
  const { supabase } = await assertTeacher();
  fail((await supabase.from("classes").update({ allow_pick: allow }).eq("id", classId)).error);
  revalidatePath("/teacher", "layout");
}

export async function resetStudentLooks(classId: string) {
  const { supabase } = await assertTeacher();
  fail((await supabase.from("profiles").update({ theme: null, bg: null }).eq("class_id", classId).eq("role", "student")).error);
  revalidatePath("/teacher", "layout");
}

export async function setTeacherLook(kind: "theme" | "bg", value: string | null) {
  const { supabase, profile } = await assertTeacher();
  const v = value === null ? null : kind === "theme" ? validAccent(value) : validBg(value);
  if (value !== null && !v) throw new Error((await getTr())("Invalid colour", "Màu không hợp lệ"));
  fail((await supabase.from("profiles").update({ [kind]: v }).eq("id", profile.id)).error);
  revalidatePath("/teacher", "layout");
}

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]/g, "");
const newPassword = () => String(randomInt(100000, 1000000)); // 6 digits, easy for young students to read

export async function addStudent(classId: string, fullName: string): Promise<{ username: string; password: string } | { error: string }> {
  const { supabase } = await assertTeacher();
  const name = fullName.trim().replace(/\s+/g, " ");
  if (!name) return { error: (await getTr())("Enter the student's full name", "Nhập họ tên học sinh") };
  const { data: cls } = await supabase.from("classes").select("name").eq("id", classId).single();
  if (!cls) return { error: (await getTr())("Class not found", "Không tìm thấy lớp") };
  const base = (slugify(name.split(" ").slice(-2).join("")) || "student") + "." + (slugify(cls.name).replace(/^(lop|class)/, "") || "class");
  const admin = createAdminClient();
  let username = base;
  for (let k = 2; ; k++) {
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("username", username);
    if (!count) break;
    username = base.replace(".", `${k}.`);
  }
  const password = newPassword();
  const { data, error } = await admin.auth.admin.createUser({ email: studentEmail(username), password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) return { error: error?.message ?? (await getTr())("Could not create the account", "Không tạo được tài khoản") };
  const { error: e2 } = await admin.from("profiles").insert({ id: data.user.id, role: "student", full_name: name, username, class_id: classId });
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: e2.message };
  }
  revalidatePath("/teacher", "layout");
  return { username, password };
}

async function studentGuard(studentId: string) {
  const { supabase } = await assertTeacher();
  const { data } = await supabase.from("profiles").select("id,role,username").eq("id", studentId).single();
  if (!data || data.role !== "student") throw new Error((await getTr())("Student not found", "Không tìm thấy học sinh"));
  return data;
}

export async function resetPassword(studentId: string) {
  const s = await studentGuard(studentId);
  const password = newPassword();
  const { error } = await createAdminClient().auth.admin.updateUserById(studentId, { password });
  if (error) return { error: error.message };
  return { username: s.username as string, password };
}

export async function moveStudent(studentId: string, classId: string) {
  await studentGuard(studentId);
  fail((await createAdminClient().from("profiles").update({ class_id: classId }).eq("id", studentId)).error);
  revalidatePath("/teacher", "layout");
}

export async function deleteStudent(studentId: string) {
  await studentGuard(studentId);
  const { error } = await createAdminClient().auth.admin.deleteUser(studentId); // profile and results are deleted by cascade
  if (error) throw new Error(error.message);
  revalidatePath("/teacher", "layout");
}
