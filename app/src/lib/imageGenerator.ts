export type ImageTheme =
  | 'aurora'
  | 'geometric'
  | 'nebula'
  | 'terrain'
  | 'mandala'
  | 'ocean'
  | 'sunset'
  | 'crystal';

export interface GeneratedImage {
  canvas: HTMLCanvasElement;
  theme: ImageTheme;
  seed: number;
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export function generateImage(
  width: number,
  height: number,
  theme: ImageTheme,
  seed: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const rng = seededRandom(seed);

  switch (theme) {
    case 'aurora':     drawAurora(ctx, width, height, rng);    break;
    case 'geometric':  drawGeometric(ctx, width, height, rng); break;
    case 'nebula':     drawNebula(ctx, width, height, rng);    break;
    case 'terrain':    drawTerrain(ctx, width, height, rng);   break;
    case 'mandala':    drawMandala(ctx, width, height, rng);   break;
    case 'ocean':      drawOcean(ctx, width, height, rng);     break;
    case 'sunset':     drawSunset(ctx, width, height, rng);    break;
    case 'crystal':    drawCrystal(ctx, width, height, rng);   break;
  }
  return canvas;
}

// ---- Aurora ----
function drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  // Dark sky background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#050a1a');
  bg.addColorStop(1, '#0a0a2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (let i = 0; i < 200; i++) {
    const x = rng() * w;
    const y = rng() * h * 0.6;
    const r = rng() * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.3 + rng() * 0.7})`;
    ctx.fill();
  }

  // Aurora ribbons
  const colors = ['#00ff88', '#00ccff', '#aa00ff', '#ff00aa', '#00ffcc'];
  for (let i = 0; i < 5; i++) {
    const color = colors[i % colors.length];
    const yBase = h * (0.1 + rng() * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= w; x += 20) {
      const y = yBase + Math.sin(x * 0.005 + i) * 60 + Math.sin(x * 0.012) * 30;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, yBase - 60, 0, yBase + 60);
    grad.addColorStop(0, `${color}00`);
    grad.addColorStop(0.5, `${color}33`);
    grad.addColorStop(1, `${color}00`);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

// ---- Geometric ----
function drawGeometric(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  const palette = [
    ['#e74c3c', '#c0392b', '#e67e22', '#f39c12'],
    ['#2980b9', '#1abc9c', '#27ae60', '#8e44ad'],
    ['#f1c40f', '#e74c3c', '#2c3e50', '#ecf0f1'],
    ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'],
  ][Math.floor(rng() * 4)];

  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, w, h);

  const shapes = 80 + Math.floor(rng() * 60);
  for (let i = 0; i < shapes; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const size = 20 + rng() * 100;
    const color = palette[Math.floor(rng() * palette.length)];
    const alpha = 0.4 + rng() * 0.6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * Math.PI * 2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;

    const shape = Math.floor(rng() * 4);
    ctx.beginPath();
    if (shape === 0) {
      ctx.rect(-size / 2, -size / 2, size, size);
    } else if (shape === 1) {
      for (let j = 0; j < 3; j++) {
        const angle = (j / 3) * Math.PI * 2 - Math.PI / 2;
        ctx.lineTo(Math.cos(angle) * size / 2, Math.sin(angle) * size / 2);
      }
    } else if (shape === 2) {
      for (let j = 0; j < 6; j++) {
        const angle = (j / 6) * Math.PI * 2;
        ctx.lineTo(Math.cos(angle) * size / 2, Math.sin(angle) * size / 2);
      }
    } else {
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---- Nebula ----
function drawNebula(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  ctx.fillStyle = '#000010';
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (let i = 0; i < 300; i++) {
    ctx.beginPath();
    ctx.arc(rng() * w, rng() * h, rng() * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.2 + rng() * 0.8})`;
    ctx.fill();
  }

  // Nebula clouds
  const nebulaColors = ['#ff006688', '#0066ff88', '#ff660088', '#00ff8888', '#8800ff88'];
  for (let i = 0; i < 6; i++) {
    const cx = rng() * w;
    const cy = rng() * h;
    const r = 80 + rng() * 200;
    const color = nebulaColors[Math.floor(rng() * nebulaColors.length)];
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

// ---- Terrain ----
function drawTerrain(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, '#1a1a3e');
  sky.addColorStop(1, '#4a2a6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Mountains (back to front)
  const layers = [
    { color: '#2a2a4e', heightFactor: 0.5 },
    { color: '#3a3060', heightFactor: 0.45 },
    { color: '#4a3870', heightFactor: 0.4 },
    { color: '#1a6040', heightFactor: 0.35 },
    { color: '#2a8050', heightFactor: 0.3 },
  ];
  for (const layer of layers) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    let x = 0;
    while (x <= w) {
      const y = h * layer.heightFactor + (rng() - 0.5) * h * 0.2;
      ctx.lineTo(x, y);
      x += 10 + rng() * 20;
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = layer.color;
    ctx.fill();
  }

  // Stars
  for (let i = 0; i < 150; i++) {
    ctx.beginPath();
    ctx.arc(rng() * w, rng() * h * 0.4, rng() * 1.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.3 + rng() * 0.7})`;
    ctx.fill();
  }
}

// ---- Mandala ----
function drawMandala(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  ctx.fillStyle = '#0a0010';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.min(w, h) * 0.48;
  const symmetry = 8 + Math.floor(rng() * 4) * 2; // 8,10,12,14
  const layers = 5 + Math.floor(rng() * 4);

  const colors = ['#ff0088', '#ff8800', '#ffee00', '#00ff88', '#0088ff', '#8800ff'];

  for (let layer = layers; layer >= 1; layer--) {
    const r = (layer / layers) * maxR;
    const spokes = symmetry;
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2;
      const color = colors[Math.floor(rng() * colors.length)];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = 0.6 + rng() * 0.4;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;

      // Petal shape
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.3, -r * 0.15, r * 0.7, -r * 0.3, r, 0);
      ctx.bezierCurveTo(r * 0.7, r * 0.3, r * 0.3, r * 0.15, 0, 0);
      ctx.fillStyle = `${color}44`;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `${colors[Math.floor(rng() * colors.length)]}66`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Center circle
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.1);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Ocean ----
function drawOcean(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#001830');
  ocean.addColorStop(0.5, '#003060');
  ocean.addColorStop(1, '#004080');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  // Light rays from above
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const x = rng() * w;
    const angle = -0.3 + rng() * 0.6;
    const rayW = 20 + rng() * 60;
    const grad = ctx.createLinearGradient(x, 0, x + Math.sin(angle) * h, h);
    grad.addColorStop(0, 'rgba(100,200,255,0.15)');
    grad.addColorStop(1, 'rgba(100,200,255,0)');
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(angle);
    ctx.fillStyle = grad;
    ctx.fillRect(-rayW / 2, 0, rayW, h * 1.5);
    ctx.restore();
  }
  ctx.restore();

  // Bubbles
  for (let i = 0; i < 60; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 2 + rng() * 8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(150,220,255,${0.2 + rng() * 0.4})`;
    ctx.lineWidth = 0.5 + rng();
    ctx.stroke();
  }

  // Fish silhouettes
  for (let i = 0; i < 12; i++) {
    const x = rng() * w;
    const y = h * 0.3 + rng() * h * 0.6;
    const size = 10 + rng() * 25;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * 0.3 - 0.15);
    ctx.fillStyle = `rgba(0,100,180,${0.3 + rng() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- Sunset ----
function drawSunset(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0a0a2e');
  sky.addColorStop(0.3, '#4a1040');
  sky.addColorStop(0.55, '#c0401a');
  sky.addColorStop(0.7, '#f08020');
  sky.addColorStop(0.8, '#f0c040');
  sky.addColorStop(1, '#e06030');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun
  const sunY = h * 0.65;
  const sunR = 40 + rng() * 20;
  const sunGrad = ctx.createRadialGradient(w / 2, sunY, 0, w / 2, sunY, sunR * 3);
  sunGrad.addColorStop(0, '#fff7a0');
  sunGrad.addColorStop(0.2, '#ffe060');
  sunGrad.addColorStop(0.5, '#ff800020');
  sunGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // Clouds
  for (let i = 0; i < 5; i++) {
    const cx = rng() * w;
    const cy = h * (0.1 + rng() * 0.4);
    const cw = 60 + rng() * 140;
    const alpha = 0.15 + rng() * 0.25;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffccaa';
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.arc(cx + (j - 1.5) * cw * 0.3, cy + rng() * 10, cw * 0.2 + rng() * 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Water reflection
  const waterY = h * 0.72;
  const water = ctx.createLinearGradient(0, waterY, 0, h);
  water.addColorStop(0, '#c05010cc');
  water.addColorStop(1, '#100a20ee');
  ctx.fillStyle = water;
  ctx.fillRect(0, waterY, w, h - waterY);

  // Reflection ripples
  for (let i = 0; i < 20; i++) {
    const y = waterY + rng() * (h - waterY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 10) {
      ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 2);
    }
    ctx.strokeStyle = `rgba(255,180,80,${0.05 + rng() * 0.1})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

// ---- Crystal ----
function drawCrystal(ctx: CanvasRenderingContext2D, w: number, h: number, rng: () => number) {
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, w, h);

  const numCrystals = 15 + Math.floor(rng() * 10);
  const palette = ['#00ffff', '#ff00ff', '#ffff00', '#00ff88', '#ff8800'];

  for (let i = 0; i < numCrystals; i++) {
    const cx = rng() * w;
    const cy = rng() * h;
    const maxH = 50 + rng() * 200;
    const baseW = 15 + rng() * 40;
    const color = palette[Math.floor(rng() * palette.length)];
    const numFacets = 2 + Math.floor(rng() * 3);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rng() * Math.PI * 2);

    for (let f = 0; f < numFacets; f++) {
      const fW = baseW * (0.4 + rng() * 0.6);
      const fH = maxH * (0.5 + rng() * 0.5);
      const alpha = 0.3 + rng() * 0.5;

      const grad = ctx.createLinearGradient(-fW / 2, -fH, fW / 2, 0);
      grad.addColorStop(0, `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`);
      grad.addColorStop(0.5, `${color}${Math.floor(alpha * 0.6 * 255).toString(16).padStart(2, '0')}`);
      grad.addColorStop(1, `${color}11`);

      ctx.beginPath();
      ctx.moveTo(0, -fH);
      ctx.lineTo(fW / 2, 0);
      ctx.lineTo(-fW / 2, 0);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `${color}88`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
      ctx.rotate((Math.PI * 2) / numFacets);
    }
    ctx.restore();
  }

  // Sparkle dots
  for (let i = 0; i < 100; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = rng() * 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.2 + rng() * 0.8})`;
    ctx.fill();
  }
}

export const THEMES: ImageTheme[] = [
  'aurora', 'geometric', 'nebula', 'terrain', 'mandala', 'ocean', 'sunset', 'crystal'
];

export const THEME_NAMES: Record<ImageTheme, string> = {
  aurora: 'Aurora',
  geometric: 'Geometric',
  nebula: 'Nebula',
  terrain: 'Terrain',
  mandala: 'Mandala',
  ocean: 'Ocean',
  sunset: 'Sunset',
  crystal: 'Crystal',
};
