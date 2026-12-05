import { notFound } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import type { LessonRow } from "@/lib/data";
import { Editor } from "./Editor";

export default async function EditLesson({ params }: PageProps<"/teacher/lessons/[id]">) {
  const { id } = await params;
  const { supabase } = await requireTeacher();
  if (id === "new") return <Editor initial={null} />;
  const { data } = await supabase.from("lessons").select("*").eq("id", id).maybeSingle<LessonRow>();
  if (!data) notFound();
  return <Editor initial={data} />;
}
