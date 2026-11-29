// からだ図鑑：骨を関節で動かし、筋肉を「起始〜停止」の間に描く（SVG の文字列を作る）
import { BONES, SHAPES, shapePoints, type Angles, type BoneId, type Group, type P } from './skeleton';

// ---- 行列（SVG の matrix(a b c d e f) と同じ並び） ----
type M = [number, number, number, number, number, number];
const I: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const rotAbout = (deg: number, c: P): M => {
  const r = (deg * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r);
  return [co, si, -si, co, c.x - co * c.x + si * c.y, c.y - si * c.x - co * c.y];
};
const ap = (m: M, p: P): P => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] });

export type Pose = Record<BoneId, M>;
export function solve(a: Angles): Pose {
  const out = {} as Pose;
  for (const b of BONES) {
    const parent = b.parent ? out[b.parent] : I;
    const deg = b.follow ? (a[b.follow.bone] ?? 0) * b.follow.k : (a[b.id] ?? 0);
    out[b.id] = mul(parent, rotAbout(deg, b.pivot));
  }
  return out;
}

// ---- 筋肉 ----
export type Attach = { bone: BoneId; p: P };
/** 紡錘形の筋肉（起始→経由点→停止） */
export type Spindle = {
  kind: 'spindle'; id: string; name: string;
  path: Attach[]; // 最初が起始、最後が停止
  width: number; tendonA?: number; tendonB?: number; // 端の腱の割合（0〜1）
  bulge?: number; // ふくらむ向き（＋1：進む向きの左側／－1：右側）
};
/** 幅の広い筋肉（起始の線→停止の線） */
export type Sheet = {
  kind: 'sheet'; id: string; name: string;
  a1: Attach; a2: Attach; b1: Attach; b2: Attach; // a＝起始の両端、b＝停止の両端（a1→b1, a2→b2 が線維の向き）
  bulges: [number, number, number, number]; // ふくらみ：[a1-b1 の縁, 停止の線, a2-b2 の縁, 起始の線]
};
/** 腱・靭帯（太さ一定の帯） */
export type Band = { kind: 'band'; id: string; name: string; path: Attach[]; width: number };
export type MuscleDef = Spindle | Sheet | Band;

export type Motion = { keys: { a: Angles; d: number; hold?: number; cue?: string }[] };

export type PlateDef = {
  muscles: MuscleDef[]; // 主役（赤）
  partners?: MuscleDef[]; // 反対の働きをする筋肉（灰色・表示の切り替えあり）
  show: Group[]; faint?: Group[];
  motion: Motion;
  labels?: { origin?: P; insertion?: P }; // 「起始」「停止」の文字の位置の調整（画面上でのずれ）
  labelIdx?: [number, number]; // 起始・停止の印をつける筋肉（muscles の何番目か。ふだんは最初と最後）
  pad?: number;
};

const COL = {
  bone: '#efe8d8', boneDark: '#e2d8c2', boneLine: '#b3a685',
  muscle: '#d65a32', muscleSoft: '#e5835f', muscleLine: '#8f3318', fiber: '#f7d2c1',
  tendon: '#f4ebdb', tendonLine: '#c2ad84',
  partner: '#a9a69c', partnerLine: '#7d7a72',
  mark: '#7a2a12', label: '#5b2412',
};

let UID = 'a'; // 描いている図版の識別子（グラデーションの id に使う）
const fx = (n: number) => (Math.round(n * 10) / 10).toString();
const lerp = (a: P, b: P, k: number): P => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

function world(pose: Pose, at: Attach): P { return ap(pose[at.bone], at.p); }

// Catmull-Rom で滑らかな中心線を作る
function smooth(pts: P[], n = 28): P[] {
  if (pts.length === 2) return Array.from({ length: n + 1 }, (_, i) => lerp(pts[0], pts[1], i / n));
  const out: P[] = [];
  const seg = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * seg;
    const k = Math.min(seg - 1, Math.floor(t));
    const u = t - k;
    const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(pts.length - 1, k + 2)];
    const u2 = u * u, u3 = u2 * u;
    out.push({
      x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * u + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
      y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * u + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3),
    });
  }
  return out;
}

function polyLen(p: P[]) { let L = 0; for (let i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]); return L; }

export function muscleLength(m: MuscleDef, pose: Pose): number {
  if (m.kind === 'sheet') return (dist(world(pose, m.a1), world(pose, m.b1)) + dist(world(pose, m.a2), world(pose, m.b2))) / 2;
  return polyLen(smooth(m.path.map((a) => world(pose, a)), 16));
}

const REST = solve({});
const restLen = new Map<string, number>();
function L0(m: MuscleDef) {
  let v = restLen.get(m.id);
  if (v === undefined) { v = muscleLength(m, REST); restLen.set(m.id, v); }
  return v;
}

type Drawn = { svg: string; pts: P[]; origin: P; insertion: P; dirAtIns: P };

function drawSpindle(m: Spindle, pose: Pose, tone: 'main' | 'partner'): Drawn {
  const c = smooth(m.path.map((a) => world(pose, a)));
  const lens = [0];
  for (let i = 1; i < c.length; i++) lens.push(lens[i - 1] + dist(c[i - 1], c[i]));
  const L = lens[lens.length - 1] || 1;
  const k = Math.max(0.7, Math.min(1.75, Math.pow(L0(m) / L, 1.1)));
  const ta = m.tendonA ?? 0.06, tb = m.tendonB ?? 0.08;
  const tw = Math.max(1.6, m.width * 0.14);
  const bias = (m.bulge ?? 0) * 0.22;
  const left: P[] = [], right: P[] = [];
  for (let i = 0; i < c.length; i++) {
    const s = lens[i] / L;
    let w = tw;
    if (s > ta && s < 1 - tb) {
      const u = (s - ta) / (1 - ta - tb);
      w = tw + (m.width * k - tw) * Math.pow(Math.sin(Math.PI * u), 0.72);
    }
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = -ty, ny = tx;
    const hl = w * (0.5 + bias), hr = w * (0.5 - bias);
    left.push({ x: c[i].x + nx * hl, y: c[i].y + ny * hl });
    right.push({ x: c[i].x - nx * hr, y: c[i].y - ny * hr });
  }
  const outline = [...left, ...right.reverse()];
  const d = 'M' + outline.map((p) => `${fx(p.x)} ${fx(p.y)}`).join(' L') + ' Z';
  let svg = '';
  if (tone === 'main') {
    svg += `<path d="${d}" fill="url(#mg-${UID})" stroke="${COL.muscleLine}" stroke-width="0.7" stroke-linejoin="round"/>`;
    // 線維
    for (const fr of [-0.28, 0, 0.28]) {
      const fl: P[] = [];
      for (let i = 0; i < c.length; i++) {
        const s = lens[i] / L;
        if (s < ta * 0.8 || s > 1 - tb * 0.8) continue;
        const L2 = left[i], R2 = outline[outline.length - 1 - i];
        fl.push(lerp(L2, R2, 0.5 + fr));
      }
      if (fl.length > 2) svg += `<path d="M${fl.map((p) => `${fx(p.x)} ${fx(p.y)}`).join(' L')}" fill="none" stroke="${COL.fiber}" stroke-width="0.6" stroke-opacity="0.7"/>`;
    }
    // 腱
    svg += tendonCaps(c, lens, L, ta, tb, tw);
  } else {
    svg += `<path d="${d}" fill="${COL.partner}" fill-opacity="0.42" stroke="${COL.partnerLine}" stroke-width="0.6" stroke-opacity="0.8"/>`;
  }
  const n = c.length - 1;
  return { svg, pts: outline, origin: c[0], insertion: c[n], dirAtIns: { x: c[n - 3].x - c[n].x, y: c[n - 3].y - c[n].y } };
}

function tendonCaps(c: P[], lens: number[], L: number, ta: number, tb: number, tw: number) {
  let s = '';
  const seg = (from: number, to: number) => {
    const pts = c.filter((_, i) => lens[i] / L >= from && lens[i] / L <= to);
    if (pts.length < 2) return '';
    return `<path d="M${pts.map((p) => `${fx(p.x)} ${fx(p.y)}`).join(' L')}" fill="none" stroke="${COL.tendonLine}" stroke-width="${fx(tw + 1.2)}" stroke-linecap="round"/><path d="M${pts.map((p) => `${fx(p.x)} ${fx(p.y)}`).join(' L')}" fill="none" stroke="${COL.tendon}" stroke-width="${fx(tw)}" stroke-linecap="round"/>`;
  };
  if (ta > 0.08) s += seg(0, ta + 0.02);
  if (tb > 0.08) s += seg(1 - tb - 0.02, 1);
  return s;
}

function drawSheet(m: Sheet, pose: Pose, tone: 'main' | 'partner'): Drawn {
  const a1 = world(pose, m.a1), a2 = world(pose, m.a2), b1 = world(pose, m.b1), b2 = world(pose, m.b2);
  const Lnow = (dist(a1, b1) + dist(a2, b2)) / 2;
  const k = Math.max(0.7, Math.min(1.8, Math.pow(L0(m) / Lnow, 1.2)));
  const cen = { x: (a1.x + a2.x + b1.x + b2.x) / 4, y: (a1.y + a2.y + b1.y + b2.y) / 4 };
  const ctrl = (p: P, q: P, amt: number) => {
    const mpt = lerp(p, q, 0.5);
    let ox = mpt.x - cen.x, oy = mpt.y - cen.y;
    const ol = Math.hypot(ox, oy) || 1; ox /= ol; oy /= ol;
    return { x: mpt.x + ox * amt * 2, y: mpt.y + oy * amt * 2 };
  };
  const [e1, eI, e2, eO] = m.bulges;
  const c1 = ctrl(a1, b1, e1 * k), cI = ctrl(b1, b2, eI), c2 = ctrl(b2, a2, e2 * k), cO = ctrl(a2, a1, eO * (0.85 + 0.25 * k));
  const d = `M${fx(a1.x)} ${fx(a1.y)} Q${fx(c1.x)} ${fx(c1.y)} ${fx(b1.x)} ${fx(b1.y)} Q${fx(cI.x)} ${fx(cI.y)} ${fx(b2.x)} ${fx(b2.y)} Q${fx(c2.x)} ${fx(c2.y)} ${fx(a2.x)} ${fx(a2.y)} Q${fx(cO.x)} ${fx(cO.y)} ${fx(a1.x)} ${fx(a1.y)} Z`;
  let svg = '';
  if (tone === 'main') {
    svg += `<path d="${d}" fill="url(#mg-${UID})" stroke="${COL.muscleLine}" stroke-width="0.7" stroke-linejoin="round"/>`;
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const p = lerp(a1, a2, t), q = lerp(b1, b2, t);
      const mc = lerp(lerp(c1, c2, t), lerp(p, q, 0.5), 0.45);
      svg += `<path d="M${fx(p.x)} ${fx(p.y)} Q${fx(mc.x)} ${fx(mc.y)} ${fx(q.x)} ${fx(q.y)}" fill="none" stroke="${COL.fiber}" stroke-width="0.6" stroke-opacity="0.7"/>`;
    }
  } else {
    svg += `<path d="${d}" fill="${COL.partner}" fill-opacity="0.42" stroke="${COL.partnerLine}" stroke-width="0.6" stroke-opacity="0.8"/>`;
  }
  const ins = lerp(b1, b2, 0.5), org = lerp(a1, a2, 0.5);
  return { svg, pts: [a1, a2, b1, b2, c1, c2, cO, cI], origin: org, insertion: ins, dirAtIns: { x: org.x - ins.x, y: org.y - ins.y } };
}

function drawBand(m: Band, pose: Pose): Drawn {
  const c = smooth(m.path.map((a) => world(pose, a)), 10);
  const d = 'M' + c.map((p) => `${fx(p.x)} ${fx(p.y)}`).join(' L');
  const svg = `<path d="${d}" fill="none" stroke="${COL.tendonLine}" stroke-width="${fx(m.width + 1.2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${COL.tendon}" stroke-width="${fx(m.width)}" stroke-linecap="round"/>`;
  return { svg, pts: c, origin: c[0], insertion: c[c.length - 1], dirAtIns: { x: 0, y: 0 } };
}

function drawMuscle(m: MuscleDef, pose: Pose, tone: 'main' | 'partner'): Drawn {
  if (m.kind === 'sheet') return drawSheet(m, pose, tone);
  if (m.kind === 'band') return drawBand(m, pose);
  return drawSpindle(m, pose, tone);
}

// ---- 動き ----
export function cycleLength(mo: Motion) { return mo.keys.reduce((s, k) => s + k.d + (k.hold ?? 0), 0); }
const ease = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
export function anglesAt(mo: Motion, t: number): { a: Angles; cue?: string } {
  const keys = mo.keys;
  const total = cycleLength(mo);
  let x = ((t % total) + total) % total;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const prev = keys[(i + keys.length - 1) % keys.length];
    if (x < k.d) {
      const u = ease(x / k.d);
      const a: Angles = {};
      const ids = new Set([...Object.keys(prev.a), ...Object.keys(k.a)]) as Set<BoneId>;
      for (const id of ids) a[id] = (prev.a[id] ?? 0) + ((k.a[id] ?? 0) - (prev.a[id] ?? 0)) * u;
      return { a, cue: k.cue };
    }
    x -= k.d;
    if (x < (k.hold ?? 0)) return { a: { ...k.a }, cue: k.cue };
    x -= k.hold ?? 0;
  }
  return { a: { ...keys[0].a }, cue: keys[0].cue };
}

// ---- 図版の範囲（全フレームが入る四角） ----
const boxCache = new Map<PlateDef, { x: number; y: number; w: number; h: number }>();
function plateBox(pl: PlateDef) {
  const hit = boxCache.get(pl);
  if (hit) return hit;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const use = (p: P) => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); };
  const T = cycleLength(pl.motion);
  for (let i = 0; i <= 24; i++) {
    const pose = solve(anglesAt(pl.motion, (T * i) / 24).a);
    for (const s of SHAPES) if (pl.show.includes(s.group)) for (const p of shapePoints(s)) use(ap(pose[s.bone], p));
    for (const m of [...pl.muscles, ...(pl.partners ?? [])]) for (const p of drawMuscle(m, pose, 'partner').pts) use(p);
  }
  // 「起始」「停止」の札も入るように広げる
  const u = (x1 - x0 + 44) / 300;
  for (let i = 0; i <= 24; i++) {
    const pose = solve(anglesAt(pl.motion, (T * i) / 24).a);
    const ds = pl.muscles.map((m) => drawMuscle(m, pose, 'partner'));
    const main = ds.filter((_, j) => pl.muscles[j].kind !== 'band');
    if (!main.length) continue;
    const [oi, ii] = pl.labelIdx ?? [-1, -1];
    const o = (oi >= 0 ? ds[oi] : main[0]).origin, ins = (ii >= 0 ? ds[ii] : main[main.length - 1]).insertion;
    for (const [p, off] of [[o, pl.labels?.origin ?? { x: 30, y: -14 }], [ins, pl.labels?.insertion ?? { x: 30, y: 14 }]] as [P, P][]) {
      const cx = p.x + off.x * u, cy = p.y + off.y * u;
      use({ x: cx - 18 * u, y: cy - 10 * u }); use({ x: cx + 18 * u, y: cy + 10 * u });
    }
  }
  const pad = pl.pad ?? 22;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  // 縦横比を 0.8〜1.25 に
  let w = x1 - x0, h = y1 - y0;
  if (w / h < 0.8) { const nw = h * 0.8; x0 -= (nw - w) / 2; w = nw; }
  if (w / h > 1.25) { const nh = w / 1.25; y0 -= (nh - h) / 2; h = nh; }
  const b = { x: x0, y: y0, w, h };
  boxCache.set(pl, b);
  return b;
}

export type Frame = { viewBox: string; body: string; cue?: string; shortening: boolean | null };

/** 1コマを描く。prevLen は前のコマの主役の長さ（縮んでいるかの判定に使う） */
export function renderPlate(pl: PlateDef, t: number, opt: { partners?: boolean; labels?: boolean; prevLen?: number; uid?: string } = {}): Frame & { len: number } {
  const uid = opt.uid ?? 'a';
  UID = uid;
  const { a, cue } = anglesAt(pl.motion, t);
  const pose = solve(a);
  const box = plateBox(pl);
  const u = box.w / 300; // 文字や線の太さの基準
  let s = `<defs><linearGradient id="mg-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COL.muscleSoft}"/><stop offset="1" stop-color="${COL.muscle}"/></linearGradient>`;
  s += `<marker id="pull-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 L8 5 L1 9" fill="none" stroke="${COL.mark}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
  // 骨
  const boneSvg = (faint: boolean) => {
    let g = '';
    for (const sh of SHAPES) {
      const on = pl.show.includes(sh.group);
      const fa = pl.faint?.includes(sh.group);
      if (faint ? !fa || on : !on) continue;
      const m = pose[sh.bone];
      const fill = sh.fill === 'none' ? 'none' : sh.fill === 'dark' ? COL.boneDark : COL.bone;
      const stroke = sh.detail ? `stroke="${COL.boneLine}" stroke-width="${fx(0.6 * u)}" stroke-opacity="0.8"` : `stroke="${COL.boneLine}" stroke-width="${fx(0.75 * u)}"`;
      const tr = `transform="matrix(${m.map((v) => (Math.round(v * 10000) / 10000).toString()).join(' ')})"`;
      g += sh.kind === 'circle'
        ? `<circle cx="${sh.c.x}" cy="${sh.c.y}" r="${sh.r}" fill="${fill}" ${stroke} ${tr}/>`
        : `<path d="${sh.d}" fill="${fill}" ${stroke} stroke-linejoin="round" ${tr}/>`;
    }
    return g;
  };
  s += `<g opacity="0.32">${boneSvg(true)}</g>`;
  s += boneSvg(false);
  // 反対の働きの筋肉
  if (opt.partners !== false) for (const m of pl.partners ?? []) s += drawMuscle(m, pose, 'partner').svg;
  // 主役
  let len = 0;
  const drawn: Drawn[] = [];
  for (const m of pl.muscles) {
    const d = drawMuscle(m, pose, 'main');
    drawn.push(d); s += d.svg;
    if (m.kind !== 'band') len += muscleLength(m, pose);
  }
  const shortening = opt.prevLen === undefined ? null : Math.abs(len - opt.prevLen) < 0.02 ? null : len < opt.prevLen;
  // 引っぱる向きの矢印（縮んでいるときだけ）
  if (shortening) {
    const main = drawn.find((_, i) => pl.muscles[i].kind !== 'band');
    if (main) {
      const dl = Math.hypot(main.dirAtIns.x, main.dirAtIns.y) || 1;
      const dx = main.dirAtIns.x / dl, dy = main.dirAtIns.y / dl;
      const st = { x: main.insertion.x + dx * 10 * u, y: main.insertion.y + dy * 10 * u };
      const en = { x: st.x + dx * 30 * u, y: st.y + dy * 30 * u };
      const ox = -dy * 14 * u, oy = dx * 14 * u;
      s += `<line x1="${fx(st.x + ox)}" y1="${fx(st.y + oy)}" x2="${fx(en.x + ox)}" y2="${fx(en.y + oy)}" stroke="${COL.mark}" stroke-width="${fx(1.4 * u)}" stroke-linecap="round" marker-end="url(#pull-${uid})"/>`;
    }
  }
  // 起始・停止
  if (opt.labels !== false) {
    const fs = 11 * u;
    const mark = (p: P, text: string, off: P) => {
      const tx = p.x + off.x * u, ty = p.y + off.y * u;
      const w = fs * text.length * 1.02 + fs * 0.8;
      return `<circle cx="${fx(p.x)}" cy="${fx(p.y)}" r="${fx(3.2 * u)}" fill="#ffffff" stroke="${COL.mark}" stroke-width="${fx(1.4 * u)}"/>`
        + `<line x1="${fx(p.x)}" y1="${fx(p.y)}" x2="${fx(tx)}" y2="${fx(ty)}" stroke="${COL.mark}" stroke-width="${fx(0.6 * u)}" stroke-opacity="0.7"/>`
        + `<rect x="${fx(tx - w / 2)}" y="${fx(ty - fs * 0.85)}" width="${fx(w)}" height="${fx(fs * 1.5)}" rx="${fx(fs * 0.4)}" fill="#ffffff" fill-opacity="0.92" stroke="${COL.mark}" stroke-width="${fx(0.5 * u)}" stroke-opacity="0.5"/>`
        + `<text x="${fx(tx)}" y="${fx(ty + fs * 0.32)}" text-anchor="middle" font-size="${fx(fs)}" font-weight="700" fill="${COL.label}">${text}</text>`;
    };
    const main = drawn.filter((_, i) => pl.muscles[i].kind !== 'band');
    if (main.length) {
      const [oi, ii] = pl.labelIdx ?? [-1, -1];
      const o = (oi >= 0 ? drawn[oi] : main[0]).origin, ins = (ii >= 0 ? drawn[ii] : main[main.length - 1]).insertion;
      s += mark(o, '起始', pl.labels?.origin ?? { x: 30, y: -14 });
      s += mark(ins, '停止', pl.labels?.insertion ?? { x: 30, y: 14 });
    }
  }
  return { viewBox: `${fx(box.x)} ${fx(box.y)} ${fx(box.w)} ${fx(box.h)}`, body: s, cue, shortening, len };
}

/** 静止画（一覧・印刷用） */
export function plateSvg(pl: PlateDef, t = 0) {
  const r = renderPlate(pl, t, { labels: false });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r.viewBox}">${r.body}</svg>`;
}
