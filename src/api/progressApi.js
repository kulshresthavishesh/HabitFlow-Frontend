/**
 * progressApi.js
 * Mirrors: GET /api/progress/daily, /weekly, /monthly, /streak
 * The calculation logic here intentionally matches the Express backend
 * spec (same formulas), so swapping USE_MOCK to false changes nothing
 * about how callers use this module.
 */

import { USE_MOCK, mockDelay, request } from "./api.js";
import { store } from "../data/store.js";
import { isHabitActive } from "../data/mockData.js";
import { toDateKey, startOfWeek, addDays, percentage } from "../utils/helpers.js";

function activeHabitsOn(date) {
  return store.getHabits().filter((h) => h.isActive && isHabitActive(h, date));
}

function dayStats(date) {
  const dateKey = toDateKey(date);
  const habits = activeHabitsOn(date);
  const records = store.getRecordsForDate(dateKey);
  const completed = records.filter((r) => r.completed).length;
  const total = habits.length;
  return {
    date: dateKey,
    total,
    completed,
    pending: total - completed,
    progress: percentage(completed, total),
  };
}

function rangeStats(start, end) {
  const startKey = toDateKey(start);
  const endKey = toDateKey(end);
  const records = store.getRecordsInRange(startKey, endKey).filter((r) => r.completed);

  const totalDays = Math.round((new Date(endKey) - new Date(startKey)) / 86400000) + 1;
  const breakdown = [];
  let totalExpected = 0;
  let totalCompleted = 0;

  for (let i = 0; i < totalDays; i++) {
    const date = addDays(start, i);
    const dateKey = toDateKey(date);
    const habits = activeHabitsOn(date);
    const completed = records.filter((r) => r.date === dateKey).length;
    const total = habits.length;

    totalExpected += total;
    totalCompleted += completed;

    breakdown.push({
      date: dateKey,
      total,
      completed,
      pending: total - completed,
      progress: percentage(completed, total),
    });
  }

  return {
    startDate: startKey,
    endDate: endKey,
    totalDays,
    totalExpected,
    totalCompleted,
    pending: totalExpected - totalCompleted,
    progress: percentage(totalCompleted, totalExpected),
    dailyBreakdown: breakdown,
  };
}

function computeStreak() {
  const habits = store.getHabits().filter((h) => h.isActive);
  if (habits.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const records = store.getRecords().filter((r) => r.completed);
  const completedPerDay = {};
  records.forEach((r) => {
    completedPerDay[r.date] = (completedPerDay[r.date] || 0) + 1;
  });

  const successfulDates = Object.keys(completedPerDay)
    .filter((dateKey) => {
      const activeCount = habits.filter((h) => isHabitActive(h, dateKey)).length;
      return activeCount > 0 && completedPerDay[dateKey] === activeCount;
    })
    .sort();

  let longestStreak = 0;
  let temp = 0;
  let prev = null;
  for (const dateKey of successfulDates) {
    const current = new Date(dateKey);
    temp = prev && (current - prev) / 86400000 === 1 ? temp + 1 : 1;
    longestStreak = Math.max(longestStreak, temp);
    prev = current;
  }

  let currentStreak = 0;
  if (successfulDates.length > 0) {
    const today = new Date(toDateKey(new Date()));
    const last = new Date(successfulDates[successfulDates.length - 1]);
    const diffFromToday = (today - last) / 86400000;

    if (diffFromToday === 0 || diffFromToday === 1) {
      currentStreak = 1;
      for (let i = successfulDates.length - 1; i > 0; i--) {
        const cur = new Date(successfulDates[i]);
        const prevD = new Date(successfulDates[i - 1]);
        if ((cur - prevD) / 86400000 === 1) currentStreak++;
        else break;
      }
    }
  }

  return { currentStreak, longestStreak, successfulDates };
}

export const progressApi = {
  async getDaily(date = new Date()) {
    if (USE_MOCK) {
      await mockDelay();
      return dayStats(date);
    }
    return request("/progress/daily", { params: { date: toDateKey(date) } });
  },

  async getWeekly(weekStart = startOfWeek(new Date())) {
    if (USE_MOCK) {
      await mockDelay();
      return rangeStats(weekStart, addDays(weekStart, 6));
    }
    return request("/progress/weekly", { params: { startDate: toDateKey(weekStart) } });
  },

  async getMonthly(month = new Date().getMonth() + 1, year = new Date().getFullYear()) {
    if (USE_MOCK) {
      await mockDelay();
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);
      return { month, year, ...rangeStats(start, end) };
    }
    return request("/progress/monthly", { params: { month, year } });
  },

  async getStreak() {
    if (USE_MOCK) {
      await mockDelay(200);
      return computeStreak();
    }
    return request("/progress/streak");
  },

  async getDashboard() {
    if (USE_MOCK) {
      await mockDelay();
      const today = dayStats(new Date());
      const weekStart = startOfWeek(new Date());
      const week = rangeStats(weekStart, addDays(weekStart, 6));
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
      const month = rangeStats(monthStart, monthEnd);
      const streak = computeStreak();
      return {
        today,
        week: { total: week.totalExpected, completed: week.totalCompleted, pending: week.pending, progress: week.progress },
        month: { total: month.totalExpected, completed: month.totalCompleted, pending: month.pending, progress: month.progress },
        streak: { current: streak.currentStreak, longest: streak.longestStreak },
      };
    }
    return request("/dashboard");
  },

  // exposed for reportsApi to reuse the same math
  _rangeStats: rangeStats,

  /**
   * Per-habit completion % within a date range — powers the "Habit
   * Consistency" chart. Not part of the original REST spec (which only
   * returns aggregate totals), so in mock mode this reads straight from
   * the local store. To back this with your real Express API, either add
   * a small aggregation endpoint, or derive it client-side from multiple
   * GET /api/daily-records?date=... calls across the range.
   */
  async getHabitConsistency(start, end) {
    if (USE_MOCK) {
      await mockDelay(200);
      const startKey = toDateKey(start);
      const endKey = toDateKey(end);
      const habits = store.getHabits().filter((h) => h.isActive);
      const records = store.getRecordsInRange(startKey, endKey);

      return habits.map((habit) => {
        const habitRecords = records.filter((r) => r.habitId === habit.id);
        const completed = habitRecords.filter((r) => r.completed).length;
        const total = habitRecords.length;
        return { habit: habit.name, consistency: percentage(completed, total) };
      });
    }
    return []; // not available from the specified backend routes yet
  },
};
