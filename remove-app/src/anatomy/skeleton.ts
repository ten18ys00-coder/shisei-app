// からだ図鑑：横から見た全身の骨格（右を向いた人。オリジナルの図）
// 座標は「立った姿勢」での位置（身長およそ800）。x＋が体の前、y＋が下。
// 骨は関節（pivot）のまわりに回る。角度は度で、画面上の時計回りが＋。
//   股関節：－で太ももが前に上がる（屈曲）／＋で後ろへ（伸展）
//   ひざ：＋で曲がる　足首：＋でつま先が下がる（底屈）　ひじ：－で曲がる
//   体幹・首・頭：＋で前に倒れる（屈曲）　肩甲帯：＋で肩が上がる　骨盤：＋で前に傾く

export type P = { x: number; y: number };
export type View = 'side' | 'front' | 'back';
export type BoneId = string;
export type Angles = Record<string, number>;

/** axis：骨の向き（見かけの長さを縮めるときの方向） */
export type BoneDef = { id: BoneId; parent: BoneId | null; pivot: P; follow?: { bone: BoneId; k: number }; axis?: P };

export const BONES: BoneDef[] = [
  { id: 'pelvis', parent: null, pivot: { x: 0, y: 392 } },
  { id: 'lumbar', parent: 'pelvis', pivot: { x: -31, y: 347 } },
  { id: 'thorax', parent: 'lumbar', pivot: { x: -29, y: 278 } },
  { id: 'neck', parent: 'thorax', pivot: { x: -22, y: 149 } },
  { id: 'head', parent: 'neck', pivot: { x: -12, y: 82 } },
  { id: 'girdle', parent: 'thorax', pivot: { x: 34, y: 154 } },
  { id: 'humerus', parent: 'girdle', pivot: { x: -6, y: 168 }, axis: { x: 0.02, y: 1 } },
  { id: 'forearm', parent: 'humerus', pivot: { x: -4, y: 300 }, axis: { x: 0.03, y: 1 } },
  { id: 'hand', parent: 'forearm', pivot: { x: -1, y: 398 } },
  { id: 'fingers', parent: 'hand', pivot: { x: 4, y: 440 } },
  { id: 'hTwist', parent: 'humerus', pivot: { x: -6, y: 168 } },
  { id: 'femur', parent: 'pelvis', pivot: { x: 0, y: 392 }, axis: { x: 0.03, y: 1 } },
  { id: 'tibia', parent: 'femur', pivot: { x: 6, y: 574 } },
  { id: 'patella', parent: 'femur', pivot: { x: 6, y: 574 }, follow: { bone: 'tibia', k: 0.55 } },
  { id: 'foot', parent: 'tibia', pivot: { x: 4, y: 762 } },
  { id: 'toes', parent: 'foot', pivot: { x: 66, y: 796 } },
  { id: 'belly', parent: 'pelvis', pivot: { x: -30, y: 470 } },
  { id: 'dia', parent: 'thorax', pivot: { x: -600, y: 250 } },
];

/** 骨のまとまり（図版ごとに「はっきり」「うすく」「出さない」を選ぶ） */
export type Group = 'skull' | 'cspine' | 'tspine' | 'lspine' | 'ribs' | 'pelvis' | 'girdle' | 'arm' | 'thigh' | 'shin' | 'foot'
  | 'girdleR' | 'girdleL' | 'armR' | 'armL' | 'thighR' | 'thighL' | 'shinR' | 'shinL' | 'footR' | 'footL';

type ShapeBase = { bone: BoneId; group: Group; fill?: 'bone' | 'dark' | 'none'; detail?: boolean; only?: 'front' | 'back' };
export type Shape = (ShapeBase & { kind: 'path'; d: string }) | (ShapeBase & { kind: 'circle'; c: P; r: number });

// ---- 背骨（椎骨の中心。上から） ----
type Vert = { c: P; bone: BoneId; group: Group; w: number; h: number; sp: number; spAng: number };
const V = (x: number, y: number, bone: BoneId, group: Group, w: number, h: number, sp: number, spAng: number): Vert => ({ c: { x, y }, bone, group, w, h, sp, spAng });
const VERTS: Vert[] = [
  V(-12, 86, 'neck', 'cspine', 11, 7, 6, 8), V(-11, 96, 'neck', 'cspine', 11, 7.5, 9, 10), V(-10, 106, 'neck', 'cspine', 11, 7.5, 7, 12),
  V(-11, 116, 'neck', 'cspine', 12, 7.5, 7, 14), V(-13, 126, 'neck', 'cspine', 12, 7.5, 8, 18), V(-16, 135, 'neck', 'cspine', 13, 7.5, 10, 22),
  V(-20, 144, 'neck', 'cspine', 13, 7.5, 14, 22),
  V(-24, 153, 'thorax', 'tspine', 13, 8, 14, 30), V(-28, 163, 'thorax', 'tspine', 14, 8.5, 14, 36), V(-32, 173, 'thorax', 'tspine', 14, 9, 14, 40),
  V(-35, 184, 'thorax', 'tspine', 15, 9, 14, 44), V(-37, 195, 'thorax', 'tspine', 15, 9.5, 14, 48), V(-38, 206, 'thorax', 'tspine', 16, 9.5, 14, 50),
  V(-38, 217, 'thorax', 'tspine', 16, 9.5, 14, 50), V(-37, 228, 'thorax', 'tspine', 16, 10, 14, 46), V(-36, 239, 'thorax', 'tspine', 17, 10, 13, 40),
  V(-34, 250, 'thorax', 'tspine', 17, 10, 13, 32), V(-32, 261, 'thorax', 'tspine', 18, 10.5, 13, 24), V(-30, 272, 'thorax', 'tspine', 18, 10.5, 13, 18),
  V(-28, 285, 'lumbar', 'lspine', 20, 12, 14, 8), V(-26, 299, 'lumbar', 'lspine', 21, 12, 15, 4), V(-25, 313, 'lumbar', 'lspine', 22, 12.5, 15, 0),
  V(-26, 327, 'lumbar', 'lspine', 22, 12.5, 15, -4), V(-29, 341, 'lumbar', 'lspine', 22, 12, 13, -10),
];

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

/** 角を丸めた多角形 */
function roundPoly(q: P[], r: number) {
  const n = q.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const c = q[i], a = q[(i + n - 1) % n], b = q[(i + 1) % n];
    const la = Math.hypot(a.x - c.x, a.y - c.y), lb = Math.hypot(b.x - c.x, b.y - c.y);
    const p1 = { x: c.x + ((a.x - c.x) / la) * r, y: c.y + ((a.y - c.y) / la) * r };
    const p2 = { x: c.x + ((b.x - c.x) / lb) * r, y: c.y + ((b.y - c.y) / lb) * r };
    d += `${i ? 'L' : 'M'}${f1(p1.x)} ${f1(p1.y)} Q${f1(c.x)} ${f1(c.y)} ${f1(p2.x)} ${f1(p2.y)} `;
  }
  return d + 'Z';
}

function vertShapes(): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < VERTS.length; i++) {
    const v = VERTS[i];
    const prev = VERTS[Math.max(0, i - 1)].c;
    const next = VERTS[Math.min(VERTS.length - 1, i + 1)].c;
    // 背骨に沿った向き（下向き）
    let tx = next.x - prev.x, ty = next.y - prev.y;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty, ny = -tx; // 体の前（＋x 側）を向く法線
    const hw = v.w / 2, hh = v.h / 2;
    const pt = (a: number, b: number) => ({ x: v.c.x + nx * a + tx * b, y: v.c.y + ny * a + ty * b });
    // 椎体（角の丸い四角）
    const q = [pt(hw, -hh), pt(hw, hh), pt(-hw, hh), pt(-hw, -hh)];
    out.push({ kind: 'path', bone: v.bone, group: v.group, d: roundPoly(q, 2.4) });
    // 棘突起（後ろに出て、下向きに傾く突起）
    const a = (v.spAng * Math.PI) / 180;
    const bx = -nx, by = -ny;
    const dx = bx * Math.cos(a) + tx * Math.sin(a), dy = by * Math.cos(a) + ty * Math.sin(a);
    const base1 = pt(-hw + 1, -hh * 0.6), base2 = pt(-hw + 1, hh * 0.6);
    const len = v.sp + 4;
    const mx = (base1.x + base2.x) / 2, my = (base1.y + base2.y) / 2;
    const tip = { x: mx + dx * len, y: my + dy * len };
    const px = -dy * 1.7, py = dx * 1.7;
    out.push({ kind: 'path', bone: v.bone, group: v.group, d: `M${f1(base1.x)} ${f1(base1.y)} L${f1(tip.x + px)} ${f1(tip.y + py)} Q${f1(tip.x + dx * 2.2)} ${f1(tip.y + dy * 2.2)} ${f1(tip.x - px)} ${f1(tip.y - py)} L${f1(base2.x)} ${f1(base2.y)} Z` });
  }
  return out;
}

function ribShapes(): Shape[] {
  const s: Shape[] = [];
  for (let i = 0; i < 8; i++) {
    const y0 = 162 + i * 13.5;
    const sx = -46 + Math.min(i, 4) * -1.2;
    const ex = 40 - i * 3.2, ey = 178 + i * 11.5;
    s.push({ kind: 'path', bone: 'thorax', group: 'ribs', fill: 'none', detail: true, d: `M${f1(sx)} ${f1(y0)} Q${f1(-14)} ${f1(y0 - 14)} ${f1((sx + ex) / 2 + 8)} ${f1(y0 + 2)} Q${f1(ex - 6)} ${f1(ey - 8)} ${f1(ex)} ${f1(ey)}` });
  }
  return s;
}

export const SHAPES: Shape[] = [
  // ---- 肩甲骨（胸の奥）----
  { kind: 'path', bone: 'girdle', group: 'girdle', d: 'M-8 146 L-2 150 C-2 158 0 164 -2 172 C-10 196 -26 222 -38 240 C-44 236 -46 228 -46 220 C-46 196 -46 176 -44 160 C-34 152 -20 146 -8 146 Z' },
  { kind: 'path', bone: 'girdle', group: 'girdle', fill: 'none', detail: true, d: 'M-40 162 C-30 158 -18 154 -8 150' },
  // ---- 胸郭 ----
  { kind: 'path', bone: 'thorax', group: 'ribs', d: 'M-26 152 C-10 149 20 149 36 156 L44 196 L48 240 C40 262 24 282 2 290 C-14 292 -30 288 -42 282 C-54 260 -58 220 -54 190 C-50 168 -40 156 -26 152 Z' },
  ...ribShapes(),
  { kind: 'path', bone: 'thorax', group: 'ribs', d: 'M34 155 L42 155 L50 238 L46 250 L42 240 Z', fill: 'dark' },
  // ---- 背骨 ----
  ...vertShapes(),
  // ---- 仙骨・骨盤 ----
  { kind: 'path', bone: 'pelvis', group: 'pelvis', d: 'M-44 342 C-40 326 -22 316 0 316 C18 316 30 326 35 344 L33 352 C30 356 30 360 32 364 C28 372 24 378 22 384 C28 390 32 396 32 402 C32 410 26 414 18 412 C8 410 0 414 -8 420 C-14 426 -22 426 -24 418 C-26 408 -24 400 -26 392 C-30 382 -40 376 -40 366 C-40 356 -46 350 -44 342 Z' },
  { kind: 'path', bone: 'pelvis', group: 'pelvis', d: 'M-20 348 L-43 351 C-47 372 -55 392 -58 408 L-53 418 C-46 410 -32 398 -24 378 Z', fill: 'dark' },
  { kind: 'path', bone: 'pelvis', group: 'pelvis', fill: 'none', detail: true, d: 'M-36 336 C-24 326 -4 324 14 330' },
  { kind: 'path', bone: 'pelvis', group: 'pelvis', d: 'M8 404 C12 398 22 400 22 406 C22 412 12 412 8 404 Z', fill: 'none', detail: true },
  { kind: 'circle', bone: 'pelvis', group: 'pelvis', c: { x: 0, y: 392 }, r: 15.5, fill: 'dark' },
  // ---- 頭蓋骨 ----
  { kind: 'path', bone: 'head', group: 'skull', d: 'M44 36 C44 12 24 -1 -2 0 C-30 1 -52 20 -54 46 C-55 60 -50 72 -42 77 C-30 80 -14 80 -6 76 L8 72 L20 70 L34 76 L44 78 L48 66 L50 52 L46 46 Z' },
  { kind: 'path', bone: 'head', group: 'skull', d: 'M44 80 L42 96 C40 102 30 104 20 102 L4 98 C-2 96 -4 90 -4 84 L-4 68 L2 68 L4 84 C6 90 12 92 22 92 L40 88 Z' },
  { kind: 'path', bone: 'head', group: 'skull', d: 'M-14 76 C-12 84 -8 90 -4 82 L-6 76 Z', fill: 'dark' },
  { kind: 'circle', bone: 'head', group: 'skull', c: { x: 27, y: 44 }, r: 9, fill: 'dark' },
  { kind: 'path', bone: 'head', group: 'skull', fill: 'none', detail: true, d: 'M26 60 C16 58 6 60 -2 62' },
  // ---- 鎖骨 ----
  { kind: 'path', bone: 'girdle', group: 'girdle', d: 'M38 152 C26 150 14 154 4 150 C-2 148 -6 146 -10 146 L-10 151 C-4 152 2 154 6 156 C16 158 28 156 38 158 Z' },
  { kind: 'path', bone: 'girdle', group: 'girdle', d: 'M-2 156 C6 154 14 156 16 162 C14 164 10 162 6 162 L-1 164 Z' },
  // ---- 太もも・すね・足 ----
  { kind: 'path', bone: 'femur', group: 'thigh', d: 'M-16 392 C-20 398 -18 410 -10 414 L-9 420 C-6 470 -2 520 -4 548 C-14 554 -16 572 -8 580 C0 586 14 586 22 578 C28 570 26 556 16 548 C14 520 10 470 8 418 C10 410 8 402 2 398 Z' },
  { kind: 'circle', bone: 'femur', group: 'thigh', c: { x: 0, y: 392 }, r: 13 },
  { kind: 'path', bone: 'femur', group: 'thigh', d: 'M-9 414 C-14 416 -14 424 -9 426 Z', fill: 'dark' },
  { kind: 'path', bone: 'tibia', group: 'shin', d: 'M-10 584 L22 584 C26 590 24 598 20 604 C16 640 14 700 14 740 C16 752 14 764 8 768 L-2 768 C-4 760 -4 748 -2 740 C-4 700 -4 640 -6 606 C-12 600 -12 590 -10 584 Z' },
  { kind: 'path', bone: 'tibia', group: 'shin', d: 'M-14 592 C-8 590 -6 596 -8 602 C-10 660 -8 720 -4 750 C0 760 0 772 -6 776 C-12 772 -12 760 -10 750 C-14 720 -16 660 -14 604 Z', fill: 'dark' },
  { kind: 'path', bone: 'patella', group: 'thigh', d: 'M20 554 C30 556 32 572 26 580 C20 582 16 572 18 560 Z' },
  { kind: 'path', bone: 'foot', group: 'foot', d: 'M-6 758 C6 752 18 760 24 768 C40 774 56 782 68 788 L70 800 L64 800 C50 794 30 790 14 792 C2 794 -10 800 -20 800 C-28 800 -30 790 -26 782 C-22 772 -14 764 -6 758 Z' },
  { kind: 'path', bone: 'toes', group: 'foot', d: 'M64 787 L84 792 C90 794 90 800 84 800 L64 800 Z' },
  { kind: 'path', bone: 'foot', group: 'foot', fill: 'none', detail: true, d: 'M-8 776 C0 772 8 774 14 780 M30 776 L64 790' },
  // ---- 腕 ----
  { kind: 'path', bone: 'humerus', group: 'arm', d: 'M-14 176 C-10 220 -10 260 -12 286 C-16 292 -14 302 -6 306 C2 308 10 302 10 294 C6 286 4 260 2 220 C2 200 4 186 4 178 Z' },
  { kind: 'circle', bone: 'humerus', group: 'arm', c: { x: -6, y: 168 }, r: 12 },
  { kind: 'path', bone: 'forearm', group: 'arm', d: 'M-16 290 C-10 288 -6 292 -6 300 C-6 330 -6 370 -4 396 L-10 398 C-12 370 -12 330 -12 306 C-18 302 -20 294 -16 290 Z', fill: 'dark' },
  { kind: 'path', bone: 'forearm', group: 'arm', d: 'M0 302 C6 302 8 308 6 314 C6 340 8 370 10 392 C10 400 2 402 -2 398 C0 372 0 340 0 316 C-2 310 -4 304 0 302 Z' },
  { kind: 'path', bone: 'hand', group: 'arm', d: 'M-8 398 L10 398 C14 410 15 426 13 442 L-9 442 C-11 428 -12 412 -8 398 Z' },
  { kind: 'path', bone: 'fingers', group: 'arm', d: 'M-9 440 L13 440 C13 452 10 466 3 472 C-3 470 -7 460 -9 450 Z' },
  { kind: 'path', bone: 'fingers', group: 'arm', fill: 'none', detail: true, d: 'M-2 444 L-1 466 M5 444 L5 468' },
  { kind: 'path', bone: 'hand', group: 'arm', d: 'M10 404 C18 410 22 422 20 432 C18 434 14 432 12 426 Z', fill: 'dark' },
];

/** 図形の座標（範囲の計算に使う） */
export function shapePoints(s: Shape): P[] {
  if (s.kind === 'circle') return [{ x: s.c.x - s.r, y: s.c.y - s.r }, { x: s.c.x + s.r, y: s.c.y + s.r }];
  const n = s.d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const pts: P[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push({ x: n[i], y: n[i + 1] });
  return pts;
}
