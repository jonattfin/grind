import type { FocusTemplate } from "./focus-config";

type FlowchartProps = {
  templates: FocusTemplate[];
  activeIndex: number;
  completed: boolean[];
  onSelect: (index: number) => void;
};

const phases = [
  { label: "Morning", indices: [0, 1, 2] },
  { label: "Midday", indices: [3, 4, 5] },
  { label: "Afternoon", indices: [6, 7] },
];

export function Flowchart({ templates, activeIndex, completed, onSelect }: FlowchartProps) {
  return (
    <aside className="mermaid-panel" aria-label="8-Hour Workday Flow Diagram">
      <div className="mermaid-header">
        <span className="mermaid-title">flowchart LR · 8-Hour Workday</span>
        <div className="mermaid-legend">
          <span><i className="legend-dot done" />Completed</span>
          <span><i className="legend-dot active" />Active</span>
          <span><i className="legend-dot upcoming" />Upcoming</span>
        </div>
      </div>
      <div className="mermaid-flow">
        {phases.map((phase, phaseIndex) => (
          <div key={phase.label}>
            {phaseIndex > 0 && <div className="m-bridge-arrow">↓</div>}
            <div className="mermaid-subgraph">
              <div className="mermaid-subgraph-label">{phase.label}</div>
              <div className="mermaid-subgraph-nodes">
                {phase.indices.map((index, nodeIndex) => (
                  <div key={templates[index].word} style={{ display: "contents" }}>
                    {nodeIndex > 0 && <span className="m-arrow">↓</span>}
                    <button
                      type="button"
                      className={`m-node ${completed[index] ? "completed" : ""} ${index === activeIndex ? "active" : ""}`}
                      onClick={() => onSelect(index)}
                    >
                      <span className="m-node-id">H{index + 1}</span>
                      <span className="m-node-label">{templates[index].word}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
