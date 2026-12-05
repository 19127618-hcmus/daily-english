import { LangSwitch } from "@/components/Lang";
import { LookPicker } from "@/components/LookPicker";
import { requireStudent } from "@/lib/auth";
import { classOf } from "@/lib/data";
import { getLang, getTr } from "@/lib/i18n-server";
import { setMyLook } from "../actions";

export async function generateMetadata() {
  return { title: (await getLang()) === "vi" ? "Cài đặt" : "Settings" };
}

export default async function StudentSettings() {
  const [{ profile }, tr] = await Promise.all([requireStudent(), getTr()]);
  const cls = await classOf(profile);
  const canPick = !cls || cls.allow_pick;
  return (
    <>
      <div className="top"><div><h1>{tr("Settings", "Cài đặt")}</h1></div></div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 10 }}>{tr("Language", "Ngôn ngữ")}</h3>
        <LangSwitch />
      </div>
      {canPick && (
        <div className="card">
          <h2 style={{ marginBottom: 4 }}>{tr("Pick your favourite colours", "Chọn màu em thích")}</h2>
          <p className="muted small" style={{ margin: "0 0 16px" }}>{tr("Your colours only apply to your own account.", "Màu em chọn chỉ áp dụng cho tài khoản của em.")}</p>
          <LookPicker cur={{ a: profile.theme, bg: profile.bg }} onSet={setMyLook}
            inherit={{ a: cls?.theme || "lav", bg: cls?.bg || "demo", label: cls?.name ? tr(`Same as ${cls.name}`, `Theo ${cls.name}`) : tr("Same as class", "Theo lớp") }} />
        </div>
      )}
    </>
  );
}
