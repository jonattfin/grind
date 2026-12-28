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
const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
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
};

export function Poster({ template, word, pos, def, eatenCount, completed, activeIndex }: PosterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blockRef = useRef<SnakeBlock[]>(
    Array.from({ length: 8 }, () => ({
      grid: new Uint8Array(TOTAL_CELLS),
      eatenCount: 0,
      curX: Math.floor(COLS / 2),
      curY: Math.floor(ROWS / 2),
      lastDir: 1,
    })),
  );
  const trailRef = useRef<TrailSegment[]>([]);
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
      const left = x * cw;
      const top = y * ch;
      maskCtx.fillStyle = "#ffb000";
      maskCtx.fillRect(left + 1, top + 1, cw - 2, ch - 2);
      maskCtx.fillStyle = "rgba(255, 224, 82, 0.72)";
      maskCtx.fillRect(left + cw * 0.18, top + ch * 0.18, cw * 0.64, ch * 0.64);
      maskCtx.strokeStyle = "rgba(90, 55, 0, 0.9)";
      maskCtx.lineWidth = Math.max(1, Math.min(cw, ch) * 0.12);
      maskCtx.strokeRect(left + 1.5, top + 1.5, cw - 3, ch - 3);
    };

    const rebuildMask = () => {
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      const block = blockRef.current[activeIndex];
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
      const nextWidth = Math.round(rect.width * dpr);
      const nextHeight = Math.round(rect.height * dpr);
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        maskCanvas.width = nextWidth;
        maskCanvas.height = nextHeight;
        rebuildMask();
      }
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

    const block = blockRef.current[activeIndex];
    if (eatenCount === 0) {
      if (block.eatenCount !== 0) {
        block.grid.fill(0);
        block.eatenCount = 0;
        block.curX = Math.floor(COLS / 2);
        block.curY = Math.floor(ROWS / 2);
        block.lastDir = 1;
      }
      trailRef.current = [];
    }

    const snakeTarget = Math.min(TOTAL_CELLS, Math.max(0, eatenCount));
    while (block.eatenCount < snakeTarget) {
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
        trailRef.current.push({ x: block.curX, y: block.curY });
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const render = () => {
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
          if (i === trailRef.current.length - 1) continue;
          const positionFade = (i + 1) / trailRef.current.length;
          const alpha = Math.pow(positionFade, 1.35);
          if (alpha <= 0.02) continue;
          const [r, g, b] = [255, 196, 0];
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.92).toFixed(3)})`;
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.95).toFixed(3)})`;
          ctx.shadowBlur = i >= trailRef.current.length - 5
            ? Math.max(10, cw * 2.1)
            : Math.max(4, cw * 0.9);
          ctx.fillRect(segment.x * cw - 0.25, segment.y * ch - 0.25, cw + 0.5, ch + 0.5);
        }

        const head = trailRef.current[trailRef.current.length - 1];
        const previous = trailRef.current[trailRef.current.length - 2];
        const centerX = (head.x + 0.5) * cw;
        const centerY = (head.y + 0.5) * ch;
        const radius = Math.min(cw, ch) * 0.48;
        const dx = previous ? head.x - previous.x : 1;
        const dy = previous ? head.y - previous.y : 0;
        const directionAngle = dx > 0
          ? 0
          : dx < 0
            ? Math.PI
            : dy > 0
              ? Math.PI / 2
              : -Math.PI / 2;

        ctx.fillStyle = "#e2231a";
        ctx.shadowColor = "rgba(226, 35, 26, 0.95)";
        ctx.shadowBlur = Math.max(14, cw * 2.8);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(
          centerX,
          centerY,
          radius,
          directionAngle - Math.PI / 2,
          directionAngle + Math.PI / 2,
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      frameRef.current = requestAnimationFrame(render);
    };
    frameRef.current = requestAnimationFrame(render);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [activeIndex, eatenCount]);

  return (
    <main className={`hero-stage ${completed ? "finished" : ""}`}>
      <section
        className="snake-photo"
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
