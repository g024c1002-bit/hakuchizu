"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import TripCard from "@/components/TripCard";
import { loadData } from "@/lib/store";
import type { Trip } from "@/lib/types";

export default function HomePage() {
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    setTrips(loadData().trips);
  }, []);

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:mb-12 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-xs font-medium tracking-[0.22em] text-[#6E6455]">MY TRAVEL BOOKS</p>
          <h1 className="text-4xl tracking-wide sm:text-5xl">思い出になる旅を、ここから。</h1>
          <p className="mt-4 text-[#6E6455]">旅の計画も、旅先での発見も、一冊のしおりに。</p>
        </div>
        <Link href="/trips/new" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#3E382F] px-5 py-3 text-sm text-white transition hover:bg-[#655B52] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#647F8C]">
          <span aria-hidden="true" className="text-lg leading-none">＋</span> 新しい旅
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] px-6 text-center shadow-[0_4px_16px_rgba(74,68,62,0.04)]">
          <span aria-hidden="true" className="mb-4 text-4xl text-[#B9A98F]">✳</span>
          <p className="text-lg text-[#6E6455]">まだ旅がありません</p>
          <p className="mt-2 text-sm text-[#6E6455]">新しい旅をつくって、計画をはじめましょう。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 pt-1 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {trips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
        </div>
      )}
    </main>
  );
}
