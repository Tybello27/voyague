import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { X } from "./icons";
import type { TripStatus } from "../types";

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "soft" | "danger" | "outline";
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-sunset to-orange-500 text-white shadow-lg shadow-orange-500/25 hover:brightness-105 active:scale-[.98]",
    soft: "bg-sky-100 text-ocean dark:bg-sky-500/15 dark:text-sky-200 hover:bg-sky-200/70 dark:hover:bg-sky-500/25",
    ghost: "text-slate-600 dark:text-slate-300 hover:bg-slate-500/10",
    outline:
      "border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-500/5",
    danger: "bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ocean-deep/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative z-10 w-full max-w-lg card rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto no-scrollbar"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 280 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-500/10 bg-inherit px-5 py-4 backdrop-blur">
              <h3 className="font-display text-lg font-bold text-slate-800 dark:text-white">{title}</h3>
              <button
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-500/10 text-slate-500 hover:bg-slate-500/20 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-glow focus:ring-4 focus:ring-sky-200/50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:ring-sky-500/20 placeholder:text-slate-400";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputCls, "resize-none", props.className)} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputCls, "appearance-none", props.className)} />;
}

const statusStyle: Record<TripStatus, string> = {
  planning: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
  booked: "bg-sky-100 text-ocean dark:bg-sky-400/15 dark:text-sky-300",
  confirmed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
  completed: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

export function StatusBadge({ status }: { status: TripStatus }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-[11px] font-bold capitalize tracking-wide",
        statusStyle[status]
      )}
    >
      {status}
    </span>
  );
}

export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  label,
  sub,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label: ReactNode;
  sub?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (Math.min(100, Math.max(0, value)) / 100) * c;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-slate-200 dark:stroke-white/10" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          className="fill-none"
          stroke="url(#ringgrad)"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: off }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#fb7534" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">{label}</span>
        {sub && <span className="text-[11px] font-semibold text-slate-400">{sub}</span>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-white/15"
    >
      <div className="animate-float mb-4 grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-sky-glow/20 to-sunset/20 text-ocean dark:text-sky-300">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold text-slate-800 dark:text-white">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
