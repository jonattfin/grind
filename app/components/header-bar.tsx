import { FOCUS_TEMPLATES } from "./focus-config";

type HeaderBarProps = {
  activeIndex: number;
  mode?: "work" | "break";
};

export function HeaderBar({ activeIndex, mode = "work" }: HeaderBarProps) {
  return (
    <header className="header-strip">
      <div className="brand-group">
        <span className="brand-title">Parallel Focus</span>
        <span className="mode-badge">{mode === "break" ? "Break" : `${activeIndex + 1} / ${FOCUS_TEMPLATES.length}`}</span>
      </div>
    </header>
  );
}
