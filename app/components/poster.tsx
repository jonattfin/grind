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
  activeIndex: number;
};

const COLS = 50;
const ROWS = 60;
const TOTAL_CELLS = COLS * ROWS;
const TRAIL_MAX_LEN = 38;
const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
const TRAIL_PALETTE = [
  [0, 230, 118],
  [0, 229, 255],
  [41, 182, 246],
  [255, 64, 181],
  [255, 75, 62],
  [255, 196, 0],
] as const;

type SnakeBlock = {
  grid: Uint8Array;
  eatenCount: number;
  curX: number;
  curY: number;
  lastDir: number;
};

type TrailSegment = {
  x: number;
  y: number;
  colorT: number;
  life: number;
};

export function Poster({ template, word, pos, def, eatenCount, completed, activeIndex }: PosterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blocksRef = useRef<SnakeBlock[]>(Array.from({ length: 8 }, () => ({
    grid: new Uint8Array(TOTAL_CELLS),
    eatenCount: 0,
    curX: Math.floor(COLS / 2),
    curY: Math.floor(ROWS / 2),
    lastDir: 1,
  })));
  const trailRef = useRef<TrailSegment[]>([]);
  const colorStepRef = useRef(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    if (!maskCtx) return;

    const idxOf = (x: number, y: number) => y * COLS + x;
    const inBounds = (x: number, y: number) => x >= 0 && x < COLS && y >= 0 && y < ROWS;

    const drawEatenCell = (x: number, y: number) => {
      const cw = maskCanvas.width / COLS;
      const ch = maskCanvas.height / ROWS;
      maskCtx.fillStyle = "#0a0a0c";
      maskCtx.fillRect(x * cw - 0.35, y * ch - 0.35, cw + 0.7, ch + 0.7);
    };

    const rebuildMask = () => {
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      const block = blocksRef.current[activeIndex];
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (block.grid[idxOf(x, y)] === 1) drawEatenCell(x, y);
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      maskCanvas.width = canvas.width;
      maskCanvas.height = canvas.height;
      rebuildMask();
    };

    const pickNextCell = (block: SnakeBlock) => {
      const adjacent: Array<{ x: number; y: number; d: number }> = [];
      for (let d = 0; d < DIRS.length; d++) {
        const nx = block.curX + DIRS[d][0];
        const ny = block.curY + DIRS[d][1];
        if (inBounds(nx, ny) && block.grid[idxOf(nx, ny)] === 0) {
          adjacent.push({ x: nx, y: ny, d });
        }
      }
      if (adjacent.length > 0) {
        const forward = adjacent.find((item) => item.d === block.lastDir);
        const choice = forward && Math.random() < 0.5
          ? forward
          : adjacent[Math.floor(Math.random() * adjacent.length)];
        block.lastDir = choice.d;
        return { x: choice.x, y: choice.y };
      }

      let bestDistance = Infinity;
      let bestX = -1;
      let bestY = -1;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (block.grid[idxOf(x, y)] === 0) {
            const dx = x - block.curX;
            const dy = y - block.curY;
            const distance = dx * dx + dy * dy;
            if (distance < bestDistance) {
              bestDistance = distance;
              bestX = x;
              bestY = y;
            }
          }
        }
      }
      return bestX >= 0 ? { x: bestX, y: bestY } : null;
    };

    const block = blocksRef.current[activeIndex];
    const targetCount = Math.min(TOTAL_CELLS, Math.max(0, eatenCount));
    if (eatenCount === 0 && block.eatenCount !== 0) {
      block.grid.fill(0);
      block.eatenCount = 0;
      block.curX = Math.floor(COLS / 2);
      block.curY = Math.floor(ROWS / 2);
      block.lastDir = 1;
      trailRef.current = [];
    }
    while (block.eatenCount < targetCount) {
      if (block.eatenCount > 0 || block.grid[idxOf(block.curX, block.curY)] === 1) {
        const next = pickNextCell(block);
        if (!next) break;
        block.curX = next.x;
        block.curY = next.y;
      }
      const index = idxOf(block.curX, block.curY);
      if (block.grid[index] === 0) {
        block.grid[index] = 1;
        block.eatenCount++;
        drawEatenCell(block.curX, block.curY);
        colorStepRef.current += 0.045;
        trailRef.current.push({ x: block.curX, y: block.curY, colorT: colorStepRef.current, life: 1 });
        if (trailRef.current.length > TRAIL_MAX_LEN) trailRef.current.shift();
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const sampleTrailColor = (t: number) => {
      const scaled = ((((t % 1) + 1) % 1) * TRAIL_PALETTE.length);
      const i0 = Math.floor(scaled) % TRAIL_PALETTE.length;
      const i1 = (i0 + 1) % TRAIL_PALETTE.length;
      const frac = scaled - Math.floor(scaled);
      const c0 = TRAIL_PALETTE[i0];
      const c1 = TRAIL_PALETTE[i1];
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * frac),
        Math.round(c0[1] + (c1[1] - c0[1]) * frac),
        Math.round(c0[2] + (c1[2] - c0[2]) * frac),
      ];
    };

    let lastFrame = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.25, (now - lastFrame) / 1000);
      lastFrame = now;
      for (let i = trailRef.current.length - 1; i >= 0; i--) {
        trailRef.current[i].life -= dt * 0.14 * (1 - (i / trailRef.current.length) * 0.5);
        if (trailRef.current[i].life <= 0) trailRef.current.splice(i, 1);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (maskCanvas.width > 0 && maskCanvas.height > 0) {
        ctx.drawImage(maskCanvas, 0, 0);
      }
      if (trailRef.current.length > 0) {
        const cw = canvas.width / COLS;
        const ch = canvas.height / ROWS;
        ctx.save();
        for (let i = 0; i < trailRef.current.length; i++) {
          const segment = trailRef.current[i];
          const positionFade = (i + 1) / trailRef.current.length;
          const alpha = Math.pow(positionFade, 1.35) * segment.life;
          if (alpha <= 0.02) continue;
          const [r, g, b] = sampleTrailColor(segment.colorT);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.92).toFixed(3)})`;
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.95).toFixed(3)})`;
          ctx.shadowBlur = i >= trailRef.current.length - 4 ? Math.max(10, cw * 2.1) : Math.max(4, cw * 0.9);
          ctx.fillRect(segment.x * cw - 0.25, segment.y * ch - 0.25, cw + 0.5, ch + 0.5);
        }
        ctx.restore();
      }
      frameRef.current = requestAnimationFrame(render);
    };
    frameRef.current = requestAnimationFrame(render);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [activeIndex, eatenCount, completed]);

  return (
    <main className={`hero-stage ${completed ? "finished" : ""}`}>
      <section
        className="snake-photo"
        style={{ backgroundImage: `linear-gradient(rgba(8,8,10,.08),rgba(8,8,10,.08)),url("${template.image}")` }}
        aria-label="Focus photo"
      >
        <canvas ref={canvasRef} id="eaterCanvas" />
      </section>
      <section className="focus-copy" aria-label="Current focus">
        <div className="focus-card" style={{ borderColor: template.accent }}>
          <div className="poster-rule" />
          <div className="poster-word">{word}</div>
          <div className="poster-pos">{pos}</div>
          <div className="poster-bottom-nodes" aria-hidden="true">
            <span className="ps-node tri">△</span>
            <span className="ps-node cir">○</span>
            <span className="ps-node cro">×</span>
            <span className="ps-node squ">□</span>
          </div>
        </div>
        <div className="focus-message">{def}</div>
      </section>
    </main>
  );
}
