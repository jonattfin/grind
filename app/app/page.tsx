"use client";

import { useEffect, useRef, useState } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ActionBar } from "../components/action-bar";
import { FOCUS_TEMPLATES } from "../components/focus-config";
import { Poster } from "../components/poster";
import { StatsScreen } from "../components/stats-screen";

const THEME_KEY = "grind-selected-theme";
const THEME_TIME_KEY = "grind-theme-elapsed";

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

function loadThemeElapsed(themeCount: number): number[] {
  if (typeof window === "undefined") return Array(themeCount).fill(0);
  try {
    const saved = JSON.parse(window.localStorage.getItem(THEME_TIME_KEY) ?? "[]") as unknown;
    if (Array.isArray(saved)) {
      return Array.from({ length: themeCount }, (_, index) =>
        typeof saved[index] === "number" && Number.isFinite(saved[index])
          ? Math.max(0, saved[index])
          : 0
      );
    }
  } catch {
    // Theme totals still work for the current session if storage is unavailable.
  }
  return Array(themeCount).fill(0);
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
  const [showStats, setShowStats] = useState(false);
  const [windActive, setWindActive] = useState(false);
  const previousRunningRef = useRef(false);
  const themeCount = FOCUS_TEMPLATES.length;
  const [elapsed, setElapsed] = useState<number[]>(() => loadThemeElapsed(themeCount));
  const [activeElapsed, setActiveElapsed] = useState<number[]>(() => Array(themeCount).fill(0));
  const [started, setStarted] = useState<boolean[]>(() => Array(themeCount).fill(false));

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
        setElapsed((current) => {
          const next = current.map((value, index) =>
            index === activeIndex ? value + eaten : value
          );
          try {
            window.localStorage.setItem(THEME_TIME_KEY, JSON.stringify(next));
          } catch {
            // Theme totals still work for the current session if storage is unavailable.
          }
          return next;
        });
        setActiveElapsed((current) => current.map((value, index) =>
          index === activeIndex ? value + eaten : value
        ));
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isRunning, activeIndex]);

  const resetBlock = () => {
    setElapsed((current) => {
      const next = current.map((value, index) => index === activeIndex ? 0 : value);
      try {
        window.localStorage.setItem(THEME_TIME_KEY, JSON.stringify(next));
      } catch {
        // Theme totals still work for the current session if storage is unavailable.
      }
      return next;
    });
    setActiveElapsed((current) => current.map((value, index) => index === activeIndex ? 0 : value));
    setStarted((current) => current.map((value, index) => index === activeIndex ? false : value));
    setIsRunning(false);
  };

  const stopBlock = () => {
    setActiveElapsed((current) => current.map((value, index) => index === activeIndex ? 0 : value));
    setStarted((current) => current.map((value, index) => index === activeIndex ? false : value));
    setIsRunning(false);
  };

  const selectTheme = (index: number) => {
    setActiveIndex(index);
    window.localStorage.setItem(THEME_KEY, String(index));
    setIsRunning(false);
  };

  return (
    <div className="app-shell">
      <div className="main-column">
        <Poster
          word={template.word}
          pos={template.pos}
          def={template.def}
          quote={template.quote}
          accent={template.accent}
          accentRgb={template.accentRgb}
          eatenCount={activeElapsed[activeIndex]}
          elapsedSeconds={activeElapsed[activeIndex]}
          isRunning={isRunning}
          activeIndex={activeIndex}
        />
        <ActionBar
          isRunning={isRunning}
          onToggle={() => {
            if (!isRunning) {
              setStarted((current) => current.map((value, index) => index === activeIndex ? true : value));
            }
            setIsRunning((value) => !value);
          }}
          onReset={resetBlock}
          onStop={stopBlock}
          showStop={started[activeIndex]}
          onStats={() => setShowStats(true)}
          themes={FOCUS_TEMPLATES.map((theme) => theme.word)}
          activeTheme={activeIndex}
          onThemeChange={selectTheme}
        />
      </div>
      {showStats && (
        <StatsScreen
          elapsedByTheme={elapsed}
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
