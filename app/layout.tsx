import type { Metadata } from "next";
import Link from "next/link";
import HeaderNavigation from "@/components/HeaderNavigation";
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
        <header className="border-b border-[#D8CBB2] bg-[#FFFDF7]/90">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:flex-nowrap sm:gap-6 sm:px-6 sm:py-4">
            <Link href="/" className="flex shrink-0 items-center gap-2 no-underline sm:gap-3">
              <span aria-hidden="true" className="flex h-8 w-7 items-center justify-center rounded-t-sm bg-[#81907A] text-base text-white sm:h-9 sm:w-8 sm:text-lg">は</span>
              <span className="text-base font-medium tracking-wide text-[#3E382F] sm:text-xl">はくちず</span>
            </Link>
            <HeaderNavigation />
            <span className="ml-auto hidden whitespace-nowrap text-sm text-[#6E6455] sm:block">旅の計画を、しおりに残そう。</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
