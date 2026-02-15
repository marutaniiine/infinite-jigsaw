import { useRef, useEffect, useCallback } from 'react';
import type { PuzzlePiece, Difficulty } from '../lib/puzzleEngine';
import { drawPiece, trySnap, DIFFICULTY_CONFIG } from '../lib/puzzleEngine';

interface PuzzleBoardProps {
  pieces: PuzzlePiece[];
  sourceCanvas: HTMLCanvasElement;
  difficulty: Difficulty;
  boardWidth: number;
  boardHeight: number;
  imageWidth: number;
  imageHeight: number;
  onPiecePlaced: (id: number) => void;
  onPiecesUpdate: (pieces: PuzzlePiece[]) => void;
}

const SCALE = 1;

export function PuzzleBoard({
  pieces, sourceCanvas, difficulty,
  boardWidth, boardHeight, imageWidth, imageHeight,
  onPiecePlaced, onPiecesUpdate,
}: PuzzleBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const piecesRef = useRef<PuzzlePiece[]>(pieces);
  const dragRef = useRef<{ id: number; offsetX: number; offsetY: number } | null>(null);

  useEffect(() => {
    piecesRef.current = pieces;
  }, [pieces]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { cols, rows } = DIFFICULTY_CONFIG[difficulty];
    const pieceW = imageWidth / cols;
    const pieceH = imageHeight / rows;
    const destX = (boardWidth - imageWidth) / 2;
    const destY = (boardHeight - imageHeight) / 2;

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(destX, destY, imageWidth, imageHeight);

    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(destX + c * pieceW, destY);
      ctx.lineTo(destX + c * pieceW, destY + imageHeight);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(destX, destY + r * pieceH);
      ctx.lineTo(destX + imageWidth, destY + r * pieceH);
      ctx.stroke();
    }
    ctx.restore();

    const placed = piecesRef.current.filter(p => p.placed && !p.dragging);
    const unplaced = piecesRef.current.filter(p => !p.placed && !p.dragging);
    const dragging = piecesRef.current.filter(p => p.dragging);

    for (const p of [...placed, ...unplaced, ...dragging]) {
      drawPiece(ctx, p, sourceCanvas, p.x, p.y, SCALE, false);
    }
  }, [pieces, sourceCanvas, difficulty, boardWidth, boardHeight, imageWidth, imageHeight]);

  useEffect(() => {
    render();
  }, [render]);

  const getPointer = useCallback((e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const t = e.touches[0] || e.changedTouches[0];
      return {
        x: (t.clientX - rect.left) * scaleX,
        y: (t.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: ((e as React.MouseEvent).clientX - rect.left) * scaleX,
      y: ((e as React.MouseEvent).clientY - rect.top) * scaleY,
    };
  }, []);

  const handlePointerDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const { x, y } = getPointer(e);
    const ps = [...piecesRef.current];

    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (p.placed) continue;
      if (x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) {
        dragRef.current = { id: p.id, offsetX: x - p.x, offsetY: y - p.y };
        ps[i] = { ...p, dragging: true };
        const dragged = ps.splice(i, 1)[0];
        ps.push(dragged);
        onPiecesUpdate(ps);
        break;
      }
    }
  }, [getPointer, onPiecesUpdate]);

  const handlePointerMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!dragRef.current) return;
    e.preventDefault();
    const { x, y } = getPointer(e);
    const { id, offsetX, offsetY } = dragRef.current;
    const ps = piecesRef.current.map(p =>
      p.id === id ? { ...p, x: x - offsetX, y: y - offsetY } : p
    );
    onPiecesUpdate(ps);
  }, [getPointer, onPiecesUpdate]);

  const handlePointerUp = useCallback((_e: React.MouseEvent | React.TouchEvent) => {
    if (!dragRef.current) return;
    const { id } = dragRef.current;
    dragRef.current = null;

    const ps = piecesRef.current.map(p => {
      if (p.id !== id) return p;
      const snap = trySnap(p, piecesRef.current, imageWidth, imageHeight, boardWidth, boardHeight, difficulty);
      if (snap.snapped) {
        onPiecePlaced(id);
        return { ...p, x: snap.x, y: snap.y, placed: true, dragging: false };
      }
      return { ...p, dragging: false };
    });
    onPiecesUpdate(ps);
  }, [difficulty, imageWidth, imageHeight, boardWidth, boardHeight, onPiecePlaced, onPiecesUpdate]);

  return (
    <canvas
      ref={canvasRef}
      width={boardWidth}
      height={boardHeight}
      className="puzzle-canvas"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      style={{ touchAction: 'none', cursor: 'grab' }}
      aria-label="Puzzle board"
    />
  );
}
