import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import Sillu from "@/components/Sillu";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SillyMedia Agent",
  description: "Sillu, your AI marketing buddy, with SillyMedia experts on call.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col md:flex-row">
          <aside className="border-b border-black/10 p-4 md:w-56 md:border-b-0 md:border-r">
            <div className="mb-4 flex items-center gap-2 px-2">
              <Sillu size={36} />
              <span className="leading-tight">
                <span className="block font-black">SillyMedia</span>
                <span className="block text-xs text-black/50">with Sillu, your AI marketer</span>
              </span>
            </div>
            <Nav />
          </aside>
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
