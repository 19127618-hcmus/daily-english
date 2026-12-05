import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: { default: "Daily English", template: "%s · Daily English" },
  description: "Học tiếng Anh mỗi ngày: Phonics, Cambridge, Giao tiếp",
};
export const viewport: Viewport = { themeColor: "#f8f6fc" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={inter.variable}>
      {/* suppressHydrationWarning: extension trình duyệt (vd ColorZilla) tự thêm thuộc tính vào body */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
