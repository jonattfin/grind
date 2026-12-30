"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ActionBar } from "../components/action-bar";
import { FOCUS_TEMPLATES } from "../components/focus-config";
import { Poster } from "../components/poster";
import { StatsScreen } from "../components/stats-screen";
import { ThemeToggle } from "../components/theme-toggle";

type PomodoroRecord = {
  completedAt: string;
};

const HISTORY_KEY = "grind-pomodoro-history";
const THEME_KEY = "grind-selected-theme";

function resolveInitialTheme(value: string | null): number {
  if (value) {
    const namedIndex = FOCUS_TEMPLATES.findIndex(
      (theme) => theme.word.toLowerCase() === value.toLowerCase(),
    );
    if (namedIndex >= 0) return namedIndex;

    const numericIndex = Number(value);
    if (Number.isInteger(numericIndex) && numericIndex >= 0 && numericIndex < FOCUS_TEMPLATES.length) {
      return numericIndex;
    }
  }

  return 0;
}

function loadHistory(): PomodoroRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) as PomodoroRecord[] : [];
  } catch {
    return [];
  }
}

function playPauseCue() {
  try {
    const AudioContextClass = window.AudioContext;
    const context = new AudioContextClass();
    const duration = 0.7;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(90, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(45, context.currentTime + duration);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(220, context.currentTime + duration);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    // Audio can be blocked until the browser receives a user gesture.
  }
}

function AppTimer({ initialTheme }: { initialTheme: number }) {
  const [activeIndex, setActiveIndex] = useState(initialTheme);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"work" | "break">("work");
  const [breakRemaining, setBreakRemaining] = useState(600);
  const [showStats, setShowStats] = useState(false);
  const [history, setHistory] = useState<PomodoroRecord[]>(loadHistory);
  const [windActive, setWindActive] = useState(false);
  const previousRunningRef = useRef(false);
  const themeCount = FOCUS_TEMPLATES.length;
  const [remaining, setRemaining] = useState<number[]>(() => Array(themeCount).fill(3000));
  const [completed, setCompleted] = useState<boolean[]>(() => Array(themeCount).fill(false));

  useEffect(() => {
    window.localStorage.setItem(THEME_KEY, String(initialTheme));
  }, [initialTheme]);

  const template = FOCUS_TEMPLATES[activeIndex];

  useEffect(() => {
    if (previousRunningRef.current && !isRunning) {
      setWindActive(true);
      playPauseCue();
      const timeoutId = window.setTimeout(() => setWindActive(false), 1450);
      previousRunningRef.current = isRunning;
      return () => window.clearTimeout(timeoutId);
    }
    previousRunningRef.current = isRunning;
  }, [isRunning]);

  const recordPomodoro = useCallback(() => {
    setHistory((current) => {
      const next = [...current, { completedAt: new Date().toISOString() }];
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Statistics still work for the current session if storage is unavailable.
      }
      return next;
    });
  }, []);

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
              recordPomodoro();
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
  }, [isRunning, activeIndex, mode, themeCount, recordPomodoro]);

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

  const totalPomodoros = history.length;
  const level = Math.floor(totalPomodoros / 8) + 1;
  const levelProgress = totalPomodoros % 8;

  return (
    <div className="app-shell">
      <Link className="app-focus-mark focus-mark" href="/" aria-label="Return to Parallel Focus home">
        <span className="focus-wordmark"><strong>Para<span>ll</span>el</strong> <b>Focus</b></span>
      </Link>
      <div className="app-theme-toggle">
        <ThemeToggle />
      </div>
      <aside className="game-hud" aria-label="Focus player status">
        <div className="game-level">
          <span>LV</span>
          <strong>{level}</strong>
        </div>
        <div className="game-xp">
          <div className="game-xp-label">
            <span>Focus XP</span>
            <span>{levelProgress} / 8</span>
          </div>
          <div className="game-xp-track">
            <span style={{ width: `${(levelProgress / 8) * 100}%` }} />
          </div>
        </div>
      </aside>
      <div className="main-column">
        <Poster
          word={template.word}
          pos={template.pos}
          def={template.def}
          quote={template.quote}
          accent={template.accent}
          accentRgb={template.accentRgb}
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
          onStats={() => setShowStats(true)}
        />
      </div>
      {showStats && (
        <StatsScreen
          history={history}
          paused={!isRunning}
          windActive={windActive}
          onClose={() => setShowStats(false)}
        />
      )}
    </div>
  );
}

function AppPageInner() {
  const searchParams = useSearchParams();
  const theme = searchParams.get("theme");
  const initialTheme = resolveInitialTheme(theme);

  return <AppTimer key={initialTheme} initialTheme={initialTheme} />;
}

export default function AppPage() {
  return (
    <Suspense fallback={<div className="app-shell" />}>
      <AppPageInner />
    </Suspense>
  );
}
