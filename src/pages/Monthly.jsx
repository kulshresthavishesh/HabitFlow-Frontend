import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListChecks, CheckCircle2, XCircle, Activity, Trophy } from "lucide-react";
import StatsCard from "../components/StatsCard.jsx";
import TrendLineChart from "../components/charts/TrendLineChart.jsx";
import ConsistencyChart from "../components/charts/ConsistencyChart.jsx";
import { progressApi } from "../api/progressApi.js";
import { round } from "../utils/helpers.js";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function classifyDay(progress, total) {
  if (total === 0) return "empty";
  if (progress >= 80) return "excellent";
  if (progress >= 40) return "average";
  return "missed";
}

export default function Monthly() {
  const [monthData, setMonthData] = useState(null);
  const [streak, setStreak] = useState(null);
  const [consistency, setConsistency] = useState([]);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  useEffect(() => {
    (async () => {
      const [monthRes, streakRes, consistencyRes] = await Promise.all([
        progressApi.getMonthly(month, year),
        progressApi.getStreak(),
        progressApi.getHabitConsistency(new Date(year, month - 1, 1), new Date(year, month, 0)),
      ]);
      setMonthData(monthRes);
      setStreak(streakRes);
      setConsistency(consistencyRes);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const avgDaily = monthData
    ? round(monthData.dailyBreakdown.reduce((sum, d) => sum + d.progress, 0) / monthData.dailyBreakdown.length)
    : 0;

  const firstDate = new Date(year, month - 1, 1);
  const leadingBlanks = (firstDate.getDay() + 6) % 7;

  return (
    <>
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 24 }}>Monthly Performance</h2>
          <p className="text-secondary">{now.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        </div>
        <div className="tab-group">
          <Link to="/progress/weekly" style={{ padding: "8px 16px", borderRadius: 8, display: "inline-block" }}>
            Weekly
          </Link>
          <Link to="/progress/monthly" className="is-active" style={{ padding: "8px 16px", borderRadius: 8, display: "inline-block" }}>
            Monthly
          </Link>
        </div>
      </div>

      <div className="panel" style={{ padding: 28, textAlign: "center", marginBottom: 24 }}>
        <div className="stat-card__label">Overall Completion</div>
        <div className="stat-card__value" style={{ fontSize: 48, marginTop: 8 }}>
          {monthData?.progress ?? 0}%
        </div>
      </div>

      <div className="summary-strip summary-strip--5">
        <StatsCard label="Total Expected" value={monthData?.totalExpected || 0} icon={ListChecks} tone="blue" />
        <StatsCard label="Total Completed" value={monthData?.totalCompleted || 0} icon={CheckCircle2} tone="success" />
        <StatsCard label="Total Missed" value={monthData?.pending || 0} icon={XCircle} tone="red" />
        <StatsCard label="Avg Daily Progress" value={avgDaily} suffix="%" icon={Activity} tone="cyan" />
        <StatsCard label="Longest Streak" value={streak?.longestStreak || 0} suffix=" days" icon={Trophy} tone="blue" />
      </div>

      <section className="grid-2">
        <div className="panel chart-card">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: 15 }}>Monthly Trend</h2>
          </div>
          <div className="chart-card__canvas-wrap">
            {monthData && (
              <TrendLineChart
                labels={monthData.dailyBreakdown.map((d) => new Date(d.date).getDate())}
                values={monthData.dailyBreakdown.map((d) => d.progress)}
              />
            )}
          </div>
        </div>
        <div className="panel chart-card">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: 15 }}>Habit Performance</h2>
          </div>
          <div className="chart-card__canvas-wrap">
            {consistency.length > 0 && (
              <ConsistencyChart labels={consistency.map((c) => c.habit)} values={consistency.map((c) => c.consistency)} />
            )}
          </div>
        </div>
      </section>

      <section className="panel chart-card mt-6">
        <div className="section-head" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 15 }}>Calendar Heatmap</h2>
            <p className="text-secondary" style={{ fontSize: 12.5 }}>
              Green = excellent day, yellow = average, red = missed
            </p>
          </div>
        </div>

        <div className="heatmap" style={{ marginBottom: 8 }}>
          {WEEKDAY_LABELS.map((d) => (
            <div key={d} className="heatmap__cell heatmap__cell--empty" style={{ background: "transparent", border: "none" }}>
              {d}
            </div>
          ))}
        </div>

        <div className="heatmap">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} className="heatmap__cell heatmap__cell--empty" />
          ))}
          {monthData?.dailyBreakdown.map((day) => (
            <div
              key={day.date}
              className={`heatmap__cell heatmap__cell--${classifyDay(day.progress, day.total)}`}
              title={`${day.date}: ${day.progress}%`}
            >
              {new Date(day.date).getDate()}
            </div>
          ))}
        </div>

        <div className="heatmap__legend">
          <span>
            <span className="legend-dot" style={{ background: "rgba(46,230,168,0.5)" }} />
            Excellent (≥80%)
          </span>
          <span>
            <span className="legend-dot" style={{ background: "rgba(255,176,32,0.5)" }} />
            Average (40–79%)
          </span>
          <span>
            <span className="legend-dot" style={{ background: "rgba(255,59,78,0.5)" }} />
            Missed (&lt;40%)
          </span>
        </div>
      </section>
    </>
  );
}
