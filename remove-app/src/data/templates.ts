// よく使うメニューのセット（先生がワンタップで追加し、そこから調整する）
export type Template = { id: string; name: string; note: string; items: string[] };

export const TEMPLATES: Template[] = [
  { id: 'desk-neck', name: '首・肩こり（デスクワーク）', note: '画面を見る時間が長い方に。1時間に1回の小休憩にも。', items: ['chin-tuck', 'shoulder-shrug', 'scapula-squeeze', 'shoulder-roll', 'neck-back-stretch', 'forearm-stretch'] },
  { id: 'posture-reset', name: '姿勢リセット（猫背・巻き肩）', note: '姿勢診断で「頭が前・背中が丸い」と出た方に。', items: ['wall-posture', 'chin-tuck', 'chest-open', 'wall-slide', 'towel-thoracic', 'pelvic-rock-sit'] },
  { id: 'lowback-gentle', name: '腰痛予防（やさしい）', note: '慢性の腰の重だるさに。痛みの強い時期は先生の指示を優先。', items: ['knees-to-chest', 'pelvic-tilt', 'draw-in', 'cat-cow', 'hamstring-chair', 'half-kneel-hip-flexor'] },
  { id: 'lowback-strong', name: '腰の再発予防（体幹）', note: '痛みが落ち着いてから。動ける身体づくりに。', items: ['bridge', 'bird-dog', 'knee-plank', 'dead-bug', 'side-lying-abduction'] },
  { id: 'knee-early', name: 'ひざの痛み（はじめの時期）', note: 'ひざへの負担が少ない運動から。', items: ['quad-set', 'seated-knee-ext', 'slr', 'inner-thigh-ball', 'ankle-pump'] },
  { id: 'knee-strength', name: 'ひざ・脚の筋力アップ', note: '階段・立ち上がりを楽に。', items: ['sit-to-stand', 'chair-squat', 'bridge', 'side-lying-abduction', 'calf-raise', 'single-leg-stand'] },
  { id: 'ankle-sprain', name: '足首ねんざ後（回復期）', note: '先生が「動かしてよい」と判断した時期から。', items: ['ankle-pump', 'towel-gather', 'calf-raise', 'toe-raise', 'calf-stretch-wall', 'single-leg-stand'] },
  { id: 'sports-core', name: '体幹・再発予防（スポーツ）', note: '部活・スポーツ復帰に向けて。', items: ['plank', 'side-plank', 'bird-dog', 'dead-bug', 'lunge', 'bridge'] },
  { id: 'relax-night', name: '自律神経・リラックス（寝る前）', note: '呼吸を深くして、身体をゆるめる。', items: ['belly-breath', 'child-pose', 'knees-to-chest', 'seated-reach', 'neck-side-stretch'] },
  { id: 'senior-fall', name: '転倒予防（シニア）', note: '椅子と壁を使って安全に。', items: ['sit-to-stand', 'marching-sit', 'calf-raise', 'toe-raise', 'single-leg-stand', 'tandem-stance', 'reach-forward'] },
  { id: 'frozen-shoulder', name: '肩が上がらない（四十肩・五十肩）', note: '痛みの強い時期は振り子運動から。痛みのない範囲で毎日少しずつ。', items: ['pendulum', 'wall-climb-front', 'wall-climb-side', 'cross-body-stretch', 'shoulder-rotation', 'towel-thoracic'] },
  { id: 'neck-headache', name: '首のこり・頭痛（姿勢から）', note: '頭が前に出た姿勢のリセットと、首の奥の筋肉を目覚めさせる。', items: ['chin-tuck', 'neck-iso-front', 'neck-nod', 'upper-back-hug', 'thoracic-ext-chair', 'neck-side-stretch'] },
  { id: 'knee-postop', name: 'ひざのケガ・手術のあと（はじめの時期）', note: '医師・先生に言われた範囲で。曲げる角度と体重のかけ方は指示を優先。', items: ['ankle-pump', 'quad-set', 'heel-slide', 'short-arc-quad', 'slr', 'prone-knee-flex'] },
  { id: 'lower-sports', name: '下半身の筋力（スポーツ復帰）', note: '片脚で支える力と、着地・踏み込みの安定に。', items: ['squat', 'split-squat', 'side-lunge', 'step-up', 'single-leg-calf-raise', 'single-leg-reach'] },
  { id: 'trunk-mid', name: '体幹・腰（中級）', note: '痛みが落ち着いて、もう一段階強くしたいときに。', items: ['curl-up', 'superman', 'bird-dog', 'side-plank', 'single-leg-bridge', 'hip-hinge'] },
  { id: 'hip-glute', name: 'お尻・股関節（ひざや腰の負担を減らす）', note: 'お尻の横と後ろを働かせて、ひざが内に入る・腰が反るくせを減らす。', items: ['clamshell', 'side-lying-abduction', 'bridge', 'hip-extension-stand', 'side-step', 'supine-figure4'] },
  { id: 'breath-pelvic', name: '呼吸・骨盤底（産後・尿もれ予防にも）', note: '呼吸と、お腹・骨盤の底の深い筋肉をいっしょに整える。', items: ['belly-breath', 'pursed-lip', 'rib-expansion', 'pelvic-floor', 'draw-in', 'pelvic-tilt'] },
  { id: 'desk-break', name: '仕事の合間の3分リセット（座ったまま）', note: '1時間に1回、席を立てなくてもできる。', items: ['seated-reach', 'upper-back-hug', 'thoracic-ext-chair', 'shoulder-roll', 'wrist-flex-ext', 'seated-calf-raise'] },
];
