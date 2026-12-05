import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo, Mascot } from "@/components/Brand";
import { getSession } from "@/lib/auth";
import { getLang, getTr } from "@/lib/i18n-server";
import { lookStyle } from "@/lib/theme";
import { LoginForm } from "./LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "vi" ? "Đăng nhập" : "Sign in" };
}

// Labels for the 3 lesson types: one row, evenly spaced, fully below the sun
const TAGS = [
  { x: 12, y: 342, r: -5, en: "Phonics", vi: "Phonics", c: "#a85e79" },
  { x: 196, y: 356, r: 3, en: "Cambridge", vi: "Cambridge", c: "#4f73a8" },
  { x: 380, y: 336, r: -3, en: "Speaking", vi: "Giao tiếp", c: "#9a7432" },
];

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  const tr = await getTr();
  return (
    <div className="themed" style={lookStyle({ a: "lav", bg: "demo" })}>
      <div className="login">
        <div className="art">
          <svg viewBox="0 0 560 440" aria-hidden>
            <circle cx="470" cy="70" r="120" fill="#ffffff66" />
            <circle cx="60" cy="380" r="140" fill="#ffffff55" />
            <Mascot x={100} y={6} width={360} height={322} />
            <g fontFamily="Inter,sans-serif" fontWeight="800" fontSize="24" textAnchor="middle">
              {TAGS.map((g) => (
                <g key={g.en} transform={`rotate(${g.r} ${g.x + 84} ${g.y + 32})`}>
                  <rect x={g.x} y={g.y} width={168} height="64" rx="18" fill="#fff" stroke="#3b2f4f" strokeWidth="3" />
                  <text x={g.x + 84} y={g.y + 41} fill={g.c}>{tr(g.en, g.vi)}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
        <div style={{ alignSelf: "center", justifySelf: "center", width: "min(420px,100%)", padding: "40px 20px", display: "grid", gap: 14 }}>
          <Link href="/" className="row" style={{ textDecoration: "none" }}>
            <Logo />
            <div>
              <h2>Daily English</h2>
              <span className="muted small">{tr("Learn English every day", "Học tiếng Anh mỗi ngày")}</span>
            </div>
          </Link>
          <h1 style={{ marginTop: 12 }}>{tr("Welcome!", "Chào mừng em!")}</h1>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
