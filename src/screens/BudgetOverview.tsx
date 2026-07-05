import { useMemo } from "react";
import { motion } from "framer-motion";
import { useStore } from "../store";
import { EmptyState } from "../components/ui";
import { Wallet } from "../components/icons";
import { money } from "../utils/format";
import { EXPENSE_CATEGORIES } from "../data/seed";

export function BudgetOverview({ openTrip }: { openTrip: (id: string) => void }) {
  const { data } = useStore();
  const trips = data.trips;

  const totalBudget = trips.reduce((s, t) => s + t.budget, 0);
  const totalSpent = trips.reduce((s, t) => s + t.expenses.reduce((x, e) => x + e.amount, 0), 0);
  const pct = totalBudget ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const byCat = useMemo(() => {
    const m: Record<string, number> = {};
    for (const t of trips) for (const e of t.expenses) m[e.category] = (m[e.category] || 0) + e.amount;
    return EXPENSE_CATEGORIES.map((c) => ({ cat: c, amt: m[c] || 0 })).filter((x) => x.amt > 0).sort((a, b) => b.amt - a.amt);
  }, [trips]);

  const hasExpenses = trips.some((t) => t.expenses.length);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Budget</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Your travel spending across all trips</p>
      </div>

      <div className="card overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-br from-ocean via-ocean to-sky-glow p-6 text-white">
          <p className="text-sm text-sky-50/80">Total spent</p>
          <p className="font-display text-4xl font-extrabold">{money(totalSpent, data.currency)}</p>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/25">
            <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs font-semibold text-sky-50/90">
            <span>{pct}% of {money(totalBudget, data.currency)} budgeted</span>
            <span>{money(Math.max(0, totalBudget - totalSpent), data.currency)} left</span>
          </div>
        </div>
      </div>

      {!hasExpenses ? (
        <EmptyState icon={<Wallet className="h-9 w-9" />} title="No expenses tracked" subtitle="Open a trip and add expenses to see your budget breakdown." />
      ) : (
        <>
          {byCat.length > 0 && (
            <div className="card space-y-3 rounded-3xl p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">By category</p>
              {byCat.map(({ cat, amt }) => (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600 dark:text-slate-300">
                    <span>{cat}</span>
                    <span>{money(amt, data.currency)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-sky-glow to-sunset"
                      initial={{ width: 0 }}
                      animate={{ width: `${totalSpent ? (amt / totalSpent) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Per trip</p>
            {trips
              .filter((t) => t.expenses.length)
              .map((t) => {
                const spent = t.expenses.reduce((s, e) => s + e.amount, 0);
                const p = t.budget ? Math.min(100, Math.round((spent / t.budget) * 100)) : 0;
                return (
                  <button
                    key={t.id}
                    onClick={() => openTrip(t.id)}
                    className="card flex w-full items-center gap-3 rounded-2xl p-3 text-left"
                  >
                    <img src={t.cover} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-800 dark:text-white">{t.name}</p>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div className="h-full rounded-full bg-gradient-to-r from-sky-glow to-sunset" style={{ width: `${p}%` }} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{money(spent, data.currency)}</p>
                      <p className="text-[11px] text-slate-400">of {money(t.budget, data.currency)}</p>
                    </div>
                  </button>
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}
