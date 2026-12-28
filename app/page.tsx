"use client";

import { useEffect, useState } from "react";
import { ActionBar } from "./components/action-bar";
import { Flowchart } from "./components/flowchart";
import { FOCUS_TEMPLATES } from "./components/focus-config";
import { HeaderBar } from "./components/header-bar";
import { Poster } from "./components/poster";

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [remaining, setRemaining] = useState<number[]>(() => Array(8).fill(3000));
  const [completed, setCompleted] = useState<boolean[]>(() => Array(8).fill(false));

  const template = FOCUS_TEMPLATES[activeIndex];
  const word = template.word;
  const pos = template.pos;
  const def = template.def;

  useEffect(() => {
    document.documentElement.style.setProperty("--phase-accent", template.accent);
    document.documentElement.style.setProperty("--phase-accent-dark", template.accentDark);
    document.documentElement.style.setProperty("--phase-accent-rgb", template.accentRgb);
  }, [template]);

  useEffect(() => {
    if (!isRunning) return;
    let frameId = 0;
    let previousTime = performance.now();
    let eatAccumulator = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(0.25, (now - previousTime) / 1000);
      previousTime = now;
      eatAccumulator += elapsed;

      const eaten = Math.floor(eatAccumulator);
      eatAccumulator -= eaten;

      if (eaten > 0) {
      setRemaining((current) => {
        const next = [...current];
          next[activeIndex] = Math.max(0, next[activeIndex] - eaten);
        if (next[activeIndex] === 0) {
          setCompleted((done) => done.map((value, index) => index === activeIndex ? true : value));
          setIsRunning(false);
          if (autoAdvance && activeIndex < 7) {
            window.setTimeout(() => setActiveIndex((index) => index + 1), 0);
          }
        }
        return next;
      });
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isRunning, activeIndex, autoAdvance]);

  const selectBlock = (index: number) => {
    setActiveIndex(index);
    setIsRunning(false);
  };

  const resetBlock = () => {
    setRemaining((current) => current.map((value, index) => index === activeIndex ? 3000 : value));
    setCompleted((current) => current.map((value, index) => index === activeIndex ? false : value));
    setIsRunning(false);
  };

  const resetDay = () => {
    setRemaining(Array(8).fill(3000));
    setCompleted(Array(8).fill(false));
    setIsRunning(false);
  };

  const totalRemaining = remaining.reduce((sum, value) => sum + value, 0);
  const dayProgress = ((24000 - totalRemaining) / 24000) * 100;

  return (
    <div className="app-shell">
      <div className="main-column">
        <HeaderBar
          activeIndex={activeIndex}
          autoAdvance={autoAdvance}
          onAutoAdvance={() => setAutoAdvance((value) => !value)}
          onResetDay={resetDay}
        />
        <div className="day-progress-wrap">
          <span className="day-progress-label">DAY: {24000 - totalRemaining} / 24,000 ({dayProgress.toFixed(1)}%)</span>
          <div className="day-progress-track"><div className="day-progress-fill" style={{ width: `${dayProgress}%` }} /></div>
        </div>
        <Poster
          template={template}
          word={word}
          pos={pos}
          def={def}
          eatenCount={3000 - remaining[activeIndex]}
          completed={completed[activeIndex]}
          activeIndex={activeIndex}
        />
        <ActionBar
          remainingCells={remaining[activeIndex]}
          isRunning={isRunning}
          onToggle={() => setIsRunning((value) => !value)}
          onReset={resetBlock}
        />
      </div>
      <Flowchart
        templates={FOCUS_TEMPLATES}
        activeIndex={activeIndex}
        completed={completed}
        onSelect={selectBlock}
      />
    </div>
  );
}
