import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo, Mascot } from "@/components/Brand";
import { getSession } from "@/lib/auth";
import { lookStyle } from "@/lib/theme";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập" };

const TAGS = [
  { x: 40, y: 300, w: 150, t: "Phonics", c: "#a85e79" },
  { x: 205, y: 320, w: 160, t: "Cambridge", c: "#4f73a8" },
  { x: 380, y: 296, w: 150, t: "Giao tiếp", c: "#9a7432" },
];

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  return (
    <div className="themed" style={lookStyle({ a: "lav", bg: "demo" })}>
      <div className="login">
        <div className="art">
          <svg viewBox="0 0 560 420" aria-hidden>
            <circle cx="470" cy="70" r="120" fill="#ffffff66" />
            <circle cx="60" cy="380" r="140" fill="#ffffff55" />
            <Mascot x={110} y={20} width={340} height={290} />
            <g fontFamily="Inter,sans-serif" fontWeight="800" fontSize="24" textAnchor="middle">
              {TAGS.map((g) => (
                <g key={g.t}>
                  <rect x={g.x} y={g.y} width={g.w} height="64" rx="18" fill="#fff" stroke="#3b2f4f" strokeWidth="3" />
                  <text x={g.x + g.w / 2} y={g.y + 41} fill={g.c}>{g.t}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
        <div style={{ alignSelf: "center", justifySelf: "center", width: "min(420px,100%)", padding: "40px 20px", display: "grid", gap: 14 }}>
          <div className="row">
            <Logo />
            <div>
              <h2>Daily English</h2>
              <span className="muted small">Học tiếng Anh mỗi ngày</span>
            </div>
          </div>
          <h1 style={{ marginTop: 12 }}>Chào mừng em!</h1>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
