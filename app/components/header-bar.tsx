type HeaderBarProps = {
  activeIndex: number;
  autoAdvance: boolean;
  onAutoAdvance: () => void;
  onResetDay: () => void;
};

export function HeaderBar({ activeIndex, autoAdvance, onAutoAdvance, onResetDay }: HeaderBarProps) {
  return (
    <header className="header-strip">
      <div className="brand-group">
        <span className="brand-title">GRIND</span>
        <span className="mode-badge">HOUR {activeIndex + 1} / 8 · 50m</span>
      </div>
      <div className="header-controls">
        <button type="button" className={`btn-ghost ${autoAdvance ? "toggle-on" : ""}`} onClick={onAutoAdvance}>Auto-Advance: {autoAdvance ? "On" : "Off"}</button>
        <button type="button" className="btn-ghost btn-danger-ghost" onClick={onResetDay}>Reset Day</button>
      </div>
    </header>
  );
}
