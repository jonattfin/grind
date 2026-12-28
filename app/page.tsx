"use client";

import { useEffect, useState } from "react";
import { ActionBar } from "./components/action-bar";
import { FOCUS_TEMPLATES } from "./components/focus-config";
import { HeaderBar } from "./components/header-bar";
import { Poster } from "./components/poster";

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"work" | "break">("work");
  const [breakRemaining, setBreakRemaining] = useState(600);
  const themeCount = FOCUS_TEMPLATES.length;
  const [remaining, setRemaining] = useState<number[]>(() => Array(themeCount).fill(3000));
  const [completed, setCompleted] = useState<boolean[]>(() => Array(themeCount).fill(false));

  const template = FOCUS_TEMPLATES[activeIndex];
  const word = template.word;
  const pos = template.pos;
  const def = template.def;
  const quote = template.quote;
  const totalThemeSeconds = themeCount * 3000;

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
        if (mode === "work") {
          setRemaining((current) => {
            const next = [...current];
            next[activeIndex] = Math.max(0, next[activeIndex] - eaten);
            if (next[activeIndex] === 0) {
              setCompleted((done) => done.map((value, index) => index === activeIndex ? true : value));
              if (activeIndex < themeCount - 1) {
                setBreakRemaining(600);
                setMode("break");
                setIsRunning(true);
              } else {
                setIsRunning(false);
              }
            }
            return next;
          });
        } else {
          setBreakRemaining((current) => {
            const next = Math.max(0, current - eaten);
            if (next === 0) {
              setActiveIndex((index) => (index + 1) % themeCount);
              setMode("work");
              setBreakRemaining(600);
              setIsRunning(false);
            }
            return next;
          });
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isRunning, activeIndex, mode, themeCount]);

  const resetBlock = () => {
    if (mode === "break") {
      setBreakRemaining(600);
    } else {
      setRemaining((current) => current.map((value, index) => index === activeIndex ? 3000 : value));
      setCompleted((current) => current.map((value, index) => index === activeIndex ? false : value));
    }
    setIsRunning(false);
  };

  const nextBlock = () => {
    if (mode !== "work") return;
    setCompleted((current) => current.map((value, index) => index === activeIndex ? true : value));
    setRemaining((current) => current.map((value, index) => index === activeIndex ? 3000 : value));
    setActiveIndex((index) => (index + 1) % themeCount);
    setIsRunning(false);
  };

  const totalRemaining = remaining.reduce((sum, value) => sum + value, 0);
  const dayProgress = ((totalThemeSeconds - totalRemaining) / totalThemeSeconds) * 100;

  return (
    <div className="app-shell">
      <div className="main-column">
        <HeaderBar
          activeIndex={activeIndex}
          mode={mode}
        />
        <div className="day-progress-wrap">
          <span className="day-progress-label">CYCLE: {totalThemeSeconds - totalRemaining} / {totalThemeSeconds} ({dayProgress.toFixed(1)}%)</span>
          <div className="day-progress-track"><div className="day-progress-fill" style={{ width: `${dayProgress}%` }} /></div>
        </div>
        <Poster
          template={template}
          word={word}
          pos={pos}
          def={def}
          quote={quote}
          eatenCount={3000 - remaining[activeIndex]}
          remainingCells={remaining[activeIndex]}
          breakRemaining={breakRemaining}
          mode={mode}
          isRunning={isRunning}
          completed={completed[activeIndex]}
          activeIndex={activeIndex}
        />
        <ActionBar
          isRunning={isRunning}
          mode={mode}
          onToggle={() => setIsRunning((value) => !value)}
          onReset={resetBlock}
          onNext={nextBlock}
        />
      </div>
    </div>
  );
}
