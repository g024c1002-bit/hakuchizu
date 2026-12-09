"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import BookmarkView from "@/components/BookmarkView";
import { loadData } from "@/lib/store";
import type { ItineraryItem, Trip } from "@/lib/types";

export default function BookmarkPage() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = loadData();
    setTrip(data.trips.find((entry) => entry.id === id) ?? null);
    setItems(data.items.filter((item) => item.tripId === id));
    setIsLoaded(true);
  }, [id]);

  if (!isLoaded) {
    return <main className="mx-auto min-h-[calc(100vh-73px)] max-w-4xl px-4 py-12 sm:px-6" aria-live="polite">読み込み中…</main>;
  }

  if (!trip) {
    return (
      <main className="mx-auto min-h-[calc(100vh-73px)] max-w-4xl px-4 py-12 sm:px-6">
        <p className="rounded-2xl border border-[#DDD2C0] bg-[#FFFDF7] p-8 text-center text-[#776D62]">旅が見つかりませんでした。</p>
        <Link href="/" className="mt-6 inline-flex text-sm text-[#776D62] hover:text-[#4A443E]">← 一覧に戻る</Link>
      </main>
    );
  }

  return (
    <main className="bookmark-page-shell mx-auto min-h-[calc(100vh-73px)] max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="bookmark-actions mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/trips/${trip.id}`} className="inline-flex items-center gap-2 text-sm text-[#776D62] transition hover:text-[#4A443E]">← 旅程に戻る</Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl px-5 py-3 text-sm font-medium text-white transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A443E] focus-visible:ring-offset-2"
          style={{ backgroundColor: trip.accentColor }}
        >
          PDFで保存
        </button>
      </div>
      <BookmarkView trip={trip} items={items} />
    </main>
  );
}
