"use client";

import { useEffect, useRef } from "react";
import type { FocusTemplate } from "./focus-config";

type PosterProps = {
  template: FocusTemplate;
  word: string;
  pos: string;
  def: string;
  eatenCount: number;
  completed: boolean;
};

const COLS = 50;
const ROWS = 60;
const TOTAL_CELLS = COLS * ROWS;

export function Poster({ template, word, pos, def, eatenCount, completed }: PosterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cw = canvas.width / COLS;
    const ch = canvas.height / ROWS;
    ctx.fillStyle = "#0a0a0c";
    for (let i = 0; i < eatenCount; i++) {
      const x = i % COLS;
      const y = Math.floor(i / COLS);
      ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
    }
  }, [eatenCount]);

  return (
    <main className="hero-stage" style={{
      backgroundImage: `linear-gradient(rgba(8,8,10,.28),rgba(8,8,10,.28)),url("${template.image}")`,
    }}>
      <div className={`poster-frame ${completed ? "finished" : ""}`} style={{ borderColor: template.accent }}>
        <div className="poster-art">
          <div className="poster-typography">
            <div className="poster-rule" />
            <div className="poster-word">{word}</div>
            <div className="poster-pos">{pos}</div>
            <div className="poster-def">{def}</div>
          </div>
          <div className="poster-bottom-nodes" aria-hidden="true">
            <span className="ps-node tri">△</span>
            <span className="ps-node cir">○</span>
            <span className="ps-node cro">×</span>
            <span className="ps-node squ">□</span>
          </div>
        </div>
        <canvas ref={canvasRef} id="eaterCanvas" />
      </div>
    </main>
  );
}
