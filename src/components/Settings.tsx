import { Button, Field, Input, Modal, Select } from "./ui";
import { useStore } from "../store";
import { useTheme } from "../theme";
import { CURRENCY_SYMBOLS } from "../utils/format";
import { Moon, Sun, Trash } from "./icons";

export function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, setUserName, setCurrency, resetData } = useStore();
  const { theme, toggle } = useTheme();

  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <div className="space-y-5">
        <Field label="Your name">
          <Input value={data.userName} onChange={(e) => setUserName(e.target.value)} placeholder="Cipher" />
        </Field>
        <Field label="Currency">
          <Select value={data.currency} onChange={(e) => setCurrency(e.target.value)}>
            {Object.keys(CURRENCY_SYMBOLS).map((c) => (
              <option key={c} value={c}>
                {c} ({CURRENCY_SYMBOLS[c]})
              </option>
            ))}
          </Select>
        </Field>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Appearance
          </span>
          <button
            onClick={toggle}
            className="mt-1.5 flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/5"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {theme === "dark" ? <Moon className="h-5 w-5 text-sky-glow" /> : <Sun className="h-5 w-5 text-sunset" />}
              {theme === "dark" ? "Dark mode" : "Light mode"}
            </span>
            <span className={`relative h-6 w-11 rounded-full transition ${theme === "dark" ? "bg-sky-glow" : "bg-slate-300"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${theme === "dark" ? "left-[22px]" : "left-0.5"}`} />
            </span>
          </button>
        </div>
        <Button
          variant="danger"
          className="w-full"
          onClick={() => {
            if (confirm("Reset all data to the demo trips? This cannot be undone.")) {
              resetData();
              onClose();
            }
          }}
        >
          <Trash className="h-4 w-4" /> Reset all data
        </Button>
        <p className="text-center text-xs text-slate-400">Voyago · data stored locally on your device</p>
      </div>
    </Modal>
  );
}
