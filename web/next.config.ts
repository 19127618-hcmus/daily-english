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
};

export default nextConfig;
