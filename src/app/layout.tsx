import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Tiro_Devanagari_Sanskrit } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeSync, themeScript } from "@/lib/theme-server";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--sans" });
const verse = Tiro_Devanagari_Sanskrit({ subsets: ["devanagari", "latin", "latin-ext"], weight: "400", variable: "--verse" });

export const metadata: Metadata = {
  title: { default: "Shlokya", template: "%s | Shlokya" },
  description: "Say what is troubling you and receive a shloka that speaks to it.",
  applicationName: "Shlokya",
};
export const viewport: Viewport = { themeColor: "#070d18", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-mode="night" className={`${sans.variable} ${verse.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
