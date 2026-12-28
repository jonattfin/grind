import { FOCUS_TEMPLATES } from "./focus-config";

type HeaderBarProps = {
  activeIndex: number;
  mode?: "work" | "break";
};

export function HeaderBar({ activeIndex, mode = "work" }: HeaderBarProps) {
  return (
    <header className="header-strip">
      <div className="brand-group">
        <span className="brand-title">GRIND</span>
        <span className="mode-badge">{mode === "break" ? "BREAK · 10m" : `THEME ${activeIndex + 1} / ${FOCUS_TEMPLATES.length} · 50m · AUTO`}</span>
      </div>
    </header>
  );
}
