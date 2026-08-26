/**
 * mockData.js
 * Realistic, deterministic mock data so the whole UI works with zero backend.
 * Swap the API layer (js/api/*) for real fetch calls later — nothing here
 * needs to change on the component side, since components only ever talk
 * to the api/ layer.
 */

import { startOfDay, addDays, toDateKey } from "../utils/helpers.js";

// ---- Seeded RNG so demo data looks the same on every reload ----
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260823);

// ---- Habits (definitions only — mirrors the Habit model) ----
export const HABITS = [
  {
    id: "h_workout",
    name: "Workout",
    description: "Any strength or cardio session, at least 30 minutes.",
    type: "boolean",
    target: 1,
    unit: "session",
    frequency: "daily",
    icon: "dumbbell",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -60)),
    endDate: null,
  },
  {
    id: "h_calories",
    name: "Calories",
    description: "Stay at or above your daily intake target.",
    type: "number",
    target: 2400,
    unit: "kcal",
    frequency: "daily",
    icon: "flame",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -60)),
    endDate: null,
  },
  {
    id: "h_water",
    name: "Water",
    description: "Hydration target for the day.",
    type: "quantity",
    target: 3,
    unit: "litres",
    frequency: "daily",
    icon: "droplet",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -60)),
    endDate: null,
  },
  {
    id: "h_study",
    name: "Study",
    description: "Focused, distraction-free study time.",
    type: "duration",
    target: 3,
    unit: "hours",
    frequency: "daily",
    icon: "book-open",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -60)),
    endDate: null,
  },
  {
    id: "h_sleep",
    name: "Sleep",
    description: "Time asleep, tracked from your wearable or manual log.",
    type: "duration",
    target: 8,
    unit: "hours",
    frequency: "daily",
    icon: "moon",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -60)),
    endDate: null,
  },
  {
    id: "h_steps",
    name: "Steps",
    description: "Daily step count from your phone or watch.",
    type: "number",
    target: 8000,
    unit: "steps",
    frequency: "daily",
    icon: "footprints",
    isActive: true,
    startDate: toDateKey(addDays(new Date(), -21)),
    endDate: null,
  },
  {
    id: "h_read",
    name: "Read",
    description: "Pages read, fiction or non-fiction.",
    type: "number",
    target: 20,
    unit: "pages",
    frequency: "daily",
    icon: "book",
    isActive: false, // paused — demonstrates pause/resume in Habit Management
    startDate: toDateKey(addDays(new Date(), -45)),
    endDate: null,
  },
];

// Per-habit target "success probability" used to generate believable history.
// Slightly different per habit so charts/heatmaps look organic, not uniform.
const SUCCESS_BIAS = {
  h_workout: 0.72,
  h_calories: 0.68,
  h_water: 0.8,
  h_study: 0.6,
  h_sleep: 0.58,
  h_steps: 0.75,
  h_read: 0.5,
};

function isHabitActiveOnDate(habit, date) {
  const day = startOfDay(date).getTime();
  const start = startOfDay(habit.startDate).getTime();
  if (day < start) return false;
  if (habit.endDate && day > startOfDay(habit.endDate).getTime()) return false;
  return true;
}

/**
 * Generates ~42 days of realistic DailyRecord-shaped rows for every
 * active habit, ending today. `completed` uses a per-habit success
 * bias so the streak/heatmap/charts feel like a real person's data
 * — trending better in the most recent week to reward the "demo streak".
 */
function generateDailyRecords() {
  const records = [];
  const totalDays = 42;
  const today = startOfDay(new Date());

  for (let i = totalDays - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const dateKey = toDateKey(date);
    const recentBoost = i <= 6 ? 0.22 : i <= 13 ? 0.08 : 0; // trending upward recently

    HABITS.forEach((habit) => {
      if (habit.id === "h_read") return; // paused habit — no records
      if (!isHabitActiveOnDate(habit, date)) return;

      const bias = clamp01((SUCCESS_BIAS[habit.id] || 0.65) + recentBoost);
      const success = rand() < bias;

      let value = null;
      let completed = false;

      if (habit.type === "boolean") {
        completed = success;
      } else {
        // Generate a value that's realistically close to target,
        // above target when "successful", below when not.
        const target = habit.target;
        if (success) {
          value = round1(target * (1 + rand() * 0.18));
        } else {
          value = round1(target * (0.45 + rand() * 0.45));
        }
        completed = value >= target;
      }

      records.push({
        id: `r_${habit.id}_${dateKey}`,
        habitId: habit.id,
        date: dateKey,
        completed,
        value,
      });
    });
  }

  // Force today's data to match the brief's worked example closely
  // (a believable "4-5 completed out of 6 active" morning-in-progress state)
  const todayKey = toDateKey(today);
  records
    .filter((r) => r.date === todayKey)
    .forEach((r) => {
      records.splice(records.indexOf(r), 1);
    });

  const todayOverrides = {
    h_workout: { completed: true, value: null },
    h_calories: { completed: false, value: 2100 },
    h_water: { completed: false, value: 2.5 },
    h_study: { completed: false, value: 2 },
    h_sleep: { completed: false, value: 7.5 },
    h_steps: { completed: true, value: 8420 },
  };
  Object.entries(todayOverrides).forEach(([habitId, data]) => {
    records.push({
      id: `r_${habitId}_${todayKey}`,
      habitId,
      date: todayKey,
      ...data,
    });
  });

  return records;
}

function clamp01(v) {
  return Math.min(Math.max(v, 0), 1);
}
function round1(v) {
  return Math.round(v * 10) / 10;
}

export const DAILY_RECORDS = generateDailyRecords();

export function isHabitActive(habit, date) {
  return isHabitActiveOnDate(habit, date);
}
