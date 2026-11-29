// からだ図鑑：体幹・股関節・太もも・すね・足の筋肉（図・文章は院のオリジナル。起始・停止・作用は一般的な解剖学の内容）
import { A, group, mo, sh, sp } from './build';
import type { MuscleDef } from './engine';
import { BICEPS_FEM, GASTRO, RECTUS_ABD, TIB_ANT } from './plates';

const TRUNK_SIDE = { show: ['tspine', 'lspine', 'ribs', 'pelvis'], faint: ['cspine', 'skull', 'thigh'] } as const;
const TRUNK_FRONT = { show: ['ribs', 'lspine', 'pelvis'], faint: ['tspine', 'girdleR', 'girdleL', 'thighR', 'thighL'], focus: { x0: -95, y0: 160, x1: 95, y1: 440 } } as const;
const HIP_BACK = { show: ['pelvis', 'lspine', 'thighR'], faint: ['shinR', 'thighL', 'shinL'], focus: { x0: -120, y0: 290, x1: 40, y1: 500 } } as const;
const ADD_FRONT = { show: ['pelvis', 'thighR', 'thighL'], faint: ['shinR', 'shinL', 'lspine'], focus: { x0: -120, y0: 300, x1: 70, y1: 610 } } as const;
const SEAT_FRONT = { show: ['pelvis', 'thighR', 'shinR', 'footR'], faint: ['lspine', 'thighL', 'shinL', 'footL'] } as const;
const LEG_SIDE = { show: ['shin', 'foot'], faint: ['thigh'] } as const;
const LEG_BACK = { show: ['shinR', 'footR'], faint: ['thighR', 'shinL', 'footL'], focus: { x0: -75, y0: 570, x1: 5, y1: 810 } } as const;

const SIDE_BEND = mo({}, 'まっすぐ', { lumbar: -14, thorax: -10 }, '体を横に倒す');
const HIP_ABD = mo({}, '脚をそろえる', { femurR: 30 }, '脚を横に開く（外転）');
const HIP_ADD = mo({ femurR: 30 }, '脚を横に開く', { femurR: -8 }, '脚を閉じる（内転）');
const HIP_ER = mo({}, '座って脚をまっすぐ', { tibiaR: -40 }, '脚を外にひねる（外旋：足先は内へ）', { s0: { femurR: 0.25 } });
const QUAD_EXT = mo({ femur: -85, tibia: 92, foot: -5 }, 'ひざを曲げる', { femur: -85, tibia: 2, foot: -5 }, 'ひざを伸ばす');
const INVERT = mo({}, '足をまっすぐ', { footR: -20 }, '足の裏を内に向ける（内がえし）');
const EVERT = mo({}, '足をまっすぐ', { footR: 15 }, '足の裏を外に向ける（外がえし）');

const EO: MuscleDef = sh('eo', '外腹斜筋', A('thorax', -56, 205), A('thorax', -50, 276), A('pelvis', -4, 330), A('pelvis', -62, 336), [3, 0, 3, 4]);
const IO: MuscleDef = sh('io', '内腹斜筋', A('pelvis', -62, 338), A('pelvis', -34, 372), A('thorax', -50, 272), A('thorax', -6, 262), [3, 0, 3, 3]);
const GMED: MuscleDef = sh('gmed', '中殿筋', A('pelvis', -30, 324), A('pelvis', -66, 334), A('femurR', -58, 392), A('femurR', -66, 400), [5, 0, 3, 6]);
const ADD_LONG: MuscleDef = sp('al', '長内転筋', 13, [A('pelvis', -8, 400), A('femurR', -34, 470)], { ta: 0.12 });
const EHL: MuscleDef = sp('ehl', '長母趾伸筋', 9, [A('tibia', 10, 680), A('tibia', 16, 730), A('foot', 30, 774), A('toes', 84, 792)], { tb: 0.4, b: -1 });
const FDL: MuscleDef = sp('fdl', '長趾屈筋', 10, [A('tibia', -8, 650), A('tibia', -6, 730), A('foot', -6, 780), A('foot', 30, 796), A('toes', 80, 799)], { tb: 0.55, b: 1 });
const PER_L: MuscleDef = sp('pl2', '長腓骨筋', 10, [A('tibiaR', -48, 604), A('tibiaR', -50, 700), A('tibiaR', -48, 768), A('footR', -30, 800), A('footR', -14, 796)], { tb: 0.5, b: 1 });
const TIB_POST: MuscleDef = sp('tp', '後脛骨筋', 11, [A('tibiaR', -32, 640), A('tibiaR', -24, 720), A('tibiaR', -16, 762), A('footR', -12, 790)], { tb: 0.35, b: -1 });

const ADD_NOTE = '内ももの筋肉が硬いと股関節が開きにくく、弱いと歩くときに骨盤やひざが外へぶれやすくなります。';
const HIP_NOTE = '股関節やお尻をうまく使えないと、ひざや腰に負担が回ってくることがあります。';

export const LOWER = [
  ...group('trunk', [
    {
      id: 'multifidus', name: '多裂筋', kana: 'たれつきん',
      plate: { ...TRUNK_SIDE, muscles: [sp('mf', '多裂筋', 10, [A('pelvis', -44, 362), A('lumbar', -44, 322), A('lumbar', -42, 290), A('thorax', -44, 262)], { b: -1 })], partners: [RECTUS_ABD], motion: mo({ lumbar: 16, pelvis: 6, femur: -6 }, '腰を丸める', { lumbar: -8 }, '腰を反らす（背骨を支える）'), labels: { origin: { x: -34, y: 14 }, insertion: { x: -34, y: -14 } } },
      motionLabel: '背骨を1つずつ支える・反らす', plain: '背骨のすぐ横、いちばん深いところで、骨と骨を短くつなぐ筋肉。背骨を1つずつ安定させます。',
      origin: '仙骨・腸骨・腰椎の乳頭突起・胸椎と頸椎の横突起', insertion: '2〜4つ上の椎骨の棘突起',
      action: '背骨を安定させる・反らす・反対側へ回す',
      posture: ['腰痛のある人では働きが落ちやすいといわれる筋肉です。表面の大きな筋肉ばかりが張る原因にもなります。'], partner: '腹直筋', exercises: ['bird-dog', 'cat-cow'],
    },
    {
      id: 'external-oblique', name: '外腹斜筋', kana: 'がいふくしゃきん',
      plate: { view: 'front', ...TRUNK_FRONT, muscles: [EO], motion: SIDE_BEND, labels: { origin: { x: -30, y: -16 }, insertion: { x: 34, y: 16 } } },
      motionLabel: '体を横に倒す', plain: 'わき腹のいちばん外側の筋肉。肋骨から斜め下・内側へ、ズボンのポケットに手を入れる向きに走ります。',
      origin: '第5〜12肋骨の外面', insertion: '腸骨稜・鼡径靭帯・白線（お腹の真ん中のすじ）',
      action: '体を丸める・同じ側へ倒す・反対側へひねる。お腹を引き締める',
      posture: ['内腹斜筋・腹横筋と一緒にお腹のコルセットになり、腰を守ります。'], exercises: ['side-plank', 'dead-bug', 'side-bend'],
    },
    {
      id: 'internal-oblique', name: '内腹斜筋', kana: 'ないふくしゃきん',
      plate: { view: 'front', ...TRUNK_FRONT, muscles: [IO], partners: [EO], motion: SIDE_BEND, labels: { origin: { x: -30, y: 18 }, insertion: { x: 34, y: -16 } } },
      motionLabel: '体を横に倒す', plain: '外腹斜筋の奥にある筋肉。骨盤から斜め上・内側へ、外腹斜筋と交差する向きに走ります。',
      origin: '胸腰筋膜・腸骨稜・鼡径靭帯', insertion: '第10〜12肋骨の下縁・白線',
      action: '体を丸める・同じ側へ倒す・同じ側へひねる。お腹を引き締める', partner: '外腹斜筋', exercises: ['side-plank', 'dead-bug'],
    },
    {
      id: 'transversus', name: '腹横筋', kana: 'ふくおうきん',
      plate: { ...TRUNK_SIDE, muscles: [sh('tra', '腹横筋', A('thorax', -30, 270), A('pelvis', -36, 345), A('belly', 46, 272), A('belly', 36, 352), [2, 0, 2, 2])], motion: mo({}, 'お腹をゆるめる', { belly: -5 }, 'お腹をへこませる（ドローイン）'), labels: { origin: { x: -34, y: -16 }, insertion: { x: 34, y: -16 } } },
      motionLabel: 'お腹をへこませる', plain: 'お腹をぐるりと横向きに巻く、いちばん深い腹筋。天然のコルセットです。',
      origin: '第7〜12肋軟骨の内面・胸腰筋膜・腸骨稜・鼡径靭帯', insertion: '白線（腹直筋鞘）',
      action: 'お腹を引き締めて、お腹の中の圧を高める。腰と骨盤を安定させる',
      posture: ['手足を動かすより先に働いて腰を守る筋肉。働きが遅れると腰を痛めやすくなります。'], exercises: ['draw-in', 'dead-bug', 'knee-plank'],
    },
    {
      id: 'diaphragm', name: '横隔膜', kana: 'おうかくまく',
      plate: { ...TRUNK_SIDE, muscles: [sp('dia', '横隔膜', 9, [A('thorax', 44, 250), A('dia', 16, 212), A('dia', -14, 214), A('lumbar', -16, 300)], { ta: 0.05, tb: 0.15 })], motion: mo({}, '息を吐く（ドームが上がる）', { dia: 1.3, belly: 3 }, '息を吸う（ドームが下がる）'), labels: { origin: { x: 34, y: 14 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '息を吸う（ドームが下がる）', plain: '胸とお腹を仕切るドーム型の筋肉。縮むとドームが下がり、肺に空気が入ります。呼吸の主役です。',
      origin: '胸骨の剣状突起・第7〜12肋軟骨の内面・腰椎（第1〜3）の前面', insertion: '腱中心（ドームの頂上）',
      action: '息を吸う。お腹の中の圧を高めて体幹を安定させる',
      posture: ['猫背や浅い呼吸が続くと動きが小さくなり、首や肩の筋肉で呼吸するようになって、こりにつながります。', '自律神経の整え方として、ゆっくりした腹式呼吸を大切にしています。'], exercises: ['belly-breath', 'draw-in'],
    },
    {
      id: 'quadratus', name: '腰方形筋', kana: 'ようほうけいきん',
      plate: { view: 'back', show: ['lspine', 'tspine', 'ribs', 'pelvis'], faint: ['thighR', 'thighL'], focus: { x0: -100, y0: 220, x1: 80, y1: 420 }, muscles: [sp('ql', '腰方形筋', 14, [A('pelvis', -42, 326), A('lumbar', -30, 300), A('thorax', -34, 282)], { b: 1 })], motion: SIDE_BEND, labels: { origin: { x: 34, y: 16 }, insertion: { x: 34, y: -16 } } },
      motionLabel: '体を横に倒す（骨盤を引き上げる）', plain: '腰の奥で、骨盤と一番下の肋骨・腰の骨をつなぐ四角い筋肉。',
      origin: '腸骨稜の後部・腸腰靭帯', insertion: '第12肋骨・第1〜4腰椎の横突起',
      action: '体を同じ側へ倒す・骨盤を引き上げる・腰を反らすのを助ける',
      posture: ['片側に体重をかけて立つくせや、脚を組むくせで片側だけ硬くなりやすく、腰の片側の痛みに関係することがあります。'], exercises: ['side-bend', 'side-plank'],
    },
  ]),
  ...group('hip', [
    {
      id: 'gmed', name: '中殿筋', kana: 'ちゅうでんきん',
      plate: { view: 'back', ...HIP_BACK, muscles: [GMED], motion: HIP_ABD, labels: { origin: { x: 30, y: -18 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '脚を横に開く（外転）', plain: 'お尻の横にある扇形の筋肉。片脚で立ったとき、骨盤が反対側に落ちないように支えます。',
      origin: '腸骨の外面（腸骨稜の下）', insertion: '大腿骨の大転子',
      action: '脚を横に開く（外転）。片脚立ち・歩くときに骨盤を水平に保つ',
      posture: ['弱いと歩くたびに骨盤が左右にゆれ、腰やひざの内側に負担がかかります。', HIP_NOTE], exercises: ['side-lying-abduction', 'single-leg-stand'],
    },
    {
      id: 'gmin', name: '小殿筋', kana: 'しょうでんきん',
      plate: { view: 'back', ...HIP_BACK, muscles: [sh('gmin', '小殿筋', A('pelvis', -38, 338), A('pelvis', -60, 346), A('femurR', -60, 388), A('femurR', -62, 394), [3, 0, 2, 3])], partners: [GMED], motion: HIP_ABD, labels: { origin: { x: 30, y: -18 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '脚を横に開く（外転）', plain: '中殿筋のさらに奥にある小さな扇形の筋肉。股関節を安定させます。',
      origin: '腸骨の外面（中殿筋より下）', insertion: '大腿骨の大転子（前面）',
      action: '脚を横に開く・内にひねる。股関節を安定させる',
      posture: ['硬くなると、お尻から太ももの外側・すねにかけて痛みやしびれのような感覚が出ることがあります。'], partner: '中殿筋', exercises: ['side-lying-abduction'],
    },
    {
      id: 'tfl', name: '大腿筋膜張筋', kana: 'だいたいきんまくちょうきん',
      plate: { view: 'front', show: ['pelvis', 'thighR', 'shinR'], faint: ['lspine', 'thighL', 'shinL', 'footR'], muscles: [sp('tfl', '大腿筋膜張筋', 13, [A('pelvis', -64, 346), A('femurR', -66, 420), A('femurR', -60, 520), A('tibiaR', -44, 592)], { tb: 0.68, b: 1 })], partners: [ADD_LONG], motion: HIP_ABD, labels: { origin: { x: 30, y: -16 }, insertion: { x: -34, y: 14 } } },
      motionLabel: '脚を横に開く', plain: '骨盤の前の出っぱりから、太ももの外側を下る長い腱（腸脛靭帯）につながる筋肉。',
      origin: '上前腸骨棘', insertion: '腸脛靭帯を通って、脛骨の外側（ガーディ結節）',
      action: '脚を開く・前に上げる・内にひねる。ひざの外側を安定させる',
      posture: ['お尻の筋肉の代わりにがんばりすぎると硬くなり、太ももの外側の張りやひざの外側の痛みにつながることがあります。'], partner: '長内転筋', exercises: ['side-lying-abduction'],
    },
    {
      id: 'piriformis', name: '梨状筋', kana: 'りじょうきん',
      plate: { view: 'front', ...SEAT_FRONT, muscles: [sp('pir', '梨状筋', 11, [A('pelvis', -14, 372), A('pelvis', -36, 378), A('fTwistR', -62, 394)], { tb: 0.15 })], motion: HIP_ER, labels: { origin: { x: 30, y: -16 }, insertion: { x: -32, y: -16 } } },
      motionLabel: '脚を外にひねる（外旋）', plain: 'お尻の奥で、仙骨から太ももの骨の外側（大転子）へ横に走る筋肉。すぐそばを坐骨神経が通ります。',
      origin: '仙骨の前面', insertion: '大腿骨の大転子（上端）',
      action: '脚を外にひねる（外旋）。股関節を曲げた姿勢では脚を開く',
      posture: ['硬くなると近くを通る坐骨神経を刺激して、お尻から脚の痛みやしびれ（梨状筋症候群）の原因になることがあります。', '座りすぎでお尻が圧迫されると、まわりの血流も悪くなります。'], exercises: ['figure4-sit'],
    },
    {
      id: 'deep-rotators', name: '深層外旋六筋', kana: 'しんそうがいせんろっきん',
      plate: { view: 'front', ...SEAT_FRONT, muscles: [sp('oi', '内閉鎖筋・双子筋', 9, [A('pelvis', -20, 404), A('pelvis', -30, 416), A('fTwist2R', -58, 398)]), sp('qf', '大腿方形筋', 9, [A('pelvis', -30, 424), A('fTwist2R', -54, 404)])], motion: HIP_ER, labels: { origin: { x: 30, y: 16 }, insertion: { x: -32, y: -16 } } },
      motionLabel: '脚を外にひねる（外旋）', plain: 'お尻のいちばん奥で、股関節を後ろから支える6つの小さな筋肉（梨状筋・上下双子筋・内外閉鎖筋・大腿方形筋）。',
      origin: '仙骨・坐骨・閉鎖孔のまわり', insertion: '大腿骨の大転子・転子窩',
      action: '脚を外にひねる（外旋）。股関節の骨頭を関節に安定させる', exercises: ['figure4-sit', 'butterfly'],
    },
    {
      id: 'sartorius', name: '縫工筋', kana: 'ほうこうきん',
      plate: { show: ['pelvis', 'thigh', 'shin', 'lspine'], faint: ['foot'], muscles: [sp('sart', '縫工筋', 10, [A('pelvis', 34, 348), A('femur', 24, 440), A('femur', 4, 540), A('tibia', 2, 604)], { ta: 0.04, tb: 0.1, b: -1 })], motion: mo({}, '立つ', { femur: -60, tibia: 70 }, '股関節とひざを曲げる（あぐらの動き）'), labels: { origin: { x: 34, y: -14 }, insertion: { x: -34, y: 14 } } },
      motionLabel: '股関節とひざを曲げる', plain: '骨盤の前から太ももを斜めに横切り、ひざの内側へつく、体でいちばん長い筋肉。',
      origin: '上前腸骨棘', insertion: '脛骨の内側（鵞足）',
      action: '股関節を曲げる・開く・外にひねる。ひざを曲げる（あぐらをかく動き）',
      posture: ['ひざの内側（鵞足）の痛みに関係することがあります。'], exercises: ['butterfly'],
    },
    {
      id: 'pectineus', name: '恥骨筋', kana: 'ちこつきん',
      plate: { view: 'front', ...ADD_FRONT, muscles: [sp('pect', '恥骨筋', 11, [A('pelvis', -20, 394), A('femurR', -40, 420)])], partners: [GMED], motion: HIP_ADD, labels: { origin: { x: 30, y: -16 }, insertion: { x: -32, y: 16 } } },
      motionLabel: '脚を閉じる（内転）', plain: '内転筋のいちばん上にある、短い四角い筋肉。',
      origin: '恥骨の恥骨櫛', insertion: '大腿骨の恥骨筋線',
      action: '脚を閉じる（内転）・前に上げる（屈曲）', posture: [ADD_NOTE], partner: '中殿筋', exercises: ['butterfly', 'inner-thigh-ball'],
    },
    {
      id: 'adductor-longus', name: '長内転筋', kana: 'ちょうないてんきん',
      plate: { view: 'front', ...ADD_FRONT, muscles: [ADD_LONG], partners: [GMED], motion: HIP_ADD, labels: { origin: { x: 30, y: -16 }, insertion: { x: 34, y: 16 } } },
      motionLabel: '脚を閉じる（内転）', plain: '内ももの前側にある三角形の筋肉。脚を閉じたとき、内もものつけ根に浮き出るすじです。',
      origin: '恥骨（恥骨結節の下）', insertion: '大腿骨の粗線（中央1/3）',
      action: '脚を閉じる（内転）・前に上げるのを助ける', posture: [ADD_NOTE], partner: '中殿筋', exercises: ['butterfly', 'inner-thigh-ball'],
    },
    {
      id: 'adductor-brevis', name: '短内転筋', kana: 'たんないてんきん',
      plate: { view: 'front', ...ADD_FRONT, muscles: [sp('ab', '短内転筋', 12, [A('pelvis', -14, 412), A('femurR', -40, 440)])], partners: [GMED], motion: HIP_ADD, labels: { origin: { x: 30, y: 16 }, insertion: { x: -32, y: 16 } } },
      motionLabel: '脚を閉じる（内転）', plain: '長内転筋の奥にある短い内転筋。',
      origin: '恥骨の下枝', insertion: '大腿骨の粗線（上部）',
      action: '脚を閉じる（内転）', posture: [ADD_NOTE], partner: '中殿筋', exercises: ['butterfly', 'inner-thigh-ball'],
    },
    {
      id: 'adductor-magnus', name: '大内転筋', kana: 'だいないてんきん',
      plate: { view: 'front', ...ADD_FRONT, muscles: [sh('am', '大内転筋', A('pelvis', -14, 418), A('pelvis', -30, 428), A('femurR', -44, 450), A('femurR', -22, 556), [3, 0, 6, 3])], partners: [GMED], motion: HIP_ADD, labels: { origin: { x: 30, y: 16 }, insertion: { x: 34, y: 16 } } },
      motionLabel: '脚を閉じる（内転）', plain: '内ももの奥にある、内転筋の中でいちばん大きな筋肉。後ろの部分は太ももの裏の筋肉のようにも働きます。',
      origin: '恥骨の下枝・坐骨枝・坐骨結節', insertion: '大腿骨の粗線・内転筋結節',
      action: '脚を閉じる（内転）。後ろの部分は脚を後ろへ引く（伸展）', posture: [ADD_NOTE], partner: '中殿筋', exercises: ['butterfly', 'inner-thigh-ball'],
    },
    {
      id: 'gracilis', name: '薄筋', kana: 'はっきん',
      plate: { view: 'front', show: ['pelvis', 'thighR', 'thighL', 'shinR'], faint: ['shinL', 'lspine'], muscles: [sp('grac', '薄筋', 8, [A('pelvis', -6, 410), A('femurR', -14, 520), A('tibiaR', -14, 606)], { tb: 0.15 })], partners: [GMED], motion: HIP_ADD, labels: { origin: { x: 30, y: -16 }, insertion: { x: 34, y: 16 } } },
      motionLabel: '脚を閉じる（内転）', plain: '内ももの一番内側を、恥骨からひざの内側まで走る細長い筋肉。',
      origin: '恥骨（恥骨結合の近く）', insertion: '脛骨の内側（鵞足）',
      action: '脚を閉じる（内転）・ひざを曲げる・内にひねる', posture: [ADD_NOTE], partner: '中殿筋', exercises: ['butterfly', 'inner-thigh-ball'],
    },
  ]),
  ...group('thigh', [
    {
      id: 'vastus-medialis', name: '内側広筋', kana: 'ないそくこうきん',
      plate: { show: ['pelvis', 'thigh', 'shin', 'foot'], faint: ['lspine', 'tspine'], muscles: [sp('vm', '内側広筋', 22, [A('femur', 4, 470), A('femur', 10, 530), A('patella', 20, 558)], { ta: 0.3, tb: 0.06, b: -1 })], partners: [BICEPS_FEM], motion: QUAD_EXT, labels: { origin: { x: -10, y: -26 }, insertion: { x: 10, y: -26 } } },
      motionLabel: 'ひざを伸ばす（座って）', plain: '太ももの前の内側、ひざのお皿のすぐ上で、しずく型にふくらむ筋肉。大腿四頭筋のひとつです。',
      origin: '大腿骨の粗線（内側唇）', insertion: '膝蓋骨の内側を通り、膝蓋腱で脛骨粗面へ',
      action: 'ひざを伸ばす。最後まで伸ばしきる動きと、ひざのお皿を内側へ引いて安定させる',
      posture: ['ひざを痛めると真っ先に細くなりやすい筋肉です。ひざのお皿の動きのバランスに大切です。'], partner: 'ハムストリングス', exercises: ['quad-set', 'seated-knee-ext'],
    },
    {
      id: 'popliteus', name: '膝窩筋', kana: 'しっかきん',
      plate: { show: ['thigh', 'shin'], faint: ['foot', 'pelvis'], focus: { x0: -60, y0: 520, x1: 50, y1: 680 }, muscles: [sp('pop', '膝窩筋', 9, [A('femur', -6, 570), A('tibia', -8, 614)], { ta: 0.15 })], motion: mo({}, 'ひざを伸ばす', { tibia: 45 }, 'ひざを曲げはじめる（ロックを外す）'), labels: { origin: { x: -34, y: -14 }, insertion: { x: -34, y: 14 } } },
      motionLabel: 'ひざを曲げはじめる', plain: 'ひざの裏の奥にある小さな筋肉。伸びきったひざの「ロック」を外して、曲げはじめを助けます。',
      origin: '大腿骨の外側顆', insertion: '脛骨の後面（上部）',
      action: 'すねを内にひねって、ひざのロックを外す。ひざを曲げるのを助ける',
      posture: ['ひざの裏の痛みに関係することがあります。'], exercises: ['soft-knee-stand'],
    },
  ]),
  ...group('lower', [
    {
      id: 'tib-ant', name: '前脛骨筋', kana: 'ぜんけいこつきん',
      plate: { ...LEG_SIDE, muscles: [TIB_ANT], partners: [GASTRO], motion: mo({ foot: 20 }, 'つま先を下げる', { foot: -18 }, 'つま先を上げる（背屈）'), labels: { origin: { x: 34, y: -14 }, insertion: { x: 34, y: 14 } } },
      motionLabel: 'つま先を上げる（背屈）', plain: 'すねの骨のすぐ外側を走る筋肉。歩くときにつま先を持ち上げ、つまずかないようにします。',
      origin: '脛骨の外側面（上半分）・骨間膜', insertion: '内側楔状骨・第1中足骨の底',
      action: 'つま先を上げる（背屈）・足の裏を内に向ける（内がえし）',
      posture: ['弱いとつま先が上がらず、つまずきやすくなります。歩き方の確認でよく見る筋肉です。'], partner: '下腿三頭筋', exercises: ['toe-raise', 'ankle-pump'],
    },
    {
      id: 'edl', name: '長趾伸筋', kana: 'ちょうししんきん',
      plate: { ...LEG_SIDE, muscles: [sp('edl', '長趾伸筋', 10, [A('tibia', 8, 606), A('tibia', 14, 690), A('foot', 26, 772), A('toes', 80, 790)], { tb: 0.45, b: -1 })], partners: [FDL], motion: mo({ foot: 10, toes: 15 }, '足先を下げる', { foot: -15, toes: -30 }, '足の指を反らす'), labels: { origin: { x: 34, y: -14 }, insertion: { x: 30, y: -18 } } },
      motionLabel: '足の指を反らす', plain: 'すねの外側から、足の甲を通って4本の指（2〜5趾）へつく筋肉。',
      origin: '脛骨の外側顆・腓骨の前面・骨間膜', insertion: '第2〜5趾の中節骨・末節骨（甲側）',
      action: '足の指を反らす（伸展）・つま先を上げる（背屈）', partner: '長趾屈筋', exercises: ['toe-raise'],
    },
    {
      id: 'ehl', name: '長母趾伸筋', kana: 'ちょうぼししんきん',
      plate: { ...LEG_SIDE, muscles: [EHL], motion: mo({ foot: 10, toes: 15 }, '足先を下げる', { foot: -15, toes: -30 }, '親指を反らす'), labels: { origin: { x: 34, y: -14 }, insertion: { x: 30, y: -18 } } },
      motionLabel: '足の親指を反らす', plain: 'すねの真ん中あたりから、足の甲を通って親指へつく筋肉。',
      origin: '腓骨の前面（中央）・骨間膜', insertion: '母趾の末節骨（甲側）',
      action: '足の親指を反らす・つま先を上げる（背屈）', exercises: ['toe-raise'],
    },
    {
      id: 'fdl', name: '長趾屈筋', kana: 'ちょうしくっきん',
      plate: { ...LEG_SIDE, muscles: [FDL], motion: mo({ toes: -20 }, '指を伸ばす', { foot: 15, toes: 25 }, '足の指を曲げる'), labels: { origin: { x: -34, y: -14 }, insertion: { x: 30, y: 18 } } },
      motionLabel: '足の指を曲げる', plain: 'すねの後ろの奥から、内くるぶしの後ろを回って足の裏を通り、4本の指へつく筋肉。',
      origin: '脛骨の後面（中央）', insertion: '第2〜5趾の末節骨（足の裏側）',
      action: '足の指を曲げる・つま先を下げる（底屈）・内がえし。土ふまずを支える',
      posture: ['足の指で地面をつかむ力は、立ったときのバランスに大切です。'], exercises: ['towel-gather'],
    },
    {
      id: 'fhl', name: '長母趾屈筋', kana: 'ちょうぼしくっきん',
      plate: { ...LEG_SIDE, muscles: [sp('fhl', '長母趾屈筋', 10, [A('tibia', -14, 690), A('tibia', -12, 740), A('foot', -10, 784), A('foot', 34, 798), A('toes', 84, 800)], { tb: 0.5, b: 1 })], motion: mo({ toes: -20 }, '指を伸ばす', { foot: 15, toes: 25 }, '親指を曲げる'), labels: { origin: { x: -34, y: -14 }, insertion: { x: 30, y: 18 } } },
      motionLabel: '足の親指を曲げる', plain: 'すねの後ろの外側の奥から、内くるぶしの後ろを回って親指の裏へつく筋肉。歩くときの最後のけり出しを担います。',
      origin: '腓骨の後面（下2/3）', insertion: '母趾の末節骨（足の裏側）',
      action: '足の親指を曲げる・つま先を下げる（底屈）。土ふまずを支える', exercises: ['towel-gather', 'calf-raise'],
    },
    {
      id: 'plantar', name: '足底の筋肉', kana: 'そくていのきんにく',
      plate: { ...LEG_SIDE, focus: { x0: -50, y0: 730, x1: 110, y1: 815 }, muscles: [sp('fdb', '短趾屈筋', 9, [A('foot', -16, 799), A('foot', 30, 798), A('toes', 76, 800)], { tb: 0.2, b: 1 })], motion: mo({ toes: -25 }, '指を反らす', { toes: 25 }, '足の指を曲げる（土ふまずが高まる）'), labels: { origin: { x: -20, y: -24 }, insertion: { x: 20, y: -24 } } },
      motionLabel: '足の指を曲げる', plain: '足の裏にある小さな筋肉の集まり（短趾屈筋・母趾外転筋など）。足底腱膜と一緒に土ふまずを支えます。',
      origin: '踵骨（かかとの骨）の底面・足底腱膜', insertion: '各指の骨（足の裏側）',
      action: '足の指を曲げる・広げる。土ふまず（アーチ）を支える',
      posture: ['弱るとアーチが下がり、かかとや足の裏の痛み、外反母趾、ひざや腰への負担につながることがあります。'], exercises: ['towel-gather', 'single-leg-stand'],
    },
    {
      id: 'tib-post', name: '後脛骨筋', kana: 'こうけいこつきん',
      plate: { view: 'back', ...LEG_BACK, muscles: [TIB_POST], partners: [PER_L], motion: INVERT, labels: { origin: { x: 30, y: -16 }, insertion: { x: 30, y: 16 } } },
      motionLabel: '足の裏を内に向ける（内がえし）', plain: 'ふくらはぎのいちばん奥から、内くるぶしの後ろを通って足の裏の内側へつく筋肉。土ふまずを下から吊り上げます。',
      origin: '脛骨・腓骨の後面・骨間膜', insertion: '舟状骨・楔状骨・第2〜4中足骨の底（足の裏側）',
      action: '足の裏を内に向ける（内がえし）・つま先を下げる（底屈）。土ふまずを支える',
      posture: ['弱ると土ふまずが下がって偏平足になりやすく、内くるぶしの下の痛みにつながることがあります。'], partner: '長腓骨筋', exercises: ['calf-raise', 'single-leg-stand'],
    },
    {
      id: 'peroneus-longus', name: '長腓骨筋', kana: 'ちょうひこつきん',
      plate: { view: 'back', ...LEG_BACK, muscles: [PER_L], partners: [TIB_POST], motion: EVERT, labels: { origin: { x: -32, y: -14 }, insertion: { x: 32, y: 16 } } },
      motionLabel: '足の裏を外に向ける（外がえし）', plain: 'すねの外側から外くるぶしの後ろを通り、足の裏を横切って親指のつけ根へつく筋肉。',
      origin: '腓骨頭・腓骨の外側面（上2/3）', insertion: '内側楔状骨・第1中足骨の底（足の裏側）',
      action: '足の裏を外に向ける（外がえし）・つま先を下げる（底屈）。足の横のアーチを支える',
      posture: ['足首のねんざ（内がえし）を防ぐ筋肉。ねんざのあとは働きが落ちやすく、くり返す原因になります。'], partner: '後脛骨筋', exercises: ['single-leg-stand', 'ankle-pump'],
    },
    {
      id: 'peroneus-brevis', name: '短腓骨筋', kana: 'たんひこつきん',
      plate: { view: 'back', ...LEG_BACK, muscles: [sp('pb', '短腓骨筋', 10, [A('tibiaR', -48, 690), A('tibiaR', -49, 750), A('tibiaR', -47, 770), A('footR', -48, 790)], { tb: 0.35, b: 1 })], partners: [TIB_POST], motion: EVERT, labels: { origin: { x: -32, y: -14 }, insertion: { x: -32, y: 16 } } },
      motionLabel: '足の裏を外に向ける（外がえし）', plain: '長腓骨筋の奥から外くるぶしの後ろを通り、足の外側の骨（第5中足骨）へつく筋肉。',
      origin: '腓骨の外側面（下2/3）', insertion: '第5中足骨の粗面',
      action: '足の裏を外に向ける（外がえし）・つま先を下げる（底屈）',
      posture: ['足首を内側にひねると、この筋肉が引っぱられて骨の付け根を痛めることがあります。'], partner: '後脛骨筋', exercises: ['single-leg-stand'],
    },
  ]),
];

