/**
 * helpers.js
 * Small, dependency-free utility functions shared across pages.
 */

// ---- IDs ----
export function generateId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ---- Dates ----
export function toDateKey(date) {
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function startOfWeek(date) {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1)); // Monday start
  return d;
}

export function formatDayLabel(date) {
  return new Date(date).toLocaleDateString("en-US", { weekday: "short" });
}

export function formatFullDate(date) {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatShortDate(date) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function greetingForNow() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

// ---- Numbers ----
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function round(value, decimals = 0) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function percentage(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

// ---- Animation ----
/**
 * Animate a numeric value from `from` to `to` over `duration` ms,
 * calling `onUpdate` on every frame with the current value.
 */
export function animateValue(from, to, duration, onUpdate, formatter = (v) => Math.round(v)) {
  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    const t = clamp(elapsed / duration, 0, 1);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - t, 3);
    const current = from + (to - from) * eased;
    onUpdate(formatter(current));
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function debounce(fn, wait = 250) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
}

// ---- Habit type formatting ----
export function formatHabitTarget(habit) {
  if (habit.type === "boolean") return `${habit.target} ${habit.unit || "session"}`;
  return `${habit.target} ${habit.unit}`;
}

export function formatHabitProgress(habit, current) {
  if (habit.type === "boolean") return current ? "Complete" : "Not complete";
  return `${current} / ${habit.target} ${habit.unit}`;
}

// ---- Small DOM helpers ----
export function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

export function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

export function createEl(tag, className, html) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (html !== undefined) el.innerHTML = html;
  return el;
}

/** Reads and caches the current authenticated "user" from localStorage (mock). */
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("habitflow_user")) || {
      name: "Alex Rivera",
      initials: "AR",
    };
  } catch {
    return { name: "Alex Rivera", initials: "AR" };
  }
}
