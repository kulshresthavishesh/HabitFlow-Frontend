/**
 * reportsApi.js
 * Mirrors: GET /api/reports?startDate=...&endDate=...
 */

import { USE_MOCK, mockDelay, request } from "./api.js";
import { progressApi } from "./progressApi.js";
import { store } from "../data/store.js";
import { toDateKey, startOfWeek, addDays } from "../utils/helpers.js";

function rangeForPeriod(period) {
  const today = new Date();
  if (period === "daily") return [today, today];
  if (period === "weekly") {
    const start = startOfWeek(today);
    return [start, addDays(start, 6)];
  }
  if (period === "monthly") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return [start, end];
  }
  return [addDays(today, -6), today];
}

export const reportsApi = {
  /**
   * @param {{period: 'daily'|'weekly'|'monthly'|'custom', startDate?: string, endDate?: string}} opts
   */
  async generate(opts = { period: "weekly" }) {
    if (USE_MOCK) {
      await mockDelay(420);
      let start, end;
      if (opts.period === "custom" && opts.startDate && opts.endDate) {
        start = new Date(opts.startDate);
        end = new Date(opts.endDate);
      } else {
        [start, end] = rangeForPeriod(opts.period);
      }

      const range = progressApi._rangeStats(start, end);
      const habits = store.getHabits().filter((h) => h.isActive);

      return {
        period: { startDate: range.startDate, endDate: range.endDate },
        totalDays: range.totalDays,
        totalHabits: habits.length,
        totalExpected: range.totalExpected,
        totalCompleted: range.totalCompleted,
        pending: range.pending,
        progress: range.progress,
        dailyBreakdown: range.dailyBreakdown,
      };
    }

    return request("/reports", {
      params: { startDate: opts.startDate, endDate: opts.endDate },
    });
  },
};
