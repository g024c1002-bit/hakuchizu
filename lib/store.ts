import type { Candidate, HakuchizuData, ItineraryItem, Trip, WishPlace } from "./types";
import { candidateFromWish, destinationMatchesArea } from "./wish-matching";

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
      trips: Array.isArray(data.trips) ? data.trips.map((trip) => ({
        ...trip,
        autoCandidateWishIds: Array.isArray(trip.autoCandidateWishIds) ? trip.autoCandidateWishIds : [],
      })) : [],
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
  const existingAutoCandidateIds = new Set(trip.autoCandidateWishIds ?? []);
  const autoCandidates = data.wishes.filter((wish) => {
    if (wish.visited || existingAutoCandidateIds.has(wish.id) || !destinationMatchesArea(trip.destination, wish.area)) return false;
    return !isWishAlreadyIncluded(data, trip.id, wish);
  }).map((wish) => candidateFromWish(wish, trip));
  const savedTrip = {
    ...trip,
    autoCandidateWishIds: [...new Set([...existingAutoCandidateIds, ...autoCandidates.flatMap((candidate) => candidate.wishId ? [candidate.wishId] : [])])],
  };
  const next = {
    ...data,
    trips: [savedTrip, ...data.trips],
    candidates: [...data.candidates, ...autoCandidates],
  };
  saveData(next);
  return next;
}

export function updateTrip(trip: Trip): HakuchizuData {
  const data = loadData();
  const current = data.trips.find((item) => item.id === trip.id);
  if (!current) return data;

  const updatedTrip: Trip = {
    ...trip,
    id: current.id,
    createdAt: current.createdAt,
    autoCandidateWishIds: current.autoCandidateWishIds ?? [],
  };
  const next = {
    ...data,
    trips: data.trips.map((item) => item.id === current.id ? updatedTrip : item),
  };
  saveData(next);
  return trip.destination === current.destination ? next : ensureAutoCandidatesForTrip(trip.id);
}

function isWishAlreadyIncluded(data: HakuchizuData, tripId: string, wish: WishPlace) {
  const wishName = wish.name.trim();
  const candidateExists = data.candidates.some((candidate) =>
    candidate.tripId === tripId && (candidate.wishId === wish.id || (!candidate.wishId && candidate.title.trim() === wishName)),
  );
  const itemExists = data.items.some((item) => {
    if (item.tripId !== tripId) return false;
    const wishId = (item as ItineraryItem & { wishId?: string }).wishId;
    return wishId === wish.id || (!wishId && item.title.trim() === wishName);
  });
  return candidateExists || itemExists;
}

export function ensureAutoCandidatesForTrip(tripId: string): HakuchizuData {
  const data = loadData();
  const trip = data.trips.find((item) => item.id === tripId);
  if (!trip) return data;

  const alreadyAddedIds = new Set(trip.autoCandidateWishIds ?? []);
  const autoCandidates = data.wishes.filter((wish) => {
    if (wish.visited || alreadyAddedIds.has(wish.id) || !destinationMatchesArea(trip.destination, wish.area)) return false;
    return !isWishAlreadyIncluded(data, trip.id, wish);
  }).map((wish) => candidateFromWish(wish, trip));

  if (autoCandidates.length === 0) return data;

  const updatedTrip = {
    ...trip,
    autoCandidateWishIds: [...new Set([
      ...alreadyAddedIds,
      ...autoCandidates.flatMap((candidate) => candidate.wishId ? [candidate.wishId] : []),
    ])],
  };
  const next = {
    ...data,
    trips: data.trips.map((item) => item.id === tripId ? updatedTrip : item),
    candidates: [...data.candidates, ...autoCandidates],
  };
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
  const candidate = data.candidates.find((item) => item.id === candidateId);
  const matchedWishId = candidate ? getWishIdForCandidate(candidate, data.wishes) : undefined;
  const trips = candidate && matchedWishId
    ? data.trips.map((trip) => trip.id !== candidate.tripId ? trip : {
      ...trip,
      autoCandidateWishIds: [...new Set([...(trip.autoCandidateWishIds ?? []), matchedWishId])],
    })
    : data.trips;
  const next = {
    ...data,
    trips,
    candidates: data.candidates.filter((item) => item.id !== candidateId),
  };
  saveData(next);
  return next;
}

export function convertCandidateToItem(candidateId: string, item: ItineraryItem): HakuchizuData {
  const data = loadData();
  const candidate = data.candidates.find((entry) => entry.id === candidateId);
  if (!candidate || candidate.tripId !== item.tripId) return data;

  const wishId = getWishIdForCandidate(candidate, data.wishes);
  const trips = wishId
    ? data.trips.map((trip) => trip.id !== candidate.tripId ? trip : {
      ...trip,
      autoCandidateWishIds: [...new Set([...(trip.autoCandidateWishIds ?? []), wishId])],
    })
    : data.trips;
  const next = {
    ...data,
    trips,
    items: [...data.items, item],
    candidates: data.candidates.filter((entry) => entry.id !== candidateId),
  };
  saveData(next);
  return next;
}

function getWishIdForCandidate(candidate: Candidate, wishes: WishPlace[]) {
  return candidate.wishId ?? wishes.find((wish) =>
    wish.name.trim() === candidate.title.trim()
      && (!candidate.place || wish.area.trim() === candidate.place.trim()),
  )?.id;
}
