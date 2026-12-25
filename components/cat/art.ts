/* The cat: one dark shape and two eyes. A pose is a plain list of numbers, so any pose can be blended into any other.
   Drawn on a field of 200 by 180 units, facing right, with the ground at 180 and the middle of the paws at 96. */
export type Pose = number[];
type P3 = [number, number, number]; /* x, y, thickness */
type Parts = { spine: P3[]; tail: P3[]; hindA: P3[]; hindB: P3[]; foreA: P3[]; foreB: P3[]; head: [number, number, number]; ears?: number; lid?: number; tongue?: number; mouth?: number; wide?: number; back?: number };
const pose = (p: Parts): Pose => [...p.spine, ...p.tail, ...p.hindA, ...p.hindB, ...p.foreA, ...p.foreB, p.head].flat().concat(p.ears ?? 0, p.lid ?? 1, p.tongue ?? 0, 0, 0, 0, p.mouth ?? 0, 0, p.wide ?? 1, p.back ?? 0, 0, 0, 1, 1);
/* Where things are in that list */
export const TAIL = 9, HIND_A = 21, FORE_A = 39, HEAD = 57;
const HIND_B = 30, FORE_B = 48;
export const EARS = 60, LID = 61, TONGUE = 62, SWEAT = 63, LOOK_X = 64, LOOK_Y = 65, MOUTH = 66, CROSS = 67, WIDE = 68, BACK = 69, EAR_A = 70, EAR_B = 71, FACE = 72, PUPIL = 73, /* one ear each; where the face points: 1 ahead, 0 at you, -1 back over the shoulder; how big the pupils are */
  TAIL_TIP = 18, HEAD_X = HEAD, HEAD_Y = HEAD + 1, HEAD_TURN = HEAD + 2;

export const stand = pose({ spine: [[54, 106, 44], [86, 101, 41], [122, 106, 42]], tail: [[42, 100, 16], [20, 78, 13], [25, 46, 14], [37, 24, 9]], hindA: [[50, 114, 34], [46, 142, 19], [42, 174, 10]], hindB: [[62, 114, 32], [65, 144, 17], [64, 175, 10]], foreA: [[118, 114, 30], [114, 144, 16], [110, 175, 10]], foreB: [[126, 112, 28], [132, 142, 16], [133, 174, 10]], head: [148, 84, 0] });
const reach = pose({ spine: [[54, 112, 42], [88, 101, 38], [126, 106, 40]], tail: [[42, 106, 15], [18, 96, 12], [4, 74, 13], [2, 54, 7]], hindA: [[48, 118, 34], [26, 138, 18], [4, 156, 9]], hindB: [[56, 122, 32], [42, 148, 17], [22, 170, 9]], foreA: [[128, 114, 30], [156, 134, 16], [182, 146, 9]], foreB: [[122, 118, 28], [142, 148, 15], [164, 166, 9]], head: [154, 84, -4] });
const gather = pose({ spine: [[64, 108, 42], [92, 88, 42], [120, 106, 40]], tail: [[52, 104, 15], [28, 94, 12], [8, 82, 13], [-6, 66, 7]], hindA: [[62, 118, 34], [80, 146, 18], [106, 166, 9]], hindB: [[70, 120, 32], [90, 150, 17], [120, 174, 9]], foreA: [[118, 116, 28], [106, 144, 15], [80, 162, 9]], foreB: [[122, 116, 28], [114, 148, 16], [92, 172, 9]], head: [148, 86, 5] });
export const leap = pose({ spine: [[58, 128, 40], [88, 104, 38], [124, 90, 40]], tail: [[48, 126, 14], [26, 122, 12], [12, 102, 12], [14, 82, 7]], hindA: [[54, 136, 32], [40, 156, 17], [16, 166, 9]], hindB: [[64, 136, 30], [60, 160, 16], [42, 176, 9]], foreA: [[126, 96, 28], [154, 102, 16], [182, 92, 9]], foreB: [[122, 102, 26], [148, 118, 15], [174, 114, 9]], head: [146, 64, -8] });
export const land = pose({ spine: [[62, 92, 40], [92, 104, 38], [124, 122, 40]], tail: [[50, 84, 14], [32, 66, 12], [28, 42, 12], [38, 24, 7]], hindA: [[56, 98, 32], [38, 114, 17], [18, 128, 9]], hindB: [[66, 100, 30], [54, 124, 16], [36, 144, 9]], foreA: [[128, 130, 28], [148, 152, 16], [162, 174, 9]], foreB: [[122, 132, 26], [134, 156, 15], [142, 176, 9]], head: [152, 102, 8] });
export const sit = pose({ spine: [[68, 146, 54], [82, 122, 48], [98, 98, 36]], tail: [[52, 162, 16], [32, 174, 13], [12, 168, 12], [6, 154, 7]], hindA: [[72, 160, 40], [86, 173, 18], [102, 176, 10]], hindB: [[74, 160, 38], [88, 173, 18], [106, 176, 10]], foreA: [[104, 114, 28], [112, 146, 17], [118, 175, 11]], foreB: [[98, 116, 28], [102, 148, 17], [103, 176, 11]], head: [114, 70, 0] });
export const tired = pose({ spine: [[48, 154, 44], [86, 152, 44], [118, 156, 42]], tail: [[34, 158, 16], [14, 152, 12], [2, 138, 11], [4, 124, 6]], hindA: [[54, 166, 24], [32, 173, 14], [10, 175, 9]], hindB: [[60, 166, 24], [44, 173, 14], [26, 175, 9]], foreA: [[128, 164, 22], [158, 173, 14], [188, 175, 9]], foreB: [[122, 166, 22], [148, 174, 13], [172, 176, 9]], head: [140, 138, 5], ears: 1, lid: 0.5, tongue: 1 });
export const asleep = pose({ spine: [[64, 146, 60], [92, 143, 66], [116, 150, 54]], tail: [[40, 158, 20], [58, 172, 16], [96, 173, 15], [124, 172, 9]], hindA: [[66, 156, 30], [80, 166, 20], [96, 170, 12]], hindB: [[70, 156, 30], [84, 166, 20], [100, 170, 12]], foreA: [[116, 158, 26], [122, 168, 18], [128, 172, 12]], foreB: [[110, 158, 26], [116, 168, 18], [122, 172, 12]], head: [132, 146, 8], ears: 0.35, lid: 0 });

/* Moods and small habits */
const paws = { hindA: sit.slice(HIND_A, HIND_A + 9), hindB: sit.slice(HIND_B, HIND_B + 9) }, three = (n: number[]): P3[] => [0, 3, 6].map((i) => [n[i], n[i + 1], n[i + 2]] as P3);
export const startled = pose({ spine: [[58, 104, 40], [90, 74, 44], [120, 104, 38]], tail: [[46, 94, 18], [36, 62, 25], [44, 34, 23], [48, 10, 10]], hindA: [[54, 112, 32], [48, 144, 15], [44, 175, 9]], hindB: [[66, 112, 30], [64, 146, 15], [66, 176, 9]], foreA: [[116, 112, 28], [112, 146, 14], [108, 175, 9]], foreB: [[124, 112, 26], [128, 146, 14], [130, 176, 9]], head: [148, 90, 0], ears: 0.35, wide: 1.28 });
export const stretching = pose({ spine: [[54, 98, 42], [88, 122, 40], [118, 148, 38]], tail: [[44, 90, 15], [28, 66, 13], [34, 38, 13], [48, 22, 8]], hindA: [[50, 108, 34], [46, 142, 18], [44, 175, 10]], hindB: [[62, 110, 32], [62, 144, 17], [64, 176, 10]], foreA: [[122, 152, 26], [150, 168, 14], [180, 175, 9]], foreB: [[118, 154, 26], [142, 170, 14], [168, 176, 9]], head: [146, 126, -8], lid: 0, mouth: 0.5 });
export const washing = pose({ spine: three(sit.slice(0, 9)), tail: [[52, 162, 16], [32, 174, 13], [12, 168, 12], [6, 154, 7]], hindA: three(paws.hindA), hindB: three(paws.hindB), foreA: [[104, 114, 28], [134, 122, 17], [134, 98, 13]], foreB: [[98, 116, 28], [102, 148, 17], [103, 176, 11]], head: [116, 74, 12], lid: 0, tongue: 0.7 });
export const crouched = pose({ spine: [[56, 138, 44], [88, 148, 38], [120, 150, 40]], tail: [[44, 132, 15], [22, 130, 12], [8, 120, 12], [2, 106, 7]], hindA: [[54, 148, 34], [44, 166, 18], [52, 175, 11]], hindB: [[64, 150, 32], [72, 167, 18], [74, 175, 11]], foreA: [[122, 156, 24], [140, 171, 14], [154, 175, 10]], foreB: [[116, 156, 24], [128, 171, 13], [138, 175, 10]], head: [146, 130, 0], wide: 1.15 });

export const tucked = pose({ spine: [[58, 108, 41], [90, 92, 40], [124, 100, 40]], tail: [[46, 104, 14], [22, 98, 12], [4, 82, 12], [0, 62, 7]], hindA: [[54, 116, 34], [46, 138, 18], [26, 146, 10]], hindB: [[64, 118, 32], [62, 142, 17], [44, 154, 10]], foreA: [[126, 108, 28], [148, 122, 16], [152, 142, 10]], foreB: [[120, 110, 26], [138, 130, 15], [138, 150, 10]], head: [150, 78, -2] });
export const loaded = pose({ spine: [[58, 140, 46], [88, 134, 42], [120, 138, 40]], tail: [[46, 138, 15], [24, 146, 12], [6, 146, 12], [-8, 138, 7]], hindA: [[56, 148, 36], [44, 164, 20], [58, 175, 11]], hindB: [[66, 150, 34], [58, 166, 20], [72, 175, 11]], foreA: [[120, 146, 26], [118, 163, 15], [122, 175, 10]], foreB: [[126, 146, 24], [130, 163, 14], [134, 175, 10]], head: [146, 112, -8] });
export const hanging = pose({ spine: [[92, 150, 40], [98, 118, 36], [108, 88, 36]], tail: [[86, 160, 14], [74, 178, 11], [78, 196, 10], [92, 204, 6]], hindA: [[90, 160, 30], [104, 178, 16], [100, 198, 9]], hindB: [[96, 158, 28], [114, 170, 15], [118, 190, 9]], foreA: [[108, 82, 24], [118, 56, 14], [124, 32, 11]], foreB: [[104, 80, 24], [100, 54, 14], [100, 32, 11]], head: [118, 74, -14], ears: 0.4, wide: 1.1 });

export const lifted = pose({ spine: [[94, 152, 42], [98, 122, 40], [108, 92, 34]], tail: [[86, 162, 14], [80, 182, 12], [94, 194, 11], [112, 188, 6]], hindA: [[92, 158, 32], [110, 172, 17], [116, 188, 10]], hindB: [[96, 158, 28], [124, 166, 15], [132, 180, 9]], foreA: [[110, 98, 24], [126, 116, 15], [124, 134, 10]], foreB: [[106, 98, 24], [114, 122, 15], [110, 140, 10]], head: [118, 70, 4], ears: 0.6, wide: 1.08 });

/* For playing, hiding and sulking */
export const pawing = pose({ spine: three(sit.slice(0, 9)), tail: [[52, 162, 16], [32, 174, 13], [12, 168, 12], [6, 154, 7]], hindA: three(paws.hindA), hindB: three(paws.hindB), foreA: [[106, 112, 27], [134, 108, 16], [158, 98, 13]], foreB: [[98, 116, 28], [102, 148, 17], [103, 176, 11]], head: [118, 72, 6] });
export const sniffing = pose({ spine: [[54, 112, 43], [88, 112, 40], [122, 122, 40]], tail: [[42, 106, 15], [22, 88, 12], [22, 62, 12], [30, 44, 7]], hindA: [[50, 120, 34], [44, 146, 19], [40, 174, 10]], hindB: [[62, 120, 32], [64, 148, 17], [62, 175, 10]], foreA: [[120, 128, 28], [122, 152, 16], [120, 175, 10]], foreB: [[126, 126, 26], [138, 150, 15], [142, 174, 10]], head: [160, 112, 6], wide: 1.12 });
export const pushing = pose({ spine: [[60, 128, 44], [86, 106, 42], [112, 86, 38]], tail: [[48, 134, 15], [28, 144, 12], [10, 138, 12], [2, 124, 7]], hindA: [[58, 136, 34], [42, 156, 18], [34, 175, 11]], hindB: [[68, 138, 32], [58, 160, 17], [56, 175, 11]], foreA: [[118, 86, 24], [142, 82, 14], [161, 76, 11]], foreB: [[116, 94, 22], [140, 100, 13], [161, 100, 10]], head: [134, 62, 8], lid: 0 });
export const loafing = pose({ spine: [[62, 148, 56], [90, 143, 62], [114, 148, 52]], tail: [[40, 160, 20], [58, 174, 15], [92, 175, 14], [116, 174, 9]], hindA: [[66, 158, 30], [80, 168, 18], [94, 172, 11]], hindB: [[70, 158, 30], [84, 168, 18], [98, 172, 11]], foreA: [[114, 158, 26], [124, 169, 16], [132, 173, 11]], foreB: [[108, 158, 26], [118, 169, 16], [126, 173, 11]], head: [128, 114, 0] });
export const rolling = pose({ spine: [[56, 158, 42], [88, 162, 42], [116, 158, 42]], tail: [[40, 164, 15], [20, 170, 13], [2, 164, 12], [-8, 150, 7]], hindA: [[58, 148, 30], [46, 128, 17], [54, 108, 11]], hindB: [[70, 148, 30], [74, 126, 16], [86, 110, 11]], foreA: [[108, 144, 26], [106, 122, 15], [96, 106, 11]], foreB: [[118, 144, 26], [128, 122, 15], [124, 104, 11]], head: [142, 150, 62], ears: 0.2 });

export const blend = (a: Pose, b: Pose, t: number): Pose => a.map((v, i) => v + (b[i] - v) * t);
/** How far one full stride carries it, in drawing units: this is what keeps the paws from sliding. */
export const reachOf = (fast: number) => 63 + (330 - 63) * fast;
/** One moment of walking (fast = 0) or galloping (fast = 1). `turn` goes from 0 to 1 once a stride. */
export function stride(turn: number, fast: number): Pose {
  const walk = stand.slice(), round = turn * Math.PI * 2;
  /* A cat's walk: hind, fore, other hind, other fore. A paw on the ground moves straight back at the speed of the ground, then swings forward */
  ([[HIND_A, 0], [FORE_A, 0.75], [HIND_B, 0.5], [FORE_B, 0.25]] as const).forEach(([leg, late]) => {
    const p = (((turn + late) % 1) + 1) % 1, down = p < 0.6, q = (p - 0.6) / 0.4, x = down ? 19 * (1 - p / 0.3) : -19 * Math.cos(q * Math.PI), up = down ? 0 : Math.sin(q * Math.PI) * 11;
    walk[leg + 6] += x; walk[leg + 7] -= up; walk[leg + 3] += x * 0.42 + up * (leg < FORE_A ? 0.9 : 0.5); walk[leg + 4] -= up * 0.45;
  });
  walk[1] += Math.sin(round * 2) * 1.3; walk[7] -= Math.sin(round * 2) * 1.3; walk[HEAD + 1] += Math.sin(round * 2 + 0.8) * 1.4; walk[TAIL + 9] += Math.sin(round) * 5; walk[TAIL + 6] += Math.sin(round + 0.7) * 2.5;
  if (fast <= 0) return walk;
  /* A gallop: the hind legs push while the forelegs already reach, the back bends and stretches, and all four leave the ground twice a stride */
  const tuck = (late: number) => (1 - Math.cos(round - late)) / 2, body = blend(reach, gather, tuck(0)), hind = blend(reach, gather, tuck(-0.5)), fore = blend(reach, gather, tuck(0.45)), run = body.slice();
  for (let i = HIND_A; i < FORE_A; i++) run[i] = hind[i]; for (let i = FORE_A; i < HEAD; i++) run[i] = fore[i];
  const air = Math.max(0, Math.cos(round)) * 8 + Math.max(0, -Math.cos(round)) * 3, rock = Math.sin(round) * 4.5;
  for (let i = 1; i < HEAD + 2; i += 3) run[i] += 5 - air + (i < 3 || (i >= TAIL && i < FORE_A) ? -rock : i > 5 ? rock : 0) * (i >= HIND_A && i < HEAD ? 0.4 : 1);
  return blend(walk, run, fast);
}

/** Paints a pose. `joy` closes the eyes with a smile. Seen from behind (BACK), it has no face. */
/** Something small on its head, for the kind of business somebody picked */
export type Prop = "hat" | "mirror" | "band" | "tag";
function wear(c: CanvasRenderingContext2D, what: Prop, size: number, ink: string, back: boolean) {
  c.save(); c.translate(0, -20); c.scale(size, size); c.translate(0, 20); c.strokeStyle = ink; c.lineWidth = 3.2; c.lineJoin = c.lineCap = "round"; c.fillStyle = "#fff";
  if (what === "hat") { c.beginPath(); c.moveTo(-15, -25); c.lineTo(-16, -38); c.bezierCurveTo(-36, -42, -26, -64, -11, -58); c.bezierCurveTo(-6, -72, 13, -71, 15, -58); c.bezierCurveTo(31, -62, 35, -42, 18, -38); c.lineTo(17, -25); c.quadraticCurveTo(1, -20, -15, -25); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15, -34); c.quadraticCurveTo(1, -29, 17, -34); c.stroke(); }
  else if (what === "tag") { c.beginPath(); c.moveTo(34, -33); c.lineTo(46, -25); c.stroke(); c.translate(46, -26); c.rotate(-0.3); c.scale(0.9, 0.9); c.beginPath(); c.moveTo(0, -4); c.lineTo(11, 6); c.lineTo(11, 32); c.lineTo(-11, 32); c.lineTo(-11, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(0, 7, 2.6, 0, 7); c.fill(); c.lineWidth = 3.6; c.beginPath(); c.moveTo(-5, 17); c.lineTo(5, 17); c.moveTo(-5, 24); c.lineTo(2, 24); c.stroke(); }
  else { c.lineWidth = 9; c.lineCap = "butt"; c.strokeStyle = what === "band" ? "#e2483d" : "#fff"; c.beginPath(); c.moveTo(-30, -14); c.quadraticCurveTo(1, -26, 31, -14); c.stroke(); if (what === "band") { c.lineWidth = 2.4; c.strokeStyle = "#fff"; c.stroke(); } else if (!back) { c.lineWidth = 3; c.strokeStyle = ink; c.beginPath(); c.arc(4, -27, 11, 0, 7); c.fillStyle = "#e4e9ea"; c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(4, -27, 3.2, 0, 7); c.fill(); } }
  c.restore();
}

export function paint(c: CanvasRenderingContext2D, p: Pose, joy: boolean, ink: string, prop?: Prop | null, size = 1) {
  c.fillStyle = ink;
  const limb = (from: number, count: number) => {
    const g = (i: number, k: number) => p[from + 3 * Math.max(0, Math.min(count - 1, i)) + k];
    c.beginPath();
    for (let i = 0; i < count - 1; i++) for (let s = i ? 1 : 0; s <= 12; s++) {
      const t = s / 12, v = [0, 1, 2].map((k) => 0.5 * (2 * g(i, k) + (g(i + 1, k) - g(i - 1, k)) * t + (2 * g(i - 1, k) - 5 * g(i, k) + 4 * g(i + 1, k) - g(i + 2, k)) * t * t + (3 * g(i, k) - g(i - 1, k) - 3 * g(i + 1, k) + g(i + 2, k)) * t * t * t)), r = Math.max(1, v[2]) / 2;
      c.moveTo(v[0] + r, v[1]); c.arc(v[0], v[1], r, 0, 7);
    }
    c.fill();
  };
  limb(TAIL, 4); limb(HIND_A, 3); limb(HIND_B, 3); limb(FORE_A, 3); limb(FORE_B, 3); limb(0, 3);
  /* A neck, so the head never floats */
  const [hx, hy, turn] = [p[HEAD], p[HEAD + 1], (p[HEAD + 2] * Math.PI) / 180]; c.strokeStyle = ink; c.lineCap = c.lineJoin = "round"; c.lineWidth = 30; c.beginPath(); c.moveTo(p[6], p[7]); c.lineTo(hx - 4 * p[FACE], hy + 6); c.stroke();
  c.save(); c.translate(hx, hy); c.rotate(turn);
  c.beginPath(); c.ellipse(0, 0, 33, 27, 0, 0, 7); c.fill();
  const f = p[FACE], tip = (e: number, x: number, y: number, fx: number, fy: number) => [x + (fx - x) * e, y + (fy - y) * e] as const, [ax, ay] = tip(p[EARS] + p[EAR_A], -23 - (1 - f), -40, -42, -25), [bx, by] = tip(p[EARS] + p[EAR_B], 25, -41, 42, -27);
  c.lineWidth = 6; c.beginPath(); c.moveTo(-28, -6); c.lineTo(ax, ay); c.lineTo(0, -22); c.closePath(); c.moveTo(3, -22); c.lineTo(bx, by); c.lineTo(29, -6); c.closePath(); c.fill(); c.stroke();
  if (p[BACK] < 0.5) { const lid = p[LID], look = [p[LOOK_X] * 3.5, p[LOOK_Y] * 3];
  for (const s of [-1, 1]) { const x = 5.25 * f + 12.25 * s;
    if (joy || lid < 0.14) { c.strokeStyle = "#fff"; c.lineWidth = 3.2; c.beginPath(); if (joy) { c.moveTo(x - 8, 3); c.quadraticCurveTo(x, -9, x + 8, 3); } else { c.moveTo(x - 8, 2); c.quadraticCurveTo(x, 9, x + 8, 2); } c.stroke(); continue; }
    const wide = p[WIDE], cross = p[CROSS] * 7 * (s < 0 ? 1 : -1), top = -10 * wide + 20 * wide * (1 - lid) + p[CROSS] * 5;
    c.save(); c.beginPath(); c.moveTo(x - 15, top - cross); c.lineTo(x + 15, top + cross); c.lineTo(x + 15, 20); c.lineTo(x - 15, 20); c.closePath(); c.clip();
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, 0, 10.5 * wide, 9.8 * wide, 0, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.ellipse(x + 1.6 * f + look[0], look[1], Math.min(8.6, 5.2 / wide * p[PUPIL]), Math.min(8.8, 6.6 / wide * (0.5 + p[PUPIL] / 2)), 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 1.6 * f + 2 + look[0], look[1] - 2.7, 1.9 * (0.7 + 0.3 * p[PUPIL]), 0, 7); c.fill(); c.restore();
  }
  if (p[MOUTH] > 0.06) { const m = p[MOUTH]; c.fillStyle = "#ee6076"; c.beginPath(); c.ellipse(6 * f, 15, 7.5, 8.5 * m, 0, 0, 7); c.fill(); }
  if (p[TONGUE] > 0.08) { const t = p[TONGUE]; c.fillStyle = "#ee6076"; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(6, 16, 12, 14); c.lineTo(12, 14 + 9 * t); c.quadraticCurveTo(6, 14 + 17 * t, 0, 14 + 9 * t); c.closePath(); c.fill(); } }
  if (prop && size > 0.02) wear(c, prop, size, ink, p[BACK] >= 0.5);
  c.restore();
  if (p[SWEAT] > 0.05) { c.globalAlpha = Math.min(1, p[SWEAT]); c.fillStyle = "#fff"; c.strokeStyle = ink; c.lineWidth = 2.2; for (const [x, y] of [[hx - 47, hy - 26], [hx + 48, hy - 22]]) { c.beginPath(); c.moveTo(x, y - 9); c.quadraticCurveTo(x + 8.500, y + 5, x, y + 6); c.quadraticCurveTo(x - 8.500, y + 5, x, y - 9); c.closePath(); c.fill(); c.stroke(); } c.globalAlpha = 1; }
}
