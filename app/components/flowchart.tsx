import type { FocusTemplate } from "./focus-config";
import type { CSSProperties } from "react";

type FlowchartProps = {
  templates: FocusTemplate[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

export function Flowchart({ templates, activeIndex, onSelect }: FlowchartProps) {
  const lanes = [
    { label: "Problems", node: "PROBLEMS", detail: "Three active streams", indices: [0] },
    { label: "Parallel agents", node: "AGENTS", detail: "Workstreams run together", indices: [1, 2, 3] },
    { label: "Shared verification", node: "PROOF", detail: "Test + review each stream", indices: [4, 5] },
    { label: "Parallel delivery", node: "SHIP", detail: "Deploy independent outcomes", indices: [6, 7] },
  ];

  return (
    <aside className="mermaid-panel" aria-label="AI-native engineering workflow">
      <div className="mermaid-header">
        <span className="mermaid-title">flowchart LR · AI-native loop</span>
        <div className="mermaid-legend">
          <span><i className="legend-dot active" />Active theme</span>
          <span><i className="legend-dot upcoming" />Parallel lane</span>
        </div>
      </div>
      <div className="parallel-flow">
        {lanes.map((lane, laneIndex) => (
          <div className="parallel-stage" key={lane.node}>
            {laneIndex > 0 && <span className="parallel-arrow" aria-hidden="true">→</span>}
            <div className="parallel-lane">
              <span className="parallel-lane-label">{lane.label}</span>
              {lane.indices.length === 1 ? (
                <button
                  type="button"
                  className={`m-node ${lane.indices[0] === activeIndex ? "active" : ""}`}
                  onClick={() => onSelect(lane.indices[0])}
                  style={{
                    "--node-accent": templates[lane.indices[0]].accent,
                    "--node-accent-rgb": templates[lane.indices[0]].accentRgb,
                  } as CSSProperties}
                >
                  <span className="m-node-id">T{lane.indices[0] + 1}</span>
                  <span className="m-node-label">{templates[lane.indices[0]].word}</span>
                  <span className="m-node-detail">{templates[lane.indices[0]].def}</span>
                </button>
              ) : (
                <div className="parallel-nodes">
                  {lane.indices.map((index, parallelIndex) => (
                    <button
                      type="button"
                      className={`m-node ${index === activeIndex ? "active" : ""}`}
                      key={templates[index].word}
                      onClick={() => onSelect(index)}
                      style={{
                        "--node-accent": templates[index].accent,
                        "--node-accent-rgb": templates[index].accentRgb,
                      } as CSSProperties}
                    >
                      <span className="m-node-id">T{index + 1}</span>
                      <span className="m-node-label">{templates[index].word}</span>
                      <span className="m-node-detail">{templates[index].def}</span>
                      {lane.node === "AGENTS" && (
                        <span className="m-node-stream">Problem {parallelIndex + 1}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
