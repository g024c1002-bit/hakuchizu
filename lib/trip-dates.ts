function parseDate(date: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;

  const [, year, month, day] = match;
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (parsed.getUTCFullYear() !== Number(year) || parsed.getUTCMonth() !== Number(month) - 1 || parsed.getUTCDate() !== Number(day)) return null;
  return parsed;
}

function toDateValue(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function getTripDateOptions(startDate: string, endDate: string) {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (!start || !end || end < start) return start ? [{ date: startDate, dayNumber: 1 }] : [];

  const options: Array<{ date: string; dayNumber: number }> = [];
  for (let dayNumber = 1; ; dayNumber += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + dayNumber - 1);
    if (date > end) break;
    options.push({ date: toDateValue(date), dayNumber });
  }
  return options;
}

export function formatTripDay(date: string, startDate: string): string {
  const parsedDate = parseDate(date);
  const parsedStart = parseDate(startDate);
  if (!parsedDate) return date;

  const dateLabel = `${parsedDate.getUTCMonth() + 1}/${parsedDate.getUTCDate()}`;
  if (!parsedStart) return `期間外（${dateLabel}）`;

  const dayNumber = Math.floor((parsedDate.getTime() - parsedStart.getTime()) / 86_400_000) + 1;
  return dayNumber < 1 ? `期間外（${dateLabel}）` : `${dayNumber}日目（${dateLabel}）`;
}
