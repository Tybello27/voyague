import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../store";
import type { Note, Trip } from "../types";
import { Button, EmptyState, Field, Input, Modal, ProgressRing, Select, StatusBadge, Textarea } from "../components/ui";
import {
  Bag,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  Edit,
  Note as NoteIcon,
  Plus,
  Pin,
  Trash,
  Users,
  Wallet,
} from "../components/icons";
import { EXPENSE_CATEGORIES, PACKING_CATEGORIES } from "../data/seed";
import { fmtDate, fmtRange, money, tripDuration } from "../utils/format";
import { cn } from "../utils/cn";

type Tab = "itinerary" | "packing" | "budget" | "notes";
const TABS: { id: Tab; label: string }[] = [
  { id: "itinerary", label: "Itinerary" },
  { id: "packing", label: "Packing" },
  { id: "budget", label: "Budget" },
  { id: "notes", label: "Notes" },
];

export function TripDetail({
  trip,
  onBack,
  onEdit,
}: {
  trip: Trip;
  onBack: () => void;
  onEdit: () => void;
}) {
  const { deleteTrip } = useStore();
  const [tab, setTab] = useState<Tab>("itinerary");
  const [confirmDel, setConfirmDel] = useState(false);

  const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
  const packed = trip.packing.filter((p) => p.packed).length;

  return (
    <div className="space-y-5">
      {/* Cover header */}
      <div className="relative -mx-4 -mt-2 h-56 overflow-hidden sm:mx-0 sm:rounded-3xl">
        <img src={trip.cover} alt={trip.destination} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-deep/90 via-ocean-deep/25 to-ocean-deep/30" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            onClick={onBack}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30"
            >
              <Edit className="h-5 w-5" />
            </button>
            <button
              onClick={() => setConfirmDel(true)}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-red-500/60"
            >
              <Trash className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
          <StatusBadge status={trip.status} />
          <h1 className="mt-2 font-display text-3xl font-extrabold drop-shadow">{trip.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
            <span className="flex items-center gap-1">
              <Pin className="h-4 w-4" /> {trip.destination}
              {trip.country && `, ${trip.country}`}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" /> {fmtRange(trip.startDate, trip.endDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <MiniStat icon={<Clock className="h-4 w-4" />} label="Duration" value={`${tripDuration(trip.startDate, trip.endDate)} days`} />
        <MiniStat icon={<Users className="h-4 w-4" />} label="Travelers" value={String(trip.travelers)} />
        <MiniStat icon={<Wallet className="h-4 w-4" />} label="Budget" value={money(trip.budget)} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-2xl bg-slate-500/5 p-1 dark:bg-white/5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative flex-1 rounded-xl py-2.5 text-sm font-bold transition",
              tab === t.id ? "text-white" : "text-slate-500 dark:text-slate-400"
            )}
          >
            {tab === t.id && (
              <motion.span
                layoutId="tripTab"
                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-ocean to-sky-glow"
                transition={{ type: "spring", damping: 24, stiffness: 300 }}
              />
            )}
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "itinerary" && <ItineraryTab trip={trip} />}
          {tab === "packing" && <PackingTab trip={trip} packed={packed} />}
          {tab === "budget" && <BudgetTab trip={trip} spent={spent} />}
          {tab === "notes" && <NotesTab trip={trip} />}
        </motion.div>
      </AnimatePresence>

      <Modal open={confirmDel} onClose={() => setConfirmDel(false)} title="Delete trip?">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This will permanently remove <b className="text-slate-700 dark:text-slate-200">{trip.name}</b> and all its
          data. This can't be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmDel(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              deleteTrip(trip.id);
              onBack();
            }}
          >
            <Trash className="h-4 w-4" /> Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card rounded-2xl p-3 text-center">
      <div className="mx-auto mb-1 grid h-8 w-8 place-items-center rounded-xl bg-sky-glow/15 text-ocean dark:text-sky-300">
        {icon}
      </div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="text-sm font-bold text-slate-800 dark:text-white">{value}</p>
    </div>
  );
}

/* -------------------- Itinerary -------------------- */
function ItineraryTab({ trip }: { trip: Trip }) {
  const { addItinerary, deleteItinerary } = useStore();
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState("1");
  const [time, setTime] = useState("09:00");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");

  const days = useMemo(() => {
    const grouped: Record<number, typeof trip.itinerary> = {};
    for (const it of trip.itinerary) (grouped[it.day] ??= []).push(it);
    return Object.entries(grouped)
      .map(([d, items]) => ({ day: Number(d), items }))
      .sort((a, b) => a.day - b.day);
  }, [trip.itinerary]);

  const submit = () => {
    if (!title.trim()) return;
    addItinerary(trip.id, { day: Number(day) || 1, time, title: title.trim(), note: note.trim() || undefined });
    setTitle("");
    setNote("");
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <Button className="w-full" onClick={() => setOpen(true)}>
        <Plus className="h-5 w-5" /> Add activity
      </Button>
      {days.length ? (
        <div className="space-y-5">
          {days.map(({ day, items }) => (
            <div key={day}>
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-ocean to-sky-glow text-xs font-bold text-white">
                  {day}
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Day {day}</span>
              </div>
              <div className="relative space-y-3 border-l-2 border-dashed border-sky-glow/30 pl-5">
                {items.map((it) => (
                  <div key={it.id} className="relative">
                    <span className="absolute -left-[27px] top-2 h-3 w-3 rounded-full bg-sunset ring-4 ring-sunset/20" />
                    <div className="card flex items-start justify-between gap-2 rounded-2xl p-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-sky-glow/15 px-2 py-0.5 text-xs font-bold text-ocean dark:text-sky-300">
                            {it.time}
                          </span>
                          <p className="font-semibold text-slate-800 dark:text-white">{it.title}</p>
                        </div>
                        {it.note && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{it.note}</p>}
                      </div>
                      <button
                        onClick={() => deleteItinerary(trip.id, it.id)}
                        className="text-slate-300 transition hover:text-red-500"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Calendar className="h-9 w-9" />} title="No plans yet" subtitle="Add activities to build your day-by-day itinerary." />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add activity">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Day">
              <Input type="number" min="1" value={day} onChange={(e) => setDay(e.target.value)} />
            </Field>
            <Field label="Time">
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </Field>
          </div>
          <Field label="Activity">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Visit the old town" />
          </Field>
          <Field label="Note (optional)">
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Details..." />
          </Field>
          <Button className="w-full" onClick={submit}>
            Add to itinerary
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* -------------------- Packing -------------------- */
function PackingTab({ trip, packed }: { trip: Trip; packed: number }) {
  const { addPacking, togglePacking, deletePacking } = useStore();
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState(PACKING_CATEGORIES[0]);
  const total = trip.packing.length;
  const pct = total ? Math.round((packed / total) * 100) : 0;

  const grouped = useMemo(() => {
    const g: Record<string, typeof trip.packing> = {};
    for (const it of trip.packing) (g[it.category] ??= []).push(it);
    return PACKING_CATEGORIES.filter((c) => g[c]?.length).map((c) => ({ category: c, items: g[c] }));
  }, [trip.packing]);

  const add = () => {
    if (!label.trim()) return;
    addPacking(trip.id, { label: label.trim(), category });
    setLabel("");
  };

  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-4 rounded-3xl p-5">
        <ProgressRing value={pct} size={96} stroke={9} label={<span>{packed}</span>} sub={`of ${total}`} />
        <div className="flex-1">
          <p className="font-display text-lg font-bold text-slate-800 dark:text-white">{pct}% packed</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {total - packed === 0 ? "All set — you're ready to go! 🎒" : `${total - packed} items to go`}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-sky-glow to-sunset"
              animate={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="card flex gap-2 rounded-2xl p-2">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add an item..."
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-800 outline-none dark:text-white placeholder:text-slate-400"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-slate-500/5 px-2 text-xs font-semibold text-slate-600 outline-none dark:bg-white/5 dark:text-slate-300"
        >
          {PACKING_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Button className="!px-3 !py-2" onClick={add}>
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {grouped.length ? (
        grouped.map(({ category, items }) => (
          <div key={category}>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{category}</p>
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.id} className="card flex items-center gap-3 rounded-2xl p-3">
                  <button
                    onClick={() => togglePacking(trip.id, it.id)}
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition",
                      it.packed
                        ? "border-sunset bg-sunset text-white"
                        : "border-slate-300 dark:border-white/20"
                    )}
                  >
                    {it.packed && <Check className="h-4 w-4" />}
                  </button>
                  <span
                    className={cn(
                      "flex-1 text-sm font-medium",
                      it.packed ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"
                    )}
                  >
                    {it.label}
                  </span>
                  <button onClick={() => deletePacking(trip.id, it.id)} className="text-slate-300 hover:text-red-500">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <EmptyState icon={<Bag className="h-9 w-9" />} title="Nothing packed yet" subtitle="Add items above to build your packing checklist." />
      )}
    </div>
  );
}

/* -------------------- Budget -------------------- */
function BudgetTab({ trip, spent }: { trip: Trip; spent: number }) {
  const { addExpense, deleteExpense } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);

  const remaining = trip.budget - spent;
  const pct = trip.budget ? Math.min(100, Math.round((spent / trip.budget) * 100)) : 0;

  const byCat = useMemo(() => {
    const m: Record<string, number> = {};
    for (const e of trip.expenses) m[e.category] = (m[e.category] || 0) + e.amount;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [trip.expenses]);

  const add = () => {
    if (!title.trim() || !amount) return;
    addExpense(trip.id, {
      title: title.trim(),
      amount: Number(amount) || 0,
      category,
      date: new Date().toISOString(),
    });
    setTitle("");
    setAmount("");
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-br from-ocean to-sky-glow p-5 text-white">
          <p className="text-sm text-sky-50/80">Spent so far</p>
          <p className="font-display text-3xl font-extrabold">{money(spent)}</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25">
            <motion.div className="h-full rounded-full bg-white" animate={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs font-semibold text-sky-50/90">
            <span>{pct}% of {money(trip.budget)}</span>
            <span className={remaining < 0 ? "text-orange-200" : ""}>
              {remaining < 0 ? `${money(-remaining)} over` : `${money(remaining)} left`}
            </span>
          </div>
        </div>
      </div>

      <Button className="w-full" onClick={() => setOpen(true)}>
        <Plus className="h-5 w-5" /> Add expense
      </Button>

      {byCat.length > 0 && (
        <div className="card space-y-3 rounded-3xl p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">By category</p>
          {byCat.map(([cat, amt]) => (
            <div key={cat}>
              <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600 dark:text-slate-300">
                <span>{cat}</span>
                <span>{money(amt)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-glow to-sunset"
                  style={{ width: `${spent ? (amt / spent) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {trip.expenses.length ? (
        <div className="space-y-2">
          {trip.expenses.map((e) => (
            <div key={e.id} className="card flex items-center gap-3 rounded-2xl p-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sunset/10 text-sunset">
                <Wallet className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-800 dark:text-white">{e.title}</p>
                <p className="text-xs text-slate-400">{e.category} · {fmtDate(e.date)}</p>
              </div>
              <span className="font-bold text-slate-800 dark:text-white">{money(e.amount)}</span>
              <button onClick={() => deleteExpense(trip.id, e.id)} className="text-slate-300 hover:text-red-500">
                <Trash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Wallet className="h-9 w-9" />} title="No expenses yet" subtitle="Track your spending to stay within budget." />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add expense">
        <div className="space-y-4">
          <Field label="Description">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dinner at the marina" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount">
              <Input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
            </Field>
            <Field label="Category">
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Button className="w-full" onClick={add}>
            Add expense
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* -------------------- Notes -------------------- */
function NotesTab({ trip }: { trip: Trip }) {
  const { addNote, updateNote, deleteNote } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reminder, setReminder] = useState("");

  const start = (n?: Note) => {
    setEditing(n ?? null);
    setTitle(n?.title ?? "");
    setBody(n?.body ?? "");
    setReminder(n?.reminder ? n.reminder.slice(0, 10) : "");
    setOpen(true);
  };

  const save = () => {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      body: body.trim(),
      reminder: reminder ? new Date(reminder).toISOString() : undefined,
    };
    if (editing) updateNote(trip.id, editing.id, payload);
    else addNote(trip.id, payload);
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <Button className="w-full" onClick={() => start()}>
        <Plus className="h-5 w-5" /> New note
      </Button>
      {trip.notes.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {trip.notes.map((n) => (
            <motion.div
              key={n.id}
              layout
              className="card rounded-2xl p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-slate-800 dark:text-white">{n.title}</h4>
                <div className="flex gap-1">
                  <button onClick={() => start(n)} className="text-slate-300 hover:text-sky-glow">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteNote(trip.id, n.id)} className="text-slate-300 hover:text-red-500">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {n.body && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-500 dark:text-slate-400">{n.body}</p>}
              {n.reminder && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sunset/10 px-2.5 py-1 text-xs font-semibold text-sunset">
                  <Clock className="h-3.5 w-3.5" /> Reminder {fmtDate(n.reminder)}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<NoteIcon className="h-9 w-9" />} title="No notes yet" subtitle="Jot down reminders, ideas and must-dos for this trip." />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit note" : "New note"}>
        <div className="space-y-4">
          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Don't forget..." />
          </Field>
          <Field label="Details">
            <Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your note..." />
          </Field>
          <Field label="Reminder date (optional)">
            <Input type="date" value={reminder} onChange={(e) => setReminder(e.target.value)} />
          </Field>
          <Button className="w-full" onClick={save}>
            {editing ? "Save note" : "Add note"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
