export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  accentColor: string;
  createdAt: string;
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

export type HakuchizuData = {
  trips: Trip[];
  items: ItineraryItem[];
};
