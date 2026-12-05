import type { CSSProperties } from "react";

// Màu chủ đạo. "lav" là đúng tone demo của khách.
export const ACC: Record<string, { e: string; n: string; b: string; d: string }> = {
  lav: { e: "Lavender", n: "Tím lavender", b: "#8068b4", d: "#665587" },
  ocean: { e: "Ocean", n: "Xanh biển", b: "#4f7fb8", d: "#3a6396" },
  mint: { e: "Mint", n: "Xanh bạc hà", b: "#4f9a7a", d: "#3b7a5f" },
  candy: { e: "Candy pink", n: "Hồng kẹo", b: "#c0618a", d: "#9c4a6e" },
  sunset: { e: "Peach orange", n: "Cam đào", b: "#c9773f", d: "#a35d2c" },
  berry: { e: "Blueberry", n: "Việt quất", b: "#5b67b8", d: "#454f96" },
};

// Màu nền. "demo" là nền của demo khách. Có thể lưu mã #rrggbb tự chọn.
export const BGS: Record<string, { e: string; n: string; c: string }> = {
  demo: { e: "Soft lilac", n: "Tím nhạt", c: "#f8f6fc" },
  white: { e: "White", n: "Trắng", c: "#ffffff" },
  sky: { e: "Sky", n: "Xanh trời", c: "#eef5fd" },
  leaf: { e: "Soft green", n: "Xanh lá nhạt", c: "#eef8f2" },
  peach: { e: "Peach", n: "Hồng đào", c: "#fdf1ee" },
  cream: { e: "Cream", n: "Kem", c: "#fbf6e8" },
  night: { e: "Dark", n: "Tối", c: "#17131f" },
};

export const hexOk = (h: unknown): h is string => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
export const validAccent = (k: unknown) => (typeof k === "string" && k in ACC ? k : null);
export const validBg = (k: unknown) => (typeof k === "string" && (k in BGS || hexOk(k)) ? k : null);
export const bgHex = (k?: string | null) => (k && BGS[k]?.c) || (hexOk(k) ? k : BGS.demo.c);
export const isDark = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 128;
};

export type Look = { a: string; bg: string };

/** Màu hiển thị thực tế: riêng của học sinh (nếu lớp cho phép) → của lớp → mặc định. */
export function resolveLook(
  own: { theme?: string | null; bg?: string | null } | null,
  cls?: { theme?: string | null; bg?: string | null; allow_pick?: boolean } | null,
): Look {
  const pick = !cls || cls.allow_pick !== false;
  return {
    a: (pick && own?.theme) || cls?.theme || "lav",
    bg: (pick && own?.bg) || cls?.bg || "demo",
  };
}

/** Biến CSS cho giao diện. Không phụ thuộc chế độ sáng/tối của máy. */
export function lookStyle(l: Look): CSSProperties {
  const t = ACC[l.a] ?? ACC.lav;
  const bg = bgHex(l.bg);
  const v: Record<string, string> = { "--bg": bg, colorScheme: "light" };
  if (isDark(bg)) {
    Object.assign(v, {
      colorScheme: "dark",
      "--brand": `color-mix(in srgb,${t.b} 65%,#fff)`,
      "--brand-d": `color-mix(in srgb,${t.b} 45%,#fff)`,
      "--panel": `color-mix(in srgb,${bg} 90%,#fff)`,
      "--line": `color-mix(in srgb,${bg} 78%,#fff)`,
      "--ink": "#f3eefc",
      "--muted": "#b8afc8",
      "--ph": "#e59ab8",
      "--ca": "#8fb3e6",
      "--gt": "#e0b56a",
      "--ok": "#8cc7a0",
      "--bad": "#f08ea2",
      "--sh": "0 10px 30px #0005",
    });
    for (const k of ["ph", "ca", "gt", "ok", "bad"]) v[`--${k}-s`] = `color-mix(in srgb,var(--${k}) 20%,var(--panel))`;
  } else {
    v["--brand"] = t.b;
    v["--brand-d"] = t.d;
    if (bg === "#ffffff") v["--line"] = "#e9e4ef";
  }
  // Khai báo lại ở .themed: biến khai báo ở :root đã tính sẵn theo màu mặc định
  v["--brand-s"] = "color-mix(in srgb,var(--brand) 12%,var(--panel))";
  return v as CSSProperties;
}
