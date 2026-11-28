// The night wheel: twelve dream tiles on a slow ring, and the moonbeam arc at the top.
// Drag the wheel (or use the arrow keys) to turn it. When the three tiles under the
// moonbeam are all the same kind, they lull: they glow, drift up and fade, and three fresh
// tiles fade in. There is no fail state and no timer; the wheel only ever turns gently.

import { ARC_SLOTS, KINDS, LULL_SECONDS, SLOTS } from './config.js';
import { shuffled } from './random.js';

/** The arc covers the three slots centred on the top of the wheel. */
export function arcSlotIndices() {
  return [0, 1, SLOTS - 1];
}

export function makeWheel(random) {
  const kinds = [];
  for (const kind of KINDS) kinds.push(kind, kind, kind);
  const tiles = shuffled(kinds, random).map((kind, i) => ({
    kind,
    slot: i,
    alpha: 1,
    lift: 0,
    state: 'rest',
  }));

  return {
    angle: 0,
    spin: 0,
    dragging: false,
    tiles,
    lull: null,
    lulls: 0,

    /** Ease the wheel toward a gentle stop when nothing is dragging it. */
    update(dt, idleDrift) {
      if (this.lull) {
        this.lull.time += dt;
        const k = Math.min(1, this.lull.time / LULL_SECONDS);
        for (const tile of this.lull.tiles) {
          tile.lift = k * 90;
          tile.alpha = 1 - k;
        }
        if (k >= 1) this.finishLull();
        return;
      }
      if (!this.dragging) {
        this.angle += this.spin * dt + idleDrift * dt;
        this.spin *= 0.94;
        if (Math.abs(this.spin) < 0.001) this.spin = 0;
      }
    },

    /** The slot now sitting at the top of the wheel, under the moonbeam. */
    topSlot() {
      const step = (Math.PI * 2) / SLOTS;
      const raw = Math.round(-this.angle / step) % SLOTS;
      return (raw + SLOTS) % SLOTS;
    },

    /** The three tiles currently under the moonbeam arc. */
    arcTiles() {
      const top = this.topSlot();
      return [0, 1, SLOTS - 1].map((off) => this.tiles[(top + off) % SLOTS]);
    },

    /** True when the three arc tiles match and are at rest. */
    arcMatches() {
      if (this.lull) return false;
      const arc = this.arcTiles();
      return arc.every((t) => t.state === 'rest') && arc[0].kind === arc[1].kind && arc[1].kind === arc[2].kind;
    },

    /** Begin a lull for the three matching arc tiles. Returns the matched kind. */
    startLull() {
      const arc = this.arcTiles();
      for (const tile of arc) tile.state = 'lulling';
      this.lull = { tiles: arc, time: 0, kind: arc[0].kind };
      return arc[0].kind;
    },

    /** The lull is over: three fresh tiles, kinds drawn anew, fade into the emptied slots. */
    finishLull() {
      for (const tile of this.lull.tiles) {
        tile.state = 'entering';
        tile.alpha = 0;
        tile.lift = 0;
        tile.kind = KINDS[Math.floor(Math.random() * KINDS.length)];
      }
      this.lull = null;
      this.lulls += 1;
    },

    /** Fading-in tiles brighten gently. */
    settle(dt) {
      for (const tile of this.tiles) {
        if (tile.state === 'entering') {
          tile.alpha = Math.min(1, tile.alpha + dt * 0.8);
          if (tile.alpha >= 1) tile.state = 'rest';
        }
      }
    },

    /** Arrange the wheel so the arc already holds three matching tiles (screenshots only). */
    forceMatch(kind) {
      const top = this.topSlot();
      for (const off of [0, 1, SLOTS - 1]) {
        const tile = this.tiles[(top + off) % SLOTS];
        tile.kind = kind;
        tile.state = 'rest';
        tile.alpha = 1;
        tile.lift = 0;
      }
      this.lull = null;
    },
  };
}
