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
