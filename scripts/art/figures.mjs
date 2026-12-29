// The eight deities, sculpted from shared anatomy. Each function returns the parts of one figure.
import { v, ball, basis, beads, box, clamp, curve, drape, egg, hex, lathe, noise, part, ring, rod, smooth, tube } from "./engine.mjs";

const { sin, cos, abs, hypot, floor, atan2, PI, max, min } = Math;

const keyDir = v.norm([-0.42, 0.5, 0.76]);
export const lights = {
  night: { keyDir, key: [2.15, 1.72, 1.24], fill: [0.36, 0.5, 0.72], sky: [0.3, 0.36, 0.48], ground: [0.09, 0.075, 0.1], rim: [2.3, 1.5, 0.72], rimPower: 0.75, ambient: 0.6, exposure: 0.66, emit: 1 },
  day: { keyDir, key: [2.2, 1.92, 1.55], fill: [0.7, 0.76, 0.82], sky: [0.72, 0.76, 0.82], ground: [0.38, 0.31, 0.25], rim: [1.7, 1.45, 1.05], rimPower: 0.5, ambient: 0.8, exposure: 0.74, emit: 0.7 },
};

// Materials ---------------------------------------------------------------
const GOLD = [0.95, 0.5, 0.13];
const goldPart = { colour: (x, y, z) => { const n = 0.94 + 0.1 * noise(x * 0.5, y * 0.5, z * 0.5); return [GOLD[0] * n, GOLD[1] * n, GOLD[2] * n]; }, metal: 0.93, gloss: 60, shine: 0.5 };
const steel = { colour: () => [0.72, 0.76, 0.82], metal: 0.92, gloss: 80, shine: 0.6 };
const flat = (h, extra = {}) => { const c = hex(h); return { colour: () => c, ...extra }; };
const gem = (h) => flat(h, { shine: 1.3, gloss: 90, emit: hex(h).map((c) => c * 0.5) });
const pearl = flat("#f6eee2", { shine: 0.7, gloss: 50, soft: 0.4 });
const hairMat = (h = "#17110f") => { const c = hex(h); return { colour: (x, y, z) => { const n = 0.7 + 0.7 * noise(x * 0.9 + z, y * 0.08, z * 0.7); return [c[0] * n, c[1] * n, c[2] * n]; }, shine: 0.3, gloss: 18 }; };

/** Silk with small woven gold motifs, an optional second colour above a height, and soft folds. */
function silk(main, { motif = 0.6, gap = 15, border, pattern } = {}) {
  const c = v.mul(hex(main), 0.72);
  return { shine: 0.16, gloss: 11, soft: 0.2, colour: (x, y, z, n) => {
    if (pattern) return pattern(x, y, z, n);
    if (border?.(x, y, z)) return [...GOLD, 0.88];
    const row = floor(y / gap), u = ((x + (row & 1) * gap * 0.5) / gap) % 1, a = (u < 0 ? u + 1 : u) - 0.5, b = y / gap - row - 0.5;
    if (motif && abs(a) + abs(b) < 0.13) return [...GOLD, motif];
    return c;
  } };
}

/** Painted features, in head coordinates. Returns a colour with its strength, or nothing. */
function facePaint({ lip = "#a8483f", brow = "#1b1210", tilak, female, blush, eyeY = 296, iris = "#2a1710", smile = 2.3 }) {
  const lips = hex(lip), brows = hex(brow), eyeDark = hex("#120b0a"), white = hex("#e9e2d6"), irisC = hex(iris), red = hex("#b3131b"), pink = blush && hex(blush);
  return (x, y, z, base) => {
    if (z < 22 || y < 250 || y > 326) return base;
    let c = base;
    const over = (colour, amount) => { c = v.mix(c, colour, clamp(amount)); };
    const s = abs(x);
    if (pink) over(pink, 0.32 * Math.exp(-(((s - 23) / 8) ** 2) - ((y - 281) / 6) ** 2));
    // Lowered eyes: heavy upper lid, a sliver of eye beneath it, and long lashes.
    const u = (s - 17) / 12.2, arc = max(0, 1 - u * u);
    const lash = eyeY - 2.4 - 3.3 * arc + 1.8 * u * abs(u), under = lash - 2.7 * arc;
    if (abs(u) < 1) {
      if (y < lash && y > under) { over(white, 0.92); if (hypot((s - 16.6) / 3.7, (y - lash + 0.2) / 4) < 1) over(irisC, 0.96); }
      over(eyeDark, 0.55 * smooth(0.8, 0, abs(y - under)) * smooth(1, 0.7, abs(u)));
      over(v.mul(base, 0.45), 0.7 * smooth(0.9, 0, abs(y - (eyeY + 4.6 + 2.6 * arc - 2.6))) * smooth(1, 0.6, abs(u)));
    }
    if (u > -1.02 && u < 1.32) {
      const wing = u > 1 ? lash + (u - 1) * 9 : lash;
      over(eyeDark, smooth(1.55 + (female ? 0.45 : 0), 0.55, abs(y - wing)) * smooth(1.34, 1.05, u));
    }
    // Brows.
    const b = (s - 5.5) / 25;
    if (b > 0 && b < 1) { const h = eyeY + 11.5 + 5.2 * sin(b * PI * 0.72) - 2.5 * b, t = (female ? 1.05 : 1.45) * (1 - b * 0.75) * smooth(0, 0.12, b) + 0.25; over(brows, 0.94 * smooth(t + 0.55, t - 0.3, abs(y - h))); }
    // Lips with a slight smile.
    const w = 11.2, m = s / w;
    if (m < 1.12) {
      const line = 267 + smile * 1.9 * m * m, body = max(0, 1 - m * m);
      const top = line + 3.3 * body ** 0.8 - 1.0 * Math.exp(-((s / 2.2) ** 2)), low = line - 4.5 * body ** 0.75;
      if (m < 1) over(lips, 0.86 * smooth(low - 0.4, low + 0.5, y) * smooth(top + 0.4, top - 0.5, y));
      over(v.mul(lips, 0.22), 0.85 * smooth(0.75, 0.1, abs(y - line)) * smooth(1.12, 0.95, m));
    }
    if (tilak) c = tilak(x, y, c, over) ?? c;
    if (female) over(red, smooth(3.5, 2.7, hypot(x, y - 311)));
    return c;
  };
}
const skinMat = (tone, options = {}) => {
  const base = hex(tone), paint = options.paint, warm = options.glow ?? [0.55, 0.16, 0.08];
  return { soft: 0.32, shine: 0.16, gloss: 14, glow: warm, colour: (x, y, z, n) => { const k = 0.97 + 0.06 * noise(x * 0.12, y * 0.12, z * 0.12), c = [base[0] * k, base[1] * k, base[2] * k]; return paint ? paint(x, y, z, c, n) : c; } };
};

// Anatomy -----------------------------------------------------------------
const pair = (make) => [make(1), make(-1)];
const none = { colour: () => [0, 0, 0] };
const blend = (shapes, k) => part(none, shapes, { k });

function torsoShape({ female, belly = 0, broad = 0 } = {}) {
  const waist = female ? 30 : 37;
  return blend([
    egg([0, 88, 0], [female ? 51 : 48, 34, 36]),
    egg([0, 130, 5 + belly * 0.3], [waist + belly, 42 + belly * 0.2, 26 + belly * 0.9]),
    egg([0, 184, 1], [(female ? 46 : 55) + broad, 40, female ? 28 : 32]),
    female ? pair((s) => egg([s * 20, 181, 20], [18.5, 17.5, 16])) : pair((s) => egg([s * 23, 194, 15], [25, 17, 15])),
    pair((s) => rod([0, 236, -5], [s * (female ? 54 : 63 + broad), 215, -2], 12, female ? 13 : 16)),
    rod([0, 208, -2], [0, 256, 4], female ? 14.5 : 17.5, female ? 13.5 : 16.5),
  ], 17);
}
function headShape({ female } = {}) {
  const skull = blend([egg([0, 299, 4], [38, 43, 40]), egg([0, 278, 13], [female ? 25.5 : 30, 27, 27]), ball([0, 259.5, 29], female ? 7 : 10), pair((s) => egg([s * (female ? 19 : 20), 283, 24], [11.5, 10.5, 12]))], 13);
  const socket = pair((s) => egg([s * 17, 300, 53], [14, 7.5, 9.5]));
  const carved = part(none, [skull], { cutK: 7, cut: (x, y, z) => -min(socket[0].d(x, y, z), socket[1].d(x, y, z)) });
  const lids = blend([carved, pair((s) => egg([s * 17, 295.5, 34.6], [11.6, 8.6, 9.6]))], 2.4);
  const nose = blend([rod([0, 303, 41], [0, 284, 49.6], female ? 2.3 : 2.9, female ? 3 : 4.1), ball([0, 281.6, 49.8], female ? 3.6 : 4.9), pair((s) => ball([s * (female ? 4.2 : 5.2), 280.2, 45.6], female ? 2.6 : 3.3))], 4);
  const features = blend([lids, nose], 4.5);
  return blend([features, egg([0, 270, 40.6], [9.6, 2.5, 4.4]), egg([0, 264.6, 40.2], [8, 3, 4.6]), pair((s) => blend([egg([s * 38.5, 289, -1], [4.5, 12, 8]), ball([s * 39.5, 277, 2], 4.2)], 3))], 1.8);
}
/** Fingers run along `dir`; the palm faces `palm`; the thumb leans towards `thumb`. */
function hand(wrist, dir, palm, thumb, { curl = 0.12, size = 1.08, spread = 1, thumbCurl = 0.3 } = {}) {
  const Y = v.norm(dir), Z0 = v.norm(palm), X = v.norm(v.cross(Y, Z0)), Z = v.cross(X, Y), side = v.dot(X, thumb) > 0 ? 1 : -1;
  const at = (a, b, c) => v.add(wrist, v.add(v.mul(X, a * size), v.add(v.mul(Y, b * size), v.mul(Z, c * size))));
  const shapes = [egg(at(0, 11, 0), [9.8 * size, 12.5 * size, 5.2 * size], [X, Y, Z]), egg(at(side * 5, 8, 2.4), [5 * size, 8 * size, 4 * size], [X, Y, Z])];
  [12.5, 14.5, 13.5, 10.5].forEach((length, i) => {
    const across = side * (1.5 - i) * 4.7;
    let p = at(across, 20 - abs(i - 1.2) * 0.8, 0), angle = curl * 0.6;
    for (let j = 0; j < 3; j++) {
      const fan = side * (1.5 - i) * 0.07 * spread, d = v.add(v.add(v.mul(Y, cos(angle)), v.mul(Z, sin(angle))), v.mul(X, fan)), q = v.add(p, v.mul(d, length * size * [0.44, 0.33, 0.27][j]));
      shapes.push(rod(p, q, (2.75 - j * 0.25) * size, (2.5 - j * 0.3) * size));
      p = q; angle += curl;
    }
  });
  const t0 = at(side * 7, 5, 1), t1 = at(side * 13, 14, 2 + thumbCurl * 6), t2 = at(side * (15 - thumbCurl * 7), 22, 2 + thumbCurl * 12);
  shapes.push(rod(t0, t1, 3.9 * size, 3.2 * size), rod(t1, t2, 3.2 * size, 2.4 * size));
  return blend(shapes, 2.2);
}
function arm(side, elbow, wrist, grip, { female, shoulder, thick = 1 } = {}) {
  const s = shoulder ?? [side * (female ? 57 : 67), female ? 211 : 211, 0], w = (female ? 0.82 : 1) * thick;
  return { shapes: [blend([ball(s, 17.5 * w), rod(s, elbow, 15.5 * w, 11.8 * w), rod(elbow, wrist, 11.8 * w, 7.4 * w), egg(v.mix(elbow, wrist, 0.28), [12 * w, 15 * w, 11.5 * w], basis(v.sub(wrist, elbow)))], 7), grip], s, elbow, wrist, w };
}
/** Gold armlet and bracelets for one arm. */
function bangles({ s, elbow, wrist, w }, { count = 3, armlet = true } = {}) {
  const upper = v.sub(elbow, s), fore = v.sub(wrist, elbow), out = [];
  if (armlet) { const c = v.mix(s, elbow, 0.5); out.push(ring(c, upper, 14.6 * w, 2.2), ring(v.mix(s, elbow, 0.6), upper, 14 * w, 1.3), ring(v.mix(s, elbow, 0.4), upper, 15 * w, 1.3)); }
  for (let i = 0; i < count; i++) out.push(ring(v.mix(elbow, wrist, 0.95 - i * 0.075), fore, (8.2 + i * 0.55) * w, 1.5));
  return out;
}

// Soft folds that sweep along the thigh and gather at the knee.
const foldBump = (x, y, z) => { const s = abs(x), sweep = y * 0.34 + z * 0.12 - s * 0.045; return (0.75 * sin(sweep * 1.5) + 0.35 * sin(sweep * 3.3 + 1)) * smooth(12, 50, s) * (1 - 0.6 * smooth(110, 145, s)); };
/** Crossed legs wrapped in cloth, one foot resting on the other thigh. */
function legs(cloth, skin, { female, bare } = {}) {
  const hip = female ? 38 : 34;
  const wrap = part(cloth, [
    pair((s) => rod([s * hip, 80, 2], [s * 126, 65, 30], 30, 19)),
    pair((s) => ball([s * 130, 64, 32], 20)),
    rod([-128, 60, 38], [6, 58, 70], 19, 12.5), rod([128, 62, 38], [-2, 76, 72], 19, 12.5),
    egg([0, 80, 18], [50, 29, 38]),
  ], { k: 8, bump: bare ? undefined : foldBump });
  const sole = (heel, toe, up, size) => {
    const Y = v.norm(v.sub(toe, heel)), X = v.norm(up), at = (a, b, c = 0) => v.add(heel, v.add(v.mul(Y, a * size), v.add(v.mul(X, b * size), [0, 0, c * size])));
    const body = blend([rod(at(0, 0), at(16, 1), 8 * size, 7.6 * size), egg(at(24, 0.5), [10.6, 12, 6.8].map((r) => r * size), basis(Y))], 5);
    // Separate toes, the big toe uppermost, each with a rounder tip.
    const toes = [[7.4, 41, 3.7], [1.6, 40.5, 2.5], [-2.9, 38.6, 2.3], [-6.7, 35.8, 2.1], [-9.8, 32, 1.9]].flatMap(([b, tip, r]) => [rod(at(27, b * 0.8), at(tip, b, 1.5), r * 0.86 * size, r * 0.9 * size), ball(at(tip, b, 2), r * size)]);
    return blend([body, ...toes], 1.1);
  };
  const foot = blend([rod([4, 78, 74], [-24, 82, 78], 9.5, 8), sole([-24, 82, 78], [-62, 91, 73], [0.2, 1, 0], 1)], 5);
  const other = blend([rod([6, 60, 72], [30, 57, 82], 9, 8), sole([28, 57, 82], [66, 55, 82], [0, 1, 0], 0.92)], 5);
  const anklets = part(goldPart, [ring([-12, 79.5, 76.5], [-1, 0.22, 0.1], 10.4, 1.7), ring([-8, 79, 76], [-1, 0.22, 0.1], 11, 1.3), ring([17, 58, 77], [1, -0.2, 0.35], 10, 1.6)]);
  // A woven gold hem along the edge of each shin.
  const hem = part(goldPart, [ring([-1, 76, 73], [-1, 0.13, 0.27], 12.6, 1.5), ring([7, 58, 71], [1, -0.02, 0.24], 12.6, 1.5)]);
  return [wrap, bare ? [] : hem, part(skin, [foot]), part(skin, [other]), bare ? [] : anklets];
}
/** Pleats of cloth falling from the waist over the crossed ankles. */
function pleats(material, width = 26, drop = 26) {
  return part(material, [egg([0, 66, 80], [width, 40, 13]), egg([0, drop + 8, 90], [width * 1.25, 24, 10])], { k: 14, bump: (x, y) => 1.5 * abs(sin((x / (1 + (90 - y) * 0.006)) * 0.36)) - 0.7 });
}
/** A cupped petal that narrows to a point. */
function petalShape(c, wide, long, thick, [X, Y, Z]) {
  const core = egg([0, 0, 0], [wide, long, thick]);
  return { c, r: long * 1.05 + 2, d: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const a = x * X[0] + y * X[1] + z * X[2], b = x * Y[0] + y * Y[1] + z * Y[2], e = x * Z[0] + y * Z[1] + z * Z[2], t = clamp(b / long, -1, 1), pinch = 1 - 0.55 * smooth(0.1, 1, t); return core.d(a / pinch, b, e - (a * a) / (wide * 3.4)) * 0.62; } };
}
function lotusSeat(tint = "#f0c9c6", tip = "#cf4f74") {
  const a = hex(tint), b = hex(tip), petals = [], under = [];
  const petal = (angle, R, y, tilt, long, wide) => {
    const o = [sin(angle), 0, cos(angle)], c = [o[0] * R * 1.0, y, o[2] * R * 0.56], up = v.norm([o[0] * tilt, 1, o[2] * tilt * 0.8]), out = v.norm([o[0], -tilt * 0.6, o[2]]);
    return petalShape(v.add(c, v.mul(up, long * 0.45)), wide, abs(long) * 0.66, 4.4, basis(long < 0 ? v.mul(up, -1) : up, out));
  };
  for (let i = 0; i < 22; i++) petals.push(petal((i / 22) * 2 * PI, 137, 12, 0.62, 40, 18));
  for (let i = 0; i < 22; i++) petals.push(petal(((i + 0.5) / 22) * 2 * PI, 125, 20, 0.34, 42, 17));
  for (let i = 0; i < 20; i++) under.push(petal(((i + 0.25) / 20) * 2 * PI, 118, 13, 1.7, -30, 18));
  const material = { soft: 0.55, shine: 0.1, gloss: 12, glow: [0.7, 0.2, 0.2], colour: (x, y, z) => { const r = hypot(x, z / 0.56), t = smooth(8, 52, y + (r - 130) * 0.35), vein = 0.94 + 0.06 * sin(atan2(x, z / 0.56) * 150); return v.mul(v.mix(a, b, t), vein); } };
  const low = { ...material, colour: (x, y) => v.mul(v.mix(b, a, smooth(-16, 14, y)), 0.9) };
  return [part(material, petals), part(low, under), part(flat("#c99a3c", { soft: 0.4 }), [egg([0, 24, 0], [134, 21, 76])], { bump: (x, y, z) => 0.8 * sin(x * 0.9) * sin(z * 0.9) })];
}
function rockSeat(tone = "#6d6a72", snow) {
  const c = hex(tone), w = hex("#e8eef6");
  return [part({ soft: 0.1, colour: (x, y, z, n) => { const k = 0.65 + 0.6 * noise(x * 0.06, y * 0.12, z * 0.06), base = v.mul(c, k); return snow ? v.mix(base, w, smooth(0.45, 0.75, n[1] + 0.25 * noise(x * 0.1, y * 0.1, z * 0.1))) : base; } },
    [egg([0, 16, 0], [168, 30, 84]), egg([-112, 14, 26], [62, 26, 52]), egg([108, 12, 30], [66, 27, 52]), egg([10, 6, 58], [86, 24, 44])], { k: 18, bump: (x, y, z) => 7 * (noise(x * 0.045, y * 0.07, z * 0.045) - 0.5) + 3 * (noise(x * 0.13, y * 0.15, z * 0.13) - 0.5) })];
}

// Dress -------------------------------------------------------------------
/** A tall gold crown with crest, gems and pearl bands. */
function crown({ tall = 0.9, gemTone = "#c3162f", side = "#0f7a5a" } = {}) {
  const h = (y) => 319 + (y - 319) * tall, out = [];
  out.push(part(goldPart, [
    lathe([0, 0, 3], [[40.5, 319], [42.6, 322], [42.6, 329], [40.4, 332]], { squash: 1.04, round: 1 }),
    lathe([0, 0, 2], [[38, 330], [38.5, h(338)], [34, h(354)], [27, h(368)], [24.5, h(371)]], { ribs: 16, depth: 1.3, squash: 1.04 }),
    lathe([0, 0, 1], [[27, h(369)], [28, h(373)], [25, h(377)]], { round: 1 }),
    lathe([0, 0, 1], [[22, h(376)], [21, h(384)], [15, h(394)], [11, h(398)]], { ribs: 12, depth: 1.1 }),
    lathe([0, 0, 1], [[14, h(397)], [14.5, h(400)], [8, h(405)], [5, h(410)], [6.5, h(414)], [4, h(419)], [0.8, h(426)]], { round: 0.8 }),
    egg([0, h(345), 38], [15, 24 * tall, 5], basis([0, 1, -0.24])), pair((s) => egg([s * 22, h(339), 31], [10, 16 * tall, 4.5], basis([s * 0.14, 1, -0.2], [s * 0.6, 0, 1]))),
    pair((s) => egg([s * 36, h(336), 14], [9, 13 * tall, 4.5], basis([s * 0.2, 1, -0.1], [s, 0, 0.4]))),
  ], { k: 1.2 }));
  const band = Array.from({ length: 25 }, (_, i) => { const a = ((i - 12) / 12) * 1.75; return ball([sin(a) * 44, 325.5, 3 + cos(a) * 45.6], 1.9); });
  out.push(part(pearl, [band, Array.from({ length: 17 }, (_, i) => { const a = ((i - 8) / 8) * 1.6; return ball([sin(a) * 29.5, h(373), 1 + cos(a) * 29.5], 1.6); })]));
  out.push(part(gem(gemTone), [egg([0, h(343), 43.2], [5, 8, 3.4]), pair((s) => egg([s * 23, h(338), 36], [3.2, 5, 2.6]))]));
  out.push(part(gem(side), [ball([0, h(358), 39.5], 2.8), egg([0, h(386), 21.5], [3.2, 4.4, 2.4]), pair((s) => ball([s * 38, h(335), 19], 2.6))]));
  return out;
}
const earrings = (tone = "#c3162f") => [
  part(goldPart, pair((s) => [ring([s * 41, 266, 7], [0.35 * s, 0, 1], 7.2, 1.9), lathe([s * 41, 252, 8], [[1, 6], [6, 3], [6.6, 0], [1, -3]], { ribs: 9, depth: 0.5 })])),
  part(pearl, pair((s) => [-1, 0, 1].map((i) => ball([s * 41 + i * 4, 246.5 - (i ? 0 : 1.5), 8], 1.6)))), part(gem(tone), pair((s) => ball([s * 41, 266, 9], 3.4)))];

const arch = (half, top, low, sharp = 2) => Array.from({ length: 13 }, (_, i) => { const t = (i - 6) / 6; return [t * half, low + (top - low) * abs(t) ** sharp]; });
function necklaces(torso, { long = true, gemTone = "#c3162f", female } = {}) {
  const near = drape(torso, arch(21, 234, 215, 2.2), 1.4), mid = drape(torso, arch(38, 226, 190, 2), 1.8), far = drape(torso, arch(44, 222, female ? 158 : 150, 1.8), 1.8);
  const drop = drape(torso, [[0, 183], [0, 140]], 2.5), out = [
    part(goldPart, [tube(near, 2.6, 30), tube(mid, 1.7, 30), curve(mid, 16).slice(2, -2).map((p) => egg(v.add(p, [0, -4.5, 1]), [2.5, 4.4, 1.7])), egg(drop[0], [9, 8, 3.2])]),
    part(gem(gemTone), [egg(v.add(drop[0], [0, 0, 2.6]), [4.4, 4.6, 2.6]), curve(near, 10).slice(1, -1).map((p) => ball(v.add(p, [0, 0, 1.8]), 1.7))]),
  ];
  if (long) out.push(part(pearl, beads(far, 1.9)), part(goldPart, [egg(v.add(drape(torso, [[0, female ? 153 : 145]], 2.5)[0], [0, 0, 0]), [6, 7, 2.6])]));
  return out;
}
/** Flowers threaded from the shoulders to the lap. */
function garland(torso, tones, { half = 47, low = 100, size = 4.8 } = {}) {
  const path = curve(drape(torso, arch(half, 224, low, 1.7), 3.6), 160), groups = tones.map(() => []);
  let run = 99, count = 0;
  path.forEach((p, i) => {
    if (i) run += hypot(...v.sub(p, path[i - 1]));
    if (run < size * 1.55) return;
    run = 0;
    groups[count++ % tones.length].push(lathe(p, [[size * 0.5, -size * 0.55], [size, -size * 0.1], [size * 0.85, size * 0.4], [size * 0.3, size * 0.5]], { axis: [p[0] * 0.01, 0.15, 1], ribs: 9, depth: size * 0.1, round: 0.9 }));
  });
  return groups.map((shapes, i) => part(flat(tones[i], { soft: 0.6, glow: [0.4, 0.2, 0.05] }), shapes));
}
const belt = (y = 112, rx = 45, rz = 36, tone = "#c3162f") => [
  part(goldPart, [ring([0, y, 1], [0, 1, 0.05], rz, 3.4, rx / rz), ring([0, y - 6, 1.5], [0, 1, 0.05], rz + 1, 1.6, rx / rz), egg([0, y - 1, rz + 3], [11, 9, 4])]), part(gem(tone), [egg([0, y - 1, rz + 7], [5, 4.5, 2.6])])];
/** A long scarf from behind the neck, over the shoulders and down beside the arms. */
function scarf(material, { wide = 0, fall = 46, start = 26 } = {}) {
  return part(material, pair((s) => tube([[s * start, 238, -14], [s * 58, 229, -8], [s * (88 + wide), 196, -20], [s * (106 + wide), 148, -20], [s * (112 + wide), 98, -6], [s * (134 + wide), fall, 4], [s * (152 + wide), fall - 22, 22]], (t) => 6 + 5 * sin(t * PI) + 5 * t, 34)), { k: 5, bump: (x, y, z) => 1.3 * sin((abs(x) * 0.8 + z) * 0.75 + y * 0.05) });
}
const locks = (material, { reach = 208, wide = 0 } = {}) => part(material, [egg([0, 306, -7], [42, 38, 38]), pair((s) => [tube([[s * 33, 314, -4], [s * 43, 286, -13], [s * (45 + wide), 252, -14], [s * (52 + wide), reach, -8]], (t) => 11 - 5 * t, 14), tube([[s * 28, 300, -20], [s * 34, 262, -20], [s * 40, reach + 14, -16]], 11, 10)])], { k: 6, bump: (x, y, z) => 0.8 * sin((abs(x) + z * 0.6) * 1.5 + y * 0.1), cut: (x, y, z) => -egg([0, 284, 40], [37.5, 37, 36]).d(x, y, z), cutK: 3 });

/** Blouse and draped sari, worn as shells over the torso. */
function sari(torso, main, blouse, trim) {
  const top = part(silk(blouse, { gap: 11, border: (x, y) => y < 164 || (y > 205 - abs(x) * 0.1 && abs(x) < 42 && y < 212) }), [torso], { grow: 1.6, keep: (x, y, z) => max(160.5 - y, y - (210 + smooth(20, 46, abs(x)) * 24), z < -60 ? 1 : -1) });
  const slant = (x, y) => (y - 98) * 0.78 + (x + 26) * 0.62;
  const wrap = part(silk(main, { border: (x, y) => { const q = slant(-x, y) % 200, e = (-x - (y - 150) * 0.66); return abs(e - 21) < 3.4 || abs(e + 21) < 3.4; } }), [torso], { grow: 4.4, keep: (x, y, z) => { const e = -x - (y - 150) * 0.66; return max(abs(e) - 24, 88 - y, -z - 8); }, bump: (x, y) => 0.8 * sin((-x - (y - 150) * 0.66) * 0.62) });
  return [top, wrap, trim ? part(goldPart, [ring([0, 162, 2], [0, 1, 0], 29, 1.4, 1.12)]) : []].flat();
}
const swap = (parts) => parts.flat(9).filter(Boolean);

/** Everything a crowned, garlanded figure shares. */
function common({ tone, paint, female, cloth, scarfCloth, crownOptions, hair = "#17110f", garlandTones, beltTone, broad, glow, longHair = 208, gemTone, seat, clothOptions }) {
  const skin = skinMat(tone, { paint: facePaint({ female, ...paint }), glow }), torso = torsoShape({ female, broad }), head = headShape({ female });
  return { skin, torso, parts: [
    part(skin, [torso, head], { k: 2.5 }), legs(silk(cloth, clothOptions), skin, { female }), pleats(silk(scarfCloth, { border: (x, y) => y < 17 }), female ? 24 : 22),
    locks(hairMat(hair), { reach: longHair }), crown(crownOptions), earrings(gemTone), necklaces(torso, { female, gemTone }), garlandTones ? garland(torso, garlandTones) : [], belt(112, female ? 46 : 46, 37, beltTone), seat ?? lotusSeat(),
  ] };
}
const flower = (c, size, a = "#f3d3cf", b = "#d2406c") => {
  const A = hex(a), B = hex(b), petals = [];
  [[8, 0.95, 1], [8, 0.55, 0.92], [5, 0.2, 0.8]].forEach(([n, tilt, scale], layer) => { for (let i = 0; i < n; i++) { const q = ((i + layer * 0.5) / n) * 2 * PI, o = [sin(q), 0, cos(q)], up = v.norm([o[0] * tilt, 1, o[2] * tilt]); petals.push(petalShape(v.add(c, v.mul(up, size * 0.55 * scale)), size * 0.34, size * 0.66 * scale, size * 0.1, basis(up, v.norm([o[0], -tilt, o[2]])))); } });
  return part({ soft: 0.6, glow: [0.7, 0.2, 0.2], colour: (x, y, z) => v.mix(A, B, smooth(0, size * 1.1, hypot(x - c[0], y - c[1], z - c[2]))) }, petals);
};
const blessing = (side, w, options = {}) => hand(w, [side * 0.06, 1, 0.02], [side * -0.1, 0.05, 1], [-side, 0, 0], { curl: 0.1, ...options });
const giving = (side, w, options = {}) => hand(w, [side * 0.1, -1, 0.25], [0, 0.2, 1], [side, 0, 0], { curl: 0.14, ...options });
const grip = (side, w, dir, palm, thumb, options = {}) => hand(w, dir, palm, thumb, { curl: 1.12, spread: 0, thumbCurl: 1, size: 1, ...options });
const armed = (skin, a, options) => [part(skin, a.shapes, { k: 4 }), part(goldPart, bangles(a, options))];

// The deities -------------------------------------------------------------
function krishna() {
  const vaishnava = (x, y, c, over) => { const s = abs(x); over(hex("#f3d9a2"), smooth(1.4, 0.6, abs(s - (2.4 + (y - 304) * 0.08))) * smooth(303, 305, y)); over(hex("#f3d9a2"), smooth(1.3, 0.5, abs(hypot(x, y - 305) - 2.5)) * smooth(306, 304, y)); over(hex("#b3131b"), smooth(1.3, 0.6, s) * smooth(306, 308, y)); };
  const f = common({ tone: "#4f7396", glow: [0.2, 0.16, 0.3], paint: { lip: "#a34a5c", tilak: vaishnava }, cloth: "#d08a1c", scarfCloth: "#9c2f1c", garlandTones: ["#f4efe2", "#f4efe2", "#e2597c", "#3f8f4e"], crownOptions: { side: "#1467a8" } });
  const L = arm(1, [101, 142, 26], [57, 163, 62], grip(1, [57, 163, 62], [-0.75, 0.55, 0.3], [-0.2, -0.3, -1], [0, 1, 0])), R = arm(-1, [-101, 138, 26], [-57, 143, 62], grip(-1, [-57, 143, 62], [0.75, 0.5, 0.3], [0.2, -0.3, -1], [0, 1, 0]));
  const a = [-118, 148, 63], b = [112, 184, 63], along = v.norm(v.sub(b, a)), at = (t) => v.mix(a, b, t);
  const flute = [part(flat("#b06a26", { shine: 0.5, gloss: 40 }), [rod(a, b, 4.2)], { cut: (x, y, z) => -min(...[0.3, 0.42, 0.5, 0.58, 0.66].map((t) => ball(v.add(at(t), [0, 1, 4.4]), 1.7).d(x, y, z))) }), part(goldPart, [0.01, 0.04, 0.2, 0.36, 0.8, 0.96, 0.99].map((t) => ring(at(t), along, 4.6, 1.2)))];
  // The peacock feather, leaning from the crown.
  const base = [20, 352, 30], tip = [66, 432, 16], up = v.norm(v.sub(tip, base)), eye = v.add(tip, v.mul(up, -14)), axes = basis(up, [0.1, 0, 1]);
  const green = hex("#1f8a5b"), teal = hex("#17a2a0"), blue = hex("#14248a"), amber = hex("#c9882b");
  const plume = part({ soft: 0.5, shine: 0.4, gloss: 20, colour: (x, y, z) => { const p = [x - eye[0], y - eye[1], z - eye[2]], a = v.dot(p, axes[0]), b = v.dot(p, axes[1]), r = hypot(a / 0.8, b); const barb = 0.75 + 0.35 * sin((abs(a) * 1.0 - b * 0.8) * 2.4); return r < 5.4 ? blue : r < 9 ? teal : r < 13 ? amber : v.mul(green, barb); } }, [egg(eye, [17, 25, 2.6], axes), egg(v.add(eye, v.mul(up, -26)), [8, 26, 2.2], axes)], { k: 9, bump: (x, y, z) => { const p = [x - eye[0], y - eye[1], z - eye[2]]; return 0.5 * sin((abs(v.dot(p, axes[0])) - v.dot(p, axes[1]) * 0.8) * 2.4); } });
  return swap([f.parts, scarf(silk("#9c2f1c", { gap: 18 })), armed(f.skin, L), armed(f.skin, R), flute, plume, part(goldPart, [rod(base, eye, 1.2)])]);
}
function rama() {
  const tilak = (x, y, c, over) => { const s = abs(x); over(hex("#f7e6bd"), smooth(1.4, 0.6, abs(s - (2.6 + (y - 304) * 0.1))) * smooth(303, 305, y)); over(hex("#c21820"), smooth(1.3, 0.6, s) * smooth(304, 306, y)); };
  const f = common({ tone: "#53757b", glow: [0.2, 0.18, 0.2], paint: { lip: "#a34f50", tilak }, cloth: "#cf7a22", scarfCloth: "#a31d2b", garlandTones: ["#f29b1f", "#f7c53a", "#f4efe2"], crownOptions: { tall: 0.94, side: "#0f7a5a" } });
  const R = arm(-1, [-100, 146, 12], [-88, 196, 46], blessing(-1, [-88, 196, 46])), L = arm(1, [106, 146, 10], [128, 176, 40], grip(1, [128, 176, 40], [0.4, 0.25, 0.9], [-0.9, 0, 0.35], [0, 1, 0]));
  const bowPath = [[108, 420, 26], [122, 404, 36], [150, 350, 42], [158, 290, 46], [143, 232, 50], [139, 190, 52], [146, 150, 50], [160, 100, 48], [150, 52, 46], [120, 18, 40], [106, 10, 34]];
  const bow = [part(flat("#7a3b18", { shine: 0.5, gloss: 30 }), tube(bowPath, (t) => 5.4 - 3.2 * abs(t - 0.5) * 1.6, 60)), part(goldPart, [tube(bowPath, (t) => ([0.02, 0.2, 0.34, 0.66, 0.8, 0.98].some((q) => abs(t - q) < 0.02) ? 6.4 : 0.1), 120), rod([139, 208, 51], [140, 172, 52], 6.2)]), part(flat("#f1e6c8"), [rod(bowPath[0], bowPath.at(-1), 0.7)])];
  const q = [-62, 246, -34], d = v.norm([-0.36, 1, 0]);
  const quiver = [part(goldPart, [lathe(q, [[13, -60], [14, 26], [16, 28], [16, 33], [13, 34]], { axis: d, ribs: 10, depth: 0.8 })]), part(flat("#5b2b14"), [-7, -2, 3, 8].map((i) => rod(v.add(q, [i, 30, i % 3]), v.add(v.add(q, [i, 0, 0]), v.mul(d, 78 + (i % 3) * 5)), 1.2))), part(flat("#f0e4cc", { soft: 0.5 }), [-7, -2, 3, 8].map((i) => egg(v.add(v.add(q, [i, 0, 0]), v.mul(d, 68 + (i % 3) * 5)), [4, 12, 1.4], basis(d))))];
  return swap([f.parts, scarf(silk("#a31d2b", { gap: 18 })), armed(f.skin, R), armed(f.skin, L), bow, quiver]);
}
const serpent = (path, tone = "#2c3a2c") => { const c = hex(tone), k = hex("#c9b26a"); return part({ shine: 0.6, gloss: 40, colour: (x, y, z) => (sin(x * 0.55 + z * 0.2) * sin(y * 0.55) > 0.45 ? k : c) }, tube(path, (t) => 5.4 - 3.4 * smooth(0.65, 1, t), 60)); };
function shiva() {
  const ash = hex("#eef0f2");
  const paint = facePaint({ lip: "#9c5a5c", tilak: (x, y, c, over) => { for (const h of [306, 310.5, 315]) over(ash, 0.9 * smooth(1.35, 0.6, abs(y - h - x * x * 0.004)) * smooth(20, 17, abs(x))); const eye = hypot(x / 2.3, (y - 311) / 6.2); if (eye < 1.25) over(hex("#3a0d0d"), 1); if (eye < 0.95) over(ash, 1); if (hypot(x, y - 311) < 1.9) over(hex("#7a1010"), 1); } });
  const skin = skinMat("#7d92a8", { glow: [0.25, 0.25, 0.4], paint: (x, y, z, c, n) => { const s = abs(x), t = hypot(x, y - 180); let out = paint(x, y, z, c); if (y < 215 && y > 120 && z > 10 && s < 24) for (const h of [168, 174, 180]) out = v.mix(out, ash, 0.6 * smooth(1.8, 0.8, abs(y - h)) * smooth(24, 19, s)); return out; } });
  const torso = torsoShape({ broad: 2 }), head = headShape();
  const hide = hex("#a85f22"), pale = hex("#cfae7c"), dark = hex("#1d130d");
  const tiger = { soft: 0.4, colour: (x, y, z) => { const w = noise(x * 0.05, y * 0.05, z * 0.05) * 5, s = sin(x * 0.21 + w + sin(y * 0.09) * 2.2); const base = v.mix(hide, pale, smooth(70, 48, y)); return s > 0.62 ? dark : base; } };
  const jata = hairMat("#2b1a12"), coil = (y, r, t) => ring([0, y, -2], [0.08, 1, 0.12], r, t);
  const twist = (x, y, z) => 1.1 * sin(atan2(x, z) * 9 + y * 0.9);
  const hair = [part(jata, [egg([0, 309, -5], [42, 36, 39]), coil(331, 30, 11), coil(345, 26, 11), egg([0, 366, -4], [25, 25, 24]), coil(362, 19, 10), coil(379, 13, 9), egg([4, 394, -4], [13, 15, 13])], { k: 4, bump: twist, cut: (x, y, z) => -egg([0, 287, 40], [37.5, 40, 37]).d(x, y, z), cutK: 3 }),
    part(jata, pair((s) => [tube([[s * 34, 312, -6], [s * 46, 280, -14], [s * 58, 246, -16], [s * 80, 214, -20], [s * 88, 176, -24]], (t) => 7.5 - 4 * t, 22), tube([[s * 30, 306, -16], [s * 50, 262, -20], [s * 78, 232, -14], [s * 98, 190, -20], [s * 96, 156, -18]], (t) => 8 - 4 * t, 22)]), { k: 1.5, bump: (x, y, z) => 0.8 * sin((abs(x) + z) * 0.9 + y * 0.9) })];
  const moonAxes = basis([0.35, 1, 0]), moon = part({ colour: () => hex("#fdf8ea"), emit: [0.9, 0.9, 0.85], soft: 0.8 }, [egg([26, 368, 24], [15, 15, 3.4], moonAxes)], { cut: (x, y, z) => -(hypot(x - 32, y - 374) - 13.2), cutK: 0.6 });
  const water = part(flat("#dff1fb", { emit: [0.25, 0.35, 0.45], soft: 0.7, shine: 0.8 }), [tube([[2, 404, 2], [-8, 416, 8], [-24, 410, 14], [-32, 384, 16], [-37, 350, 14], [-46, 316, 4]], (t) => 3.6 - 1.4 * t, 40)], { bump: (x, y) => 0.6 * sin(y * 0.8) });
  const rudra = flat("#7a3a1d", { shine: 0.25 }), knob = (shapes) => part(rudra, shapes, { bump: (x, y, z) => 0.35 * sin(x * 3) * sin(y * 3) * sin(z * 3) });
  const palmUp = (s, w) => hand(w, [-s * 0.96, 0.06, 0.12], [0, 1, 0.35], [0, 0, 1], { curl: 0.16 });
  const L = arm(1, [102, 140, 8], [46, 106, 74], palmUp(1, [46, 106, 74])), R = arm(-1, [-102, 140, 8], [-46, 100, 80], palmUp(-1, [-46, 100, 80]));
  const beadsOn = (a) => knob([0.45, 0.93].flatMap((t, i) => { const c = i ? v.mix(a.elbow, a.wrist, t) : v.mix(a.s, a.elbow, t), [X, , Z] = basis(i ? v.sub(a.wrist, a.elbow) : v.sub(a.elbow, a.s)), R = i ? 9.6 : 16; return Array.from({ length: i ? 11 : 16 }, (_, q) => { const g = (q / (i ? 11 : 16)) * 2 * PI; return ball(v.add(c, v.add(v.mul(X, cos(g) * R), v.mul(Z, sin(g) * R))), 3); }); }));
  const pole = [146, 0, -26], up = (y) => [146, y, -26];
  const prong = tube([up(352), [126, 358, -26], [121, 382, -26], [127, 412, -26]], (t) => 4 - 3 * t, 14), prong2 = tube([up(352), [166, 358, -26], [171, 382, -26], [165, 412, -26]], (t) => 4 - 3 * t, 14);
  const trishul = [part(steel, [rod(up(10), up(346), 3.4), prong, prong2, egg(up(392), [5, 36, 2.4])]), part(goldPart, [340, 348, 200, 60].map((y) => ring(up(y), [0, 1, 0], 4, 2.2))),
    part(flat("#8f2a1c"), [lathe(up(300), [[13, -15], [4, 0], [13, 15]], { axis: [1, 0.12, 0] })]), part(flat("#efe2c4"), [-1, 1].map((s) => egg(v.add(up(300), [s * 15, s * 1.8, 0]), [1.5, 13, 13], basis([0.12, 1, 0], [0, 0, 1]))))];
  const snake = [serpent([[-22, 240, 22], [-27, 226, 28], [-14, 212, 38], [10, 208, 40], [28, 220, 30], [30, 238, 6], [8, 246, -22], [-22, 244, -20], [-42, 238, 2], [-46, 252, 22], [-52, 270, 26]].reverse().reverse()), part(flat("#33442f", { shine: 0.6 }), [egg([-55, 279, 27], [9.5, 13, 4.5], basis([-0.15, 1, 0.1])), egg([-56, 288, 32], [4.5, 4, 7])], { k: 5 }), part(gem("#e0a21c"), [[-59, 290, 36], [-53.4, 290.4, 36]].map((p) => ball(p, 1.1)))];
  return swap([part(skin, [torso, head], { k: 2.5 }), legs(tiger, skin, { bare: true }), part(tiger, [egg([0, 78, 40], [40, 28, 30])]), hair, moon, water, knob([beads(drape(torso, arch(44, 224, 138, 1.8), 3), 3.3, 1.9), beads(drape(torso, arch(34, 228, 190, 2), 3), 2.6, 1.9)]), armed(skin, L, { count: 0, armlet: false }).slice(0, 1), armed(skin, R, { count: 0, armlet: false }).slice(0, 1), beadsOn(L), beadsOn(R), trishul, snake, part(goldPart, pair((s) => ring([s * 41, 266, 6], [0.4 * s, 0, 1], 8, 1.9))), rockSeat("#5d6675", true)]);
}
function goddess({ tone, main, blouse, scarfTone, extra, front, seat, tall = 0.9, gemTone, garlandTones, glow, lip }) {
  const f = common({ tone, glow, female: true, paint: { lip, blush: "#d86a5e" }, cloth: main, scarfCloth: main, crownOptions: { tall, gemTone }, garlandTones, longHair: 176, gemTone, seat, beltTone: gemTone });
  return swap([f.parts, sari(f.torso, main, blouse), front.map((a) => armed(f.skin, a, { count: 4 })), extra(f.skin), part(goldPart, [ring([-6.2, 279.4, 47.2], [1, 0, 0.6], 3.4, 0.55)])]);
}
const back = (side, elbow, wrist, g, thick = 0.86) => arm(side, elbow, wrist, g, { female: true, shoulder: [side * 52, 206, -16], thick });
const up1 = (side) => [side * 0.2, 0.8, 0.5];
function durga() {
  const held = (side, w) => grip(side, w, [side * 0.35, 0.35, 0.85], [-side * 0.9, 0.1, 0.4], [0, 1, 0], { size: 0.92 });
  const spots = [[1, [104, 214, -26], [136, 256, -6]], [-1, [-104, 214, -26], [-136, 256, -6]], [1, [116, 178, -22], [162, 196, 2]], [-1, [-116, 178, -22], [-162, 196, 2]], [1, [110, 146, -14], [158, 134, 14]], [-1, [-110, 146, -14], [-158, 134, 14]]];
  const arms = spots.map(([s, e, w]) => back(s, e, w, held(s, w), 0.8)), fist = (i) => v.add(spots[i][2], [spots[i][0] * 5, 5, 11]);
  const R = arm(-1, [-88, 146, 18], [-72, 190, 48], blessing(-1, [-72, 190, 48]), { female: true }), L = arm(1, [90, 144, 18], [72, 112, 62], giving(1, [72, 112, 62], { curl: 0.25 }), { female: true });
  return goddess({ tone: "#bd8250", lip: "#b3202c", main: "#b3141f", blouse: "#8b0f22", tall: 0.96, garlandTones: ["#f29b1f", "#d3261f"], seat: lion(), front: [R, L], extra: (skin) => {
    const t = fist(0), c = fist(1), sw = fist(2), co = fist(3), bo = fist(4), ma = fist(5);
    const tip = (y) => [t[0] + (y - t[1]) * 0.1, y, t[2]], w = tip(388);
    return [arms.map((a) => armed(skin, a, { count: 3 })),
      part(steel, [rod(tip(150), tip(378), 2.8), tube([tip(378), [w[0] - 15, 384, w[2]], [w[0] - 18, 404, w[2]], [w[0] - 12, 428, w[2]]], (q) => 3.2 - 2.4 * q, 12), tube([tip(378), [w[0] + 15, 384, w[2]], [w[0] + 21, 404, w[2]], [w[0] + 18, 428, w[2]]], (q) => 3.2 - 2.4 * q, 12), egg(tip(410), [4, 30, 2])]), part(goldPart, [ring(tip(374), [0.1, 1, 0], 3.6, 2.2)]),
      part(goldPart, [ring([c[0] - 2, c[1] + 34, c[2]], [0.15, 0, 1], 23, 2.8), ring([c[0] - 2, c[1] + 34, c[2]], [0.15, 0, 1], 7, 2.4), Array.from({ length: 8 }, (_, i) => { const a = (i * PI) / 4; return rod([c[0] - 2 + cos(a) * 7, c[1] + 34 + sin(a) * 7, c[2]], [c[0] - 2 + cos(a) * 22, c[1] + 34 + sin(a) * 22, c[2]], 1.3); }), Array.from({ length: 16 }, (_, i) => { const a = (i * PI) / 8; return egg([c[0] - 2 + cos(a) * 28, c[1] + 34 + sin(a) * 28, c[2]], [2.2, 5, 1.6], basis([cos(a), sin(a), 0])); })]),
      part(steel, [egg([sw[0] + 14, sw[1] + 56, sw[2]], [5.6, 58, 1.5], basis([0.22, 1, 0]))], { cutK: 0.4 }), part(goldPart, [rod([sw[0] - 4, sw[1] - 14, sw[2]], [sw[0] + 2, sw[1] + 8, sw[2]], 3.2), egg([sw[0] + 2.4, sw[1] + 10, sw[2]], [15, 3, 4], basis([0.22, 1, 0])), ball([sw[0] - 5, sw[1] - 17, sw[2]], 4.6)]),
      part(flat("#f4ecdf", { shine: 0.7, soft: 0.5, gloss: 40 }), [egg([co[0], co[1] + 16, co[2] + 2], [12, 18, 12]), lathe([co[0], co[1] + 32, co[2] + 2], [[10, -4], [8, 1], [6, 5], [3.5, 10], [1, 15]], {}), rod([co[0], co[1], co[2] + 2], [co[0] + 4, co[1] - 13, co[2] + 2], 7, 2.5)], { k: 5 }),
      part(flat("#8a3f1a", { shine: 0.5 }), tube([[bo[0] - 16, 210, bo[2]], [bo[0] + 2, 190, bo[2]], [bo[0], bo[1], bo[2] + 2], [bo[0] + 2, 88, bo[2]], [bo[0] - 16, 66, bo[2]]], 2.8, 30)), part(flat("#f3e8cc"), [rod([bo[0] - 16, 210, bo[2]], [bo[0] - 16, 66, bo[2]], 0.6)]),
      part(flat("#5c8a4a"), [rod([ma[0], ma[1] - 18, ma[2]], [ma[0] - 2, ma[1] + 18, ma[2]], 2)]), flower([ma[0] - 2, ma[1] + 18, ma[2]], 21)];
  } });
}
/** The lion that carries Durga, resting below her with its head raised. */
function lion() {
  const coat = hex("#a56a2c"), pale = hex("#d9b27a"), dark = hex("#1d0f0a"), H = [-124, 50, 80];
  const at = (a, b, c) => v.add(H, [a, b, c]), around = (x, y) => [atan2(x - H[0], y - H[1]), hypot(x - H[0], y - H[1])];
  const face = (x, y, z) => {
    const a = x - H[0], b = y - H[1], s = abs(a); let c = v.mix(coat, pale, max(smooth(-2, -12, b) * smooth(20, 10, s), 0.6 * smooth(4, 2, abs(b - 11)) * smooth(15, 9, abs(s - 10))));
    if (z < H[2] + 6) return c;
    const u = (s - 12.5) / 6, lid = 6.8 + 0.5 * u;
    if (abs(u) < 1.15) { if (b < lid + 1.2 - u * u * 1.4 && b > lid - 3.4 + u * u * 2.2) c = dark; if (abs(u) < 0.8 && b < lid - 0.2 && b > lid - 2.6 + u * u * 1.6) c = hypot(s - 12, b - lid + 1.2) < 1.2 ? [0, 0, 0] : hex("#d18a1c"); }
    const nose = (b + 4.5) / 3.6; if (abs(nose) < 1 && s < 6.4 * (0.55 + 0.45 * nose) + 0.4) c = dark;
    if (s < 0.7 && b < -7 && b > -13) c = dark; if (abs(b + 13 + 0.16 * s - s * s * 0.012) < 0.7 && s < 9.5) c = dark;
    return c;
  };
  const fur = hex("#5e2d10"), light = hex("#a8622a");
  const mane = { soft: 0.3, colour: (x, y, z) => { const [q, d] = around(x, y); return v.mul(v.mix(light, fur, smooth(22, 46, d)), 0.55 + 0.9 * noise(q * 13, d * 0.09, z * 0.06)); } };
  const tuft = (n, R, long, wide, z, lean, turn = 0) => Array.from({ length: n }, (_, i) => { const q = ((i + turn) / n) * 2 * PI; return petalShape(at(sin(q) * R, cos(q) * R - 1, z), wide, long * (cos(q) < -0.3 ? 1.25 : 1), 6, basis([sin(q) + 0.12, cos(q) - 0.12, lean])); });
  const paw = (x, y, z) => [egg([x, y, z], [13, 8.5, 12]), ...[-7, 0, 7].map((o) => ball([x + o, y - 1, z + 9], 4.8))];
  return [part({ soft: 0.35, shine: 0.05, colour: face }, [blend([egg(H, [23, 22, 20]), rod(at(0, 9, 14), at(0, -3, 27), 6.5, 6.4), pair((s) => egg(at(s * 6.4, -9.5, 22), [8, 6.8, 9])), egg(at(0, -16, 15), [9.5, 6, 10]), pair((s) => egg(at(s * 12, 12.6, 14.5), [8.5, 3.6, 6.5], basis([-s * 0.1, 1, 0]))), pair((s) => egg(at(s * 15, -2, 11), [8, 8, 8]))], 5), pair((s) => egg(at(s * 20, 20, 0), [7, 8, 4]))], { k: 2.5 }),
    part(mane, [egg(at(0, 0, -14), [31, 32, 17]), tuft(17, 30, 17, 9, -2, -0.35), tuft(15, 24, 15, 8, 5, -0.2, 0.5)], { k: 3.5, bump: (x, y, z) => { const [q, d] = around(x, y); return 1.6 * (noise(q * 15, d * 0.12, z * 0.08) - 0.5); } }),
    part({ soft: 0.3, shine: 0.05, colour: (x, y) => v.mix(coat, pale, smooth(20, -2, y)) }, [egg([10, 26, 10], [156, 29, 54]), egg([116, 27, 36], [42, 30, 36]), rod([-92, 10, 84], [-52, 5, 104], 12, 10), paw(-44, 4, 106), rod([-150, 6, 70], [-172, 2, 92], 11, 10), paw(-176, 2, 94), rod([122, 12, 64], [70, 4, 86], 12, 9), paw(60, 4, 88), tube([[146, 26, 20], [180, 18, 34], [198, 30, 38], [203, 56, 34]], 4.4, 16)], { k: 8 }),
    part({ ...mane, colour: () => fur }, [petalShape([204, 68, 33], 8, 17, 7, basis([0.05, 1, 0]))]), part(silk("#8b0f22", { gap: 13, border: (x, y) => y < 25 }), [egg([10, 32, 12], [122, 29, 59])], { keep: (x, y) => 17 - y + 3 * abs(sin(x * 0.12)) })];
}
function lakshmi() {
  const R = arm(-1, [-90, 146, 18], [-76, 192, 48], blessing(-1, [-76, 192, 48]), { female: true }), L = arm(1, [92, 142, 18], [80, 110, 62], giving(1, [80, 110, 62]), { female: true });
  const wr = [122, 262, 2], held = (s) => grip(s, [s * wr[0], wr[1], wr[2]], [s * 0.3, 0.6, 0.75], [-s * 0.8, 0, 0.5], [0, 1, 0], { size: 0.95 });
  const pot = [132, 0, 78];
  return goddess({ tone: "#cb9362", lip: "#c2323f", main: "#c21e4e", blouse: "#0f6b52", gemTone: "#0f8a5f", garlandTones: ["#f4efe2", "#e2597c"], seat: lotusSeat("#f3cfcf", "#d23a68"), front: [R, L], extra: (skin) => [
    [1, -1].map((s) => armed(skin, back(s, [s * 104, 200, -24], [s * wr[0], wr[1], wr[2]], held(s)), { count: 4 })),
    [1, -1].map((s) => [part(flat("#4d8a4f"), tube([[s * 128, 232, 10], [s * 127, 270, 12], [s * 134, 312, 8]], 2.2, 14)), flower([s * 134, 312, 8], 30)]),
    part(goldPart, [Array.from({ length: 13 }, (_, i) => { const y = 84 - i * 5.6 - (i % 2) * 2, x = 82 + sin(i * 2.4) * 8 + i * 1.1; return lathe([x, y, 74 + (i % 3) * 4], [[4.6, -0.7], [4.6, 0.7]], { axis: [sin(i * 1.7) * 0.6, cos(i * 2.1) * 0.6, 1], round: 0.4 }); }), lathe([pot[0], 0, pot[2]], [[10, -16], [22, -8], [25, 4], [19, 16], [12, 20], [16, 25], [15, 27]], { ribs: 18, depth: 0.7, round: 1 }), Array.from({ length: 26 }, (_, i) => lathe([pot[0] + sin(i * 2.4) * (12 - i * 0.35), 27 + i * 0.5, pot[2] + cos(i * 2.4) * (12 - i * 0.35)], [[4.6, -0.7], [4.6, 0.7]], { axis: [sin(i), 1.6, cos(i * 1.7)], round: 0.4 }))]),
  ] });
}
function saraswati() {
  const R = arm(-1, [-96, 142, 20], [-52, 138, 70], hand([-52, 138, 70], [0.75, -0.35, 0.4], [0.2, 0.2, -1], [0, 1, 0], { curl: 0.45, size: 1 }), { female: true }), L = arm(1, [98, 160, 16], [94, 206, 50], grip(1, [94, 206, 50], [-0.2, 0.6, 0.75], [-0.9, 0.2, 0.3], [0, 1, 0]), { female: true });
  const a = [-96, 96, 66], b = [128, 262, 50], along = v.norm(v.sub(b, a)), at = (t) => v.mix(a, b, t), side = v.norm(v.cross(along, [0, 0, 1]));
  const wood = flat("#8a3f16", { shine: 0.7, gloss: 50 }), wrB = [120, 236, -8], wrM = [-124, 240, -4];
  return goddess({ tone: "#d3a67f", lip: "#bf4a50", main: "#efe9dd", blouse: "#c9a13f", gemTone: "#2356a8", garlandTones: ["#fbf7ee", "#fbf7ee", "#f0c64a"], seat: lotusSeat("#a9a2c4", "#efeaf6"), front: [R, L], extra: (skin) => [
    armed(skin, back(-1, [-106, 194, -22], wrM, hand(wrM, [-0.1, 1, 0.35], [0.2, 0, 1], [1, 0, 0], { curl: 0.55, size: 0.95 })), { count: 3 }), armed(skin, back(1, [112, 186, -26], [142, 170, 8], hand([142, 170, 8], [0.25, 0.85, 0.4], [-0.5, 0.1, 0.9], [-1, 0, 0], { curl: 0.5, size: 0.95 })), { count: 3 }),
    part(wood, [egg(at(0.02), [31, 31, 23], [side, along, v.cross(side, along)]), egg(at(0.8), [22, 22, 19], [side, along, v.cross(side, along)]).c ? egg(v.add(at(0.8), v.mul(side, 0)), [1, 1, 1]) : [], rod(at(0.08), at(0.97), 6.4, 5), tube([at(0.97), v.add(at(1.05), [2, 0, 0]), v.add(at(1.08), [8, -12, 0]), v.add(at(1.03), [14, -18, 0])], (t) => 5.5 - 2 * t, 14)], { k: 5 }),
    part(flat("#c98a3a", { shine: 0.5 }), [egg(v.add(at(0.78), [16, -14, -12]), [22, 24, 20])]),
    part(goldPart, [Array.from({ length: 15 }, (_, i) => ring(at(0.24 + i * 0.048), along, 6.6, 0.9)), ring(v.add(at(0.02), [0, 0, 20]), [0, 0.1, 1], 13, 1.3), box(v.add(at(0.02), [0, 0, 24]), [8, 1.2, 1.6], [side, along, [0, 0, 1]])]),
    part(flat("#fff3c9", { shine: 1 }), [-3, -1, 1, 3].map((i) => rod(v.add(v.add(at(-0.04), [0, 0, 26]), v.mul(side, i)), v.add(v.add(at(0.97), [0, 0, 7.5]), v.mul(side, i)), 0.45))), part(flat("#5b2b12"), [0.86, 0.9, 0.94].map((t, i) => rod(at(t), v.add(at(t), v.mul(side, i % 2 ? 14 : -14)), 1.8, 3))),
    part(flat("#efe0bd"), [box([147, 206, 14], [13, 18, 4], basis([0.12, 1, 0]).map((q) => q), 0.8)]), part(flat("#8f1f24", { shine: 0.3 }), [box([147, 206, 19.4], [14.5, 19.5, 0.9], basis([0.12, 1, 0]), 0.6), box([147, 206, 8.6], [14.5, 19.5, 0.9], basis([0.12, 1, 0]), 0.6)]), part(goldPart, [box([147, 206, 21], [9, 13, 0.3], basis([0.12, 1, 0]), 0.3)]),
    part(pearl, Array.from({ length: 25 }, (_, i) => { const q = (i / 25) * 2 * PI; return ball([-122 + sin(q) * 13, 236 + cos(q) * 27, 14 + sin(q * 2)], 2.6); })), swan()] });
}
function swan() {
  const white = flat("#ddd9d6", { soft: 0.5 }), p = (x, y, z) => [158 + x, y, 78 + z];
  const wing = [[8, 16, 30, 10, 0.5], [16, 13, 26, 8, 0.75], [21, 9, 22, 7, 1.05]].map(([x, y, long, wide, lean]) => petalShape(p(x, y, 13), wide, long, 4, basis([lean, 0.55, -0.1])));
  return [part(white, [egg(p(4, 8, 0), [31, 16, 17], basis([0, 1, 0])), egg(p(33, 14, -2), [15, 5, 9], basis([-0.5, 1, 0])), tube([p(-16, 10, 4), p(-31, 24, 7), p(-24, 43, 8), p(-19, 58, 8), p(-28, 68, 9)], (t) => 9.5 - 5 * t, 24), egg(p(-30, 68, 9.5), [7.6, 6, 6])], { k: 7 }), part(white, wing), part(flat("#c8631a"), [rod(p(-36, 67, 10), p(-47, 63, 12), 3, 1.1)]), part(flat("#15100f", { shine: 1 }), [ball(p(-33, 70, 14.6), 1.3), ball(p(-37, 69, 12), 1.8)])];
}
function ganesha() {
  const eyes = (x, y, z, c) => { const s = abs(x); if (z < 12) return c; const over = (t, a) => { c = v.mix(c, t, clamp(a)); }; const u = (s - 23) / 9.5, arc = max(0, 1 - u * u), lash = 292 - 2.6 * arc + u, low = lash - 2.8 * arc; if (abs(u) < 1.05) { if (y < lash && y > low) { over(hex("#efe6d8"), 1); if (hypot(s - 22.4, y - lash + 0.3) < 3) over(hex("#1b0f0b"), 1); } over(hex("#140b0a"), smooth(1.5, 0.5, abs(y - lash))); over(hex("#5b2a20"), 0.6 * smooth(0.8, 0, abs(y - low))); } const b = (s - 13) / 22; if (b > 0 && b < 1) over(hex("#3a1a14"), 0.85 * smooth(1.5 - b, 0.4, abs(y - 303 - 4 * sin(b * 2.4)))); for (const h of [309, 313.5, 318]) over(hex("#f7ecd2"), 0.95 * smooth(1.4, 0.6, abs(y - h)) * smooth(17, 14, s)); over(hex("#c21820"), smooth(3.6, 2.8, hypot(x, y - 313))); if (s > 44) over(hex("#f0a79a"), 0.55 * smooth(44, 60, s) * smooth(82, 68, s) * smooth(262, 284, y)); return c; };
  const skin = skinMat("#c27a64", { glow: [0.6, 0.2, 0.12], paint: eyes }), torso = torsoShape({ belly: 25, broad: 3 });
  const head = blend([egg([0, 303, 3], [41, 37, 37]), pair((s) => egg([s * 15, 318, 8], [23, 20, 26])), egg([0, 278, 14], [32, 26, 27]), pair((s) => egg([s * 23, 291.5, 29], [10, 8, 9.5])), pair((s) => egg([s * 19, 262, 26], [12, 12, 14]))], 12);
  const trunkPath = [[0, 292, 34], [0, 270, 50], [-1, 246, 60], [-3, 222, 68], [2, 196, 76], [16, 174, 80], [38, 166, 80], [52, 178, 82], [50, 192, 86]];
  const trunk = part(none, tube(trunkPath, (t) => 17.5 - 10.5 * t, 46), { k: 3, bump: (x, y, z) => 0.45 * sin(y * 1.0 + abs(x) * 0.12) });
  const ears = pair((s) => part(none, [blend([egg([s * 63, 292, -8], [33, 40, 5], basis([s * 0.12, 1, 0], [-s * 0.32, 0, 1])), egg([s * 58, 262, -7], [19, 24, 4.6], basis([s * -0.3, 1, 0], [-s * 0.32, 0, 1]))], 10)], { bump: (x, y) => 0.9 * sin(hypot(abs(x) - 34, y - 290) * 0.28) }));
  const R = arm(-1, [-104, 150, 22], [-94, 194, 50], blessing(-1, [-94, 194, 50], { size: 1.12 })), L = arm(1, [106, 144, 26], [74, 134, 76], hand([74, 134, 76], [-0.85, 0.05, 0.35], [0, 1, 0.45], [0, 0, 1], { curl: 0.42, size: 1.1 }));
  const wA = [130, 246, 0], wB = [-130, 246, 0], behind = (s, e, w) => arm(s, e, w, grip(s, w, [s * 0.3, 0.5, 0.8], [-s * 0.8, 0, 0.5], [0, 1, 0]), { shoulder: [s * 60, 208, -16], thick: 0.86 });
  const sweet = (c, r) => lathe(c, [[r * 0.8, -r * 0.7], [r, -r * 0.2], [r * 0.7, r * 0.5], [r * 0.2, r * 1.1], [0.4, r * 1.5]], { ribs: 11, depth: r * 0.07 });
  const m = [-132, -4, 92];
  return swap([part(skin, [torso], {}), part(skin, [blend([head, trunk], 7), ears], { k: 5 }), legs(silk("#cf8f1a"), skin), pleats(silk("#b3141f", { border: (x, y) => y < 17 }), 20), part(silk("#b3141f", { gap: 12 }), [ring([0, 103, 6], [0, 1, 0.12], 47, 6.5, 1.18)], { bump: (x, y) => sin(y * 1.2) * 0.5 }),
    crown({ tall: 0.86 }).map((p) => shift(p, [0, 6, 0])), part(flat("#f7efdc", { shine: 0.8, gloss: 50 }), [tube([[25, 262, 38], [35, 250, 50], [39, 246, 64]], (t) => 5 - 3 * t, 12), rod([-25, 262, 38], [-32, 253, 48], 5, 4.4)]), part(goldPart, [ring([28, 258, 42], [0.7, -0.8, 0.8], 5.4, 1.4), ring([-28, 258, 42], [-0.6, -0.8, 0.8], 5.4, 1.4)]),
    necklaces(torso, {}), garland(torso, ["#d3261f", "#f29b1f", "#f7c53a"], { half: 52, low: 108, size: 5 }), armed(skin, R), armed(skin, L), armed(skin, behind(1, [112, 196, -22], wA)), armed(skin, behind(-1, [-112, 196, -22], wB)), scarf(silk("#b3141f", { gap: 18 }), { wide: 6 }),
    part(flat("#7a3b18"), [rod([-138, 216, 12], [-140, 316, 8], 3)]), part(steel, [lathe([-139, 300, 9], [[30, -1.1], [30.6, 0], [30, 1.1]], { axis: [0, 0, 1], round: 0.3 })], { keep: (x, y) => max(x + 146, abs(y - 300) - 5 - max(0, -146 - x) * 0.95), cutK: 0.5 }), part(steel, [lathe([-139, 300, 9], [[13, -1.6], [13, 1.6]], { axis: [0, 0, 1], round: 0.4 })], { keep: (x, y) => max(-132 - x, abs(y - 300) - 9), cutK: 0.5 }), part(goldPart, [ring([-139, 300, 9], [0, 1, 0], 3.6, 3), ball([-140, 318, 8], 4)]),
    part(flat("#d9b25a", { shine: 0.4 }), [tube([[136, 222, 12], [137, 262, 14], [134, 282, 12], [146, 306, 8], [164, 298, 6], [160, 276, 8], [142, 278, 12]], 2.6, 40)], { bump: (x, y, z) => 0.6 * sin((x + y + z) * 1.5) }),
    part(flat("#f3dcae", { soft: 0.5 }), [sweet([46, 148, 88], 9)]), part(flat("#f3dcae", { soft: 0.5 }), [[-10, 0], [10, 0], [0, 10], [0, -10], [0, 0]].map(([x, z], i) => sweet([134 + x, i === 4 ? 26 : 15, 88 + z], 8))), part(goldPart, [lathe([134, 0, 88], [[8, -8], [12, -4], [24, 6], [25, 9]], { round: 1 })]),
    part(flat("#8a7468", { soft: 0.4 }), [blend([egg(v.add(m, [0, 10, 0]), [20, 13, 13]), egg(v.add(m, [20, 18, 6]), [11, 9, 9]), rod(v.add(m, [28, 17, 9]), v.add(m, [35, 15, 11]), 4, 2)], 6), pair((s) => egg(v.add(m, [15, 28, 5 + s * 7]), [6.5, 7, 2.6])), tube([v.add(m, [-18, 6, 0]), v.add(m, [-34, 4, 4]), v.add(m, [-44, 14, 6])], (t) => 2.2 - t, 12)]), part(flat("#120c0a", { shine: 1 }), [ball(v.add(m, [25, 21, 13]), 1.7), ball(v.add(m, [36, 15, 12]), 1.6)]), lotusSeat("#f2d3b0", "#c9402f")]);
}
const shift = (p, by) => ({ ...p, c: v.add(p.c, by), d: (x, y, z) => p.d(x - by[0], y - by[1], z - by[2]), material: { ...p.material, colour: (x, y, z, n) => p.material.colour(x - by[0], y - by[1], z - by[2], n) } });
function hanuman() {
  const muzzleTone = hex("#c07a5c"), fur = hex("#8a4a22"), paint = facePaint({ lip: "#8d3a30", brow: "#4a1f10", smile: 2.8, tilak: (x, y, c, over) => { const s = abs(x); over(hex("#f7e6bd"), smooth(1.4, 0.6, abs(s - (2.6 + (y - 304) * 0.1))) * smooth(303, 305, y)); over(hex("#c21820"), smooth(1.4, 0.6, s) * smooth(304, 306, y)); } });
  const skin = skinMat("#a55a2c", { glow: [0.5, 0.18, 0.05], paint: (x, y, z, c) => { const mask = max(smooth(1.1, 0.92, hypot((abs(x) - 11) / 19, (y - 297) / 17)), smooth(1.1, 0.92, hypot(x / 25, (y - 270) / 22))); const base = v.mix(c, muzzleTone, z > 14 && y > 246 ? mask : 0); return paint(x, y, z, base); } });
  const torso = torsoShape({ broad: 7 });
  const head = blend([headShape(), blend([egg([0, 270, 36], [23.5, 16, 19]), egg([0, 257, 33], [16, 8.5, 15]), ball([0, 284, 49], 6.5), pair((s) => egg([s * 17, 309, 34], [15, 4, 8]))], 7)], 5);
  const ruff = part({ soft: 0.3, colour: (x, y, z) => v.mul(fur, 0.6 + 0.8 * noise((x + y * 0.4) * 0.9, y * 0.16, z * 0.9)) }, [pair((s) => [tube([[s * 36, 312, 4], [s * 42, 288, 10], [s * 36, 262, 18], [s * 22, 246, 24], [0, 241, 26]], (t) => 10 - 1.5 * t, 16)]), egg([0, 304, -8], [42, 38, 36])], { k: 5, bump: (x, y, z) => 2.6 * (noise(atan2(x, y - 285) * 26, hypot(x, y - 285) * 0.12, z * 0.12) - 0.5), cut: (x, y, z) => -egg([0, 284, 42], [34, 40, 34]).d(x, y, z), cutK: 3 });
  const palms = (s) => hand([s * 7.5, 158, 74], [-s * 0.07, 1, 0.06], [-s, 0, 0], [0, 0.2, -1], { curl: 0.02, spread: 0, size: 1.12, thumbCurl: 0.1 });
  const L = arm(1, [104, 146, 28], [9, 156, 73], palms(1), { thick: 1.14, shoulder: [74, 212, 0] }), R = arm(-1, [-104, 146, 28], [-9, 156, 73], palms(-1), { thick: 1.14, shoulder: [-74, 212, 0] });
  const g = (y) => [148 + (y - 60) * 0.06, y, 34];
  const mace = [part(goldPart, [rod(g(6), g(196), 4), lathe(g(236), [[5, -44], [14, -38], [9, -32], [28, -20], [34, 0], [28, 20], [15, 32], [17, 36], [7, 42], [4, 52], [0.6, 62]], { axis: [0.06, 1, 0], ribs: 10, depth: 2.2, round: 1 }), ball(g(4), 8), [40, 90, 140].map((y) => ring(g(y), [0.06, 1, 0], 4.4, 2))]), part(gem("#c3162f"), [-1, 0, 1].map((i) => ball(v.add(g(236), [i * 22, 0, i ? 26 : 33]), 3.6)))];
  const tail = part({ soft: 0.35, colour: (x, y, z) => v.mul(fur, 0.8 + 0.5 * noise(x * 0.5, y * 0.5, z)) }, [tube([[-20, 74, -42], [-96, 62, -48], [-158, 92, -40], [-176, 160, -34], [-146, 218, -34], [-136, 276, -34], [-164, 322, -32], [-190, 300, -30], [-178, 274, -28]], (t) => 9.5 - 3.5 * t, 60), egg([-176, 272, -28], [8, 13, 8], basis([-0.4, -1, 0]))], { k: 3, bump: (x, y, z) => 1.6 * (noise(x * 0.5, y * 0.5, z * 0.5) - 0.5) });
  return swap([part(skin, [torso, head], { k: 2.5 }), ruff, legs(silk("#c21f1f"), skin), pleats(silk("#e8a21c", { border: (x, y) => y < 17 }), 20), crown({ tall: 0.84 }), earrings(), necklaces(torso, { long: false }), garland(torso, ["#f29b1f", "#4f8f3f", "#f7c53a"], { half: 54, low: 112 }), belt(112, 48, 38), scarf(silk("#e8a21c", { gap: 18 }), { wide: 8 }), armed(skin, L), armed(skin, R), mace, tail, rockSeat("#7a6250")]);
}
export const figures = { krishna, rama, shiva, durga, lakshmi, saraswati, ganesha, hanuman };
