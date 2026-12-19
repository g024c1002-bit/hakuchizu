"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ItineraryForm from "@/components/ItineraryForm";
import { formatTripDay } from "@/lib/trip-dates";
import { addItem, deleteCandidate, deleteItem, deleteTrip, ensureAutoCandidatesForTrip, updateItem } from "@/lib/store";
import type { Candidate, ItineraryItem, Trip } from "@/lib/types";

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function refreshData() {
    const data = ensureAutoCandidatesForTrip(id);
    setTrip(data.trips.find((entry) => entry.id === id) ?? null);
    setItems(data.items.filter((item) => item.tripId === id));
    setCandidates(data.candidates.filter((candidate) => candidate.tripId === id));
  }

  useEffect(() => {
    refreshData();
    setIsLoaded(true);
    // Load the requested trip when the route parameter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const sortedItems = useMemo(
    () => [...items].sort((left, right) => left.date.localeCompare(right.date) || left.time.localeCompare(right.time)),
    [items],
  );

  function handleAdd(values: Omit<ItineraryItem, "id">) {
    addItem({ ...values, id: crypto.randomUUID() });
    refreshData();
  }

  function handleUpdate(values: Omit<ItineraryItem, "id">, itemId: string) {
    updateItem({ ...values, id: itemId });
    setEditingId(null);
    refreshData();
  }

  function handleDeleteItem(item: ItineraryItem) {
    if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
    deleteItem(item.id);
    refreshData();
  }

  function handleDeleteCandidate(candidate: Candidate) {
    if (!window.confirm(`「${candidate.title}」を候補から削除しますか？`)) return;
    deleteCandidate(candidate.id);
    refreshData();
  }

  function handleDeleteTrip() {
    if (!trip || !window.confirm(`「${trip.title}」と旅程をすべて削除しますか？`)) return;
    deleteTrip(trip.id);
    router.push("/");
    router.refresh();
  }

  if (!isLoaded) {
    return <main className="mx-auto min-h-[calc(100vh-73px)] max-w-4xl px-4 py-12 sm:px-6" aria-live="polite">読み込み中…</main>;
  }

  if (!trip) {
    return (
      <main className="mx-auto min-h-[calc(100vh-73px)] max-w-4xl px-4 py-12 sm:px-6">
        <p className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-8 text-center text-[#6E6455]">旅が見つかりませんでした。</p>
        <Link href="/" className="mt-6 inline-flex text-sm text-[#6E6455] hover:text-[#3E382F]">← 一覧に戻る</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6E6455] transition hover:text-[#3E382F]">← 一覧に戻る</Link>

      <section className="mt-6 rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="mb-2 text-sm tracking-wide text-[#6E6455]">{trip.destination}</p>
            <h1 className="text-3xl font-medium leading-relaxed">{trip.title}</h1>
            <p className="mt-3 text-sm text-[#6E6455]">{formatDate(trip.startDate)} 〜 {formatDate(trip.endDate)}</p>
          </div>
          <Link href={`/trips/${trip.id}/bookmark`} className="shrink-0 rounded-xl px-5 py-3 text-sm font-medium text-white transition hover:brightness-95" style={{ backgroundColor: trip.accentColor }}>
            しおりを見る
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-medium">旅程</h2>
        {sortedItems.length === 0 ? (
          <p className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] px-5 py-6 text-sm text-[#6E6455]">旅程はまだありません。下のフォームから追加できます。</p>
        ) : (
          <ol className="space-y-3">
            {sortedItems.map((item) => (
              <li key={item.id} className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-5 sm:p-6">
                {editingId === item.id ? (
                  <ItineraryForm
                    key={`edit-${item.id}`}
                    tripId={trip.id}
                    tripStartDate={trip.startDate}
                    tripEndDate={trip.endDate}
                    initial={item}
                    submitLabel="変更を保存"
                    onSubmit={(values) => handleUpdate(values, item.id)}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-[#6E6455]">{formatTripDay(item.date, trip.startDate)} ・ {item.time}{item.category ? ` ・ ${item.category}` : ""}</p>
                      <h3 className="mt-2 text-lg font-medium">{item.title}</h3>
                      {item.place && <p className="mt-1 text-sm text-[#6E6455]">場所：{item.place}</p>}
                      {item.memo && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#6E6455]">{item.memo}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingId(item.id)} className="rounded-xl border border-[#D8CBB2] px-4 py-2 text-sm text-[#3E382F] transition hover:bg-[#F6F1E7]">編集</button>
                      <button type="button" onClick={() => handleDeleteItem(item)} className="rounded-xl border border-[#D8CBB2] px-4 py-2 text-sm text-[#A85D4E] transition hover:bg-[#FBF1ED]">削除</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-medium">候補</h2>
        {candidates.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#D8CBB2] bg-[#FFFDF7]/70 px-5 py-5 text-sm text-[#6E6455]">候補はまだありません。</p>
        ) : (
          <ul className="space-y-3">
            {candidates.map((candidate) => (
              <li key={candidate.id} className="flex min-w-0 flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-5 shadow-[0_3px_10px_rgba(62,56,47,0.05)] sm:p-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-lg font-medium text-[#3E382F]">{candidate.title}</h3>
                    {candidate.category && <span className="rounded-full bg-[#F3EEE5] px-2.5 py-1 text-xs text-[#6E6455]">{candidate.category}</span>}
                  </div>
                  {candidate.place && <p className="mt-1 break-words text-sm text-[#6E6455]">{candidate.place}</p>}
                  {candidate.memo && <p className="mt-3 break-words whitespace-pre-wrap text-sm leading-7 text-[#6E6455]">{candidate.memo}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCandidate(candidate)}
                  className="min-h-10 rounded-xl border border-[#D8CBB2] px-4 py-2 text-sm text-[#A85D4E] transition hover:bg-[#FBF1ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#647F8C]"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-6 sm:p-8">
        <h2 className="mb-6 text-xl font-medium">旅程を追加</h2>
        <ItineraryForm tripId={trip.id} tripStartDate={trip.startDate} tripEndDate={trip.endDate} submitLabel="旅程を追加" onSubmit={handleAdd} />
      </section>

      <div className="mt-10 border-t border-[#D8CBB2] pt-6">
        <button type="button" onClick={handleDeleteTrip} className="rounded-xl border border-[#CBA79C] px-5 py-3 text-sm text-[#9A4F43] transition hover:bg-[#FBF1ED]">旅を削除</button>
      </div>
    </main>
  );
}
