// Pointer and keyboard input, kept gentle: drag the wheel to turn it, arrow keys nudge it,
// click to begin or begin again, M toggles sound. A drag's spin eases out on its own; the
// wheel never spins fast, because nothing in Lullock hurries.

import { FIELD } from './config.js';

export function makeInput(canvas, hooks) {
  let dragging = false;
  let lastAngle = 0;
  let lastTime = 0;
  let pointerAngle = 0;

  function angleOf(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    const x = (clientX - rect.left) * scaleX - FIELD.centerX;
    const y = (clientY - rect.top) * scaleY - FIELD.centerY;
    return Math.atan2(y, x);
  }

  function wrapDelta(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  canvas.addEventListener('pointerdown', (event) => {
    hooks.onGesture();
    dragging = true;
    pointerAngle = angleOf(event.clientX, event.clientY);
    lastAngle = pointerAngle;
    lastTime = performance.now();
    hooks.onDragStart();
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    pointerAngle = angleOf(event.clientX, event.clientY);
    const delta = wrapDelta(pointerAngle - lastAngle);
    const now = performance.now();
    const dt = Math.max(1, now - lastTime) / 1000;
    lastAngle = pointerAngle;
    lastTime = now;
    hooks.onDrag(delta, delta / dt);
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    hooks.onDragEnd();
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      hooks.onGesture();
      hooks.onNudge(event.key === 'ArrowRight' ? 1 : -1);
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    } else if (event.key === 'Enter' || event.key === ' ') {
      hooks.onGesture();
      hooks.onConfirm();
      event.preventDefault();
    }
  });
}
