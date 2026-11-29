// からだ図鑑：骨を関節で動かし、筋肉を「起始〜停止」の間に描く（SVG の文字列を作る）
import { BONES, SHAPES, shapePoints, type Angles, type BoneDef, type BoneId, type Group, type P, type Shape, type View } from './skeleton';
import { COR_BACK, COR_BONES, COR_FRONT } from './coronal';

// ---- 行列（SVG の matrix(a b c d e f) と同じ並び） ----
type M = [number, number, number, number, number, number];
const I: M = [1, 0, 0, 1, 0, 0];
const MIRROR: M = [-1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const rotAbout = (deg: number, c: P): M => {
  const r = (deg * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r);
  return [co, si, -si, co, c.x - co * c.x + si * c.y, c.y - si * c.x - co * c.y];
};
/** 骨の向き u に沿って k 倍（見かけの長さ）。中心は c */
const scaleAlong = (k: number, u: P, c: P): M => {
  const l = Math.hypot(u.x, u.y) || 1, ux = u.x / l, uy = u.y / l;
  const a = 1 + (k - 1) * ux * ux, b = (k - 1) * ux * uy, d = 1 + (k - 1) * uy * uy;
  return [a, b, b, d, c.x - a * c.x - b * c.y, c.y - b * c.x - d * c.y];
};
const ap = (m: M, p: P): P => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] });

export type Pose = Record<BoneId, M>;
const SKEL: Record<View, { bones: BoneDef[]; shapes: Shape[] }> = {
  side: { bones: BONES, shapes: SHAPES },
  front: { bones: COR_BONES, shapes: COR_FRONT },
  back: { bones: COR_BONES, shapes: COR_BACK },
};

/** 角度（と見かけの長さ）から各骨の行列を計算。後ろからの図は左右を反転する */
export function solve(a: Angles, view: View = 'side', sc: Record<string, number> = {}): Pose {
  const rigid: Record<string, M> = {};
  const out = {} as Pose;
  const base = view === 'back' ? MIRROR : I;
  for (const b of SKEL[view].bones) {
    let parent = base;
    if (b.parent) {
      // 親が縮んでいても、子の関節の位置だけは縮んだ先に合わせる（子の形は縮めない）
      const pr = rigid[b.parent], pd = out[b.parent];
      const want = ap(pd, b.pivot), got = ap(pr, b.pivot);
      parent = mul([1, 0, 0, 1, want.x - got.x, want.y - got.y], pr);
    }
    const deg = b.follow ? (a[b.follow.bone] ?? 0) * b.follow.k : (a[b.id] ?? 0);
    const g = mul(parent, rotAbout(deg, b.pivot));
    rigid[b.id] = g;
    const k = sc[b.id];
    out[b.id] = k !== undefined && k !== 1 && b.axis ? mul(g, scaleAlong(k, b.axis, b.pivot)) : g;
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

export type Motion = { keys: { a: Angles; s?: Record<string, number>; d: number; hold?: number; cue?: string }[] };

export type PlateDef = {
  view?: View; // 見る向き（ふだんは横から）
  arc?: { bone: BoneId; ref: P; r?: number }; // 関節の角度を弧と数字で見せる（ref＝動く骨の先の点）
  muscles: MuscleDef[]; // 主役（赤）
  partners?: MuscleDef[]; // 反対の働きをする筋肉（灰色・表示の切り替えあり）
  show: readonly Group[]; faint?: readonly Group[];
  motion: Motion;
  labels?: { origin?: P; insertion?: P }; // 「起始」「停止」の文字の位置の調整（画面上でのずれ）
  labelIdx?: [number, number]; // 起始・停止の印をつける筋肉（muscles の何番目か。ふだんは最初と最後）
  pad?: number;
  focus?: { x0: number; y0: number; x1: number; y1: number }; // 見せる範囲を決める（前から見た座標。後ろからの図は左右反転）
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

const restLen = new Map<string, number>();
let VIEW: View = 'side';
function L0(m: MuscleDef) {
  const key = VIEW + ':' + m.id;
  let v = restLen.get(key);
  if (v === undefined) { v = muscleLength(m, solve({}, VIEW)); restLen.set(key, v); }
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
export function anglesAt(mo: Motion, t: number): { a: Angles; s: Record<string, number>; cue?: string } {
  const keys = mo.keys;
  const total = cycleLength(mo);
  let x = ((t % total) + total) % total;
  const mix = (p: Record<string, number> | undefined, q: Record<string, number> | undefined, u: number, def: number) => {
    const o: Record<string, number> = {};
    for (const id of new Set([...Object.keys(p ?? {}), ...Object.keys(q ?? {})])) o[id] = (p?.[id] ?? def) + ((q?.[id] ?? def) - (p?.[id] ?? def)) * u;
    return o;
  };
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const prev = keys[(i + keys.length - 1) % keys.length];
    if (x < k.d) {
      const u = ease(x / k.d);
      return { a: mix(prev.a, k.a, u, 0), s: mix(prev.s, k.s, u, 1), cue: k.cue };
    }
    x -= k.d;
    if (x < (k.hold ?? 0)) return { a: { ...k.a }, s: { ...(k.s ?? {}) }, cue: k.cue };
    x -= k.hold ?? 0;
  }
  return { a: { ...keys[0].a }, s: { ...(keys[0].s ?? {}) }, cue: keys[0].cue };
}

// ---- 図版の範囲（全フレームが入る四角） ----
const shapesOf = (v: View) => SKEL[v].shapes.filter((s) => !s.only || s.only === v);
const boxCache = new Map<PlateDef, { x: number; y: number; w: number; h: number }>();
function plateBox(pl: PlateDef) {
  VIEW = pl.view ?? 'side';
  const hit = boxCache.get(pl);
  if (hit) return hit;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const use = (p: P) => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); };
  const T = cycleLength(pl.motion);
  for (let i = 0; i <= 24; i++) {
    const st = anglesAt(pl.motion, (T * i) / 24);
    const pose = solve(st.a, VIEW, st.s);
    for (const s of shapesOf(VIEW)) if (pl.show.includes(s.group)) for (const p of shapePoints(s)) use(ap(pose[s.bone], p));
    for (const m of [...pl.muscles, ...(pl.partners ?? [])]) for (const p of drawMuscle(m, pose, 'partner').pts) use(p);
  }
  if (pl.focus) {
    const f = pl.focus;
    if (VIEW === 'back') { x0 = -f.x1; x1 = -f.x0; } else { x0 = f.x0; x1 = f.x1; }
    y0 = f.y0; y1 = f.y1;
  }
  // 「起始」「停止」の札も入るように広げる
  const u = (x1 - x0 + 44) / 300;
  for (let i = 0; i <= 24; i++) {
    const st = anglesAt(pl.motion, (T * i) / 24);
    const pose = solve(st.a, VIEW, st.s);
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
  const box = plateBox(pl);
  VIEW = pl.view ?? 'side';
  const { a, s: sc, cue } = anglesAt(pl.motion, t);
  const pose = solve(a, VIEW, sc);
  const u = box.w / 300; // 文字や線の太さの基準
  let s = `<defs><linearGradient id="mg-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COL.muscleSoft}"/><stop offset="1" stop-color="${COL.muscle}"/></linearGradient>`;
  s += `<marker id="pull-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 L8 5 L1 9" fill="none" stroke="${COL.mark}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
  // 骨
  const boneSvg = (faint: boolean) => {
    let g = '';
    for (const sh of shapesOf(VIEW)) {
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
  // 関節の角度（弧と数字）
  if (pl.arc) {
    const bone = SKEL[VIEW].bones.find((b) => b.id === pl.arc!.bone);
    if (bone) {
      const k0 = pl.motion.keys[0];
      const pose0 = solve(k0.a, VIEW, k0.s ?? {});
      const c = ap(pose[bone.id], bone.pivot);
      const c0 = ap(pose0[bone.id], bone.pivot);
      const p0 = ap(pose0[bone.id], pl.arc.ref), p1 = ap(pose[bone.id], pl.arc.ref);
      const v0 = { x: p0.x - c0.x, y: p0.y - c0.y }, v1 = { x: p1.x - c.x, y: p1.y - c.y };
      const l0 = Math.hypot(v0.x, v0.y) || 1, l1 = Math.hypot(v1.x, v1.y) || 1;
      const deg = (Math.acos(Math.max(-1, Math.min(1, (v0.x * v1.x + v0.y * v1.y) / (l0 * l1)))) * 180) / Math.PI;
      const r = (pl.arc.r ?? 46) * u;
      const s0 = { x: c.x + (v0.x / l0) * r, y: c.y + (v0.y / l0) * r }, s1 = { x: c.x + (v1.x / l1) * r, y: c.y + (v1.y / l1) * r };
      const cross = v0.x * v1.y - v0.y * v1.x;
      const big = 0, sweep = cross > 0 ? 1 : 0;
      const ar = `M${fx(s0.x)} ${fx(s0.y)} A${fx(r)} ${fx(r)} 0 ${big} ${sweep} ${fx(s1.x)} ${fx(s1.y)}`;
      s += `<line x1="${fx(c.x)}" y1="${fx(c.y)}" x2="${fx(c.x + (v0.x / l0) * r * 1.5)}" y2="${fx(c.y + (v0.y / l0) * r * 1.5)}" stroke="#9c7a3c" stroke-width="${fx(1.1 * u)}" stroke-dasharray="${fx(4 * u)} ${fx(3 * u)}"/>`;
      if (deg >= 1) {
        s += `<path d="M${fx(c.x)} ${fx(c.y)} L${ar.slice(1)} Z" fill="#d6a23e" fill-opacity="0.18" stroke="none"/><path d="${ar}" fill="none" stroke="#b8914a" stroke-width="${fx(2.2 * u)}" stroke-linecap="round"/>`;
        let bx = v0.x / l0 + v1.x / l1, by = v0.y / l0 + v1.y / l1;
        const bl = Math.hypot(bx, by);
        if (bl < 0.2) { bx = -v0.y / l0 * (sweep ? -1 : 1); by = v0.x / l0 * (sweep ? -1 : 1); } else { bx /= bl; by /= bl; }
        const tx = c.x + bx * (r + 18 * u), ty = c.y + by * (r + 18 * u);
        const fs = 15 * u;
        s += `<rect x="${fx(tx - fs * 1.5)}" y="${fx(ty - fs * 0.85)}" width="${fx(fs * 3)}" height="${fx(fs * 1.5)}" rx="${fx(fs * 0.5)}" fill="#ffffff" fill-opacity="0.9"/><text x="${fx(tx)}" y="${fx(ty + fs * 0.35)}" text-anchor="middle" font-size="${fx(fs)}" font-weight="700" fill="#7a5a1f">${Math.round(deg)}°</text>`;
      }
      s += `<circle cx="${fx(c.x)}" cy="${fx(c.y)}" r="${fx(3 * u)}" fill="#b8914a"/>`;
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
