"use client";

type PomodoroRecord = {
  completedAt: string;
};

type StatsScreenProps = {
  history: PomodoroRecord[];
  paused: boolean;
  windActive: boolean;
  onClose: () => void;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function startOfWeek(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay();
  start.setDate(start.getDate() - ((day + 6) % 7));
  return start.getTime();
}

export function StatsScreen({ history, paused, windActive, onClose }: StatsScreenProps) {
  const now = new Date();
  const dayStart = startOfDay(now);
  const weekStart = startOfWeek(now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const today = history.filter((item) => new Date(item.completedAt).getTime() >= dayStart).length;
  const week = history.filter((item) => new Date(item.completedAt).getTime() >= weekStart).length;
  const month = history.filter((item) => new Date(item.completedAt).getTime() >= monthStart).length;
  const level = Math.floor(history.length / 8) + 1;
  const levelProgress = history.length % 8;

  return (
    <section className={`stats-screen ${paused ? "stats-paused" : ""}`} aria-label="Pomodoro statistics">
      {windActive && (
        <div className="stats-wind" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>
      )}
      <header className="stats-header">
        <div>
          <span className="stats-eyebrow">Focus log</span>
          <h1>Stats</h1>
        </div>
        <button type="button" className="stats-close" onClick={onClose} aria-label="Close statistics">
          ×
        </button>
      </header>
      <div className="stats-rank-row">
        <div className="stats-rank">
          <span>Focus rank</span>
          <strong>LV.{level}</strong>
        </div>
        <div className="stats-xp">
          <div>
            <span>Next rank</span>
            <strong>{levelProgress} / 8</strong>
          </div>
          <div className="stats-xp-track">
            <span style={{ width: `${(levelProgress / 8) * 100}%` }} />
          </div>
        </div>
      </div>
      <div className="stats-grid">
        <article className="stat-tile">
          <span className="stat-period">Today</span>
          <strong>{today}</strong>
          <span className="stat-unit">{today === 1 ? "pomodoro" : "pomodoros"}</span>
        </article>
        <article className="stat-tile">
          <span className="stat-period">This week</span>
          <strong>{week}</strong>
          <span className="stat-unit">{week === 1 ? "pomodoro" : "pomodoros"}</span>
        </article>
        <article className="stat-tile">
          <span className="stat-period">This month</span>
          <strong>{month}</strong>
          <span className="stat-unit">{month === 1 ? "pomodoro" : "pomodoros"}</span>
        </article>
      </div>
    </section>
  );
}
