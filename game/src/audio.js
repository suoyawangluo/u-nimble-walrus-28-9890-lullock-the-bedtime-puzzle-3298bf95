// All of Lullock's sound, synthesized live with the Web Audio API: soft pentatonic chimes
// for a lull, a low warm drone that fades as the night deepens, and nothing else. No audio
// file is loaded; no sound plays before the player's first gesture, and M or the speaker
// button silences it. The volume follows the dusk: the quieter the night, the softer the
// sound, never a sudden jump.

/** A slow pentatonic ladder (C major pentatonic, low octave): every lull walks one step up. */
const CHIME_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function makeAudio() {
  let ctx = null;
  let master = null;
  let drone = null;
  let droneGain = null;
  let muted = false;
  let chimeStep = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 110;
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.0;
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 320;
      drone.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);
      drone.start();
      return true;
    } catch {
      return false;
    }
  }

  /** Call on the first pointer or key gesture: starts the drone, very soft. */
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') void ctx.resume();
    droneGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
  }

  /** One soft chime for a lull: two sines a fifth apart, fading over three slow seconds. */
  function chime() {
    if (!ensure() || muted) return;
    const freq = CHIME_NOTES[chimeStep % CHIME_NOTES.length];
    chimeStep += 1;
    const t = ctx.currentTime;
    for (const [f, peak] of [[freq, 0.16], [freq * 1.5, 0.07]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.0);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 3.1);
    }
  }

  /** The drone and the master both follow the dusk: quieter as the night deepens. */
  function setDusk(dusk) {
    if (!ctx || !master || !droneGain) return;
    const t = ctx.currentTime;
    const level = muted ? 0 : 0.5 * (1 - dusk * 0.75);
    master.gain.linearRampToValueAtTime(level, t + 1.5);
    droneGain.gain.linearRampToValueAtTime(0.05 * (1 - dusk), t + 1.5);
  }

  function setMuted(value) {
    muted = value;
    if (ctx && master) master.gain.linearRampToValueAtTime(value ? 0 : 0.5, ctx.currentTime + 0.4);
  }

  function isMuted() {
    return muted;
  }

  return { unlock, chime, setDusk, setMuted, isMuted };
}
