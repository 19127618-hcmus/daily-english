import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { LangProvider } from "@/components/Lang";
import { getLang } from "@/lib/i18n-server";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"] });

export async function generateMetadata(): Promise<Metadata> {
  const vi = (await getLang()) === "vi";
  return {
    title: { default: "Daily English", template: "%s · Daily English" },
    description: vi ? "Học tiếng Anh mỗi ngày: Phonics, Cambridge, Giao tiếp" : "Learn English every day: Phonics, Cambridge, Communication",
  };
}
export const viewport: Viewport = { themeColor: "#f8f6fc" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={inter.variable}>
      {/* suppressHydrationWarning: extension trình duyệt (vd ColorZilla) tự thêm thuộc tính vào body */}
      <body suppressHydrationWarning>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
