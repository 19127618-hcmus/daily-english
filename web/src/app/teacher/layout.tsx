import { Shell } from "@/components/Shell";
import { requireTeacher } from "@/lib/auth";
import { getTr } from "@/lib/i18n-server";
import { resolveLook } from "@/lib/theme";

export default async function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  const [{ profile, user }, tr] = await Promise.all([requireTeacher(), getTr()]);
  const nav = [
    { href: "/teacher", icon: "grid", label: tr("Overview", "Tổng quan"), exact: true },
    { href: "/teacher/schedule", icon: "cal", label: tr("Schedule", "Lịch giao bài") },
    { href: "/teacher/lessons", icon: "book", label: tr("Lessons", "Bài học") },
    { href: "/teacher/classes", icon: "users", label: tr("Classes & students", "Lớp & học sinh") },
    { href: "/teacher/settings", icon: "gear", label: tr("Settings", "Cài đặt") },
  ];
  return (
    <Shell look={resolveLook(profile, null)} nav={nav} sub={tr("Teacher", "Giáo viên")} name={profile.full_name} account={user.email ?? ""}>
      {children}
    </Shell>
  );
}
