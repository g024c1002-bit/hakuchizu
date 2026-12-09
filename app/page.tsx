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
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-5xl px-6 py-12 sm:py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 text-sm tracking-[0.16em] text-[#9A8F80]">MY TRAVEL BOOKS</p>
          <h1 className="text-3xl font-medium tracking-wide sm:text-4xl">旅のしおり</h1>
          <p className="mt-3 text-[#776D62]">思い出になる旅を、ここから。</p>
        </div>
        <Link href="/trips/new" className="inline-flex items-center gap-2 rounded-xl bg-[#4A443E] px-5 py-3 text-sm text-white transition hover:bg-[#655B52]">
          <span aria-hidden="true" className="text-lg leading-none">＋</span> 新しい旅
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="shelf flex min-h-64 flex-col items-center justify-center rounded-t-xl bg-[#F1EBDD] px-6 text-center">
          <span aria-hidden="true" className="mb-4 text-4xl text-[#B9A98F]">✳</span>
          <p className="text-lg text-[#776D62]">まだ旅がありません</p>
          <p className="mt-2 text-sm text-[#9A8F80]">新しい旅をつくって、計画をはじめましょう。</p>
        </div>
      ) : (
        <div className="shelf grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
        </div>
      )}
    </main>
  );
}
