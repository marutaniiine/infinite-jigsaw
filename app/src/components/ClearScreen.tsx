import { useEffect, useState } from 'react';
import type { Difficulty } from '../lib/puzzleEngine';
import { formatTime, loadRecords } from '../lib/records';
import { THEME_NAMES } from '../lib/imageGenerator';
import type { ImageTheme } from '../lib/imageGenerator';

interface ClearScreenProps {
  time: number;
  difficulty: Difficulty;
  theme: ImageTheme;
  isNewRecord: boolean;
  previewCanvas: HTMLCanvasElement | null;
  onPlayAgain: () => void;
  onNewPuzzle: () => void;
}

export function ClearScreen({
  time, difficulty, theme, isNewRecord,
  previewCanvas, onPlayAgain, onNewPuzzle,
}: ClearScreenProps) {
  const [visible, setVisible] = useState(false);
  const records = loadRecords();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`clear-overlay ${visible ? 'visible' : ''}`}>
      <div className="clear-card">
        {isNewRecord && (
          <div className="new-record-badge">🏆 New Best Time!</div>
        )}

        <h2 className="clear-title">Puzzle Complete!</h2>

        {previewCanvas && (
          <div className="clear-preview">
            <img src={previewCanvas.toDataURL()} alt="Completed puzzle" className="clear-img" />
          </div>
        )}

        <div className="clear-stats">
          <div className="stat-row">
            <span className="stat-label">Theme</span>
            <span className="stat-value">{THEME_NAMES[theme]}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Difficulty</span>
            <span className="stat-value">{difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</span>
          </div>
          <div className="stat-row highlight">
            <span className="stat-label">Your Time</span>
            <span className="stat-value time-value">{formatTime(time)}</span>
          </div>
          {records[difficulty] && (
            <div className="stat-row">
              <span className="stat-label">Best Time</span>
              <span className="stat-value">{formatTime(records[difficulty]!.time)}</span>
            </div>
          )}
        </div>

        <div className="clear-actions">
          <button className="clear-btn primary" onClick={onPlayAgain}>
            ↺ Play Same Settings
          </button>
          <button className="clear-btn secondary" onClick={onNewPuzzle}>
            ◈ New Puzzle
          </button>
        </div>
      </div>
    </div>
  );
}
