"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import TripForm, { type TripFormValues } from "@/components/TripForm";
import { loadData, updateTrip } from "@/lib/store";
import type { ItineraryItem, Trip } from "@/lib/types";

export default function EditTripPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const data = loadData();
    setTrip(data.trips.find((entry) => entry.id === id) ?? null);
    setItems(data.items.filter((item) => item.tripId === id));
    setLoaded(true);
  }, [id]);

  function handleSave(values: TripFormValues) {
    if (!trip) return;
    const outsideCount = items.filter((item) => item.date < values.startDate || item.date > values.endDate).length;
    if (outsideCount > 0 && !window.confirm(`期間の外になる予定が${outsideCount}件あります。そのまま保存しますか？`)) return;
    updateTrip({ ...trip, ...values });
    router.push(`/trips/${trip.id}`);
    router.refresh();
  }

  if (!loaded) return <main className="mx-auto min-h-[calc(100vh-73px)] max-w-2xl px-4 py-12 sm:px-6" aria-live="polite">読み込み中…</main>;
  if (!trip) return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-2xl px-4 py-12 sm:px-6">
      <p className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-8 text-center text-[#6E6455]">旅が見つかりませんでした。</p>
      <Link href="/" className="mt-6 inline-flex text-sm text-[#6E6455] hover:text-[#3E382F]">← 一覧に戻る</Link>
    </main>
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href={`/trips/${trip.id}`} className="inline-flex items-center gap-2 text-sm text-[#6E6455] transition hover:text-[#3E382F]">← 旅程に戻る</Link>
      <div className="mb-8 mt-7">
        <p className="mb-2 text-sm tracking-[0.16em] text-[#6E6455]">EDIT JOURNEY</p>
        <h1 className="text-3xl font-medium">旅を編集</h1>
      </div>
      <TripForm key={trip.id} initial={trip} submitLabel="変更を保存" cancelHref={`/trips/${trip.id}`} onSubmit={handleSave} />
    </main>
  );
}
