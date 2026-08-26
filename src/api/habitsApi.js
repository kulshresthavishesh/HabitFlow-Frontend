/**
 * habitsApi.js
 * Mirrors: GET/POST /api/habits, GET/PUT/DELETE /api/habits/:id,
 *          GET /api/habits/today, POST /api/habits/:id/complete
 */

import { USE_MOCK, mockDelay, request } from "./api.js";
import { store } from "../data/store.js";
import { isHabitActive } from "../data/mockData.js";
import { toDateKey } from "../utils/helpers.js";

export const habitsApi = {
  async getAll() {
    if (USE_MOCK) {
      await mockDelay();
      return { habits: store.getHabits() };
    }
    return request("/habits");
  },

  async getById(id) {
    if (USE_MOCK) {
      await mockDelay(220);
      return { habit: store.getHabit(id) };
    }
    return request(`/habits/${id}`);
  },

  async getToday() {
    if (USE_MOCK) {
      await mockDelay();
      const todayKey = toDateKey(new Date());
      const habits = store.getHabits().filter((h) => h.isActive && isHabitActive(h, new Date()));
      const records = store.getRecordsForDate(todayKey);
      const result = habits.map((habit) => {
        const record = records.find((r) => r.habitId === habit.id);
        return {
          habit,
          today: {
            completed: record ? record.completed : false,
            value: record ? record.value : null,
          },
        };
      });
      return { date: todayKey, habits: result };
    }
    return request("/habits/today");
  },

  async create(payload) {
    if (USE_MOCK) {
      await mockDelay();
      return { habit: store.createHabit(payload) };
    }
    return request("/habits", { method: "POST", body: payload });
  },

  async update(id, payload) {
    if (USE_MOCK) {
      await mockDelay();
      return { habit: store.updateHabit(id, payload) };
    }
    return request(`/habits/${id}`, { method: "PUT", body: payload });
  },

  async remove(id) {
    if (USE_MOCK) {
      await mockDelay();
      store.deleteHabit(id);
      return { success: true };
    }
    return request(`/habits/${id}`, { method: "DELETE" });
  },

  async pause(id) {
    return habitsApi.update(id, { isActive: false });
  },

  async resume(id) {
    return habitsApi.update(id, { isActive: true });
  },

  /** Upsert today's (or a given date's) completion for a habit. */
  async complete(habitId, { date = toDateKey(new Date()), completed, value } = {}) {
    if (USE_MOCK) {
      await mockDelay(260);
      return { record: store.upsertRecord({ habitId, date, completed, value }) };
    }
    return request("/daily-records", { method: "POST", body: { habitId, date, completed, value } });
  },
};
