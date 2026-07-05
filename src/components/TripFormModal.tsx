import { useEffect, useState } from "react";
import { Button, Field, Input, Modal, Select } from "./ui";
import { COVER_CHOICES } from "../data/seed";
import { cn } from "../utils/cn";
import { useStore } from "../store";
import type { Trip, TripStatus } from "../types";
import { Check } from "./icons";

const STATUSES: TripStatus[] = ["planning", "booked", "confirmed", "completed"];

function toDateInput(iso: string): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export function TripFormModal({
  open,
  onClose,
  editing,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Trip | null;
  onCreated?: (id: string) => void;
}) {
  const { addTrip, updateTrip } = useStore();
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [country, setCountry] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [status, setStatus] = useState<TripStatus>("planning");
  const [budget, setBudget] = useState("");
  const [travelers, setTravelers] = useState("1");
  const [cover, setCover] = useState(COVER_CHOICES[0]);

  useEffect(() => {
    if (open) {
      if (editing) {
        setName(editing.name);
        setDestination(editing.destination);
        setCountry(editing.country);
        setStart(toDateInput(editing.startDate));
        setEnd(toDateInput(editing.endDate));
        setStatus(editing.status);
        setBudget(String(editing.budget));
        setTravelers(String(editing.travelers));
        setCover(editing.cover);
      } else {
        const today = new Date().toISOString().slice(0, 10);
        setName("");
        setDestination("");
        setCountry("");
        setStart(today);
        setEnd(today);
        setStatus("planning");
        setBudget("1000");
        setTravelers("1");
        setCover(COVER_CHOICES[0]);
      }
    }
  }, [open, editing]);

  const submit = () => {
    if (!name.trim() || !destination.trim()) return;
    const payload = {
      name: name.trim(),
      destination: destination.trim(),
      country: country.trim(),
      cover,
      startDate: new Date(start).toISOString(),
      endDate: new Date(end).toISOString(),
      status,
      budget: Number(budget) || 0,
      travelers: Number(travelers) || 1,
    };
    if (editing) {
      updateTrip(editing.id, payload);
      onClose();
    } else {
      const id = addTrip(payload);
      onClose();
      onCreated?.(id);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit trip" : "Plan a new trip"}>
      <div className="space-y-4">
        <Field label="Trip name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Lisbon Getaway" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Destination">
            <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Lisbon" />
          </Field>
          <Field label="Country">
            <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Portugal" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start date">
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="End date">
            <Input type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as TripStatus)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s[0].toUpperCase() + s.slice(1)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Budget">
            <Input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} />
          </Field>
          <Field label="Travelers">
            <Input type="number" min="1" value={travelers} onChange={(e) => setTravelers(e.target.value)} />
          </Field>
        </div>
        <Field label="Cover photo">
          <div className="grid grid-cols-3 gap-2">
            {COVER_CHOICES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCover(c)}
                className={cn(
                  "relative aspect-video overflow-hidden rounded-xl ring-2 transition",
                  cover === c ? "ring-sunset" : "ring-transparent hover:ring-sky-300"
                )}
              >
                <img src={c} alt="" className="h-full w-full object-cover" loading="lazy" />
                {cover === c && (
                  <span className="absolute inset-0 grid place-items-center bg-ocean-deep/40">
                    <Check className="h-6 w-6 text-white" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </Field>
        <div className="flex gap-3 pt-1">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={submit}>
            {editing ? "Save changes" : "Create trip"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
