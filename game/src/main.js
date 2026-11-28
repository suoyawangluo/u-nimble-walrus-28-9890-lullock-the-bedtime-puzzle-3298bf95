// Lullock's session: title, one slow rotating puzzle, the breathing cue, good night.
// A session is one wheel that gradually dims and quiets: each lull (three matching dreams
// under the moonbeam) deepens the dusk by a fifth, and after five lulls the wheel stills
// and the breathing cue closes the night. No score, no timer, no fail state. The loop runs
// on a fixed step; the wheel turns at a gentle pace whatever the display's rate.
// Screenshots: ?shot=start|mid|lull|end (with ?seed=N) puts the session straight into a
// deterministic moment, so the maker's pictures are real renders of the game's own code.

import { BREATH, DUSK_PER_LULL, FIELD, IDLE_DRIFT, LULLS_TO_SLEEP, STEP } from './config.js';
import { makeRandom } from './random.js';
import { makeAudio } from './audio.js';
import { makeWheel } from './wheel.js';
import { makeBreath } from './breath.js';
import { makeRenderer } from './render.js';
import { makeInput } from './input.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const status = document.getElementById('status');

const random = makeRandom(seed);
const audio = makeAudio();
const wheel = makeWheel(random);
const breath = makeBreath();
const renderer = makeRenderer(canvas);

const state = {
  phase: 'title',
  dusk: 0,
  time: 0,
  fireflies: [],
  muted: false,
  moved: 0,
};

for (let i = 0; i < 26; i++) {
  state.fireflies.push({
    x: random() * FIELD.width,
    y: random() * FIELD.height * 0.75,
    r: 1.2 + random() * 2.2,
    seed: random() * Math.PI * 2,
    twinkle: 0.6 + random() * 1.2,
    drift: 4 + random() * 8,
  });
}

function say(text) {
  status.textContent = text;
}

function beginPlay() {
  state.phase = 'play';
  say('Lullock: turn the wheel, match three dreams under the moonbeam.');
}

function beginAgain() {
  const fresh = makeWheel(makeRandom(seed));
  wheel.tiles = fresh.tiles;
  wheel.angle = 0;
  wheel.spin = 0;
  wheel.lull = null;
  wheel.lulls = 0;
  breath.time = 0;
  breath.done = false;
  state.dusk = 0;
  state.phase = 'play';
  audio.setDusk(0);
  say('Lullock: turn the wheel, match three dreams under the moonbeam.');
}

function onTap() {
  if (state.phase === 'title') beginPlay();
  else if (state.phase === 'night') beginAgain();
}

const input = makeInput(canvas, {
  onGesture() {
    audio.unlock();
  },
  onDragStart() {
    state.moved = 0;
    wheel.dragging = true;
  },
  onDrag(delta, velocity) {
    state.moved += Math.abs(delta);
    wheel.angle += delta;
    wheel.spin = velocity * 0.25;
  },
  onDragEnd() {
    wheel.dragging = false;
    if (state.moved < 0.05) onTap();
  },
  onNudge(direction) {
    wheel.spin += direction * 0.55;
  },
  onMute() {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
  },
  onConfirm() {
    onTap();
  },
});
void input;

/** Screenshot moments: deterministic states, so the pictures are real renders of the game. */
function applyShot() {
  if (shot === 'start') {
    state.phase = 'title';
    state.dusk = 0;
  } else if (shot === 'mid') {
    state.phase = 'play';
    wheel.lulls = 2;
    state.dusk = 0.4;
    wheel.angle = 0.35;
    audio.setDusk(0.4);
  } else if (shot === 'lull') {
    state.phase = 'play';
    wheel.lulls = 2;
    state.dusk = 0.4;
    wheel.angle = 0.35;
    wheel.forceMatch('star');
    wheel.startLull();
    wheel.lull.time = 1.1;
    audio.setDusk(0.4);
  } else if (shot === 'end') {
    state.phase = 'breath';
    wheel.lulls = LULLS_TO_SLEEP;
    state.dusk = 1;
    breath.time = BREATH.inSeconds * 0.55;
    audio.setDusk(1);
  }
}
applyShot();

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    step(STEP);
  }
  renderer.draw({
    dusk: state.dusk,
    wheel,
    fireflies: state.fireflies,
    phase: state.phase,
    breath,
    muted: state.muted,
    time: state.time,
  });
  requestAnimationFrame(frame);
}

function step(dt) {
  state.time += dt;
  for (const f of state.fireflies) {
    f.x += Math.sin(state.time * 0.1 + f.seed) * f.drift * dt;
    f.y += Math.cos(state.time * 0.07 + f.seed) * f.drift * 0.5 * dt;
  }
  if (state.phase === 'play') {
    wheel.update(dt, IDLE_DRIFT);
    wheel.settle(dt);
    if (!wheel.lull && wheel.arcMatches() && Math.abs(wheel.spin) < 0.6) {
      wheel.startLull();
      audio.chime();
      state.dusk = Math.min(1, state.dusk + DUSK_PER_LULL);
      audio.setDusk(state.dusk);
      say('A lull… the night deepens a little.');
    }
    if (wheel.lulls >= LULLS_TO_SLEEP && !wheel.lull) {
      state.phase = 'breath';
      say('The wheel is still. Breathe in… breathe out…');
    }
  } else if (state.phase === 'breath') {
    breath.update(dt);
    if (breath.done) {
      state.phase = 'night';
      say('Good night. Click anywhere to begin again.');
    }
  }
}

say('Lullock: a bedtime puzzle. Click anywhere to begin.');
requestAnimationFrame(frame);
