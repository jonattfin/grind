type ActionBarProps = {
  isRunning: boolean;
  mode: "work" | "break";
  onToggle: () => void;
  onReset: () => void;
  onNext: () => void;
};

export function ActionBar({ isRunning, mode, onToggle, onReset, onNext }: ActionBarProps) {
  return (
    <section className="action-bar" aria-label="Timer controls">
      <div className="controls-cluster">
        <button type="button" className="btn-ghost" onClick={onReset}>Reset</button>
        {mode === "work" && (
          <button type="button" className="btn-ghost" onClick={onNext}>Next</button>
        )}
        <button type="button" className={`btn-primary ${isRunning ? "paused-state" : ""}`} onClick={onToggle}>{isRunning ? "Pause" : "Play"}</button>
      </div>
    </section>
  );
}
