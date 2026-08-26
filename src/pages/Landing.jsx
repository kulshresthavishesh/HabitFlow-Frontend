import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Rocket,
  LayoutDashboard,
  PlusCircle,
  CheckCircle2,
  BarChart3,
  Flame,
  Check,
  Droplet,
  TrendingUp,
} from "lucide-react";
import { progressApi } from "../api/progressApi.js";
import { animateValue } from "../utils/helpers.js";

export default function Landing() {
  const [habitsCount, setHabitsCount] = useState(0);
  const [uptime, setUptime] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hudValue, setHudValue] = useState(0);

  useEffect(() => {
    (async () => {
      const [daily, streak] = await Promise.all([progressApi.getDaily(), progressApi.getStreak()]);
      animateValue(0, 4, 900, setHabitsCount);
      animateValue(0, 82, 900, setUptime);
      animateValue(0, streak.longestStreak || 12, 900, setBestStreak);
      animateValue(0, daily.progress, 1100, setHudValue);
    })();
  }, []);

  return (
    <>
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <span className="brand__mark">
            <span>HF</span>
          </span>
          <span className="brand__name">
            Habit<em>Flow</em>
          </span>
        </Link>
        <div className="landing-nav__links">
          <a href="#how">How It Works</a>
          <a href="#tracking">Daily Tracking</a>
          <a href="#analytics">Analytics</a>
          <a href="#streaks">Streaks</a>
          <a href="#reports">Reports</a>
        </div>
        <div className="landing-nav__cta">
          <Link to="/dashboard" className="btn btn--ghost btn--sm">
            Explore Dashboard
          </Link>
          <Link to="/dashboard" className="btn btn--primary btn--sm">
            Start Tracking
          </Link>
        </div>
      </nav>

      <main id="main">
        {/* HERO */}
        <section className="hero">
          <div>
            <div className="hero__eyebrow eyebrow">Hero command center // online</div>
            <h1>
              Build Discipline.
              <br />
              Track <em>Progress</em>.
              <br />
              Become Better Every Day.
            </h1>
            <p className="hero__tagline">
              HabitFlow turns your daily habits into a mission log — real targets, real streaks, and analytics sharp
              enough to keep you honest.
            </p>
            <div className="hero__ctas">
              <Link to="/dashboard" className="btn btn--primary">
                <Rocket size={16} /> Start Tracking
              </Link>
              <Link to="/dashboard" className="btn btn--outline">
                <LayoutDashboard size={16} /> Explore Dashboard
              </Link>
            </div>
            <div className="hero__stats">
              <div>
                <div className="hero__stat-num">{habitsCount}</div>
                <div className="hero__stat-label">Habit types</div>
              </div>
              <div>
                <div className="hero__stat-num">{uptime}%</div>
                <div className="hero__stat-label">Avg. consistency</div>
              </div>
              <div>
                <div className="hero__stat-num">{bestStreak}</div>
                <div className="hero__stat-label">Day best streak</div>
              </div>
            </div>
          </div>

          <div className="hero-hud" aria-hidden="true">
            <div className="hero-hud__ring hero-hud__ring--outer" />
            <div className="hero-hud__ring" />
            <div className="hero-hud__ring hero-hud__ring--inner" />
            <div className="hero-hud__core">
              <div className="hero-hud__core-value">{hudValue}%</div>
              <div className="hero-hud__core-label">Today</div>
            </div>
            <div className="hero-hud__tick hero-hud__tick--1">
              <span className="dot" />
              Workout
            </div>
            <div className="hero-hud__tick hero-hud__tick--2">
              <span className="dot" />
              Study
            </div>
            <div className="hero-hud__tick hero-hud__tick--3">
              <span className="dot" />
              Water
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="how">
          <div className="section__head">
            <span className="eyebrow">Protocol</span>
            <h2>How HabitFlow works</h2>
            <p>Four steps between "I should probably do this" and an actual, measured streak.</p>
          </div>
          <div className="how-grid">
            {[
              { n: "01", Icon: PlusCircle, title: "Define your habits", body: "Create any daily target — boolean, number, quantity, or duration. Yours, not a template's." },
              { n: "02", Icon: CheckCircle2, title: "Log daily", body: "Check off missions or log real values in seconds — built for a 10-second daily habit, not a chore." },
              { n: "03", Icon: BarChart3, title: "See the pattern", body: "Daily, weekly, and monthly progress, calculated automatically — no spreadsheets required." },
              { n: "04", Icon: Flame, title: "Protect the streak", body: "Current streak, longest streak, and the exact day you need to show up for." },
            ].map((card) => (
              <div className="panel how-card" key={card.n}>
                <div className="how-card__index">{card.n}</div>
                <div className="how-card__icon">
                  <card.Icon size={19} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURE ROWS */}
        <section className="section">
          <div className="feature-row" id="tracking">
            <div className="feature-row__copy">
              <span className="eyebrow">Daily tracking</span>
              <h3 style={{ marginTop: 16 }}>Every habit type, tracked the right way</h3>
              <p>
                Boolean check-offs for "did I do it," and real numbers for calories, litres, and hours — HabitFlow
                calculates completion the way it's actually measured.
              </p>
              <ul className="feature-row__list">
                <li>
                  <Check size={16} /> Boolean, number, quantity &amp; duration habits
                </li>
                <li>
                  <Check size={16} /> Automatic target vs. actual comparison
                </li>
                <li>
                  <Check size={16} /> One tap to log, one glance to check status
                </li>
              </ul>
            </div>
            <div className="panel feature-row__visual">
              <div className="mission-card__top" style={{ marginBottom: 16 }}>
                <div className="flex gap-3 items-center">
                  <div className="mission-card__icon">
                    <Droplet size={20} />
                  </div>
                  <div>
                    <div className="mission-card__title">Water</div>
                    <div className="mission-card__target">Target: 3 litres</div>
                  </div>
                </div>
                <span className="badge badge--pending">83%</span>
              </div>
              <div className="mission-card__progress-row">
                <span>Progress</span>
                <span>
                  <strong>2.5</strong> / 3 litres
                </span>
              </div>
              <div className="pbar" style={{ marginTop: 8 }}>
                <div className="pbar__fill" style={{ width: "83%" }} />
              </div>
            </div>
          </div>

          <div className="feature-row feature-row--reverse" id="analytics">
            <div className="panel feature-row__visual">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div className="stat-card__label">Weekly Performance</div>
                  <div className="stat-card__value" style={{ marginTop: 8 }}>
                    80%
                  </div>
                </div>
                <div className="stat-card__icon stat-card__icon--blue" style={{ width: 44, height: 44 }}>
                  <TrendingUp size={20} />
                </div>
              </div>
              <div className="day-bars" style={{ height: 100, marginTop: 20 }}>
                {[100, 80, 60, 100, 80].map((h, i) => (
                  <div className="day-bar" key={i}>
                    <div className="day-bar__track">
                      <div className="day-bar__fill" style={{ height: `${h}%` }} />
                    </div>
                    <span className="day-bar__label">{["M", "T", "W", "T", "F"][i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="feature-row__copy">
              <span className="eyebrow">Progress analytics</span>
              <h3 style={{ marginTop: 16 }}>Daily, weekly, monthly — automatically</h3>
              <p>
                Every completion rolls up into weekly and monthly performance, so you always know if you're actually
                improving or just feeling productive.
              </p>
              <ul className="feature-row__list">
                <li>
                  <Check size={16} /> Completion % calculated from real logs
                </li>
                <li>
                  <Check size={16} /> Trend charts across weeks and months
                </li>
                <li>
                  <Check size={16} /> Calendar heatmap of good vs. missed days
                </li>
              </ul>
            </div>
          </div>

          <div className="feature-row" id="streaks">
            <div className="feature-row__copy">
              <span className="eyebrow">Streak system</span>
              <h3 style={{ marginTop: 16 }}>A streak only counts if it's earned</h3>
              <p>
                A successful day means every active habit was completed — no partial credit, no vanity numbers.
                That's what makes the streak worth protecting.
              </p>
              <ul className="feature-row__list">
                <li>
                  <Check size={16} /> Current streak &amp; all-time best streak
                </li>
                <li>
                  <Check size={16} /> Streak-safe grace window until midnight
                </li>
                <li>
                  <Check size={16} /> Full streak history on your profile
                </li>
              </ul>
            </div>
            <div className="panel feature-row__visual streak-block">
              <div className="streak-flame">
                <Flame size={34} />
              </div>
              <div className="streak-block__count">6</div>
              <div className="streak-block__label">Day Streak</div>
              <p className="streak-block__hype">You're on fire. Keep going.</p>
              <div className="streak-block__best">
                Longest streak: <strong>12 days</strong>
              </div>
            </div>
          </div>

          <div className="feature-row feature-row--reverse" id="reports">
            <div className="panel feature-row__visual">
              <div className="tab-group" style={{ marginBottom: 16 }}>
                <button className="is-active">Weekly</button>
                <button>Monthly</button>
                <button>Custom</button>
              </div>
              <div className="mission-card__progress-row">
                <span>Completion Rate</span>
                <strong>80%</strong>
              </div>
              <div className="mission-card__progress-row mt-2">
                <span>Tasks Completed</span>
                <strong>28</strong>
              </div>
              <div className="mission-card__progress-row mt-2">
                <span>Current Streak</span>
                <strong>6 days</strong>
              </div>
            </div>
            <div className="feature-row__copy">
              <span className="eyebrow">Reports</span>
              <h3 style={{ marginTop: 16 }}>Pull a report for any range</h3>
              <p>
                Daily, weekly, monthly, or a fully custom date range — see completion rate, missed tasks, and streak
                data in one place, ready to export.
              </p>
              <ul className="feature-row__list">
                <li>
                  <Check size={16} /> Daily / weekly / monthly / custom range
                </li>
                <li>
                  <Check size={16} /> Export-ready summary layout
                </li>
                <li>
                  <Check size={16} /> Habit-by-habit consistency breakdown
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="final-cta">
          <span className="eyebrow" style={{ justifyContent: "center" }}>
            Mission briefing
          </span>
          <h2 style={{ marginTop: 16 }}>Your next streak starts today.</h2>
          <p>No credit card, no setup friction — just your habits, tracked properly.</p>
          <div className="final-cta__ctas">
            <Link to="/dashboard" className="btn btn--primary">
              <Rocket size={16} /> Start Tracking
            </Link>
            <Link to="/habits" className="btn btn--outline">
              Create your first habit
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>© 2026 HabitFlow. Built for people who show up.</span>
        <span className="mono">v1.0.0 — Command Center</span>
      </footer>
    </>
  );
}
