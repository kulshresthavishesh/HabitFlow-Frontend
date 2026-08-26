import { useState } from "react";
import { Sparkles, Download, FileBarChart, Percent, CheckCircle2, XCircle, Flame, Trophy, Activity } from "lucide-react";
import StatsCard from "../components/StatsCard.jsx";
import { reportsApi } from "../api/reportsApi.js";
import { progressApi } from "../api/progressApi.js";
import { useToast } from "../context/ToastContext.jsx";
import { formatShortDate, formatFullDate, toDateKey, addDays } from "../utils/helpers.js";

const PERIODS = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "custom", label: "Custom Range" },
];

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [startDate, setStartDate] = useState(toDateKey(addDays(new Date(), -6)));
  const [endDate, setEndDate] = useState(toDateKey(new Date()));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const showToast = useToast();

  async function generateReport() {
    if (period === "custom" && (!startDate || !endDate)) {
      showToast("Pick both a start and end date first", "error");
      return;
    }
    if (period === "custom" && startDate > endDate) {
      showToast("Start date must be before end date", "error");
      return;
    }

    setLoading(true);
    const opts = period === "custom" ? { period: "custom", startDate, endDate } : { period };
    const [reportRes, streakRes] = await Promise.all([reportsApi.generate(opts), progressApi.getStreak()]);
    setReport({ ...reportRes, streak: streakRes });
    setLoading(false);
  }

  function exportReport() {
    if (!report) {
      showToast("Generate a report first", "error");
      return;
    }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `habitflow-report-${report.period.startDate}-to-${report.period.endDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Report exported as JSON", "success");
  }

  const avgProgress = report
    ? Math.round(report.dailyBreakdown.reduce((sum, d) => sum + d.progress, 0) / report.dailyBreakdown.length)
    : 0;

  return (
    <>
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 24 }}>Reports</h2>
          <p className="text-secondary">Generate a performance report for any period.</p>
        </div>
      </div>

      <div className="panel" style={{ padding: 24, marginBottom: 24 }}>
        <div className="flex items-center justify-between gap-4" style={{ flexWrap: "wrap" }}>
          <div className="tab-group">
            {PERIODS.map((p) => (
              <button key={p.key} className={period === p.key ? "is-active" : ""} onClick={() => setPeriod(p.key)}>
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn btn--primary" onClick={generateReport} disabled={loading}>
              <Sparkles size={16} /> {loading ? "Generating..." : "Generate Report"}
            </button>
            <button className="btn btn--outline" onClick={exportReport}>
              <Download size={16} /> Export Report
            </button>
          </div>
        </div>

        {period === "custom" && (
          <div className="field-row mt-4">
            <div className="field">
              <label htmlFor="r-start">Start date</label>
              <input id="r-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="r-end">End date</label>
              <input id="r-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      {!report ? (
        <div className="panel empty-state">
          <FileBarChart size={40} />
          <h4>No report generated yet</h4>
          <p>Pick a period above and hit Generate Report to see your performance summary.</p>
        </div>
      ) : (
        <>
          <div className="panel" style={{ padding: 24, marginBottom: 24 }}>
            <div className="eyebrow">Period</div>
            <h3 style={{ marginTop: 8 }}>
              {formatFullDate(report.period.startDate)} — {formatFullDate(report.period.endDate)}
            </h3>
            <p className="text-secondary mt-2" style={{ fontSize: 13 }}>
              {report.totalDays} day{report.totalDays === 1 ? "" : "s"} · {report.totalHabits} active habits tracked
            </p>
          </div>

          <div className="section-head">
            <h2 style={{ fontSize: 16 }}>Performance Summary</h2>
          </div>
          <div className="grid-stats mt-2">
            <StatsCard label="Completion Rate" value={report.progress} suffix="%" icon={Percent} tone="blue" />
            <StatsCard label="Tasks Completed" value={report.totalCompleted} icon={CheckCircle2} tone="success" />
            <StatsCard label="Tasks Missed" value={report.pending} icon={XCircle} tone="red" />
            <StatsCard label="Current Streak" value={report.streak.currentStreak} suffix=" days" icon={Flame} tone="red" />
            <StatsCard label="Longest Streak" value={report.streak.longestStreak} suffix=" days" icon={Trophy} tone="cyan" />
            <StatsCard label="Average Progress" value={avgProgress} suffix="%" icon={Activity} tone="blue" />
          </div>

          <div className="panel chart-card mt-6">
            <div className="section-head" style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 15 }}>Daily Breakdown</h2>
            </div>
            <div>
              {report.dailyBreakdown.map((day) => (
                <div
                  key={day.date}
                  className="mission-card__progress-row"
                  style={{ padding: "10px 0", borderBottom: "1px solid var(--border-subtle)" }}
                >
                  <span>{formatShortDate(day.date)}</span>
                  <div className="flex items-center gap-3" style={{ width: 200 }}>
                    <div className="pbar" style={{ flex: 1 }}>
                      <div className={`pbar__fill ${day.progress < 50 ? "pbar__fill--red" : ""}`} style={{ width: `${day.progress}%` }} />
                    </div>
                    <strong style={{ width: 42, textAlign: "right" }}>{day.progress}%</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
