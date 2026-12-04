// 運動ライブラリ（追加分その2：手・首・肩・体幹・腰・股関節）— 院のために新しく書き起こしたもの
import type { Exercise } from './exercises';
import { HOOK, PRONE, QUAD, SIT, SIT_FRONT, SUPINE, WALL_HANDS } from './poses';

const SIDE_LYING = { t: -90, s1: 176, e1: 8, n: -4 } as const;
const BRIDGE_TOP = { t: -116, h1: 0, k1: 118, a1: 30, h2: 0, k2: 118, a2: 30, s1: -24, s2: -24 } as const;
const PLANK_HIGH = { t: 74, h1: 0, k1: 0, h2: 0, k2: 0, a1: 22, f1: -60, a2: 22, f2: -60, s1: 74, e1: 0, s2: 74, e2: 0, w1: 90, w2: 90 } as const;
const FLOOR_HOOK = { t: -5, h1: 125, k1: 110, a1: 20, h2: 125, k2: 110, a2: 20, s1: 30, e1: 130, s2: 30, e2: 130 } as const;

export const EXERCISES_MORE2: Exercise[] = [
  // ================= 手・手首 =================
  {
    id: 'fist-open', name: 'グーパー運動', areas: ['arm'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 20, perDay: 3 },
    target: '手・指・前腕',
    steps: ['椅子に座り、前腕を太ももにのせます。', '指をしっかり握って「グー」、次に指をできるだけ大きく開いて「パー」。', 'リズムよくくり返します。手がむくむとき・こわばるときに。'],
    points: ['パーのときは指と指の間も広げる', '肩の力は抜いたまま'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['forearm1'],
      base: { ...SIT, s1: 30, e1: 58 },
      keys: [
        { p: { w1: 40, pr: 1 }, d: 0.6, hold: 0.4, cue: 'グー' },
        { p: { w1: -15, pr: 0 }, d: 0.6, hold: 0.4, cue: 'パー' },
      ],
    },
  },
  {
    id: 'wrist-deviation', name: '手首の横の動き（ペットボトルを持って）', areas: ['arm'], purpose: ['strength', 'mobility'], position: 'stand', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1, sides: true },
    target: '前腕・手首',
    steps: ['小さなペットボトルの下の方を持ち、腕を体の横に下ろして立ちます。', '手首だけを動かして、ボトルの先を前に倒し、次に起こします。', 'ひじは伸ばしたまま、ゆっくりくり返します。'],
    points: ['ひじや肩は動かさない', 'テニスやゴルフ・家事で手首を使う方に'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['forearm1'],
      base: { h1: 6, h2: 6, s1: 6, e1: 0, s2: 6, e2: 6 },
      keys: [
        { p: { w1: 30 }, d: 0.9, hold: 0.3 },
        { p: { w1: -30 }, d: 0.9, hold: 0.3 },
      ],
    },
  },
  {
    id: 'tabletop-wrist-stretch', name: 'テーブルに手をついて手首のストレッチ', areas: ['arm'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 15, sets: 2, perDay: 3 },
    target: '前腕の内側・手のひら',
    steps: ['テーブルの前に立ち、指先を自分の方に向けて手のひらをテーブルにつきます。', 'ひじを伸ばしたまま、体を少し後ろに引きます。', '前腕の内側が伸びたところで15秒。手の甲をつく形でも行います。'],
    points: ['痛みが出ない強さで', 'パソコン・スマホのあとに'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'table', x: 12, w: 50, h: 95 }], focus: ['forearm1'],
      base: { s1: 36, e1: 0, w1: -96, s2: 36, e2: 0, w2: -96 },
      keys: [
        { p: { t: 4 }, d: 1, hold: 0.4 },
        { p: { t: -4, h1: -4, h2: -4, s1: 44, s2: 44, w1: -104, w2: -104 }, d: 1.4, hold: 2.4, cue: '体を引いて15秒' },
      ],
    },
  },

  // ================= 首 =================
  {
    id: 'supine-chin-tuck', name: 'あお向けであご引き', areas: ['neck', 'posture'], purpose: ['strength', 'relax'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 5, perDay: 2 },
    target: '首の前の深いところ',
    steps: ['あお向けになり、ひざを立てます（枕はなし、またはうすいもの）。', '後頭部を床にすべらせるように、あごを軽く引きます。', '5秒止めて、ゆっくりゆるめます。'],
    points: ['頭は床から浮かせない', '首の後ろが長くなるイメージ'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'mat' }], focus: ['neck'],
      base: HOOK,
      keys: [
        { p: { n: -12, hd: -6 }, d: 1, hold: 0.5, cue: 'ゆるめる' },
        { p: { n: 6, hd: 6 }, d: 1.2, hold: 2.5, cue: 'あごを引いて5秒' },
      ],
    },
  },
  {
    id: 'head-lift-supine', name: 'あお向けで頭を少し浮かせる', areas: ['neck', 'posture'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 5, hold: 10, perDay: 1 },
    target: '首の前',
    steps: ['あお向けでひざを立て、あごを軽く引きます。', 'あごを引いたまま、頭を床から2〜3cmだけ浮かせます。', '10秒キープして、ゆっくり下ろします。'],
    points: ['あごが上がったら一度下ろす', '肩は床につけたまま'],
    caution: '首に痛みやめまいが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'mat' }], focus: ['neck'],
      base: HOOK,
      keys: [
        { p: { n: 0 }, d: 1, hold: 0.5 },
        { p: { n: 26, hd: 6 }, d: 1.2, hold: 3, cue: '頭を浮かせて10秒' },
      ],
    },
  },
  {
    id: 'neck-side-bend', name: '首を左右に倒す', areas: ['neck'], purpose: ['mobility', 'relax'], position: 'sit', level: 1,
    dose: { reps: 10, perDay: 3 },
    target: '首の横',
    steps: ['椅子に座り、両手を太ももの上に置きます。', '耳を肩に近づけるように、頭をゆっくり横に倒します。', '反対側にも倒します。左右交互にくり返します。'],
    points: ['肩は上げない', '顔は正面に向けたまま'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['neckSide'],
      base: { ...SIT_FRONT, s1: 6, e1: 20, s2: 6, e2: 20 },
      keys: [
        { p: { n: 28 }, d: 1.4, hold: 0.5 },
        { p: { n: -28 }, d: 1.8, hold: 0.5 },
      ],
    },
  },
  {
    id: 'scalene-stretch', name: '首の前ななめのストレッチ', areas: ['neck'], purpose: ['stretch'], position: 'sit', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '首の前ななめ（斜角筋）',
    steps: ['椅子に座り、片手を反対側の鎖骨の下に当てて、軽く押さえます。', '頭を、押さえた手と反対の方向へ倒し、少し上を見上げます。', '首の前ななめが伸びたところで20秒。反対側も。'],
    points: ['鎖骨が上がらないよう手で押さえる', '痛みのない範囲で'],
    caution: '腕にしびれが出る場合は中止してください。',
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['neckSide'],
      base: { ...SIT_FRONT, s2: 6, e2: 20 },
      keys: [
        { p: { s1: 6, e1: 20 }, d: 1, hold: 0.4 },
        { p: { s1: -18, e1: 150, n: 30, hd: -10 }, d: 1.6, hold: 2.4, cue: '倒して見上げる' },
      ],
    },
  },

  // ================= 肩 =================
  {
    id: 'overhead-press', name: '腕を頭の上に押し上げる', areas: ['shoulder', 'arm'], purpose: ['strength'], position: 'stand', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '肩・腕の後ろ',
    steps: ['ひじを肩の高さで曲げ、手のひらを前に向けて構えます（ペットボトルを持っても）。', '腕を頭の上へまっすぐ押し上げます。', 'ゆっくり元の位置に戻します。'],
    points: ['腰を反らさない', '肩をすくめない'],
    caution: '肩に痛みが出る場合は、痛みのない高さまでにしてください。',
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulder1'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 88, e1: -92, s2: 88, e2: -92 }, d: 1, hold: 0.3, cue: '構える' },
        { p: { s1: 168, e1: -4, s2: 168, e2: -4 }, d: 1.4, hold: 0.4, cue: '押し上げる' },
      ],
    },
  },
  {
    id: 'band-pull-apart', name: 'チューブを胸の前で左右に開く', areas: ['shoulder', 'posture', 'back'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: '肩甲骨の間・肩の後ろ',
    steps: ['ゴムチューブを肩幅で持ち、腕を胸の高さで前に伸ばします。', '肩甲骨を寄せながら、チューブを左右に開いて胸に近づけます。', 'ゆっくり元に戻します。'],
    points: ['肩をすくめない', '腕は胸の高さのまま'],
    anim: {
      view: 'front', anchor: 'pelvis', props: [{ type: 'towel', from: 'wrist1', to: 'wrist2' }], focus: ['shoulderBlade'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 90, e1: 0, ua1: 0.22, fa1: 0.22, s2: 90, e2: 0, ua2: 0.22, fa2: 0.22 }, d: 1, hold: 0.3, cue: '腕を前に' },
        { p: { s1: 90, e1: 0, ua1: 1, fa1: 1, s2: 90, e2: 0, ua2: 1, fa2: 1 }, d: 1.3, hold: 0.6, cue: '左右に開く' },
      ],
    },
  },
  {
    id: 'side-lying-er', name: '横向きで肩の外回し', areas: ['shoulder'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1, sides: true },
    target: '肩の奥（インナーマッスル）',
    steps: ['横向きに寝て、上の腕のひじを90度に曲げ、脇につけます（脇にたたんだタオルをはさむ）。', 'ひじを脇につけたまま、手を天井の方へゆっくり回し上げます。', 'ゆっくり下ろします。慣れたら軽いペットボトルを持ちます。'],
    points: ['ひじが脇から離れないように', '体が後ろに倒れないように'],
    anim: {
      view: 'front', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['shoulderBlade'],
      base: { ...SIDE_LYING, s2: 4, h1: 2, h2: 2 },
      keys: [
        { p: { e2: 88, fa2: 1 }, d: 0.9, hold: 0.3, cue: 'おなかの前' },
        { p: { e2: 0, fa2: 0.2 }, d: 0.7 },
        { p: { e2: -84, fa2: 1 }, d: 0.7, hold: 0.6, cue: '天井へ' },
        { p: { e2: 0, fa2: 0.2 }, d: 0.7 },
      ],
    },
  },
  {
    id: 'supine-stick-raise', name: 'あお向けで棒を持って腕上げ', areas: ['shoulder'], purpose: ['mobility'], position: 'floor', level: 1,
    dose: { reps: 10, perDay: 2 },
    target: '肩・脇の下',
    steps: ['あお向けでひざを立て、棒やタオルを肩幅で両手に持ちます。', '腕を伸ばしたまま、天井から頭の上の方へゆっくり下ろしていきます。', '痛みのないところまで下ろしたら、ゆっくり戻します。'],
    points: ['痛い方の腕を、良い方の腕が助けるように', '腰を反らさない'],
    caution: '肩に強い痛みが出るところまでは下ろさないでください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'mat' }], focus: ['shoulder1'],
      base: HOOK,
      keys: [
        { p: { s1: 88, e1: 2, s2: 88, e2: 2 }, d: 1, hold: 0.3, cue: '天井へ' },
        { p: { s1: 166, e1: 2, s2: 166, e2: 2 }, d: 1.8, hold: 0.6, cue: '頭の上へ' },
      ],
    },
  },
  {
    id: 'triceps-stretch', name: '腕の後ろのストレッチ', areas: ['arm', 'shoulder'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '腕の後ろ・脇',
    steps: ['片腕を上げてひじを曲げ、手を背中の方へ下ろします。', '反対の手でひじを持ち、頭の後ろの方へやさしく引きます。', '腕の後ろが伸びたところで20秒。反対側も。'],
    points: ['頭を前に倒さない', '腰を反らさない'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulder1'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 6, e1: 6, s2: 6, e2: 6 }, d: 1, hold: 0.4 },
        { p: { s2: 166, e2: 186, s1: 148, e1: -96 }, d: 1.6, hold: 2.4, cue: '引いて20秒' },
      ],
    },
  },
  {
    id: 'biceps-wall-stretch', name: '腕の前のストレッチ（壁）', areas: ['arm', 'shoulder', 'posture'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '腕の前・胸・肩の前',
    steps: ['壁に背を向けて立ち、片手を肩の高さで後ろの壁につきます（親指は上）。', 'ひじを伸ばしたまま、体を少し前に出します。', '腕の前から胸が伸びたところで20秒。反対側も。'],
    points: ['肩が前に出ないように胸を張る', '強く伸ばしすぎない'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'wall', x: -62 }], focus: ['biceps1', 'chest'],
      base: { s2: 4, e2: 10 },
      keys: [
        { p: { s1: -76, e1: 0, w1: 10, t: -2 }, d: 1.2, hold: 0.4 },
        { p: { s1: -82, e1: 0, w1: 10, t: 6, h1: 6, h2: 6, c: -6 }, d: 1.4, hold: 2.4, cue: '体を前に出して20秒' },
      ],
    },
  },
  {
    id: 'standing-row', name: '立ってチューブを引く（ローイング）', areas: ['shoulder', 'back', 'posture'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: '肩甲骨の間・背中',
    steps: ['ドアノブなどにゴムチューブをかけ、両手で持って立ちます。', '胸を張りながら、ひじを後ろへ引いて肩甲骨を寄せます。', 'ゆっくり腕を前に戻します。'],
    points: ['体を後ろに倒して引かない', 'ひじは脇をすべらせるように'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['shoulderBlade'],
      base: { k1: 6, k2: 6, h1: 4, h2: 4, a1: -2, a2: -2 },
      keys: [
        { p: { s1: 80, e1: 2, s2: 80, e2: 2, c: 4 }, d: 1.1, hold: 0.3, cue: '腕を前に' },
        { p: { s1: -22, e1: 104, s2: -22, e2: 104, c: -8 }, d: 1.3, hold: 0.8, cue: 'ひじを引いて寄せる' },
      ],
    },
  },
  {
    id: 'corner-pec-stretch', name: '壁で胸のストレッチ（腕をついて前へ）', areas: ['shoulder', 'posture'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2 },
    target: '胸・肩の前',
    steps: ['部屋の角や戸口に向かって立ち、ひじを肩の高さで曲げて、前腕を両側の壁（戸のわく）につけます。', '片足を一歩前に出し、体をゆっくり前に移動します。', '胸が伸びたところで20秒。'],
    points: ['腰を反らさない', '肩をすくめない'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'wall', x: 54 }], focus: ['chest'],
      base: { s1: 84, e1: 92, s2: 84, e2: 92 },
      keys: [
        { p: { t: 2, h1: 6, k1: 4, h2: -2 }, d: 1.1, hold: 0.4 },
        { p: { t: 12, h1: 24, k1: 20, a1: -10, h2: -10, s1: 72, s2: 72, c: -6 }, d: 1.6, hold: 2.4, cue: '前に移動して20秒' },
      ],
    },
  },
  {
    id: 'wall-angel', name: '壁に背中をつけて腕上げ（ウォールエンジェル）', areas: ['shoulder', 'posture', 'back'], purpose: ['mobility'], position: 'stand', level: 2,
    dose: { reps: 10, perDay: 2 },
    target: '肩甲骨・胸・背中の上',
    steps: ['壁に背中・お尻・後頭部をつけて立ち、ひじを曲げて腕を「W」の形で壁につけます。', '腕を壁にそわせたまま、上へすべらせて「Y」の形にします。', 'ゆっくり「W」に戻します。'],
    points: ['腰が壁から大きく離れないように', 'できる範囲で、手の甲を壁に近づける'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulderBlade', 'chest'],
      base: { h1: 6, h2: 6 },
      keys: [
        { p: { s1: 80, e1: -96, s2: 80, e2: -96 }, d: 1.1, hold: 0.3, cue: 'W' },
        { p: { s1: 150, e1: -14, s2: 150, e2: -14 }, d: 1.6, hold: 0.5, cue: 'Yへすべらせる' },
      ],
    },
  },
  {
    id: 'scapula-squeeze-stand', name: '立って肩甲骨寄せ', areas: ['shoulder', 'posture'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 10, hold: 3, sets: 2, perDay: 3 },
    target: '肩甲骨の間',
    steps: ['まっすぐ立ち、ひじを90度に曲げて体の横に構えます。', '胸を張りながら、ひじを後ろへ引いて肩甲骨を寄せます。', '3秒止めて、ゆっくり戻します。'],
    points: ['肩をすくめない', '立ち仕事・家事の合間に'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['shoulderBlade'],
      keys: [
        { p: { s1: 30, e1: 96, s2: 30, e2: 96, c: 6 }, d: 1, hold: 0.3 },
        { p: { s1: -38, e1: 96, s2: -38, e2: 96, c: -8, n: -4 }, d: 1.3, hold: 1.8, cue: '寄せて3秒' },
      ],
    },
  },
  {
    id: 'arm-circles', name: '腕を横に伸ばして小さく回す', areas: ['shoulder'], purpose: ['mobility', 'strength'], position: 'stand', level: 1,
    dose: { seconds: 30, sets: 2, perDay: 2 },
    target: '肩まわり',
    steps: ['両腕を肩の高さで横にまっすぐ伸ばします。', '指先で小さな円をかくように、前回し30秒。', '後ろ回しも30秒行います。'],
    points: ['肩をすくめない', '円は小さくてOK'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['shoulder1'],
      base: { h1: 6, h2: 6, e1: 2, e2: 2 },
      keys: [
        { p: { s1: 84, s2: 84, sh: 0 }, d: 0.35 },
        { p: { s1: 92, s2: 92, sh: 1 }, d: 0.35 },
        { p: { s1: 98, s2: 98, sh: 0 }, d: 0.35 },
        { p: { s1: 90, s2: 90, sh: -1 }, d: 0.35 },
      ],
    },
  },
  {
    id: 'seated-arm-raise', name: '座ってバンザイ', areas: ['shoulder', 'whole'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 10, perDay: 3 },
    target: '肩・脇の下・背中',
    steps: ['椅子に座り、背すじを伸ばします。', '両腕を前から頭の上まで、ゆっくり上げます。', 'ゆっくり下ろします。'],
    points: ['腰を反らさない', '痛みのない高さまで'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['shoulder1'],
      base: SIT,
      keys: [
        { p: { s1: 10, e1: 10, s2: 10, e2: 10 }, d: 1.2, hold: 0.3 },
        { p: { s1: 170, e1: 2, s2: 170, e2: 2 }, d: 2, hold: 0.5, cue: 'バンザイ' },
      ],
    },
  },
  {
    id: 'prone-scap-squeeze', name: 'うつ伏せで肩甲骨を寄せる', areas: ['shoulder', 'back', 'posture'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 3, sets: 2, perDay: 1 },
    target: '肩甲骨の間・背中の上',
    steps: ['うつ伏せになり、腕を体の横に伸ばして手のひらを下に向けます。', '肩甲骨を寄せながら、腕を床から少し浮かせます。', '3秒止めて、ゆっくり下ろします。'],
    points: ['首を反らさない（おでこは床の近く）', '肩をすくめない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['shoulderBlade'],
      base: { ...PRONE, s1: 2, e1: 0, s2: 2, e2: 0, n: 0 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { s1: -14, s2: -14, c: -6 }, d: 1.1, hold: 1.6, cue: '寄せて3秒' },
      ],
    },
  },

  // ================= 体幹 =================
  {
    id: 'reverse-crunch', name: 'ひざを胸に引き寄せる腹筋', areas: ['core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: '下腹',
    steps: ['あお向けになり、股関節とひざを90度に曲げて脚を浮かせます。', '息を吐きながら、ひざを胸に近づけ、お尻を床から少し浮かせます。', 'ゆっくり元に戻します。'],
    points: ['反動を使わない', '腕は体の横で床を軽く押す'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: { ...SUPINE, s1: 6, s2: 6 },
      keys: [
        { p: { h1: 90, k1: 90, a1: 10, h2: 90, k2: 90, a2: 10 }, d: 1, hold: 0.3, cue: '脚を浮かせる' },
        { p: { t: -80, h1: 122, k1: 96, h2: 122, k2: 96 }, d: 1.2, hold: 0.6, cue: '吐きながら引き寄せる' },
      ],
    },
  },
  {
    id: 'hollow-hold', name: 'あお向けで手脚を浮かせてキープ', areas: ['core'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { hold: 20, sets: 3, perDay: 1 },
    target: 'お腹全体',
    steps: ['あお向けになり、腰を床に押しつけます。', '腕を頭の上に伸ばし、頭・肩・脚を床から少し浮かせます。', '腰が浮かない形で20秒キープします。'],
    points: ['腰が浮くなら、ひざを曲げるか脚を高めに', '呼吸は止めない'],
    caution: '腰に痛みが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: { ...SUPINE },
      keys: [
        { p: { s1: 8, s2: 8 }, d: 1, hold: 0.4 },
        { p: { c: 14, n: 18, s1: 160, e1: 0, s2: 160, e2: 0, h1: 24, h2: 24, a1: 20, a2: 20 }, d: 1.5, hold: 3, cue: '浮かせて20秒' },
      ],
    },
  },
  {
    id: 'bear-hold', name: '四つ這いでひざを浮かせる', areas: ['core', 'shoulder'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { hold: 15, sets: 3, perDay: 1 },
    target: 'お腹・肩・太もも',
    steps: ['四つ這いになり、つま先を立てます。', '背中を平らにしたまま、ひざを床から2〜3cmだけ浮かせます。', '15秒キープします。'],
    points: ['お尻が上がらないように', '呼吸は止めない'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: QUAD,
      keys: [
        { p: { a1: 90, a2: 90 }, d: 1, hold: 0.4, cue: '四つ這い' },
        { p: { a1: 0, f1: -70, a2: 0, f2: -70 }, d: 1.2, hold: 2.8, cue: 'ひざを浮かせて15秒' },
      ],
    },
  },
  {
    id: 'mountain-climber', name: '腕立ての姿勢でひざを胸へ（マウンテンクライマー）', areas: ['core', 'hip', 'whole'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'お腹・股関節の前・全身',
    steps: ['腕立て伏せの姿勢になります。', '片方のひざを胸の方へ引き寄せ、元に戻します。', '左右交互に、リズムよくくり返します。'],
    points: ['お尻が上がらないように', '慣れるまではゆっくり'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['abdomen', 'hipFront1'],
      base: PLANK_HIGH,
      keys: [
        { p: {}, d: 0.6, hold: 0.1 },
        { p: { h1: 104, k1: 116, a1: 30, f1: 0 }, d: 0.6, hold: 0.2 },
        { p: {}, d: 0.6, hold: 0.1 },
        { p: { h2: 104, k2: 116, a2: 30, f2: 0 }, d: 0.6, hold: 0.2 },
      ],
    },
  },
  {
    id: 'side-plank-knee', name: 'ひざつきサイドプランク', areas: ['core', 'hip'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { hold: 20, sets: 2, perDay: 1, sides: true },
    target: 'わき腹・お尻の横',
    steps: ['横向きに寝て、下のひじを肩の真下につき、ひざを後ろに曲げます。', 'お腹に力を入れて、腰を床から持ち上げます（ひざで支える）。', '頭からひざまで一直線で20秒。反対側も。'],
    points: ['お尻が後ろに引けないように', 'きつくなったらすぐ下ろしてOK'],
    anim: {
      view: 'front', anchor: 'knee1', props: [{ type: 'mat' }], focus: ['side', 'hipSide'],
      base: { t: -76, s1: 76, e1: -92, s2: 14, e2: 20, h1: -14, h2: 14, sl1: 0.28, sl2: 0.28 },
      keys: [
        { p: {}, d: 1.2, hold: 0.6, cue: 'ひじをつく' },
        { p: { t: -66, h1: 0, h2: 0, s1: 66, e1: -92, n: 4 }, d: 1.6, hold: 3, cue: '腰を上げて20秒' },
      ],
    },
  },
  {
    id: 'dead-bug-heel-tap', name: 'あお向けでかかとタッチ', areas: ['core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, perDay: 1, sides: true },
    target: 'お腹の奥',
    steps: ['あお向けで、股関節とひざを90度に曲げて脚を浮かせます。', '腰を床につけたまま、片足のかかとをゆっくり床に下ろしてタッチします。', '元に戻し、反対の足も同じように。'],
    points: ['腰が浮かないように', '息を吐きながら下ろす'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: { ...SUPINE, h1: 90, k1: 90, a1: 10, h2: 90, k2: 90, a2: 10, s1: 90, e1: 0, s2: 90, e2: 0 },
      keys: [
        { p: {}, d: 0.9, hold: 0.2 },
        { p: { h1: 36, k1: 92, a1: 30 }, d: 1.2, hold: 0.4, cue: 'かかとを床へ' },
        { p: {}, d: 1, hold: 0.2 },
        { p: { h2: 36, k2: 92, a2: 30 }, d: 1.2, hold: 0.4, cue: '反対も' },
      ],
    },
  },
  {
    id: 'seated-lean-back', name: '座って後ろに倒れてキープ', areas: ['core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { hold: 15, sets: 3, perDay: 1 },
    target: 'お腹',
    steps: ['床に座ってひざを立て、腕を胸の前で組みます。', '背中を軽く丸めたまま、上体をゆっくり後ろに倒します。', 'お腹に力が入るところで15秒キープして、戻ります。'],
    points: ['足が浮かないところまで', '呼吸は止めない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: FLOOR_HOOK,
      keys: [
        { p: { c: 6 }, d: 1, hold: 0.4 },
        { p: { t: -32, h1: 98, h2: 98, c: 12, n: 10 }, d: 1.5, hold: 2.6, cue: '倒して15秒' },
      ],
    },
  },
  {
    id: 'supine-march', name: 'あお向けで足踏み', areas: ['core', 'hip'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 10, perDay: 1, sides: true },
    target: 'お腹の奥・股関節の前',
    steps: ['あお向けでひざを立てます。', '腰を床につけたまま、片足をゆっくり床から持ち上げ、ひざを股関節の上まで上げます。', 'ゆっくり下ろし、反対の足も同じように。'],
    points: ['骨盤が左右にゆれないように', 'お腹をへこませたまま'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: HOOK,
      keys: [
        { p: {}, d: 0.8, hold: 0.2 },
        { p: { h1: 90, k1: 90, a1: 10 }, d: 1, hold: 0.5, cue: '片足を上げる' },
        { p: {}, d: 0.9, hold: 0.2 },
        { p: { h2: 90, k2: 90, a2: 10 }, d: 1, hold: 0.5, cue: '反対も' },
      ],
    },
  },
  {
    id: 'bird-dog-arm', name: '四つ這いで片手を前に伸ばす', areas: ['core', 'shoulder'], purpose: ['strength', 'balance'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 3, perDay: 1, sides: true },
    target: '背中・肩・体幹',
    steps: ['四つ這いになり、背中をまっすぐにします。', '片手を前にまっすぐ伸ばし、3秒止めます。', '戻して反対の手も同じように。慣れたら脚と一緒に（手脚のばし）。'],
    points: ['体が左右にゆれないように', '腰を反らさない'],
    anim: {
      view: 'side', anchor: 'knee1', props: [{ type: 'mat' }], focus: ['shoulderBlade'],
      base: QUAD,
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { s1: 172, e1: 0, w1: 0, n: -4 }, d: 1.3, hold: 1.6, cue: '手を伸ばして3秒' },
      ],
    },
  },
  {
    id: 'bird-dog-leg', name: '四つ這いで片脚を後ろに伸ばす', areas: ['core', 'hip'], purpose: ['strength', 'balance'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 3, perDay: 1, sides: true },
    target: 'お尻・背中',
    steps: ['四つ這いになり、背中をまっすぐにします。', '片脚を後ろにまっすぐ伸ばし、床と平行まで上げて3秒止めます。', '戻して反対の脚も同じように。'],
    points: ['腰を反らさない', 'かかとで後ろの壁を押すイメージ'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['glute'],
      base: QUAD,
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { h1: -6, k1: 0, a1: 30 }, d: 1.3, hold: 1.6, cue: '脚を伸ばして3秒' },
      ],
    },
  },
  {
    id: 'superman-alt', name: 'うつ伏せで手脚を対角に上げる', areas: ['back', 'lowback', 'hip'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, hold: 2, perDay: 1, sides: true },
    target: '背中・お尻',
    steps: ['うつ伏せになり、両腕を前に伸ばします。', '右手と左脚を、床から少し同時に浮かせます。', '2秒止めて下ろし、反対の手脚も同じように。'],
    points: ['高さは少しでOK', '首は反らさない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['lowBack', 'glute2'],
      base: { ...PRONE, s1: 180, e1: 0, s2: 180, e2: 0, n: 0 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { s1: 198, h2: -16, c: -4 }, d: 1.1, hold: 1, cue: '対角を上げる' },
        { p: {}, d: 1, hold: 0.3 },
        { p: { s2: 198, h1: -16, c: -4 }, d: 1.1, hold: 1, cue: '反対も' },
      ],
    },
  },
  {
    id: 'side-plank-dip', name: 'サイドプランクで腰の上げ下げ', areas: ['core', 'hip'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'わき腹・お尻の横',
    steps: ['サイドプランク（ひじつき）の姿勢になります。', '腰をゆっくり床の近くまで下ろします。', 'わき腹の力で腰を元の高さまで持ち上げます。くり返します。'],
    points: ['体は正面を向けたまま', 'きつい場合はひざつきで'],
    anim: {
      view: 'front', anchor: 'ankle1', props: [{ type: 'mat' }], focus: ['side'],
      base: { s1: 70, e1: -92, s2: 14, e2: 20 },
      keys: [
        { p: { t: -70, h1: 0, h2: 0 }, d: 1, hold: 0.3, cue: '上げる' },
        { p: { t: -78, h1: -10, h2: 10, s1: 78 }, d: 1, hold: 0.2, cue: '下ろす' },
      ],
    },
  },
  {
    id: 'reverse-plank', name: 'あお向けで腕と足で支える（リバースプランク）', areas: ['core', 'shoulder', 'hip'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { hold: 15, sets: 3, perDay: 1 },
    target: '背中・お尻・肩の前',
    steps: ['床に脚を伸ばして座り、両手をお尻の少し後ろにつきます（指先は足の方）。', 'お尻を持ち上げ、肩からかかとまでを一直線にします。', '15秒キープして、ゆっくり下ろします。'],
    points: ['お尻が下がらないように', '手首が痛い場合はこぶしをついて'],
    caution: '肩や手首に痛みが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'heel1', props: [{ type: 'mat' }], focus: ['glute', 'shoulder1'],
      base: { s1: -30, e1: 0, w1: -96, s2: -30, e2: 0, w2: -96, k1: 0, k2: 0, a1: 20, a2: 20 },
      keys: [
        { p: { t: -14, h1: 84, h2: 84 }, d: 1, hold: 0.4, cue: '座って手をつく' },
        { p: { t: -70, h1: 0, h2: 0, s1: -6, s2: -6, n: -6 }, d: 1.6, hold: 2.6, cue: 'お尻を上げて15秒' },
      ],
    },
  },
  {
    id: 'glute-squeeze-supine', name: 'あお向けでお尻を締める', areas: ['hip', 'core'], purpose: ['strength'], position: 'floor', level: 1,
    dose: { reps: 10, hold: 5, perDay: 3 },
    target: 'お尻',
    steps: ['あお向けになり、両脚を伸ばします。', 'お尻をぎゅっと締めて、5秒キープします。', 'ゆっくり力を抜きます。寝る前・起きたときにも。'],
    points: ['腰を反らさない', 'お尻の筋肉が硬くなるのを手で確かめる'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['glute'],
      base: SUPINE,
      keys: [
        { p: { pr: 0 }, d: 0.8, hold: 0.6, cue: 'ゆるめる' },
        { p: { t: -92 }, d: 0.6, hold: 2.5, cue: '締めて5秒' },
      ],
    },
  },

  // ================= 腰 =================
  {
    id: 'prone-press-up', name: 'うつ伏せで腕を伸ばして上体を反らす', areas: ['lowback', 'back'], purpose: ['mobility'], position: 'floor', level: 2,
    dose: { reps: 10, hold: 2, perDay: 3 },
    target: '腰',
    steps: ['うつ伏せになり、両手を肩の横につきます。', '腰とお尻の力を抜いたまま、腕で床を押して上体を起こします。おへそは床の近くのまま。', '2秒止めて、ゆっくり戻ります。'],
    points: ['お尻・腰に力を入れない', '最初は「ひじをついて上体起こし」から'],
    caution: '脚の痛みやしびれが強くなる・広がる場合はすぐ中止して、先生に伝えてください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['lowBack'],
      base: { t: 90, h1: 0, k1: 0, a1: 88, h2: 0, k2: 0, a2: 88 },
      keys: [
        { p: { c: 0, s1: 48, e1: 92, s2: 48, e2: 92, w1: 90, w2: 90 }, d: 1.2, hold: 0.4, cue: '手を肩の横に' },
        { p: { c: -46, s1: 44, e1: 0, s2: 44, e2: 0, w1: 90, w2: 90, n: -6 }, d: 1.6, hold: 1, cue: '腕で押して反らす' },
      ],
    },
  },
  {
    id: 'standing-pelvic-tilt', name: '壁を背に骨盤の前後', areas: ['lowback', 'posture'], purpose: ['mobility'], position: 'stand', level: 1,
    dose: { reps: 10, perDay: 2 },
    target: '腰・下腹',
    steps: ['壁に背中をつけて、かかとを壁から少し離して立ちます。', 'おへそをのぞくように骨盤を後ろへ倒し、腰を壁に押しつけます。', '次に骨盤を前へ倒し、腰と壁の間にすき間をつくります。くり返します。'],
    points: ['胸から上は動かさない', '小さな動きでOK'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'wall', x: -18 }], focus: ['lowBack', 'abdomen'],
      keys: [
        { p: { t: -6, c: 6, h1: -6, h2: -6 }, d: 1.2, hold: 0.5, cue: '腰を壁へ' },
        { p: { t: 6, c: -6, h1: 6, h2: 6 }, d: 1.2, hold: 0.5, cue: 'すき間をつくる' },
      ],
    },
  },
  {
    id: 'thomas-stretch', name: 'ベッドの端で股関節の前のストレッチ', areas: ['hip', 'lowback', 'posture'], purpose: ['stretch'], position: 'floor', level: 2,
    dose: { hold: 30, sets: 2, perDay: 1, sides: true },
    target: '股関節の前・太ももの前',
    steps: ['ベッドの端にお尻がくるようにあお向けになります。', '片ひざを両手で胸にかかえ、反対の脚はベッドの外へだらんと下ろします。', '下ろした脚の付け根が伸びたところで30秒。反対側も。'],
    points: ['腰が反らないように、かかえたひざを引き寄せる', 'ベッドから落ちないよう、端に寄りすぎない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'table', x: -150, w: 156, h: 45 }], focus: ['hipFront1'],
      base: { t: -90, h2: 138, k2: 122, a2: 10, s1: 54, e1: -22, s2: 54, e2: -22 },
      keys: [
        { p: { h1: -2, k1: 56, a1: 0 }, d: 1.2, hold: 0.4 },
        { p: { h1: -14, k1: 84, a1: 0 }, d: 1.8, hold: 2.6, cue: '脚の力を抜いて30秒' },
      ],
    },
  },
  {
    id: 'seated-cat-cow', name: '座って背中の丸め・反らし', areas: ['back', 'lowback', 'posture'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 8, perDay: 3 },
    target: '背中・腰',
    steps: ['椅子に座り、両手をひざの上に置きます。', '息を吐きながら、おへそをのぞくように背中を丸めます。', '息を吸いながら、胸を前に出して背中を反らします。くり返します。'],
    points: ['首だけでなく背骨全体で', '仕事の合間に'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['wholeBack'],
      base: { ...SIT, s1: 40, e1: 20, s2: 40, e2: 20 },
      keys: [
        { p: { t: -12, c: 28, n: 26 }, d: 1.6, hold: 0.4, cue: '吐いて丸める' },
        { p: { t: 8, c: -18, n: -16 }, d: 1.6, hold: 0.4, cue: '吸って反らす' },
      ],
    },
  },

  // ================= 股関節・お尻 =================
  {
    id: 'seated-hip-rotation', name: '座って股関節のひねり（足を内・外へ）', areas: ['hip'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 10, perDay: 2, sides: true },
    target: '股関節（内・外へのひねり）',
    steps: ['椅子に座り、太ももを動かさないようにします。', 'ひざを支点にして、足先をゆっくり外へ振ります。', '次に内へ振ります。くり返します。'],
    points: ['太ももとひざの位置は動かさない', '痛みのない範囲で'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['hipSide'],
      base: SIT_FRONT,
      keys: [
        { p: { k1: -28 }, d: 1, hold: 0.3, cue: '外へ' },
        { p: { k1: 26 }, d: 1.2, hold: 0.3, cue: '内へ' },
      ],
    },
  },
  {
    id: 'bridge-march', name: 'お尻を上げたまま足踏み', areas: ['hip', 'core'], purpose: ['strength'], position: 'floor', level: 3,
    dose: { reps: 8, perDay: 1, sides: true },
    target: 'お尻・体幹',
    steps: ['あお向けでお尻上げの姿勢になります。', 'お尻の高さを保ったまま、片足を床から少し浮かせます。', '戻して反対の足も同じように。骨盤が傾かないように。'],
    points: ['腰が落ちないように', 'きつい場合は普通のお尻上げで'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'mat' }], focus: ['glute', 'hamstring2'],
      base: BRIDGE_TOP,
      keys: [
        { p: {}, d: 0.8, hold: 0.3 },
        { p: { h1: 44, k1: 100 }, d: 1, hold: 0.6, cue: '片足を浮かせる' },
      ],
    },
  },
  {
    id: 'bridge-ball', name: 'ひざにボールをはさんでお尻上げ', areas: ['hip', 'knee', 'core'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, hold: 3, sets: 2, perDay: 1 },
    target: 'お尻・内もも',
    steps: ['あお向けでひざを立て、ひざの間にクッションやボールをはさみます。', 'ボールを押しつぶしながら、お尻を持ち上げます。', '3秒止めて、ゆっくり下ろします。'],
    points: ['ひざが開かないように', '腰を反らせすぎない'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'mat' }, { type: 'ball', at: 'knees', r: 8 }], focus: ['glute', 'innerThigh'],
      base: HOOK,
      keys: [
        { p: { pr: 0.3 }, d: 1.1, hold: 0.3 },
        { p: { ...BRIDGE_TOP, pr: 1 }, d: 1.5, hold: 1.5, cue: 'つぶしながら上げる' },
      ],
    },
  },
  {
    id: 'pigeon-stretch', name: '床でお尻のストレッチ（片脚を前に曲げて）', areas: ['hip', 'lowback'], purpose: ['stretch'], position: 'floor', level: 2,
    dose: { hold: 30, sets: 2, perDay: 1, sides: true },
    target: 'お尻の奥・股関節',
    steps: ['四つ這いから、片ひざを両手の間に出して、すねを横向きに床に置きます。', '反対の脚は後ろにまっすぐ伸ばします。', '上体をゆっくり前に倒し、お尻の奥が伸びたところで30秒。'],
    points: ['骨盤はなるべく正面に', 'ひざが痛い場合は「あお向けでお尻のストレッチ」で'],
    caution: 'ひざに痛みが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['glute'],
      base: { h1: 95, k1: 100, sl1: 0.42, a1: 20, k2: 0, a2: 90, s1: 36, e1: 0, w1: 90, s2: 36, e2: 0, w2: 90 },
      keys: [
        { p: { t: 12, h2: -72 }, d: 1.2, hold: 0.4 },
        { p: { t: 58, h1: 140, h2: -28, s1: 70, s2: 70, n: 16 }, d: 1.8, hold: 2.6, cue: '前に倒して30秒' },
      ],
    },
  },
  {
    id: 'standing-figure4', name: '立って足を組んで腰を落とす（お尻）', areas: ['hip', 'knee'], purpose: ['stretch', 'balance'], position: 'stand', level: 3,
    dose: { hold: 20, sets: 2, perDay: 1, sides: true },
    target: 'お尻の奥・バランス',
    steps: ['壁や椅子の背に手をそえて立ち、片足首を反対のひざの上にのせます。', '椅子に座るように、軸足のひざを曲げてお尻を後ろに引きます。', 'のせた側のお尻が伸びたところで20秒。反対側も。'],
    points: ['背すじは伸ばしたまま', 'ふらつく場合は座って行う足組みで'],
    caution: '転倒に注意して、必ず支えのそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['glute'],
      base: { s1: 70, e1: 20, s2: 70, e2: 20 },
      keys: [
        { p: { h1: 90, tl1: 0.7, k1: 56, sl1: 0.48, a1: 20 }, d: 1.2, hold: 0.4, cue: '足を組む' },
        { p: { t: 30, h1: 120, tl1: 0.7, k1: 40, sl1: 0.48, h2: 66, k2: 66, a2: -24 }, d: 1.6, hold: 2.4, cue: '腰を落として20秒' },
      ],
    },
  },
  {
    id: 'seated-ball-squeeze', name: '座ってひざでボールつぶし', areas: ['hip', 'knee'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 10, hold: 5, perDay: 2 },
    target: '内もも',
    steps: ['椅子に座り、ひざの間にクッションやボールをはさみます。', 'ひざでぎゅっとつぶして5秒キープします。', 'ゆっくり力を抜きます。'],
    points: ['背すじを伸ばして', 'テレビを見ながらでも'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }, { type: 'ball', at: 'knees', r: 7 }], focus: ['innerThigh'],
      base: { ...SIT_FRONT, h1: 9, h2: 9 },
      keys: [
        { p: { pr: 0 }, d: 0.8, hold: 0.6, cue: 'ゆるめる' },
        { p: { pr: 1, h1: 7, h2: 7 }, d: 0.7, hold: 2.4, cue: 'つぶして5秒' },
      ],
    },
  },
  {
    id: 'standing-knee-up-hold', name: 'ももを高く上げてキープ', areas: ['hip', 'core', 'ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { reps: 5, hold: 5, perDay: 2, sides: true },
    target: '股関節の前・バランス',
    steps: ['壁や椅子の背に片手をそえて立ちます。', '片方のももを、股関節の高さまでゆっくり上げます。', '5秒キープして、ゆっくり下ろします。'],
    points: ['上体を後ろに倒さない', '軸足のひざは伸ばしたまま'],
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'wall', x: 44 }], focus: ['hipFront1'],
      base: { s2: 64, e2: 30, s1: 10, e1: 20 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { h1: 92, k1: 92, a1: 14 }, d: 1.2, hold: 2.4, cue: '上げて5秒' },
      ],
    },
  },
  {
    id: 'standing-hip-flexor-stretch', name: '立って股関節の前のストレッチ', areas: ['hip', 'lowback', 'posture'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '股関節の前',
    steps: ['足を前後に大きく開いて立ち、壁や椅子に手をそえます。', 'お尻を締めて骨盤を少し後ろに倒し、前のひざを曲げて体を前へ。', '後ろ脚の付け根の前が伸びたところで20秒。反対側も。'],
    points: ['腰を反らさない', '上体はまっすぐ'],
    anim: {
      view: 'side', anchor: 'ball2', focus: ['hipFront2'],
      base: { s1: 20, e1: 40, s2: 20, e2: 40 },
      keys: [
        { p: { h1: 26, k1: 8, a1: -6, h2: -20, k2: 4, a2: 20, f2: -24 }, d: 1.1, hold: 0.4 },
        { p: { t: -2, h1: 50, k1: 44, a1: -16, h2: -30, k2: 8, a2: 26, f2: -30 }, d: 1.6, hold: 2.4, cue: '前へ移動して20秒' },
      ],
    },
  },
  {
    id: 'quadruped-leg-ext', name: '四つ這いでひざを伸ばして脚を後ろへ', areas: ['hip', 'lowback'], purpose: ['strength'], position: 'floor', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'お尻・太ももの裏',
    steps: ['四つ這いになります。', '片脚をまっすぐ後ろへ伸ばし、つま先を床につけます。', 'その脚を床と平行の高さまで持ち上げて、ゆっくり下ろします。'],
    points: ['腰を反らさない', '骨盤を水平に'],
    anim: {
      view: 'side', anchor: 'wrist1', props: [{ type: 'mat' }], focus: ['glute'],
      base: QUAD,
      keys: [
        { p: { h1: 30, k1: 0, a1: 0, f1: -60 }, d: 1, hold: 0.3, cue: '後ろへ伸ばす' },
        { p: { h1: -4, k1: 0, a1: 20, f1: 0 }, d: 1.2, hold: 0.6, cue: '持ち上げる' },
      ],
    },
  },
];
