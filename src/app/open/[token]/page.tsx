import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenGreeting } from "@/components/open-greeting";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "การ์ดปีใหม่ส่วนตัว | ส่งความสุข 2027",
  robots: { index: false, follow: false },
};

export default async function OpenGreetingPage({ params }: PageProps<"/open/[token]">) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) notFound();

  return <OpenGreeting token={token} />;
}
