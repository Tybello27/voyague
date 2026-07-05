export type TripStatus = "planning" | "booked" | "confirmed" | "completed";

export interface PackingItem {
  id: string;
  label: string;
  category: string;
  packed: boolean;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string; // ISO
}

export interface ItineraryItem {
  id: string;
  day: number;
  time: string;
  title: string;
  note?: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO
  reminder?: string; // ISO date optional
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  country: string;
  cover: string; // image url
  startDate: string; // ISO
  endDate: string; // ISO
  status: TripStatus;
  budget: number;
  travelers: number;
  itinerary: ItineraryItem[];
  packing: PackingItem[];
  expenses: Expense[];
  notes: Note[];
}

export interface AppData {
  version: number;
  userName: string;
  currency: string;
  trips: Trip[];
}
