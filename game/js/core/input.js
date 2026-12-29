// One input model for keyboard and mouse, gamepad and touch. Everything maps to named actions.
const KEYS = {
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'camL', ArrowRight: 'camR',
  KeyJ: 'attack', KeyK: 'heavy', Space: 'dodge', KeyL: 'guard', KeyE: 'interact', Enter: 'confirm',
  Digit1: 'art1', Digit2: 'art2', Digit3: 'burst', Digit4: 'item', KeyR: 'rewind', KeyF: 'age', KeyC: 'contradict',
  KeyQ: 'focus', Tab: 'switch', Escape: 'menu', KeyM: 'menu', KeyV: 'radio', ShiftLeft: 'run', ShiftRight: 'run', KeyB: 'bank',
};
const PAD = { 0: 'dodge', 1: 'interact', 2: 'attack', 3: 'heavy', 4: 'art1', 5: 'guard', 6: 'focus', 7: 'art2', 8: 'radio', 9: 'menu', 12: 'burst', 13: 'item', 14: 'rewind', 15: 'switch', 10: 'run', 11: 'age' };

export const I = {
  down: new Set(), edge: new Set(), move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, touch: false, padActive: false,
  pressed(a) { return this.edge.has(a); },
  held(a) { return this.down.has(a); },
  fire(a) { this.edge.add(a); this.down.add(a); setTimeout(() => this.down.delete(a), 120); },
  tap: null, // a quick touch or click on the world itself: { x, y } on the screen
  endFrame() { this.edge.clear(); this.tap = null; this.look.x = 0; this.look.y = 0; this.look.wheel = 0; },
  enabled: true,
};

let stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, lookTouch = { id: null, x: 0, y: 0 }, drag = { on: false, x: 0, y: 0, moved: 0 };

let lastTouch = -9999; // phones follow a touch with a pretend mouse click
export function initInput(canvas) {
  addEventListener('keydown', e => {
    const a = KEYS[e.code]; if (!a) return;
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!I.down.has(a)) I.edge.add(a); I.down.add(a); I.touch = false; document.body.classList.remove('touch');
  });
  addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) I.down.delete(a); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousedown', e => {
    if (e.button === 0) { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; }
    if (e.button === 2) { I.edge.add('guard'); I.down.add('guard'); }
  });
  addEventListener('mouseup', e => {
    if (e.button === 0 && drag.on) { drag.on = false; if (drag.moved < 6) { I.edge.add('click'); if (performance.now() - lastTouch > 800) I.tap = { x: e.clientX, y: e.clientY }; } }
    if (e.button === 2) I.down.delete('guard');
  });
  addEventListener('mousemove', e => {
    if (drag.on) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); I.look.x += dx; I.look.y += dy; drag.x = e.clientX; drag.y = e.clientY; }
  });
  // wheel or two fingers on a trackpad: up and down zooms, sideways turns the camera, pinch zooms
  canvas.addEventListener('wheel', e => {
    e.preventDefault(); const u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1, dx = e.deltaX * u, dy = e.deltaY * u; // also stops a sideways swipe leaving the page
    if (e.ctrlKey) I.look.wheel = (I.look.wheel || 0) + Math.max(-1, Math.min(1, dy / 12));
    else if (Math.abs(dx) > Math.abs(dy)) I.look.x -= dx * 0.6;
    else I.look.wheel = (I.look.wheel || 0) + Math.max(-1, Math.min(1, dy / 100));
  }, { passive: false });

  // touch: a floating stick that appears under the left thumb, plus right-side drag to look
  const zone = document.getElementById('stick-zone'), st = document.getElementById('stick'), knob = document.getElementById('stick-knob'), REACH = 40, DEAD = 4;
  const touchOn = () => { if (I.touch) return; I.touch = true; document.body.classList.add('touch'); document.getElementById('touch').classList.remove('hidden'); };
  if (matchMedia('(pointer:coarse)').matches) touchOn();
  addEventListener('touchstart', touchOn, { passive: true, capture: true });
  const letGo = () => { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; st.style.left = st.style.top = ''; zone.classList.remove('on'); };
  const place = () => { const r = zone.getBoundingClientRect(); st.style.left = stick.ox - r.left + 'px'; st.style.top = stick.oy - r.top + 'px'; };
  const push = t => {
    let dx = t.clientX - stick.ox, dy = t.clientY - stick.oy, m = Math.hypot(dx, dy);
    if (m > REACH) { const over = 1 - REACH / m; stick.ox += dx * over; stick.oy += dy * over; dx -= dx * over; dy -= dy * over; m = REACH; place(); } // the base trails the thumb, so turning back is instant
    const k = m <= DEAD ? 0 : (m - DEAD) / (REACH - DEAD) / m; stick.x = dx * k; stick.y = dy * k; knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  zone.addEventListener('touchstart', e => {
    e.preventDefault(); if (stick.id !== null && [...e.touches].some(t => t.identifier === stick.id && !([...e.changedTouches].includes(t)))) return;
    const t = e.changedTouches[0]; stick.id = t.identifier; stick.ox = t.clientX; stick.oy = t.clientY; stick.x = stick.y = 0;
    place(); zone.classList.add('on');
  }, { passive: false });
  addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === stick.id) push(t);
      if (t.identifier === lookTouch.id) { I.look.x += (t.clientX - lookTouch.x) * 1.4; I.look.y += (t.clientY - lookTouch.y) * 1.4; lookTouch.x = t.clientX; lookTouch.y = t.clientY; }
    }
  }, { passive: true });
  const endT = e => { for (const t of e.changedTouches) { if (t.identifier === stick.id) letGo(); if (t.identifier === lookTouch.id) lookTouch.id = null; } };
  addEventListener('touchend', endT); addEventListener('touchcancel', endT);
  const dropAll = () => { letGo(); lookTouch.id = null; for (const b of document.querySelectorAll('#tbtns .tb')) I.down.delete(b.dataset.act); };
  addEventListener('blur', dropAll); document.addEventListener('visibilitychange', () => { if (document.hidden) dropAll(); });
  // a touch the phone never told us had ended (a swipe from the edge, a notification) must not leave you walking
  addEventListener('touchstart', e => { const live = id => [...e.touches].some(t => t.identifier === id); if (stick.id !== null && !live(stick.id)) letGo(); if (lookTouch.id !== null && !live(lookTouch.id)) lookTouch.id = null; }, { passive: true, capture: true });
  canvas.addEventListener('touchstart', e => {
    for (const t of e.changedTouches) if (t.clientX > innerWidth * 0.35 && lookTouch.id === null) { lookTouch.id = t.identifier; lookTouch.x = t.clientX; lookTouch.y = t.clientY; }
  }, { passive: true });
  const taps = new Map(); // timed by when the finger moved, not when a stuttering game got round to it
  for (const el of [canvas, zone]) el.addEventListener('touchstart', e => { for (const t of e.changedTouches) taps.set(t.identifier, { x: t.clientX, y: t.clientY, at: e.timeStamp }); }, { passive: true });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) { const p = taps.get(t.identifier); if (p && Math.hypot(t.clientX - p.x, t.clientY - p.y) > 12) taps.delete(t.identifier); } }, { passive: true });
  addEventListener('touchend', e => { lastTouch = performance.now(); for (const t of e.changedTouches) { const p = taps.get(t.identifier); taps.delete(t.identifier); if (p && e.timeStamp - p.at < 300) I.tap = { x: p.x, y: p.y }; } });
  addEventListener('touchcancel', e => { for (const t of e.changedTouches) taps.delete(t.identifier); });
  document.getElementById('prompt').addEventListener('click', () => I.fire('interact')); // the label is as good as the button
  for (const b of document.querySelectorAll('#tbtns .tb')) {
    const a = b.dataset.act;
    b.addEventListener('touchstart', e => { e.preventDefault(); I.edge.add(a); I.down.add(a); }, { passive: false });
    b.addEventListener('touchend', e => { e.preventDefault(); I.down.delete(a); }, { passive: false });
    b.addEventListener('touchcancel', () => I.down.delete(a));
    b.addEventListener('click', () => I.fire(a));
  }
  addEventListener('gamepadconnected', () => { I.padActive = true; });
}

const padPrev = {};
export function pollInput() {
  // keyboard move
  let x = (I.down.has('right') ? 1 : 0) - (I.down.has('left') ? 1 : 0);
  let y = (I.down.has('down') ? 1 : 0) - (I.down.has('up') ? 1 : 0);
  if (stick.id !== null) { x = stick.x; y = stick.y; }
  if (I.down.has('camL')) I.look.x -= 6; if (I.down.has('camR')) I.look.x += 6;
  // gamepad
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    const dz = v => Math.abs(v) < 0.18 ? 0 : v;
    if (Math.abs(dz(p.axes[0])) + Math.abs(dz(p.axes[1])) > 0) { x = dz(p.axes[0]); y = dz(p.axes[1]); }
    I.look.x += dz(p.axes[2] || 0) * 9; I.look.y += dz(p.axes[3] || 0) * 6;
    p.buttons.forEach((b, i) => { const a = PAD[i]; if (!a) return; const k = p.index + ':' + i; if (b.pressed && !padPrev[k]) { I.edge.add(a); I.down.add(a); if (a === 'interact') I.edge.add('confirm'); } if (!b.pressed && padPrev[k]) I.down.delete(a); padPrev[k] = b.pressed; });
  }
  I.looking = lookTouch.id !== null;
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  I.move.x = x; I.move.y = y;
}
