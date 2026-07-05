import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StoreProvider, useStore } from "./store";
import { ThemeProvider, useTheme } from "./theme";
import { useInstallPrompt } from "./pwa";
import { Dashboard } from "./screens/Dashboard";
import { Trips } from "./screens/Trips";
import { TripDetail } from "./screens/TripDetail";
import { BudgetOverview } from "./screens/BudgetOverview";
import { NotesOverview } from "./screens/NotesOverview";
import { TripFormModal } from "./components/TripFormModal";
import { QuickAddModal } from "./components/QuickAddModal";
import { Settings } from "./components/Settings";
import {
  Bell,
  Download,
  Home,
  Map,
  Moon,
  Note as NoteIcon,
  Plane,
  Plus,
  Share,
  Sun,
  Wallet,
  X,
} from "./components/icons";
import type { Trip } from "./types";
import { cn } from "./utils/cn";

type View = "dashboard" | "trips" | "budget" | "notes" | "trip";

const NAV: { id: View; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "dashboard", label: "Home", icon: Home },
  { id: "trips", label: "Trips", icon: Map },
  { id: "budget", label: "Budget", icon: Wallet },
  { id: "notes", label: "Notes", icon: NoteIcon },
];

function Shell() {
  const { data } = useStore();
  const { theme, toggle } = useTheme();
  const install = useInstallPrompt();

  const [view, setView] = useState<View>("dashboard");
  const [tripId, setTripId] = useState<string | null>(null);
  const [tripForm, setTripForm] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [quickAdd, setQuickAdd] = useState<"expense" | "note" | null>(null);
  const [settings, setSettings] = useState(false);

  const currentTrip = useMemo(() => data.trips.find((t) => t.id === tripId) ?? null, [data.trips, tripId]);

  const openTrip = (id: string) => {
    setTripId(id);
    setView("trip");
    window.scrollTo(0, 0);
  };
  const go = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };
  const openNewTrip = () => {
    setEditingTrip(null);
    setTripForm(true);
  };

  const showBottomNav = view !== "trip";

  return (
    <div className="app-bg min-h-screen text-slate-900 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-ocean to-sky-glow text-white shadow-md shadow-ocean/30">
              <Plane className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-slate-800 dark:text-white">
              Voyago
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {install.canInstall && (
              <button
                onClick={install.promptInstall}
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sunset to-orange-500 px-3 py-2 text-xs font-bold text-white shadow-md shadow-orange-500/25"
              >
                <Download className="h-4 w-4" /> Install
              </button>
            )}
            <button
              onClick={toggle}
              className="grid h-10 w-10 place-items-center rounded-full bg-slate-500/10 text-slate-600 transition hover:bg-slate-500/20 dark:text-slate-300"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setSettings(true)}
              className="grid h-10 w-10 place-items-center rounded-full bg-slate-500/10 text-slate-600 transition hover:bg-slate-500/20 dark:text-slate-300"
            >
              <Bell className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* iOS install banner */}
        <AnimatePresence>
          {install.showIOS && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mx-4 mb-1 overflow-hidden"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-sky-glow/30 bg-sky-glow/10 p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-ocean shadow">
                  <Share className="h-5 w-5" />
                </span>
                <p className="flex-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Install Voyago: tap <b>Share</b> then <b>“Add to Home Screen”</b>.
                </p>
                <button onClick={install.dismissIOS} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main */}
        <main className={cn("flex-1 px-4 pt-2", showBottomNav ? "pb-28" : "pb-10")}>
          <AnimatePresence mode="wait">
            <motion.div
              key={view + (tripId ?? "")}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {view === "dashboard" && (
                <Dashboard
                  openTrip={openTrip}
                  openNewTrip={openNewTrip}
                  openAddExpense={() => setQuickAdd("expense")}
                  openNewNote={() => setQuickAdd("note")}
                  goToTrips={() => go("trips")}
                />
              )}
              {view === "trips" && <Trips openTrip={openTrip} openNewTrip={openNewTrip} />}
              {view === "budget" && <BudgetOverview openTrip={openTrip} />}
              {view === "notes" && <NotesOverview openTrip={openTrip} />}
              {view === "trip" && currentTrip && (
                <TripDetail
                  trip={currentTrip}
                  onBack={() => go("trips")}
                  onEdit={() => {
                    setEditingTrip(currentTrip);
                    setTripForm(true);
                  }}
                />
              )}
              {view === "trip" && !currentTrip && (
                <div className="py-20 text-center text-slate-400">Trip not found.</div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom nav */}
        <AnimatePresence>
          {showBottomNav && (
            <motion.nav
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ type: "spring", damping: 24, stiffness: 260 }}
              className="fixed inset-x-0 bottom-0 z-30"
            >
              <div className="mx-auto max-w-2xl px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <div className="card relative flex items-center justify-between rounded-[28px] px-3 py-2 shadow-xl">
                  {NAV.slice(0, 2).map((n) => (
                    <NavButton key={n.id} n={n} active={view === n.id} onClick={() => go(n.id)} />
                  ))}
                  <div className="w-14" />
                  {NAV.slice(2).map((n) => (
                    <NavButton key={n.id} n={n} active={view === n.id} onClick={() => go(n.id)} />
                  ))}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={openNewTrip}
                    className="absolute left-1/2 top-0 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-sunset to-orange-500 text-white shadow-lg shadow-orange-500/40 ring-4 ring-white dark:ring-[#0b1f3a]"
                  >
                    <Plus className="h-7 w-7" />
                  </motion.button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      <TripFormModal
        open={tripForm}
        editing={editingTrip}
        onClose={() => setTripForm(false)}
        onCreated={(id) => openTrip(id)}
      />
      <QuickAddModal mode={quickAdd} onClose={() => setQuickAdd(null)} onNeedTrip={openNewTrip} />
      <Settings open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

function NavButton({
  n,
  active,
  onClick,
}: {
  n: { id: View; label: string; icon: React.FC<{ className?: string }> };
  active: boolean;
  onClick: () => void;
}) {
  const Icon = n.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition",
        active ? "text-ocean dark:text-sky-glow" : "text-slate-400 dark:text-slate-500"
      )}
    >
      <Icon className="h-6 w-6" />
      {n.label}
    </button>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </ThemeProvider>
  );
}
