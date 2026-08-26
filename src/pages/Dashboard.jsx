import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Target, CheckCircle2, Flame, Trophy } from "lucide-react";
import ProgressRing from "../components/ProgressRing.jsx";
import StatsCard from "../components/StatsCard.jsx";
import HabitCard from "../components/HabitCard.jsx";
import { habitsApi } from "../api/habitsApi.js";
import { progressApi } from "../api/progressApi.js";
import { greetingForNow, formatDayLabel, getCurrentUser } from "../utils/helpers.js";

export default function Dashboard() {
  const [todayHabits, setTodayHabits] = useState(null);
  const [daily, setDaily] = useState(null);
  const [streak, setStreak] = useState(null);
  const [week, setWeek] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [today, dailyRes, streakRes, weekRes] = await Promise.all([
        habitsApi.getToday(),
        progressApi.getDaily(),
        progressApi.getStreak(),
        progressApi.getWeekly(),
      ]);
      if (!active) return;
      setTodayHabits(today.habits);
      setDaily(dailyRes);
      setStreak(streakRes);
      setWeek(weekRes);
    })();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const user = getCurrentUser();

  return (
    <>
      <div className="welcome-block mt-2">
        <h1>{greetingForNow()}, {user.name.split(" ")[0]} 👋</h1>
        <p>Ready to complete today's mission?</p>
      </div>

      {/* TODAY'S PROGRESS */}
      <section className="panel today-panel mt-6">
        <div className="today-panel__ring">
          {daily && <ProgressRing percent={daily.progress} label="Today's Progress" />}
        </div>
        <div className="today-panel__meta">
          <div className="today-panel__meta-row">
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{daily ? `${daily.completed} / ${daily.total}` : "—"}</span>
              <span className="today-panel__meta-label">Tasks Completed</span>
            </div>
            <div className="today-panel__meta-item">
              <span className="today-panel__meta-value">{daily ? daily.pending : "—"}</span>
              <span className="today-panel__meta-label">Pending</span>
            </div>
          </div>
          <div className="pbar">
            <div className="pbar__fill" style={{ width: `${daily?.progress || 0}%` }} />
          </div>
          <p className="text-secondary" style={{ fontSize: 13 }}>
            Complete every remaining mission today to keep your streak alive.
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="grid-stats mt-6">
        <StatsCard label="Today's Progress" value={daily?.progress || 0} suffix="%" icon={Target} tone="blue" />
        <StatsCard label="Tasks Completed" value={daily?.completed || 0} icon={CheckCircle2} tone="success" />
        <StatsCard label="Current Streak" value={streak?.currentStreak || 0} suffix=" days" icon={Flame} tone="red" />
        <StatsCard label="Best Streak" value={streak?.longestStreak || 0} suffix=" days" icon={Trophy} tone="cyan" />
      </section>

      {/* TODAY'S MISSIONS */}
      <section className="mt-6">
        <div className="section-head">
          <div>
            <h2>Today's Missions</h2>
            <p className="text-secondary">Everything scheduled for today, live-synced as you log it.</p>
          </div>
          <Link to="/habits" className="btn btn--ghost btn--sm">
            <Plus size={16} /> Manage Habits
          </Link>
        </div>

        <div className="grid-missions">
          {!todayHabits ? (
            <>
              <div className="skeleton" style={{ height: 180 }} />
              <div className="skeleton" style={{ height: 180 }} />
              <div className="skeleton" style={{ height: 180 }} />
            </>
          ) : todayHabits.length === 0 ? (
            <div className="panel empty-state" style={{ gridColumn: "1/-1" }}>
              <Target size={40} />
              <h4>No missions scheduled today</h4>
              <p>Add a habit to start tracking your first mission.</p>
              <Link to="/habits" className="btn btn--primary btn--sm">
                Add a habit
              </Link>
            </div>
          ) : (
            todayHabits.map(({ habit, today }) => (
              <HabitCard key={habit.id} habit={habit} todayData={today} onChange={refresh} />
            ))
          )}
        </div>
      </section>

      {/* QUICK SNAPSHOT */}
      <section className="grid-2 mt-6">
        <div className="panel" style={{ padding: 24 }}>
          <div className="section-head" style={{ marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 16 }}>This Week</h2>
              <p className="text-secondary" style={{ fontSize: 12.5 }}>
                Mon – Sun completion
              </p>
            </div>
            <Link to="/progress/weekly" className="btn btn--outline btn--sm">
              Full Report
            </Link>
          </div>
          <div className="day-bars">
            {week?.dailyBreakdown.map((day) => (
              <div className="day-bar" key={day.date}>
                <span className="day-bar__pct">{day.progress}%</span>
                <div className="day-bar__track">
                  <div className="day-bar__fill" style={{ height: `${day.progress}%` }} />
                </div>
                <span className="day-bar__label">{formatDayLabel(day.date)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel streak-block">
          {!streak ? (
            <div className="skeleton" style={{ height: 160 }} />
          ) : (
            <>
              <div className="streak-flame">
                <Flame size={34} />
              </div>
              <div className="streak-block__count">{streak.currentStreak}</div>
              <div className="streak-block__label">Day Streak</div>
              <p className="streak-block__hype">
                {streak.currentStreak > 0 ? "You're on fire. Keep going." : "Complete today's missions to start a streak."}
              </p>
              <div className="streak-block__best">
                Longest streak: <strong>{streak.longestStreak} days</strong>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
