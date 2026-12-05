import { LookPicker } from "@/components/LookPicker";
import { requireTeacher } from "@/lib/auth";
import { setTeacherLook } from "../actions";

export const metadata = { title: "Giao diện" };

export default async function TeacherLook() {
  const { profile } = await requireTeacher();
  return (
    <>
      <div className="top"><div><h1>Giao diện</h1><p className="muted">Màu giao diện của cô. Màu của từng lớp chỉnh ở mục Lớp & học sinh.</p></div></div>
      <div className="card"><LookPicker cur={{ a: profile.theme ?? "lav", bg: profile.bg ?? "demo" }} onSet={setTeacherLook} /></div>
    </>
  );
}
