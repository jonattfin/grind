type HeaderBarProps = {
  activeIndex: number;
  autoAdvance: boolean;
  onAutoAdvance: () => void;
  onEdit: () => void;
  onUpload: () => void;
  onClearImage: () => void;
  onResetBlock: () => void;
  onResetDay: () => void;
  hasCustomImage: boolean;
};

export function HeaderBar({ activeIndex, autoAdvance, onAutoAdvance, onEdit, onUpload, onClearImage, onResetBlock, onResetDay, hasCustomImage }: HeaderBarProps) {
  return (
    <header className="header-strip">
      <div className="brand-group">
        <span className="brand-title">GRIND</span>
        <span className="mode-badge">HOUR {activeIndex + 1} / 8 · 50m</span>
      </div>
      <div className="header-controls">
        <button type="button" className={`btn-ghost ${autoAdvance ? "toggle-on" : ""}`} onClick={onAutoAdvance}>Auto-Advance: {autoAdvance ? "On" : "Off"}</button>
        <button type="button" className="btn-ghost" onClick={onEdit}>Edit Text</button>
        <button type="button" className="btn-ghost" onClick={onUpload}>Upload Image</button>
        {hasCustomImage && <button type="button" className="btn-ghost" onClick={onClearImage}>Clear Image</button>}
        <button type="button" className="btn-ghost" onClick={onResetBlock}>Reset Block</button>
        <button type="button" className="btn-ghost btn-danger-ghost" onClick={onResetDay}>Reset Day</button>
      </div>
    </header>
  );
}
