"use client";

import { Check } from "lucide-react";
import { LEARNING_ROWS, STREAK_DAYS } from "@/lib/data";

function LearningCard() {
  const radius = 39.7;
  const circumference = 2 * Math.PI * radius;
  const progress = 0.85;
  const dash = circumference * progress;

  return (
    <section className="rail-card learning-card" aria-labelledby="learning-title">
      <h2 className="rail-title" id="learning-title">
        Learning Progress
      </h2>

      <div className="learning-overview">
        <div className="donut-wrap">
          <svg className="donut" viewBox="0 0 90 90" aria-hidden="true">
            <defs>
              <linearGradient id="donutGrad" x1="15" y1="10" x2="78" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#23e6ff" />
                <stop offset="0.5" stopColor="#15dcf5" />
                <stop offset="1" stopColor="#08efbc" />
              </linearGradient>
              <filter id="donutGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              stroke="#173765"
              strokeWidth="9.4"
              opacity="0.92"
            />
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              stroke="url(#donutGrad)"
              strokeWidth="9.4"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference - dash}`}
              transform="rotate(-90 45 45)"
              filter="url(#donutGlow)"
              className="donut-arc"
            />
          </svg>
          <span className="donut-label">85%</span>
        </div>

        <div className="learning-summary">
          <div className="learning-summary-label">Your Progress</div>
          <div className="learning-summary-score">85 / 100</div>
          <div className="learning-summary-sub">Lessons Completed</div>
        </div>
      </div>

      <div className="learning-rows">
        {LEARNING_ROWS.map((row) => (
          <div className="learning-row" key={row.name}>
            <div className="learning-row-head">
              <span>{row.name}</span>
              <span>{row.value}%</span>
            </div>
            <div className="learning-track">
              <span
                className="learning-fill"
                style={{ width: `${row.fill}%`, background: row.gradient }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function GoalsCard({ goals, completionLabel, onToggleGoal }) {
  return (
    <section className="rail-card goals-card" aria-labelledby="goals-title">
      <div className="goals-head">
        <h2 className="rail-title" id="goals-title">
          Today’s Goals
        </h2>
        <span className="goals-progress">{completionLabel}</span>
      </div>

      <div className="goals-list">
        {goals.map((goal) => (
          <button
            key={goal.id}
            type="button"
            className={`goal-row ${goal.done ? "done" : ""}`}
            onClick={() => onToggleGoal(goal.id)}
            aria-pressed={goal.done}
          >
            <span className="goal-check">
              {goal.done && <Check size={17} strokeWidth={3.1} />}
            </span>
            <span className="goal-label">{goal.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function StreakCard() {
  return (
    <section className="rail-card streak-card" aria-labelledby="streak-title">
      <div className="streak-top">
        <h2 className="rail-title" id="streak-title">
          Streak
        </h2>
        <div className="streak-flame" aria-hidden="true">
          <span className="streak-flame-glow" />
          <svg className="streak-flame-svg" viewBox="0 0 48 54" fill="none">
            <defs>
              <linearGradient id="flameOuter" x1="28" y1="2" x2="17" y2="53" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#ff9a2f" />
                <stop offset="0.45" stopColor="#ff6d18" />
                <stop offset="1" stopColor="#ff5a12" />
              </linearGradient>
              <linearGradient id="flameInner" x1="25" y1="24" x2="24" y2="51" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#ffe75a" />
                <stop offset="1" stopColor="#ffc51c" />
              </linearGradient>
            </defs>
            <path
              d="M25.5 1.5C27.4 8.4 33.1 11.4 34.6 18.8C36.4 17.1 37.9 14.8 38.5 11.7C43.2 17.2 46.6 24.2 46 33.2C45.1 44.6 36.8 52.5 25 52.5C13.5 52.5 4.4 45 3.5 34.7C2.8 27 6.5 21.1 10.1 16.6C10.3 20.6 12 23.5 15.1 24.5C13.7 18.4 18.4 10.6 25.5 1.5Z"
              fill="url(#flameOuter)"
            />
            <path
              d="M25 23.2C28.7 28.7 34.6 32.6 34.3 40C33.9 47 29.8 50.5 24.5 50.5C18.8 50.5 14.5 46.5 14.8 40C15 35.5 18.2 32.3 20 28.6C21.1 31.1 22.3 32.6 24.1 33.6C23.5 29.6 24 26.1 25 23.2Z"
              fill="url(#flameInner)"
            />
            <path
              d="M25 36.2C27.2 39.2 30 41.7 29.5 45.2C29.1 48.3 27.2 50.3 24.8 50.3C22 50.3 19.8 48.2 20 45.4C20.2 42.1 22.8 39.2 25 36.2Z"
              fill="#fff4b5"
            />
          </svg>
        </div>
        <div className="streak-copy">
          <div className="streak-days">24 Days</div>
          <div className="streak-keep">Keep going!</div>
        </div>
      </div>

      <div className="streak-chart" aria-label="Weekly activity streak">
        {STREAK_DAYS.map((item, index) => (
          <div className="streak-col" key={`${item.day}-${index}`}>
            <div className="streak-bar-space">
              <span
                className="streak-bar"
                style={{
                  height: `${item.height}px`,
                  background: item.gradient,
                  animationDelay: `${index * 70}ms`,
                }}
              />
            </div>
            <span className="streak-day">{item.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function RightRail({ goals, completionLabel, onToggleGoal }) {
  return (
    <aside className="right-rail" aria-label="Progress and goals">
      <LearningCard />
      <GoalsCard goals={goals} completionLabel={completionLabel} onToggleGoal={onToggleGoal} />
      <StreakCard />
    </aside>
  );
}
