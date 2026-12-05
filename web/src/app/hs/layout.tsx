import { Shell } from "@/components/Shell";
import { requireStudent } from "@/lib/auth";
import { classOf } from "@/lib/data";
import { getTr } from "@/lib/i18n-server";
import { resolveLook } from "@/lib/theme";

export default async function StudentLayout({ children }: LayoutProps<"/hs">) {
  const [{ profile }, tr] = await Promise.all([requireStudent(), getTr()]);
  const cls = await classOf(profile);
  const nav = [
    { href: "/hs", icon: "home", label: tr("My lessons", "Bài của em"), exact: true },
    { href: "/hs/thanh-tich", icon: "star", label: tr("Achievements", "Thành tích") },
    { href: "/hs/cai-dat", icon: "gear", label: tr("Settings", "Cài đặt") },
  ];
  return (
    <Shell look={resolveLook(profile, cls)} nav={nav} sub={cls?.name ?? tr("No class yet", "Chưa xếp lớp")} name={profile.full_name} account={profile.username ?? ""}>
      {children}
    </Shell>
  );
}
