import type { Candidate, HakuchizuData, ItineraryItem, Trip, WishPlace } from "./types";

export const STORAGE_KEY = "hakuchizu:v1";

const EMPTY_DATA: HakuchizuData = { trips: [], items: [], wishes: [], candidates: [] };

export function loadData(): HakuchizuData {
  if (typeof window === "undefined") return EMPTY_DATA;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return EMPTY_DATA;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return EMPTY_DATA;
    const data = parsed as Partial<HakuchizuData>;
    return {
      ...data,
      trips: Array.isArray(data.trips) ? data.trips : [],
      items: Array.isArray(data.items) ? data.items : [],
      wishes: Array.isArray(data.wishes) ? data.wishes : [],
      candidates: Array.isArray(data.candidates) ? data.candidates : [],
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

export function updateItem(item: ItineraryItem): HakuchizuData {
  const data = loadData();
  const next = {
    ...data,
    items: data.items.map((current) => (current.id === item.id ? item : current)),
  };
  saveData(next);
  return next;
}

export function deleteItem(itemId: string): HakuchizuData {
  const data = loadData();
  const next = { ...data, items: data.items.filter((item) => item.id !== itemId) };
  saveData(next);
  return next;
}

export function deleteTrip(tripId: string): HakuchizuData {
  const data = loadData();
  const next = {
    ...data,
    trips: data.trips.filter((trip) => trip.id !== tripId),
    items: data.items.filter((item) => item.tripId !== tripId),
    candidates: data.candidates.filter((candidate) => candidate.tripId !== tripId),
  };
  saveData(next);
  return next;
}

export function addWish(wish: WishPlace): HakuchizuData {
  const data = loadData();
  const next = { ...data, wishes: [wish, ...data.wishes] };
  saveData(next);
  return next;
}

export function updateWish(wish: WishPlace): HakuchizuData {
  const data = loadData();
  const next = {
    ...data,
    wishes: data.wishes.map((current) => (current.id === wish.id ? wish : current)),
  };
  saveData(next);
  return next;
}

export function deleteWish(wishId: string): HakuchizuData {
  const data = loadData();
  const next = { ...data, wishes: data.wishes.filter((wish) => wish.id !== wishId) };
  saveData(next);
  return next;
}

export function addCandidate(candidate: Candidate): HakuchizuData {
  const data = loadData();
  const next = { ...data, candidates: [...data.candidates, candidate] };
  saveData(next);
  return next;
}

export function deleteCandidate(candidateId: string): HakuchizuData {
  const data = loadData();
  const next = { ...data, candidates: data.candidates.filter((candidate) => candidate.id !== candidateId) };
  saveData(next);
  return next;
}
