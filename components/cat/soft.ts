import { BACK, EARS, EAR_A, EAR_B, FACE, FORE_A, HEAD, HEAD_TURN, HEAD_Y, HIND_A, LID, LOOK_X, LOOK_Y, TAIL, type Pose } from "./art";

/* The living body. Every part follows its pose like a weight on a spring, each with its own speed: head first, body after, tail last.
   So nothing starts or stops dead: it leans into a run, swings round in a turn, sinks into a landing, and the tail is never quite still. */
const TURN = 0.32, clamp = (v: number, most: number) => Math.min(most, Math.max(-most, v));

export class Soft {
  p: Pose; private v: number[]; private from = [0, 0, 0, 0];
  /** Seconds since it last turned round */
  turning = 9;
  constructor(pose: Pose) { this.p = pose.slice(); this.v = pose.map(() => 0); }

  /** Faces the other way: the same shape, now seen from the other side. The springs swing it round. */
  turn() {
    const { p, v } = this;
    for (let i = 0; i <= HEAD; i += 3) { p[i] = 192 - p[i]; v[i] = -v[i]; }
    for (const i of [HEAD_TURN, FACE, LOOK_X]) { p[i] = -p[i]; v[i] = -v[i]; }
    [p[EAR_A], p[EAR_B]] = [p[EAR_B], p[EAR_A]];
    for (let q = 1; q < 4; q++) { const i = TAIL + q * 3; this.from[q] = Math.atan2(p[i] - p[i - 3], p[i - 2] - p[i + 1]); }
    this.turning = 0;
  }

  /** `quick` is how fast it wants to be in the pose; ax and ay are how hard it is being pulled along, in drawing units. */
  step(to: Pose, time: number, quick: number, ax: number, ay: number) {
    const { p, v } = this, n = Math.max(2, Math.ceil(time * 180)), dt = time / n, round = (this.turning += time) < 0.5;
    const go = (i: number, goal: number, w: number, z: number, push = 0) => { v[i] += ((goal - p[i]) * w * w - 2 * z * w * v[i] + push) * dt; p[i] += v[i] * dt; };
    for (let k = 0; k < n; k++) {
      /* Back, middle, chest: the front leads */
      for (let i = 0; i < TAIL; i++) { const y = i % 3 === 1, w = quick * (i > 5 ? 1.5 : i > 2 ? 1.25 : 1.05) * (round ? 0.8 : 1); go(i, to[i], w, i % 3 === 2 ? 0.8 : y ? 0.5 : 0.66, y ? -ay * 0.02 : i % 3 ? 0 : -ax * 0.03); }
      /* Paws are quick and never wobble, or they would slide on the ground */
      for (let i = HIND_A; i < HEAD; i++) { const paw = (((i - HIND_A) / 3) | 0) % 3 === 2; go(i, to[i], quick * (paw ? 2.4 : 1.7) * (round ? (i >= FORE_A ? 0.62 : 0.5) : 1), paw ? 0.95 : 0.72); }
      go(HEAD, to[HEAD], quick * 1.7, round ? 0.75 : 0.52, -ax * 0.05); go(HEAD_Y, to[HEAD_Y], quick * 1.35, 0.42, -ay * 0.05); go(HEAD_TURN, to[HEAD_TURN], Math.max(13, quick), 0.42);
      this.tail(to, dt, ax, ay, go);
      for (let i = EARS; i < to.length; i++) if (i === BACK) p[i] = to[i]; else if (i === EAR_A || i === EAR_B) go(i, to[i], 38, 0.4); else if (i === LOOK_X || i === LOOK_Y) go(i, to[i], 48, 0.9); else if (i === FACE) go(i, to[i], 17, 0.7); else go(i, to[i], i === LID ? 40 : 20, 0.9);
    }
  }

  /** The tail hangs on the body and each piece only knows the one before it. It bends, but it does not stretch or fold. */
  private tail(to: Pose, dt: number, ax: number, ay: number, go: (i: number, goal: number, w: number, z: number, push?: number) => void) {
    const { p, v } = this; go(TAIL, p[0] + to[TAIL] - to[0], 26, 0.7); go(TAIL + 1, p[1] + to[TAIL + 1] - to[1], 26, 0.7);
    for (let i = TAIL + 2; i < HIND_A; i += 3) go(i, to[i], 18, 0.8);
    for (let q = 1; q < 4; q++) {
      const i = TAIL + q * 3, tx = to[i] - to[i - 3], ty = to[i + 1] - to[i - 2], long = Math.hypot(tx, ty), since = this.turning - 0.035 * (q - 1); let nx: number, ny: number;
      if (since < TURN) {
        /* Turning round it always comes over the back, never through the legs. Angles count from straight up, so the way round is up. */
        const e = Math.max(0, since) / TURN, a = this.from[q] + (Math.atan2(tx, -ty) - this.from[q]) * e * e * (3 - 2 * e); nx = p[i - 3] + Math.sin(a) * long; ny = p[i - 2] - Math.cos(a) * long; v[i] = clamp((nx - p[i]) / dt, 500); v[i + 1] = clamp((ny - p[i + 1]) / dt, 500);
      } else {
        const w = [0, 17, 13.5, 11.5][q], z = [0, 0.6, 0.5, 0.45][q]; go(i, p[i - 3] + tx, w, z, -ax * 0.05 * q); go(i + 1, p[i - 2] + ty, w, z, -ay * 0.045 * q);
        const ux = p[i] - p[i - 3], uy = p[i + 1] - p[i - 2], b = q > 1 ? Math.atan2(p[i - 2] - p[i - 5], p[i - 3] - p[i - 6]) : Math.atan2(p[TAIL + 1] - p[4], p[TAIL] - p[3]), a = Math.atan2(uy, ux), bend = b + clamp(Math.atan2(Math.sin(a - b), Math.cos(a - b)), q > 1 ? 1.05 : 1.7), d = Math.min(long * 1.06, Math.max(long * 0.9, Math.hypot(ux, uy)));
        nx = p[i - 3] + Math.cos(bend) * d; ny = p[i - 2] + Math.sin(bend) * d; v[i] = clamp(v[i] + ((nx - p[i]) / dt) * 0.12, 900); v[i + 1] = clamp(v[i + 1] + ((ny - p[i + 1]) / dt) * 0.12, 900);
      }
      p[i] = nx; p[i + 1] = ny;
    }
  }
}
