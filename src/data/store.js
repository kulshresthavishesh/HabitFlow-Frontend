/**
 * store.js
 * Wraps the generated mock data in localStorage so create/update/delete/
 * complete actions persist across page reloads during a demo — without
 * needing a real backend. Only used when api.js's USE_MOCK is true.
 */

import { HABITS, DAILY_RECORDS } from "./mockData.js";
import { generateId } from "../utils/helpers.js";

const HABITS_KEY = "habitflow_mock_habits";
const RECORDS_KEY = "habitflow_mock_records";

function seedIfEmpty() {
  if (!localStorage.getItem(HABITS_KEY)) {
    localStorage.setItem(HABITS_KEY, JSON.stringify(HABITS));
  }
  if (!localStorage.getItem(RECORDS_KEY)) {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(DAILY_RECORDS));
  }
}
seedIfEmpty();

function readHabits() {
  return JSON.parse(localStorage.getItem(HABITS_KEY) || "[]");
}
function writeHabits(habits) {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}
function readRecords() {
  return JSON.parse(localStorage.getItem(RECORDS_KEY) || "[]");
}
function writeRecords(records) {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

export const store = {
  // ---- Habits ----
  getHabits() {
    return readHabits();
  },
  getHabit(id) {
    return readHabits().find((h) => h.id === id) || null;
  },
  createHabit(payload) {
    const habits = readHabits();
    const habit = {
      id: generateId("h"),
      isActive: true,
      endDate: null,
      ...payload,
    };
    habits.unshift(habit);
    writeHabits(habits);
    return habit;
  },
  updateHabit(id, payload) {
    const habits = readHabits();
    const index = habits.findIndex((h) => h.id === id);
    if (index === -1) return null;
    habits[index] = { ...habits[index], ...payload };
    writeHabits(habits);
    return habits[index];
  },
  deleteHabit(id) {
    const habits = readHabits().filter((h) => h.id !== id);
    writeHabits(habits);
    const records = readRecords().filter((r) => r.habitId !== id);
    writeRecords(records);
    return true;
  },
  setActive(id, isActive) {
    return store.updateHabit(id, { isActive });
  },

  // ---- Daily records ----
  getRecords() {
    return readRecords();
  },
  getRecordsForDate(dateKey) {
    return readRecords().filter((r) => r.date === dateKey);
  },
  getRecordsInRange(startKey, endKey) {
    return readRecords().filter((r) => r.date >= startKey && r.date <= endKey);
  },
  upsertRecord({ habitId, date, completed, value }) {
    const records = readRecords();
    const index = records.findIndex((r) => r.habitId === habitId && r.date === date);
    if (index === -1) {
      const record = { id: generateId("r"), habitId, date, completed, value };
      records.push(record);
      writeRecords(records);
      return record;
    }
    records[index] = { ...records[index], completed, value };
    writeRecords(records);
    return records[index];
  },

  reset() {
    localStorage.removeItem(HABITS_KEY);
    localStorage.removeItem(RECORDS_KEY);
    seedIfEmpty();
  },
};
