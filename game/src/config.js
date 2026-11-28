// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Lullock is a bedtime puzzle: one slow rotating wheel, no score, no timer, no fail state.

export const FIELD = { width: 1280, height: 720, centerX: 640, centerY: 385, wheelRadius: 225 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The four dream-tile kinds. Each wheel carries three of each kind, twelve tiles in all. */
export const KINDS = ['moon', 'star', 'cloud', 'drop'];

/** Slots on the wheel; the moonbeam arc at the top always covers exactly three. */
export const SLOTS = 12;
export const ARC_SLOTS = 3;

/** How many lulls it takes for the night to close in and the breathing cue to begin. */
export const LULLS_TO_SLEEP = 5;

/** Idle drift of the wheel, radians per second: barely moving, like a music box winding down. */
export const IDLE_DRIFT = 0.02;

/** Drag feel: the wheel follows the pointer with this much lag, then eases to a stop. */
export const DRAG_FOLLOW = 0.35;
export const SPIN_FRICTION = 0.94;

/** A lull (three matching tiles under the moonbeam) takes this long, in seconds. */
export const LULL_SECONDS = 2.4;

/** The breathing cue: seconds to breathe in, seconds to breathe out, breaths before good night. */
export const BREATH = { inSeconds: 4, outSeconds: 6, breaths: 3 };

/** Dusk runs 0 (evening) to 1 (night). Each lull adds one fifth of the night. */
export const DUSK_PER_LULL = 1 / LULLS_TO_SLEEP;

/** The palette, from evening to night: every colour is a pair the renderer lerps by dusk. */
export const PALETTE = {
  skyEvening: [38, 44, 74],
  skyNight: [8, 10, 22],
  groundEvening: [52, 58, 92],
  groundNight: [14, 16, 34],
  wheelEvening: [70, 76, 116],
  wheelNight: [22, 25, 48],
  textEvening: [238, 233, 220],
  textNight: [150, 152, 178],
  mutedEvening: [168, 168, 190],
  mutedNight: [96, 98, 124],
  beamEvening: [255, 226, 150],
  beamNight: [190, 178, 140],
  moon: '#f2e3b3',
  star: '#ffd9a0',
  cloud: '#b9c7e8',
  drop: '#9fd8e8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
