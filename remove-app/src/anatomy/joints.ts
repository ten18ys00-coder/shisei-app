// からだ図鑑：関節と動く範囲（参考可動域）
// 参考可動域：日本整形外科学会・日本リハビリテーション医学会（・日本足の外科学会）「関節可動域表示ならびに測定法」2022年4月改訂
import type { Angles } from './skeleton';
import type { PlateDef } from './engine';
import type { Region } from './plates';
import type { Group, P, View } from './skeleton';

export type JointMove = { name: string; rom?: string; note?: string; plate?: PlateDef };
export type JointEntry = { id: string; name: string; kana: string; region: Region; plain: string; moves: JointMove[] };

/** 関節の図：基本の姿勢から動かして、角度を弧で見せる */
const J = (view: View, show: Group[], faint: Group[], a1: Angles, cue: string, arc?: { bone: string; ref: P }, o: { a0?: Angles; s0?: Record<string, number>; s1?: Record<string, number>; focus?: PlateDef['focus'] } = {}): PlateDef => ({
  view, show, faint, muscles: [], arc, focus: o.focus,
  motion: { keys: [{ a: o.a0 ?? {}, s: o.s0, d: 1.2, hold: 0.7, cue: '基本の姿勢' }, { a: a1, s: o.s1 ?? o.s0, d: 1.8, hold: 1.4, cue }] },
});

const NECK_S: Group[] = ['skull', 'cspine', 'tspine'];
const TRUNK_S: Group[] = ['skull', 'cspine', 'tspine', 'lspine', 'ribs', 'pelvis'];
const ARM_F: Group[] = ['ribs', 'tspine', 'girdleR', 'armR'];
const LEG_S: Group[] = ['pelvis', 'thigh', 'shin', 'foot'];
const FOREARM_ROT = (n: number): Record<string, number> => ({ ulnaR: n, radiusR: n, handR: n });

export const JOINTS: JointEntry[] = [
  {
    id: 'j-neck', name: '頸部（首）', kana: 'けいぶ', region: 'neck',
    plain: '7つの頸椎が少しずつ動いて、重い頭を支えながら首を大きく動かします。',
    moves: [
      { name: '屈曲（前屈）', rom: '60°', plate: J('side', NECK_S, ['ribs'], { neck: 60 }, '首を前に曲げる', { bone: 'neck', ref: { x: -12, y: 86 } }) },
      { name: '伸展（後屈）', rom: '50°', plate: J('side', NECK_S, ['ribs'], { neck: -50 }, '首を後ろへ反らす', { bone: 'neck', ref: { x: -12, y: 86 } }) },
      { name: '側屈', rom: '左右 各50°', plate: J('front', ['skull', 'cspine', 'girdleR', 'girdleL'], ['ribs', 'tspine'], { neck: -50 }, '首を横に倒す', { bone: 'neck', ref: { x: 0, y: 86 } }) },
      { name: '回旋', rom: '左右 各60°', note: '首を左右に回す動き（上から見る動きのため、図はありません）' },
    ],
  },
  {
    id: 'j-trunk', name: '胸腰部（体幹）', kana: 'きょうようぶ', region: 'trunk',
    plain: '胸と腰の背骨全体の動き。腰だけでなく、胸の背骨（胸椎）がしなやかに動くことも大切です。',
    moves: [
      { name: '屈曲（前屈）', rom: '45°', plate: J('side', TRUNK_S, ['thigh'], { lumbar: 45 }, '体を前に倒す', { bone: 'lumbar', ref: { x: -28, y: 285 } }) },
      { name: '伸展（後屈）', rom: '30°', plate: J('side', TRUNK_S, ['thigh'], { lumbar: -30 }, '体を後ろへ反らす', { bone: 'lumbar', ref: { x: -28, y: 285 } }) },
      { name: '側屈', rom: '左右 各50°', plate: J('front', TRUNK_S, ['thighR', 'thighL', 'girdleR', 'girdleL'], { lumbar: -50 }, '体を横に倒す', { bone: 'lumbar', ref: { x: 0, y: 285 } }) },
      { name: '回旋', rom: '左右 各40°', note: '体をひねる動き（上から見る動きのため、図はありません）' },
    ],
  },
  {
    id: 'j-scap', name: '肩甲帯（肩甲骨・鎖骨）', kana: 'けんこうたい', region: 'shoulder',
    plain: '肩甲骨と鎖骨の動き。腕を上げるときは、肩の関節と肩甲骨がいっしょに動きます。',
    moves: [
      { name: '挙上', rom: '20°', plate: J('front', ['ribs', 'girdleR', 'girdleL', 'cspine'], ['armR', 'armL'], { girdleR: 20 }, '肩をすくめる', { bone: 'girdleR', ref: { x: -72, y: 150 } }, { focus: { x0: -110, y0: 90, x1: 40, y1: 260 } }) },
      { name: '引き下げ（下制）', rom: '10°', plate: J('front', ['ribs', 'girdleR', 'girdleL', 'cspine'], ['armR', 'armL'], { girdleR: -10 }, '肩を下げる', { bone: 'girdleR', ref: { x: -72, y: 150 } }, { focus: { x0: -110, y0: 90, x1: 40, y1: 260 } }) },
      { name: '屈曲・伸展', rom: '各20°', note: '肩を前に出す・後ろへ引く動き（上から見る動きのため、図はありません）' },
    ],
  },
  {
    id: 'j-shoulder', name: '肩関節', kana: 'かたかんせつ', region: 'shoulder',
    plain: '体の中でいちばん大きく動く関節。そのぶん不安定なので、インナーマッスルが支えています。',
    moves: [
      { name: '屈曲（前方挙上）', rom: '180°', plate: J('side', ['girdle', 'arm', 'ribs'], ['tspine', 'cspine'], { humerus: -180 }, '腕を前から上げる', { bone: 'humerus', ref: { x: -4, y: 300 } }) },
      { name: '伸展（後方挙上）', rom: '50°', plate: J('side', ['girdle', 'arm', 'ribs'], ['tspine', 'cspine'], { humerus: 50 }, '腕を後ろへ上げる', { bone: 'humerus', ref: { x: -4, y: 300 } }) },
      { name: '外転（側方挙上）', rom: '180°', plate: J('front', ARM_F, ['cspine', 'girdleL', 'armL'], { humerusR: 150, scapR: 30 }, '腕を横から上げる', { bone: 'humerusR', ref: { x: -84, y: 300 } }) },
      { name: '外旋', rom: '60°', note: '腕を体の横につけ、ひじを90°に曲げて測ります', plate: J('front', ARM_F, ['cspine', 'girdleL', 'armL'], { ulnaR: 90 }, '前腕を外へ開く（外旋）', undefined, { a0: { ulnaR: 90 }, s0: FOREARM_ROT(0.06), s1: FOREARM_ROT(0.87) }) },
      { name: '内旋', rom: '80°', note: '腕を体の横につけ、ひじを90°に曲げて測ります', plate: J('front', ARM_F, ['cspine', 'girdleL', 'armL'], { ulnaR: -90 }, '前腕を内へ閉じる（内旋）', undefined, { a0: { ulnaR: -90 }, s0: FOREARM_ROT(0.06), s1: FOREARM_ROT(0.98) }) },
      { name: '水平屈曲・水平伸展', rom: '135°・30°', note: '腕を横に上げた位置から前・後ろへ動かす（上から見る動きのため、図はありません）' },
    ],
  },
  {
    id: 'j-elbow', name: '肘関節', kana: 'ちゅうかんせつ', region: 'arm',
    plain: '上腕骨と尺骨・橈骨でできた関節。曲げ伸ばしをします。',
    moves: [
      { name: '屈曲', rom: '145°', plate: J('side', ['girdle', 'arm'], ['ribs', 'tspine'], { forearm: -145 }, 'ひじを曲げる', { bone: 'forearm', ref: { x: -1, y: 398 } }) },
      { name: '伸展', rom: '5°', plate: J('side', ['girdle', 'arm'], ['ribs', 'tspine'], { forearm: 5 }, 'ひじを伸ばす', { bone: 'forearm', ref: { x: -1, y: 398 } }) },
    ],
  },
  {
    id: 'j-forearm', name: '前腕（回内・回外）', kana: 'ぜんわん', region: 'arm',
    plain: '橈骨が尺骨のまわりを回って、手のひらの向きを変えます。ドアノブを回す動きです。',
    moves: [
      { name: '回内', rom: '90°', note: 'ひじを90°に曲げて、手のひらを下に向ける動き', plate: J('front', ['armR'], ['ribs', 'girdleR'], { radiusR: -11, handR: -4 }, '手のひらを後ろ（下）へ', undefined, { focus: { x0: -130, y0: 270, x1: -50, y1: 480 } }) },
      { name: '回外', rom: '90°', note: 'ひじを90°に曲げて、手のひらを上に向ける動き', plate: J('front', ['armR'], ['ribs', 'girdleR'], {}, '手のひらを前（上）へ', undefined, { a0: { radiusR: -11, handR: -4 }, focus: { x0: -130, y0: 270, x1: -50, y1: 480 } }) },
    ],
  },
  {
    id: 'j-wrist', name: '手関節（手首）', kana: 'しゅかんせつ', region: 'hand',
    plain: '前腕の骨と手首の小さな骨（手根骨）の間の関節。手のひら側・甲側・親指側・小指側に動きます。',
    moves: [
      { name: '屈曲（掌屈）', rom: '90°', plate: J('side', ['arm'], ['girdle'], { hand: -90 }, '手首を手のひら側へ', { bone: 'hand', ref: { x: 2, y: 470 } }, { focus: { x0: -60, y0: 300, x1: 90, y1: 490 } }) },
      { name: '伸展（背屈）', rom: '70°', plate: J('side', ['arm'], ['girdle'], { hand: 70 }, '手首を甲側へ', { bone: 'hand', ref: { x: 2, y: 470 } }, { focus: { x0: -90, y0: 300, x1: 60, y1: 490 } }) },
      { name: '橈屈', rom: '25°', plate: J('front', ['armR'], ['ribs', 'girdleR'], { handR: 25 }, '手首を親指側へ', { bone: 'handR', ref: { x: -94, y: 470 } }, { focus: { x0: -140, y0: 300, x1: -40, y1: 490 } }) },
      { name: '尺屈', rom: '55°', plate: J('front', ['armR'], ['ribs', 'girdleR'], { handR: -55 }, '手首を小指側へ', { bone: 'handR', ref: { x: -94, y: 470 } }, { focus: { x0: -140, y0: 300, x1: -40, y1: 490 } }) },
    ],
  },
  {
    id: 'j-hip', name: '股関節', kana: 'こかんせつ', region: 'hip',
    plain: '骨盤のくぼみ（臼蓋）に太ももの骨の頭がはまった、深くて安定した関節。歩く・立つ・座るの土台です。',
    moves: [
      { name: '屈曲', rom: '125°', note: 'ひざを曲げた状態で測ります', plate: J('side', LEG_S, ['lspine'], { femur: -125, tibia: 120 }, '太ももを胸へ近づける', { bone: 'femur', ref: { x: 6, y: 574 } }) },
      { name: '伸展', rom: '15°', plate: J('side', LEG_S, ['lspine'], { femur: 15 }, '脚を後ろへ引く', { bone: 'femur', ref: { x: 6, y: 574 } }) },
      { name: '外転', rom: '45°', plate: J('front', ['pelvis', 'thighR', 'shinR', 'footR', 'lspine'], ['thighL', 'shinL', 'footL'], { femurR: 45 }, '脚を横に開く', { bone: 'femurR', ref: { x: -26, y: 576 } }) },
      { name: '内転', rom: '20°', plate: J('front', ['pelvis', 'thighR', 'shinR', 'footR', 'lspine'], ['thighL', 'shinL', 'footL'], { femurR: -20 }, '脚を内へ閉じる', { bone: 'femurR', ref: { x: -26, y: 576 } }) },
      { name: '外旋', rom: '45°', note: '股関節とひざを90°に曲げて、すねの向きで測ります（外旋では足先が内へ向きます）', plate: J('front', ['pelvis', 'thighR', 'shinR', 'footR'], ['lspine', 'thighL', 'shinL', 'footL'], { tibiaR: -45 }, '脚を外にひねる', { bone: 'tibiaR', ref: { x: -26, y: 766 } }, { s0: { femurR: 0.25 } }) },
      { name: '内旋', rom: '45°', note: '股関節とひざを90°に曲げて、すねの向きで測ります（内旋では足先が外へ向きます）', plate: J('front', ['pelvis', 'thighR', 'shinR', 'footR'], ['lspine', 'thighL', 'shinL', 'footL'], { tibiaR: 45 }, '脚を内にひねる', { bone: 'tibiaR', ref: { x: -26, y: 766 } }, { s0: { femurR: 0.25 } }) },
    ],
  },
  {
    id: 'j-knee', name: '膝関節', kana: 'しつかんせつ', region: 'thigh',
    plain: '太ももの骨とすねの骨、ひざのお皿でできた関節。曲げ伸ばしに加えて、すねが少しひねる動きもあります。',
    moves: [
      { name: '屈曲', rom: '130°', note: '股関節を曲げた状態で測ります', plate: J('side', ['thigh', 'shin', 'foot'], ['pelvis'], { tibia: 130 }, 'ひざを曲げる', { bone: 'tibia', ref: { x: 4, y: 762 } }) },
      { name: '伸展', rom: '0°', note: 'まっすぐに伸びた位置が0°です' },
    ],
  },
  {
    id: 'j-ankle', name: '足関節・足部', kana: 'そくかんせつ・そくぶ', region: 'lower',
    plain: 'すねの骨と距骨でできた足首の関節と、その下の足の骨の関節。地面に合わせて足の向きを変えます。',
    moves: [
      { name: '背屈', rom: '20°', note: 'ひざを曲げた状態で測ります', plate: J('side', ['shin', 'foot'], ['thigh'], { foot: -20 }, 'つま先を上げる', { bone: 'foot', ref: { x: 66, y: 796 } }) },
      { name: '底屈', rom: '45°', plate: J('side', ['shin', 'foot'], ['thigh'], { foot: 45 }, 'つま先を下げる', { bone: 'foot', ref: { x: 66, y: 796 } }) },
      { name: '内がえし', note: '足の裏を内に向ける動き。2022年の改訂で定義が見直されたため、参考値は原本の表で確認してください', plate: J('back', ['shinR', 'footR'], ['thighR'], { footR: -25 }, '足の裏を内へ', undefined, { focus: { x0: -75, y0: 570, x1: 5, y1: 810 } }) },
      { name: '外がえし', note: '足の裏を外に向ける動き。2022年の改訂で定義が見直されたため、参考値は原本の表で確認してください', plate: J('back', ['shinR', 'footR'], ['thighR'], { footR: 18 }, '足の裏を外へ', undefined, { focus: { x0: -75, y0: 570, x1: 5, y1: 810 } }) },
    ],
  },
];

export const ROM_SOURCE = '参考可動域：日本整形外科学会・日本リハビリテーション医学会・日本足の外科学会「関節可動域表示ならびに測定法」（2022年4月改訂）';
