import { Shell } from "@/components/Shell";
import { requireTeacher } from "@/lib/auth";
import { getTr } from "@/lib/i18n-server";
import { resolveLook } from "@/lib/theme";

export default async function TeacherLayout({ children }: LayoutProps<"/gv">) {
  const [{ profile, user }, tr] = await Promise.all([requireTeacher(), getTr()]);
  const nav = [
    { href: "/gv", icon: "grid", label: tr("Overview", "Tổng quan"), exact: true },
    { href: "/gv/lich", icon: "cal", label: tr("Schedule", "Lịch giao bài") },
    { href: "/gv/bai", icon: "book", label: tr("Lessons", "Bài học") },
    { href: "/gv/lop", icon: "users", label: tr("Classes & students", "Lớp & học sinh") },
    { href: "/gv/cai-dat", icon: "gear", label: tr("Settings", "Cài đặt") },
  ];
  return (
    <Shell look={resolveLook(profile, null)} nav={nav} sub={tr("Teacher", "Giáo viên")} name={profile.full_name} account={user.email ?? ""}>
      {children}
    </Shell>
  );
}
