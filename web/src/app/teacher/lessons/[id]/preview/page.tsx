import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { requireTeacher } from "@/lib/auth";
import { lessonForUser } from "@/lib/data";
import { getTr } from "@/lib/i18n-server";

export default async function Preview({ params }: PageProps<"/teacher/lessons/[id]/preview">) {
  const { id } = await params;
  const { profile } = await requireTeacher();
  const lesson = await lessonForUser(profile, id);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} preview backHref="/teacher/lessons" backLabel={(await getTr())("Back to lessons", "Về ngân hàng bài")} />;
}
