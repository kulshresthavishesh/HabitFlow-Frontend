import { useState } from "react";
import { CheckCircle2, Circle, Dumbbell, Flame, Droplet, BookOpen, Moon, Footprints, Book, Target } from "lucide-react";
import { habitsApi } from "../api/habitsApi.js";
import { useToast } from "../context/ToastContext.jsx";
import { toDateKey } from "../utils/helpers.js";

const ICON_MAP = {
  dumbbell: Dumbbell,
  flame: Flame,
  droplet: Droplet,
  "book-open": BookOpen,
  moon: Moon,
  footprints: Footprints,
  book: Book,
  target: Target,
};

function unitStep(habit) {
  if (habit.type === "quantity") return 0.1;
  if (habit.type === "duration") return 0.5;
  return 1;
}

/**
 * @param {{habit: object, todayData: {completed: boolean, value: number|null}, onChange: () => void}} props
 */
export default function HabitCard({ habit, todayData, onChange }) {
  const showToast = useToast();
  const [saving, setSaving] = useState(false);
  const [inputValue, setInputValue] = useState(todayData.value ?? 0);
  const Icon = ICON_MAP[habit.icon] || Target;

  async function toggleBoolean() {
    setSaving(true);
    try {
      const nextCompleted = !todayData.completed;
      await habitsApi.complete(habit.id, { date: toDateKey(new Date()), completed: nextCompleted, value: null });
      showToast(`${habit.name} ${nextCompleted ? "marked complete" : "marked incomplete"}`, "success");
      onChange?.();
    } catch (err) {
      showToast(err.message || "Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveValue() {
    setSaving(true);
    try {
      const value = parseFloat(inputValue) || 0;
      await habitsApi.complete(habit.id, { date: toDateKey(new Date()), value });
      showToast(`${habit.name} updated — ${value} ${habit.unit}`, "success");
      onChange?.();
    } catch (err) {
      showToast(err.message || "Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className={`panel mission-card ${todayData.completed ? "is-complete" : ""}`}>
      <div className="mission-card__top">
        <div className="flex gap-3 items-center">
          <div className="mission-card__icon">
            <Icon size={20} />
          </div>
          <div>
            <div className="mission-card__title">{habit.name}</div>
            <div className="mission-card__target">
              Target: {habit.target} {habit.unit}
            </div>
          </div>
        </div>
        {todayData.completed ? (
          <span className="badge badge--success">Completed</span>
        ) : (
          <span className="badge badge--pending">Pending</span>
        )}
      </div>

      {habit.type === "boolean" ? (
        <button className={`check-btn ${todayData.completed ? "is-done" : ""}`} onClick={toggleBoolean} disabled={saving}>
          {todayData.completed ? <CheckCircle2 size={15} /> : <Circle size={15} />}
          {todayData.completed ? "Completed" : "Mark Complete"}
        </button>
      ) : (
        <>
          <div className="mission-card__progress-row">
            <span>Progress</span>
            <span>
              <strong>{todayData.value ?? 0}</strong> / {habit.target} {habit.unit}
            </span>
          </div>
          <div className="pbar">
            <div
              className={`pbar__fill ${todayData.completed ? "" : "pbar__fill--red"}`}
              style={{ width: `${Math.min(100, Math.round(((todayData.value ?? 0) / habit.target) * 100))}%` }}
            />
          </div>
          <div className="quantity-input-row">
            <input
              type="number"
              step={unitStep(habit)}
              min="0"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              aria-label={`${habit.name} value in ${habit.unit}`}
            />
            <span>{habit.unit}</span>
            <button className="btn btn--sm btn--ghost" onClick={saveValue} disabled={saving}>
              Log
            </button>
          </div>
        </>
      )}
    </article>
  );
}
