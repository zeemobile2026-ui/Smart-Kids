export type KhmerStartSide = 'left' | 'right';

export interface StrokePoint {
  x: number;
  y: number;
}

export interface KhmerStrokeGuide {
  char: string;
  startSide: KhmerStartSide;
  /**
   * Ordered strokes in normalized glyph ink bounding-box coordinates [0, 1].
   * x = 0 is the leftmost ink pixel, x = 1 is the rightmost ink pixel.
   * y = 0 is the topmost ink pixel, y = 1 is the bottommost ink pixel.
   */
  strokes: StrokePoint[][];
}

function pts(pairs: Array<[number, number]>): StrokePoint[] {
  return pairs.map(([x, y]) => ({ x, y }));
}

/**
 * Stroke-order guides for all 33 Khmer consonants tuned to the exact
 * "Khmer OS System" glyph geometry and authentic Cambodian starting side.
 *
 * Some consonants naturally begin on the right side (e.g. ង ច ឆ ជ ដ ឋ ថ ផ រ វ)
 * where their crown/horn or primary right stem sits; the rest begin on the
 * left side (bottom-left for arches like ក គ ត ព ភ អ, top-left for heads/bowls).
 */
export const KHMER_STROKE_GUIDES: Record<string, KhmerStrokeGuide> = {
  // 01 ក — bottom-left foot up, across top crown/hair, down right leg
  'ក': {
    char: 'ក',
    startSide: 'left',
    strokes: [pts([[0.16, 0.96], [0.16, 0.45], [0.22, 0.14], [0.50, 0.08], [0.78, 0.14], [0.84, 0.45], [0.84, 0.96]])],
  },
  // 02 ខ — top-left curl across top, waist curve left, bottom bowl right & up
  'ខ': {
    char: 'ខ',
    startSide: 'left',
    strokes: [pts([[0.14, 0.14], [0.52, 0.08], [0.86, 0.18], [0.64, 0.44], [0.26, 0.56], [0.18, 0.80], [0.50, 0.92], [0.84, 0.84], [0.86, 0.56]])],
  },
  // 03 គ — bottom-left foot up, across top crown/hair, down right leg
  'គ': {
    char: 'គ',
    startSide: 'left',
    strokes: [pts([[0.16, 0.96], [0.18, 0.62], [0.18, 0.28], [0.28, 0.10], [0.52, 0.08], [0.78, 0.14], [0.84, 0.45], [0.84, 0.96]])],
  },
  // 04 ឃ — top-left down, bottom bowl to middle, right stem up
  'ឃ': {
    char: 'ឃ',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.10], [0.14, 0.84], [0.34, 0.92], [0.48, 0.72], [0.48, 0.10]]),
      pts([[0.50, 0.82], [0.72, 0.92], [0.86, 0.82], [0.86, 0.10]]),
    ],
  },
  // 05 ង — starts BOTTOM-LEFT: bottom bridge right, up right stem to top-right crown & across to top-left horn; then clean lower-left wall
  'ង': {
    char: 'ង',
    startSide: 'left',
    strokes: [
      pts([[0.28, 0.94], [0.56, 0.86], [0.88, 0.94], [0.92, 0.66], [0.92, 0.38], [0.76, 0.24], [0.68, 0.14], [0.54, 0.28], [0.24, 0.26], [0.20, 0.04]]),
      pts([[0.21, 0.88], [0.21, 0.72], [0.12, 0.59], [0.22, 0.47]]),
    ],
  },
  // 06 ច — starts RIGHT: top-right arch over to left, down left wall, round bottom up right
  'ច': {
    char: 'ច',
    startSide: 'right',
    strokes: [pts([[0.82, 0.24], [0.62, 0.08], [0.26, 0.12], [0.18, 0.42], [0.20, 0.78], [0.50, 0.92], [0.80, 0.78], [0.80, 0.48]])],
  },
  // 07 ឆ — starts RIGHT: top-right crown left, down to bottom-left loop, round bottom right & up
  'ឆ': {
    char: 'ឆ',
    startSide: 'right',
    strokes: [pts([[0.84, 0.16], [0.56, 0.08], [0.26, 0.16], [0.20, 0.52], [0.18, 0.82], [0.48, 0.92], [0.80, 0.78], [0.80, 0.46]])],
  },
  // 08 ជ — starts RIGHT: tall top-right horn left across crown, down left, across bottom to right stem
  'ជ': {
    char: 'ជ',
    startSide: 'right',
    strokes: [pts([[0.86, 0.08], [0.72, 0.24], [0.30, 0.18], [0.18, 0.46], [0.18, 0.82], [0.54, 0.90], [0.86, 0.84], [0.86, 0.48]])],
  },
  // 09 ឈ — top-left down, bottom wave across middle & right, right stem up
  'ឈ': {
    char: 'ឈ',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.10], [0.14, 0.86], [0.32, 0.92], [0.46, 0.72], [0.48, 0.10]]),
      pts([[0.50, 0.84], [0.72, 0.92], [0.88, 0.84], [0.88, 0.10]]),
    ],
  },
  // 10 ញ — left stem up across top-left arch down middle stem; then top-right arch down right leg curving bottom tail left
  'ញ': {
    char: 'ញ',
    startSide: 'left',
    strokes: [
      pts([[0.08, 0.85], [0.08, 0.16], [0.30, 0.08], [0.50, 0.16], [0.50, 0.70]]),
      pts([[0.58, 0.08], [0.90, 0.16], [0.92, 0.78], [0.82, 0.98], [0.56, 0.90], [0.38, 0.85]]),
    ],
  },
  // 11 ដ — starts RIGHT: top-right horn left across crown, down left, across bottom to right leg
  'ដ': {
    char: 'ដ',
    startSide: 'right',
    strokes: [pts([[0.86, 0.08], [0.72, 0.24], [0.24, 0.20], [0.16, 0.52], [0.16, 0.82], [0.52, 0.90], [0.86, 0.82], [0.86, 0.52]])],
  },
  // 12 ឋ — starts RIGHT: tall top-right horn down right wall, round bottom, up left wall to curl
  'ឋ': {
    char: 'ឋ',
    startSide: 'right',
    strokes: [pts([[0.88, 0.08], [0.80, 0.42], [0.78, 0.78], [0.50, 0.92], [0.22, 0.78], [0.18, 0.44], [0.20, 0.14]])],
  },
  // 13 ឌ — top-left across top, S-curve center down, bottom wave left to right
  'ឌ': {
    char: 'ឌ',
    startSide: 'left',
    strokes: [pts([[0.18, 0.12], [0.54, 0.08], [0.84, 0.16], [0.72, 0.44], [0.30, 0.56], [0.18, 0.80], [0.52, 0.90], [0.84, 0.82]])],
  },
  // 14 ឍ — top-left down, bottom wave left-to-middle, right stem up
  'ឍ': {
    char: 'ឍ',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.12], [0.14, 0.86], [0.34, 0.92], [0.46, 0.72], [0.48, 0.14]]),
      pts([[0.50, 0.76], [0.72, 0.90], [0.86, 0.78], [0.86, 0.10]]),
    ],
  },
  // 15 ណ — left arch up-over-down, then bottom bridge right, up stem 3, over top-right arch, down right leg
  'ណ': {
    char: 'ណ',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.92], [0.12, 0.18], [0.25, 0.12], [0.38, 0.18], [0.38, 0.88]]),
      pts([[0.46, 0.78], [0.64, 0.78], [0.64, 0.18], [0.76, 0.12], [0.88, 0.18], [0.88, 0.92]]),
    ],
  },
  // 16 ត — bottom-left foot up, across top crown/hair, down right leg
  'ត': {
    char: 'ត',
    startSide: 'left',
    strokes: [pts([[0.18, 0.94], [0.18, 0.46], [0.22, 0.14], [0.50, 0.08], [0.78, 0.14], [0.84, 0.46], [0.84, 0.94]])],
  },
  // 17 ថ — starts RIGHT: tall top-right horn left across top, down left, round bottom up right curl
  'ថ': {
    char: 'ថ',
    startSide: 'right',
    strokes: [pts([[0.86, 0.08], [0.72, 0.24], [0.28, 0.20], [0.18, 0.50], [0.20, 0.80], [0.50, 0.92], [0.80, 0.78], [0.80, 0.50]])],
  },
  // 18 ទ — top-left across top right, down right curve, mid bar left, down lower curl
  'ទ': {
    char: 'ទ',
    startSide: 'left',
    strokes: [pts([[0.16, 0.12], [0.54, 0.08], [0.86, 0.16], [0.82, 0.46], [0.50, 0.54], [0.20, 0.50], [0.24, 0.82], [0.58, 0.92], [0.76, 0.66]])],
  },
  // 19 ធ — starts RIGHT: top-right arch left, down left wall, across bottom bowl, up right wall
  'ធ': {
    char: 'ធ',
    startSide: 'right',
    strokes: [pts([[0.82, 0.22], [0.60, 0.08], [0.24, 0.12], [0.18, 0.48], [0.20, 0.82], [0.50, 0.92], [0.82, 0.82], [0.82, 0.50]])],
  },
  // 20 ន — top-left across top right, down left, mid wave left-to-right, bottom base
  'ន': {
    char: 'ន',
    startSide: 'left',
    strokes: [pts([[0.16, 0.12], [0.52, 0.08], [0.84, 0.16], [0.20, 0.48], [0.46, 0.56], [0.82, 0.58], [0.20, 0.86], [0.52, 0.92], [0.84, 0.86]])],
  },
  // 21 ប — top-left down, round bottom bowl, up right stem
  'ប': {
    char: 'ប',
    startSide: 'left',
    strokes: [pts([[0.18, 0.10], [0.18, 0.56], [0.24, 0.84], [0.52, 0.92], [0.80, 0.84], [0.82, 0.52], [0.82, 0.10]])],
  },
  // 22 ផ — starts RIGHT: tall top-right horn left across crown, down left, across bottom to right stem
  'ផ': {
    char: 'ផ',
    startSide: 'right',
    strokes: [pts([[0.86, 0.08], [0.72, 0.24], [0.26, 0.20], [0.18, 0.50], [0.18, 0.82], [0.52, 0.90], [0.84, 0.82], [0.82, 0.48]])],
  },
  // 23 ព — bottom-left foot up, across top double arch, down right leg
  'ព': {
    char: 'ព',
    startSide: 'left',
    strokes: [pts([[0.18, 0.94], [0.18, 0.46], [0.24, 0.12], [0.50, 0.10], [0.78, 0.14], [0.84, 0.48], [0.84, 0.94]])],
  },
  // 24 ភ — bottom-left foot up, across top crown, down right leg
  'ភ': {
    char: 'ភ',
    startSide: 'left',
    strokes: [pts([[0.18, 0.94], [0.20, 0.46], [0.28, 0.12], [0.50, 0.08], [0.76, 0.14], [0.82, 0.48], [0.82, 0.94]])],
  },
  // 25 ម — top-left down, round bottom bowl, up right stem; then inner middle crossbar
  'ម': {
    char: 'ម',
    startSide: 'left',
    strokes: [
      pts([[0.18, 0.10], [0.18, 0.56], [0.20, 0.86], [0.50, 0.96], [0.80, 0.86], [0.82, 0.50], [0.82, 0.10]]),
      pts([[0.32, 0.54], [0.68, 0.54]]),
    ],
  },
  // 26 យ — top-left down, bottom wave to middle stem, right loop & right stem up
  'យ': {
    char: 'យ',
    startSide: 'left',
    strokes: [
      pts([[0.10, 0.10], [0.12, 0.84], [0.30, 0.92], [0.46, 0.72], [0.48, 0.12]]),
      pts([[0.50, 0.82], [0.72, 0.92], [0.88, 0.82], [0.88, 0.10]]),
    ],
  },
  // 27 រ — starts RIGHT: top-right across top curl, down stem, bottom-left hook right
  'រ': {
    char: 'រ',
    startSide: 'right',
    strokes: [pts([[0.86, 0.14], [0.50, 0.08], [0.18, 0.18], [0.50, 0.44], [0.48, 0.70], [0.20, 0.82], [0.58, 0.92]])],
  },
  // 28 ល — top-left down, bottom wave right, right stem up
  'ល': {
    char: 'ល',
    startSide: 'left',
    strokes: [pts([[0.14, 0.12], [0.14, 0.76], [0.34, 0.90], [0.48, 0.64], [0.50, 0.86], [0.78, 0.90], [0.86, 0.62], [0.86, 0.10]])],
  },
  // 29 វ — starts RIGHT: tall top-right horn left across crown, down stem, bottom-left hook right
  'វ': {
    char: 'វ',
    startSide: 'right',
    strokes: [pts([[0.88, 0.08], [0.56, 0.18], [0.24, 0.24], [0.54, 0.48], [0.52, 0.74], [0.22, 0.84], [0.60, 0.92]])],
  },
  // 30 ស — top-left curl down left wall; then center arch, down middle stem, bottom bowl right, up right stem
  'ស': {
    char: 'ស',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.16], [0.08, 0.52], [0.08, 0.96]]),
      pts([[0.22, 0.31], [0.44, 0.36], [0.48, 0.68], [0.54, 0.92], [0.82, 0.92], [0.86, 0.62], [0.86, 0.10]]),
    ],
  },
  // 31 ហ — top-left body left-to-middle, then right arch & vertical leg down
  'ហ': {
    char: 'ហ',
    startSide: 'left',
    strokes: [
      pts([[0.12, 0.12], [0.14, 0.82], [0.34, 0.92], [0.52, 0.78], [0.52, 0.16]]),
      pts([[0.54, 0.14], [0.82, 0.20], [0.86, 0.56], [0.86, 0.92]]),
    ],
  },
  // 32 ឡ — top-left round loop around & down left curl; then right stem down curving left underneath
  'ឡ': {
    char: 'ឡ',
    startSide: 'left',
    strokes: [
      pts([[0.08, 0.22], [0.24, 0.04], [0.44, 0.14], [0.42, 0.34], [0.22, 0.38], [0.22, 0.62], [0.38, 0.62]]),
      pts([[0.84, 0.08], [0.84, 0.56], [0.84, 0.92], [0.58, 0.94], [0.44, 0.80]]),
    ],
  },
  // 33 អ — bottom-left leg up & across top-left, then inner middle bar, then right leg down
  'អ': {
    char: 'អ',
    startSide: 'left',
    strokes: [
      pts([[0.18, 0.94], [0.18, 0.50], [0.18, 0.14], [0.42, 0.10]]),
      pts([[0.32, 0.54], [0.68, 0.54]]),
      pts([[0.82, 0.10], [0.82, 0.50], [0.82, 0.94]]),
    ],
  },
};

export function getKhmerStrokeGuide(char: string): KhmerStrokeGuide | undefined {
  return KHMER_STROKE_GUIDES[char];
}

export function resampleStrokes(
  strokes: StrokePoint[][],
  minX: number,
  minY: number,
  width: number,
  height: number,
  samplesPerStrokeMin = 48,
): Array<{ x: number; y: number; strokeIndex: number; t: number }> {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);

  // Measure lengths of all strokes in pixel space
  const mappedStrokes = strokes
    .filter((s) => s.length >= 2)
    .map((s) =>
      s.map((pt) => ({
        x: minX + pt.x * safeW,
        y: minY + pt.y * safeH,
      })),
    );

  if (mappedStrokes.length === 0) return [];

  const strokeLengths = mappedStrokes.map((s) => {
    let total = 0;
    for (let i = 1; i < s.length; i++) {
      total += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
    }
    return Math.max(1, total);
  });

  const totalLen = strokeLengths.reduce((a, b) => a + b, 0);
  const result: Array<{ x: number; y: number; strokeIndex: number; t: number }> = [];
  let accumLen = 0;

  for (let si = 0; si < mappedStrokes.length; si++) {
    const poly = mappedStrokes[si];
    const sLen = strokeLengths[si];
    const count = Math.max(samplesPerStrokeMin, Math.round((sLen / totalLen) * 260));

    // Cumulative segment lengths within this stroke
    const cum: number[] = [0];
    for (let i = 1; i < poly.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y));
    }

    const segTotal = Math.max(1e-6, cum[cum.length - 1]);
    for (let k = 0; k < count; k++) {
      const frac = count === 1 ? 0 : k / (count - 1);
      const target = frac * segTotal;
      let segIdx = 0;
      while (segIdx < cum.length - 2 && cum[segIdx + 1] < target) {
        segIdx++;
      }
      const d0 = cum[segIdx];
      const d1 = cum[segIdx + 1];
      const localF = d1 > d0 ? (target - d0) / (d1 - d0) : 0;
      const p0 = poly[segIdx];
      const p1 = poly[segIdx + 1];
      const x = p0.x + (p1.x - p0.x) * localF;
      const y = p0.y + (p1.y - p0.y) * localF;
      const t = (accumLen + frac * sLen) / totalLen;
      result.push({ x, y, strokeIndex: si, t });
    }
    accumLen += sLen;
  }

  return result;
}
