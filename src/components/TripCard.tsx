import { motion } from "framer-motion";
import type { Trip } from "../types";
import { StatusBadge } from "./ui";
import { Calendar, Pin, Users } from "./icons";
import { daysUntil, fmtRange, tripDuration } from "../utils/format";

export function TripCard({ trip, onClick }: { trip: Trip; onClick: () => void }) {
  const d = daysUntil(trip.startDate);
  const upcoming = d >= 0 && trip.status !== "completed";
  const packedPct = trip.packing.length
    ? Math.round((trip.packing.filter((p) => p.packed).length / trip.packing.length) * 100)
    : 0;

  return (
    <motion.button
      layout
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card group w-full overflow-hidden rounded-3xl text-left"
    >
      <div className="relative h-40 overflow-hidden">
        <img
          src={trip.cover}
          alt={trip.destination}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-deep/80 via-ocean-deep/10 to-transparent" />
        <div className="absolute right-3 top-3">
          <StatusBadge status={trip.status} />
        </div>
        {upcoming && (
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ocean backdrop-blur dark:bg-ocean-deep/70 dark:text-sky-200">
            {d === 0 ? "Today!" : d === 1 ? "Tomorrow" : `in ${d} days`}
          </div>
        )}
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="font-display text-lg font-extrabold drop-shadow-sm">{trip.name}</h3>
          <div className="flex items-center gap-1 text-sm text-white/90">
            <Pin className="h-3.5 w-3.5" />
            {trip.destination}
            {trip.country && `, ${trip.country}`}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Calendar className="h-4 w-4 text-sky-glow" />
          {fmtRange(trip.startDate, trip.endDate)}
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4 text-sunset" />
            {trip.travelers}
          </span>
          <span>{tripDuration(trip.startDate, trip.endDate)}d</span>
        </div>
      </div>
      {trip.packing.length > 0 && (
        <div className="px-4 pb-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-glow to-sunset"
              style={{ width: `${packedPct}%` }}
            />
          </div>
        </div>
      )}
    </motion.button>
  );
}
