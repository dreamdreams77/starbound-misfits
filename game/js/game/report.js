// Draws the Conduct Report as a picture, so it can be sent to somebody.
const W = 1080, H = 1760, INK = '#2a211a', RED = '#a32a1c', PALE = '#645440';

function wrap(g, text, x, y, w, lh) {
  let line = ''; for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; }
  g.fillText(line, x, y); return y + lh;
}
export async function drawReport(r) {
  try { await Promise.race([Promise.all(['40px "Special Elite"', '600 40px "Barlow Condensed"', '60px Limelight'].map(f => document.fonts.load(f))), new Promise(s => setTimeout(s, 2500))]); } catch { /* the fallbacks will do */ }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), type = '"Special Elite","Courier New",monospace', ui = '"Barlow Condensed","Arial Narrow",sans-serif', deco = 'Limelight,Georgia,serif';
  g.fillStyle = '#e6d9ba'; g.fillRect(0, 0, W, H);
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; // the same creases every time
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < .5 ? '90,64,30' : '255,250,230'},${R() * .07})`; g.fillRect(R() * W, R() * H, 2 + R() * 60, 1 + R() * 3); }
  const edge = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .68); edge.addColorStop(0, '#0000'); edge.addColorStop(1, '#5a3a1466'); g.fillStyle = edge; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8a5a2a3a'; g.lineWidth = 13; g.beginPath(); g.arc(905, 1330, 118, .3, 5.9); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(908, 1332, 104, 0, 7); g.stroke(); // somebody's cup
  g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2; g.strokeRect(46, 46, W - 92, H - 92);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `600 36px ${ui}`; g.fillText('DEPARTMENT OF THE DEAD  ·  AUDIT DIVISION', W / 2, 108);
  g.font = `76px ${deco}`; g.fillText(r.final ? 'Conduct Report' : 'Interim Report', W / 2, 192);
  g.textAlign = 'left'; g.font = `36px ${type}`; g.fillText('Subject: Sirius', 80, 262); g.fillText('Status: deceased', 80, 308); g.textAlign = 'right'; g.fillText('Time served:', W - 80, 262); g.fillText(r.time, W - 80, 308); g.textAlign = 'left';
  let y = 340; g.lineWidth = 2;
  for (const [what, n, says] of r.lines) {
    g.strokeStyle = '#2a211a55'; g.beginPath(); g.moveTo(80, y); g.lineTo(W - 80, y); g.stroke();
    g.fillStyle = INK; g.font = `600 46px ${ui}`; g.fillText(what, 80, y + 50); g.textAlign = 'right'; g.font = `44px ${type}`; g.fillText(String(n), W - 80, y + 52); g.textAlign = 'left';
    g.fillStyle = PALE; g.font = `33px ${type}`; g.fillText(says, 80, y + 93); y += 111;
  }
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(80, y); g.lineTo(W - 80, y); g.stroke();
  g.save(); g.translate(W / 2, y + 100); g.rotate(-.035); let size = 84; const title = r.title.toUpperCase(); do g.font = `${size -= 2}px ${deco}`; while (g.measureText(title).width > W - 260);
  const tw = g.measureText(title).width; g.strokeStyle = g.fillStyle = RED; g.globalAlpha = .88; g.lineWidth = 7; g.strokeRect(-tw / 2 - 34, -62, tw + 68, 116); g.textAlign = 'center'; g.fillText(title, 0, size * .35); g.restore();
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `38px ${type}`; const end = wrap(g, r.text, 80, y + 222, W - 160, 48);
  g.fillStyle = PALE; g.font = `33px ${type}`; g.fillText('Outcome: ' + r.outcome, 80, end + 10);
  g.textAlign = 'center'; g.fillStyle = INK; g.font = `34px ${deco}`; g.fillText('Starbound Misfits', W / 2, H - 104); g.font = `500 31px ${ui}`; g.fillText('dreamdreams77.github.io/starbound-misfits', W / 2, H - 66);
  return c;
}
const words = r => `Conduct Report. ${r.lines.map(([a, n, t]) => `${a}: ${n}. ${t}`).join(' ')} Verdict: ${r.title}. ${r.text} Outcome: ${r.outcome}`;

// puts it on the screen; resolves when it is put away
export async function showReport(r) {
  const canvas = await drawReport(r), blob = await new Promise(s => canvas.toBlob(s, 'image/png')), url = URL.createObjectURL(blob), file = new File([blob], 'starbound-misfits-report.png', { type: 'image/png' });
  const el = document.createElement('section'), before = document.activeElement; el.id = 'report'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Conduct Report');
  el.innerHTML = '<img><p class="muted" aria-live="polite"></p><div class="menu-buttons row"><button data-k="send"></button><button data-k="close">Put it away</button></div>';
  const [img, note, send, close] = [el.querySelector('img'), el.querySelector('p'), ...el.querySelectorAll('button')]; img.src = url; img.alt = words(r);
  const canShare = !!navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches; send.textContent = canShare ? 'Send it to somebody' : 'Save the picture';
  document.body.append(el); close.focus();
  return new Promise(done => {
    const save = () => { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); note.textContent = 'Saved. Nobody can prove it\'s you.'; };
    send.onclick = async () => { if (!canShare) return save(); try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') save(); } };
    const key = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); shut(); } }; // the game underneath hears nothing
    let held = true, on = true; const pad = () => { if (!on) return; const p = [...navigator.getGamepads?.() || []].some(g => g?.buttons[0]?.pressed || g?.buttons[1]?.pressed); if (p && !held) return shut(); held = p; requestAnimationFrame(pad); };
    const shut = () => { on = false; removeEventListener('keydown', key, true); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); before?.focus?.(); done(); };
    addEventListener('keydown', key, true); close.onclick = shut; pad();
  });
}
