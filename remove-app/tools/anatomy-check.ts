// 図鑑の点検：2つ目の動き（key1）で主役の筋肉が縮むか、途中で行ったり来たりしないか
import { MUSCLES } from '../src/anatomy/index';
import { renderPlate, cycleLength } from '../src/anatomy/engine';
import { EX_BY_ID } from '../src/data/exercises';
let bad = 0;
const ids = new Set<string>();
for (const e of MUSCLES) {
  if (ids.has(e.id)) { console.log('重複ID', e.id); bad++; }
  ids.add(e.id);
  for (const x of e.exercises) if (!EX_BY_ID[x]) { console.log('運動IDなし', e.id, x); bad++; }
  const k = e.plate.motion.keys;
  const t0 = k[0].d + 0.01, t1 = k[0].d + (k[0].hold ?? 0) + k[1].d + 0.01;
  const L0 = renderPlate(e.plate, t0).len, L1 = renderPlate(e.plate, t1).len;
  // key0→key1 の途中が単調に縮むか
  let prev = L0, mono = true;
  for (let i = 1; i <= 20; i++) { const t = t0 + (k[0].hold ?? 0) + (k[1].d * i) / 20; const L = renderPlate(e.plate, t).len; if (L > prev + 0.05) mono = false; prev = L; }
  if (!(L1 < L0 - 1) || !mono) { console.log(`NG ${e.id} ${e.name} key0=${L0.toFixed(1)} key1=${L1.toFixed(1)} 単調=${mono}`); bad++; }
  void cycleLength;
}
console.log(`${MUSCLES.length}項目、問題 ${bad} 件`);
