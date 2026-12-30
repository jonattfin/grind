"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { FOCUS_TEMPLATES } from "./components/focus-config";
import { Flowchart } from "./components/flowchart";
import { ThemeToggle } from "./components/theme-toggle";

const THEME_KEY = "grind-selected-theme";

export default function HomePage() {
  const [selectedTheme, setSelectedTheme] = useState(0);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const saved = Number(window.localStorage.getItem(THEME_KEY));
      if (Number.isInteger(saved) && saved >= 0 && saved < FOCUS_TEMPLATES.length) {
        setSelectedTheme(saved);
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const selectTheme = (index: number) => {
    setSelectedTheme(index);
    window.localStorage.setItem(THEME_KEY, String(index));
  };

  const selected = FOCUS_TEMPLATES[selectedTheme];
  const themeProgress = ((selectedTheme + 1) / FOCUS_TEMPLATES.length) * 100;

  return (
    <main className="home-page" style={{
      "--home-accent": selected.accent,
      "--home-accent-rgb": selected.accentRgb,
    } as CSSProperties}>
      <nav className="home-nav" aria-label="Main navigation">
        <Link className="focus-mark" href="/" aria-label="Parallel Focus home">
          <span className="focus-wordmark"><strong>Para<span>ll</span>el</strong> <b>Focus</b></span>
        </Link>
        <div className="home-menu">
          <a href="#about">About</a>
          <a href="#themes">Themes</a>
          <ThemeToggle />
          <Link href={`/app?theme=${encodeURIComponent(selected.word)}`}>Open app</Link>
        </div>
      </nav>

      <div className="home-mission-bar" aria-label="Selected focus mission">
        <div>
          <span>Current mission</span>
          <strong>{selected.word}</strong>
        </div>
        <div className="home-mission-progress">
          <span>{selectedTheme + 1} / {FOCUS_TEMPLATES.length}</span>
          <div>
            <i style={{ width: `${themeProgress}%` }} />
          </div>
        </div>
      </div>

      <section className="home-hero" id="about">
        <div className="home-copy">
          <span className="home-kicker">AI-native software engineering</span>
          <h1>One mission.<br />One clear block.</h1>
          <p>
            Parallel Focus turns an engineering day into eight intentional cycles.
            Frame the work, steer AI agents, verify outcomes, and ship with confidence.
          </p>
          <Link className="home-launch" href={`/app?theme=${encodeURIComponent(selected.word)}`}>
            Start focusing
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="home-preview" aria-label={`Selected theme: ${selected.word}`}>
          <span className="home-preview-label">Selected theme</span>
          <strong>{selected.word}</strong>
          <span>{selected.def}</span>
        </div>
      </section>

      <section className="energy-section" aria-labelledby="workflow-title">
        <div className="energy-heading">
          <div>
            <span className="energy-eyebrow">Parallel engineering loop</span>
            <h2 id="workflow-title">Many problems, working together</h2>
          </div>
          <span className="energy-note">Human direction · AI execution</span>
        </div>
        <Flowchart
          templates={FOCUS_TEMPLATES}
          activeIndex={selectedTheme}
          onSelect={selectTheme}
        />
      </section>

      <footer className="home-footer" id="support">
        <p>
          Built for students, creators, professionals, makers, and anyone protecting their attention.
          If Parallel Focus helps you do meaningful work,
          you can support the work.
        </p>
        <a
          className="coffee-link"
          href="https://www.buymeacoffee.com/"
          target="_blank"
          rel="noreferrer"
          aria-label="Buy me a coffee"
        >
          <span aria-hidden="true">☕</span>
          Buy me a coffee
        </a>
      </footer>
    </main>
  );
}
