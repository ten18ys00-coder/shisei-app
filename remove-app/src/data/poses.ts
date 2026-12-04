// よく使う姿勢（運動ライブラリで共通）
import type { Pose } from '../figure/model';

export const SIT: Partial<Pose> = { t: 0, h1: 88, k1: 86, a1: -2, h2: 88, k2: 86, a2: -2, s1: 14, e1: 62, s2: 14, e2: 62 };
export const SIT_FRONT: Partial<Pose> = { h1: 5, h2: 5, tl1: 0.28, tl2: 0.28, k1: 0, k2: 0, s1: 8, e1: 30, s2: 8, e2: 30 };
export const SUPINE: Partial<Pose> = { t: -90, h1: -3, h2: -3, a1: 0, a2: 0, s1: 6, e1: 4, s2: 6, e2: 4 };
export const HOOK: Partial<Pose> = { ...SUPINE, h1: 48, k1: 100, a1: 38, h2: 48, k2: 100, a2: 38 };
export const QUAD: Partial<Pose> = { t: 80, h1: 80, k1: 90, a1: 90, h2: 80, k2: 90, a2: 90, s1: 80, e1: 0, w1: 90, s2: 80, e2: 0, w2: 90, n: 0 };
export const LONGSIT: Partial<Pose> = { t: -8, h1: 82, k1: 0, a1: 4, h2: 82, k2: 0, a2: 4, s1: -28, e1: 0, w1: -70, s2: -28, e2: 0, w2: -70 };
export const PRONE: Partial<Pose> = { t: 90, h1: 0, k1: 0, a1: 88, h2: 0, k2: 0, a2: 88, s1: 164, e1: 146, s2: 164, e2: 146, n: 6 };
export const WALL_HANDS: Partial<Pose> = { s1: 64, e1: 30, s2: 64, e2: 30 };
