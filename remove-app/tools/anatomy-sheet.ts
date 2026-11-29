// からだ図鑑の全図版を、動きの途中のコマごとに並べた確認用の画像（SVG）にする
// npx tsx tools/anatomy-sheet.ts /tmp/anatomy.svg
import { writeFileSync } from 'node:fs';
import { MUSCLES } from '../src/anatomy/index';
const only = process.argv[3]?.split(',');
const ANATOMY = only ? MUSCLES.filter((e) => only.includes(e.id) || only.includes(e.region)) : MUSCLES;
import { cycleLength, renderPlate } from '../src/anatomy/engine';

const out = process.argv[2] ?? '/tmp/anatomy.svg';
const cell = 300, cols = 4;
let body = '';
ANATOMY.forEach((e, row) => {
  const T = cycleLength(e.plate.motion);
  let prev: number | undefined;
  for (let c = 0; c < cols; c++) {
    const t = (T * c) / cols + 0.2;
    const r0 = renderPlate(e.plate, t - 0.05, { uid: `${e.id}${c}` });
    const r = renderPlate(e.plate, t, { uid: `${e.id}${c}`, prevLen: r0.len });
    prev = r.len;
    body += `<g transform="translate(${c * cell} ${row * (cell + 30)})"><rect width="${cell - 6}" height="${cell}" fill="#fff" stroke="#ddd"/><svg width="${cell - 6}" height="${cell}" viewBox="${r.viewBox}">${r.body}</svg><text x="6" y="${cell + 18}" font-size="14" font-family="sans-serif">${e.name} t=${t.toFixed(1)} ${r.cue ?? ''} ${r.shortening === null ? '' : r.shortening ? '収縮' : '伸張'}</text></g>`;
  }
  void prev;
});
const W = cols * cell, H = ANATOMY.length * (cell + 30);
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f6f6f6"/>${body}</svg>`);
console.log('wrote', out);
