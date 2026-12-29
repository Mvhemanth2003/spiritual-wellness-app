// A small sculpting kit: shapes are distance functions, blended like clay, then lit and rendered on the CPU.
// Units match the 400 by 440 stage. x is right, y is up from the seat, z is towards the viewer.

const { sqrt, abs, min, max, hypot, sin, cos, PI, exp, pow } = Math;
export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
};
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = (h) => [1, 3, 5].map((i) => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

/** Axes for a shape whose length runs along `dir`, with its flat side facing `face`. */
export function basis(dir, face = [0, 0, 1]) {
  const y = v.norm(dir);
  let x = v.cross(y, face);
  if (hypot(...x) < 1e-4) x = v.cross(y, [1, 0, 0.01]);
  x = v.norm(x);
  return [x, y, v.cross(x, y)];
}

// Shapes: { d(x,y,z), c: centre, r: bounding radius }
export const ball = (c, r) => ({ c, r, d: (x, y, z) => hypot3(x - c[0], y - c[1], z - c[2]) - r });
const hypot3 = (x, y, z) => sqrt(x * x + y * y + z * z);

export function egg(c, r, axes) {
  const [rx, ry, rz] = r;
  const small = min(rx, ry, rz);
  const local = (x, y, z) => {
    const a = hypot3(x / rx, y / ry, z / rz);
    const b = hypot3(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return b < 1e-9 ? -small : (a * (a - 1)) / b;
  };
  if (!axes) return { c, r: max(...r), d: (x, y, z) => local(x - c[0], y - c[1], z - c[2]) };
  const [X, Y, Z] = axes;
  return { c, r: max(...r), d: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return local(x * X[0] + y * X[1] + z * X[2], x * Y[0] + y * Y[1] + z * Y[2], x * Z[0] + y * Z[1] + z * Z[2]); } };
}

export function rod(a, b, ra, rb = ra) {
  const B = v.sub(b, a), l2 = v.dot(B, B) || 1e-6;
  return { c: v.mix(a, b, 0.5), r: sqrt(l2) / 2 + max(ra, rb), d: (x, y, z) => {
    x -= a[0]; y -= a[1]; z -= a[2];
    const t = clamp((x * B[0] + y * B[1] + z * B[2]) / l2);
    return hypot3(x - B[0] * t, y - B[1] * t, z - B[2] * t) - (ra + (rb - ra) * t);
  } };
}

export function ring(c, axis, R, r, stretch = 1) {
  const [X, Y, Z] = basis(axis);
  return { c, r: R * max(1, stretch) + r, d: (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const a = (x * X[0] + y * X[1] + z * X[2]) / stretch, b = x * Y[0] + y * Y[1] + z * Y[2], e = x * Z[0] + y * Z[1] + z * Z[2];
    return hypot(sqrt(a * a + e * e) - R, b) - r;
  } };
}

/** Spins an outline of [radius, height] points around a vertical (or given) axis. */
export function lathe(c, points, { axis = [0, 1, 0], squash = 1, round = 0.6, ribs = 0, depth = 0 } = {}) {
  const [X, Y, Z] = basis(axis);
  const poly = [[0, points[0][1]], ...points, [0, points.at(-1)[1]]];
  const mid = (points[0][1] + points.at(-1)[1]) / 2;
  const reach = max(...points.map(([r, h]) => hypot(r, h - mid)));
  return { c: v.add(c, v.mul(Y, mid)), r: reach + 2, d: (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const a = x * X[0] + y * X[1] + z * X[2], h = x * Y[0] + y * Y[1] + z * Y[2], b = (x * Z[0] + y * Z[1] + z * Z[2]) / squash;
    let r = sqrt(a * a + b * b);
    if (ribs) r -= depth * cos(Math.atan2(a, b) * ribs) * min(1, r / 8);
    let best = 1e9, inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const p = poly[i], q = poly[j], ex = q[0] - p[0], ey = q[1] - p[1], wx = r - p[0], wy = h - p[1];
      const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9));
      const dx = wx - ex * t, dy = wy - ey * t;
      best = min(best, dx * dx + dy * dy);
      if (p[1] > h !== q[1] > h && r < ((q[0] - p[0]) * (h - p[1])) / (q[1] - p[1]) + p[0]) inside = !inside;
    }
    return (inside ? -sqrt(best) : sqrt(best)) - round;
  } };
}

export function box(c, half, axes, round = 1) {
  const [X, Y, Z] = axes ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return { c, r: hypot(...half) + round, d: (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const a = abs(x * X[0] + y * X[1] + z * X[2]) - half[0], b = abs(x * Y[0] + y * Y[1] + z * Y[2]) - half[1], e = abs(x * Z[0] + y * Z[1] + z * Z[2]) - half[2];
    return hypot3(max(a, 0), max(b, 0), max(e, 0)) + min(max(a, b, e), 0) - round;
  } };
}

/** A smooth curve through points. */
export function curve(points, count = 24) {
  const out = [], n = points.length - 1, at = (i) => points[clamp(i, 0, n)];
  for (let k = 0; k <= count; k++) {
    const s = min((k / count) * n, n - 1e-6), i = Math.floor(s), t = s - i;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  return out;
}
/** `radius` is a number or a function of 0..1 along the tube. */
export function tube(points, radius, count = 24) {
  const path = curve(points, count), r = typeof radius === "function" ? radius : () => radius;
  return path.slice(1).map((p, i) => rod(path[i], p, r(i / count), r((i + 1) / count)));
}
export function beads(points, size, gap = 2.1) {
  const path = curve(points, 200), out = [];
  let run = 1e9;
  for (let i = 0; i < path.length; i++) {
    if (i) run += hypot(...v.sub(path[i], path[i - 1]));
    if (run >= size * gap) { out.push(ball(path[i], size)); run = 0; }
  }
  return out;
}

/** Shapes that melt together by `k` and share a material. `cut` and `keep` return what stays as negative; `bump` moves the surface. */
export function part(material, shapes, { k = 0, cut, keep, bump, grow = 0, cutK = 1.5 } = {}) {
  shapes = shapes.flat(9);
  const c = [0, 1, 2].map((i) => (min(...shapes.map((s) => s.c[i] - s.r)) + max(...shapes.map((s) => s.c[i] + s.r))) / 2);
  const r = max(...shapes.map((s) => hypot(...v.sub(s.c, c)) + s.r)) + grow + k * 0.3 + 1;
  const n = shapes.length;
  const X = new Float64Array(shapes.map((s) => s.c[0])), Y = new Float64Array(shapes.map((s) => s.c[1])), Z = new Float64Array(shapes.map((s) => s.c[2])), R = new Float64Array(shapes.map((s) => s.r));
  const f = shapes.map((s) => s.d);
  const d = (x, y, z) => {
    let best = 1e9;
    for (let i = 0; i < n; i++) {
      const dx = x - X[i], dy = y - Y[i], dz = z - Z[i], far = best + k + R[i];
      if (far > 0 && dx * dx + dy * dy + dz * dz > far * far) continue;
      const e = f[i](x, y, z);
      if (k) { const h = max(k - abs(best - e), 0) / k; best = min(best, e) - h * h * k * 0.25; } else if (e < best) best = e;
    }
    best -= grow;
    if (cut) { const e = cut(x, y, z), h = max(cutK - abs(best - e), 0) / cutK; best = max(best, e) + h * h * cutK * 0.25; }
    if (keep) { const e = keep(x, y, z), h = max(cutK - abs(best - e), 0) / cutK; best = max(best, e) + h * h * cutK * 0.25; }
    if (bump && best < 6) best += bump(x, y, z);
    return best;
  };
  return { material, d, c, r };
}

/** Finds the front of a surface under each [x, y], so jewellery can rest on it. */
export function drape(target, points, lift = 1, from = 140) {
  return points.map(([x, y]) => {
    let z = from;
    for (let i = 0; i < 90; i++) { const d = target.d(x, y, z) - lift; if (d < 0.05) break; z -= max(0.3, d * 0.8); if (z < -60) break; }
    return [x, y, z];
  });
}

export function makeScene(parts) {
  const n = parts.length;
  const hit = { part: null };
  const map = (x, y, z) => {
    let best = 1e9;
    for (let i = 0; i < n; i++) {
      const p = parts[i], dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
      const gap = sqrt(dx * dx + dy * dy + dz * dz) - p.r;
      if (gap > best || (gap > 12 && gap >= best)) continue;
      const d = gap > 25 ? gap : p.d(x, y, z);
      if (d < best) { best = d; hit.part = p; }
    }
    return best;
  };
  return { map, hit, parts };
}

const noiseHash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z);
  const m = (p, q, t) => p + (q - p) * t, h = noiseHash;
  return m(m(m(h(X, Y, Z), h(X + 1, Y, Z), a), m(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), a), b), m(m(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), a), m(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), a), b), c);
}

/** What polished metal reflects: a warm studio with the halo glowing behind. */
function surroundings(r, light) {
  const up = r[1] * 0.5 + 0.5;
  let c = v.mix(light.ground, light.sky, smooth(0.25, 0.95, up));
  const soft = (dir, size, power, colour) => { const s = smooth(1 - size, 1, v.dot(r, dir)) * power; c = [c[0] + colour[0] * s, c[1] + colour[1] * s, c[2] + colour[2] * s]; };
  soft(light.keyDir, 0.35, 2.6, light.key);
  soft([0.75, 0.3, 0.59], 0.16, 0.9, light.fill);
  soft([0, 0.25, -0.97], 0.5, 1.6, light.rim);
  return c;
}

const film = (x) => pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)), 1 / 2.2);

/** Renders rows [from, to) and returns one RGBA buffer for each light. Edges and fine detail get four samples, smooth areas one. */
export function render(scene, { width, height, scale, smoothEdges, lights, from, to, left = 0 }) {
  const { map, hit } = scene;
  const size = lights.length * 3;
  const look = (px, py) => {
    const x = px / scale - 230 + left, y = 470 - py / scale;
    let z = 170, d = 0, i = 0;
    for (; i < 150; i++) { d = map(x, y, z); if (d < 0.06) break; z -= d * 0.72; if (z < -130) break; }
    if (z < -130 || d > 0.6) return null;
    const result = new Float32Array(size);
    map(x, y, z);
    const { material: m, d: own } = hit.part;
    const e = 0.22, g = m.crisp ? own : map;
    const a = g(x + e, y - e, z - e), b = g(x - e, y - e, z + e), c = g(x - e, y + e, z - e), f = g(x + e, y + e, z + e);
    const n = v.norm([a - b - c + f, -a - b + c + f, -a + b - c + f]);
    const tone = m.colour(x, y, z, n);
    const albedo = tone.length === 4 ? tone.slice(0, 3) : tone, metal = tone.length === 4 ? tone[3] : (m.metal ?? 0);
    let open = 0, weight = 1, total = 0;
    for (const t of [2, 5, 11, 22]) { open += clamp(map(x + n[0] * t, y + n[1] * t, z + n[2] * t) / t) * weight; total += weight; weight *= 0.8; }
    open /= total;
    const ao = 0.18 + 0.82 * open * open;
    const face = max(n[2], 0), edge = pow(1 - face, 3);
    let shade = null;
    lights.forEach((light, li) => {
      const L = light.keyDir, nl = v.dot(n, L);
      if (shade === null) {
        shade = 1;
        let t = 1.5;
        for (let q = 0; q < 34 && t < 190; q++) { const h = map(x + n[0] * 0.8 + L[0] * t, y + n[1] * 0.8 + L[1] * t, z + n[2] * 0.8 + L[2] * t); shade = min(shade, (h * 9) / t); if (shade < 0.01) break; t += clamp(h, 1.2, 14); }
        shade = clamp(shade); shade = shade * shade * (3 - 2 * shade);
      }
      const wrap = m.soft ?? 0.15, lit = clamp((nl + wrap) / (1 + wrap)) * (0.12 + 0.88 * shade);
      const up = n[1] * 0.5 + 0.5;
      const half = v.norm([L[0], L[1], L[2] + 1]), gloss = m.gloss ?? 24, spec = pow(max(v.dot(n, half), 0), gloss) * (m.shine ?? 0.12) * shade;
      const rimSide = pow(1 - face, 2.4) * smooth(-0.75, 0.55, n[1] * 0.8 + 0.1) * light.rimPower * (0.35 + 0.65 * open);
      const reflect = metal ? surroundings(v.norm([2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]), light) : null;
      for (let q = 0; q < 3; q++) {
        const ambient = (light.ground[q] + (light.sky[q] - light.ground[q]) * up) * ao * light.ambient + light.fill[q] * max(0, n[0] * 0.55 + n[2] * 0.6) * 0.22 * ao;
        const scatter = m.glow ? m.glow[q] * light.key[q] * pow(clamp(1 - abs(nl - 0.05) * 2.2), 2) * 0.32 * (0.3 + 0.7 * shade) : 0;
        let value = albedo[q] * (light.key[q] * lit + ambient + scatter) + light.key[q] * spec;
        if (metal) value = value * (1 - metal) + metal * albedo[q] * reflect[q] * (0.3 + 0.7 * ao) * (0.55 + 0.45 * shade);
        value += light.rim[q] * rimSide * (0.25 + albedo[q]) + light.rim[q] * edge * 0.05;
        if (m.emit) value += m.emit[q] * light.emit;
        result[li * 3 + q] = film(value * light.exposure);
      }
    });
    return result;
  };
  const top = from - 1, rows = to - from + 2;
  const first = Array.from({ length: rows * width }, (_, i) => look((i % width) + 0.5, top + Math.floor(i / width) + 0.5));
  const differs = (a, b) => { if (!a || !b) return a !== b; for (let q = 0; q < 3; q++) if (abs(a[q] - b[q]) > 0.045) return true; return false; };
  const out = lights.map(() => new Uint8Array(width * (to - from) * 4));
  for (let py = from; py < to; py++) for (let px = 0; px < width; px++) {
    const at = (py - top) * width + px, mid = first[at];
    let samples = [mid];
    if (smoothEdges && ((px && differs(mid, first[at - 1])) || (px < width - 1 && differs(mid, first[at + 1])) || differs(mid, first[at - width]) || differs(mid, first[at + width]))) samples = [look(px + 0.125, py + 0.375), look(px + 0.625, py + 0.125), look(px + 0.875, py + 0.625), look(px + 0.375, py + 0.875)];
    const seen = samples.filter(Boolean);
    if (!seen.length) continue;
    lights.forEach((_, li) => {
      const o = ((py - from) * width + px) * 4;
      for (let q = 0; q < 3; q++) out[li][o + q] = Math.round((seen.reduce((sum, c) => sum + c[li * 3 + q], 0) / seen.length) * 255);
      out[li][o + 3] = Math.round((seen.length / samples.length) * 255);
    });
  }
  return out;
}
export { exp, PI };
