import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpenGreeting } from "@/components/open-greeting";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A New Year Card Is Waiting for You 💌 | Song Khwam Suk 2027",
  description: "Open a personal New Year greeting for 2027. Share the moment with someone special.",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Song Khwam Suk 2027",
    title: "A New Year Card Is Waiting for You 💌",
    description: "Open a personal New Year greeting for 2027. Share the moment with someone special.",
    images: [{ url: "/og-new-year-2027.png?v=3", width: 1200, height: 630, alt: "Colorful fireworks and Happy New Year 2027" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "A New Year Card Is Waiting for You 💌",
    description: "Open a personal New Year greeting for 2027. Share the moment with someone special.",
    images: ["/og-new-year-2027.png?v=3"],
  },
};

export default async function OpenGreetingPage({ params }: PageProps<"/open/[token]">) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) notFound();

  return <OpenGreeting token={token} />;
}
