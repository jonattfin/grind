"use client";

import { useEffect, useRef, useState } from "react";
import { ActionBar } from "./components/action-bar";
import { Flowchart } from "./components/flowchart";
import { FOCUS_TEMPLATES } from "./components/focus-config";
import { HeaderBar } from "./components/header-bar";
import { Poster } from "./components/poster";

type BlockOverrides = {
  word: string | null;
  pos: string | null;
  def: string | null;
  image: string | null;
};

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [remaining, setRemaining] = useState<number[]>(() => Array(8).fill(3000));
  const [completed, setCompleted] = useState<boolean[]>(() => Array(8).fill(false));
  const [overrides, setOverrides] = useState<BlockOverrides[]>(() =>
    FOCUS_TEMPLATES.map(() => ({ word: null, pos: null, def: null, image: null })),
  );
  const uploadRef = useRef<HTMLInputElement>(null);

  const template = FOCUS_TEMPLATES[activeIndex];
  const word = overrides[activeIndex].word || template.word;
  const pos = overrides[activeIndex].pos || template.pos;
  const def = overrides[activeIndex].def || template.def;
  const displayTemplate = overrides[activeIndex].image
    ? { ...template, image: overrides[activeIndex].image as string }
    : template;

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
      eatAccumulator += elapsed * speed;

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
  }, [isRunning, speed, activeIndex, autoAdvance]);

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

  const updateOverride = (field: "word" | "pos" | "def", value: string) => {
    setOverrides((current) => current.map((item, index) =>
      index === activeIndex ? { ...item, [field]: value || null } : item,
    ));
  };

  const uploadImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setOverrides((current) => current.map((item, index) =>
        index === activeIndex ? { ...item, image: String(reader.result) } : item,
      ));
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setOverrides((current) => current.map((item, index) =>
      index === activeIndex ? { ...item, image: null } : item,
    ));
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
          onEdit={() => setEditorOpen((value) => !value)}
          onUpload={() => uploadRef.current?.click()}
          onClearImage={clearImage}
          onResetBlock={resetBlock}
          onResetDay={resetDay}
          hasCustomImage={Boolean(overrides[activeIndex].image)}
        />
        <input
          ref={uploadRef}
          type="file"
          accept="image/*"
          className="image-upload-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) uploadImage(file);
          }}
        />
        <div className="day-progress-wrap">
          <span className="day-progress-label">DAY: {24000 - totalRemaining} / 24,000 ({dayProgress.toFixed(1)}%)</span>
          <div className="day-progress-track"><div className="day-progress-fill" style={{ width: `${dayProgress}%` }} /></div>
        </div>
        {editorOpen && (
          <div className="editor-popover open">
            <div className="editor-field"><label>Word</label><input className="editor-input" value={word} maxLength={20} onChange={(event) => updateOverride("word", event.target.value.toUpperCase())} /></div>
            <div className="editor-field"><label>Part of Speech</label><input className="editor-input" value={pos} maxLength={20} onChange={(event) => updateOverride("pos", event.target.value.toUpperCase())} /></div>
            <div className="editor-field wide"><label>Definition</label><input className="editor-input" value={def} onChange={(event) => updateOverride("def", event.target.value)} /></div>
            <button type="button" className="btn-ghost" onClick={() => setEditorOpen(false)}>Done</button>
          </div>
        )}
        <Poster
          template={displayTemplate}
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
          speed={speed}
          onSpeed={setSpeed}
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
