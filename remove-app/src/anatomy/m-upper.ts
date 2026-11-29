// からだ図鑑：首・肩・腕・手の筋肉（図・文章は院のオリジナル。起始・停止・作用は一般的な解剖学の内容）
import { A, group, mo, sh, sp } from './build';
import type { MuscleDef } from './engine';
import { BICEPS_LONG, TRICEPS } from './plates';

const NECK_FRONT = { show: ['skull', 'cspine', 'girdleR', 'girdleL'], faint: ['ribs', 'tspine'] } as const;
const SCAP_BACK = { show: ['tspine', 'ribs', 'girdleR', 'armR'], faint: ['cspine', 'skull', 'girdleL', 'armL', 'lspine'], focus: { x0: -125, y0: 115, x1: 25, y1: 300 } } as const;
const ARM_FRONT = { show: ['ribs', 'girdleR', 'armR'], faint: ['cspine', 'tspine', 'girdleL', 'armL'], focus: { x0: -125, y0: 120, x1: 30, y1: 300 } } as const;
const ROT_SIDE = { show: ['girdle', 'arm', 'ribs'], faint: ['tspine', 'cspine'] } as const;
const FOREARM_SIDE = { show: ['arm'], faint: ['girdle'], focus: { x0: -40, y0: 250, x1: 60, y1: 480 } } as const;
const FOREARM_FRONT = { show: ['armR'], faint: ['ribs', 'girdleR'], focus: { x0: -130, y0: 270, x1: -50, y1: 480 } } as const;

const SIDE_IR = mo({ forearm: -90, hTwist: 0 }, 'ひじを曲げて前に向ける', { forearm: -20, hTwist: 35 }, '腕を内にひねる（内旋）', { s0: { humerus: 0.18 } });
const SIDE_ER = mo({ forearm: -90, hTwist: 0 }, 'ひじを曲げて前に向ける', { forearm: -178, hTwist: -50 }, '腕を外にひねる（外旋）', { s0: { humerus: 0.18 } });
const ELBOW_FLEX = mo({ humerus: 4 }, 'ひじを伸ばす', { forearm: -128, humerus: -6 }, 'ひじを曲げる');
const WRIST_FLEX = mo({}, '手首をまっすぐ', { hand: -70 }, '手首を手のひら側に曲げる');
const WRIST_EXT = mo({}, '手首をまっすぐ', { hand: 60 }, '手首を手の甲側に反らす');
const GRIP = mo({}, '指を伸ばす', { hand: -25, fingers: -85 }, '指を曲げる（にぎる）');
const PRONATE = mo({}, '手のひらを前に向ける（回外）', { radiusR: -11, handR: -4 }, '手のひらを後ろへ向ける（回内）');
const SUPINATE = mo({ radiusR: -11, handR: -4 }, '手のひらを後ろへ向ける（回内）', {}, '手のひらを前に向ける（回外）');
const ABD = (deg: number, scap: number) => mo({}, '腕を下ろす', { humerusR: deg, scapR: scap }, '腕を横に上げる（外転）');

const BRACHIALIS: MuscleDef = sp('brach', '上腕筋', 16, [A('humerus', 6, 226), A('humerus', 8, 268), A('forearm', -1, 312)], { tb: 0.12, b: -1 });
const PEC_MAJ: MuscleDef = sh('pmaj', '大胸筋', A('girdleR', -34, 153), A('thorax', -8, 236), A('humerusR', -78, 196), A('humerusR', -80, 214), [4, 0, 6, 3]);
const LAT: MuscleDef = sh('lat', '広背筋', A('thorax', 0, 215), A('pelvis', -38, 326), A('humerusR', -70, 196), A('humerusR', -72, 210), [4, 0, 6, 4]);
const DELT: MuscleDef = sh('delt', '三角筋', A('girdleR', -58, 152), A('scapR', -80, 151), A('humerusR', -82, 236), A('humerusR', -88, 234), [5, 0, 8, 4]);
const RHOMB: MuscleDef = sh('rhomb', '菱形筋（大・小）', A('thorax', 0, 150), A('thorax', 0, 200), A('scapR', -38, 160), A('scapR', -46, 234), [2, 0, 3, 2]);
const SERRATUS: MuscleDef = sh('sa', '前鋸筋', A('thorax', -64, 180), A('thorax', -60, 254), A('scapR', -39, 160), A('scapR', -47, 236), [2, 0, 5, 3]);
const SUBSCAP: MuscleDef = sp('subs', '肩甲下筋', 16, [A('girdle', -34, 210), A('girdle', -14, 190), A('hTwist', 5, 173)], { tb: 0.15, b: -1 });
const INFRA: MuscleDef = sp('isp', '棘下筋', 16, [A('girdle', -38, 214), A('girdle', -22, 186), A('hTwist', -13, 162)], { tb: 0.15, b: 1 });
const FCR: MuscleDef = sp('fcr', '橈側手根屈筋', 10, [A('humerus', 0, 296), A('forearm', 6, 340), A('hand', 8, 412)], { tb: 0.4, b: -1 });
const ECR: MuscleDef = sp('ecr', '長・短橈側手根伸筋', 12, [A('humerus', -12, 270), A('forearm', -10, 330), A('hand', -8, 410)], { tb: 0.4, b: 1 });
const FDS: MuscleDef = sp('fds', '浅指屈筋', 13, [A('humerus', 0, 300), A('forearm', 6, 350), A('hand', 9, 430), A('fingers', 8, 458)], { tb: 0.45, b: -1 });
const EDC: MuscleDef = sp('edc', '総指伸筋', 11, [A('humerus', -12, 292), A('forearm', -12, 345), A('hand', -10, 430), A('fingers', -8, 462)], { tb: 0.45, b: 1 });
const PRON_TERES: MuscleDef = sp('pt', '円回内筋', 11, [A('humerusR', -68, 296), A('radiusR', -97, 350)], { ta: 0.1, tb: 0.15, b: -1 });

const FLEXOR_NOTE = 'パソコン・スマホ・家事で使い続けると張りやすく、ひじの内側の痛みに関係することがあります。';
const ARM_NOTE = '肩こりは首や肩だけでなく、手や腕の使い方からくることもあります。';

export const UPPER = [
  ...group('neck', [
    {
      id: 'scalene', name: '斜角筋', kana: 'しゃかくきん',
      plate: { view: 'front', ...NECK_FRONT, muscles: [sp('sca-m', '中斜角筋', 10, [A('neck', -14, 104), A('thorax', -30, 168)], { b: 1 }), sp('sca-a', '前斜角筋', 9, [A('neck', -10, 118), A('thorax', -21, 162)], { b: 1 })], motion: mo({}, 'まっすぐ', { neck: -22 }, '首を横に倒す'), labels: { origin: { x: -10, y: -26 }, insertion: { x: -34, y: 16 } } },
      motionLabel: '首を横に倒す', plain: '首の横の奥で、首の骨と一番上の肋骨をつなぐ筋肉。息を大きく吸うときにも働きます。',
      origin: '頸椎（第2〜7）の横突起', insertion: '第1肋骨（前・中斜角筋）・第2肋骨（後斜角筋）',
      action: '首を横に倒す・前に曲げる。肋骨を引き上げて呼吸を助ける',
      posture: ['頭が前に出た姿勢や浅い呼吸が続くと張りやすく、首から腕へのしびれに関係することがあります。'], exercises: ['neck-side-stretch', 'belly-breath'],
    },
    {
      id: 'longus-colli', name: '頸長筋', kana: 'けいちょうきん',
      plate: { view: 'side', show: ['skull', 'cspine', 'tspine'], faint: ['ribs', 'girdle'], muscles: [sp('lc', '頸長筋', 8, [A('neck', -4, 88), A('neck', -2, 118), A('thorax', -20, 170)], { b: 1 })], motion: mo({ neck: -14, head: 6 }, 'あごが前に出る', { neck: 14, head: -4 }, 'あごを引く'), labels: { origin: { x: 34, y: 14 }, insertion: { x: 34, y: -14 } } },
      motionLabel: 'あごを引く', plain: '首の骨の前側に沿って走る、首のいちばん奥の筋肉。首を内側から支えます。',
      origin: '第5頸椎〜第3胸椎の椎体の前・頸椎の横突起', insertion: '第1〜4頸椎の前側（環椎の前結節など）',
      action: '首を前に曲げる・まっすぐに保つ',
      posture: ['弱ると頭が前に出やすくなり、首の後ろの筋肉ばかりががんばることになります。'], exercises: ['chin-tuck', 'wall-posture'],
    },
    {
      id: 'splenius', name: '頭板状筋', kana: 'とうばんじょうきん',
      plate: { view: 'side', show: ['skull', 'cspine', 'tspine'], faint: ['ribs', 'girdle'], muscles: [sp('splc', '頭板状筋', 13, [A('thorax', -44, 170), A('neck', -34, 128), A('head', -22, 72)], { b: -1 })], motion: mo({ neck: 22, head: 8 }, '下を向く', { neck: -20, head: -12 }, '首を後ろへ反らす'), labels: { origin: { x: -34, y: 14 }, insertion: { x: -36, y: -12 } } },
      motionLabel: '首を後ろへ反らす', plain: '首の後ろを、背中の上から後頭部へ斜めに走る筋肉。重い頭を後ろから支えています。',
      origin: '項靭帯の下半分・第7頸椎〜第3胸椎の棘突起', insertion: '側頭骨の乳様突起・後頭骨（上項線の外側）',
      action: '首を後ろへ反らす。片側だけ働くと同じ側へ回す・傾ける',
      posture: ['頭が前に出た姿勢では、頭を支えるために働き続け、首のこりや頭痛につながることがあります。'], exercises: ['neck-back-stretch', 'chin-tuck'],
    },
    {
      id: 'suboccipital', name: '後頭下筋群', kana: 'こうとうかきんぐん',
      plate: { view: 'side', show: ['skull', 'cspine'], faint: ['tspine'], focus: { x0: -80, y0: 30, x1: 40, y1: 140 }, muscles: [sp('ocs', '上頭斜筋', 7, [A('neck', -18, 88), A('head', -42, 74)], { b: -1 }), sp('rcpm', '大後頭直筋', 8, [A('neck', -26, 98), A('head', -34, 78)], { b: -1 })], labelIdx: [1, 1], motion: mo({ head: 14 }, 'あごを引く', { head: -20, neck: 4 }, 'あごが上がる'), labels: { origin: { x: -30, y: 18 }, insertion: { x: -34, y: -16 } } },
      motionLabel: 'あごが上がる（頭が前に出た姿勢）', plain: '後頭部と首の一番上の骨をつなぐ、小さな筋肉の集まり。頭の細かい向きを調整します。',
      origin: '大後頭直筋：第2頸椎の棘突起／小後頭直筋：環椎の後結節／上・下頭斜筋：環椎・軸椎', insertion: '後頭骨（下項線）・環椎の横突起',
      action: '頭を後ろへ反らす（あごを上げる）・頭を回す',
      posture: ['頭が前に出て、あごが上がった姿勢では縮こまったままになります。目の疲れや後頭部の頭痛に関係することがあります。'], exercises: ['chin-tuck', 'neck-back-stretch'],
    },
    {
      id: 'levator-scap', name: '肩甲挙筋', kana: 'けんこうきょきん',
      plate: { view: 'back', show: ['skull', 'cspine', 'tspine', 'girdleR'], faint: ['ribs', 'girdleL', 'armR'], muscles: [sp('ls', '肩甲挙筋', 11, [A('neck', -14, 90), A('neck', -18, 118), A('scapR', -40, 156)], { b: 1 })], motion: mo({}, '肩の力を抜く', { girdleR: 12, scapR: -10 }, '肩をすくめる'), labels: { origin: { x: 30, y: -12 }, insertion: { x: 30, y: 16 } } },
      motionLabel: '肩をすくめる', plain: '首の横から肩甲骨の上の角へ走る筋肉。肩甲骨を引き上げます。',
      origin: '第1〜4頸椎の横突起', insertion: '肩甲骨の上角・内側縁の上部',
      action: '肩甲骨を上げる・下に回す。首を同じ側へ傾ける',
      posture: ['肩をすくめたままの姿勢や、首を横に倒すくせで張りやすい、首の付け根のこりの代表です。'], exercises: ['neck-side-stretch', 'shoulder-shrug'],
    },
  ]),
  ...group('shoulder', [
    {
      id: 'trap-ml', name: '僧帽筋（中部・下部）', kana: 'そうぼうきん',
      plate: { view: 'back', ...SCAP_BACK, muscles: [sh('trap-ml', '僧帽筋（中部・下部）', A('thorax', 0, 156), A('thorax', 0, 268), A('scapR', -72, 152), A('scapR', -42, 176), [3, 0, 4, 2])], motion: ABD(120, 30), labels: { origin: { x: -30, y: 18 }, insertion: { x: 32, y: -14 } } },
      motionLabel: '腕を上げるとき、肩甲骨を回して支える', plain: '背中の上半分に広がるひし形の筋肉の中・下の部分。肩甲骨を背骨に寄せ、下げます。',
      origin: '第1〜12胸椎の棘突起', insertion: '肩甲棘（中部は肩峰寄り、下部は肩甲棘の内側）',
      action: '中部：肩甲骨を寄せる／下部：肩甲骨を下げる・上に回す（腕を上げるのを助ける）',
      posture: ['猫背で肩甲骨が外に開いたままだと、引き伸ばされたまま働き続けて弱くなりやすいところです。'], exercises: ['scapula-squeeze', 'wall-slide'],
    },
    {
      id: 'rhomboid', name: '菱形筋', kana: 'りょうけいきん',
      plate: { view: 'back', ...SCAP_BACK, muscles: [RHOMB], motion: mo({ humerusR: 120, scapR: 30 }, '腕を上げた状態', {}, '腕を下ろして肩甲骨を寄せる'), labels: { origin: { x: -30, y: -12 }, insertion: { x: 34, y: 14 } } },
      motionLabel: '肩甲骨を背骨へ寄せる', plain: '背骨と肩甲骨の内側の縁をつなぐ筋肉。肩甲骨を背骨に引き寄せます。',
      origin: '第6頸椎〜第4胸椎の棘突起（小菱形筋が上、大菱形筋が下）', insertion: '肩甲骨の内側縁',
      action: '肩甲骨を寄せる・上げる・下に回す',
      posture: ['肩甲骨の間のこりや痛みを感じやすいところ。肩甲骨が外に開いた姿勢で引き伸ばされ続けます。'], exercises: ['scapula-squeeze', 'towel-thoracic'],
    },
    {
      id: 'serratus', name: '前鋸筋', kana: 'ぜんきょきん',
      plate: { view: 'back', ...SCAP_BACK, muscles: [SERRATUS], partners: [RHOMB], motion: mo({}, '肩甲骨を寄せる', { protR: -0.8, humerusR: 15 }, '腕を前へ押し出す（肩甲骨が外へ）'), labels: { origin: { x: 34, y: 16 }, insertion: { x: -30, y: -20 } } },
      motionLabel: '肩甲骨を外へ押し出す（腕を前に突き出す）', plain: 'わきの下の肋骨から、肩甲骨の裏側の内側の縁へつく、のこぎりの歯のような筋肉。',
      origin: '第1〜9肋骨の外側面', insertion: '肩甲骨の内側縁（肋骨側の面）',
      action: '肩甲骨を前へ出す・上に回す。肩甲骨を胸に密着させる',
      posture: ['働きが弱いと、腕を上げるときに肩甲骨がうまく回らず、肩の痛みにつながることがあります。'], partner: '菱形筋', exercises: ['wall-pushup', 'wall-slide'],
    },
    {
      id: 'pec-minor', name: '小胸筋', kana: 'しょうきょうきん',
      plate: { view: 'front', ...ARM_FRONT, muscles: [sh('pmin', '小胸筋', A('thorax', -26, 186), A('thorax', -36, 222), A('scapR', -56, 163), A('scapR', -58, 166), [3, 0, 4, 2])], motion: mo({}, 'よい姿勢', { girdleR: -8, scapR: -10 }, '肩甲骨を前下へ引く（巻き肩の方向）'), labels: { origin: { x: 34, y: 18 }, insertion: { x: -34, y: -16 } } },
      motionLabel: '肩甲骨を前下へ引く', plain: '大胸筋の奥にある筋肉。肋骨から肩甲骨の烏口突起へつきます。',
      origin: '第3〜5肋骨の前面', insertion: '肩甲骨の烏口突起',
      action: '肩甲骨を前・下へ引く。肋骨を引き上げて呼吸を助ける',
      posture: ['硬くなると肩甲骨を前に引き、巻き肩・猫背の原因になります。腕のしびれに関係することもあります。'], exercises: ['chest-open', 'towel-thoracic'],
    },
    {
      id: 'pec-major', name: '大胸筋', kana: 'だいきょうきん',
      plate: { view: 'front', ...ARM_FRONT, muscles: [PEC_MAJ], partners: [], motion: mo({ humerusR: 90, scapR: 15 }, '腕を横に開く', { humerusR: 5 }, '腕を体の前で閉じる（内転）'), labels: { origin: { x: 34, y: -16 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '腕を閉じる（内転）', plain: '胸を覆う大きな扇形の筋肉。鎖骨・胸の骨・肋骨から、腕のつけ根へつきます。',
      origin: '鎖骨の内側半分・胸骨・第1〜6肋軟骨・腹直筋鞘', insertion: '上腕骨の大結節稜',
      action: '腕を閉じる（内転）・内にひねる（内旋）・前に上げる（鎖骨部）',
      posture: ['硬くなると肩が前に引かれ、巻き肩の姿勢になりやすくなります。'], exercises: ['chest-open', 'wall-pushup'],
    },
    {
      id: 'deltoid', name: '三角筋', kana: 'さんかくきん',
      plate: { view: 'front', ...ARM_FRONT, muscles: [DELT], motion: ABD(90, 20), labels: { origin: { x: 30, y: -16 }, insertion: { x: 34, y: 14 } } },
      motionLabel: '腕を横に上げる（外転）', plain: '肩の丸みをつくる筋肉。前・横・後ろの3つの部分で、腕をいろいろな方向に上げます。',
      origin: '鎖骨の外側1/3・肩峰・肩甲棘', insertion: '上腕骨の三角筋粗面',
      action: '腕を横に上げる（中部）・前に上げる（前部）・後ろに引く（後部）',
      posture: ['肩の関節の奥（インナーマッスル）がうまく働かないと、三角筋ばかりががんばって肩をすくめるような上げ方になります。'], partner: '広背筋', exercises: ['arm-raise-front', 'wall-slide'],
    },
    {
      id: 'supraspinatus', name: '棘上筋', kana: 'きょくじょうきん',
      plate: { view: 'back', ...SCAP_BACK, muscles: [sp('ssp', '棘上筋', 12, [A('scapR', -42, 160), A('scapR', -66, 160), A('humerusR', -82, 164)], { tb: 0.18, b: -1 })], motion: ABD(80, 15), labels: { origin: { x: -26, y: -20 }, insertion: { x: 30, y: -18 } } },
      motionLabel: '腕を横に上げはじめる', plain: '肩甲骨の上のくぼみから、肩峰の下を通って腕のつけ根の上へつく筋肉。肩のインナーマッスルのひとつです。',
      origin: '肩甲骨の棘上窩', insertion: '上腕骨の大結節（上面）',
      action: '腕を横に上げる（はじめの動き）。上腕骨の頭を関節に引きつけて安定させる',
      posture: ['肩峰の下の狭いところを通るため、使いすぎや姿勢の崩れで傷みやすいところです。'], exercises: ['pendulum', 'arm-raise-front'],
    },
    {
      id: 'infraspinatus', name: '棘下筋', kana: 'きょくかきん',
      plate: { view: 'side', ...ROT_SIDE, muscles: [INFRA], partners: [SUBSCAP], motion: SIDE_ER, labels: { origin: { x: -34, y: 16 }, insertion: { x: -30, y: -20 } } },
      motionLabel: '腕を外にひねる（外旋）', plain: '肩甲骨の背中側の大きなくぼみから、腕のつけ根の後ろへつく筋肉。肩のインナーマッスルのひとつです。',
      origin: '肩甲骨の棘下窩', insertion: '上腕骨の大結節（中央）',
      action: '腕を外にひねる（外旋）。上腕骨の頭を関節に安定させる',
      posture: ['硬くなると腕を内にひねりにくくなり、背中に手を回す・エプロンのひもを結ぶ動きがしにくくなります。'], partner: '肩甲下筋', exercises: ['shoulder-roll', 'pendulum'],
    },
    {
      id: 'teres-minor', name: '小円筋', kana: 'しょうえんきん',
      plate: { view: 'side', ...ROT_SIDE, muscles: [sp('tmin', '小円筋', 11, [A('girdle', -30, 226), A('girdle', -18, 200), A('hTwist', -14, 170)], { tb: 0.15, b: 1 })], motion: SIDE_ER, labels: { origin: { x: -34, y: 16 }, insertion: { x: -30, y: -20 } } },
      motionLabel: '腕を外にひねる（外旋）', plain: '棘下筋のすぐ下にある細い筋肉。棘下筋と一緒に腕を外にひねります。',
      origin: '肩甲骨の外側縁（上部）', insertion: '上腕骨の大結節（下面）',
      action: '腕を外にひねる（外旋）。上腕骨の頭を関節に安定させる',
      posture: ['肩のインナーマッスルのひとつ。投げる動作などで後ろ側の負担を受け止めます。'], exercises: ['shoulder-roll'],
    },
    {
      id: 'subscapularis', name: '肩甲下筋', kana: 'けんこうかきん',
      plate: { view: 'side', ...ROT_SIDE, muscles: [SUBSCAP], partners: [INFRA], motion: SIDE_IR, labels: { origin: { x: -34, y: 16 }, insertion: { x: 30, y: -20 } } },
      motionLabel: '腕を内にひねる（内旋）', plain: '肩甲骨の裏側（肋骨側）全体から、腕のつけ根の前へつく筋肉。肩のインナーマッスルの中でいちばん大きい筋肉です。',
      origin: '肩甲骨の肋骨面（肩甲下窩）', insertion: '上腕骨の小結節',
      action: '腕を内にひねる（内旋）。肩の前側を安定させる',
      posture: ['硬くなると腕を外にひねりにくくなり、腕を上げる動きも制限されます。'], partner: '棘下筋', exercises: ['pendulum', 'chest-open'],
    },
    {
      id: 'teres-major', name: '大円筋', kana: 'だいえんきん',
      plate: { view: 'back', ...SCAP_BACK, muscles: [sp('tmaj', '大円筋', 14, [A('scapR', -48, 236), A('scapR', -60, 214), A('humerusR', -70, 202)], { tb: 0.1, b: 1 })], partners: [DELT], motion: mo({ humerusR: 100, scapR: 20 }, '腕を横に上げた状態', {}, '腕を下ろす（内転）'), labels: { origin: { x: 32, y: 16 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '腕を下ろす（内転）', plain: '肩甲骨の下の角から腕のつけ根の前へつく筋肉。広背筋と一緒に働きます。',
      origin: '肩甲骨の下角', insertion: '上腕骨の小結節稜',
      action: '腕を下ろす（内転）・後ろへ引く（伸展）・内にひねる（内旋）',
      posture: ['硬くなると腕を上げたときに肩甲骨が一緒に引っぱられ、腕が上がりにくくなります。'], partner: '三角筋', exercises: ['side-bend', 'child-pose'],
    },
    {
      id: 'latissimus', name: '広背筋', kana: 'こうはいきん',
      plate: { view: 'back', show: ['tspine', 'lspine', 'ribs', 'pelvis', 'girdleR', 'armR'], faint: ['girdleL', 'armL', 'cspine'], muscles: [LAT], partners: [DELT], motion: mo({ humerusR: 130, scapR: 25 }, '腕を上げる', {}, '腕を下ろす（引き下げる）'), labels: { origin: { x: -34, y: 16 }, insertion: { x: -30, y: -20 } } },
      motionLabel: '腕を下ろす・後ろへ引く', plain: '背中の下半分から腰・骨盤まで広がる、体でいちばん面積の大きい筋肉。腕のつけ根の前へつきます。',
      origin: '第7胸椎〜第5腰椎の棘突起・胸腰筋膜・腸骨稜・下位肋骨', insertion: '上腕骨の小結節稜',
      action: '腕を下ろす・後ろへ引く（伸展）・内にひねる（内旋）',
      posture: ['骨盤や腰とつながっているので、硬いと腕を上げにくくなり、反り腰の姿勢にも関係します。'], partner: '三角筋', exercises: ['side-bend', 'child-pose'],
    },
  ]),
  ...group('arm', [
    {
      id: 'brachialis', name: '上腕筋', kana: 'じょうわんきん',
      plate: { muscles: [BRACHIALIS], partners: [TRICEPS], show: ['girdle', 'arm'], faint: ['ribs', 'tspine', 'cspine'], motion: ELBOW_FLEX },
      motionLabel: 'ひじを曲げる', plain: '力こぶ（上腕二頭筋）の奥にある筋肉。ひじを曲げる主役です。',
      origin: '上腕骨の前面（下半分）', insertion: '尺骨粗面・尺骨の鉤状突起',
      action: 'ひじを曲げる（手のひらの向きに関係なく働く）', partner: '上腕三頭筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'brachioradialis', name: '腕橈骨筋', kana: 'わんとうこつきん',
      plate: { muscles: [sp('br', '腕橈骨筋', 13, [A('humerus', -10, 262), A('forearm', 7, 330), A('forearm', 8, 392)], { tb: 0.35, b: -1 })], partners: [TRICEPS], show: ['girdle', 'arm'], faint: ['ribs', 'tspine', 'cspine'], motion: ELBOW_FLEX, labels: { origin: { x: -34, y: -14 }, insertion: { x: 34, y: 14 } } },
      motionLabel: 'ひじを曲げる', plain: 'ひじの外側から手首の親指側へ走る筋肉。親指を上にした向きでひじを曲げるときに強く働きます。',
      origin: '上腕骨の外側顆上稜', insertion: '橈骨の茎状突起',
      action: 'ひじを曲げる。前腕を中間の向き（親指が上）に戻す', partner: '上腕三頭筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'triceps', name: '上腕三頭筋', kana: 'じょうわんさんとうきん',
      plate: { muscles: [TRICEPS], partners: [BICEPS_LONG], show: ['girdle', 'arm'], faint: ['ribs', 'tspine', 'cspine'], motion: mo({ forearm: -128, humerus: -6 }, 'ひじを曲げる', { humerus: 4 }, 'ひじを伸ばす'), labels: { origin: { x: -34, y: -16 }, insertion: { x: -34, y: 14 } } },
      motionLabel: 'ひじを伸ばす', plain: '二の腕の後ろの筋肉。長頭・外側頭・内側頭の3つが合わさって、ひじを伸ばします。',
      origin: '長頭：肩甲骨の関節下結節／外側頭・内側頭：上腕骨の後面', insertion: '尺骨の肘頭',
      action: 'ひじを伸ばす。長頭は腕を後ろへ引く働きも', partner: '上腕二頭筋', exercises: ['wall-pushup'],
    },
    {
      id: 'pronator-teres', name: '円回内筋', kana: 'えんかいないきん',
      plate: { view: 'front', ...FOREARM_FRONT, muscles: [PRON_TERES], motion: PRONATE, labels: { origin: { x: 30, y: -16 }, insertion: { x: -30, y: 16 } } },
      motionLabel: '手のひらを後ろへ向ける（回内）', plain: 'ひじの内側から前腕の外側へ斜めに走る筋肉。前腕をひねって手のひらを下（後ろ）へ向けます。',
      origin: '上腕骨の内側上顆・尺骨の鉤状突起', insertion: '橈骨の外側面（中央）',
      action: '前腕の回内（手のひらを下に向ける）。ひじを曲げるのを助ける', posture: [FLEXOR_NOTE], exercises: ['forearm-stretch'],
    },
    {
      id: 'supinator', name: '回外筋', kana: 'かいがいきん',
      plate: { view: 'front', ...FOREARM_FRONT, muscles: [sp('sup', '回外筋', 10, [A('humerusR', -99, 296), A('ulnaR', -84, 318), A('rTwistR', -100, 330)], { b: 1 })], partners: [PRON_TERES], motion: SUPINATE, labels: { origin: { x: -30, y: -16 }, insertion: { x: -30, y: 18 } } },
      motionLabel: '手のひらを前に向ける（回外）', plain: 'ひじのすぐ下で、橈骨を後ろから巻くようにつく筋肉。前腕をひねって手のひらを上（前）へ向けます。',
      origin: '上腕骨の外側上顆・尺骨の回外筋稜・輪状靭帯', insertion: '橈骨の上部（外側・前面）',
      action: '前腕の回外（手のひらを上に向ける）', partner: '円回内筋', exercises: ['forearm-stretch'],
    },
  ]),
  ...group('hand', [
    {
      id: 'pronator-quad', name: '方形回内筋', kana: 'ほうけいかいないきん',
      plate: { view: 'front', ...FOREARM_FRONT, muscles: [sp('pq', '方形回内筋', 12, [A('ulnaR', -84, 380), A('radiusR', -100, 386)])], motion: PRONATE, labels: { origin: { x: 30, y: -16 }, insertion: { x: -30, y: -16 } } },
      motionLabel: '手のひらを後ろへ向ける（回内）', plain: '手首の少し上で、尺骨と橈骨を横につなぐ四角い筋肉。回内の主役です。',
      origin: '尺骨の下部の前面', insertion: '橈骨の下部の前面',
      action: '前腕の回内（手のひらを下に向ける）', exercises: ['forearm-stretch'],
    },
    {
      id: 'fcr', name: '橈側手根屈筋', kana: 'とうそくしゅこんくっきん',
      plate: { ...FOREARM_SIDE, muscles: [FCR], partners: [ECR], motion: WRIST_FLEX },
      motionLabel: '手首を手のひら側に曲げる', plain: 'ひじの内側から手首の親指側へ走る筋肉。手首を曲げ、親指側へ傾けます。',
      origin: '上腕骨の内側上顆（屈筋の共通の起始）', insertion: '第2・3中手骨の底（手のひら側）',
      action: '手首を曲げる（掌屈）・親指側へ傾ける（橈屈）', posture: [FLEXOR_NOTE, ARM_NOTE], partner: '長・短橈側手根伸筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'fcu', name: '尺側手根屈筋', kana: 'しゃくそくしゅこんくっきん',
      plate: { ...FOREARM_SIDE, muscles: [sp('fcu', '尺側手根屈筋', 11, [A('humerus', -4, 298), A('forearm', 0, 345), A('hand', 3, 414)], { tb: 0.3, b: -1 })], motion: WRIST_FLEX },
      motionLabel: '手首を手のひら側に曲げる', plain: 'ひじの内側から手首の小指側へ走る筋肉。手首を曲げ、小指側へ傾けます。',
      origin: '上腕骨の内側上顆・尺骨の肘頭と後縁', insertion: '豆状骨・有鉤骨・第5中手骨の底',
      action: '手首を曲げる（掌屈）・小指側へ傾ける（尺屈）', posture: [FLEXOR_NOTE], exercises: ['forearm-stretch'],
    },
    {
      id: 'palmaris', name: '長掌筋', kana: 'ちょうしょうきん',
      plate: { ...FOREARM_SIDE, muscles: [sp('pl', '長掌筋', 8, [A('humerus', 2, 296), A('forearm', 8, 330), A('hand', 9, 424)], { tb: 0.55, b: -1 })], motion: WRIST_FLEX },
      motionLabel: '手首を手のひら側に曲げる', plain: '細長い腱で手のひらの膜へつく筋肉。手首に力を入れると、手首の真ん中に腱が浮き出ます（ない人もいます）。',
      origin: '上腕骨の内側上顆', insertion: '手掌腱膜',
      action: '手首を曲げる（掌屈）。手のひらの膜を張る', posture: [FLEXOR_NOTE], exercises: ['forearm-stretch'],
    },
    {
      id: 'fds', name: '浅指屈筋', kana: 'せんしくっきん',
      plate: { ...FOREARM_SIDE, muscles: [FDS], partners: [EDC], motion: GRIP },
      motionLabel: '指を曲げる（にぎる）', plain: '前腕の手のひら側の中ほどにある筋肉。4本の指の第2関節を曲げます。',
      origin: '上腕骨の内側上顆・尺骨の鉤状突起・橈骨の前面', insertion: '第2〜5指の中節骨（手のひら側）',
      action: '指の第2関節（PIP）・つけ根の関節を曲げる。手首を曲げるのを助ける', posture: [FLEXOR_NOTE], partner: '総指伸筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'fdp', name: '深指屈筋', kana: 'しんしくっきん',
      plate: { ...FOREARM_SIDE, muscles: [sp('fdp', '深指屈筋', 13, [A('forearm', -6, 318), A('forearm', 2, 360), A('hand', 7, 432), A('fingers', 6, 468)], { tb: 0.45, b: -1 })], partners: [EDC], motion: GRIP },
      motionLabel: '指を曲げる（にぎる）', plain: '浅指屈筋のさらに奥にある筋肉。指の先の関節まで曲げられるのはこの筋肉だけです。',
      origin: '尺骨の前面・骨間膜', insertion: '第2〜5指の末節骨（手のひら側）',
      action: '指の先の関節（DIP）から順に指全体を曲げる', partner: '総指伸筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'ecr', name: '長・短橈側手根伸筋', kana: 'ちょう・たんとうそくしゅこんしんきん',
      plate: { ...FOREARM_SIDE, muscles: [ECR], partners: [FCR], motion: WRIST_EXT, labels: { origin: { x: -34, y: -14 }, insertion: { x: -34, y: 14 } } },
      motionLabel: '手首を手の甲側に反らす', plain: 'ひじの外側から手首の親指側の甲へ走る2本の筋肉。手首を反らし、物を握るときに手首を固定します。',
      origin: '長：上腕骨の外側顆上稜／短：上腕骨の外側上顆', insertion: '長：第2中手骨の底（甲側）／短：第3中手骨の底（甲側）',
      action: '手首を反らす（背屈）・親指側へ傾ける（橈屈）',
      posture: ['ひじの外側の痛み（いわゆるテニス肘）で、痛みが出やすい筋肉です。', ARM_NOTE], partner: '橈側手根屈筋', exercises: ['forearm-stretch'],
    },
    {
      id: 'ecu', name: '尺側手根伸筋', kana: 'しゃくそくしゅこんしんきん',
      plate: { ...FOREARM_SIDE, muscles: [sp('ecu', '尺側手根伸筋', 10, [A('humerus', -12, 294), A('forearm', -14, 350), A('hand', -9, 414)], { tb: 0.3, b: 1 })], motion: WRIST_EXT, labels: { origin: { x: -34, y: -14 }, insertion: { x: -34, y: 14 } } },
      motionLabel: '手首を手の甲側に反らす', plain: 'ひじの外側から手首の小指側の甲へ走る筋肉。手首を反らし、小指側へ傾けます。',
      origin: '上腕骨の外側上顆・尺骨の後縁', insertion: '第5中手骨の底（甲側）',
      action: '手首を反らす（背屈）・小指側へ傾ける（尺屈）', exercises: ['forearm-stretch'],
    },
    {
      id: 'edc', name: '総指伸筋', kana: 'そうししんきん',
      plate: { ...FOREARM_SIDE, muscles: [EDC], partners: [FDS], motion: mo({ hand: -20, fingers: -60 }, '指を曲げる', { hand: 30, fingers: 20 }, '指を伸ばす'), labels: { origin: { x: -34, y: -14 }, insertion: { x: -34, y: 14 } } },
      motionLabel: '指を伸ばす', plain: 'ひじの外側から4本の指の甲側へ走る筋肉。指を伸ばし、手首を反らします。',
      origin: '上腕骨の外側上顆', insertion: '第2〜5指の中節骨・末節骨（指背腱膜）',
      action: '指を伸ばす・手首を反らすのを助ける', partner: '浅指屈筋', exercises: ['forearm-stretch'],
    },
  ]),
];
