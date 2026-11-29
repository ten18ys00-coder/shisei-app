// 図鑑のデータを短く書くための道具
import type { Attach, MuscleDef, Motion, PlateDef } from './engine';
import type { AnatomyEntry, Region } from './plates';

export const A = (bone: string, x: number, y: number): Attach => ({ bone, p: { x, y } });
/** 紡錘形の筋肉：w＝太さ、ta/tb＝起始側/停止側の腱の割合、b＝ふくらむ向き */
export const sp = (id: string, name: string, w: number, path: Attach[], o: { ta?: number; tb?: number; b?: number } = {}): MuscleDef =>
  ({ kind: 'spindle', id, name, width: w, path, tendonA: o.ta, tendonB: o.tb, bulge: o.b });
/** 幅の広い筋肉 */
export const sh = (id: string, name: string, a1: Attach, a2: Attach, b1: Attach, b2: Attach, bulges: [number, number, number, number] = [4, 0, 4, 4]): MuscleDef =>
  ({ kind: 'sheet', id, name, a1, a2, b1, b2, bulges });
export const band = (id: string, name: string, w: number, path: Attach[]): MuscleDef => ({ kind: 'band', id, name, width: w, path });

/** 2つの姿勢を行き来する動き */
export const mo = (a0: Motion['keys'][0]['a'], cue0: string, a1: Motion['keys'][0]['a'], cue1: string, o: { s0?: Record<string, number>; s1?: Record<string, number>; d?: number } = {}): Motion => ({
  keys: [
    { a: a0, s: o.s0, d: o.d ?? 1.5, hold: 0.6, cue: cue0 },
    { a: a1, s: o.s1 ?? o.s0, d: o.d ?? 1.6, hold: 0.8, cue: cue1 },
  ],
});

type E = Omit<AnatomyEntry, 'plate' | 'region' | 'posture' | 'exercises'> & { plate: PlateDef; posture?: string[]; exercises?: string[] };
/** 部位ごとに図鑑の項目を作る */
export const group = (region: Region, list: E[]): AnatomyEntry[] => list.map((e) => ({ ...e, region, posture: e.posture ?? [], exercises: e.exercises ?? [] }));
