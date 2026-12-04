// 運動ライブラリ（追加分その3：ひざ・足首・バランス・呼吸・座ってできる運動・スポーツ）— 院のために新しく書き起こしたもの
import type { Exercise } from './exercises';
import { LONGSIT, PRONE, SIT, SIT_FRONT, SUPINE, WALL_HANDS } from './poses';

const LUNGE_DOWN = { h1: 84, k1: 84, a1: -2, h2: -24, k2: 56, a2: -28, f2: -48 } as const;

export const EXERCISES_MORE3: Exercise[] = [
  // ================= ひざ・太もも =================
  {
    id: 'terminal-knee-ext', name: 'ひざの伸ばしきり（立って）', areas: ['knee'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 15, hold: 2, sets: 2, perDay: 2, sides: true },
    target: '太ももの前（ひざのお皿の上）',
    steps: ['片ひざを少しだけ曲げて立ちます（ひざの裏にゴムチューブをかけて前から引いても）。', '太ももの前に力を入れて、ひざをしっかり伸ばしきります。', '2秒止めて、ゆっくりゆるめます。'],
    points: ['ひざを後ろに押しすぎない', '手術後・ケガのあと「伸びきらない」ときに'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['quad1'],
      keys: [
        { p: { h1: 14, k1: 24, a1: -10 }, d: 0.9, hold: 0.3, cue: '少し曲げる' },
        { p: { h1: 0, k1: 0, a1: 0 }, d: 0.9, hold: 1, cue: '伸ばしきって2秒' },
      ],
    },
  },
  {
    id: 'mini-squat', name: '浅いスクワット', areas: ['knee', 'hip'], purpose: ['strength'], position: 'stand', level: 1,
    dose: { reps: 15, sets: 2, perDay: 2 },
    target: '太もも・お尻',
    steps: ['足を腰幅に開き、壁や椅子の背に手をそえて立ちます。', 'お尻を少し後ろに引きながら、ひざを軽く曲げて腰を下ろします（深さは3分の1程度）。', 'ゆっくり立ち上がります。'],
    points: ['ひざとつま先は同じ向き', 'ひざが痛い方は、まずこの深さから'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['quad1'],
      base: { s1: 70, e1: 10, s2: 70, e2: 10 },
      keys: [
        { p: {}, d: 1, hold: 0.3 },
        { p: { t: 16, h1: 40, k1: 42, a1: -16, h2: 40, k2: 42, a2: -16 }, d: 1.4, hold: 0.3, cue: '軽く下ろす' },
      ],
    },
  },
  {
    id: 'step-down', name: '台から片足を前に下ろす', areas: ['knee', 'hip'], purpose: ['strength', 'balance'], position: 'stand', level: 2,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: '太ももの前・お尻（階段の下りに）',
    steps: ['階段の一段目や低い台の上に、まっすぐ立ちます（手すりを持って）。', '片足を前へ出し、台に残った脚のひざをゆっくり曲げて、かかとを床にそっとつけます。', '台の脚で押して元に戻ります。'],
    points: ['台に残った脚のひざが内に入らないように', 'ゆっくり下ろすほど効く'],
    caution: '転倒に注意して、必ず手すりや壁のそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'step', x: -22, w: 40, h: 18 }], focus: ['quad2'],
      base: { s1: 14, e1: 30, s2: 14, e2: 30 },
      keys: [
        { p: { ly: -18 }, d: 1, hold: 0.4, cue: '台の上に立つ' },
        { p: { t: 12, h2: 44, k2: 50, a2: -20, h1: 34, k1: 0, a1: -14, ly: -2 }, d: 1.8, hold: 0.4, cue: 'ゆっくり下ろす' },
      ],
    },
  },
  {
    id: 'reverse-lunge', name: '後ろに引くランジ', areas: ['knee', 'hip'], purpose: ['strength', 'balance'], position: 'stand', level: 2,
    dose: { reps: 8, sets: 2, perDay: 1, sides: true },
    target: '太もも・お尻',
    steps: ['足を腰幅に開いて立ちます。', '片脚を大きく後ろへ引き、後ろのひざを床に近づけるように腰を下ろします。', '前の足で床を押して、元の位置に戻ります。'],
    points: ['前のひざが前に出すぎない（前に踏み出すより、ひざにやさしい）', '上体はまっすぐ'],
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['quad1', 'glute'],
      base: { s1: 10, e1: 30, s2: 10, e2: 30 },
      keys: [
        { p: {}, d: 1, hold: 0.3, cue: '立つ' },
        { p: LUNGE_DOWN, d: 1.6, hold: 0.5, cue: '後ろに引いて下ろす' },
      ],
    },
  },
  {
    id: 'rear-foot-split-squat', name: '後ろ足を台にのせて片脚スクワット', areas: ['knee', 'hip'], purpose: ['strength', 'balance'], position: 'stand', level: 3,
    dose: { reps: 8, sets: 2, perDay: 1, sides: true },
    target: '太もも・お尻',
    steps: ['椅子や台に背を向けて立ち、片足の甲を後ろの座面にのせます。', '前の脚のひざを曲げて、腰を真下に下ろします。', '前の足で床を押して戻ります。'],
    points: ['前のひざとつま先は同じ向き', 'ふらつく場合は壁に手をそえる'],
    caution: 'ひざに痛みが出る場合は中止してください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'step', x: -96, w: 30, h: 40 }], focus: ['quad1', 'glute'],
      base: { s1: 14, e1: 40, s2: 14, e2: 40 },
      keys: [
        { p: { t: 4, h1: 40, k1: 30, a1: -10, h2: -26, k2: 98, a2: 90 }, d: 1.1, hold: 0.3 },
        { p: { t: 10, h1: 88, k1: 86, a1: -8, h2: -6, k2: 122, a2: 90 }, d: 1.6, hold: 0.4, cue: '真下に下ろす' },
      ],
    },
  },
  {
    id: 'single-leg-sit-to-stand', name: '片脚で椅子から立ち上がる', areas: ['knee', 'hip', 'ankle'], purpose: ['strength', 'balance'], position: 'sit', level: 3,
    dose: { reps: 5, sets: 2, perDay: 1, sides: true },
    target: '太もも・お尻',
    steps: ['椅子に浅く座り、片脚を前に伸ばして浮かせます。', '床についた足だけで、おじぎをしながら立ち上がります。', 'ゆっくり座ります。'],
    points: ['立ち上がるときにひざが内に入らない', 'きつい場合は両脚の立ち上がりで'],
    caution: '転倒に注意して、壁や机のそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'chair' }], focus: ['quad1'],
      base: { s1: 60, e1: 10, s2: 60, e2: 10 },
      keys: [
        { p: { t: 0, h1: 92, k1: 98, a1: -8, h2: 96, k2: 20, a2: -6 }, d: 1.2, hold: 0.4, cue: '片脚を浮かせる' },
        { p: { t: 44, h1: 134, k1: 98, a1: -8, h2: 136, k2: 18, a2: -6 }, d: 1.1, hold: 0.2, cue: 'おじぎ' },
        { p: { t: 4, h1: 0, k1: 0, a1: 0, h2: 50, k2: 30, a2: 0 }, d: 1.4, hold: 0.5, cue: '片脚で立つ' },
        { p: { t: 40, h1: 118, k1: 88, a1: -14, h2: 130, k2: 20, a2: -6 }, d: 1.6, cue: 'ゆっくり座る' },
      ],
    },
  },
  {
    id: 'jump-squat', name: 'ジャンプスクワット', areas: ['knee', 'hip', 'whole'], purpose: ['strength'], position: 'stand', level: 3,
    dose: { reps: 8, sets: 2, perDay: 1 },
    target: '太もも・お尻・ふくらはぎ',
    steps: ['足を肩幅に開いて立ちます。', 'スクワットの姿勢から、腕をふり上げて真上にジャンプします。', 'ひざを軽く曲げて、やわらかく着地します。'],
    points: ['着地はつま先から静かに', 'ひざが内に入らないように'],
    caution: 'ひざ・足首に痛みがある時期は行わないでください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['quad1', 'calf1'],
      base: { s1: 10, e1: 20, s2: 10, e2: 20 },
      keys: [
        { p: {}, d: 0.6, hold: 0.2 },
        { p: { t: 40, h1: 100, k1: 92, a1: -26, h2: 100, k2: 92, a2: -26, s1: -30, s2: -30 }, d: 0.8, hold: 0.1, cue: 'しゃがむ' },
        { p: { ly: -18, a1: 32, f1: -10, a2: 32, f2: -10, s1: 160, e1: 4, s2: 160, e2: 4 }, d: 0.35, hold: 0.1, cue: 'ジャンプ' },
        { p: { t: 22, h1: 52, k1: 52, a1: -16, h2: 52, k2: 52, a2: -16, s1: 60, s2: 60 }, d: 0.4, hold: 0.3, cue: 'やわらかく着地' },
      ],
    },
  },
  {
    id: 'seated-knee-flex-slide', name: '座って足を後ろへすべらせる（ひざ曲げ）', areas: ['knee'], purpose: ['mobility'], position: 'sit', level: 1,
    dose: { reps: 15, perDay: 3, sides: true },
    target: 'ひざ',
    steps: ['椅子に座り、足を床につけます。', '足の裏を床にすべらせながら、かかとを椅子の下へ引いてひざを曲げます。', '気持ちよく曲がったところで5秒止めて戻します。'],
    points: ['痛みのない範囲で少しずつ', 'すべりやすい靴下で'],
    caution: '手術後・ケガのあとは、先生や医師に言われた角度までにしてください。',
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['knee1'],
      base: SIT,
      keys: [
        { p: { k1: 80, a1: -4 }, d: 1, hold: 0.3 },
        { p: { k1: 124, h1: 92, a1: 32 }, d: 1.6, hold: 1.5, cue: '後ろへすべらせる' },
      ],
    },
  },
  {
    id: 'hamstring-supine-towel', name: 'あお向けでタオルを使って太もも裏のストレッチ', areas: ['knee', 'hip', 'lowback'], purpose: ['stretch'], position: 'floor', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '太ももの裏・ふくらはぎ',
    steps: ['あお向けになり、片足の裏にタオルをかけて両手で持ちます。', 'ひざを伸ばしたまま、タオルを引いて脚を上げていきます。', '太ももの裏が伸びたところで20秒。反対側も。'],
    points: ['反対の脚は床につけたまま', '腰が浮かない範囲で'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }, { type: 'towel', from: 'wrist1', to: 'ball1' }], focus: ['hamstring1'],
      base: { ...SUPINE, s1: 66, e1: 30, s2: 66, e2: 30 },
      keys: [
        { p: { h1: 40, k1: 2, a1: -6 }, d: 1, hold: 0.4 },
        { p: { h1: 76, k1: 2, a1: -14, s1: 52, e1: 24, s2: 52, e2: 24 }, d: 1.6, hold: 2.4, cue: '引いて20秒' },
      ],
    },
  },
  {
    id: 'prone-quad-stretch', name: 'うつ伏せで太もも前のストレッチ（タオルで）', areas: ['knee', 'hip'], purpose: ['stretch'], position: 'floor', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '太ももの前',
    steps: ['うつ伏せになり、片足首にタオルをかけて、同じ側の手で持ちます。', 'タオルを引いて、かかとをお尻に近づけます。', '太ももの前が伸びたところで20秒。反対側も。'],
    points: ['腰を反らさない（お腹の下にクッションを入れても）', 'ひざが痛い場合は引きすぎない'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }, { type: 'towel', from: 'wrist1', to: 'ball1' }], focus: ['quad1'],
      base: { ...PRONE, s1: -10, e1: 0 },
      keys: [
        { p: { k1: 80, a1: 50 }, d: 1, hold: 0.4 },
        { p: { k1: 142, a1: 50, s1: -18 }, d: 1.6, hold: 2.4, cue: '引いて20秒' },
      ],
    },
  },
  {
    id: 'hamstring-stand-heel', name: '立って太もも裏のストレッチ（かかとを前に）', areas: ['knee', 'hip'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '太ももの裏',
    steps: ['片足を半歩前に出し、かかとを床につけてつま先を上げます。', '後ろの脚のひざを軽く曲げ、両手を前の太ももにのせます。', '背すじを伸ばしたまま、お尻を後ろに引いて上体を前に倒し、20秒。'],
    points: ['背中を丸めない', '前のひざは伸ばしたまま'],
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['hamstring1'],
      base: { s1: 50, e1: 10, s2: 50, e2: 10 },
      keys: [
        { p: { t: 4, h1: 26, k1: 0, a1: -24, h2: 10, k2: 14, a2: -4 }, d: 1.1, hold: 0.4 },
        { p: { t: 38, h1: 66, k1: 0, a1: -24, h2: 56, k2: 34, a2: -8, s1: 66, s2: 66 }, d: 1.6, hold: 2.4, cue: '前に倒して20秒' },
      ],
    },
  },

  // ================= 足首・足 =================
  {
    id: 'heel-walk', name: 'かかと歩き', areas: ['ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { seconds: 30, sets: 2, perDay: 2 },
    target: 'すねの前',
    steps: ['つま先を上げて、かかとだけで立ちます。', 'そのまま小さな歩幅で、前に歩きます（その場足踏みでもOK）。', '30秒続けます。'],
    points: ['お尻が後ろに引けないように', 'つまずき予防に'],
    caution: 'ふらつく方は壁ぞいで行ってください。',
    anim: {
      view: 'side', anchor: 'pelvis', focus: ['shinFront1'],
      base: { a1: -28, a2: -28, t: 2, s1: 20, e1: 30, s2: 20, e2: 30 },
      keys: [
        { p: { h1: 24, k1: 22 }, d: 0.5, hold: 0.05 },
        { p: { h1: 0, k1: 0 }, d: 0.45 },
        { p: { h2: 24, k2: 22 }, d: 0.5, hold: 0.05 },
        { p: { h2: 0, k2: 0 }, d: 0.45 },
      ],
    },
  },
  {
    id: 'toe-walk', name: 'つま先歩き', areas: ['ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 1,
    dose: { seconds: 30, sets: 2, perDay: 2 },
    target: 'ふくらはぎ・足の裏',
    steps: ['かかとを上げて、つま先立ちになります。', 'そのまま小さな歩幅で、前に歩きます（その場足踏みでもOK）。', '30秒続けます。'],
    points: ['かかとを高く保つ', '背すじを伸ばして'],
    caution: 'ふらつく方は壁ぞいで行ってください。',
    anim: {
      view: 'side', anchor: 'pelvis', focus: ['calf1'],
      base: { a1: 30, f1: -30, a2: 30, f2: -30, s1: 20, e1: 30, s2: 20, e2: 30 },
      keys: [
        { p: { h1: 26, k1: 30 }, d: 0.5, hold: 0.05 },
        { p: { h1: 0, k1: 0 }, d: 0.45 },
        { p: { h2: 26, k2: 30 }, d: 0.5, hold: 0.05 },
        { p: { h2: 0, k2: 0 }, d: 0.45 },
      ],
    },
  },
  {
    id: 'calf-raise-step', name: '段差でかかとの上げ下げ', areas: ['ankle'], purpose: ['strength', 'stretch'], position: 'stand', level: 2,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: 'ふくらはぎ・アキレス腱',
    steps: ['階段の一段目に、つま先の方だけをのせて立ちます（手すりを持って）。', 'かかとを段差より下へゆっくり下ろします。', 'つま先立ちまで持ち上げます。くり返します。'],
    points: ['下ろすときにゆっくり（3秒かけて）', 'アキレス腱の痛みの予防・改善に'],
    caution: 'アキレス腱に強い痛みがある時期は行わないでください。',
    anim: {
      view: 'side', anchor: 'ball1', ground: 'first', lift: 12, props: [{ type: 'step', x: -8, w: 40, h: 12 }, { type: 'wall', x: 48 }], focus: ['calf1'],
      base: WALL_HANDS,
      keys: [
        { p: { a1: 0, a2: 0 }, d: 0.8, hold: 0.2 },
        { p: { a1: -22, f1: 22, a2: -22, f2: 22 }, d: 1.6, hold: 0.4, cue: 'ゆっくり下ろす' },
        { p: { a1: 30, f1: -30, a2: 30, f2: -30, ly: -8 }, d: 1.1, hold: 0.4, cue: 'つま先立ち' },
      ],
    },
  },
  {
    id: 'towel-calf-stretch', name: 'タオルでふくらはぎのストレッチ（座って）', areas: ['ankle', 'knee'], purpose: ['stretch'], position: 'floor', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: 'ふくらはぎ',
    steps: ['床に脚を伸ばして座り、片足の指の付け根にタオルをかけます。', 'ひざを伸ばしたまま、タオルを手前に引いてつま先を体に近づけます。', 'ふくらはぎが伸びたところで20秒。反対側も。'],
    points: ['背中を丸めすぎない', '朝起きたときのかかとの痛みにも'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }, { type: 'towel', from: 'wrist1', to: 'ball1' }], focus: ['calf1'],
      base: { ...LONGSIT, t: 4, h1: 94, h2: 94, s1: 66, e1: 8, w1: 0, s2: 66, e2: 8, w2: 0 },
      keys: [
        { p: { a1: 6 }, d: 1, hold: 0.4 },
        { p: { a1: -22, s1: 60, e1: 30, s2: 60, e2: 30 }, d: 1.4, hold: 2.4, cue: '引いて20秒' },
      ],
    },
  },
  {
    id: 'star-reach', name: '片脚立ちで反対の足を前後にのばす', areas: ['ankle', 'knee', 'hip'], purpose: ['balance', 'strength'], position: 'stand', level: 2,
    dose: { reps: 8, perDay: 1, sides: true },
    target: '足首・ひざ・お尻のバランス',
    steps: ['片脚で立ち、ひざを軽く曲げます。', '浮かせた足のつま先を、前の床に遠くタッチして戻します。', '次に後ろへ遠くタッチして戻します。軸足のひざがぶれないように。'],
    points: ['軸足のひざはつま先と同じ向き', 'タッチは軽く（体重をのせない）'],
    caution: '転倒に注意して、壁のそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['knee1', 'glute2'],
      base: { t: 14, h2: 32, k2: 34, a2: -14, s1: 30, e1: 30, s2: 30, e2: 30 },
      keys: [
        { p: { h1: 30, k1: 50, a1: 10 }, d: 0.8, hold: 0.2 },
        { p: { h1: 58, k1: 0, a1: -6 }, d: 1, hold: 0.4, cue: '前へタッチ' },
        { p: { h1: 30, k1: 50, a1: 10 }, d: 0.8, hold: 0.2 },
        { p: { h1: -36, k1: 0, a1: 24, t: 24 }, d: 1, hold: 0.4, cue: '後ろへタッチ' },
      ],
    },
  },
  {
    id: 'single-leg-hop', name: '片脚でその場ジャンプ', areas: ['ankle', 'knee'], purpose: ['strength', 'balance'], position: 'stand', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1, sides: true },
    target: 'ふくらはぎ・足首・ひざ',
    steps: ['片脚で立ちます。', 'その場で小さくジャンプし、ひざを軽く曲げてやわらかく着地します。', '10回続けます。スポーツ復帰の前の確認にも。'],
    points: ['着地でひざが内に入らない', '音を立てずに着地'],
    caution: '先生の許可が出てから行ってください。痛みが出たら中止します。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['calf1', 'knee1'],
      base: { h2: 30, k2: 74, a2: 20, s1: 20, e1: 40, s2: 20, e2: 40 },
      keys: [
        { p: { t: 8, h1: 22, k1: 26, a1: -12 }, d: 0.45, hold: 0.1, cue: '軽く曲げる' },
        { p: { t: 2, h1: 0, k1: 0, a1: 30, f1: -12, ly: -12 }, d: 0.3, hold: 0.05, cue: 'ジャンプ' },
        { p: { t: 8, h1: 22, k1: 26, a1: -12 }, d: 0.35, hold: 0.3, cue: '着地' },
      ],
    },
  },
  {
    id: 'balance-cushion', name: 'クッションの上で片脚立ち', areas: ['ankle', 'knee'], purpose: ['balance'], position: 'stand', level: 2,
    dose: { seconds: 30, sets: 2, perDay: 2, sides: true },
    target: '足首・体幹のバランス',
    steps: ['折りたたんだバスタオルや座布団の上に立ちます（壁のそばで）。', '片脚を浮かせて、片脚で立ちます。', 'ふらつきながらも30秒を目標に。ねんざの再発予防に。'],
    points: ['ひざを軽くゆるめる', '慣れたら目線を左右に動かす'],
    caution: '転倒に注意して、必ず支えられるものの近くで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle1', lift: 7, props: [{ type: 'step', x: -26, w: 52, h: 7 }], focus: ['ankle1'],
      base: { s1: 24, e1: 20, s2: 24, e2: 20 },
      keys: [
        { p: { h1: 4, k1: 6, a1: -2 }, d: 1, hold: 0.4 },
        { p: { h1: 6, k1: 10, a1: -4, h2: 40, k2: 70, a2: 16 }, d: 1.2, hold: 2.6, cue: '片脚で30秒' },
      ],
    },
  },
  {
    id: 'calf-raise-bent-knee', name: 'ひざを曲げたままかかと上げ', areas: ['ankle'], purpose: ['strength'], position: 'stand', level: 2,
    dose: { reps: 15, sets: 2, perDay: 1 },
    target: 'ふくらはぎの奥（ヒラメ筋）',
    steps: ['壁に手をそえて立ち、ひざを軽く曲げます。', 'ひざの角度を変えずに、かかとをゆっくり持ち上げます。', 'ゆっくり下ろします。'],
    points: ['ひざが伸びないように', '長く歩く・走る方に'],
    anim: {
      view: 'side', anchor: 'ball1', props: [{ type: 'wall', x: 46 }], focus: ['calf1'],
      base: { ...WALL_HANDS, h1: 18, k1: 24, h2: 18, k2: 24, t: 4 },
      keys: [
        { p: { a1: -8, a2: -8 }, d: 0.9, hold: 0.2 },
        { p: { a1: 26, f1: -34, a2: 26, f2: -34 }, d: 1.1, hold: 0.7, cue: 'かかとを上げる' },
      ],
    },
  },
  {
    id: 'seated-toe-raise', name: '座ってつま先上げ', areas: ['ankle'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 20, sets: 2, perDay: 2 },
    target: 'すねの前',
    steps: ['椅子に座り、足を床につけます。', 'かかとを床につけたまま、つま先をゆっくり持ち上げます。', 'ゆっくり下ろします。'],
    points: ['リズムよく', 'つまずきやすい方・足のむくみにも'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['shinFront1'],
      base: SIT,
      keys: [
        { p: {}, d: 0.7, hold: 0.2 },
        { p: { a1: -24, a2: -24, h1: 86, h2: 86 }, d: 0.8, hold: 0.5, cue: 'つま先を上げる' },
      ],
    },
  },
  {
    id: 'step-stretch-achilles', name: '段差でアキレス腱のストレッチ', areas: ['ankle'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: 'ふくらはぎ・アキレス腱',
    steps: ['階段の一段目に、つま先の方だけをのせて立ちます（手すりを持って）。', '片方のかかとを、段差より下へゆっくり下ろします。', 'ふくらはぎが伸びたところで20秒。反対側も。'],
    points: ['反動をつけない', '体はまっすぐ'],
    anim: {
      view: 'side', anchor: 'ball1', ground: 'first', lift: 12, props: [{ type: 'step', x: -8, w: 40, h: 12 }, { type: 'wall', x: 48 }], focus: ['calf1'],
      base: WALL_HANDS,
      keys: [
        { p: { a1: 0, a2: 0 }, d: 1, hold: 0.4 },
        { p: { a1: -24, f1: 24, h2: 20, k2: 30, a2: 10 }, d: 1.6, hold: 2.4, cue: 'かかとを下ろして20秒' },
      ],
    },
  },

  // ================= バランス・歩く =================
  {
    id: 'step-over', name: '障害物をまたぐ練習', areas: ['hip', 'ankle', 'whole'], purpose: ['balance', 'strength'], position: 'stand', level: 1,
    dose: { reps: 10, perDay: 1, sides: true },
    target: '股関節の前・バランス',
    steps: ['床に丸めたタオルや低い箱を置き、その横に立ちます（壁のそばで）。', 'ももを高く上げて、またいで前に足をつきます。', '同じ足でまたいで戻ります。反対の足も。'],
    points: ['つま先を引っかけないように、ももを高く', '転倒予防・段差の多い家の方に'],
    caution: '転倒に注意して、必ず支えのそばで行ってください。',
    anim: {
      view: 'side', anchor: 'ankle2', props: [{ type: 'step', x: 24, w: 14, h: 14 }], focus: ['hipFront1'],
      base: { s1: 20, e1: 30, s2: 20, e2: 30 },
      keys: [
        { p: { h1: 0, k1: 0, a1: 0 }, d: 0.9, hold: 0.3, cue: '横に立つ' },
        { p: { h1: 78, k1: 92, a1: 10 }, d: 1, hold: 0.2, cue: 'ももを上げて' },
        { p: { h1: 34, k1: 2, a1: -4, t: 6 }, d: 1, hold: 0.5, cue: '前に足をつく' },
        { p: { h1: 78, k1: 92, a1: 10 }, d: 1, hold: 0.2, cue: 'またいで戻る' },
      ],
    },
  },
  {
    id: 'weight-shift-side', name: '左右の体重移動', areas: ['hip', 'ankle', 'whole'], purpose: ['balance'], position: 'stand', level: 1,
    dose: { reps: 10, perDay: 2 },
    target: '足首・股関節のバランス',
    steps: ['足を肩幅に開いて立ちます。', '体をまっすぐにしたまま、右足に体重をゆっくりのせます。', '次に左足へ。足の裏全体で体重を感じながらくり返します。'],
    points: ['上体を横に倒さない（腰ごと動く）', '歩くときのふらつき予防に'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['hipSide'],
      base: { s1: 10, e1: 20, s2: 10, e2: 20 },
      keys: [
        { p: { h1: 8, h2: 8, lx: 0, t: 0 }, d: 0.9, hold: 0.2 },
        { p: { h1: 14, h2: 2.5, lx: 8, t: -2 }, d: 1, hold: 0.6, cue: '右へ' },
        { p: { h1: 8, h2: 8, lx: 0, t: 0 }, d: 0.9, hold: 0.2 },
        { p: { h1: 2.5, h2: 14, lx: -8, t: 2 }, d: 1, hold: 0.6, cue: '左へ' },
      ],
    },
  },
  {
    id: 'knee-hug-standing', name: '立ってひざを胸に抱える', areas: ['hip', 'lowback'], purpose: ['stretch', 'balance'], position: 'stand', level: 2,
    dose: { hold: 10, sets: 2, perDay: 2, sides: true },
    target: 'お尻・腰・バランス',
    steps: ['まっすぐ立ちます（ふらつく方は壁のそばで）。', '片ひざを両手でかかえて、胸に引き寄せます。', '軸足でバランスをとりながら10秒。反対側も。'],
    points: ['背すじは伸ばしたまま', '軸足のお尻を締める'],
    anim: {
      view: 'side', anchor: 'ankle2', focus: ['glute'],
      keys: [
        { p: { s1: 10, e1: 20, s2: 10, e2: 20 }, d: 1, hold: 0.4 },
        { p: { h1: 118, k1: 128, a1: 20, s1: 58, e1: 64, s2: 58, e2: 64, t: 2 }, d: 1.4, hold: 2.4, cue: '抱えて10秒' },
      ],
    },
  },

  // ================= 呼吸・リラックス =================
  {
    id: 'progressive-relax', name: '力を入れてストンと抜く（全身）', areas: ['whole'], purpose: ['relax'], position: 'floor', level: 1,
    dose: { reps: 3, perDay: 1 },
    target: '全身の緊張・自律神経',
    steps: ['あお向けに寝ます。', '手をぎゅっと握り、肩をすくめ、つま先を伸ばして全身に力を入れて5秒。', '息を吐きながら一気に力を抜き、20秒ほど脱力を味わいます。寝る前に。'],
    points: ['力を抜いたあとの「ゆるんだ感じ」に注目', '呼吸はゆっくり'],
    anim: {
      view: 'side', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['abdomen'],
      base: SUPINE,
      keys: [
        { p: { sh: 4, a1: 30, a2: 30, s1: 8, e1: 0, s2: 8, e2: 0, belly: 0.6 }, d: 1, hold: 2.2, cue: '力を入れて5秒' },
        { p: { sh: 0, a1: 0, a2: 0, s1: 6, e1: 4, s2: 6, e2: 4, belly: 0 }, d: 0.6, hold: 3, cue: 'ストンと抜く' },
      ],
    },
  },
  {
    id: 'seated-breath-arms-up', name: '座って腕を上げながら深呼吸', areas: ['whole', 'posture'], purpose: ['relax', 'mobility'], position: 'sit', level: 1,
    dose: { reps: 5, perDay: 3 },
    target: '胸・呼吸',
    steps: ['椅子に座り、背すじを伸ばします。', '鼻から息を吸いながら、腕を前から頭の上まで上げます。', '口から長く吐きながら、腕をゆっくり下ろします。'],
    points: ['吐く時間を長く', '朝の目覚め・気分転換に'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['chest'],
      base: SIT,
      keys: [
        { p: { s1: 168, e1: 4, s2: 168, e2: 4, c: -4, n: -6, belly: 0.8 }, d: 3, hold: 0.5, cue: '吸いながら上げる' },
        { p: { s1: 14, e1: 62, s2: 14, e2: 62, c: 0, n: 0, belly: 0 }, d: 4, hold: 0.5, cue: '吐きながら下ろす' },
      ],
    },
  },

  // ================= 座ってできる運動 =================
  {
    id: 'seated-toe-heel', name: '座ってつま先・かかとを交互に上げる', areas: ['ankle'], purpose: ['mobility', 'strength'], position: 'sit', level: 1,
    dose: { reps: 20, perDay: 3 },
    target: 'すね・ふくらはぎ',
    steps: ['椅子に座り、足を床につけます。', 'つま先を上げ、次にかかとを上げます。', 'リズムよく交互にくり返します。長く座っているときに。'],
    points: ['足首を大きく動かす', 'むくみ・冷えの予防に'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['calf1', 'shinFront1'],
      base: SIT,
      keys: [
        { p: { a1: -24, a2: -24, f1: 0, f2: 0, h1: 86, h2: 86 }, d: 0.6, hold: 0.2, cue: 'つま先' },
        { p: { a1: 28, a2: 28, f1: -28, f2: -28, h1: 84, h2: 84 }, d: 0.6, hold: 0.2, cue: 'かかと' },
      ],
    },
  },
  {
    id: 'seated-punch', name: '座って交互にパンチ', areas: ['shoulder', 'whole'], purpose: ['strength', 'mobility'], position: 'sit', level: 1,
    dose: { seconds: 30, sets: 2, perDay: 2 },
    target: '肩・腕・体幹',
    steps: ['椅子に座り、こぶしを胸の前に構えます。', '片腕を前にまっすぐ伸ばし、戻しながら反対の腕を伸ばします。', 'リズムよく30秒続けます。'],
    points: ['背もたれに寄りかからない', '体を少しひねってもOK'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['shoulder1'],
      base: SIT,
      keys: [
        { p: { s1: 88, e1: 0, s2: 36, e2: 120 }, d: 0.45, hold: 0.1 },
        { p: { s1: 36, e1: 120, s2: 88, e2: 0 }, d: 0.45, hold: 0.1 },
      ],
    },
  },
  {
    id: 'seated-hip-abduction', name: '座ってひざを開く（チューブ）', areas: ['hip'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 15, sets: 2, perDay: 1 },
    target: 'お尻の横',
    steps: ['椅子に浅く座り、ひざの少し上にゴムチューブを巻きます（なくてもOK）。', '足は床につけたまま、ひざを外へゆっくり開きます。', 'ゆっくり閉じます。'],
    points: ['背すじを伸ばして', '足の裏は床から浮かせない'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['hipSide'],
      base: SIT_FRONT,
      keys: [
        { p: { h1: 5, h2: 5, k1: 0, k2: 0 }, d: 0.9, hold: 0.3 },
        { p: { h1: 26, h2: 26, k1: 18, k2: 18 }, d: 1.1, hold: 0.6, cue: 'ひざを開く' },
      ],
    },
  },
  {
    id: 'seated-knee-hug', name: '座ってひざを胸に抱える', areas: ['hip', 'lowback'], purpose: ['stretch'], position: 'sit', level: 1,
    dose: { hold: 15, sets: 2, perDay: 2, sides: true },
    target: 'お尻・腰',
    steps: ['椅子に座り、片ひざを両手でかかえます。', 'ひざを胸の方へ引き寄せ、背すじは伸ばしたままにします。', 'お尻が伸びたところで15秒。反対側も。'],
    points: ['背もたれに寄りかからない', '肩の力は抜く'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['glute'],
      base: SIT,
      keys: [
        { p: {}, d: 1, hold: 0.4 },
        { p: { h1: 124, k1: 118, a1: 10, s1: 40, e1: 92, s2: 40, e2: 92, t: 4 }, d: 1.4, hold: 2.4, cue: '抱えて15秒' },
      ],
    },
  },
  {
    id: 'seated-side-bend', name: '座って体を横に倒す', areas: ['back', 'whole'], purpose: ['stretch'], position: 'sit', level: 1,
    dose: { hold: 15, sets: 2, perDay: 2, sides: true },
    target: 'わき腹・背中の横',
    steps: ['椅子に座り、片腕を頭の上へ伸ばします。', '反対の手は座面の横を持ち、腕を上げた方から体をゆっくり横に倒します。', 'わき腹が伸びたところで15秒。反対側も。'],
    points: ['お尻は座面から浮かせない', '体が前に倒れないように'],
    anim: {
      view: 'front', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['side'],
      base: { ...SIT_FRONT, s1: 14, e1: 4 },
      keys: [
        { p: { s2: 170, e2: 8 }, d: 1.2, hold: 0.4 },
        { p: { c: -20, s2: 198, e2: 20, n: -8 }, d: 1.6, hold: 2.4, cue: '倒して15秒' },
      ],
    },
  },
  {
    id: 'chair-arm-press', name: '座面を押してお尻を浮かせる', areas: ['arm', 'shoulder'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 8, hold: 3, perDay: 2 },
    target: '腕の後ろ・肩（立ち上がりの力）',
    steps: ['ひじかけのある椅子か、しっかりした椅子に座り、両手を座面の横につきます。', '腕で座面を押して、お尻を少しだけ浮かせます。', '3秒止めて、ゆっくり下ろします。'],
    points: ['肩をすくめない', '足も少し使ってOK'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['upperArm1'],
      base: { ...SIT, s1: 4, e1: 14, w1: -80, s2: 4, e2: 14, w2: -80 },
      keys: [
        { p: { ly: 0 }, d: 1, hold: 0.4 },
        { p: { ly: -6, e1: 0, e2: 0, s1: 0, s2: 0 }, d: 1, hold: 1.6, cue: '押して3秒' },
      ],
    },
  },
  {
    id: 'seated-row', name: '座ってチューブを引く', areas: ['shoulder', 'back', 'posture'], purpose: ['strength'], position: 'sit', level: 1,
    dose: { reps: 12, sets: 2, perDay: 1 },
    target: '肩甲骨の間・背中',
    steps: ['椅子に座り、ゴムチューブを足にかけるか、前の柱にかけて両手で持ちます。', '胸を張りながら、ひじを後ろへ引いて肩甲骨を寄せます。', 'ゆっくり腕を前に戻します。'],
    points: ['背もたれに寄りかからない', '肩をすくめない'],
    anim: {
      view: 'side', anchor: 'pelvis', ground: 'first', props: [{ type: 'chair' }], focus: ['shoulderBlade'],
      base: SIT,
      keys: [
        { p: { s1: 80, e1: 2, s2: 80, e2: 2, c: 4 }, d: 1.1, hold: 0.3, cue: '腕を前に' },
        { p: { s1: -22, e1: 104, s2: -22, e2: 104, c: -8 }, d: 1.3, hold: 0.8, cue: 'ひじを引いて寄せる' },
      ],
    },
  },

  // ================= スポーツ・全身 =================
  {
    id: 'jumping-jack', name: 'ジャンピングジャック', areas: ['whole'], purpose: ['strength'], position: 'stand', level: 2,
    dose: { seconds: 30, sets: 2, perDay: 1 },
    target: '全身・心肺',
    steps: ['足をそろえて立ちます。', '小さくジャンプしながら、脚を横に開き、両腕を頭の上に上げます。', 'ジャンプして元に戻ります。リズムよく30秒。'],
    points: ['着地はやわらかく', 'ジャンプがつらい方は、片足ずつ横に出す形で'],
    caution: 'ひざ・足首に痛みがある方は行わないでください。',
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['hipSide'],
      keys: [
        { p: { h1: 3, h2: 3, s1: 6, e1: 6, s2: 6, e2: 6, ly: 0 }, d: 0.35, hold: 0.05 },
        { p: { h1: 12, h2: 12, s1: 90, e1: 6, s2: 90, e2: 6, ly: -8 }, d: 0.3 },
        { p: { h1: 20, h2: 20, s1: 168, e1: 6, s2: 168, e2: 6, ly: 0 }, d: 0.3, hold: 0.05 },
        { p: { h1: 12, h2: 12, s1: 90, e1: 6, s2: 90, e2: 6, ly: -8 }, d: 0.3 },
      ],
    },
  },
  {
    id: 'high-knees', name: 'その場もも上げダッシュ', areas: ['whole', 'hip'], purpose: ['strength'], position: 'stand', level: 2,
    dose: { seconds: 20, sets: 3, perDay: 1 },
    target: '股関節の前・全身',
    steps: ['まっすぐ立ちます。', 'ももを腰の高さまで上げながら、その場で素早く足踏みします。', '腕も大きくふって20秒。'],
    points: ['上体を後ろに倒さない', '着地はつま先から'],
    anim: {
      view: 'side', anchor: 'pelvis', focus: ['hipFront1'],
      base: { e1: 90, e2: 90, a1: 14, a2: 14 },
      keys: [
        { p: { h1: 88, k1: 96, s1: -34, s2: 60 }, d: 0.28 },
        { p: { h1: 0, k1: 0, s1: 10, s2: 10 }, d: 0.22 },
        { p: { h2: 88, k2: 96, s2: -34, s1: 60 }, d: 0.28 },
        { p: { h2: 0, k2: 0, s1: 10, s2: 10 }, d: 0.22 },
      ],
    },
  },
  {
    id: 'butt-kicks', name: 'その場でかかとをお尻へ', areas: ['knee', 'whole'], purpose: ['mobility', 'strength'], position: 'stand', level: 2,
    dose: { seconds: 20, sets: 3, perDay: 1 },
    target: '太ももの裏・太ももの前（動きながらのストレッチ）',
    steps: ['まっすぐ立ちます。', 'かかとでお尻をけるように、ひざを後ろに曲げながら足踏みします。', 'リズムよく20秒。運動の前のウォーミングアップに。'],
    points: ['ももは前に出さず、真下のまま', '上体はまっすぐ'],
    anim: {
      view: 'side', anchor: 'pelvis', focus: ['hamstring1'],
      base: { e1: 90, e2: 90 },
      keys: [
        { p: { h1: -6, k1: 126, a1: 40, s1: 40, s2: -20 }, d: 0.3 },
        { p: { h1: 0, k1: 0, a1: 0, s1: 10, s2: 10 }, d: 0.22 },
        { p: { h2: -6, k2: 126, a2: 40, s2: 40, s1: -20 }, d: 0.3 },
        { p: { h2: 0, k2: 0, a2: 0, s1: 10, s2: 10 }, d: 0.22 },
      ],
    },
  },
  {
    id: 'skater-hop', name: '左右に跳んで片脚で着地（スケーター）', areas: ['hip', 'knee', 'ankle'], purpose: ['strength', 'balance'], position: 'stand', level: 3,
    dose: { reps: 10, sets: 2, perDay: 1 },
    target: 'お尻の横・ひざ・足首の安定',
    steps: ['片脚で立ち、ひざを軽く曲げます。', '横にジャンプして、反対の脚で着地します。', 'ひざがぶれないように止まってから、反対側へ跳びます。'],
    points: ['着地でひざが内に入らない', '最初は小さく、ゆっくり'],
    caution: 'スポーツ復帰の段階で、先生の許可が出てから行ってください。',
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['hipSide'],
      base: { s1: 30, e1: 30, s2: 30, e2: 30 },
      keys: [
        { p: { lx: -18, t: 6, h1: 8, k1: 16, h2: -6, tl2: 0.8, k2: 30, sl2: 0.6, ly: 0 }, d: 0.5, hold: 0.5, cue: '片脚で止まる' },
        { p: { lx: 0, t: 0, h1: 10, k1: 0, h2: 10, k2: 0, tl2: 1, sl2: 1, ly: -12 }, d: 0.35 },
        { p: { lx: 18, t: -6, h2: 8, k2: 16, h1: -6, tl1: 0.8, k1: 30, sl1: 0.6, ly: 0 }, d: 0.35, hold: 0.5, cue: '反対で止まる' },
        { p: { lx: 0, t: 0, h1: 10, k1: 0, h2: 10, k2: 0, tl1: 1, sl1: 1, ly: -12 }, d: 0.35 },
      ],
    },
  },
  {
    id: 'inchworm', name: '手で歩いて腕立ての姿勢へ（インチワーム）', areas: ['whole', 'core', 'shoulder'], purpose: ['mobility', 'strength'], position: 'stand', level: 3,
    dose: { reps: 5, perDay: 1 },
    target: '太ももの裏・体幹・肩',
    steps: ['立った姿勢から前屈して、両手を床につきます（ひざは曲げてOK）。', '手で前に歩いて、腕立て伏せの姿勢になります。', '手で足の方へ歩いて戻り、ゆっくり立ち上がります。'],
    points: ['腰が落ちないように', '運動前のウォーミングアップに'],
    caution: '腰に痛みがある時期は行わないでください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['hamstring1', 'abdomen'],
      base: { a1: 0, a2: 0, w1: 90, w2: 90 },
      keys: [
        { p: { t: 0, h1: 0, h2: 0, s1: 4, e1: 6, s2: 4, e2: 6 }, d: 1, hold: 0.3, cue: '立つ' },
        { p: { t: 92, c: 14, h1: 96, h2: 96, k1: 14, k2: 14, s1: 106, e1: 0, s2: 106, e2: 0 }, d: 1.4, hold: 0.2, cue: '手を床へ' },
        { p: { t: 76, c: 0, h1: 0, h2: 0, k1: 0, k2: 0, a1: 22, f1: -60, a2: 22, f2: -60, s1: 76, e1: 0, s2: 76, e2: 0 }, d: 1.8, hold: 0.6, cue: '手で歩いて腕立ての姿勢' },
        { p: { t: 92, c: 14, h1: 96, h2: 96, k1: 14, k2: 14, s1: 106, e1: 0, s2: 106, e2: 0 }, d: 1.8, hold: 0.2, cue: '手で戻る' },
      ],
    },
  },
  {
    id: 'deep-squat-hold', name: 'しゃがみ込みキープ', areas: ['hip', 'ankle', 'lowback'], purpose: ['mobility', 'stretch'], position: 'stand', level: 2,
    dose: { hold: 20, sets: 3, perDay: 1 },
    target: '股関節・足首・腰',
    steps: ['足を肩幅より少し広く開き、つま先を外に向けて立ちます。', 'かかとを床につけたまま、深くしゃがみ込みます。', '胸の前で手を合わせ、ひじでひざを軽く外へ押して20秒。'],
    points: ['かかとが浮く場合は、かかとの下にたたんだタオルを', 'ひざが痛い方は行わない'],
    caution: 'ひざに痛みがある方は行わないでください。',
    anim: {
      view: 'side', anchor: 'ankle1', focus: ['glute', 'ankle1'],
      base: { s1: 60, e1: 100, s2: 60, e2: 100 },
      keys: [
        { p: { t: 0, h1: 0, k1: 0, h2: 0, k2: 0 }, d: 1, hold: 0.3 },
        { p: { t: 28, h1: 134, k1: 144, a1: -40, h2: 134, k2: 144, a2: -40, s1: 50, s2: 50 }, d: 2, hold: 2.6, cue: 'しゃがんで20秒' },
      ],
    },
  },
  {
    id: 'lunge-reach', name: 'ランジで腕を上げる（股関節の前のストレッチ）', areas: ['hip', 'posture', 'whole'], purpose: ['stretch', 'mobility'], position: 'stand', level: 2,
    dose: { reps: 6, hold: 3, perDay: 1, sides: true },
    target: '股関節の前・わき腹',
    steps: ['足を前後に大きく開いて立ちます。', '腰を下ろしながら、後ろ脚と同じ側の腕を頭の上へ伸ばします。', '股関節の前からわき腹が伸びたところで3秒。戻ってくり返します。'],
    points: ['腰を反らさない（お尻を締める）', '運動前のウォーミングアップにも'],
    anim: {
      view: 'side', anchor: 'ball2', focus: ['hipFront2', 'side'],
      base: { s1: 10, e1: 30 },
      keys: [
        { p: { h1: 30, k1: 8, a1: -6, h2: -24, k2: 6, a2: 24, f2: -30, s2: 10, e2: 30 }, d: 1, hold: 0.3 },
        { p: { ...LUNGE_DOWN, s2: 172, e2: 4, c: -6 }, d: 1.6, hold: 1.2, cue: '下ろして腕を上げる' },
      ],
    },
  },

  // ================= ストレッチ・姿勢 =================
  {
    id: 'it-band-stand', name: '太ももの外側のストレッチ（脚を交差して）', areas: ['hip', 'knee'], purpose: ['stretch'], position: 'stand', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2, sides: true },
    target: '太ももの外側・お尻の横',
    steps: ['伸ばしたい側の脚を後ろにして、脚を交差させて立ちます。', '伸ばしたい側の腕を頭の上に伸ばします。', '腰を横に押し出すように体を倒し、外ももが伸びたところで20秒。'],
    points: ['体が前に倒れないように', '壁のそばで行うと安心'],
    anim: {
      view: 'front', anchor: 'pelvis', focus: ['side', 'hipSide'],
      base: { h1: -6, h2: -6, s1: 20, e1: 100 },
      keys: [
        { p: { s2: 168, e2: 6 }, d: 1.2, hold: 0.4 },
        { p: { t: 6, c: -22, s2: 172, e2: 16, lx: 4, n: -6 }, d: 1.6, hold: 2.4, cue: '倒して20秒' },
      ],
    },
  },
  {
    id: 'adductor-stretch-seated', name: '床で開脚して内もものストレッチ', areas: ['hip'], purpose: ['stretch'], position: 'floor', level: 1,
    dose: { hold: 20, sets: 2, perDay: 2 },
    target: '内もも・太ももの裏',
    steps: ['床に座り、脚を気持ちよく開きます。', '背すじを伸ばしたまま、両手を前の床につきます。', '股関節から体を前に倒し、内ももが伸びたところで20秒。'],
    points: ['背中を丸めない', 'ひざのお皿は天井へ'],
    anim: {
      view: 'front', anchor: 'pelvis', props: [{ type: 'mat' }], focus: ['innerThigh'],
      base: { k1: 0, k2: 0, a1: -10, a2: -10, tl1: 0.8, tl2: 0.8, sl1: 0.8, sl2: 0.8 },
      keys: [
        { p: { h1: 68, h2: 68, s1: 20, e1: 4, s2: 20, e2: 4 }, d: 1.2, hold: 0.4, cue: '開いて座る' },
        { p: { h1: 78, h2: 78, s1: 30, e1: -6, s2: 30, e2: -6, n: 8 }, d: 1.6, hold: 2.4, cue: '手を前へ20秒' },
      ],
    },
  },
  {
    id: 'wall-chin-tuck', name: '壁を背にあご引き', areas: ['neck', 'posture'], purpose: ['strength', 'mobility'], position: 'stand', level: 1,
    dose: { reps: 10, hold: 3, perDay: 3 },
    target: '首の後ろ・首の奥の筋肉',
    steps: ['壁に背中とお尻をつけて立ちます。', '目線は水平のまま、あごを引いて後頭部を壁に近づけます。', '3秒止めて、ゆっくり戻します。'],
    points: ['上を向いたり下を向いたりしない', '後頭部が壁につかない方も、近づける意識でOK'],
    anim: {
      view: 'side', anchor: 'ankle1', props: [{ type: 'wall', x: -20 }], focus: ['neck'],
      keys: [
        { p: { n: 20, hd: -20 }, d: 1, hold: 0.5, cue: '頭が前に出た姿勢' },
        { p: { n: -4, hd: 6 }, d: 1.2, hold: 1.8, cue: 'あごを引いて3秒' },
      ],
    },
  },
];
