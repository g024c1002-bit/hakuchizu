export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  accentColor: string;
  createdAt: string;
  autoCandidateWishIds?: string[];
};

export type ItineraryCategory = "移動" | "観光" | "食事" | "宿泊" | "その他";

export type ItineraryItem = {
  id: string;
  tripId: string;
  date: string;
  time: string;
  title: string;
  place?: string;
  memo?: string;
  category?: ItineraryCategory;
};

export type Candidate = {
  id: string;
  tripId: string;
  wishId?: string;
  title: string;
  place?: string;
  memo?: string;
  category?: ItineraryCategory;
  createdAt: string;
};

export type WishCategory = "観光" | "食事" | "カフェ" | "宿泊" | "その他";

export type WishPlace = {
  id: string;
  name: string;
  area: string;
  category: WishCategory;
  memo?: string;
  visited: boolean;
  createdAt: string;
  updatedAt: string;
};

export type HakuchizuData = {
  trips: Trip[];
  items: ItineraryItem[];
  wishes: WishPlace[];
  candidates: Candidate[];
};
