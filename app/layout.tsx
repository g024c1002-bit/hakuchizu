import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "はくちず — 旅のしおり",
  description: "旅の計画を、しおりに残す。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <header className="border-b border-[#DDD2C0] bg-[#FFFDF7]/80">
          <div className="mx-auto flex max-w-5xl items-center px-6 py-5">
            <Link href="/" className="flex items-center gap-3 no-underline">
              <span aria-hidden="true" className="flex h-9 w-8 items-center justify-center rounded-t-sm bg-[#81907A] text-lg text-white">は</span>
              <span className="text-xl font-medium tracking-wide text-[#4A443E]">はくちず</span>
            </Link>
            <span className="ml-auto hidden text-sm text-[#9A8F80] sm:block">旅の計画を、しおりに残そう。</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
