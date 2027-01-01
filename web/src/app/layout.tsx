import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "@/components/shell/Sidebar";
import { MobileTabBar, MobileTopBar } from "@/components/shell/MobileNav";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SillyMedia · Sillu",
  description: "Sillu, your AI marketing buddy, with SillyMedia experts on call.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <div className="flex min-h-dvh">
          <Sidebar />
          <div className="min-w-0 flex-1 md:py-2 md:pr-2">
            <main className="relative min-h-dvh bg-surface md:min-h-[calc(100dvh-16px)] md:overflow-hidden md:rounded-[22px] md:border md:border-line md:shadow-[var(--shadow-sm)]">
              <MobileTopBar />
              {children}
            </main>
          </div>
        </div>
        <MobileTabBar />
      </body>
    </html>
  );
}
