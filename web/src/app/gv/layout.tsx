import { Shell } from "@/components/Shell";
import { requireTeacher } from "@/lib/auth";
import { resolveLook } from "@/lib/theme";

const NAV = [
  { href: "/gv", icon: "grid", label: "Tổng quan", exact: true },
  { href: "/gv/lich", icon: "cal", label: "Lịch giao bài" },
  { href: "/gv/bai", icon: "book", label: "Bài học" },
  { href: "/gv/lop", icon: "users", label: "Lớp & học sinh" },
  { href: "/gv/giao-dien", icon: "palette", label: "Giao diện" },
];

export default async function TeacherLayout({ children }: LayoutProps<"/gv">) {
  const { profile, user } = await requireTeacher();
  return (
    <Shell look={resolveLook(profile, null)} nav={NAV} sub="Giáo viên" name={profile.full_name} account={user.email ?? ""}>
      {children}
    </Shell>
  );
}
