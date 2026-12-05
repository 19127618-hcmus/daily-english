import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { requireStudent } from "@/lib/auth";
import { lessonForUser } from "@/lib/data";
import { getTr } from "@/lib/i18n-server";

export default async function StudentLesson({ params }: PageProps<"/student/lessons/[id]">) {
  const { id } = await params;
  const { profile } = await requireStudent();
  const lesson = await lessonForUser(profile, id);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} backHref="/student" backLabel={(await getTr())("Back to home", "Về trang chủ")} />;
}
