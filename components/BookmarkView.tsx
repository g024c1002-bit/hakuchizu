import type { ItineraryItem, Trip } from "@/lib/types";
import { formatTripDay } from "@/lib/trip-dates";

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
  return `${year}年${month}月${day}日（${weekday}）`;
}

export default function BookmarkView({ trip, items }: { trip: Trip; items: ItineraryItem[] }) {
  const sortedItems = [...items].sort((left, right) => left.date.localeCompare(right.date) || left.time.localeCompare(right.time));
  const dayGroups = sortedItems.reduce<Array<{ date: string; items: ItineraryItem[] }>>((groups, item) => {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup?.date === item.date) lastGroup.items.push(item);
    else groups.push({ date: item.date, items: [item] });
    return groups;
  }, []);

  return (
    <article className="bookmark-sheet mx-auto min-h-[900px] max-w-3xl overflow-hidden rounded-2xl border border-[#D8CBB2] bg-[#FFFDF7] shadow-[0_12px_36px_rgba(74,68,62,0.08)]" style={{ "--accent": trip.accentColor } as React.CSSProperties}>
      <header className="relative border-b border-[#D8CBB2] px-8 pb-8 pt-12 sm:px-12 sm:pb-10 sm:pt-14">
        <span className="ribbon" aria-hidden="true" />
        <p className="text-sm tracking-[0.18em] text-[#6E6455]">TRAVEL BOOK</p>
        <h1 className="mt-4 max-w-[90%] text-3xl font-medium leading-relaxed sm:text-4xl">{trip.title}</h1>
        <p className="mt-4 text-base text-[#6E6455]">{trip.destination}</p>
        <p className="mt-2 text-sm text-[#6E6455]">{formatDate(trip.startDate)} 〜 {formatDate(trip.endDate)}</p>
        <div className="mt-7 h-1 w-16 rounded-full" style={{ backgroundColor: trip.accentColor }} />
      </header>

      <div className="space-y-8 px-5 py-8 sm:space-y-10 sm:px-12 sm:py-10">
        {dayGroups.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#D8CBB2] px-5 py-8 text-center text-sm text-[#6E6455]">旅程はまだありません</p>
        ) : (
          dayGroups.map((group) => (
            <section key={group.date}>
              <h2 className="mb-4 flex items-center gap-3 text-lg font-medium">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: trip.accentColor }} aria-hidden="true" />
                {formatTripDay(group.date, trip.startDate)}
              </h2>
              <ol className="ml-[5px] space-y-0 border-l border-[#D8CBB2] pl-5">
                {group.items.map((item) => (
                  <li key={item.id} className="relative py-3 first:pt-1 last:pb-1">
                    <span className="absolute -left-[25px] top-[18px] h-2 w-2 rounded-full border border-[#D8CBB2] bg-[#FFFDF7]" aria-hidden="true" />
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <time className="text-sm font-medium text-[#6E6455]">{item.time}</time>
                      <h3 className="font-medium">{item.title}</h3>
                      {item.category && <span className="rounded-full bg-[#F3EEE5] px-2.5 py-0.5 text-xs text-[#6E6455]">{item.category}</span>}
                    </div>
                    {item.place && <p className="mt-1.5 text-sm text-[#6E6455]">{item.place}</p>}
                    {item.memo && <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#6E6455]">{item.memo}</p>}
                  </li>
                ))}
              </ol>
            </section>
          ))
        )}
      </div>

      <footer className="mx-8 mt-2 border-t border-dashed border-[#D8CBB2] py-6 text-center text-xs tracking-widest text-[#8B8173] sm:mx-12">
        はくちず · 旅の記録
      </footer>
    </article>
  );
}
