import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProgressRing from "../components/ProgressRing.jsx";
import DailyBarChart from "../components/charts/DailyBarChart.jsx";
import CompletionDoughnut from "../components/charts/CompletionDoughnut.jsx";
import ConsistencyChart from "../components/charts/ConsistencyChart.jsx";
import { progressApi } from "../api/progressApi.js";
import { formatDayLabel, formatShortDate, startOfWeek, addDays } from "../utils/helpers.js";

export default function Weekly() {
  const [week, setWeek] = useState(null);
  const [streak, setStreak] = useState(null);
  const [consistency, setConsistency] = useState([]);

  useEffect(() => {
    (async () => {
      const weekStart = startOfWeek(new Date());
      const weekEnd = addDays(weekStart, 6);
      const [weekRes, streakRes, consistencyRes] = await Promise.all([
        progressApi.getWeekly(weekStart),
        progressApi.getStreak(),
        progressApi.getHabitConsistency(weekStart, weekEnd),
      ]);
      setWeek(weekRes);
      setStreak(streakRes);
      setConsistency(consistencyRes);
    })();
  }, []);

  const bestDay = week ? [...week.dailyBreakdown].sort((a, b) => b.progress - a.progress)[0] : null;

  return (
    <>
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 24 }}>Weekly Performance</h2>
          <p className="text-secondary">{week ? `${formatShortDate(week.startDate)} – ${formatShortDate(week.endDate)}` : "—"}</p>
        </div>
        <div className="tab-group">
          <Link to="/progress/weekly" className="is-active" style={{ padding: "8px 16px", borderRadius: 8, display: "inline-block" }}>
            Weekly
          </Link>
          <Link to="/progress/monthly" style={{ padding: "8px 16px", borderRadius: 8, display: "inline-block" }}>
            Monthly
          </Link>
        </div>
      </div>

      <div className="panel today-panel" style={{ gridTemplateColumns: "220px 1fr" }}>
        <div>{week && <ProgressRing percent={week.progress} label="Weekly Progress" />}</div>
        <div className="today-panel__meta">
          <div className="today-panel__meta-row">
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{week ? `${week.totalCompleted} / ${week.totalExpected}` : "—"}</span>
              <span className="today-panel__meta-label">Completed</span>
            </div>
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{week?.pending ?? "—"}</span>
              <span className="today-panel__meta-label">Missed</span>
            </div>
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{streak?.currentStreak ?? "—"}</span>
              <span className="today-panel__meta-label">Day Streak</span>
            </div>
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{bestDay ? formatDayLabel(bestDay.date) : "—"}</span>
              <span className="today-panel__meta-label">Best Day</span>
            </div>
          </div>
        </div>
      </div>

      <section className="grid-2 mt-6">
        <div className="panel chart-card">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: 15 }}>Daily Completion</h2>
          </div>
          <div className="chart-card__canvas-wrap">
            {week && <DailyBarChart labels={week.dailyBreakdown.map((d) => formatDayLabel(d.date))} values={week.dailyBreakdown.map((d) => d.progress)} />}
          </div>
        </div>
        <div className="panel chart-card">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: 15 }}>Completed vs Missed</h2>
          </div>
          <div className="chart-card__canvas-wrap">
            {week && <CompletionDoughnut completed={week.totalCompleted} missed={week.pending} />}
          </div>
        </div>
      </section>

      <section className="panel chart-card mt-6">
        <div className="section-head" style={{ marginBottom: 0 }}>
          <h2 style={{ fontSize: 15 }}>Habit Consistency</h2>
          <p className="text-secondary" style={{ fontSize: 12.5 }}>
            Completion rate per habit this week
          </p>
        </div>
        <div className="chart-card__canvas-wrap" style={{ height: 220 }}>
          {consistency.length > 0 && (
            <ConsistencyChart labels={consistency.map((c) => c.habit)} values={consistency.map((c) => c.consistency)} />
          )}
        </div>
      </section>
    </>
  );
}
