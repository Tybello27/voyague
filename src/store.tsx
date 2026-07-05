import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AppData, Expense, Note, PackingItem, Trip } from "./types";
import { makeSeedData, uid } from "./data/seed";

const STORAGE_KEY = "voyago.data.v1";

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed && Array.isArray(parsed.trips)) return parsed;
    }
  } catch {
    /* ignore */
  }
  return makeSeedData();
}

interface Store {
  data: AppData;
  setUserName: (name: string) => void;
  setCurrency: (c: string) => void;
  addTrip: (t: Omit<Trip, "id" | "itinerary" | "packing" | "expenses" | "notes"> & Partial<Trip>) => string;
  updateTrip: (id: string, patch: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  addPacking: (tripId: string, item: Omit<PackingItem, "id" | "packed">) => void;
  togglePacking: (tripId: string, itemId: string) => void;
  deletePacking: (tripId: string, itemId: string) => void;
  addExpense: (tripId: string, e: Omit<Expense, "id">) => void;
  deleteExpense: (tripId: string, id: string) => void;
  addNote: (tripId: string, n: Omit<Note, "id" | "createdAt">) => void;
  updateNote: (tripId: string, id: string, patch: Partial<Note>) => void;
  deleteNote: (tripId: string, id: string) => void;
  addItinerary: (tripId: string, item: { day: number; time: string; title: string; note?: string }) => void;
  deleteItinerary: (tripId: string, id: string) => void;
  resetData: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data]);

  const mutTrip = useCallback((id: string, fn: (t: Trip) => Trip) => {
    setData((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id ? fn(t) : t)) }));
  }, []);

  const store = useMemo<Store>(
    () => ({
      data,
      setUserName: (name) => setData((d) => ({ ...d, userName: name })),
      setCurrency: (c) => setData((d) => ({ ...d, currency: c })),
      addTrip: (t) => {
        const id = uid();
        const trip: Trip = {
          itinerary: [],
          packing: [],
          expenses: [],
          notes: [],
          ...t,
          id,
        } as Trip;
        setData((d) => ({ ...d, trips: [trip, ...d.trips] }));
        return id;
      },
      updateTrip: (id, patch) => mutTrip(id, (t) => ({ ...t, ...patch })),
      deleteTrip: (id) => setData((d) => ({ ...d, trips: d.trips.filter((t) => t.id !== id) })),
      addPacking: (tripId, item) =>
        mutTrip(tripId, (t) => ({
          ...t,
          packing: [...t.packing, { ...item, id: uid(), packed: false }],
        })),
      togglePacking: (tripId, itemId) =>
        mutTrip(tripId, (t) => ({
          ...t,
          packing: t.packing.map((p) => (p.id === itemId ? { ...p, packed: !p.packed } : p)),
        })),
      deletePacking: (tripId, itemId) =>
        mutTrip(tripId, (t) => ({ ...t, packing: t.packing.filter((p) => p.id !== itemId) })),
      addExpense: (tripId, e) =>
        mutTrip(tripId, (t) => ({ ...t, expenses: [{ ...e, id: uid() }, ...t.expenses] })),
      deleteExpense: (tripId, id) =>
        mutTrip(tripId, (t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== id) })),
      addNote: (tripId, n) =>
        mutTrip(tripId, (t) => ({
          ...t,
          notes: [{ ...n, id: uid(), createdAt: new Date().toISOString() }, ...t.notes],
        })),
      updateNote: (tripId, id, patch) =>
        mutTrip(tripId, (t) => ({
          ...t,
          notes: t.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),
      deleteNote: (tripId, id) =>
        mutTrip(tripId, (t) => ({ ...t, notes: t.notes.filter((n) => n.id !== id) })),
      addItinerary: (tripId, item) =>
        mutTrip(tripId, (t) => ({
          ...t,
          itinerary: [...t.itinerary, { ...item, id: uid() }].sort(
            (a, b) => a.day - b.day || a.time.localeCompare(b.time)
          ),
        })),
      deleteItinerary: (tripId, id) =>
        mutTrip(tripId, (t) => ({ ...t, itinerary: t.itinerary.filter((i) => i.id !== id) })),
      resetData: () => setData(makeSeedData()),
    }),
    [data, mutTrip]
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
