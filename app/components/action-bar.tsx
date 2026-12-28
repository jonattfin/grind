type ActionBarProps = {
  remainingCells: number;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
};

export function ActionBar({ remainingCells, isRunning, onToggle, onReset }: ActionBarProps) {
  const mins = Math.floor(remainingCells / 60);
  const secs = remainingCells % 60;
  const eatenPercent = (1 - remainingCells / 3000) * 100;

  return (
    <section className="action-bar" aria-label="Timer controls">
      <div className="timer-block">
        <div className={`countdown-display ${isRunning ? "running" : ""}`}>{String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}</div>
        <div className="cells-meta">{remainingCells.toLocaleString()} left · {eatenPercent.toFixed(1)}% eaten</div>
      </div>
      <div className="controls-cluster">
        <button type="button" className="btn-ghost" onClick={onReset}>Reset</button>
        <button type="button" className={`btn-primary ${isRunning ? "paused-state" : ""}`} onClick={onToggle}>{isRunning ? "Pause" : "Play"}</button>
      </div>
    </section>
  );
}
