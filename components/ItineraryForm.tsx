"use client";

import { useState, type FormEvent } from "react";
import { formatTripDay, getTripDateOptions } from "@/lib/trip-dates";
import type { ItineraryCategory, ItineraryItem } from "@/lib/types";

const CATEGORIES: ItineraryCategory[] = ["移動", "観光", "食事", "宿泊", "その他"];

type ItineraryValues = Omit<ItineraryItem, "id">;

type ItineraryFormProps = {
  tripId: string;
  tripStartDate: string;
  tripEndDate: string;
  initial?: ItineraryItem;
  submitLabel: string;
  onSubmit: (values: ItineraryValues) => void;
  onCancel?: () => void;
};

export default function ItineraryForm({ tripId, tripStartDate, tripEndDate, initial, submitLabel, onSubmit, onCancel }: ItineraryFormProps) {
  const [date, setDate] = useState(initial?.date ?? tripStartDate);
  const [time, setTime] = useState(initial?.time ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [place, setPlace] = useState(initial?.place ?? "");
  const [memo, setMemo] = useState(initial?.memo ?? "");
  const [category, setCategory] = useState<ItineraryCategory>(initial?.category ?? "観光");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      tripId,
      date,
      time,
      title: title.trim(),
      place: place.trim() || undefined,
      memo: memo.trim() || undefined,
      category,
    });
    if (!initial) {
      setDate(tripStartDate);
      setTime("");
      setTitle("");
      setPlace("");
      setMemo("");
      setCategory("観光");
    }
  }

  const fieldClass = "mt-2 w-full min-w-0 rounded-xl border border-[#DDD2C0] bg-[#FFFDF7] px-4 py-3 text-[#4A443E] outline-none transition focus:border-[#9A8F80] focus:ring-2 focus:ring-[#DDD2C0]/60";
  const dateOptions = getTripDateOptions(tripStartDate, tripEndDate);
  if (date && !dateOptions.some((option) => option.date === date)) {
    dateOptions.push({ date, dayNumber: 0 });
    dateOptions.sort((left, right) => left.date.localeCompare(right.date));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-medium">
          日付
          <select required value={date} onChange={(event) => setDate(event.target.value)} className={fieldClass}>
            {dateOptions.map((option) => (
              <option key={option.date} value={option.date}>
                {option.dayNumber > 0 ? formatTripDay(option.date, tripStartDate) : `期間外（${option.date.slice(5).replace("-", "/")}）`}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0 text-sm font-medium">
          時刻
          <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className={fieldClass} />
        </label>
      </div>
      <label className="block min-w-0 text-sm font-medium">
        タイトル
        <input required maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例：お寺を見学" className={fieldClass} />
      </label>
      <label className="block min-w-0 text-sm font-medium">
        場所 <span className="font-normal text-[#9A8F80]">（任意）</span>
        <input maxLength={100} value={place} onChange={(event) => setPlace(event.target.value)} placeholder="例：清水寺" className={fieldClass} />
      </label>
      <label className="block min-w-0 text-sm font-medium">
        メモ <span className="font-normal text-[#9A8F80]">（任意）</span>
        <textarea maxLength={500} rows={3} value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="持ち物や予約番号など" className={`${fieldClass} resize-y`} />
      </label>
      <label className="block min-w-0 text-sm font-medium">
        カテゴリ
        <select value={category} onChange={(event) => setCategory(event.target.value as ItineraryCategory)} className={fieldClass}>
          {CATEGORIES.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="rounded-xl bg-[#4A443E] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#655B52] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A443E] focus-visible:ring-offset-2">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-[#DDD2C0] px-5 py-3 text-sm text-[#776D62] transition hover:bg-[#F6F1E7]">
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
