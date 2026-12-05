import type { NextConfig } from "next";

// Mọi trang đều phụ thuộc người dùng đăng nhập (cookie) nên render động, không dùng Cache Components.
// Nhận cả 2 kiểu tên biến: kiểu cũ (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY) và kiểu Supabase mới
// (SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY, vd khi dán từ Supabase hoặc dùng tích hợp Vercel).
// Hai giá trị này là công khai (trình duyệt cần dùng) nên được nhúng lúc build.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl, NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseKey },
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }] },
  // Đường dẫn cũ bằng tiếng Việt (/hs, /gv…) chuyển sang đường dẫn tiếng Anh, để link/bookmark cũ vẫn dùng được
  async redirects() {
    const map: [string, string][] = [
      ["/hs/bai/:id", "/student/lessons/:id"],
      ["/hs/thanh-tich", "/student/achievements"],
      ["/hs/cai-dat", "/student/settings"],
      ["/hs", "/student"],
      ["/gv/bai/moi", "/teacher/lessons/new"],
      ["/gv/bai/:id/xem-thu", "/teacher/lessons/:id/preview"],
      ["/gv/bai/:id", "/teacher/lessons/:id"],
      ["/gv/bai", "/teacher/lessons"],
      ["/gv/lich", "/teacher/schedule"],
      ["/gv/lop", "/teacher/classes"],
      ["/gv/cai-dat", "/teacher/settings"],
      ["/gv", "/teacher"],
    ];
    return map.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
