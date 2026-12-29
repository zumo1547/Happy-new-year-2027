import type { Metadata } from "next";
import "@fontsource-variable/anuphan";
import "@fontsource/maitree/thai-400.css";
import "@fontsource/maitree/thai-500.css";
import "@fontsource/maitree/thai-600.css";
import "@fontsource/maitree/latin-400.css";
import "@fontsource/maitree/latin-500.css";
import "@fontsource/maitree/latin-600.css";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://happy-new-year-2027-vert.vercel.app"),
  title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
  description: "ส่งคำอวยพรและความทรงจำดี ๆ ให้คนสำคัญ ด้วยการ์ดปีใหม่ 2027 ที่เปิดได้ตามเวลาที่คุณเลือก",
  applicationName: "ส่งความสุข 2027",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
  keywords: ["การ์ดปีใหม่ 2027", "การ์ดอวยพรออนไลน์", "การ์ดปีใหม่ส่วนตัว", "ตั้งเวลาเปิดการ์ด", "คำอวยพรปีใหม่"],
  alternates: { canonical: "/" },
  referrer: "strict-origin",
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "ส่งความสุข 2027",
    title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
    description: "สร้างการ์ดปีใหม่ส่วนตัว เขียนคำอวยพร แนบรูป และตั้งเวลาเปิดส่งให้คนสำคัญ",
    images: [{ url: "/og-new-year-2027.png?v=4", width: 1200, height: 630, alt: "ส่งความสุข 2027 — Happy New Year 2027 with colorful fireworks" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
    description: "สร้างการ์ดปีใหม่ส่วนตัว พร้อมคำอวยพร ความทรงจำ และเวลาที่เลือกเปิดได้เอง",
    images: ["/og-new-year-2027.png?v=4"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
