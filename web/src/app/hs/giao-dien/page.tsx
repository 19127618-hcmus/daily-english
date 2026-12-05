import { redirect } from "next/navigation";
import { LookPicker } from "@/components/LookPicker";
import { requireStudent } from "@/lib/auth";
import { classOf } from "@/lib/data";
import { setMyLook } from "../actions";

export const metadata = { title: "Giao diện" };

export default async function StudentLook() {
  const { profile } = await requireStudent();
  const cls = await classOf(profile);
  if (cls && !cls.allow_pick) redirect("/hs");
  return (
    <>
      <div className="top"><div><h1>Chọn màu em thích</h1><p className="muted">Màu em chọn chỉ áp dụng cho tài khoản của em.</p></div></div>
      <div className="card">
        <LookPicker cur={{ a: profile.theme, bg: profile.bg }} onSet={setMyLook}
          inherit={{ a: cls?.theme || "lav", bg: cls?.bg || "demo", label: `Theo ${cls?.name ?? "lớp"}` }} />
      </div>
    </>
  );
}
