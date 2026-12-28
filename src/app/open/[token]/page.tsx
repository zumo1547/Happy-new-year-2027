import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenGreeting } from "@/components/open-greeting";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "มีการ์ดปีใหม่แสนพิเศษส่งถึงคุณ 💌 | ส่งความสุข 2027",
  description: "เปิดซองรับคำอวยพรและความทรงจำปีใหม่ 2027 ที่คนสำคัญตั้งใจส่งถึงคุณ",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "ส่งความสุข 2027",
    title: "มีการ์ดปีใหม่แสนพิเศษส่งถึงคุณ 💌",
    description: "เปิดซองรับคำอวยพรและความทรงจำปีใหม่ 2027 ที่คนสำคัญตั้งใจส่งถึงคุณ",
    images: [{ url: "/og-new-year-2027.png?v=2", width: 1200, height: 630, alt: "มีคำอวยพรและการ์ดปีใหม่แสนพิเศษรอส่งถึงคุณ" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "มีการ์ดปีใหม่แสนพิเศษส่งถึงคุณ 💌",
    description: "เปิดซองรับคำอวยพรและความทรงจำปีใหม่ 2027 ที่คนสำคัญตั้งใจส่งถึงคุณ",
    images: ["/og-new-year-2027.png?v=2"],
  },
};

export default async function OpenGreetingPage({ params }: PageProps<"/open/[token]">) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) notFound();

  return <OpenGreeting token={token} />;
}
