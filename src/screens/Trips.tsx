import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../store";
import { TripCard } from "../components/TripCard";
import { Button, EmptyState } from "../components/ui";
import { Compass, Plus, Search } from "../components/icons";
import { daysUntil } from "../utils/format";
import { cn } from "../utils/cn";

type Filter = "upcoming" | "past" | "all";
const FILTERS: Filter[] = ["upcoming", "past", "all"];

export function Trips({
  openTrip,
  openNewTrip,
}: {
  openTrip: (id: string) => void;
  openNewTrip: () => void;
}) {
  const { data } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("upcoming");

  const trips = useMemo(() => {
    let list = data.trips;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.destination.toLowerCase().includes(q) ||
          t.country.toLowerCase().includes(q)
      );
    }
    if (filter === "upcoming") list = list.filter((t) => daysUntil(t.endDate) >= 0 && t.status !== "completed");
    else if (filter === "past") list = list.filter((t) => daysUntil(t.endDate) < 0 || t.status === "completed");
    return [...list].sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  }, [data.trips, query, filter]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Trip Planner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{data.trips.length} trips in your journal</p>
        </div>
        <Button className="!px-4" onClick={openNewTrip}>
          <Plus className="h-5 w-5" /> New
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search destinations, countries..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-sky-glow focus:ring-4 focus:ring-sky-200/50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:ring-sky-500/20"
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "relative rounded-full px-5 py-2 text-sm font-bold capitalize transition",
              filter === f ? "text-white" : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
            )}
          >
            {filter === f && (
              <motion.span
                layoutId="filterPill"
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-ocean to-sky-glow"
                transition={{ type: "spring", damping: 24, stiffness: 300 }}
              />
            )}
            {f}
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout">
        {trips.length ? (
          <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {trips.map((t) => (
              <TripCard key={t.id} trip={t} onClick={() => openTrip(t.id)} />
            ))}
          </motion.div>
        ) : (
          <EmptyState
            key="empty"
            icon={<Compass className="h-9 w-9" />}
            title={query ? "No trips found" : "No trips yet"}
            subtitle={query ? "Try a different search or filter." : "Create your first trip and start planning your adventure."}
            action={
              !query && (
                <Button onClick={openNewTrip}>
                  <Plus className="h-5 w-5" /> Plan a trip
                </Button>
              )
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}
