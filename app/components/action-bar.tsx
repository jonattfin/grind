"use client";

type ActionBarProps = {
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
  onStop: () => void;
  showStop: boolean;
  onStats: () => void;
  themes: string[];
  activeTheme: number;
  onThemeChange: (index: number) => void;
};

export function ActionBar({ isRunning, onToggle, onReset, onStop, showStop, onStats, themes, activeTheme, onThemeChange }: ActionBarProps) {
  return (
    <section className="action-bar" aria-label="Timer controls">
      <div className="controls-cluster">
        <button type="button" className="btn-ghost" onClick={onStats} aria-label="Open statistics">
          <span aria-hidden="true">▦</span>
          <span>Stats</span>
        </button>
        <button type="button" className="btn-ghost" onClick={onReset} aria-label="Reset timer">
          <span aria-hidden="true">↺</span>
          <span>Reset</span>
        </button>
        <select
          className="theme-select"
          aria-label="Current engineering theme"
          value={activeTheme}
          onChange={(event) => onThemeChange(Number(event.target.value))}
        >
          {themes.map((theme, index) => (
            <option value={index} key={theme}>
              {theme}
            </option>
          ))}
        </select>
        {showStop && (
          <button type="button" className="btn-ghost" onClick={onStop} aria-label="Stop current theme">
            <span aria-hidden="true">■</span>
            <span>Stop</span>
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
