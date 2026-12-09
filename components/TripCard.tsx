import Link from "next/link";
import type { Trip } from "@/lib/types";

function formatDate(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${month}/${day}`;
}

function getDays(start: string, end: string) {
  const from = new Date(`${start}T00:00:00`);
  const to = new Date(`${end}T00:00:00`);
  const difference = Math.round((to.getTime() - from.getTime()) / 86_400_000);
  return Number.isFinite(difference) && difference >= 0 ? difference + 1 : 1;
}

export default function TripCard({ trip }: { trip: Trip }) {
  return (
    <Link href={`/trips/${trip.id}`} className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A443E] focus-visible:ring-offset-2">
      <article className="bookmark-card min-h-52 p-6 pl-8" style={{ "--accent": trip.accentColor } as React.CSSProperties}>
        <span className="ribbon" aria-hidden="true" />
        <div className="pr-7">
          <p className="mb-3 text-sm tracking-wide text-[#9A8F80]">{trip.destination}</p>
          <h2 className="mb-7 text-xl font-medium leading-relaxed">{trip.title}</h2>
          <div className="flex flex-wrap items-center gap-x-3 text-sm text-[#776D62]">
            <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
            <span className="rounded-full border border-[#DDD2C0] px-2.5 py-0.5 text-xs">{getDays(trip.startDate, trip.endDate)}日間</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
