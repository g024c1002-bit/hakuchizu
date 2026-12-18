"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ACCENT_COLORS } from "@/lib/colors";
import { addTrip } from "@/lib/store";

export default function NewTripPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [accentColor, setAccentColor] = useState<string>(ACCENT_COLORS[0].value);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addTrip({
      id: crypto.randomUUID(),
      title: title.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      accentColor,
      createdAt: new Date().toISOString(),
    });
    router.push("/");
    router.refresh();
  }

  const inputClass = "mt-2 w-full min-w-0 rounded-xl border border-[#DDD2C0] bg-[#FFFDF7] px-4 py-3 text-[#4A443E] outline-none transition placeholder:text-[#B0A698] focus:border-[#9A8F80] focus:ring-2 focus:ring-[#DDD2C0]/60";

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#776D62] transition hover:text-[#4A443E]">
        <span aria-hidden="true">←</span> 一覧に戻る
      </Link>
      <div className="mb-8 mt-7">
        <p className="mb-2 text-sm tracking-[0.16em] text-[#9A8F80]">A NEW JOURNEY</p>
        <h1 className="text-3xl font-medium">新しい旅</h1>
        <p className="mt-3 text-sm text-[#776D62]">旅のことを教えてください。</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#DDD2C0] bg-[#FFFDF7] p-5 shadow-[0_4px_16px_rgba(74,68,62,0.04)] sm:p-8">
        <div className="space-y-5">
          <label className="block min-w-0 text-sm font-medium">
            <span className="block">旅の名前</span>
            <span className="mt-1 block text-xs font-normal text-[#9A8F80]">しおりの表紙になる名前</span>
            <input required maxLength={60} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例：卒業旅行" className={inputClass} />
          </label>
          <label className="block min-w-0 text-sm font-medium">
            <span className="block">行き先</span>
            <span className="mt-1 block text-xs font-normal text-[#9A8F80]">行く場所</span>
            <input required maxLength={60} value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="例：京都" className={inputClass} />
          </label>
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0 text-sm font-medium">
              出発日
              <input required type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className={inputClass} />
            </label>
            <label className="block min-w-0 text-sm font-medium">
              帰着日
              <input required type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} className={inputClass} />
            </label>
          </div>
          <fieldset>
            <legend className="mb-3 text-sm font-medium">しおりの色</legend>
            <div className="flex flex-wrap gap-3">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setAccentColor(color.value)}
                  aria-label={color.name}
                  aria-pressed={accentColor === color.value}
                  className="flex h-11 min-w-11 items-center justify-center rounded-full border-2 px-3 text-sm text-white transition focus:outline-none focus:ring-2 focus:ring-[#9A8F80] focus:ring-offset-2"
                  style={{ backgroundColor: color.value, borderColor: accentColor === color.value ? "#4A443E" : "transparent" }}
                >
                  <span className="sr-only">{color.name}</span>
                  {accentColor === color.value && <span aria-hidden="true">✓</span>}
                </button>
              ))}
              <span className="self-center text-sm text-[#776D62]">{ACCENT_COLORS.find((color) => color.value === accentColor)?.name}</span>
            </div>
          </fieldset>
        </div>

        <button type="submit" className="mt-8 w-full rounded-xl px-5 py-3.5 text-sm font-medium text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-offset-2" style={{ backgroundColor: accentColor }}>
          旅をつくる
        </button>
      </form>
    </main>
  );
}
