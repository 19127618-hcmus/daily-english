import type { NextConfig } from "next";

// Every page depends on the signed-in user (cookie), so pages render dynamically; Cache Components are not used.
// Accepts both env var naming styles: the old one (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY) and Supabase's new one
// (SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY, e.g. pasted from Supabase or set by the Vercel integration).
// Both values are public (the browser needs them), so they are inlined at build time.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl, NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseKey },
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }] },
  // Redirect the old Vietnamese paths (/hs, /gv…) to the English ones so old links and bookmarks keep working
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
