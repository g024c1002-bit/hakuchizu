"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ACCENT_COLORS } from "@/lib/colors";
import type { Trip } from "@/lib/types";

export type TripFormValues = Pick<Trip, "title" | "destination" | "startDate" | "endDate" | "accentColor">;

export default function TripForm({
  initial,
  submitLabel,
  cancelHref = "/",
  onSubmit,
}: {
  initial?: Partial<Trip>;
  submitLabel: string;
  cancelHref?: string;
  onSubmit: (values: TripFormValues) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [destination, setDestination] = useState(initial?.destination ?? "");
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");
  const [accentColor, setAccentColor] = useState(initial?.accentColor ?? ACCENT_COLORS[0].value);
  const inputClass = "mt-2 w-full min-w-0 rounded-xl border border-[#D8CBB2] bg-[#FFFDF7] px-4 py-3 text-[#3E382F] outline-none transition placeholder:text-[#8B8173] focus:border-[#6E6455] focus:ring-2 focus:ring-[#D8CBB2]/60";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (endDate < startDate) return;
    onSubmit({ title: title.trim(), destination: destination.trim(), startDate, endDate, accentColor });
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-5 shadow-[0_4px_16px_rgba(74,68,62,0.04)] sm:p-8">
        <div className="space-y-5">
          <label className="block min-w-0 text-sm font-medium">
            <span className="block">旅の名前</span>
            <span className="mt-1 block text-xs font-normal text-[#6E6455]">しおりの表紙になる名前</span>
            <input required maxLength={60} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例：春の京都旅行" className={inputClass} />
          </label>
          <label className="block min-w-0 text-sm font-medium">
            <span className="block">行き先</span>
            <span className="mt-1 block text-xs font-normal text-[#6E6455]">行く場所</span>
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
                <button key={color.value} type="button" onClick={() => setAccentColor(color.value)} aria-label={color.name} aria-pressed={accentColor === color.value}
                  className="flex h-11 min-w-11 items-center justify-center rounded-full border-2 px-3 text-sm text-white transition focus:outline-none focus:ring-2 focus:ring-[#6E6455] focus:ring-offset-2"
                  style={{ backgroundColor: color.value, borderColor: accentColor === color.value ? "#3E382F" : "transparent" }}>
                  <span className="sr-only">{color.name}</span>{accentColor === color.value && <span aria-hidden="true">✓</span>}
                </button>
              ))}
              <span className="self-center text-sm text-[#6E6455]">{ACCENT_COLORS.find((color) => color.value === accentColor)?.name}</span>
            </div>
          </fieldset>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="w-full min-w-0 rounded-xl px-5 py-3.5 text-sm font-medium text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:flex-1" style={{ backgroundColor: accentColor }}>{submitLabel}</button>
          <Link href={cancelHref} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D8CBB2] px-5 py-3 text-sm text-[#6E6455] transition hover:bg-[#F3EEE5]">キャンセル</Link>
        </div>
      </form>
    </>
  );
}
