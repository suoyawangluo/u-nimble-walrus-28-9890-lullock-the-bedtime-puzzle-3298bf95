// The closing breathing cue: after the last lull the wheel stills and a single soft circle
// breathes with the player — slow in, slower out — for a few breaths, then good night.
// Nothing to win, nothing to press; the cue simply paces slow breaths and ends the session.

import { BREATH } from './config.js';

export function makeBreath() {
  return {
    time: 0,
    done: false,

    /** Seconds into the cue. */
    update(dt) {
      this.time += dt;
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      if (this.time >= cycle * BREATH.breaths) this.done = true;
    },

    /** 0 at the start of a breath, 1 at its fullest, back toward 0 as it lets go. */
    phase() {
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      const t = this.time % cycle;
      if (t < BREATH.inSeconds) return t / BREATH.inSeconds;
      return 1 - (t - BREATH.inSeconds) / BREATH.outSeconds;
    },

    /** True while the circle is swelling (breathe in), false while it lets go (breathe out). */
    breathingIn() {
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      return this.time % cycle < BREATH.inSeconds;
    },

    /** The breath number the player is on, starting at one. */
    breathNumber() {
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      return Math.min(BREATH.breaths, Math.floor(this.time / cycle) + 1);
    },

    /** The circle's radius factor, 0.55 at rest rising to 1 at a full breath. */
    radius() {
      return 0.55 + 0.45 * this.phase();
    },
  };
}
