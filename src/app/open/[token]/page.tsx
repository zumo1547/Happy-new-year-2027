import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenGreeting } from "@/components/open-greeting";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "มีความทรงจำปีใหม่รอเปิดอยู่ ✨ | ส่งความสุข 2027",
  description: "มีคำอวยพรและความทรงจำเล็ก ๆ รอเปิดให้คุณในปีใหม่นี้",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "ส่งความสุข 2027",
    title: "มีความทรงจำปีใหม่รอเปิดอยู่ ✨",
    description: "เปิดการ์ดปีใหม่และรับคำอวยพรพิเศษ เมื่อถึงเวลาที่กำหนด",
    images: [{ url: "/new-year-fireworks.png", width: 1536, height: 1536, alt: "พลุหลากสีฉลองปีใหม่ 2027" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "มีความทรงจำปีใหม่รอเปิดอยู่ ✨",
    description: "เปิดการ์ดปีใหม่และรับคำอวยพรพิเศษ เมื่อถึงเวลาที่กำหนด",
    images: ["/new-year-fireworks.png"],
  },
};

export default async function OpenGreetingPage({ params }: PageProps<"/open/[token]">) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) notFound();

  return <OpenGreeting token={token} />;
}
