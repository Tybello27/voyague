import type { AppData, Trip } from "../types";

export const COVERS = {
  lisbon:
    "https://images.pexels.com/photos/37460416/pexels-photo-37460416.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  lisbon2:
    "https://images.pexels.com/photos/16021148/pexels-photo-16021148.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  tokyo:
    "https://images.pexels.com/photos/12045314/pexels-photo-12045314.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  tokyo2:
    "https://images.pexels.com/photos/36721377/pexels-photo-36721377.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  bali:
    "https://images.pexels.com/photos/11039532/pexels-photo-11039532.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  bali2:
    "https://images.pexels.com/photos/2088161/pexels-photo-2088161.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  rome:
    "https://images.pexels.com/photos/27541217/pexels-photo-27541217.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  santorini:
    "https://images.pexels.com/photos/28000949/pexels-photo-28000949.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  alps:
    "https://images.pexels.com/photos/37425373/pexels-photo-37425373.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};

export const COVER_CHOICES = Object.values(COVERS);

export const PACKING_CATEGORIES = [
  "Essentials",
  "Clothing",
  "Toiletries",
  "Electronics",
  "Documents",
  "Misc",
];

export const EXPENSE_CATEGORIES = [
  "Flights",
  "Accommodation",
  "Food",
  "Transport",
  "Activities",
  "Shopping",
  "Other",
];

const uid = () => Math.random().toString(36).slice(2, 10);

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}

const seedTrips: Trip[] = [
  {
    id: uid(),
    name: "Lisbon Getaway",
    destination: "Lisbon",
    country: "Portugal",
    cover: COVERS.lisbon,
    startDate: daysFromNow(14),
    endDate: daysFromNow(21),
    status: "confirmed",
    budget: 2400,
    travelers: 2,
    itinerary: [
      { id: uid(), day: 1, time: "10:00", title: "Arrive & check in", note: "Alfama boutique hotel" },
      { id: uid(), day: 1, time: "14:00", title: "Tram 28 tour" },
      { id: uid(), day: 2, time: "09:30", title: "Belém Tower & pastéis" },
      { id: uid(), day: 3, time: "11:00", title: "Day trip to Sintra" },
    ],
    packing: [
      { id: uid(), label: "Passport", category: "Documents", packed: true },
      { id: uid(), label: "Sunglasses", category: "Essentials", packed: true },
      { id: uid(), label: "Camera", category: "Electronics", packed: false },
      { id: uid(), label: "Walking shoes", category: "Clothing", packed: true },
      { id: uid(), label: "Sunscreen", category: "Toiletries", packed: false },
    ],
    expenses: [
      { id: uid(), title: "Flights", category: "Flights", amount: 620, date: daysFromNow(-2) },
      { id: uid(), title: "Hotel 6 nights", category: "Accommodation", amount: 840, date: daysFromNow(-1) },
      { id: uid(), title: "Food budget", category: "Food", amount: 300, date: daysFromNow(0) },
    ],
    notes: [
      {
        id: uid(),
        title: "Restaurant reservations",
        body: "Book Time Out Market for the first night. Try the seafood at Cervejaria Ramiro.",
        createdAt: daysFromNow(-3),
        reminder: daysFromNow(10),
      },
    ],
  },
  {
    id: uid(),
    name: "Tokyo Adventure",
    destination: "Tokyo",
    country: "Japan",
    cover: COVERS.tokyo,
    startDate: daysFromNow(45),
    endDate: daysFromNow(57),
    status: "planning",
    budget: 5200,
    travelers: 1,
    itinerary: [
      { id: uid(), day: 1, time: "12:00", title: "Shibuya crossing" },
      { id: uid(), day: 2, time: "08:00", title: "Tsukiji outer market" },
    ],
    packing: [
      { id: uid(), label: "JR Pass", category: "Documents", packed: false },
      { id: uid(), label: "Portable charger", category: "Electronics", packed: false },
      { id: uid(), label: "Light jacket", category: "Clothing", packed: false },
    ],
    expenses: [
      { id: uid(), title: "Round trip flight", category: "Flights", amount: 1100, date: daysFromNow(-5) },
    ],
    notes: [],
  },
  {
    id: uid(),
    name: "Bali Escape",
    destination: "Bali",
    country: "Indonesia",
    cover: COVERS.bali,
    startDate: daysFromNow(-60),
    endDate: daysFromNow(-50),
    status: "completed",
    budget: 1800,
    travelers: 2,
    itinerary: [{ id: uid(), day: 1, time: "15:00", title: "Ubud rice terraces" }],
    packing: [
      { id: uid(), label: "Swimwear", category: "Clothing", packed: true },
      { id: uid(), label: "Snorkel", category: "Misc", packed: true },
    ],
    expenses: [
      { id: uid(), title: "Villa", category: "Accommodation", amount: 700, date: daysFromNow(-65) },
      { id: uid(), title: "Scooter rental", category: "Transport", amount: 90, date: daysFromNow(-58) },
    ],
    notes: [],
  },
];

export function makeSeedData(): AppData {
  return {
    version: 1,
    userName: "Cipher",
    currency: "USD",
    trips: seedTrips,
  };
}

export { uid };
