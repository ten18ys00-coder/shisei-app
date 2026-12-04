// 運動ライブラリ（追加分）— 運動療法でよく使う一般的な動きを、院のために新しく書き起こしたもの
import type { Exercise } from './exercises';
import { HOOK, LONGSIT, PRONE, QUAD, SIT, SIT_FRONT, SUPINE, WALL_HANDS } from './poses';

export const EXERCISES_MORE: Exercise[] = [
  // ================= 首 =================
  {
    id: 'neck-nod', name: '首の前後運動（うなずき）', areas: ['neck'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 10, perDay: 3 },
    target: '首の前・後ろ',
    steps: ['椅子に座り、背すじを伸ばします。', 'ゆっくり天井の方を見上げます。', '次に、あごを胸に近づけるようにゆっくりうなずきます。くり返します。'],
    points: ['痛みのない範囲で、ゆっくり大きく', '背中まで一緒に丸めない'],
    caution: 'めまいや手のしびれが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['neck'],
      base: SIT,
      keys: [
        { p: { n: -20, hd: -10 }, d: 1.6, hold: 0.5, cue: '上を見る' },
        { p: { n: 30, hd: 10 }, d: 1.8, hold: 0.5, cue: 'うなずく' },
      ],
    },
  },
  {
    id: 'neck-iso-front', name: '首の力入れ（おでこを押す）', areas: ['neck', 'posture'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 5, hold: 5, perDay: 2 },
    target: '首の前の深いところ',
    steps: ['椅子に座り、片手のひらをおでこに当てます。', 'あごを軽く引いたまま、おでこで手を押し、手は押し返して頭が動かないようにします。', '5秒押し合ったら、ゆっくり力を抜きます。'],
    points: ['力は半分くらいで十分', '息を止めない'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['neck'],
      base: { ...SIT, s1: 90, e1: 128, w1: -10 },
      keys: [
        { p: { n: 0 }, d: 1, hold: 0.6, cue: '手をおでこに' },
        { p: { n: -2, hd: 3 }, d: 0.6, hold: 2.5, cue: '押し合って5秒' },
      ],
    },
  },
  {
    id: 'neck-iso-side', name: '首の力入れ（横）', areas: ['neck'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 5, hold: 5, perDay: 2, sides: true },
    target: '首の横',
    steps: ['椅子に座り、片手を同じ側の頭の横に当てます。', '頭を横に倒すように手を押し、手は押し返して頭が動かないようにします。', '5秒押し合ったら力を抜きます。反対側も。'],
    points: ['肩をすくめない', '力は半分くらい'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['neckSide'],
      base: { ...SIT_FRONT, s1: 8, e1: 8 },
      keys: [
        { p: { s2: 10, e2: 10 }, d: 1, hold: 0.4 },
        { p: { s2: 122, e2: -142, n: -3 }, d: 1.4, hold: 2.5, cue: '押し合って5秒' },
      ],
    },
  },
  {
    id: 'upper-back-hug', name: '背中の上のストレッチ（腕を前で組んで丸める）', areas: ['back', 'shoulder', 'neck'], purpose: ['stretch'], position: 'sit', level: 1,
    dose: { hold: 15, sets: 2, perDay: 3 },
    target: '肩甲骨の間・首の付け根',
    steps: ['椅子に座り、両手を前で組んで腕を前に伸ばします。', 'おへそをのぞき込むように背中を丸め、手は前へ遠くに押し出します。', '肩甲骨の間が伸びたところで15秒。'],
    points: ['手と背中で引っぱり合うイメージ', 'お尻は座面から浮かさない'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['shoulderBlade'],
      base: { ...SIT, s1: 88, e1: 6, s2: 88, e2: 6 },
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { c: 28, n: 24, s1: 86, s2: 86, t: -4 }, d: 1.8, hold: 2.4, cue: '丸めて15秒' },
      ],
    },
  },

  // ================= 肩 =================
  {
    id: 'wall-climb-front', name: '壁の指歩き（前）', areas: ['shoulder'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 5, perDay: 3 },
    target: '肩の前・脇の下',
    steps: ['壁に向かって立ち、指先を胸の高さで壁につけます。', '指で壁を歩くように、少しずつ上へのぼっていきます。', '痛みの出ない高さで5秒止めて、ゆっくり下ろします。'],
    points: ['肩をすくめない', '前回より少し高く、を目標に'],
    caution: '痛みが強くなる高さまでは上げないでください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'wall', x: 44 }], focus: ['shoulder1'],
      base: { s2: 6, e2: 10 },
      keys: [
        { p: { s1: 72, e1: 54, w1: -60 }, d: 1, hold: 0.4 },
        { p: { s1: 112, e1: 40, w1: -50 }, d: 1.4, hold: 0.2, cue: '指で歩く' },
        { p: { s1: 148, e1: 12, w1: -40 }, d: 1.4, hold: 1.6, cue: '止めて5秒' },
      ],
    },
  },
  {
    id: 'wall-climb-side', name: '壁の指歩き（横）', areas: ['shoulder'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 5, perDay: 3, sides: true },
    target: '肩の横・脇の下',
    steps: ['壁に体の横を向けて立ち、壁側の指先を肩より下で壁につけます。', '指で壁を歩くように、横から少しずつ上へのぼります。', '痛みの出ない高さで5秒止めて、ゆっくり下ろします。'],
    points: ['体が壁から離れないように', '肩がすくまない高さまで'],
    caution: '痛みが強くなる高さまでは上げないでください。',
    anim: {
      view: 'front', anchor: 'ankle1', props: [{ type: 'wall', x: 58 }], focus: ['shoulder1'],
      base: { s1: 6, e1: 6 },
      keys: [
        { p: { s2: 40, e2: -36 }, d: 1, hold: 0.4 },
        { p: { s2: 92, e2: -14 }, d: 1.4, hold: 0.2, cue: '指で歩く' },
        { p: { s2: 138, e2: -6 }, d: 1.4, hold: 1.6, cue: '止めて5秒' },
      ],
    },
  },
  {
    id: 'cross-body-stretch', name: '肩の後ろのストレッチ（腕を胸に引き寄せる）', areas: ['shoulder', 'back'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 3, sides: true },
    target: '肩の後ろ',
    steps: ['片腕を胸の前に、まっすぐ横に伸ばします。', '反対の腕でひじの少し上をかかえ、胸の方へ引き寄せます。', '肩の後ろが伸びたところで20秒。反対側も。'],
    points: ['肩をすくめない', '体はひねらず正面のまま'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulderBack1'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 6, e1: 6, s2: 6, e2: 6 }, d: 1, hold: 0.4 },
        { p: { s1: -88, e1: 0, s2: -14, e2: 132 }, d: 1.6, hold: 2.4, cue: '引き寄せて20秒' },
      ],
    },
  },
  {
    id: 'shoulder-rotation', name: '肩の外回し（ひじを脇につけて）', areas: ['shoulder', 'posture'], purpose: ['strength', 'mobility'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 2 },
    target: '肩の奥（インナーマッスル）',
    steps: ['ひじを90度に曲げて脇につけ、手のひらを内側に向けて前に出します。', 'ひじを脇から離さずに、手を外側へゆっくり開きます。', 'ゆっくり元に戻します。慣れたらゴムチューブを使います。'],
    points: ['ひじが脇から離れないように（タオルをはさむと◎）', '肩甲骨を軽く寄せて胸を張る'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulder1'],
      base: { h1: 6, h2: 6, s1: 4, s2: 4 },
      keys: [
        { p: { e1: 0, fa1: 0.2, e2: 0, fa2: 0.2 }, d: 1, hold: 0.3, cue: '手を前に' },
        { p: { e1: -80, fa1: 0.95, e2: -80, fa2: 0.95 }, d: 1.4, hold: 0.8, cue: '外へ開く' },
      ],
    },
  },
  {
    id: 'arm-raise-side', name: '腕の横上げ（肩の高さまで）', areas: ['shoulder'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '肩の横（三角筋）',
    steps: ['足を腰幅に開いて立ち、腕を体の横に下ろします。', '親指を少し前に向けたまま、腕を横から肩の高さまでゆっくり上げます。', 'ゆっくり下ろします。慣れたら水の入ったペットボトルを持ちます。'],
    points: ['肩をすくめない', '下ろすときこそゆっくり'],
    caution: '肩に痛みが出る場合は、痛みのない高さまでにしてください。',
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulder1'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 6, e1: 6, s2: 6, e2: 6 }, d: 1, hold: 0.3 },
        { p: { s1: 86, e1: 6, s2: 86, e2: 6 }, d: 1.6, hold: 0.6, cue: '肩の高さまで' },
      ],
    },
  },
  {
    id: 'prone-y', name: 'うつ伏せでバンザイ腕上げ', areas: ['shoulder', 'back', 'posture'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, hold: 2, sets: 2, perDay: 1 },
    target: '肩甲骨の下・背中の上',
    steps: ['うつ伏せになり、両腕をバンザイの形で前に伸ばします（親指を上に）。', '肩甲骨を下げるように意識しながら、両腕を床から少し浮かせます。', '2秒止めて、ゆっくり下ろします。'],
    points: ['腰を反らさない（おでこは床の近くのまま）', '首をすくめない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['shoulderBlade'],
      base: { ...PRONE, s1: 180, e1: 0, s2: 180, e2: 0, n: 0 },
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { s1: 198, s2: 198, c: -6, n: -2 }, d: 1.2, hold: 1, cue: '腕を浮かせて2秒' },
      ],
    },
  },
  {
    id: 'scapular-pushup', name: '四つ這いで肩甲骨の押し引き', areas: ['shoulder', 'back', 'core'], purpose: ['strength', 'mobility'], position: 'floor', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '肩甲骨まわり（前鋸筋）',
    steps: ['四つ這いになり、ひじは伸ばしたままにします。', '胸を床に沈めるように、肩甲骨を寄せます。', '次に床を押して、背中の上を丸く高くします。ひじは曲げません。'],
    points: ['動くのは肩甲骨だけ', '腰は動かさない'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['shoulderBlade'],
      base: QUAD,
      keys: [
        { p: { c: -12, n: -6, s1: 74, s2: 74 }, d: 1.2, hold: 0.4, cue: '胸を沈める' },
        { p: { c: 14, n: 8, s1: 88, s2: 88 }, d: 1.2, hold: 0.6, cue: '床を押して丸く' },
      ],
    },
  },
  {
    id: 'row-long-sit', name: 'チューブで腕を後ろに引く（ローイング）', areas: ['shoulder', 'back', 'posture'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: '肩甲骨の間・背中',
    steps: ['床に脚を伸ばして座り、ゴムチューブを足の裏にかけて両手で持ちます。', '胸を張りながら、ひじを後ろへ引いて肩甲骨を寄せます。', 'ゆっくり腕を前に戻します。'],
    points: ['体を後ろに倒して引かない', '肩をすくめない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }, { type: 'towel', from: 'wrist1', to: 'ball1' }], focus: ['shoulderBlade'],
      base: { ...LONGSIT, t: 2, h1: 92, h2: 92, a1: -4, a2: -4, w1: 0, w2: 0 },
      keys: [
        { p: { s1: 70, e1: 4, s2: 70, e2: 4, c: 4 }, d: 1.2, hold: 0.3, cue: '腕を前に' },
        { p: { s1: -22, e1: 104, s2: -22, e2: 104, c: -8 }, d: 1.4, hold: 0.8, cue: 'ひじを引いて寄せる' },
      ],
    },
  },
  {
    id: 'knee-pushup', name: 'ひざつき腕立て伏せ', areas: ['shoulder', 'arm', 'core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '胸・腕の後ろ・体幹',
    steps: ['ひざを床につき、両手を肩幅より少し広めに床につきます。', '頭からひざまでを一直線にしたまま、ひじを曲げて胸を床に近づけます。', '床を押して元に戻ります。'],
    points: ['お尻が上がらない・下がらない', 'きつい場合は壁腕立てから'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['chest'],
      base: { h1: 0, h2: 0, a1: 90, a2: 90, w1: 90, w2: 90 },
      keys: [
        { p: { t: 66, k1: 24, k2: 24, s1: 66, e1: 0, s2: 66, e2: 0 }, d: 1.2, hold: 0.3, cue: '腕を伸ばす' },
        { p: { t: 82, k1: 8, k2: 8, s1: 8, e1: 76, s2: 8, e2: 76 }, d: 1.5, hold: 0.4, cue: 'ひじを曲げて胸を近づける' },
      ],
    },
  },
  {
    id: 'pushup', name: '腕立て伏せ', areas: ['shoulder', 'arm', 'core'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '胸・腕の後ろ・体幹',
    steps: ['両手を肩幅より少し広めに床につき、つま先を立てて体を一直線にします。', '体を一直線に保ったまま、ひじを曲げて胸を床に近づけます。', '床を押して元に戻ります。'],
    points: ['腰が落ちない', 'きつい日はひざつきでOK'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['chest'],
      base: { h1: 0, k1: 0, h2: 0, k2: 0, a1: 22, f1: -60, a2: 22, f2: -60, w1: 90, w2: 90 },
      keys: [
        { p: { t: 74, s1: 74, e1: 0, s2: 74, e2: 0 }, d: 1.2, hold: 0.3, cue: '腕を伸ばす' },
        { p: { t: 86, s1: 11, e1: 76, s2: 11, e2: 76, a1: 10, a2: 10 }, d: 1.5, hold: 0.4, cue: '胸を床に近づける' },
      ],
    },
  },

  // ================= 腕・手首 =================
  {
    id: 'wrist-flex-ext', name: '手首の曲げ伸ばし', areas: ['arm'], purpose: ['mobility', 'strength'], position: 'sit', level: 1,
    dose: { reps: 15, sets: 2, perDay: 2, sides: true },
    target: '前腕・手首',
    steps: ['椅子に座り、前腕を太ももにのせて、手首から先を膝の先に出します。', '手首をゆっくり上に起こし、次にゆっくり下に曲げます。', 'くり返します。慣れたら水の入った小さなペットボトルを持ちます。'],
    points: ['前腕は太ももから浮かさない', 'ゆっくり大きく'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['forearm1'],
      base: { ...SIT, s1: 30, e1: 58 },
      keys: [
        { p: { w1: 55 }, d: 1, hold: 0.3, cue: '起こす' },
        { p: { w1: -55 }, d: 1.2, hold: 0.3, cue: '曲げる' },
      ],
    },
  },
  {
    id: 'grip-ball', name: 'ボールをにぎる', areas: ['arm'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 10, hold: 3, sets: 2, perDay: 2, sides: true },
    target: '手・前腕',
    steps: ['やわらかいボールやたたんだタオルを手に持ちます。', 'ぎゅっと握って3秒止めます。', 'ゆっくり手を開きます。くり返します。'],
    points: ['肩や首に力を入れない', '指を一本ずつ意識して'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }, { type: 'ball', at: 'wrist1', r: 7 }], focus: ['forearm1'],
      base: { ...SIT, s1: 30, e1: 58 },
      keys: [
        { p: { pr: 0 }, d: 0.8, hold: 0.6, cue: 'ゆるめる' },
        { p: { pr: 1 }, d: 0.6, hold: 1.8, cue: 'にぎって3秒' },
      ],
    },
  },
  {
    id: 'elbow-curl', name: 'ひじの曲げ伸ばし（ペットボトルを持って）', areas: ['arm'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: '腕の前（力こぶ）',
    steps: ['水の入ったペットボトルを持ち、腕を下ろして立ちます。', 'ひじを脇につけたまま、ゆっくり曲げて持ち上げます。', 'ゆっくり下ろします。'],
    points: ['ひじが前後に動かないように', '反動をつけない'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['biceps1'],
      base: { s1: 4, s2: 4 },
      keys: [
        { p: { e1: 4, e2: 4 }, d: 1, hold: 0.3 },
        { p: { e1: 132, e2: 132 }, d: 1.4, hold: 0.5, cue: '曲げて持ち上げる' },
      ],
    },
  },

  // ================= 背中・体幹 =================
  {
    id: 'thoracic-ext-chair', name: '椅子の背もたれで背中を反らす', areas: ['back', 'posture'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 8, hold: 3, perDay: 2 },
    target: '背中の上（胸椎）',
    steps: ['背もたれのある椅子に深く座り、両手を頭の後ろで組みます。', '背もたれの上の端を支点にして、胸を天井に向けるように背中を反らします。', '3秒止めて、ゆっくり戻します。'],
    points: ['腰ではなく、胸から反らす', 'ひじは軽く開く'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['upperBack'],
      base: { ...SIT, s1: 150, e1: 150, s2: 150, e2: 150 },
      keys: [
        { p: { c: 6 }, d: 1, hold: 0.3 },
        { p: { c: -24, n: -14, t: -6 }, d: 1.6, hold: 1.6, cue: '胸を開いて3秒' },
      ],
    },
  },
  {
    id: 'superman', name: 'うつ伏せで手脚を上げる', areas: ['back', 'lowback', 'hip'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 8, hold: 3, sets: 2, perDay: 1 },
    target: '背中・腰・お尻',
    steps: ['うつ伏せになり、両腕を前に伸ばします。', '腕・胸・脚を、床から少しだけ同時に浮かせます。', '3秒止めて、ゆっくり下ろします。'],
    points: ['高く上げなくてよい（少し浮けばOK）', '首は反らさず、目線は床'],
    caution: '腰に痛みが出る場合は中止して、先生に伝えてください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['lowBack', 'glute'],
      base: { ...PRONE, s1: 180, e1: 0, s2: 180, e2: 0, n: 0 },
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { s1: 196, s2: 196, c: -10, n: -4, h1: -12, h2: -12 }, d: 1.3, hold: 1.6, cue: '浮かせて3秒' },
      ],
    },
  },
  {
    id: 'curl-up', name: 'おへそをのぞく腹筋', areas: ['core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, hold: 2, sets: 2, perDay: 1 },
    target: 'お腹の前',
    steps: ['あお向けでひざを立て、両手を太ももの上に置きます。', '息を吐きながら、おへそをのぞき込むように頭と肩を少し持ち上げ、手をひざの方へすべらせます。', '2秒止めて、ゆっくり戻します。'],
    points: ['腰は床につけたまま', '首だけで起きない（みぞおちから丸める）'],
    caution: '首に痛みが出る場合は、片手で頭を支えて行ってください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: { ...HOOK, s1: 24, e1: 0, s2: 24, e2: 0 },
      keys: [
        { p: {}, d: 1, hold: 0.4, cue: '吸って' },
        { p: { c: 26, n: 24, s1: 44, s2: 44 }, d: 1.3, hold: 1, cue: '吐きながら丸める' },
      ],
    },
  },
  {
    id: 'seated-forward-bend', name: '座って前屈', areas: ['lowback', 'back'], purpose: ['stretch', 'relax'], position: 'sit', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2 },
    target: '腰・背中',
    steps: ['椅子に座り、足を腰幅に開きます。', '息を吐きながら、上体をゆっくり前に倒し、腕を床の方へだらんと下げます。', '腰と背中が伸びたところで20秒。ゆっくり起き上がります。'],
    points: ['頭の力も抜く', '起き上がるときは手を太ももについて'],
    caution: '立ちくらみしやすい方は、ゆっくり起き上がってください。',
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['lowBack'],
      base: SIT,
      keys: [
        { p: { s1: 10, e1: 10, s2: 10, e2: 10 }, d: 1, hold: 0.4 },
        { p: { t: 52, c: 18, n: 24, h1: 140, h2: 140, s1: 70, e1: 6, s2: 70, e2: 6 }, d: 2.2, hold: 2.5, cue: 'ゆっくり倒して20秒' },
      ],
    },
  },
  {
    id: 'standing-forward-bend', name: '立って前屈', areas: ['lowback', 'knee'], purpose: ['stretch'], position: 'stand', level: 2,
    dose: { hold: 15, sets: 2, perDay: 1 },
    target: '太ももの裏・腰',
    steps: ['足を腰幅に開いて立ちます。', 'ひざを軽くゆるめたまま、股関節から上体をゆっくり前に倒します。', '腕は力を抜いて下げ、太ももの裏が伸びたところで15秒。'],
    points: ['反動をつけない', '起き上がるときは背中を丸めたまま、ゆっくり'],
    caution: '腰に痛みやしびれが出る場合は中止してください。めまいのある方は座って行う前屈にしてください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['hamstring1', 'lowBack'],
      keys: [
        { p: { s1: 4, s2: 4 }, d: 1, hold: 0.4 },
        { p: { t: 72, c: 16, n: 22, h1: 78, h2: 78, k1: 8, k2: 8, a1: 2, a2: 2, s1: 88, e1: 4, s2: 88, e2: 4 }, d: 2.2, hold: 2.4, cue: '前に倒して15秒' },
      ],
    },
  },
  {
    id: 'back-extension-stand', name: '立って腰を反らす', areas: ['lowback', 'posture'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 10, perDay: 3 },
    target: '腰',
    steps: ['足を腰幅に開いて立ち、両手を腰の後ろに当てます。', '手で骨盤を前に押すようにして、上体をゆっくり後ろに反らします。', '1秒止めて戻ります。座りっぱなしのあとに。'],
    points: ['ひざは曲げない', '首だけ反らさない'],
    caution: '腰や脚の痛み・しびれが強くなる場合はすぐ中止してください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['lowBack'],
      base: { s1: -36, e1: 70, s2: -36, e2: 70 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { t: -14, c: -10, n: -6, h1: -14, h2: -14 }, d: 1.4, hold: 0.6, cue: '反らして1秒' },
      ],
    },
  },
  {
    id: 'hip-hinge', name: '股関節からおじぎ（ヒップヒンジ）', areas: ['lowback', 'hip', 'posture'], purpose: ['mobility', 'strength'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: 'お尻・太ももの裏',
    steps: ['足を腰幅に開いて立ち、両手を太ももの付け根に当てます。', '背すじを伸ばしたまま、お尻を後ろに引くようにして上体を前に倒します。', 'お尻に力を入れて、元の姿勢に戻ります。'],
    points: ['背中は丸めない（棒を背中に当てているイメージ）', '物を持ち上げる・おじぎの正しいフォーム'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['glute', 'hamstring1'],
      base: { s1: 24, e1: 40, s2: 24, e2: 40 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { t: 48, h1: 60, h2: 60, k1: 14, k2: 14, a1: -2, a2: -2, n: -6, s1: 40, s2: 40 }, d: 1.6, hold: 0.5, cue: 'お尻を引いて倒す' },
      ],
    },
  },
  {
    id: 'quadruped-rock', name: '四つ這いで前後にゆらす', areas: ['hip', 'lowback'], purpose: ['mobility', 'relax'], position: 'floor', level: 1,
    dose: { reps: 10, perDay: 2 },
    target: '股関節・腰',
    steps: ['四つ這いになり、背中をまっすぐにします。', '手の位置はそのままで、お尻をかかとの方へゆっくり引きます。', '元の位置に戻ります。リズムよくくり返します。'],
    points: ['背中は丸めず、まっすぐのまま', '痛みのない深さまで'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['glute'],
      base: QUAD,
      keys: [
        { p: {}, d: 1.2, hold: 0.2 },
        { p: { t: 88, h1: 120, k1: 118, h2: 120, k2: 118, s1: 124, s2: 124 }, d: 1.4, hold: 0.4, cue: 'お尻を後ろへ' },
      ],
    },
  },
  {
    id: 'open-book', name: '横向きで胸を開く（オープンブック）', areas: ['back', 'posture', 'shoulder'], purpose: ['mobility', 'stretch'], position: 'floor', level: 1,
    dose: { reps: 8, hold: 3, perDay: 2, sides: true },
    target: '胸・背中の上（ねじり）',
    steps: ['横向きに寝て、股関節とひざを90度に曲げ、両腕を前にそろえて伸ばします。', '上の腕で大きく円をかくように、天井を通って反対側の床へ開きます。顔も手を追います。', '胸が開いたところで3秒止めて、ゆっくり戻します。'],
    points: ['ひざは離さない（腰はひねらない）', '絵は真上から見た図です'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'none', noFloor: true, focus: ['chest'],
      base: { t: -90, h1: 88, k1: 92, a1: 0, h2: 88, k2: 92, a2: 0, s2: 90, e2: 0, n: 4 },
      keys: [
        { p: { s1: 90, e1: 0, ua1: 1, fa1: 1 }, d: 1, hold: 0.4, cue: '腕を前にそろえる' },
        { p: { s1: 90, e1: 0, ua1: 0.15, fa1: 0.15 }, d: 1.1, hold: 0, cue: '天井を通って' },
        { p: { s1: -88, e1: 0, ua1: 1, fa1: 1, c: -8 }, d: 1.1, hold: 1.6, cue: '開いて3秒' },
        { p: { s1: -88, e1: 0, ua1: 0.15, fa1: 0.15 }, d: 1.1, hold: 0 },
      ],
    },
  },

  // ================= 股関節・お尻 =================
  {
    id: 'clamshell', name: '横向きでひざ開き（クラムシェル）', areas: ['hip', 'knee'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1, sides: true },
    target: 'お尻の横〜奥',
    steps: ['横向きに寝て、股関節とひざを軽く曲げ、両足をそろえます。', 'かかとをつけたまま、上のひざを貝が開くようにゆっくり持ち上げます。', '1秒止めて、ゆっくり閉じます。'],
    points: ['骨盤が後ろに倒れないように', 'お尻の横に力が入るのを感じる'],
    anim: {
      view: 'front', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['hipSide'],
      base: { t: -90, s1: 176, e1: 8, s2: 6, e2: 8, h1: 14, tl1: 0.62, k1: 26, h2: -14, tl2: 0.62, k2: -26, n: -4 },
      keys: [
        { p: {}, d: 1, hold: 0.3, cue: '足をそろえる' },
        { p: { h2: 34, k2: 20, sl2: 0.86 }, d: 1.3, hold: 0.8, cue: 'ひざを開いて1秒' },
      ],
    },
  },
  {
    id: 'adductor-lift-side', name: '横向きで下の脚を上げる（内もも）', areas: ['hip', 'knee'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: '内もも',
    steps: ['横向きに寝て、上の脚のひざを曲げて体の前に足をつきます。', '下の脚をまっすぐ伸ばしたまま、床から少し持ち上げます。', '1秒止めて、ゆっくり下ろします。'],
    points: ['つま先は正面に向けたまま', '高さより、内ももの力を感じること'],
    anim: {
      view: 'front', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['innerThigh'],
      base: { t: -90, s1: 176, e1: 8, s2: 30, e2: 30, h2: -62, tl2: 0.5, k2: 40, sl2: 0.6, n: -4 },
      keys: [
        { p: { h1: 2 }, d: 1, hold: 0.3 },
        { p: { h1: -16 }, d: 1.2, hold: 0.8, cue: '下の脚を上げて1秒' },
      ],
    },
  },
  {
    id: 'hip-abduction-stand', name: '立って脚を横に上げる', areas: ['hip'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'お尻の横（中殿筋）',
    steps: ['壁や椅子の背に片手をついて、まっすぐ立ちます。', 'つま先を正面に向けたまま、外側の脚を横にゆっくり上げます。', 'ゆっくり下ろします。'],
    points: ['上体が横に倒れないように', '高く上げなくてよい'],
    anim: {
      view: 'front', anchor: 'ankle1', props: [{ type: 'wall', x: -66 }], focus: ['hipSide'],
      base: { s1: 56, e1: 30, s2: 6, e2: 6, h1: 3 },
      keys: [
        { p: { h2: 3 }, d: 1, hold: 0.3 },
        { p: { h2: 28, t: -3 }, d: 1.2, hold: 0.6, cue: '横に上げる' },
      ],
    },
  },
  {
    id: 'hip-extension-stand', name: '立って脚を後ろに上げる', areas: ['hip', 'lowback'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'お尻',
    steps: ['壁や椅子の背に両手をついて立ちます。', 'ひざを伸ばしたまま、片脚をゆっくり後ろへ上げます。', 'お尻に力が入ったところで1秒止め、ゆっくり下ろします。'],
    points: ['腰を反らして上げない（少しの高さでOK）', '上体は前に倒さない'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'wall', x: 46 }], focus: ['glute'],
      base: WALL_HANDS,
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { h1: -26, a1: 10 }, d: 1.2, hold: 0.8, cue: '後ろに上げて1秒' },
      ],
    },
  },
  {
    id: 'supine-figure4', name: 'あお向けでお尻のストレッチ（足を組んで抱える）', areas: ['hip', 'lowback'], purpose: ['stretch'], position: 'floor', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: 'お尻の奥',
    steps: ['あお向けでひざを立て、片方の足首を反対のひざの上にのせます。', '下の脚の太ももの裏を両手でかかえ、胸の方へ引き寄せます。', 'のせた側のお尻が伸びたところで20秒。反対側も。'],
    points: ['頭と肩は床につけたまま', 'のせた脚のひざを軽く外へ'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['glute'],
      base: { ...HOOK, h1: 70, tl1: 0.7, k1: 45, sl1: 0.5, a1: 30 },
      keys: [
        { p: {}, d: 1.2, hold: 0.4, cue: '足を組む' },
        { p: { h2: 116, k2: 96, a2: 10, h1: 120, k1: 18, sl1: 0.45, s1: 50, e1: 20, s2: 50, e2: 20 }, d: 1.8, hold: 2.4, cue: '抱えて20秒' },
      ],
    },
  },
  {
    id: 'single-leg-bridge', name: '片脚でお尻上げ', areas: ['hip', 'core', 'knee'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { reps: 8, sets: 2, hold: 2, perDay: 1, sides: true },
    target: 'お尻・太ももの裏',
    steps: ['あお向けでひざを立て、片脚を伸ばして浮かせます。', '床についた足でかかとを押し、お尻を持ち上げます。', '骨盤が傾かないように2秒止めて、ゆっくり下ろします。'],
    points: ['骨盤を水平に保つ', 'きつい場合は両脚のお尻上げから'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'mat' }], focus: ['glute2', 'hamstring2'],
      base: { ...HOOK, h1: 44, k1: 0, a1: -6 },
      keys: [
        { p: {}, d: 1.1, hold: 0.3, cue: '片脚を伸ばす' },
        { p: { t: -116, h1: 0, k1: 0, a1: 10, h2: 0, k2: 118, a2: 30, s1: -24, s2: -24 }, d: 1.5, hold: 1.2, cue: '上げて2秒' },
      ],
    },
  },
  {
    id: 'leg-swing', name: '脚の前後ふり', areas: ['hip'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 15, perDay: 2, sides: true },
    target: '股関節',
    steps: ['壁や椅子の背に片手をついて、横向きに立ちます。', '外側の脚の力を抜き、振り子のように前後にリズムよくふります。', 'だんだん大きくふります。反対側も。'],
    points: ['上体はまっすぐのまま', '運動の前のウォーミングアップに'],
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['hipFront1', 'glute'],
      base: { s2: 40, e2: 30, s1: 10, e1: 20 },
      keys: [
        { p: { h1: -22, k1: 6, a1: 10 }, d: 0.8 },
        { p: { h1: 44, k1: 6, a1: 0 }, d: 0.8 },
      ],
    },
  },
  {
    id: 'prone-leg-lift', name: 'うつ伏せで片脚上げ', areas: ['hip', 'lowback'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 2, sets: 2, perDay: 1, sides: true },
    target: 'お尻',
    steps: ['うつ伏せになり、両手を重ねておでこの下に置きます。', 'ひざを伸ばしたまま、片脚を床から少し持ち上げます。', '2秒止めて、ゆっくり下ろします。'],
    points: ['腰を反らさない（骨盤は床につけたまま）', '高さは少しでOK'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['glute'],
      base: PRONE,
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { h1: -18, a1: 80 }, d: 1.2, hold: 1, cue: '上げて2秒' },
      ],
    },
  },
  {
    id: 'side-step', name: '横歩き', areas: ['hip', 'knee'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: 'お尻の横',
    steps: ['ひざを軽く曲げ、足を腰幅に開いて立ちます。', 'つま先を正面に向けたまま、片足を横に一歩ふみ出し、もう片足を寄せます。', '10歩進んだら、反対方向へ戻ります。慣れたらひざの上にゴムチューブを巻きます。'],
    points: ['上体を左右にゆらさない', '足を引きずらない'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['hipSide'],
      base: { s1: 10, e1: 30, s2: 10, e2: 30, k1: 4, k2: 4 },
      keys: [
        { p: { h1: 6, h2: 6, lx: 0 }, d: 0.6, hold: 0.1 },
        { p: { h1: 4, h2: 24, lx: 6 }, d: 0.7, hold: 0.1, cue: '横に一歩' },
        { p: { h1: 6, h2: 6, lx: 12 }, d: 0.7, hold: 0.1, cue: '寄せる' },
        { p: { h1: 24, h2: 4, lx: 6 }, d: 0.7, hold: 0.1, cue: '戻る' },
      ],
    },
  },

  // ================= ひざ・太もも =================
  {
    id: 'heel-slide', name: 'かかとすべらせ（ひざの曲げ伸ばし）', areas: ['knee', 'hip'], purpose: ['mobility'], position: 'floor', level: 1,
    dose: { reps: 15, perDay: 3, sides: true },
    target: 'ひざ・股関節',
    steps: ['あお向けになり、両脚を伸ばします。', 'かかとを床にすべらせながら、ひざをゆっくり曲げていきます。', '痛みのないところまで曲げたら、ゆっくり伸ばします。'],
    points: ['かかとは床から浮かせない', 'すべりにくい場合は靴下で'],
    caution: '手術後・ケガのあとは、先生や医師に言われた角度までにしてください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['knee1'],
      base: SUPINE,
      keys: [
        { p: {}, d: 1.2, hold: 0.3, cue: '伸ばす' },
        { p: { h1: 62, k1: 112, a1: 36 }, d: 1.8, hold: 0.6, cue: 'かかとをすべらせて曲げる' },
      ],
    },
  },
  {
    id: 'short-arc-quad', name: 'ひざ下にタオルを置いてひざ伸ばし', areas: ['knee'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 3, sets: 2, perDay: 2, sides: true },
    target: '太ももの前（ひざのお皿の上）',
    steps: ['あお向けになり、丸めたタオルをひざの下に置きます。', 'つま先を手前に向けながら、ひざを伸ばしてかかとを浮かせます。', '3秒止めて、ゆっくり下ろします。'],
    points: ['ひざ裏はタオルにつけたまま', '太ももの前に力が入るのを感じる'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }, { type: 'towelRoll', at: 'knee1' }], focus: ['quad1'],
      base: { ...SUPINE, h1: 16, k1: 34, a1: 4 },
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { k1: 0, a1: -16 }, d: 1.2, hold: 1.6, cue: '伸ばして3秒' },
      ],
    },
  },
  {
    id: 'prone-knee-flex', name: 'うつ伏せでひざ曲げ', areas: ['knee'], purpose: ['mobility', 'strength'], position: 'floor', level: 1,
    dose: { reps: 15, perDay: 2, sides: true },
    target: '太ももの裏・ひざ',
    steps: ['うつ伏せになり、両手をおでこの下に置きます。', 'かかとをお尻に近づけるように、ひざをゆっくり曲げます。', 'ゆっくり伸ばします。'],
    points: ['お尻が浮かないように', '慣れたら足首におもりをつけて'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['hamstring1'],
      base: PRONE,
      keys: [
        { p: { k1: 0 }, d: 1, hold: 0.3 },
        { p: { k1: 112, a1: 70 }, d: 1.5, hold: 0.5, cue: 'かかとをお尻へ' },
      ],
    },
  },
  {
    id: 'standing-ham-curl', name: '立ってひざ曲げ', areas: ['knee', 'hip'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1, sides: true },
    target: '太ももの裏',
    steps: ['壁や椅子の背に両手をついて立ちます。', '太ももの位置はそのままで、かかとをお尻の方へ上げるようにひざを曲げます。', 'ゆっくり下ろします。'],
    points: ['太ももが前に出ないように', '腰を反らさない'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'wall', x: 46 }], focus: ['hamstring1'],
      base: WALL_HANDS,
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { h1: -4, k1: 98, a1: 20 }, d: 1.3, hold: 0.6, cue: 'かかとを上げる' },
      ],
    },
  },
  {
    id: 'wall-sit', name: '壁を背に空気いす', areas: ['knee', 'hip'], purpose: ['strength'], position: 'stand', level: 3,
    dose: { hold: 20, sets: 3, perDay: 1 },
    target: '太ももの前・お尻',
    steps: ['壁に背中をつけて立ち、足を壁から一歩前に出します。', '背中を壁にそわせたまま、ひざが90度近くになるまで腰を下ろします。', 'その姿勢で20秒キープします。'],
    points: ['ひざはつま先より前に出さない', 'きつい場合は浅めの角度で'],
    caution: 'ひざに痛みが出る場合は、浅い角度にするか中止してください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'wall', x: -12 }], focus: ['quad1'],
      base: { s1: 10, e1: 30, s2: 10, e2: 30 },
      keys: [
        { p: { h1: 36, k1: 36, a1: -4, h2: 36, k2: 36, a2: -4 }, d: 1.2, hold: 0.4, cue: '壁にもたれる' },
        { p: { h1: 84, k1: 84, a1: 0, h2: 84, k2: 84, a2: 0 }, d: 1.8, hold: 3, cue: 'その位置で20秒' },
      ],
    },
  },
  {
    id: 'step-up', name: '台の昇り降り', areas: ['knee', 'hip', 'ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: '太もも・お尻',
    steps: ['階段の一段目や低い台の前に立ち、片足を台にのせます。', 'のせた足で台を押し、もう片方の足を持ち上げて台の上に立ちます。', 'ゆっくり後ろへ降ります。最初は手すりを持って。'],
    points: ['のせた足のひざが内に入らないように', '降りるときこそゆっくり'],
    caution: '転倒に注意して、手すりや壁のそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'step', x: -14, w: 40, h: 18 }], focus: ['quad1', 'glute'],
      base: { s1: 12, e1: 30, s2: 12, e2: 30 },
      keys: [
        { p: { t: 8, h1: 58, k1: 76, a1: -10, h2: -10, k2: 2, a2: 0, ly: 0 }, d: 1.2, hold: 0.4, cue: '片足を台に' },
        { p: { t: 2, h1: 0, k1: 0, a1: 0, h2: 34, k2: 62, a2: 10, ly: -18 }, d: 1.6, hold: 0.6, cue: '台の上に立つ' },
      ],
    },
  },
  {
    id: 'squat', name: 'スクワット', areas: ['knee', 'hip', 'core'], purpose: ['strength'], position: 'stand', level: 2,
    dose: { reps: 10, sets: 3, perDay: 1 },
    target: '太もも・お尻',
    steps: ['足を肩幅に開き、つま先を少し外に向けて立ちます。', '両腕を前に伸ばし、お尻を後ろへ引きながら太ももが床と平行に近くなるまで下ろします。', 'かかとで床を押して立ち上がります。'],
    points: ['ひざとつま先は同じ向き', '背中を丸めない'],
    caution: 'ひざや腰に痛みが出る場合は、浅い位置までにしてください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['quad1', 'glute'],
      base: { s1: 84, e1: 0, s2: 84, e2: 0 },
      keys: [
        { p: { t: 0, h1: 0, k1: 0, h2: 0, k2: 0 }, d: 1.2, hold: 0.3, cue: '立つ' },
        { p: { t: 44, h1: 112, k1: 98, a1: -28, h2: 112, k2: 98, a2: -28, s1: 70, s2: 70 }, d: 1.8, hold: 0.3, cue: 'お尻を引いて下ろす' },
      ],
    },
  },
  {
    id: 'split-squat', name: '前後に開いて腰を上下（スプリットスクワット）', areas: ['knee', 'hip'], purpose: ['strength', 'balance'], position: 'stand', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: '太もも・お尻',
    steps: ['足を前後に大きく開いて立ち、後ろ足はかかとを上げます。', '上体をまっすぐにしたまま、後ろのひざを床に近づけるように腰を真下に下ろします。', '前の足で床を押して戻ります。足の位置はそのままくり返します。'],
    points: ['前のひざがつま先より前に出すぎない', 'ふらつく場合は壁に手をそえる'],
    anim: {
      view: 'side', anchor: 'ball2', focus: ['quad1', 'glute'],
      base: { s1: 10, e1: 30, s2: 10, e2: 30 },
      keys: [
        { p: { h1: 30, k1: 8, a1: -6, h2: -24, k2: 6, a2: 24, f2: -30 }, d: 1.1, hold: 0.3, cue: '前後に開く' },
        { p: { h1: 84, k1: 84, a1: -2, h2: -24, k2: 56, a2: -28, f2: -48 }, d: 1.6, hold: 0.4, cue: '真下に下ろす' },
      ],
    },
  },
  {
    id: 'side-lunge', name: '横に開いて腰を落とす（サイドランジ）', areas: ['hip', 'knee'], purpose: ['strength', 'stretch'], position: 'stand', level: 3,
    dose: { reps: 8, sets: 2, perDay: 1, sides: true },
    target: '内もも・お尻・太もも',
    steps: ['足を大きく横に開いて立ちます。', '片方のひざを曲げながら、その足の方へお尻を落とします。反対の脚は伸ばしたまま。', '曲げた足で床を押して戻ります。'],
    points: ['ひざとつま先は同じ向き', '伸ばした脚の内ももが伸びるのを感じる'],
    anim: {
      view: 'front', anchor: 'ankle2', focus: ['innerThigh', 'quad1'],
      base: { s1: 70, e1: 120, s2: 70, e2: 120 },
      keys: [
        { p: { h1: 22, h2: 22, k1: 0 }, d: 1.1, hold: 0.3, cue: '大きく開く' },
        { p: { t: -6, h1: 44, k1: 46, tl1: 0.92, h2: 36 }, d: 1.6, hold: 0.6, cue: '片側に腰を落とす' },
      ],
    },
  },

  // ================= 足首・足 =================
  {
    id: 'knee-to-wall', name: 'ひざを壁に近づける（足首の曲げ）', areas: ['ankle'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 10, hold: 2, perDay: 2, sides: true },
    target: '足首の前・ふくらはぎ',
    steps: ['壁に向かって立ち、片足を壁の近くに出します。', 'かかとを床につけたまま、ひざを壁に近づけるように前へ出します。', 'ひざが壁にふれたら2秒止めて戻ります。慣れたら足を少しずつ壁から離します。'],
    points: ['かかとを浮かせない', 'ひざはつま先と同じ向きに'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'wall', x: 40 }], focus: ['ankle1', 'calf1'],
      base: { s1: 70, e1: 50, s2: 70, e2: 50, w1: -60, w2: -60, h2: -16, k2: 6, a2: 10 },
      keys: [
        { p: { t: 4, h1: 12, k1: 12, a1: -6 }, d: 1, hold: 0.3 },
        { p: { t: 8, h1: 34, k1: 62, a1: -34 }, d: 1.4, hold: 1, cue: 'ひざを壁へ' },
      ],
    },
  },
  {
    id: 'tandem-stance', name: 'つぎ足で立つ', areas: ['ankle', 'hip'], purpose: ['balance'], position: 'stand', level: 1,
    dose: { seconds: 30, sets: 2, perDay: 2, sides: true },
    target: '足首・体幹のバランス',
    steps: ['壁や椅子の背の近くに立ちます。', '片足のかかとを、反対の足のつま先にくっつけるように一直線に置きます。', 'ふらつかずに30秒を目標に立ちます。前後の足を入れかえて同じように。'],
    points: ['目線は前方の一点に', '慣れたら目を閉じて（必ず支えのそばで）'],
    caution: '転倒に注意して、必ず支えられるものの近くで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'wall', x: 70 }], focus: ['ankle1'],
      base: { s1: 22, e1: 18, s2: 22, e2: 18 },
      keys: [
        { p: { h1: 0, h2: 0 }, d: 1, hold: 0.4 },
        { p: { h1: 14, h2: -6, a1: 6, a2: -6 }, d: 1.2, hold: 2.8, cue: '一直線で30秒' },
      ],
    },
  },
  {
    id: 'single-leg-calf-raise', name: '片脚かかと上げ', areas: ['ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'ふくらはぎ',
    steps: ['壁に手をそえて、片脚で立ちます。', 'かかとをゆっくり持ち上げ、つま先立ちで1秒止めます。', 'かかとをゆっくり下ろします。'],
    points: ['親指のつけ根に体重をのせる', 'かかとが外に逃げないように'],
    anim: {
      view: 'side', anchor: 'ball1', props: [{ type: 'wall', x: 46 }], focus: ['calf1'],
      base: { ...WALL_HANDS, h2: 22, k2: 74, a2: 20 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { a1: 32, f1: -32 }, d: 1.2, hold: 0.8, cue: '上げて1秒' },
      ],
    },
  },
  {
    id: 'seated-calf-raise', name: '座ってかかと上げ', areas: ['ankle'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 20, sets: 2, perDay: 2 },
    target: 'ふくらはぎ',
    steps: ['椅子に座り、足を床につけます。', 'つま先を床につけたまま、かかとをゆっくり持ち上げます。', 'ゆっくり下ろします。むくみが気になるときにも。'],
    points: ['ひざの上に手をのせて軽く押すと強くなる', 'リズムよく'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['calf1'],
      base: SIT,
      keys: [
        { p: {}, d: 0.8, hold: 0.2 },
        { p: { a1: 30, f1: -30, a2: 30, f2: -30, h1: 84, h2: 84 }, d: 0.9, hold: 0.5, cue: 'かかとを上げる' },
      ],
    },
  },
  {
    id: 'soleus-stretch', name: 'ひざを曲げてふくらはぎのストレッチ', areas: ['ankle'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: 'ふくらはぎの奥・アキレス腱',
    steps: ['壁に両手をつき、片脚を半歩後ろに引きます。', '後ろのかかとを床につけたまま、両ひざを曲げて腰を少し落とします。', 'ふくらはぎの下の方が伸びたところで20秒。反対側も。'],
    points: ['かかとを浮かせない', 'ひざを伸ばすストレッチとセットで'],
    anim: {
      view: 'side', anchor: 'heel2', props: [{ type: 'wall', x: 84 }], focus: ['calf2'],
      base: { t: 10, s1: 100, e1: 50, s2: 100, e2: 50, w1: -70, w2: -70 },
      keys: [
        { p: { h1: 20, k1: 14, a1: -4, h2: -6, k2: 4, a2: -8 }, d: 1.1, hold: 0.4 },
        { p: { h1: 40, k1: 46, a1: -14, h2: 14, k2: 42, a2: -30 }, d: 1.6, hold: 2.4, cue: 'ひざを曲げて20秒' },
      ],
    },
  },
  {
    id: 'ball-roll-sole', name: '足の裏でボール転がし', areas: ['ankle'], purpose: ['relax', 'mobility'], position: 'sit', level: 1,
    dose: { seconds: 60, perDay: 2, sides: true },
    target: '足の裏',
    steps: ['椅子に座り、テニスボールなどを足の裏に置きます。', '軽く体重をかけながら、ボールを前後にゆっくり転がします。', '1分続けます。反対側も。'],
    points: ['痛気持ちいいくらいの強さで', '土踏まずを中心に'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }, { type: 'ball', at: 'sole1', r: 7 }], focus: ['sole1'],
      base: { ...SIT, h1: 84, k1: 70, a1: 6 },
      keys: [
        { p: { k1: 66, h1: 82 }, d: 1 },
        { p: { k1: 94, h1: 86, a1: 0 }, d: 1 },
      ],
    },
  },

  // ================= 全身・バランス・呼吸 =================
  {
    id: 'reach-forward', name: '前に手を伸ばすバランス', areas: ['whole', 'ankle'], purpose: ['balance'], position: 'stand', level: 1,
    dose: { reps: 10, hold: 2, perDay: 2 },
    target: '足首・体幹のバランス',
    steps: ['壁の横に立ち、両腕を肩の高さで前に伸ばします。', 'かかとが浮かないところまで、手を前へ遠くへ伸ばします。', '2秒止めて、ゆっくり戻ります。'],
    points: ['足の指で床をつかむ感覚', '転ばないように壁のそばで'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['ankle1', 'calf1'],
      base: { s1: 90, e1: 2, s2: 90, e2: 2 },
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { t: 22, h1: 30, h2: 30, k1: 6, k2: 6, a1: -8, a2: -8, s1: 70, s2: 70 }, d: 1.5, hold: 1, cue: '前へ伸ばして2秒' },
      ],
    },
  },
  {
    id: 'single-leg-reach', name: '片脚で立って前にかがむ', areas: ['hip', 'ankle', 'core'], purpose: ['balance', 'strength'], position: 'stand', level: 3,
    dose: { reps: 8, sets: 2, perDay: 1, sides: true },
    target: 'お尻・太ももの裏・バランス',
    steps: ['片脚で立ちます。', '上げた脚を後ろに伸ばしながら、上体を前に倒し、両手を床の方へ伸ばします。', '軸足のお尻に力を入れて、ゆっくり元に戻ります。'],
    points: ['背中と後ろの脚は一直線に', '軸足のひざは軽くゆるめる'],
    caution: '転倒に注意して、最初は壁や椅子に片手をそえて行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['glute2', 'hamstring2'],
      base: { s1: 10, e1: 10, s2: 10, e2: 10 },
      keys: [
        { p: { h1: 20, k1: 40, a1: 10 }, d: 1, hold: 0.4, cue: '片脚で立つ' },
        { p: { t: 62, h1: 0, k1: 0, a1: 20, h2: 70, k2: 12, a2: -4, s1: 64, s2: 64 }, d: 1.8, hold: 0.6, cue: '前にかがむ' },
      ],
    },
  },
  {
    id: 'pursed-lip', name: '口すぼめ呼吸', areas: ['whole', 'core'], purpose: ['relax'], position: 'sit', level: 1,
    dose: { reps: 10, perDay: 3 },
    target: '呼吸・自律神経',
    steps: ['椅子に座り、肩の力を抜きます。', '鼻から2秒かけて息を吸います。', '口をすぼめて、ろうそくの火を細く長くゆらすように4〜6秒かけて吐きます。'],
    points: ['吸う時間の2倍以上かけて吐く', '息苦しいとき・緊張したときに'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['abdomen'],
      base: SIT,
      keys: [
        { p: { belly: 1, sh: 1 }, d: 2, hold: 0.3, cue: '鼻から2秒' },
        { p: { belly: 0, sh: 0 }, d: 4, hold: 0.5, cue: '口をすぼめて4〜6秒' },
      ],
    },
  },
  {
    id: 'rib-expansion', name: '腕を広げる深呼吸', areas: ['whole', 'posture'], purpose: ['relax', 'mobility'], position: 'sit', level: 1,
    dose: { reps: 5, perDay: 3 },
    target: '胸・呼吸',
    steps: ['椅子に座り、両手を太ももの上に置きます。', '鼻から息を吸いながら、両腕を横に大きく広げて胸を開きます。', '口から息を吐きながら、腕をゆっくり下ろします。'],
    points: ['肩はすくめない', 'ゆっくり大きな呼吸で'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['chest'],
      base: SIT_FRONT,
      keys: [
        { p: { s1: 104, e1: 14, s2: 104, e2: 14, c: 0 }, d: 2.5, hold: 0.6, cue: '吸いながら広げる' },
        { p: { s1: 8, e1: 30, s2: 8, e2: 30 }, d: 3.5, hold: 0.4, cue: '吐きながら下ろす' },
      ],
    },
  },
  {
    id: 'pelvic-floor', name: '骨盤底の締め（おしっこを止めるイメージ）', areas: ['core', 'hip'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 10, hold: 5, sets: 2, perDay: 2 },
    target: '骨盤の底の筋肉',
    steps: ['椅子に座り、背すじを伸ばして、お尻と太ももの力を抜きます。', 'おしっこやおならをがまんするように、骨盤の底をきゅっと締めて持ち上げます。', '5秒締めたら、同じくらいの時間をかけてゆるめます。'],
    points: ['お腹やお尻に力を入れすぎない', '息は止めない。産後・尿もれ予防にも'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['pelvicFloor'],
      base: SIT,
      keys: [
        { p: { belly: 0.4 }, d: 1.5, hold: 1, cue: 'ゆるめる' },
        { p: { belly: 0, t: 2 }, d: 1, hold: 2.5, cue: '締めて5秒' },
      ],
    },
  },
];
