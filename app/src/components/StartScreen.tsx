import { useState } from 'react';
import type { Difficulty } from '../lib/puzzleEngine';
import { DIFFICULTY_CONFIG } from '../lib/puzzleEngine';
import { THEMES, THEME_NAMES } from '../lib/imageGenerator';
import type { ImageTheme } from '../lib/imageGenerator';
import { loadRecords, formatTime } from '../lib/records';

interface StartScreenProps {
  onStart: (difficulty: Difficulty, theme: ImageTheme, seed: number) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [theme, setTheme] = useState<ImageTheme>('aurora');
  const records = loadRecords();

  const handleStart = () => {
    const seed = Math.floor(Math.random() * 100000);
    onStart(difficulty, theme, seed);
  };

  return (
    <div className="start-screen">
      <div className="start-card">
        <div className="start-logo">
          <span className="puzzle-icon">⧖</span>
          <h1>Infinite Jigsaw</h1>
          <p>Every puzzle is unique — generated just for you</p>
        </div>

        {/* Theme picker */}
        <div className="section">
          <h3>Choose Theme</h3>
          <div className="theme-grid">
            {THEMES.map(t => (
              <button
                key={t}
                className={`theme-btn ${theme === t ? 'selected' : ''}`}
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
              >
                <span className="theme-icon">{THEME_ICONS[t]}</span>
                <span className="theme-name">{THEME_NAMES[t]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty picker */}
        <div className="section">
          <h3>Difficulty</h3>
          <div className="difficulty-row">
            {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map(d => (
              <button
                key={d}
                className={`diff-btn ${difficulty === d ? 'selected' : ''}`}
                onClick={() => setDifficulty(d)}
                aria-pressed={difficulty === d}
              >
                <span className="diff-label">{d.charAt(0).toUpperCase() + d.slice(1)}</span>
                <span className="diff-pieces">{DIFFICULTY_CONFIG[d].label}</span>
                {records[d] && (
                  <span className="diff-record">Best: {formatTime(records[d]!.time)}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <button className="start-btn" onClick={handleStart}>
          Start Puzzle
        </button>
      </div>
    </div>
  );
}

const THEME_ICONS: Record<ImageTheme, string> = {
  aurora:    '🌌',
  geometric: '◈',
  nebula:    '✦',
  terrain:   '⛰',
  mandala:   '❋',
  ocean:     '🌊',
  sunset:    '🌅',
  crystal:   '💎',
};
