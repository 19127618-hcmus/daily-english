import { LangSwitch } from "@/components/Lang";
import { LookPicker } from "@/components/LookPicker";
import { requireTeacher } from "@/lib/auth";
import { getLang, getTr } from "@/lib/i18n-server";
import { setTeacherLook } from "../actions";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Cài đặt" : "Settings" };
}

export default async function TeacherSettings() {
  const [{ profile }, tr] = await Promise.all([requireTeacher(), getTr()]);
  return (
    <>
      <div className="top"><div><h1>{tr("Settings", "Cài đặt")}</h1></div></div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 10 }}>{tr("Language", "Ngôn ngữ")}</h3>
        <LangSwitch />
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 4 }}>{tr("Colours", "Giao diện")}</h2>
        <p className="muted small" style={{ margin: "0 0 16px" }}>{tr("Colours for your account. Each class's colours are set under Classes & students.", "Màu giao diện của cô. Màu của từng lớp chỉnh ở mục Lớp & học sinh.")}</p>
        <LookPicker cur={{ a: profile.theme ?? "lav", bg: profile.bg ?? "demo" }} onSet={setTeacherLook} />
      </div>
    </>
  );
}
