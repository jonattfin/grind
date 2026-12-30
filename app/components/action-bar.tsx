"use client";

import Link from "next/link";

type ActionBarProps = {
  isRunning: boolean;
  mode: "work" | "break";
  onToggle: () => void;
  onReset: () => void;
  onNext: () => void;
  onStats: () => void;
};

export function ActionBar({ isRunning, mode, onToggle, onReset, onNext, onStats }: ActionBarProps) {
  return (
    <section className="action-bar" aria-label="Timer controls">
      <div className="controls-cluster">
        <Link className="btn-ghost app-home-link" href="/" aria-label="Return to home screen">
          <span aria-hidden="true">←</span>
          <span>Home</span>
        </Link>
        <button type="button" className="btn-ghost" onClick={onStats} aria-label="Open statistics">
          <span aria-hidden="true">▦</span>
          <span>Stats</span>
        </button>
        <button type="button" className="btn-ghost" onClick={onReset} aria-label="Reset timer">
          <span aria-hidden="true">↺</span>
          <span>Reset</span>
        </button>
        {mode === "work" && (
          <button type="button" className="btn-ghost" onClick={onNext} aria-label="Next theme">
            <span aria-hidden="true">→</span>
            <span>Next</span>
          </button>
        )}
        <button type="button" className={`btn-primary ${isRunning ? "paused-state" : ""}`} onClick={onToggle} aria-label={isRunning ? "Pause timer" : "Start timer"}>
          <span aria-hidden="true">{isRunning ? "Ⅱ" : "▶"}</span>
          <span>{isRunning ? "Pause" : "Start"}</span>
        </button>
      </div>
    </section>
  );
}
