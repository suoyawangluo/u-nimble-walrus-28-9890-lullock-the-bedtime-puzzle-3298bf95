// Everything Lullock draws: the evening sky that deepens into night, the drifting fireflies,
// the night wheel and its dream tiles, the moonbeam arc, and the closing breathing cue. All
// art is drawn with canvas paths — no image is loaded — in a low-contrast palette that stays
// readable as the scene dims. Colours lerp from evening to night by the dusk factor.

import { FIELD, PALETTE } from './config.js';

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function mixColor(evening, night, dusk) {
  return `rgb(${lerp(evening[0], night[0], dusk)}, ${lerp(evening[1], night[1], dusk)}, ${lerp(evening[2], night[2], dusk)})`;
}

function drawMoon(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20, 22, 44, 0.85)';
  ctx.beginPath();
  ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawCloud(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - r * 0.5, y + r * 0.15, r * 0.55, 0, Math.PI * 2);
  ctx.arc(x + r * 0.1, y - r * 0.25, r * 0.65, 0, Math.PI * 2);
  ctx.arc(x + r * 0.6, y + r * 0.15, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawDrop(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.bezierCurveTo(x + r * 0.85, y - r * 0.1, x + r * 0.7, y + r * 0.75, x, y + r * 0.75);
  ctx.bezierCurveTo(x - r * 0.7, y + r * 0.75, x - r * 0.85, y - r * 0.1, x, y - r);
  ctx.fill();
}

const TILE_DRAW = { moon: drawMoon, star: drawStar, cloud: drawCloud, drop: drawDrop };

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawTile(kind, x, y, r, alpha, glow) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    if (glow > 0) {
      ctx.shadowColor = PALETTE[kind];
      ctx.shadowBlur = 18 * glow;
    }
    TILE_DRAW[kind](ctx, x, y, r, PALETTE[kind]);
    ctx.restore();
  }

  return {
    draw(state) {
      const { dusk, wheel, fireflies, phase, breath, muted, time } = state;
      const W = FIELD.width;
      const H = FIELD.height;
      const cx = FIELD.centerX;
      const cy = FIELD.centerY;
      const R = FIELD.wheelRadius;

      ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, mixColor(PALETTE.skyEvening, PALETTE.skyNight, dusk));
      sky.addColorStop(1, mixColor(PALETTE.groundEvening, PALETTE.groundNight, dusk));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Drifting fireflies: tiny warm lights that wander and blink, slower as night deepens.
      for (const f of fireflies) {
        const twinkle = 0.35 + 0.3 * Math.sin(time * f.twinkle + f.seed);
        ctx.save();
        ctx.globalAlpha = Math.max(0.05, twinkle * (1 - dusk * 0.55));
        ctx.fillStyle = '#ffe9b0';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // The moonbeam arc: a soft lit sector at the top of the wheel.
      const beamAlpha = 0.14 + 0.1 * (1 - dusk);
      ctx.save();
      ctx.fillStyle = mixColor(PALETTE.beamEvening, PALETTE.beamNight, dusk);
      ctx.globalAlpha = beamAlpha;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R + 62, -Math.PI / 2 - 0.30, -Math.PI / 2 + 0.30);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // The wheel: a quiet ring, its hub, and the twelve dream tiles riding on it.
      ctx.save();
      ctx.strokeStyle = mixColor(PALETTE.wheelEvening, PALETTE.wheelNight, dusk);
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, R - 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const step = (Math.PI * 2) / wheel.tiles.length;
      const arcSlots = [0, 1, wheel.tiles.length - 1];
      wheel.tiles.forEach((tile, i) => {
        const angle = wheel.angle + i * step - Math.PI / 2;
        const x = cx + Math.cos(angle) * R;
        const y = cy + Math.sin(angle) * R - tile.lift;
        const inArc = arcSlots.includes((i - wheel.topSlot() + wheel.tiles.length * 2) % wheel.tiles.length);
        const glow = tile.state === 'lulling' ? 1 : inArc ? 0.35 : 0;
        ctx.save();
        ctx.globalAlpha = 0.16 + 0.5 * (1 - dusk);
        ctx.fillStyle = mixColor(PALETTE.wheelEvening, PALETTE.wheelNight, dusk);
        ctx.beginPath();
        ctx.arc(x, y, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawTile(tile.kind, x, y, 20, tile.alpha * (1 - dusk * 0.35), glow);
      });

      // The hub: a small crescent moon that never moves.
      drawMoon(ctx, cx, cy, 30, PALETTE.moon);

      const text = mixColor(PALETTE.textEvening, PALETTE.textNight, dusk);
      const mutedCol = mixColor(PALETTE.mutedEvening, PALETTE.mutedNight, dusk);
      ctx.textAlign = 'center';

      if (phase === 'title') {
        ctx.fillStyle = text;
        ctx.font = '300 60px system-ui, sans-serif';
        ctx.fillText('Lullock', cx, 88);
        ctx.fillStyle = mutedCol;
        ctx.font = '300 22px system-ui, sans-serif';
        ctx.fillText('turn the night wheel · match three dreams under the moonbeam', cx, 124);
        ctx.fillStyle = text;
        ctx.font = '300 20px system-ui, sans-serif';
        ctx.fillText('drag the wheel, or use ← → · no score, no timer, nothing to lose', cx, 668);
        ctx.fillStyle = mutedCol;
        ctx.font = '300 18px system-ui, sans-serif';
        ctx.fillText('click anywhere to begin', cx, 700 - 8);
      } else if (phase === 'play') {
        ctx.fillStyle = mutedCol;
        ctx.font = '300 19px system-ui, sans-serif';
        const left = 5 - wheel.lulls;
        ctx.fillText(
          left > 0 ? `${wheel.lulls} lull${wheel.lulls === 1 ? '' : 's'} · ${left} more and the night closes in` : 'the night is closing in…',
          cx,
          56,
        );
        if (wheel.lull) {
          ctx.fillStyle = text;
          ctx.font = '300 24px system-ui, sans-serif';
          ctx.fillText('a lull…', cx, 668);
        }
      } else if (phase === 'breath') {
        const r = 95 * breath.radius();
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = PALETTE.moon;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = PALETTE.moon;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = text;
        ctx.font = '300 30px system-ui, sans-serif';
        ctx.fillText(breath.breathingIn() ? 'breathe in…' : 'breathe out…', cx, 120);
        ctx.fillStyle = mutedCol;
        ctx.font = '300 19px system-ui, sans-serif';
        ctx.fillText(`breath ${breath.breathNumber()} of 3 · slow as you like`, cx, 668);
      } else if (phase === 'night') {
        ctx.fillStyle = text;
        ctx.font = '300 44px system-ui, sans-serif';
        ctx.fillText('Good night.', cx, 300);
        ctx.fillStyle = mutedCol;
        ctx.font = '300 20px system-ui, sans-serif';
        ctx.fillText('the wheel is still · the night is yours', cx, 344);
        ctx.fillStyle = text;
        ctx.font = '300 19px system-ui, sans-serif';
        ctx.fillText('click anywhere to begin again', cx, 668);
      }

      // The speaker: a small mark, bottom right; M silences the night too.
      ctx.fillStyle = mutedCol;
      ctx.font = '300 17px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(muted ? 'sound off · M' : 'sound on · M', W - 24, H - 18);
      ctx.textAlign = 'center';
    },
  };
}
