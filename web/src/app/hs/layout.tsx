import { Shell } from "@/components/Shell";
import { requireStudent } from "@/lib/auth";
import { classOf } from "@/lib/data";
import { resolveLook } from "@/lib/theme";

export default async function StudentLayout({ children }: LayoutProps<"/hs">) {
  const { profile } = await requireStudent();
  const cls = await classOf(profile);
  const nav = [
    { href: "/hs", icon: "home", label: "Bài của em", exact: true },
    { href: "/hs/thanh-tich", icon: "star", label: "Thành tích" },
    ...(cls?.allow_pick !== false ? [{ href: "/hs/giao-dien", icon: "palette", label: "Giao diện" }] : []),
  ];
  return (
    <Shell look={resolveLook(profile, cls)} nav={nav} sub={cls?.name ?? "Chưa xếp lớp"} name={profile.full_name} account={profile.username ?? ""}>
      {children}
    </Shell>
  );
}
