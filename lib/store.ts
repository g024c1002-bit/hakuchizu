import type { HakuchizuData, ItineraryItem, Trip } from "./types";

export const STORAGE_KEY = "hakuchizu:v1";

const EMPTY_DATA: HakuchizuData = { trips: [], items: [] };

export function loadData(): HakuchizuData {
  if (typeof window === "undefined") return EMPTY_DATA;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return EMPTY_DATA;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return EMPTY_DATA;
    const data = parsed as Partial<HakuchizuData>;
    return {
      trips: Array.isArray(data.trips) ? data.trips : [],
      items: Array.isArray(data.items) ? data.items : [],
    };
  } catch {
    return EMPTY_DATA;
  }
}

export function saveData(data: HakuchizuData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addTrip(trip: Trip): HakuchizuData {
  const data = loadData();
  const next = { ...data, trips: [trip, ...data.trips] };
  saveData(next);
  return next;
}

export function addItem(item: ItineraryItem): HakuchizuData {
  const data = loadData();
  const next = { ...data, items: [...data.items, item] };
  saveData(next);
  return next;
}
