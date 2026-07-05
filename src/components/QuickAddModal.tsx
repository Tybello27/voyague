import { useEffect, useState } from "react";
import { Button, EmptyState, Field, Input, Modal, Select, Textarea } from "./ui";
import { useStore } from "../store";
import { EXPENSE_CATEGORIES } from "../data/seed";
import { Compass } from "./icons";

export function QuickAddModal({
  mode,
  onClose,
  onNeedTrip,
}: {
  mode: "expense" | "note" | null;
  onClose: () => void;
  onNeedTrip: () => void;
}) {
  const { data, addExpense, addNote } = useStore();
  const trips = data.trips;
  const [tripId, setTripId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [body, setBody] = useState("");
  const [reminder, setReminder] = useState("");

  useEffect(() => {
    if (mode) {
      setTripId(trips[0]?.id ?? "");
      setTitle("");
      setAmount("");
      setBody("");
      setReminder("");
      setCategory(EXPENSE_CATEGORIES[0]);
    }
  }, [mode, trips]);

  const open = mode !== null;
  const isExpense = mode === "expense";

  const submit = () => {
    if (!tripId || !title.trim()) return;
    if (isExpense) {
      addExpense(tripId, {
        title: title.trim(),
        amount: Number(amount) || 0,
        category,
        date: new Date().toISOString(),
      });
    } else {
      addNote(tripId, {
        title: title.trim(),
        body: body.trim(),
        reminder: reminder ? new Date(reminder).toISOString() : undefined,
      });
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={isExpense ? "Add expense" : "New note"}>
      {trips.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-9 w-9" />}
          title="Create a trip first"
          subtitle="You need a trip before you can add expenses or notes."
          action={
            <Button
              onClick={() => {
                onClose();
                onNeedTrip();
              }}
            >
              Plan a trip
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <Field label="Trip">
            <Select value={tripId} onChange={(e) => setTripId(e.target.value)}>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={isExpense ? "Description" : "Title"}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={isExpense ? "Taxi to airport" : "Remember to..."} />
          </Field>
          {isExpense ? (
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
          ) : (
            <>
              <Field label="Details">
                <Textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your note..." />
              </Field>
              <Field label="Reminder date (optional)">
                <Input type="date" value={reminder} onChange={(e) => setReminder(e.target.value)} />
              </Field>
            </>
          )}
          <Button className="w-full" onClick={submit}>
            {isExpense ? "Add expense" : "Add note"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
