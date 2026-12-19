"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadData } from "@/lib/store";
import type { ItineraryItem, Trip } from "@/lib/types";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

type Month = { year: number; month: number };

function dateToString(year: number, month: number, day: number) {
  const paddedMonth = String(month).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");
  return `${year}-${paddedMonth}-${paddedDay}`;
}

function getTodayString(date: Date) {
  return dateToString(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function getMonthDates({ year, month }: Month) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7);

  return Array.from({ length: weekCount * 7 }, (_, index) => {
    const date = new Date(Date.UTC(year, month, index - firstWeekday + 1));
    return dateToString(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  });
}

function isCalendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function formatMonth({ year, month }: Month) {
  return `${year}年${month + 1}月`;
}

function formatDayLabel(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}

function changeMonth({ year, month }: Month, delta: number): Month {
  const shifted = new Date(Date.UTC(year, month + delta, 1));
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() };
}

function getTripsForDate(trips: Trip[], date: string) {
  return trips
    .filter((trip) => trip.startDate <= date && date <= trip.endDate)
    .sort((left, right) => left.startDate.localeCompare(right.startDate) || left.title.localeCompare(right.title, "ja"));
}

function getTripDayNumber(date: string, startDate: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const dateNumber = Date.UTC(year, month - 1, day);
  const startNumber = Date.UTC(startYear, startMonth - 1, startDay);
  return Math.floor((dateNumber - startNumber) / 86_400_000) + 1;
}

export default function CalendarPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [month, setMonth] = useState<Month | null>(null);
  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const now = new Date();
    const currentMonth = { year: now.getFullYear(), month: now.getMonth() };
    const todayString = getTodayString(now);
    const data = loadData();
    setTrips(data.trips.filter((trip) => isCalendarDate(trip.startDate) && isCalendarDate(trip.endDate) && trip.startDate <= trip.endDate));
    setItems(data.items);
    setMonth(currentMonth);
    setToday(todayString);
    setSelectedDate(todayString);
  }, []);

  const dates = month ? getMonthDates(month) : [];
  const selectedTrips = selectedDate ? getTripsForDate(trips, selectedDate) : [];

  function navigateMonth(delta: number) {
    if (!month) return;
    const nextMonth = changeMonth(month, delta);
    setMonth(nextMonth);
    setSelectedDate(dateToString(nextMonth.year, nextMonth.month + 1, 1));
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] w-full min-w-0 max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5 sm:mb-9">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[#6E6455]">TRAVEL CALENDAR</p>
          <h1 className="text-3xl font-medium tracking-wide sm:text-4xl">カレンダー</h1>
          <p className="mt-3 text-sm text-[#6E6455]">旅の予定を月ごとに眺める。</p>
        </div>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => navigateMonth(-1)}
            disabled={!month}
            aria-label="前の月"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8CBB2] bg-[#FFFDF7] text-lg text-[#3E382F] shadow-sm transition hover:bg-[#F3EEE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#647F8C] disabled:opacity-50"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <p aria-live="polite" className="min-w-28 text-center text-lg font-medium text-[#3E382F]">
            {month ? formatMonth(month) : ""}
          </p>
          <button
            type="button"
            onClick={() => navigateMonth(1)}
            disabled={!month}
            aria-label="次の月"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8CBB2] bg-[#FFFDF7] text-lg text-[#3E382F] shadow-sm transition hover:bg-[#F3EEE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#647F8C] disabled:opacity-50"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>

      <section aria-label={month ? `${formatMonth(month)}の旅カレンダー` : "旅カレンダー"} className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] shadow-[0_6px_20px_rgba(62,56,47,0.06)]">
        <div className="grid w-full min-w-0 grid-cols-7 border-b border-[#D8CBB2] bg-[#F3EEE5]">
          {WEEKDAYS.map((weekday) => (
            <div key={weekday} className="py-2 text-center text-xs font-medium text-[#6E6455] sm:py-3 sm:text-sm">
              {weekday}
            </div>
          ))}
        </div>
        {dates.length > 0 && Array.from({ length: dates.length / 7 }, (_, weekIndex) => {
          const weekDates = dates.slice(weekIndex * 7, weekIndex * 7 + 7);
          return (
            <div key={weekDates[0]} className="grid w-full min-w-0 grid-cols-7">
              {weekDates.map((date, dayIndex) => {
                const [dateYear, dateMonth] = date.split("-").map(Number);
                const inMonth = dateYear === month?.year && dateMonth === (month?.month ?? -1) + 1;
                const dayTrips = getTripsForDate(trips, date);
                const isSelected = date === selectedDate;
                const isToday = date === today;

                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    aria-label={`${dateYear}年${dateMonth}月${Number(date.slice(8))}日${dayTrips.length ? `、旅が${dayTrips.length}件` : ""}`}
                    aria-pressed={isSelected}
                    className={`relative flex h-[76px] min-w-0 flex-col border-b border-r border-[#D8CBB2] p-1 text-left transition last:border-r-0 hover:bg-[#F3EEE5] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-[#647F8C] sm:h-24 sm:p-2 ${isSelected ? "bg-[#F3EEE5]" : "bg-[#FFFDF7]"} ${inMonth ? "" : "text-[#6E6455]/55"}`}
                  >
                    <span className="flex h-4 w-full items-center justify-between text-[10px] leading-none sm:text-xs">
                      <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${isToday ? "bg-[#D8CBB2] text-[#3E382F]" : inMonth ? "text-[#3E382F]" : "text-[#6E6455]/55"}`}>
                        {Number(date.slice(8))}
                      </span>
                      {dayTrips.length > 2 && <span className="text-[9px] font-medium text-[#6E6455] sm:text-[10px]">+{dayTrips.length - 2}</span>}
                    </span>
                    <span className="relative mt-1 flex w-full flex-col gap-0.5">
                      {dayTrips.slice(0, 2).map((trip) => (
                        <span
                          key={trip.id}
                          aria-hidden="true"
                          className="absolute h-1.5 sm:h-2"
                          style={{
                            top: dayTrips.indexOf(trip) * 7,
                            left: dayIndex === 0 ? 0 : -4,
                            right: dayIndex === 6 ? 0 : -4,
                            borderTopLeftRadius: trip.startDate === date || dayIndex === 0 ? 999 : 0,
                            borderBottomLeftRadius: trip.startDate === date || dayIndex === 0 ? 999 : 0,
                            borderTopRightRadius: trip.endDate === date || dayIndex === 6 ? 999 : 0,
                            borderBottomRightRadius: trip.endDate === date || dayIndex === 6 ? 999 : 0,
                            backgroundColor: trip.accentColor,
                            zIndex: 2,
                          }}
                        />
                      ))}
                      <span className="h-3 sm:h-4" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </section>

      {selectedTrips.length > 0 && (
        <section aria-live="polite" aria-label={`${formatDayLabel(selectedDate)}の旅`} className="mt-6 space-y-3">
          <h2 className="text-lg font-medium text-[#3E382F]">{formatDayLabel(selectedDate)}の旅</h2>
          {selectedTrips.map((trip) => {
            const dayItems = items
              .filter((item) => item.tripId === trip.id && item.date === selectedDate)
              .sort((left, right) => left.time.localeCompare(right.time));

            return (
              <article key={trip.id} className="rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] p-4 shadow-[0_3px_12px_rgba(62,56,47,0.05)]">
                <Link
                  href={`/trips/${trip.id}`}
                  className="flex min-w-0 items-center gap-4 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#647F8C]"
                >
                  <span aria-hidden="true" className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: trip.accentColor }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="truncate text-sm text-[#6E6455]">{trip.destination}</span>
                      <span className="rounded-full bg-[#F3EEE5] px-2 py-0.5 text-[11px] text-[#6E6455]">
                        {getTripDayNumber(selectedDate, trip.startDate)}日目
                      </span>
                    </span>
                    <span className="block break-words font-medium text-[#3E382F]">{trip.title}</span>
                    <span className="mt-2 inline-flex min-h-9 items-center rounded-full border border-[#D8CBB2] px-3 text-xs text-[#3E382F] transition hover:bg-[#F3EEE5]">
                      旅程を見る
                    </span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-[#6E6455]">›</span>
                </Link>
                {dayItems.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-[#D8CBB2] px-4 py-4 text-sm text-[#6E6455]">
                    予定はまだありません
                  </p>
                ) : (
                  <ol className="mt-4 space-y-2">
                    {dayItems.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/trips/${trip.id}`}
                          className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-[#D8CBB2] bg-[#FFFDF7] px-4 py-3 transition hover:bg-[#F3EEE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#647F8C]"
                        >
                          <time className="shrink-0 text-sm font-medium text-[#6E6455]">{item.time}</time>
                          <span className="min-w-0 break-words font-medium text-[#3E382F]">{item.title}</span>
                          {item.place && <span className="min-w-0 break-words text-sm text-[#6E6455]">{item.place}</span>}
                          {item.category && <span className="rounded-full bg-[#F3EEE5] px-2.5 py-0.5 text-xs text-[#6E6455]">{item.category}</span>}
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
