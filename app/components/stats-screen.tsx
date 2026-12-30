"use client";

import type { CSSProperties } from "react";
import { FOCUS_TEMPLATES } from "./focus-config";

type StatsScreenProps = {
  elapsedByTheme: number[];
  paused: boolean;
  windActive: boolean;
  onClose: () => void;
};

export function StatsScreen({ elapsedByTheme, paused, windActive, onClose }: StatsScreenProps) {
  const formatElapsed = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return hours > 0
      ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  return (
    <section className={`stats-screen ${paused ? "stats-paused" : ""}`} aria-label="Focus statistics">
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
      <div className="stats-grid">
        {FOCUS_TEMPLATES.map((theme, index) => (
          <article
            className="stat-tile theme-time-tile"
            key={theme.word}
            style={{ "--theme-accent": theme.accent } as CSSProperties}
          >
            <span className="stat-period">{theme.word}</span>
            <strong>{formatElapsed(elapsedByTheme[index] ?? 0)}</strong>
            <span className="stat-unit">total focus time</span>
          </article>
        ))}
      </div>
    </section>
  );
}
