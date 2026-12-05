import { Logo } from "./Brand";
import { NavLinks, type NavItem } from "./NavLinks";
import { lookStyle, type Look } from "@/lib/theme";
import { getTr } from "@/lib/i18n-server";
import { signOut } from "@/app/login/actions";

export async function Shell({ look, nav, sub, name, account, children }: {
  look: Look; nav: NavItem[]; sub: string; name: string; account: string; children: React.ReactNode;
}) {
  const tr = await getTr();
  return (
    <div className="themed" style={lookStyle(look)}>
      <div className="app">
        <aside className="side">
          <div className="brand">
            <Logo />
            <div>
              <b>Daily English</b>
              <small>{sub}</small>
            </div>
          </div>
          <NavLinks items={nav} />
          <div className="me">
            <b>{name}</b>
            <span className="muted">{account}</span>
            <form action={signOut} className="row">
              <button className="btn sm ghost">{tr("Sign out", "Đăng xuất")}</button>
            </form>
          </div>
        </aside>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
