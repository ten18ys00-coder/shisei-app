// からだ図鑑：前から・後ろから見た全身の骨格（オリジナルの図）
// 座標は「前から見た」立った姿勢（身長およそ800）。体の右側（R）は画面の左（x がマイナス）。
// 後ろから見るときは描くときに左右を反転する（本人の右側が画面の右に来る）。
// 角度は画面上の時計回りが＋（前から見た座標で）。
//   右腕：＋で外へ開く（外転）　右脚：＋で外へ開く（外転）　体幹・首：－で右へ倒れる（右側屈）
//   肩甲帯（girdleR）：＋で肩が上がる　肩甲骨（scapR）：＋で上方回旋　手（handR）：＋で小指側へ（尺屈）
//   橈骨（radiusR）：＋で内側へ交差（回内）　足（footR）：＋で足裏が内を向く（内がえし）
import type { BoneDef, Group, P, Shape } from './skeleton';

const B = (id: string, parent: string | null, x: number, y: number, axis?: P): BoneDef => ({ id, parent, pivot: { x, y }, axis });

const RIGHT_BONES: BoneDef[] = [
  B('girdleR', 'thorax', -10, 152),
  B('protR', 'girdleR', -58, 1200), // 肩甲骨を外へすべらせる（－で外へ＝前に押し出す）
  B('scapR', 'protR', -58, 172),
  B('humerusR', 'scapR', -72, 170, { x: -0.08, y: 1 }),
  B('hTwistR', 'humerusR', -72, 170),
  B('ulnaR', 'humerusR', -82, 300, { x: -0.04, y: 1 }),
  B('radiusR', 'ulnaR', -94, 306, { x: -0.04, y: 1 }),
  { id: 'rTwistR', parent: 'radiusR', pivot: { x: -94, y: 306 }, follow: { bone: 'radiusR', k: -3 } }, // 回外筋が橈骨を巻く様子の代わり
  B('handR', 'radiusR', -92, 400, { x: 0, y: 1 }),
  B('femurR', 'pelvis', -40, 392, { x: 0.077, y: 0.997 }),
  { id: 'fTwistR', parent: 'femurR', pivot: { x: -40, y: 392 }, follow: { bone: 'tibiaR', k: -0.8 } }, // 大転子のねじれ（上から引く筋肉用）
  { id: 'fTwist2R', parent: 'femurR', pivot: { x: -40, y: 392 }, follow: { bone: 'tibiaR', k: 0.8 } }, // 同（下から引く筋肉用）
  B('patellaR', 'femurR', -26, 576),
  B('tibiaR', 'femurR', -27, 578, { x: 0, y: 1 }),
  B('footR', 'tibiaR', -26, 766),
];

const mirrorP = (p: P): P => ({ x: -p.x, y: p.y });
const toL = (id: string) => id.replace(/R$/, 'L');

export const COR_BONES: BoneDef[] = [
  B('pelvis', null, 0, 392),
  B('lumbar', 'pelvis', 0, 347),
  B('thorax', 'lumbar', 0, 278),
  B('neck', 'thorax', 0, 149),
  B('head', 'neck', 0, 82),
  B('dia', 'thorax', 0, -400),
  ...RIGHT_BONES,
  ...RIGHT_BONES.map((b) => ({ ...b, id: toL(b.id), parent: b.parent && /R$/.test(b.parent) ? toL(b.parent) : b.parent, pivot: mirrorP(b.pivot), axis: b.axis ? mirrorP(b.axis) : undefined, follow: b.follow ? { bone: toL(b.follow.bone), k: b.follow.k } : undefined })),
];

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
function mirrorD(d: string) {
  // 絶対座標の M/L/C/Q/Z だけで書いているので、数字を2つずつ x,y として反転する
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (m) => (i++ % 2 === 0 ? f1(-Number(m)) : m));
}

function rr(cx: number, cy: number, w: number, h: number, r = 2.5) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  return `M${f1(x0 + r)} ${f1(y0)} L${f1(x1 - r)} ${f1(y0)} Q${f1(x1)} ${f1(y0)} ${f1(x1)} ${f1(y0 + r)} L${f1(x1)} ${f1(y1 - r)} Q${f1(x1)} ${f1(y1)} ${f1(x1 - r)} ${f1(y1)} L${f1(x0 + r)} ${f1(y1)} Q${f1(x0)} ${f1(y1)} ${f1(x0)} ${f1(y1 - r)} L${f1(x0)} ${f1(y0 + r)} Q${f1(x0)} ${f1(y0)} ${f1(x0 + r)} ${f1(y0)} Z`;
}

function spine(): Shape[] {
  const out: Shape[] = [];
  const add = (bone: string, group: Group, y: number, w: number, h: number, tp: number) => {
    out.push({ kind: 'path', bone, group, d: rr(0, y, w, h) });
    // 横突起
    out.push({ kind: 'path', bone, group, fill: 'dark', d: `M${f1(-w / 2 + 1)} ${f1(y - 2)} L${f1(-w / 2 - tp)} ${f1(y - 1)} L${f1(-w / 2 - tp)} ${f1(y + 2)} L${f1(-w / 2 + 1)} ${f1(y + 2.5)} Z M${f1(w / 2 - 1)} ${f1(y - 2)} L${f1(w / 2 + tp)} ${f1(y - 1)} L${f1(w / 2 + tp)} ${f1(y + 2)} L${f1(w / 2 - 1)} ${f1(y + 2.5)} Z` });
    // 棘突起（後ろから）
    out.push({ kind: 'path', bone, group, fill: 'dark', only: 'back', d: rr(0, y + h * 0.25, 4, h * 0.9, 1.5) });
  };
  for (let i = 0; i < 7; i++) add('neck', 'cspine', 86 + i * 9.7, 15 + i, 7, 5 + i * 0.4);
  for (let i = 0; i < 12; i++) add('thorax', 'tspine', 153 + i * 10.8, 21 + i * 0.8, 9, 8 - i * 0.2);
  for (let i = 0; i < 5; i++) add('lumbar', 'lspine', 285 + i * 14, 33 + i * 1.5, 12, 11 + (i === 2 ? 3 : 0));
  return out;
}

function ribs(): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < 9; i++) {
    const y0 = 158 + i * 12.5;
    const lx = -60 - Math.min(i, 4) * 2 + Math.max(0, i - 6) * 3;
    const d = `M-10 ${f1(y0)} C-28 ${f1(y0 - 8)} ${f1(lx + 4)} ${f1(y0 - 6)} ${f1(lx)} ${f1(y0 + 14)} C${f1(lx - 2)} ${f1(y0 + 24)} ${f1(lx + 2)} ${f1(y0 + 34)} ${f1(lx + 6)} ${f1(y0 + 40)}`;
    out.push({ kind: 'path', bone: 'thorax', group: 'ribs', fill: 'none', detail: true, d });
    out.push({ kind: 'path', bone: 'thorax', group: 'ribs', fill: 'none', detail: true, d: mirrorD(d) });
  }
  return out;
}

// 右側（と真ん中）だけ書いて、左側は反転して作る
const RIGHT: Shape[] = [
  // 肩甲骨（前からは胸郭の奥）
  { kind: 'path', bone: 'scapR', group: 'girdleR', only: 'back', d: 'M-74 148 L-72 160 C-70 170 -66 176 -62 180 C-58 196 -52 218 -48 240 C-44 236 -40 224 -38 210 C-37 190 -37 172 -38 156 C-48 152 -60 150 -74 148 Z' },
  { kind: 'path', bone: 'scapR', group: 'girdleR', fill: 'dark', only: 'back', d: 'M-76 150 C-64 156 -50 164 -38 170 L-38 175 C-50 170 -62 163 -76 156 Z' },
  { kind: 'path', bone: 'scapR', group: 'girdleR', fill: 'dark', only: 'front', d: 'M-56 156 C-52 160 -52 166 -57 169 L-60 166 Z' },
  // 鎖骨
  { kind: 'path', bone: 'girdleR', group: 'girdleR', d: 'M-10 150 C-26 146 -44 154 -60 150 C-66 148 -72 147 -77 149 L-77 154 C-70 153 -64 154 -60 156 C-44 160 -26 152 -10 156 Z' },
  // 上腕骨
  { kind: 'circle', bone: 'humerusR', group: 'armR', c: { x: -72, y: 170 }, r: 12 },
  { kind: 'path', bone: 'humerusR', group: 'armR', d: 'M-82 172 C-84 178 -82 184 -80 188 C-80 224 -82 262 -84 286 C-92 288 -100 294 -98 304 L-68 304 C-66 296 -70 290 -74 286 C-72 262 -68 224 -66 186 C-66 180 -70 176 -74 174 Z' },
  // 尺骨（内側）・橈骨（外側）
  { kind: 'path', bone: 'ulnaR', group: 'armR', fill: 'dark', d: 'M-72 296 C-70 302 -72 308 -76 312 C-78 340 -80 370 -82 396 L-88 398 C-86 370 -84 340 -82 312 C-84 306 -82 298 -78 294 Z' },
  { kind: 'path', bone: 'radiusR', group: 'armR', d: 'M-92 304 C-98 304 -100 310 -96 316 C-98 340 -100 370 -104 392 C-104 400 -96 402 -92 398 C-92 370 -90 340 -90 316 C-88 310 -88 304 -92 304 Z' },
  // 手
  { kind: 'path', bone: 'handR', group: 'armR', d: 'M-82 400 L-106 400 C-110 420 -110 440 -106 452 C-104 466 -100 474 -94 474 C-88 474 -84 466 -82 452 C-80 440 -80 420 -82 400 Z' },
  { kind: 'path', bone: 'handR', group: 'armR', fill: 'dark', d: 'M-106 404 C-114 410 -118 422 -116 432 C-112 433 -110 425 -107 417 Z' },
  { kind: 'path', bone: 'handR', group: 'armR', fill: 'none', detail: true, d: 'M-88 444 L-88 470 M-94 446 L-94 472 M-100 444 L-100 468' },
  // 骨盤（右半分）
  { kind: 'path', bone: 'pelvis', group: 'pelvis', d: 'M-26 330 C-40 318 -58 316 -66 326 C-72 336 -68 344 -64 348 C-60 356 -60 364 -58 370 C-60 380 -60 392 -56 402 C-52 414 -44 424 -34 428 C-28 430 -22 426 -20 420 C-14 414 -8 412 -4 410 L-4 396 C-12 394 -22 392 -28 388 C-24 378 -18 368 -14 358 C-16 348 -20 338 -26 330 Z' },
  { kind: 'path', bone: 'pelvis', group: 'pelvis', fill: 'dark', d: 'M-22 400 C-16 400 -14 410 -20 414 C-28 414 -30 404 -22 400 Z' },
  { kind: 'path', bone: 'pelvis', group: 'pelvis', fill: 'none', detail: true, d: 'M-24 340 C-36 332 -50 328 -60 332' },
  // 太もも
  { kind: 'circle', bone: 'femurR', group: 'thighR', c: { x: -40, y: 392 }, r: 12 },
  { kind: 'path', bone: 'femurR', group: 'thighR', d: 'M-36 384 C-48 380 -60 382 -66 390 C-70 398 -66 406 -60 410 C-56 460 -46 520 -40 556 C-50 562 -50 578 -42 586 L-12 586 C-6 578 -8 562 -16 556 C-24 520 -34 460 -44 412 C-42 404 -38 398 -34 396 Z' },
  { kind: 'path', bone: 'femurR', group: 'thighR', fill: 'dark', d: 'M-42 410 C-36 410 -34 418 -40 422 Z' },
  { kind: 'path', bone: 'patellaR', group: 'thighR', only: 'front', d: 'M-26 550 C-18 552 -18 572 -26 576 C-34 572 -34 552 -26 550 Z' },
  // すね（脛骨・腓骨）
  { kind: 'path', bone: 'tibiaR', group: 'shinR', d: 'M-44 586 L-10 586 C-8 594 -12 600 -16 606 C-18 660 -18 720 -14 752 C-12 760 -14 768 -22 770 L-30 770 C-30 750 -30 720 -32 660 C-34 612 -40 602 -44 596 Z' },
  { kind: 'path', bone: 'tibiaR', group: 'shinR', fill: 'dark', d: 'M-46 594 C-42 592 -40 598 -42 604 C-42 660 -42 720 -40 760 C-38 770 -42 778 -46 776 C-48 766 -48 740 -48 700 C-48 660 -48 620 -48 606 Z' },
  // 足
  { kind: 'path', bone: 'footR', group: 'footR', d: 'M-14 768 L-42 768 C-48 778 -52 788 -52 798 L-6 798 C-6 788 -8 778 -14 768 Z' },
  { kind: 'path', bone: 'footR', group: 'footR', fill: 'none', detail: true, d: 'M-16 786 L-44 786' },
];

const sideGroup = (g: Group): Group => (/R$/.test(g) ? (g.replace(/R$/, 'L') as Group) : g);

const SACRUM: Shape[] = [
  { kind: 'path', bone: 'pelvis', group: 'pelvis', fill: 'dark', d: 'M-28 350 L28 350 L18 392 L6 410 L-6 410 L-18 392 Z' },
];
const SKULL: Shape[] = [
  { kind: 'path', bone: 'head', group: 'skull', d: 'M0 0 C26 0 44 16 44 42 C44 56 40 64 36 70 L32 88 C28 98 14 104 0 104 C-14 104 -28 98 -32 88 L-36 70 C-40 64 -44 56 -44 42 C-44 16 -26 0 0 0 Z' },
  { kind: 'circle', bone: 'head', group: 'skull', only: 'front', c: { x: -16, y: 46 }, r: 9, fill: 'dark' },
  { kind: 'circle', bone: 'head', group: 'skull', only: 'front', c: { x: 16, y: 46 }, r: 9, fill: 'dark' },
  { kind: 'path', bone: 'head', group: 'skull', only: 'front', fill: 'dark', d: 'M-5 56 L5 56 L4 68 L-4 68 Z' },
  { kind: 'path', bone: 'head', group: 'skull', only: 'front', fill: 'none', detail: true, d: 'M-16 82 L16 82 M-34 74 C-30 92 -14 100 0 100 C14 100 30 92 34 74' },
  { kind: 'path', bone: 'head', group: 'skull', only: 'back', fill: 'none', detail: true, d: 'M-36 66 C-20 72 20 72 36 66' },
];
function narrow(d: string, k: number) {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (m) => (i++ % 2 === 0 ? f1(Number(m) * k) : m));
}
const RIBCAGE: Shape[] = ([
  { kind: 'path', bone: 'thorax', group: 'ribs', d: 'M-22 152 C-48 156 -66 182 -70 218 C-72 250 -66 274 -58 288 L-48 282 C-36 268 -18 254 0 246 C18 254 36 268 48 282 L58 288 C66 274 72 250 70 218 C66 182 48 156 22 152 Z' },
  ...ribs(),
] as Shape[]).map((sh) => (sh.kind === 'path' ? { ...sh, d: narrow(sh.d, 0.87) } : sh));
const STERNUM: Shape[] = [
  { kind: 'path', bone: 'thorax', group: 'ribs', only: 'front', fill: 'dark', d: 'M-11 152 L11 152 L9 176 L7 178 L7 240 L0 252 L-7 240 L-7 178 L-9 176 Z' },
];

const mirrorShape = (s: Shape): Shape => {
  const bone = /R$/.test(s.bone) ? s.bone.replace(/R$/, 'L') : s.bone;
  const group = sideGroup(s.group);
  return s.kind === 'circle' ? { ...s, bone, group, c: mirrorP(s.c) } : { ...s, bone, group, d: mirrorD(s.d) };
};
const BOTH = (list: Shape[]) => [...list, ...list.map(mirrorShape)];

const isScap = (s: Shape) => s.bone.startsWith('scap');
const ALL_RIGHT = BOTH(RIGHT);

/** 前から：背骨→肩甲骨→胸郭→胸骨→骨盤→頭→腕・脚 */
export const COR_FRONT: Shape[] = [
  ...spine(), ...ALL_RIGHT.filter(isScap), ...RIBCAGE, ...STERNUM, ...SKULL, ...SACRUM,
  ...ALL_RIGHT.filter((s) => !isScap(s)),
];
/** 後ろから：胸郭→背骨→仙骨→肩甲骨→頭→腕・脚 */
export const COR_BACK: Shape[] = [
  ...RIBCAGE, ...spine(), ...ALL_RIGHT.filter((s) => s.bone === 'pelvis'), ...SACRUM, ...SKULL,
  ...ALL_RIGHT.filter((s) => s.bone !== 'pelvis'),
];
