import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { requireTeacher } from "@/lib/auth";
import { lessonForUser } from "@/lib/data";

export default async function Preview({ params }: PageProps<"/gv/bai/[id]/xem-thu">) {
  const { id } = await params;
  const { profile } = await requireTeacher();
  const lesson = await lessonForUser(profile, id);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} preview backHref="/gv/bai" backLabel="Về ngân hàng bài" />;
}
