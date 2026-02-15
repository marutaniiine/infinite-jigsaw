import { formatTime } from '../lib/records';
import type { Difficulty } from '../lib/puzzleEngine';
import { DIFFICULTY_CONFIG } from '../lib/puzzleEngine';

interface HUDProps {
  time: number;
  progress: number; // 0–1
  difficulty: Difficulty;
  piecesPlaced: number;
  totalPieces: number;
  onQuit: () => void;
  previewCanvas: HTMLCanvasElement | null;
  showPreview: boolean;
  onTogglePreview: () => void;
}

export function HUD({
  time, progress, difficulty, piecesPlaced, totalPieces,
  onQuit, previewCanvas, showPreview, onTogglePreview,
}: HUDProps) {
  const pct = Math.round(progress * 100);
  const { label } = DIFFICULTY_CONFIG[difficulty];

  return (
    <div className="hud">
      <div className="hud-left">
        <button className="hud-btn quit-btn" onClick={onQuit} aria-label="Quit puzzle">
          ← Quit
        </button>
      </div>

      <div className="hud-center">
        <div className="hud-timer">{formatTime(time)}</div>
        <div className="hud-progress-bar">
          <div
            className="hud-progress-fill"
            style={{ width: `${pct}%` }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <div className="hud-stats">
          {piecesPlaced}/{totalPieces} pieces · {difficulty} ({label})
        </div>
      </div>

      <div className="hud-right">
        <button
          className={`hud-btn preview-btn ${showPreview ? 'active' : ''}`}
          onClick={onTogglePreview}
          aria-label="Toggle preview"
          title="Show/hide reference image"
        >
          Preview
        </button>
      </div>

      {showPreview && previewCanvas && (
        <div className="preview-popup">
          <img
            src={previewCanvas.toDataURL()}
            alt="Puzzle reference"
            className="preview-img"
          />
        </div>
      )}
    </div>
  );
}
