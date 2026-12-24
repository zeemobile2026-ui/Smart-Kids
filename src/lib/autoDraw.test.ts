import assert from 'node:assert/strict';
import test from 'node:test';
import { KHMER_CONSONANTS } from '../data/consonants';
import { computeStrokeOrder, paintAutoDrawFrame, type GlyphAutoDrawPlan } from './autoDraw';
import { getKhmerStrokeGuide, KHMER_STROKE_GUIDES, resampleStrokes } from './khmerStrokeOrder';

test('computeStrokeOrder returns empty result for blank mask', () => {
  const mask = new Uint8Array(100);
  const res = computeStrokeOrder(mask, 10, 10);
  assert.equal(res.totalInk, 0);
  assert.equal(res.componentCount, 0);
  assert.equal(res.headPoints.length, 0);
  assert.ok(res.order.every((v) => v === -1));
});

test('computeStrokeOrder assigns normalized [0, 1] order to connected stroke', () => {
  const w = 16;
  const h = 16;
  const mask = new Uint8Array(w * h);
  for (let x = 2; x <= 13; x++) {
    mask[8 * w + x] = 1;
    mask[9 * w + x] = 1;
  }

  const res = computeStrokeOrder(mask, w, h);
  assert.equal(res.componentCount, 1);
  assert.equal(res.totalInk, 24);
  assert.ok(res.headPoints.length > 0);

  let minOrder = Infinity;
  let maxOrder = -Infinity;
  for (let i = 0; i < w * h; i++) {
    if (mask[i] === 1) {
      assert.ok(res.order[i] >= 0 && res.order[i] <= 1);
      minOrder = Math.min(minOrder, res.order[i]);
      maxOrder = Math.max(maxOrder, res.order[i]);
    } else {
      assert.equal(res.order[i], -1);
    }
  }
  assert.equal(minOrder, 0);
  assert.equal(maxOrder, 1);
});

test('computeStrokeOrder traverses multiple disconnected components left-to-right', () => {
  const w = 24;
  const h = 12;
  const mask = new Uint8Array(w * h);
  // Left component (3x3 block)
  for (let y = 3; y <= 5; y++) {
    for (let x = 2; x <= 4; x++) {
      mask[y * w + x] = 1;
    }
  }
  // Right component (3x3 block)
  for (let y = 3; y <= 5; y++) {
    for (let x = 16; x <= 18; x++) {
      mask[y * w + x] = 1;
    }
  }

  const res = computeStrokeOrder(mask, w, h);
  assert.equal(res.componentCount, 2);
  assert.equal(res.totalInk, 18);

  // Left component must finish before right component starts
  const leftMax = Math.max(
    res.order[3 * w + 2],
    res.order[4 * w + 3],
    res.order[5 * w + 4],
  );
  const rightMin = Math.min(
    res.order[3 * w + 16],
    res.order[4 * w + 17],
    res.order[5 * w + 18],
  );
  assert.ok(leftMax < rightMin, `Expected left component (${leftMax}) to draw before right (${rightMin})`);
});

test('all 33 Khmer consonants have valid stroke guides with matching startSide', () => {
  assert.equal(KHMER_CONSONANTS.length, 33);
  const rightExpected = new Set(['ច', 'ឆ', 'ជ', 'ដ', 'ឋ', 'ថ', 'ធ', 'ផ', 'រ', 'វ']);

  for (const c of KHMER_CONSONANTS) {
    const guide = getKhmerStrokeGuide(c.char);
    assert.ok(guide, `Missing stroke guide for ${c.char}`);
    assert.equal(guide.char, c.char);
    assert.ok(guide.strokes.length >= 1, `Empty strokes for ${c.char}`);

    if (rightExpected.has(c.char)) {
      assert.equal(guide.startSide, 'right', `Expected ${c.char} to start on right`);
      assert.ok(
        guide.strokes[0][0].x > 0.5,
        `Expected ${c.char} first point x=${guide.strokes[0][0].x} to be > 0.5`,
      );
    } else {
      assert.equal(guide.startSide, 'left', `Expected ${c.char} to start on left`);
      assert.ok(
        guide.strokes[0][0].x < 0.5,
        `Expected ${c.char} first point x=${guide.strokes[0][0].x} to be < 0.5`,
      );
    }

    for (const stroke of guide.strokes) {
      assert.ok(stroke.length >= 2, `Stroke too short for ${c.char}`);
      for (const pt of stroke) {
        assert.ok(Number.isFinite(pt.x) && pt.x >= 0 && pt.x <= 1, `Invalid x for ${c.char}: ${pt.x}`);
        assert.ok(Number.isFinite(pt.y) && pt.y >= 0 && pt.y <= 1, `Invalid y for ${c.char}: ${pt.y}`);
      }
    }
  }

  assert.equal(Object.keys(KHMER_STROKE_GUIDES).length, 33);
});

test('computeStrokeOrder draws right-side ink before left-side ink for right-starting guide', () => {
  const w = 30;
  const h = 30;
  const mask = new Uint8Array(w * h);
  // Horizontal arch across top from x=4 to x=25
  for (let x = 4; x <= 25; x++) {
    mask[6 * w + x] = 1;
    mask[7 * w + x] = 1;
  }
  const guide = getKhmerStrokeGuide('ច')!;
  const res = computeStrokeOrder(mask, w, h, guide);
  assert.equal(res.startSide, 'right');
  assert.equal(res.totalInk, 44);
  assert.ok(res.headPoints.length > 0);
  assert.ok(res.headPoints.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)));
  assert.ok(
    res.order[6 * w + 24] < res.order[6 * w + 5],
    `Expected right pixel (${res.order[6 * w + 24]}) before left pixel (${res.order[6 * w + 5]})`,
  );
  assert.ok(res.headPoints[0].x > w / 2, `Expected pen tip to start on right half (got ${res.headPoints[0].x})`);
});

test('computeStrokeOrder draws left-side ink before right-side ink for left-starting guide', () => {
  const w = 30;
  const h = 30;
  const mask = new Uint8Array(w * h);
  for (let x = 4; x <= 25; x++) {
    mask[20 * w + x] = 1;
    mask[21 * w + x] = 1;
  }
  const guide = getKhmerStrokeGuide('ប')!;
  const res = computeStrokeOrder(mask, w, h, guide);
  assert.equal(res.startSide, 'left');
  assert.ok(
    res.order[20 * w + 5] < res.order[20 * w + 24],
    `Expected left pixel (${res.order[20 * w + 5]}) before right pixel (${res.order[20 * w + 24]})`,
  );
  assert.ok(res.headPoints[0].x < w / 2, `Expected pen tip to start on left half (got ${res.headPoints[0].x})`);
});

test('ង starts at bottom-left and draws right and up to top-right', () => {
  const guide = getKhmerStrokeGuide('ង')!;
  assert.equal(guide.startSide, 'left');
  const first = guide.strokes[0][0];
  assert.ok(first.x < 0.5 && first.y > 0.7, `Expected ង start at bottom-left, got (${first.x}, ${first.y})`);
  const reachesTopRight = guide.strokes[0].some((p) => p.x > 0.6 && p.y < 0.35);
  assert.ok(reachesTopRight, 'Expected ង first stroke to reach top-right region');
});

test('multi-stroke guided order covers every ink pixel with finite values and keeps headPoints in bounds', () => {
  const w = 32;
  const h = 32;
  const mask = new Uint8Array(w * h);
  // Two vertical bars + top caps resembling ណ
  for (let y = 4; y <= 27; y++) {
    for (const x of [5, 11, 20, 26]) {
      mask[y * w + x] = 1;
    }
  }
  for (let x = 5; x <= 11; x++) mask[4 * w + x] = 1;
  for (let x = 11; x <= 20; x++) mask[22 * w + x] = 1;
  for (let x = 20; x <= 26; x++) mask[4 * w + x] = 1;

  const guide = getKhmerStrokeGuide('ណ')!;
  const res = computeStrokeOrder(mask, w, h, guide);
  assert.ok(res.totalInk > 0);
  for (let i = 0; i < w * h; i++) {
    if (mask[i] === 1) {
      assert.ok(Number.isFinite(res.order[i]) && res.order[i] >= 0 && res.order[i] <= 1);
    } else {
      assert.equal(res.order[i], -1);
    }
  }
  for (const pt of res.headPoints) {
    assert.ok(Number.isFinite(pt.x) && pt.x >= 5 && pt.x <= 26, `headPoint x out of bounds: ${pt.x}`);
    assert.ok(Number.isFinite(pt.y) && pt.y >= 4 && pt.y <= 27, `headPoint y out of bounds: ${pt.y}`);
  }
});

test('resampleStrokes yields strictly non-decreasing t in [0, 1]', () => {
  const guide = getKhmerStrokeGuide('អ')!;
  const samples = resampleStrokes(guide.strokes, 10, 20, 100, 120, 16);
  assert.ok(samples.length >= 48);
  assert.equal(samples[0].t, 0);
  assert.ok(Math.abs(samples[samples.length - 1].t - 1) < 1e-6);
  for (let i = 1; i < samples.length; i++) {
    assert.ok(samples[i].t >= samples[i - 1].t);
  }
});

test('paintAutoDrawFrame renders full crisp ink alpha at progress 1', () => {
  const plan: GlyphAutoDrawPlan = {
    char: 'ក',
    size: 4,
    color: '#DC5442',
    order: new Float32Array([0, 0.5, 1, -1]),
    headPoints: [],
    inkPixels: new Uint32Array([0, 1, 2]),
    inkColorR: 220,
    inkColorG: 84,
    inkColorB: 66,
    inkAlpha: new Uint8Array([200, 180, 255, 0]),
    totalInk: 3,
    componentCount: 1,
    startSide: 'left',
  };
  const fakeImageData = { data: new Uint8ClampedArray(16) } as unknown as ImageData;
  paintAutoDrawFrame(plan, fakeImageData, 1);
  assert.equal(fakeImageData.data[3], 200);
  assert.equal(fakeImageData.data[7], 180);
  assert.equal(fakeImageData.data[11], 255);
  assert.equal(fakeImageData.data[15], 0);
});
