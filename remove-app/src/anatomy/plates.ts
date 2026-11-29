// からだ図鑑の中身（ほさか整骨院オリジナル。図・文章はすべて院のために新しく作ったもの）
// 起始・停止・作用は一般的な解剖学の内容。「姿勢・からだとの関係」は院の考え方をもとにした説明。
import type { MuscleDef, PlateDef } from './engine';

export type Region = 'neck' | 'shoulder' | 'arm' | 'hand' | 'trunk' | 'hip' | 'thigh' | 'lower';
export const REGION_LABEL: Record<Region, string> = {
  neck: '首', shoulder: '肩・肩甲骨', arm: '腕・ひじ', hand: '前腕・手', trunk: '体幹・背中', hip: '股関節・お尻', thigh: '太もも・ひざ', lower: 'すね・足',
};
export const REGION_ORDER: Region[] = ['neck', 'shoulder', 'arm', 'hand', 'trunk', 'hip', 'thigh', 'lower'];

export type AnatomyEntry = {
  id: string;
  name: string;
  kana: string;
  region: Region;
  plate: PlateDef;
  motionLabel: string; // 図で見せている動き
  plain: string; // ひとことで
  origin: string;
  insertion: string;
  action: string;
  posture: string[]; // 姿勢・からだとの関係
  partner?: string; // 反対の働きをする筋肉（灰色で表示）
  exercises: string[]; // 関係する運動（運動ライブラリのID）
};

// ---------------- 筋肉の形（起始・停止の位置） ----------------
export const PSOAS: MuscleDef = {
  kind: 'spindle', id: 'psoas', name: '大腰筋', width: 17, tendonA: 0.04, tendonB: 0.14, bulge: -1,
  path: [{ bone: 'lumbar', p: { x: -17, y: 288 } }, { bone: 'lumbar', p: { x: -12, y: 330 } }, { bone: 'pelvis', p: { x: 19, y: 378 } }, { bone: 'femur', p: { x: -5, y: 421 } }],
};
const ILIACUS: MuscleDef = {
  kind: 'spindle', id: 'iliacus', name: '腸骨筋', width: 15, tendonA: 0.04, tendonB: 0.16, bulge: -1,
  path: [{ bone: 'pelvis', p: { x: -4, y: 333 } }, { bone: 'pelvis', p: { x: 19, y: 380 } }, { bone: 'femur', p: { x: -4, y: 423 } }],
};
export const GMAX: MuscleDef = {
  kind: 'sheet', id: 'gmax', name: '大殿筋',
  a1: { bone: 'pelvis', p: { x: -42, y: 343 } }, a2: { bone: 'pelvis', p: { x: -56, y: 410 } },
  b1: { bone: 'femur', p: { x: -16, y: 404 } }, b2: { bone: 'femur', p: { x: -11, y: 448 } },
  bulges: [5, 0, 9, 14],
};
export const BICEPS_FEM: MuscleDef = {
  kind: 'spindle', id: 'bf', name: '大腿二頭筋', width: 25, tendonA: 0.08, tendonB: 0.2, bulge: 1,
  path: [{ bone: 'pelvis', p: { x: -18, y: 420 } }, { bone: 'femur', p: { x: -20, y: 520 } }, { bone: 'tibia', p: { x: -12, y: 598 } }],
};
const SEMI: MuscleDef = {
  kind: 'spindle', id: 'semi', name: '半腱様筋・半膜様筋', width: 20, tendonA: 0.08, tendonB: 0.3, bulge: 1,
  path: [{ bone: 'pelvis', p: { x: -16, y: 422 } }, { bone: 'femur', p: { x: -13, y: 525 } }, { bone: 'tibia', p: { x: -3, y: 606 } }],
};
export const RECTUS_FEM: MuscleDef = {
  kind: 'spindle', id: 'rf', name: '大腿直筋', width: 17, tendonA: 0.1, tendonB: 0.12, bulge: 0,
  path: [{ bone: 'pelvis', p: { x: 30, y: 364 } }, { bone: 'femur', p: { x: 24, y: 470 } }, { bone: 'patella', p: { x: 23, y: 553 } }],
};
const VASTUS: MuscleDef = {
  kind: 'spindle', id: 'vl', name: '外側広筋', width: 30, tendonA: 0.05, tendonB: 0.1, bulge: 0,
  path: [{ bone: 'femur', p: { x: -8, y: 420 } }, { bone: 'femur', p: { x: 3, y: 485 } }, { bone: 'patella', p: { x: 19, y: 556 } }],
};
const PAT_TENDON: MuscleDef = { kind: 'band', id: 'pt', name: '膝蓋腱', width: 4.5, path: [{ bone: 'patella', p: { x: 24, y: 579 } }, { bone: 'tibia', p: { x: 19, y: 603 } }] };
export const GASTRO: MuscleDef = {
  kind: 'spindle', id: 'gastro', name: '腓腹筋', width: 26, tendonA: 0.05, tendonB: 0.42, bulge: 1,
  path: [{ bone: 'femur', p: { x: -9, y: 560 } }, { bone: 'tibia', p: { x: -22, y: 640 } }, { bone: 'foot', p: { x: -25, y: 782 } }],
};
const SOLEUS: MuscleDef = {
  kind: 'spindle', id: 'soleus', name: 'ヒラメ筋', width: 19, tendonA: 0.05, tendonB: 0.35, bulge: 1,
  path: [{ bone: 'tibia', p: { x: -12, y: 610 } }, { bone: 'tibia', p: { x: -17, y: 682 } }, { bone: 'foot', p: { x: -24, y: 782 } }],
};
export const TIB_ANT: MuscleDef = {
  kind: 'spindle', id: 'ta', name: '前脛骨筋', width: 13, tendonA: 0.05, tendonB: 0.35, bulge: -1,
  path: [{ bone: 'tibia', p: { x: 22, y: 612 } }, { bone: 'tibia', p: { x: 26, y: 690 } }, { bone: 'foot', p: { x: 32, y: 778 } }],
};
export const BICEPS_LONG: MuscleDef = {
  kind: 'spindle', id: 'bb-l', name: '上腕二頭筋（長頭）', width: 15, tendonA: 0.2, tendonB: 0.1, bulge: -1,
  path: [{ bone: 'girdle', p: { x: -4, y: 156 } }, { bone: 'humerus', p: { x: 6, y: 186 } }, { bone: 'humerus', p: { x: 10, y: 250 } }, { bone: 'forearm', p: { x: 4, y: 316 } }],
};
const BICEPS_SHORT: MuscleDef = {
  kind: 'spindle', id: 'bb-s', name: '上腕二頭筋（短頭）', width: 12, tendonA: 0.12, tendonB: 0.12, bulge: -1,
  path: [{ bone: 'girdle', p: { x: 14, y: 162 } }, { bone: 'humerus', p: { x: 14, y: 240 } }, { bone: 'forearm', p: { x: 5, y: 318 } }],
};
export const TRICEPS: MuscleDef = {
  kind: 'spindle', id: 'tb', name: '上腕三頭筋', width: 18, tendonA: 0.08, tendonB: 0.15, bulge: 1,
  path: [{ bone: 'girdle', p: { x: -10, y: 176 } }, { bone: 'humerus', p: { x: -22, y: 240 } }, { bone: 'forearm', p: { x: -16, y: 292 } }],
};
const SCM_STERNAL: MuscleDef = {
  kind: 'spindle', id: 'scm-s', name: '胸鎖乳突筋（胸骨頭）', width: 12, tendonA: 0.12, tendonB: 0.1, bulge: 1,
  path: [{ bone: 'thorax', p: { x: 37, y: 160 } }, { bone: 'neck', p: { x: 10, y: 118 } }, { bone: 'head', p: { x: -8, y: 80 } }],
};
const SCM_CLAV: MuscleDef = {
  kind: 'spindle', id: 'scm-c', name: '胸鎖乳突筋（鎖骨頭）', width: 10, tendonA: 0.08, tendonB: 0.1, bulge: 1,
  path: [{ bone: 'girdle', p: { x: 26, y: 155 } }, { bone: 'neck', p: { x: 2, y: 121 } }, { bone: 'head', p: { x: -10, y: 82 } }],
};
const TRAP_UP: MuscleDef = {
  kind: 'sheet', id: 'trap', name: '僧帽筋（上部）',
  a1: { bone: 'head', p: { x: -49, y: 68 } }, a2: { bone: 'neck', p: { x: -35, y: 122 } },
  b1: { bone: 'girdle', p: { x: 2, y: 148 } }, b2: { bone: 'girdle', p: { x: -16, y: 151 } },
  bulges: [6, 0, 3, 7],
};
export const ERECTOR: MuscleDef = {
  kind: 'spindle', id: 'es', name: '脊柱起立筋', width: 20, tendonA: 0.04, tendonB: 0.05, bulge: -1,
  path: [{ bone: 'pelvis', p: { x: -50, y: 372 } }, { bone: 'lumbar', p: { x: -52, y: 330 } }, { bone: 'lumbar', p: { x: -50, y: 295 } }, { bone: 'thorax', p: { x: -56, y: 250 } }, { bone: 'thorax', p: { x: -60, y: 200 } }, { bone: 'thorax', p: { x: -52, y: 160 } }],
};
export const RECTUS_ABD: MuscleDef = {
  kind: 'spindle', id: 'ra', name: '腹直筋', width: 14, tendonA: 0.06, tendonB: 0.05, bulge: 1,
  path: [{ bone: 'pelvis', p: { x: 29, y: 400 } }, { bone: 'lumbar', p: { x: 46, y: 330 } }, { bone: 'thorax', p: { x: 48, y: 262 } }, { bone: 'thorax', p: { x: 43, y: 236 } }],
};

// ---------------- 図鑑 ----------------
export const ANATOMY: AnatomyEntry[] = [
  {
    id: 'scm', name: '胸鎖乳突筋', kana: 'きょうさにゅうとつきん', region: 'neck',
    plate: {
      muscles: [SCM_CLAV, SCM_STERNAL], show: ['skull', 'cspine', 'tspine', 'ribs', 'girdle'], labelIdx: [1, 1],
      motion: { keys: [{ a: {}, d: 1.6, hold: 0.8, cue: 'よい姿勢' }, { a: { neck: 28, head: -22, thorax: 6 }, d: 1.8, hold: 0.9, cue: '頭が前に出た姿勢' }] },
    },
    motionLabel: '頭が前に出た姿勢になる',
    plain: '耳の後ろから鎖骨・胸の骨へ、首の横を斜めに走る筋肉。顔を横に向けると浮き上がります。',
    origin: '胸骨頭：胸骨柄／鎖骨頭：鎖骨の内側',
    insertion: '側頭骨の乳様突起（耳の後ろの骨）',
    action: '両側：首を前に曲げる・頭を前に突き出す／片側：首を反対側へ回し、同じ側へ傾ける',
    posture: ['頭が前に出た姿勢（スマホを見る姿勢）では、縮こまったままになります。', '首のこりや頭の重さ、頭痛に関係することがあります。'],
    exercises: ['chin-tuck', 'wall-posture', 'neck-side-stretch'],
  },
  {
    id: 'trap-upper', name: '僧帽筋（上部）', kana: 'そうぼうきん', region: 'neck',
    plate: {
      muscles: [TRAP_UP], show: ['skull', 'cspine', 'tspine', 'ribs', 'girdle'], faint: ['arm'],
      motion: { keys: [{ a: {}, d: 1.4, hold: 0.8, cue: '肩の力を抜く' }, { a: { girdle: 20 }, d: 1.4, hold: 0.9, cue: '肩をすくめる' }] },
    },
    motionLabel: '肩をすくめる',
    plain: '首の後ろから肩の先へ広がる筋肉。いわゆる「肩こり」を感じやすいところです。',
    origin: '後頭骨・項靭帯（首の後ろ）・第7頸椎の棘突起',
    insertion: '鎖骨の外側1/3・肩峰',
    action: '肩甲骨を上げる（肩をすくめる）・上に回す。首を後ろへ反らす・横へ傾ける',
    posture: ['肩に力が入ったまま、肩が上がったままの状態が続くと、休む時間がなく張りやすくなります。', '腕や手の使い方（パソコン・スマホ・家事）でも働き続けるので、肩こりは首や肩だけでなく、腕の使い方も見ます。'],
    exercises: ['shoulder-shrug', 'neck-side-stretch', 'shoulder-roll'],
  },
  {
    id: 'biceps', name: '上腕二頭筋', kana: 'じょうわんにとうきん', region: 'arm',
    plate: {
      muscles: [BICEPS_SHORT, BICEPS_LONG], partners: [TRICEPS], show: ['girdle', 'arm'], faint: ['ribs', 'tspine', 'cspine'], labelIdx: [1, 1],
      motion: { keys: [{ a: { humerus: 4 }, d: 1.5, hold: 0.6, cue: 'ひじを伸ばす' }, { a: { forearm: -128, humerus: -6 }, d: 1.5, hold: 0.7, cue: 'ひじを曲げる' }] },
      labels: { origin: { x: 34, y: -18 }, insertion: { x: 34, y: 16 } },
    },
    motionLabel: 'ひじを曲げる',
    plain: '力こぶの筋肉。ひじを曲げ、手のひらを上に向けます。肩甲骨にもついています。',
    origin: '長頭：肩甲骨の関節上結節／短頭：肩甲骨の烏口突起',
    insertion: '橈骨粗面',
    action: 'ひじの屈曲・前腕の回外（手のひらを上に向ける）。肩を前に上げる働きも',
    posture: ['肩甲骨にもついているので、腕の使い方のくせは肩の位置にも影響します。', 'パソコンやスマホで腕を前に出し続けると、肩が前に出た姿勢のままになりやすく、肩こりの原因にもなります。'],
    partner: '上腕三頭筋',
    exercises: ['chest-open', 'forearm-stretch', 'wall-pushup'],
  },
  {
    id: 'erector', name: '脊柱起立筋', kana: 'せきちゅうきりつきん', region: 'trunk',
    plate: {
      muscles: [ERECTOR], partners: [RECTUS_ABD], show: ['lspine', 'tspine', 'pelvis', 'ribs'], faint: ['cspine', 'skull', 'thigh'],
      motion: { keys: [{ a: { lumbar: 24, thorax: 16, neck: 12, pelvis: 14, femur: -14 }, d: 1.8, hold: 0.6, cue: '前にかがむ' }, { a: { lumbar: -6, thorax: -3 }, d: 1.8, hold: 0.8, cue: '体を起こす' }] },
      labels: { origin: { x: -36, y: 16 }, insertion: { x: -36, y: -14 } },
    },
    motionLabel: '前かがみから体を起こす',
    plain: '背骨の両わきを、骨盤から首まで縦に走る長い筋肉。姿勢を保つ柱です。',
    origin: '仙骨・腸骨稜・腰椎の棘突起',
    insertion: '肋骨・胸椎と頸椎の突起・耳の後ろ（場所によって3つの筋肉に分かれる）',
    action: '背骨を伸ばす（体を起こす・反らす）・横に倒す。前かがみのときは体を支えてブレーキをかける',
    posture: ['前かがみの姿勢が続くと、引き伸ばされたまま働き続けることになり、張りやすくなります。', '反り腰の人は逆に、縮んだまま硬くなりがちです。同じ「腰の張り」でも理由が違います。'],
    partner: '腹直筋',
    exercises: ['cat-cow', 'child-pose', 'knees-to-chest', 'bird-dog'],
  },
  {
    id: 'rectus-abd', name: '腹直筋', kana: 'ふくちょくきん', region: 'trunk',
    plate: {
      muscles: [RECTUS_ABD], partners: [ERECTOR], show: ['lspine', 'tspine', 'pelvis', 'ribs'], faint: ['cspine', 'skull', 'thigh'],
      motion: { keys: [{ a: { lumbar: -4, thorax: -3 }, d: 1.6, hold: 0.7, cue: '体を起こす' }, { a: { lumbar: 20, thorax: 20, neck: 14 }, d: 1.6, hold: 0.8, cue: '体を丸める' }] },
      labels: { origin: { x: 34, y: 14 }, insertion: { x: 34, y: -16 } },
    },
    motionLabel: '体を丸める',
    plain: 'お腹の前を縦に走る筋肉。いわゆる「腹筋」です。',
    origin: '恥骨（恥骨結合・恥骨稜）',
    insertion: '第5〜7肋軟骨・胸骨の剣状突起',
    action: '体幹の屈曲（体を丸める）。骨盤を後ろに傾ける',
    posture: ['お腹の筋肉がうまく働かないと、骨盤が前に傾いて反り腰になり、腰の筋肉ばかりに負担がかかります。', '猫背で胸とおへそが近づいたままだと、縮こまって呼吸も浅くなりやすくなります。'],
    partner: '脊柱起立筋',
    exercises: ['dead-bug', 'knee-plank', 'draw-in', 'pelvic-tilt'],
  },
  {
    id: 'iliopsoas', name: '腸腰筋', kana: 'ちょうようきん', region: 'hip',
    plate: {
      muscles: [PSOAS, ILIACUS], partners: [GMAX], show: ['lspine', 'pelvis', 'thigh'], faint: ['tspine', 'ribs', 'shin', 'foot'],
      motion: { keys: [{ a: {}, d: 1.5, hold: 0.6, cue: '脚を下ろす' }, { a: { femur: -80, tibia: 85 }, d: 1.6, hold: 0.7, cue: '太ももを上げる' }] },
      labels: { origin: { x: 34, y: -14 }, insertion: { x: -36, y: 18 } },
    },
    motionLabel: '股関節を曲げる（太ももを上げる）',
    plain: '背骨と太ももをつなぐ、体の奥にある筋肉。脚を前に振り出すときに働きます。',
    origin: '大腰筋：第12胸椎〜第4腰椎の椎体・横突起／腸骨筋：骨盤の内側（腸骨窩）',
    insertion: '大腿骨の小転子',
    action: '股関節の屈曲（太ももを前に上げる）。大腰筋は腰の骨を前に引き、背骨を支える働きも',
    posture: ['座っている間は、ずっと縮んだ状態になります。長く座る生活が続くと硬くなりやすい筋肉です。', '硬くなると、立ったときに腰の骨を前に引っぱり、骨盤が前に傾いて反り腰になりやすくなります。腰の痛みの原因のひとつです。'],
    partner: '大殿筋',
    exercises: ['half-kneel-hip-flexor', 'marching-sit', 'marching-stand'],
  },
  {
    id: 'gmax', name: '大殿筋', kana: 'だいでんきん', region: 'hip',
    plate: {
      muscles: [GMAX], show: ['lspine', 'pelvis', 'thigh'], faint: ['shin', 'tspine'],
      motion: { keys: [{ a: { femur: -45, tibia: 40 }, d: 1.6, hold: 0.5, cue: '脚を前に' }, { a: { femur: 18, tibia: 4 }, d: 1.6, hold: 0.8, cue: '脚を後ろへ（お尻を締める）' }] },
      labels: { origin: { x: -34, y: -16 }, insertion: { x: 36, y: 14 } },
    },
    motionLabel: '股関節を伸ばす（脚を後ろへ）',
    plain: 'お尻のいちばん大きな筋肉。立つ・歩く・階段で体を持ち上げます。',
    origin: '腸骨の後ろ・仙骨・尾骨の後面',
    insertion: '大腿骨の殿筋粗面・腸脛靭帯',
    action: '股関節の伸展（脚を後ろへ）・外旋。立ち上がる・階段を上る・歩くときに体を前へ押し出す',
    posture: ['お尻がうまく使えないと、その分の仕事が腰や太ももの裏・ひざに回り、腰痛やひざの痛みにつながることがあります。', '座りっぱなしでお尻が圧迫され続けると、お尻まわりの血流が悪くなります（うっ血）。これも腰の痛みの原因のひとつと考えています。'],
    partner: '腸腰筋',
    exercises: ['bridge', 'donkey-kick', 'sit-to-stand', 'chair-squat'],
  },
  {
    id: 'hamstrings', name: 'ハムストリングス', kana: 'はむすとりんぐす', region: 'thigh',
    plate: {
      muscles: [SEMI, BICEPS_FEM], partners: [RECTUS_FEM], show: ['pelvis', 'thigh', 'shin', 'foot'], faint: ['lspine'], labelIdx: [1, 1],
      motion: { keys: [{ a: {}, d: 1.5, hold: 0.6, cue: 'ひざを伸ばす' }, { a: { femur: 10, tibia: 105 }, d: 1.6, hold: 0.7, cue: 'ひざを曲げる' }] },
      labels: { origin: { x: -38, y: -12 }, insertion: { x: -38, y: 14 } },
    },
    motionLabel: 'ひざを曲げる',
    plain: '太ももの裏にある3つの筋肉のまとまり。ひざを曲げ、脚を後ろへ引きます。',
    origin: '坐骨結節（座ったときに座面に当たる骨）',
    insertion: '大腿二頭筋：腓骨頭／半腱様筋・半膜様筋：脛骨の内側',
    action: 'ひざの屈曲・股関節の伸展',
    posture: ['硬くなると骨盤を下に引っぱり、骨盤が後ろに倒れて背中が丸くなりやすくなります。', '前かがみのとき骨盤が動かない分、腰ばかりが曲がって負担が集中します。'],
    partner: '大腿四頭筋',
    exercises: ['hamstring-chair', 'bridge'],
  },
  {
    id: 'quadriceps', name: '大腿四頭筋', kana: 'だいたいしとうきん', region: 'thigh',
    plate: {
      muscles: [VASTUS, RECTUS_FEM, PAT_TENDON], partners: [BICEPS_FEM], show: ['pelvis', 'thigh', 'shin', 'foot'], faint: ['lspine', 'tspine'], labelIdx: [1, 2],
      motion: { keys: [{ a: { femur: -85, tibia: 92, foot: -5 }, d: 1.5, hold: 0.6, cue: 'ひざを曲げる' }, { a: { femur: -85, tibia: 2, foot: -5 }, d: 1.5, hold: 0.8, cue: 'ひざを伸ばす' }] },
      labels: { origin: { x: -10, y: -26 }, insertion: { x: 10, y: 26 } },
    },
    motionLabel: 'ひざを伸ばす（座って）',
    plain: '太ももの前の大きな筋肉。ひざのお皿を通ってすねにつき、ひざを伸ばします。',
    origin: '大腿直筋：骨盤の下前腸骨棘／広筋（外側・内側・中間）：大腿骨',
    insertion: '膝蓋骨（ひざのお皿）を通り、膝蓋腱で脛骨粗面へ',
    action: 'ひざの伸展。大腿直筋は股関節の屈曲も',
    posture: ['硬くなると、ひざのお皿の動きが悪くなり、ひざの前の痛みにつながることがあります。', '大腿直筋は骨盤にもつくので、硬いと骨盤が前に傾き、反り腰の原因にもなります。'],
    partner: 'ハムストリングス',
    exercises: ['quad-set', 'seated-knee-ext', 'standing-quad-stretch', 'chair-squat'],
  },
  {
    id: 'calf', name: '下腿三頭筋', kana: 'かたいさんとうきん', region: 'lower',
    plate: {
      muscles: [SOLEUS, GASTRO], partners: [TIB_ANT], show: ['shin', 'foot'], faint: ['thigh'], labelIdx: [1, 1],
      motion: { keys: [{ a: { foot: -18 }, d: 1.4, hold: 0.6, cue: 'つま先を上げる' }, { a: { foot: 38 }, d: 1.4, hold: 0.8, cue: 'つま先を下げる（かかとを上げる）' }] },
      labels: { origin: { x: -36, y: -12 }, insertion: { x: -34, y: 18 } },
    },
    motionLabel: 'つま先を下げる（かかとを上げる）',
    plain: 'ふくらはぎの筋肉。アキレス腱でかかとにつき、歩くときに地面を蹴り出します。',
    origin: '腓腹筋：大腿骨の下の端（内側・外側上顆）／ヒラメ筋：脛骨・腓骨の後ろ',
    insertion: 'アキレス腱となって踵骨（かかとの骨）へ',
    action: '足関節の底屈（つま先を下げる・かかとを上げる）。腓腹筋はひざを曲げる働きも',
    posture: ['硬くなると足首が曲がりにくくなり、しゃがむ・歩くときに、ひざや腰がその分をかばって負担がかかります。', '足の血液を心臓へ戻すポンプの役目もしているので、動かさないとむくみやすくなります。'],
    partner: '前脛骨筋',
    exercises: ['calf-raise', 'calf-stretch-wall', 'ankle-pump'],
  },
];

export const ANATOMY_BY_ID: Record<string, AnatomyEntry> = Object.fromEntries(ANATOMY.map((e) => [e.id, e]));
