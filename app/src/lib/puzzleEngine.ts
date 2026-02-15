export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTY_CONFIG: Record<Difficulty, { cols: number; rows: number; label: string }> = {
  easy:   { cols: 5, rows: 5,  label: '25 pieces' },
  medium: { cols: 7, rows: 7,  label: '49 pieces' },
  hard:   { cols: 10, rows: 10, label: '100 pieces' },
};

export interface PuzzlePiece {
  id: number;
  col: number;          // correct column in grid
  row: number;          // correct row in grid
  x: number;            // current position (top-left)
  y: number;
  width: number;
  height: number;
  placed: boolean;
  dragging: boolean;
  // Tab/blank connectors: 1=tab out, -1=blank in, 0=flat (edge)
  tabRight: number;
  tabBottom: number;
  tabLeft: number;
  tabTop: number;
}

const SNAP_DISTANCE = 24; // px

export function createPuzzle(
  imageWidth: number,
  imageHeight: number,
  difficulty: Difficulty,
  boardWidth: number,
  boardHeight: number
): PuzzlePiece[] {
  const { cols, rows } = DIFFICULTY_CONFIG[difficulty];
  const pieceW = imageWidth / cols;
  const pieceH = imageHeight / rows;

  // Pre-calculate connector shapes (matching edges)
  const hConnectors: number[][] = Array.from({ length: rows }, () => new Array(cols - 1).fill(0));
  const vConnectors: number[][] = Array.from({ length: rows - 1 }, () => new Array(cols).fill(0));

  // Random connectors
  function rng(seed: number) {
    return ((seed * 1664525 + 1013904223) & 0xffffffff) >>> 0;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const s = rng(r * 100 + c);
      hConnectors[r][c] = s % 2 === 0 ? 1 : -1;
    }
  }
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const s = rng((r + 50) * 100 + c);
      vConnectors[r][c] = s % 2 === 0 ? 1 : -1;
    }
  }

  // Scatter pieces randomly in the board area (outside the puzzle area)
  const pieces: PuzzlePiece[] = [];

  // Puzzle destination: centered in board
  // const destX = (boardWidth - imageWidth) / 2;
  // const destY = (boardHeight - imageHeight) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Scatter: random position around edges
      const margin = 20;
      const maxX = boardWidth - pieceW - margin;
      const maxY = boardHeight - pieceH - margin;

      // Use deterministic scatter based on piece index
      const seed = r * cols + c;
      const rx = rng(seed * 3 + 1) / 0xffffffff;
      const ry = rng(seed * 3 + 2) / 0xffffffff;

      pieces.push({
        id: r * cols + c,
        col: c,
        row: r,
        x: margin + rx * maxX,
        y: margin + ry * maxY,
        width: pieceW,
        height: pieceH,
        placed: false,
        dragging: false,
        tabRight:  c < cols - 1 ? hConnectors[r][c]      : 0,
        tabBottom: r < rows - 1 ? vConnectors[r][c]       : 0,
        tabLeft:   c > 0        ? -hConnectors[r][c - 1]  : 0,
        tabTop:    r > 0        ? -vConnectors[r - 1][c]  : 0,
      });
    }
  }

  return pieces;
}

export function getCorrectPosition(
  piece: PuzzlePiece,
  imageWidth: number,
  imageHeight: number,
  boardWidth: number,
  boardHeight: number,
  difficulty: Difficulty
): { x: number; y: number } {
  const { cols, rows } = DIFFICULTY_CONFIG[difficulty];
  const pieceW = imageWidth / cols;
  const pieceH = imageHeight / rows;
  const destX = (boardWidth - imageWidth) / 2;
  const destY = (boardHeight - imageHeight) / 2;
  return {
    x: destX + piece.col * pieceW,
    y: destY + piece.row * pieceH,
  };
}

export function trySnap(
  piece: PuzzlePiece,
  _allPieces: PuzzlePiece[],
  imageWidth: number,
  imageHeight: number,
  boardWidth: number,
  boardHeight: number,
  difficulty: Difficulty
): { snapped: boolean; x: number; y: number } {
  const correct = getCorrectPosition(piece, imageWidth, imageHeight, boardWidth, boardHeight, difficulty);
  const dx = Math.abs(piece.x - correct.x);
  const dy = Math.abs(piece.y - correct.y);

  if (dx <= SNAP_DISTANCE && dy <= SNAP_DISTANCE) {
    return { snapped: true, x: correct.x, y: correct.y };
  }

  return { snapped: false, x: piece.x, y: piece.y };
}

export function isComplete(pieces: PuzzlePiece[]): boolean {
  return pieces.every(p => p.placed);
}

export function getProgress(pieces: PuzzlePiece[]): number {
  const placed = pieces.filter(p => p.placed).length;
  return placed / pieces.length;
}

/** Draw a single puzzle piece on canvas with jigsaw-style connectors */
export function drawPiece(
  ctx: CanvasRenderingContext2D,
  piece: PuzzlePiece,
  sourceCanvas: HTMLCanvasElement,
  x: number,
  y: number,
  scale: number,
  highlight: boolean
) {
  const w = piece.width * scale;
  const h = piece.height * scale;
  const tab = Math.min(w, h) * 0.2;

  ctx.save();
  ctx.translate(x, y);

  // Build jigsaw path
  ctx.beginPath();
  buildJigsawPath(ctx, w, h, tab, piece.tabRight, piece.tabBottom, piece.tabLeft, piece.tabTop);
  ctx.closePath();

  // Clip and draw image
  ctx.save();
  ctx.clip();

  const sx = piece.col * piece.width;
  const sy = piece.row * piece.height;

  // Account for tabs extending beyond piece bounds
  ctx.drawImage(
    sourceCanvas,
    sx, sy, piece.width, piece.height,
    0, 0, w, h
  );

  // Slight shadow on placed pieces
  if (highlight) {
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fill();
  }
  ctx.restore();

  // Border
  ctx.beginPath();
  buildJigsawPath(ctx, w, h, tab, piece.tabRight, piece.tabBottom, piece.tabLeft, piece.tabTop);
  ctx.closePath();
  ctx.strokeStyle = piece.placed
    ? 'rgba(255,255,255,0.4)'
    : piece.dragging
    ? 'rgba(255,220,100,0.9)'
    : 'rgba(255,255,255,0.6)';
  ctx.lineWidth = piece.dragging ? 2 : 1;
  ctx.stroke();

  // Drop shadow for dragging
  if (piece.dragging) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
  }

  ctx.restore();
}

function buildJigsawPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tab: number,
  right: number,
  bottom: number,
  left: number,
  top: number
) {
  const tabSize = tab * 0.8;
  const knobR = tabSize * 0.38;

  ctx.moveTo(0, 0);

  // Top edge
  if (top !== 0) {
    const mid = w / 2;
    ctx.lineTo(mid - tabSize, 0);
    ctx.bezierCurveTo(
      mid - tabSize, top * (-knobR * 2),
      mid + tabSize, top * (-knobR * 2),
      mid + tabSize, 0
    );
  }
  ctx.lineTo(w, 0);

  // Right edge
  if (right !== 0) {
    const mid = h / 2;
    ctx.lineTo(w, mid - tabSize);
    ctx.bezierCurveTo(
      w + right * (knobR * 2), mid - tabSize,
      w + right * (knobR * 2), mid + tabSize,
      w, mid + tabSize
    );
  }
  ctx.lineTo(w, h);

  // Bottom edge
  if (bottom !== 0) {
    const mid = w / 2;
    ctx.lineTo(mid + tabSize, h);
    ctx.bezierCurveTo(
      mid + tabSize, h + bottom * (knobR * 2),
      mid - tabSize, h + bottom * (knobR * 2),
      mid - tabSize, h
    );
  }
  ctx.lineTo(0, h);

  // Left edge
  if (left !== 0) {
    const mid = h / 2;
    ctx.lineTo(0, mid + tabSize);
    ctx.bezierCurveTo(
      left * (-knobR * 2), mid + tabSize,
      left * (-knobR * 2), mid - tabSize,
      0, mid - tabSize
    );
  }
  ctx.lineTo(0, 0);
}
