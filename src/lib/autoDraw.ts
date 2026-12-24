import {
  getKhmerStrokeGuide,
  type KhmerStartSide,
  type KhmerStrokeGuide,
} from './khmerStrokeOrder';

export interface AutoDrawPoint {
  x: number;
  y: number;
}

export interface AutoDrawHeadState extends AutoDrawPoint {
  strokeIndex: number;
  lifting: boolean;
}

export interface StrokeOrderResult {
  order: Float32Array;
  headPoints: AutoDrawPoint[];
  headStrokes?: number[];
  totalInk: number;
  componentCount: number;
  startSide?: KhmerStartSide;
}

export interface GlyphAutoDrawPlan {
  char: string;
  size: number;
  color: string;
  order: Float32Array;
  headPoints: AutoDrawPoint[];
  headStrokes?: number[];
  inkPixels: Uint32Array;
  inkColorR: number;
  inkColorG: number;
  inkColorB: number;
  inkAlpha: Uint8Array;
  totalInk: number;
  componentCount: number;
  startSide?: KhmerStartSide;
}

const HEAD_SAMPLES = 160;

interface InkComponent {
  pixels: number[];
  minX: number;
  minY: number;
}

function discoverActiveComponents(
  mask: Uint8Array,
  width: number,
  height: number,
): InkComponent[] {
  const totalPixels = width * height;
  const visited = new Uint8Array(totalPixels);
  const components: InkComponent[] = [];
  const dx = [-1, 0, 1, -1, 1, -1, 0, 1];
  const dy = [-1, -1, -1, 0, 0, 1, 1, 1];
  const queue = new Int32Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    if (mask[i] === 0 || visited[i] === 1) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;

    const pixels: number[] = [];
    let minX = width;
    let minY = height;

    while (head < tail) {
      const curr = queue[head++];
      pixels.push(curr);
      const cx = curr % width;
      const cy = (curr - cx) / width;
      if (cx < minX) minX = cx;
      if (cy < minY) minY = cy;

      for (let d = 0; d < 8; d++) {
        const nx = cx + dx[d];
        const ny = cy + dy[d];
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const ni = ny * width + nx;
        if (mask[ni] === 1 && visited[ni] === 0) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
    }

    components.push({ pixels, minX, minY });
  }

  if (components.length === 0) return [];

  // Filter out stray 1-2px noise if larger components exist
  const maxSize = components.reduce((m, c) => Math.max(m, c.pixels.length), 0);
  const minKeep = Math.max(1, Math.min(4, Math.floor(maxSize * 0.005)));
  return components.filter((c) => c.pixels.length >= minKeep);
}

/**
 * Guided handwriting order generator.
 * Projects every active ink pixel onto the ordered arc-length samples of the
 * glyph's Khmer stroke guide, ensuring authentic left- or right-starting flow
 * and keeping the animated pen nib snapped directly onto real ink pixels.
 */
function computeGuidedStrokeOrder(
  activeComponents: InkComponent[],
  width: number,
  height: number,
  guide: KhmerStrokeGuide,
): StrokeOrderResult | null {
  const totalPixels = width * height;
  const order = new Float32Array(totalPixels);
  order.fill(-1);

  const inkList: number[] = [];
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  for (const comp of activeComponents) {
    for (const p of comp.pixels) {
      inkList.push(p);
      const px = p % width;
      const py = (p - px) / width;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  const totalInk = inkList.length;
  if (totalInk === 0) return null;

  // Build exact polyline segments in pixel space for continuous projection
  const safeW = Math.max(1, maxX - minX);
  const safeH = Math.max(1, maxY - minY);
  const mappedStrokes = guide.strokes
    .filter((s) => s.length >= 2)
    .map((s) => s.map((pt) => ({ x: minX + pt.x * safeW, y: minY + pt.y * safeH })));

  interface GuideSegment {
    x0: number;
    y0: number;
    dx: number;
    dy: number;
    len2: number;
    len: number;
    strokeIndex: number;
    t0: number;
    t1: number;
  }

  const segments: GuideSegment[] = [];
  let totalLen = 0;
  for (const s of mappedStrokes) {
    for (let i = 1; i < s.length; i++) {
      totalLen += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
    }
  }
  totalLen = Math.max(1, totalLen);

  let accumLen = 0;
  for (let si = 0; si < mappedStrokes.length; si++) {
    const s = mappedStrokes[si];
    for (let i = 1; i < s.length; i++) {
      const dx = s[i].x - s[i - 1].x;
      const dy = s[i].y - s[i - 1].y;
      const len2 = dx * dx + dy * dy;
      const len = Math.sqrt(len2);
      if (len < 1e-4) continue;
      segments.push({
        x0: s[i - 1].x,
        y0: s[i - 1].y,
        dx,
        dy,
        len2,
        len,
        strokeIndex: si,
        t0: accumLen / totalLen,
        t1: (accumLen + len) / totalLen,
      });
      accumLen += len;
    }
  }
  if (segments.length === 0) return null;

  // Assign each ink pixel via exact continuous point-to-segment projection
  const assignedT = new Float32Array(totalInk);
  const assignedD2 = new Float32Array(totalInk);
  const assignedStroke = new Int16Array(totalInk);
  const indices = new Int32Array(totalInk);

  for (let i = 0; i < totalInk; i++) {
    const p = inkList[i];
    const px = p % width;
    const py = (p - px) / width;

    let bestD2 = Number.POSITIVE_INFINITY;
    let bestT = 0;
    let bestStroke = 0;

    for (let k = 0; k < segments.length; k++) {
      const seg = segments[k];
      const rawU = ((px - seg.x0) * seg.dx + (py - seg.y0) * seg.dy) / seg.len2;
      const u = rawU < 0 ? 0 : rawU > 1 ? 1 : rawU;
      const cx = seg.x0 + seg.dx * u;
      const cy = seg.y0 + seg.dy * u;
      const ex = px - cx;
      const ey = py - cy;
      const d2 = ex * ex + ey * ey;
      const t = seg.t0 + (seg.t1 - seg.t0) * u;
      if (d2 < bestD2 - 1e-5 || (Math.abs(d2 - bestD2) <= 1e-5 && t < bestT)) {
        bestD2 = d2;
        bestT = t;
        bestStroke = seg.strokeIndex;
      }
    }

    assignedT[i] = bestT;
    assignedD2[i] = bestD2;
    assignedStroke[i] = bestStroke;
    indices[i] = i;
  }

  // Sort pixels by progression along the stroke guide (tie-break closest to centerline)
  indices.sort((a, b) => {
    const dt = assignedT[a] - assignedT[b];
    if (Math.abs(dt) > 1e-5) return dt;
    return assignedD2[a] - assignedD2[b];
  });

  const denom = Math.max(1, totalInk - 1);
  for (let rank = 0; rank < totalInk; rank++) {
    const i = indices[rank];
    order[inkList[i]] = rank / denom;
  }

  // Build headPoints synchronized with exact pixel reveal rank and snapped to real ink
  const headPoints: AutoDrawPoint[] = [];
  const headStrokeIdx: number[] = [];
  const halfWindow = Math.max(2, Math.floor(totalInk / (HEAD_SAMPLES * 2)));

  for (let s = 0; s < HEAD_SAMPLES; s++) {
    const centerRank = Math.min(
      totalInk - 1,
      Math.floor((s / Math.max(1, HEAD_SAMPLES - 1)) * (totalInk - 1)),
    );
    const centerStroke = assignedStroke[indices[centerRank]];
    const startRank = Math.max(0, centerRank - halfWindow);
    const endRank = Math.min(totalInk - 1, centerRank + halfWindow);

    let sumX = 0;
    let sumY = 0;
    let count = 0;

    for (let r = startRank; r <= endRank; r++) {
      const i = indices[r];
      if (assignedStroke[i] !== centerStroke) continue;
      const p = inkList[i];
      const px = p % width;
      const py = (p - px) / width;
      sumX += px;
      sumY += py;
      count++;
    }

    const avgX = count > 0 ? sumX / count : inkList[indices[centerRank]] % width;
    const avgY = count > 0 ? sumY / count : Math.floor(inkList[indices[centerRank]] / width);

    // Snap target to the nearest actual ink pixel in the same stroke window
    let snapX = avgX;
    let snapY = avgY;
    let snapD2 = Number.POSITIVE_INFINITY;
    for (let r = startRank; r <= endRank; r++) {
      const i = indices[r];
      if (assignedStroke[i] !== centerStroke) continue;
      const p = inkList[i];
      const px = p % width;
      const py = (p - px) / width;
      const d2 = (px - avgX) * (px - avgX) + (py - avgY) * (py - avgY);
      if (d2 < snapD2) {
        snapD2 = d2;
        snapX = px;
        snapY = py;
      }
    }

    headPoints.push({ x: snapX, y: snapY });
    headStrokeIdx.push(centerStroke);
  }

  // Smooth strictly within each continuous stroke (never pull across pen lifts)
  let smoothed = headPoints;
  for (let pass = 0; pass < 2; pass++) {
    smoothed = smoothed.map((pt, i, arr) => {
      if (i === 0 || i === arr.length - 1) return pt;
      const currStroke = headStrokeIdx[i];
      if (headStrokeIdx[i - 1] !== currStroke || headStrokeIdx[i + 1] !== currStroke) {
        return pt;
      }
      const prev = arr[i - 1];
      const next = arr[i + 1];
      return {
        x: prev.x * 0.25 + pt.x * 0.5 + next.x * 0.25,
        y: prev.y * 0.25 + pt.y * 0.5 + next.y * 0.25,
      };
    });
  }

  return {
    order,
    headPoints: smoothed,
    headStrokes: headStrokeIdx,
    totalInk,
    componentCount: activeComponents.length,
    startSide: guide.startSide,
  };
}

/**
 * Handwriting order generator for any binary glyph mask.
 * When a Khmer stroke guide is supplied, every ink pixel is ordered along the
 * guide's authentic left- or right-starting stroke path. Otherwise falls back to
 * a left-to-right BFS wave across connected components.
 */
export function computeStrokeOrder(
  mask: Uint8Array,
  width: number,
  height: number,
  guide?: KhmerStrokeGuide,
): StrokeOrderResult {
  const totalPixels = width * height;
  const order = new Float32Array(totalPixels);
  order.fill(-1);

  const activeComponents = discoverActiveComponents(mask, width, height);
  if (activeComponents.length === 0) {
    return { order, headPoints: [], totalInk: 0, componentCount: 0 };
  }

  if (guide && guide.strokes.length > 0) {
    const guided = computeGuidedStrokeOrder(activeComponents, width, height, guide);
    if (guided) return guided;
  }

  // 8-neighborhood offsets for fallback BFS wave
  const dx = [-1, 0, 1, -1, 1, -1, 0, 1];
  const dy = [-1, -1, -1, 0, 0, 1, 1, 1];
  const queue = new Int32Array(totalPixels);

  // Sort components naturally: primary left-to-right, tie-break top-to-bottom
  activeComponents.sort((a, b) => {
    const xDiff = a.minX - b.minX;
    if (Math.abs(xDiff) > width * 0.08) return xDiff;
    return a.minY - b.minY;
  });

  // 2. For each component, run BFS wave from its natural Khmer starting head
  const seenInWave = new Uint8Array(totalPixels);
  const orderedAll: number[] = [];

  for (const comp of activeComponents) {
    // Pick starting pixel near the bottom-left / lower-left head loop of the component
    // (matches how Khmer consonants like ក ខ គ ច ប ព ម យ ល វ ស ហ អ begin)
    let minX = width;
    let maxY = 0;
    let minY = height;
    for (const p of comp.pixels) {
      const px = p % width;
      const py = (p - px) / width;
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const targetY = minY + (maxY - minY) * 0.72;
    let startPixel = comp.pixels[0];
    let bestScore = Number.POSITIVE_INFINITY;
    for (const p of comp.pixels) {
      const px = p % width;
      const py = (p - px) / width;
      const score = (px - minX) * 1.4 + Math.abs(py - targetY) * 0.65;
      if (score < bestScore) {
        bestScore = score;
        startPixel = p;
      }
    }

    let head = 0;
    let tail = 0;
    queue[tail++] = startPixel;
    seenInWave[startPixel] = 1;

    while (head < tail) {
      const curr = queue[head++];
      orderedAll.push(curr);
      const cx = curr % width;
      const cy = (curr - cx) / width;

      for (let d = 0; d < 8; d++) {
        const nx = cx + dx[d];
        const ny = cy + dy[d];
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const ni = ny * width + nx;
        if (mask[ni] === 1 && seenInWave[ni] === 0) {
          seenInWave[ni] = 1;
          queue[tail++] = ni;
        }
      }
    }
  }

  const totalInk = orderedAll.length;
  if (totalInk === 0) {
    return { order, headPoints: [], totalInk: 0, componentCount: 0 };
  }

  const denom = Math.max(1, totalInk - 1);
  for (let idx = 0; idx < totalInk; idx++) {
    order[orderedAll[idx]] = idx / denom;
  }

  // 3. Build smooth head path points by averaging small windows along orderedAll
  const headPoints: AutoDrawPoint[] = [];
  const windowSize = Math.max(4, Math.floor(totalInk / HEAD_SAMPLES));
  for (let s = 0; s < HEAD_SAMPLES; s++) {
    const center = Math.min(totalInk - 1, Math.floor((s / Math.max(1, HEAD_SAMPLES - 1)) * (totalInk - 1)));
    const start = Math.max(0, center - Math.floor(windowSize / 2));
    const end = Math.min(totalInk, center + Math.ceil(windowSize / 2));
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    for (let k = start; k < end; k++) {
      const p = orderedAll[k];
      const px = p % width;
      const py = (p - px) / width;
      sumX += px;
      sumY += py;
      count++;
    }
    headPoints.push({
      x: count > 0 ? sumX / count : 0,
      y: count > 0 ? sumY / count : 0,
    });
  }

  // Gentle 2-pass smoothing on headPoints so the pencil glides fluidly around curves
  let smoothed = headPoints;
  for (let pass = 0; pass < 2; pass++) {
    smoothed = smoothed.map((pt, i, arr) => {
      if (i === 0 || i === arr.length - 1) return pt;
      const prev = arr[i - 1];
      const next = arr[i + 1];
      return {
        x: prev.x * 0.25 + pt.x * 0.5 + next.x * 0.25,
        y: prev.y * 0.25 + pt.y * 0.5 + next.y * 0.25,
      };
    });
  }

  return {
    order,
    headPoints: smoothed,
    totalInk,
    componentCount: activeComponents.length,
  };
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 44,
      parseInt(clean[1] + clean[1], 16) || 36,
      parseInt(clean[2] + clean[2], 16) || 30,
    ];
  }
  return [
    parseInt(clean.slice(0, 2), 16) || 220,
    parseInt(clean.slice(2, 4), 16) || 84,
    parseInt(clean.slice(4, 6), 16) || 66,
  ];
}

const planCache = new Map<string, GlyphAutoDrawPlan>();

/**
 * Renders the exact Khmer OS System glyph onto an offscreen canvas and compiles a
 * fast reusable auto-draw animation plan (cached per character + size + color).
 */
export function buildGlyphAutoDrawPlan(
  char: string,
  size: number,
  color: string,
): GlyphAutoDrawPlan | null {
  if (typeof document === 'undefined') return null;

  const cacheKey = `${char}|${size}|${color}`;
  const cached = planCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(size * 0.6)}px "Khmer OS System", "Noto Sans Khmer", sans-serif`;
  ctx.fillText(char, size / 2, size / 2 + size * 0.025);

  const imgData = ctx.getImageData(0, 0, size, size).data;
  const totalPixels = size * size;
  const mask = new Uint8Array(totalPixels);
  const inkAlpha = new Uint8Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const a = imgData[i * 4 + 3];
    inkAlpha[i] = a;
    if (a > 36) {
      mask[i] = 1;
    }
  }

  const guide = getKhmerStrokeGuide(char);
  const { order, headPoints, headStrokes, totalInk, componentCount, startSide } = computeStrokeOrder(
    mask,
    size,
    size,
    guide,
  );
  if (totalInk === 0) return null;

  // Store only active ink pixel indices for blazing fast per-frame rendering
  const inkPixels = new Uint32Array(totalInk);
  let cursor = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (order[i] >= 0) {
      inkPixels[cursor++] = i;
    }
  }

  const [inkColorR, inkColorG, inkColorB] = parseHexColor(color);
  const plan: GlyphAutoDrawPlan = {
    char,
    size,
    color,
    order,
    headPoints,
    headStrokes,
    inkPixels: inkPixels.subarray(0, cursor),
    inkColorR,
    inkColorG,
    inkColorB,
    inkAlpha,
    totalInk: cursor,
    componentCount,
    startSide,
  };

  planCache.set(cacheKey, plan);
  return plan;
}

/**
 * Sample the smooth animated pencil tip position for progress t in [0, 1].
 */
export function sampleHeadPoint(plan: GlyphAutoDrawPlan, t: number): AutoDrawPoint | null {
  const pts = plan.headPoints;
  if (pts.length === 0) return null;
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(pts.length - 1, idx + 1);
  const frac = scaled - idx;
  return {
    x: pts[idx].x + (pts[nextIdx].x - pts[idx].x) * frac,
    y: pts[idx].y + (pts[nextIdx].y - pts[idx].y) * frac,
  };
}

/**
 * Sample the smooth animated pencil tip state for progress t in [0, 1],
 * avoiding mid-air sliding across disconnected pen lifts between strokes.
 */
export function sampleHeadState(plan: GlyphAutoDrawPlan, t: number): AutoDrawHeadState | null {
  const pts = plan.headPoints;
  if (pts.length === 0) return null;
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(pts.length - 1, idx + 1);
  const frac = scaled - idx;

  const strokes = plan.headStrokes;
  const s0 = strokes ? strokes[idx] : 0;
  const s1 = strokes ? strokes[nextIdx] : 0;

  if (s0 !== s1) {
    // Snap cleanly to the next stroke start when crossing a pen lift
    const snap = frac < 0.5 ? pts[idx] : pts[nextIdx];
    return {
      x: snap.x,
      y: snap.y,
      strokeIndex: frac < 0.5 ? s0 : s1,
      lifting: true,
    };
  }

  return {
    x: pts[idx].x + (pts[nextIdx].x - pts[idx].x) * frac,
    y: pts[idx].y + (pts[nextIdx].y - pts[idx].y) * frac,
    strokeIndex: s0,
    lifting: false,
  };
}

/**
 * Paint all glyph pixels with order <= progress onto an ImageData buffer in < 1ms.
 */
export function paintAutoDrawFrame(
  plan: GlyphAutoDrawPlan,
  imageData: ImageData,
  progress: number,
): void {
  const data = imageData.data;
  data.fill(0);

  const clamped = Math.max(0, Math.min(1, progress));
  const isComplete = clamped >= 0.999;
  const { inkPixels, order, inkAlpha, inkColorR, inkColorG, inkColorB } = plan;

  for (let i = 0; i < inkPixels.length; i++) {
    const p = inkPixels[i];
    const pOrder = order[p];
    if (isComplete || pOrder <= clamped) {
      const off = p * 4;
      // Soft velvety brush leading edge; razor-sharp full alpha at completion
      const delta = (clamped - pOrder) * 20;
      const edge = isComplete ? 1 : Math.min(1, Math.pow(Math.max(0, delta), 0.72) * 0.9 + 0.1);
      data[off] = inkColorR;
      data[off + 1] = inkColorG;
      data[off + 2] = inkColorB;
      data[off + 3] = Math.min(255, Math.round(inkAlpha[p] * edge));
    }
  }
}
