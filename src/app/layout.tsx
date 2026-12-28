import type { Metadata } from "next";
import "@fontsource-variable/anuphan";
import "@fontsource/maitree/thai-400.css";
import "@fontsource/maitree/thai-500.css";
import "@fontsource/maitree/thai-600.css";
import "@fontsource/maitree/latin-400.css";
import "@fontsource/maitree/latin-500.css";
import "@fontsource/maitree/latin-600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://happy-new-year-2027-vert.vercel.app"),
  title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
  description: "ส่งคำอวยพรและความทรงจำดี ๆ ให้คนสำคัญ ด้วยการ์ดปีใหม่ 2027 ที่เปิดได้ตามเวลาที่คุณเลือก",
  referrer: "strict-origin",
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "ส่งความสุข 2027",
    title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
    description: "การ์ดปีใหม่และคำอวยพรเล็ก ๆ ที่ตั้งเวลาเปิดให้คนสำคัญได้",
    images: [{ url: "/new-year-fireworks.png", width: 1536, height: 1536, alt: "พลุหลากสีฉลองปีใหม่ 2027" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ส่งความสุข 2027 | การ์ดปีใหม่ส่วนตัว",
    description: "ส่งคำอวยพรและความทรงจำดี ๆ ให้คนสำคัญในปีใหม่ 2027",
    images: ["/new-year-fireworks.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
