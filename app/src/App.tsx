import { useState, useEffect, useRef, useCallback } from 'react';
import { StartScreen } from './components/StartScreen';
import { PuzzleBoard } from './components/PuzzleBoard';
import { HUD } from './components/HUD';
import { ClearScreen } from './components/ClearScreen';
import { generateImage } from './lib/imageGenerator';
import type { ImageTheme } from './lib/imageGenerator';
import { createPuzzle, isComplete, getProgress, DIFFICULTY_CONFIG } from './lib/puzzleEngine';
import type { Difficulty, PuzzlePiece } from './lib/puzzleEngine';
import { saveRecord } from './lib/records';
import './App.css';

type Screen = 'start' | 'playing' | 'clear';

// Canvas dimensions
const BOARD_W = 900;
const BOARD_H = 660;
const IMG_W = 500;
const IMG_H = 400;

export default function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [theme, setTheme] = useState<ImageTheme>('aurora');
  const [_seed, setSeed] = useState(0);
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [time, setTime] = useState(0);
  const [piecesPlaced, setPiecesPlaced] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { cols, rows } = DIFFICULTY_CONFIG[difficulty];
  const totalPieces = cols * rows;

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTime(t => t + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  const handleStart = useCallback((d: Difficulty, t: ImageTheme, s: number) => {
    setDifficulty(d);
    setTheme(t);
    setSeed(s);
    setTime(0);
    setPiecesPlaced(0);
    setIsNewRecord(false);
    setShowPreview(false);

    const img = generateImage(IMG_W, IMG_H, t, s);
    setSourceCanvas(img);

    const newPieces = createPuzzle(IMG_W, IMG_H, d, BOARD_W, BOARD_H);
    setPieces(newPieces);
    setScreen('playing');
    startTimer();
  }, [startTimer]);

  const handlePiecePlaced = useCallback((_id: number) => {
    setPiecesPlaced(n => n + 1);
  }, []);

  const handlePiecesUpdate = useCallback((updated: PuzzlePiece[]) => {
    setPieces(updated);
    if (isComplete(updated)) {
      stopTimer();
      const newRec = saveRecord(difficulty, time);
      setIsNewRecord(newRec);
      setScreen('clear');
    }
  }, [difficulty, time, stopTimer]);

  const handleQuit = useCallback(() => {
    stopTimer();
    setScreen('start');
  }, [stopTimer]);

  const handlePlayAgain = useCallback(() => {
    handleStart(difficulty, theme, Math.floor(Math.random() * 100000));
  }, [difficulty, theme, handleStart]);

  const handleNewPuzzle = useCallback(() => {
    stopTimer();
    setScreen('start');
  }, [stopTimer]);

  return (
    <div className="app">
      {/* Animated particle background */}
      <div className="bg-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="particle" style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>

      {screen === 'start' && (
        <StartScreen onStart={handleStart} />
      )}

      {screen === 'playing' && sourceCanvas && (
        <div className="game-layout">
          <HUD
            time={time}
            progress={getProgress(pieces)}
            difficulty={difficulty}
            piecesPlaced={piecesPlaced}
            totalPieces={totalPieces}
            onQuit={handleQuit}
            previewCanvas={sourceCanvas}
            showPreview={showPreview}
            onTogglePreview={() => setShowPreview(v => !v)}
          />
          <div className="board-wrapper">
            <PuzzleBoard
              pieces={pieces}
              sourceCanvas={sourceCanvas}
              difficulty={difficulty}
              boardWidth={BOARD_W}
              boardHeight={BOARD_H}
              imageWidth={IMG_W}
              imageHeight={IMG_H}
              onPiecePlaced={handlePiecePlaced}
              onPiecesUpdate={handlePiecesUpdate}
            />
          </div>
        </div>
      )}

      {screen === 'clear' && (
        <ClearScreen
          time={time}
          difficulty={difficulty}
          theme={theme}
          isNewRecord={isNewRecord}
          previewCanvas={sourceCanvas}
          onPlayAgain={handlePlayAgain}
          onNewPuzzle={handleNewPuzzle}
        />
      )}
    </div>
  );
}
