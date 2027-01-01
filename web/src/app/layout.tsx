import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SillyMedia Agent",
  description: "Your AI marketing team: posts, reviews, reminders and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col md:flex-row">
          <aside className="border-b border-black/10 p-4 md:w-56 md:border-b-0 md:border-r">
            <div className="mb-4 flex items-center gap-2 px-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand font-black">S</span>
              <span className="font-bold">SillyMedia Agent</span>
            </div>
            <Nav />
          </aside>
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
