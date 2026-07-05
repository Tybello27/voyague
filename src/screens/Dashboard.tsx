import { motion } from "framer-motion";
import { useStore } from "../store";
import { greeting, money, daysUntil, fmtRange } from "../utils/format";
import { TripCard } from "../components/TripCard";
import { EmptyState, ProgressRing } from "../components/ui";
import { Bag, Bell, Compass, Note, Plane, Plus, Wallet } from "../components/icons";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function Dashboard({
  openTrip,
  openNewTrip,
  openAddExpense,
  openNewNote,
  goToTrips,
}: {
  openTrip: (id: string) => void;
  openNewTrip: () => void;
  openAddExpense: () => void;
  openNewNote: () => void;
  goToTrips: () => void;
}) {
  const { data } = useStore();
  const trips = data.trips;

  const upcoming = trips
    .filter((t) => daysUntil(t.startDate) >= 0 && t.status !== "completed")
    .sort((a, b) => daysUntil(a.startDate) - daysUntil(b.startDate));

  const totalBudget = trips.reduce((s, t) => s + t.budget, 0);
  const totalSpent = trips.reduce((s, t) => s + t.expenses.reduce((x, e) => x + e.amount, 0), 0);
  const allPacking = trips.flatMap((t) => t.packing);
  const packedPct = allPacking.length
    ? Math.round((allPacking.filter((p) => p.packed).length / allPacking.length) * 100)
    : 0;

  const recent = trips
    .flatMap((t) =>
      [
        ...t.expenses.map((e) => ({
          kind: "expense" as const,
          date: e.date,
          text: `${e.title} · ${money(e.amount, data.currency)}`,
          trip: t.name,
        })),
        ...t.notes.map((n) => ({ kind: "note" as const, date: n.createdAt, text: n.title, trip: t.name })),
      ]
    )
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  const nextTrip = upcoming[0];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      {/* Hero header */}
      <motion.div
        variants={item}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ocean via-ocean-deep to-[#04101f] p-6 text-white shadow-xl shadow-ocean/20"
      >
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-sky-glow/25 blur-2xl" />
        <div className="absolute -bottom-12 -left-6 h-40 w-40 rounded-full bg-sunset/20 blur-2xl" />
        <Plane className="absolute right-5 top-6 h-8 w-8 text-white/30 animate-float" />
        <div className="relative">
          <p className="text-sm font-medium text-sky-100/80">{greeting()},</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            {data.userName} <span className="align-middle">✈️</span>
          </h1>
          <p className="mt-1 text-sm text-sky-100/70">Ready for your next adventure?</p>

          {nextTrip ? (
            <button
              onClick={() => openTrip(nextTrip.id)}
              className="mt-5 flex w-full items-center gap-3 rounded-2xl bg-white/10 p-3 text-left backdrop-blur transition hover:bg-white/15"
            >
              <img src={nextTrip.cover} alt="" className="h-12 w-12 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sunset-soft">
                  Next up · in {daysUntil(nextTrip.startDate)} days
                </p>
                <p className="truncate font-bold">{nextTrip.name}</p>
                <p className="truncate text-xs text-sky-100/70">{fmtRange(nextTrip.startDate, nextTrip.endDate)}</p>
              </div>
            </button>
          ) : (
            <button
              onClick={openNewTrip}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 p-3 font-semibold backdrop-blur transition hover:bg-white/15"
            >
              <Plus className="h-5 w-5" /> Plan your first trip
            </button>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        <StatCard icon={<Compass className="h-5 w-5" />} label="Total trips" value={String(trips.length)} tint="sky" />
        <StatCard icon={<Plane className="h-5 w-5" />} label="Upcoming" value={String(upcoming.length)} tint="sunset" />
        <StatCard
          icon={<Wallet className="h-5 w-5" />}
          label="Budget"
          value={money(totalBudget, data.currency)}
          tint="sky"
          sub={`${money(totalSpent, data.currency)} spent`}
        />
        <div className="card flex items-center gap-3 rounded-3xl p-4">
          <ProgressRing value={packedPct} size={62} stroke={7} label={<span className="text-sm">{packedPct}%</span>} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Packing</p>
            <p className="font-display text-lg font-bold text-slate-800 dark:text-white">
              {allPacking.filter((p) => p.packed).length}/{allPacking.length}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <QuickAction icon={<Plus className="h-6 w-6" />} label="Plan trip" onClick={openNewTrip} />
        <QuickAction icon={<Wallet className="h-6 w-6" />} label="Add expense" onClick={openAddExpense} />
        <QuickAction icon={<Note className="h-6 w-6" />} label="New note" onClick={openNewNote} />
      </motion.div>

      {/* Upcoming trips */}
      <motion.div variants={item} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-800 dark:text-white">Upcoming trips</h2>
          <button onClick={goToTrips} className="text-sm font-semibold text-sunset">
            See all
          </button>
        </div>
        {upcoming.length ? (
          <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 no-scrollbar">
            {upcoming.map((t) => (
              <div key={t.id} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
                <TripCard trip={t} onClick={() => openTrip(t.id)} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bag className="h-9 w-9" />}
            title="No upcoming trips"
            subtitle="Start planning your next escape and it will show up here."
          />
        )}
      </motion.div>

      {/* Recent activity */}
      <motion.div variants={item} className="card space-y-1 rounded-3xl p-5">
        <div className="mb-2 flex items-center gap-2">
          <Bell className="h-5 w-5 text-sky-glow" />
          <h2 className="font-display text-lg font-bold text-slate-800 dark:text-white">Recent activity</h2>
        </div>
        {recent.length ? (
          recent.map((r, i) => (
            <div
              key={i}
              className="flex items-center gap-3 border-b border-slate-500/5 py-2.5 last:border-0"
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-full ${
                  r.kind === "expense" ? "bg-sunset/10 text-sunset" : "bg-sky-glow/10 text-ocean dark:text-sky-300"
                }`}
              >
                {r.kind === "expense" ? <Wallet className="h-4 w-4" /> : <Note className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">{r.text}</p>
                <p className="text-xs text-slate-400">{r.trip}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-center text-sm text-slate-400">No activity yet — add an expense or note.</p>
        )}
      </motion.div>
    </motion.div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tint: "sky" | "sunset";
}) {
  return (
    <div className="card rounded-3xl p-4">
      <div
        className={`mb-2 grid h-10 w-10 place-items-center rounded-2xl ${
          tint === "sky"
            ? "bg-sky-glow/15 text-ocean dark:text-sky-300"
            : "bg-sunset/15 text-sunset"
        }`}
      >
        {icon}
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="font-display text-xl font-extrabold text-slate-800 dark:text-white">{value}</p>
      {sub && <p className="text-[11px] font-medium text-slate-400">{sub}</p>}
    </div>
  );
}

function QuickAction({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="card flex flex-col items-center gap-2 rounded-3xl py-4 text-slate-700 dark:text-slate-200"
    >
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-glow/20 to-sunset/20 text-ocean dark:text-sky-300">
        {icon}
      </span>
      <span className="text-xs font-bold">{label}</span>
    </motion.button>
  );
}
