import type { Candidate, ItineraryCategory, Trip, WishCategory, WishPlace } from "./types";

export function normalizeLocation(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function destinationMatchesArea(destination: string, area: string) {
  const normalizedDestination = normalizeLocation(destination);
  const normalizedArea = normalizeLocation(area);
  return Boolean(normalizedDestination && normalizedArea)
    && (normalizedDestination.includes(normalizedArea) || normalizedArea.includes(normalizedDestination));
}

export function mapWishCategory(category: WishCategory): ItineraryCategory {
  if (category === "カフェ") return "食事";
  return category;
}

export function candidateFromWish(wish: WishPlace, trip: Trip): Candidate {
  return {
    id: crypto.randomUUID(),
    tripId: trip.id,
    wishId: wish.id,
    title: wish.name,
    place: wish.area || undefined,
    memo: wish.memo,
    category: mapWishCategory(wish.category),
    createdAt: new Date().toISOString(),
  };
}
