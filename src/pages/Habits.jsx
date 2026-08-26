import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Play, Pause, Trash2, Inbox, Dumbbell, Flame, Droplet, BookOpen, Moon, Footprints, Book, Target } from "lucide-react";
import { habitsApi } from "../api/habitsApi.js";
import { useModal } from "../context/ModalContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import HabitFormModal from "../components/HabitFormModal.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { formatHabitTarget, formatShortDate } from "../utils/helpers.js";

const TYPE_LABELS = { boolean: "Boolean", number: "Number", quantity: "Quantity", duration: "Duration" };
const ICON_MAP = { dumbbell: Dumbbell, flame: Flame, droplet: Droplet, "book-open": BookOpen, moon: Moon, footprints: Footprints, book: Book, target: Target };

export default function Habits() {
  const [habits, setHabits] = useState(null);
  const [filter, setFilter] = useState("all");
  const { openModal, closeModal } = useModal();
  const showToast = useToast();

  const reload = useCallback(async () => {
    const { habits: all } = await habitsApi.getAll();
    setHabits(all);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  function openCreate() {
    openModal(
      <HabitFormModal
        habit={null}
        onClose={closeModal}
        onSubmit={async (payload) => {
          await habitsApi.create(payload);
          showToast(`${payload.name} created`, "success");
          closeModal();
          await reload();
        }}
      />
    );
  }

  function openEdit(habit) {
    openModal(
      <HabitFormModal
        habit={habit}
        onClose={closeModal}
        onSubmit={async (payload) => {
          await habitsApi.update(habit.id, payload);
          showToast(`${payload.name} updated`, "success");
          closeModal();
          await reload();
        }}
      />
    );
  }

  async function toggleActive(habit) {
    try {
      if (habit.isActive) await habitsApi.pause(habit.id);
      else await habitsApi.resume(habit.id);
      showToast(`${habit.name} ${habit.isActive ? "paused" : "resumed"}`, "success");
      await reload();
    } catch (err) {
      showToast(err.message || "Something went wrong", "error");
    }
  }

  function confirmDelete(habit) {
    openModal(
      <ConfirmModal
        title="Delete this habit?"
        message={`This permanently removes "${habit.name}" and all of its daily records. This can't be undone.`}
        confirmLabel="Delete habit"
        onClose={closeModal}
        onConfirm={async () => {
          await habitsApi.remove(habit.id);
          showToast(`${habit.name} deleted`, "success");
          closeModal();
          await reload();
        }}
      />
    );
  }

  const filtered = (habits || []).filter((h) => {
    if (filter === "active") return h.isActive;
    if (filter === "paused") return !h.isActive;
    return true;
  });

  return (
    <>
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 24 }}>Habit Management</h2>
          <p className="text-secondary">Create, edit, pause, or retire the habits you're tracking.</p>
        </div>
        <button className="btn btn--primary" onClick={openCreate}>
          <Plus size={16} /> New Habit
        </button>
      </div>

      <div className="filter-bar">
        <div className="tab-group">
          {["all", "active", "paused"].map((f) => (
            <button key={f} className={filter === f ? "is-active" : ""} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <span className="text-secondary mono" style={{ fontSize: 12.5 }}>
          {filtered.length} habit{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="grid-missions">
        {!habits ? (
          <>
            <div className="skeleton" style={{ height: 200 }} />
            <div className="skeleton" style={{ height: 200 }} />
            <div className="skeleton" style={{ height: 200 }} />
          </>
        ) : filtered.length === 0 ? (
          <div className="panel empty-state" style={{ gridColumn: "1/-1" }}>
            <Inbox size={40} />
            <h4>No habits here yet</h4>
            <p>Create a habit to start tracking it every day.</p>
            <button className="btn btn--primary btn--sm" onClick={openCreate}>
              New Habit
            </button>
          </div>
        ) : (
          filtered.map((habit) => {
            const Icon = ICON_MAP[habit.icon] || Target;
            return (
              <article className="panel mission-card" key={habit.id}>
                <div className="mission-card__top">
                  <div className="flex gap-3 items-center">
                    <div className="mission-card__icon">
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="mission-card__title">{habit.name}</div>
                      <div className="mission-card__target">
                        {TYPE_LABELS[habit.type]} · {formatHabitTarget(habit)}
                      </div>
                    </div>
                  </div>
                  {habit.isActive ? (
                    <span className="badge badge--success">Active</span>
                  ) : (
                    <span className="badge badge--paused">Paused</span>
                  )}
                </div>

                <p className="text-secondary" style={{ fontSize: 13, minHeight: 34 }}>
                  {habit.description || "No description added."}
                </p>

                <div className="mission-card__progress-row">
                  <span>Started</span>
                  <strong>{formatShortDate(habit.startDate)}</strong>
                </div>

                <div className="mission-card__actions">
                  <button className="btn btn--sm btn--ghost" style={{ flex: 1 }} onClick={() => openEdit(habit)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn--sm btn--outline" style={{ flex: 1 }} onClick={() => toggleActive(habit)}>
                    {habit.isActive ? <Pause size={14} /> : <Play size={14} />}
                    {habit.isActive ? "Pause" : "Resume"}
                  </button>
                  <button className="btn btn--sm btn--danger btn--icon" aria-label="Delete habit" onClick={() => confirmDelete(habit)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
}
