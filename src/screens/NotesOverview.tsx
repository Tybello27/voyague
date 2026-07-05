import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "../store";
import { EmptyState } from "../components/ui";
import { Clock, Note as NoteIcon, Search } from "../components/icons";
import { fmtDate } from "../utils/format";

export function NotesOverview({ openTrip }: { openTrip: (id: string) => void }) {
  const { data } = useStore();
  const [q, setQ] = useState("");

  const notes = useMemo(() => {
    const all = data.trips.flatMap((t) => t.notes.map((n) => ({ ...n, tripName: t.name, tripId: t.id, cover: t.cover })));
    const filtered = q.trim()
      ? all.filter((n) => (n.title + n.body + n.tripName).toLowerCase().includes(q.toLowerCase()))
      : all;
    return filtered.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [data.trips, q]);

  const reminders = notes.filter((n) => n.reminder && new Date(n.reminder) >= new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Notes & Reminders</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Everything you need to remember</p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search notes..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-sky-glow focus:ring-4 focus:ring-sky-200/50 dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
      </div>

      {reminders.length > 0 && (
        <div className="rounded-3xl bg-gradient-to-br from-sunset to-orange-500 p-5 text-white shadow-lg shadow-orange-500/20">
          <div className="mb-2 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            <p className="font-bold">Upcoming reminders</p>
          </div>
          <div className="space-y-2">
            {reminders.slice(0, 3).map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm">
                <span className="truncate font-semibold">{n.title}</span>
                <span className="shrink-0 text-xs text-white/90">{fmtDate(n.reminder!)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {notes.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((n) => (
            <motion.button
              key={n.id}
              layout
              onClick={() => openTrip(n.tripId)}
              className="card rounded-2xl p-4 text-left"
            >
              <div className="mb-1 flex items-center gap-2">
                <img src={n.cover} alt="" className="h-6 w-6 rounded-md object-cover" />
                <span className="text-xs font-semibold text-sunset">{n.tripName}</span>
              </div>
              <h4 className="font-bold text-slate-800 dark:text-white">{n.title}</h4>
              {n.body && <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-slate-500 dark:text-slate-400">{n.body}</p>}
              {n.reminder && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sunset/10 px-2.5 py-1 text-xs font-semibold text-sunset">
                  <Clock className="h-3.5 w-3.5" /> {fmtDate(n.reminder)}
                </div>
              )}
            </motion.button>
          ))}
        </div>
      ) : (
        <EmptyState icon={<NoteIcon className="h-9 w-9" />} title={q ? "No notes found" : "No notes yet"} subtitle="Open a trip to add notes and reminders." />
      )}
    </div>
  );
}
