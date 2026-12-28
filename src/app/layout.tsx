import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Happy New Year 2027",
  description: "A place to share New Year memories and wishes.",
  referrer: "strict-origin",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
