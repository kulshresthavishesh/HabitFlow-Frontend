import { useState } from "react";
import { X, Dumbbell, Flame, Droplet, BookOpen, Moon, Footprints, Book, Target } from "lucide-react";

const ICON_OPTIONS = [
  { key: "dumbbell", Icon: Dumbbell },
  { key: "flame", Icon: Flame },
  { key: "droplet", Icon: Droplet },
  { key: "book-open", Icon: BookOpen },
  { key: "moon", Icon: Moon },
  { key: "footprints", Icon: Footprints },
  { key: "book", Icon: Book },
  { key: "target", Icon: Target },
];

const TYPE_OPTIONS = [
  { value: "boolean", label: "Boolean (done / not done)" },
  { value: "number", label: "Number (e.g. calories, steps)" },
  { value: "quantity", label: "Quantity (e.g. litres)" },
  { value: "duration", label: "Duration (e.g. hours)" },
];

/**
 * @param {{habit: object|null, onSubmit: (payload: object) => Promise<void>, onClose: () => void}} props
 */
export default function HabitFormModal({ habit, onSubmit, onClose }) {
  const isEdit = Boolean(habit);
  const [name, setName] = useState(habit?.name || "");
  const [description, setDescription] = useState(habit?.description || "");
  const [type, setType] = useState(habit?.type || "boolean");
  const [frequency, setFrequency] = useState(habit?.frequency || "daily");
  const [target, setTarget] = useState(habit?.target ?? 1);
  const [unit, setUnit] = useState(habit?.unit || "");
  const [startDate, setStartDate] = useState(habit?.startDate || new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(habit?.endDate || "");
  const [icon, setIcon] = useState(habit?.icon || ICON_OPTIONS[0].key);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        type,
        frequency,
        target: type === "boolean" ? 1 : parseFloat(target) || 0,
        unit: type === "boolean" ? "session" : unit.trim(),
        startDate,
        endDate: endDate || null,
        icon,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="modal__head">
        <h3>{isEdit ? "Edit Habit" : "New Habit"}</h3>
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="f-name">Habit name</label>
          <input id="f-name" required placeholder="e.g. Morning Run" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="f-desc">Description</label>
          <textarea
            id="f-desc"
            placeholder="What counts as done?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="f-type">Type</label>
            <select id="f-type" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-freq">Frequency</label>
            <select id="f-freq" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
            </select>
          </div>
        </div>

        {type !== "boolean" && (
          <div className="field-row">
            <div className="field">
              <label htmlFor="f-target">Daily target</label>
              <input id="f-target" type="number" min="0" step="0.1" value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="f-unit">Unit</label>
              <input id="f-unit" placeholder="e.g. kcal, litres, hours" value={unit} onChange={(e) => setUnit(e.target.value)} />
            </div>
          </div>
        )}

        <div className="field-row">
          <div className="field">
            <label htmlFor="f-start">Start date</label>
            <input id="f-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-end">End date (optional)</label>
            <input id="f-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Icon</label>
          <div className="icon-picker">
            {ICON_OPTIONS.map(({ key, Icon: OptIcon }) => (
              <button
                type="button"
                key={key}
                className={icon === key ? "is-selected" : ""}
                onClick={() => setIcon(key)}
                aria-label={key}
              >
                <OptIcon size={18} />
              </button>
            ))}
          </div>
        </div>

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create habit"}
          </button>
        </div>
      </form>
    </>
  );
}
