import type { NextConfig } from "next";

// Mọi trang đều phụ thuộc người dùng đăng nhập (cookie) nên render động, không dùng Cache Components.
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }] },
};

export default nextConfig;
