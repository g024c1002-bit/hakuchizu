"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "旅のしおり" },
  { href: "/wishlist", label: "行きたいとこ" },
];

export default function HeaderNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="メイン" className="ml-auto flex max-w-full shrink-0 items-center gap-1">
      {tabs.map((tab) => {
        const active = tab.href === "/" ? pathname === "/" || pathname.startsWith("/trips") : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition sm:px-4 sm:text-sm ${
              active ? "bg-[#A85D4E] text-white" : "text-[#3E382F] hover:bg-[#F1EBDD]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
