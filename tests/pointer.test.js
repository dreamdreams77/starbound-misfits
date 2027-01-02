// Chapters 2 to 10 by somebody who goes where the pointer points and nowhere else, and does nothing it has not led them to.
// (Chapter 1 is done the same way, by touch, in thumbs.test.js, because it is the one people start with.)
// PICK=1 gives the second answer to every question instead of the first, so nobody is led in circles for saying no.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRETCHES } from '../game/js/dev/chapters.js';
import { openGame } from './browser.js';

const only = process.env.CHAPTER && process.env.CHAPTER.split(',');
test('following the pointer', { concurrency: +process.env.WORKERS || 2 }, async t => {
  await Promise.all(STRETCHES.slice(1).map((s, i) => ({ ...s, until: STRETCHES[i + 2]?.area || s.until })).filter(s => !only || only.includes(s.id)).map(s => t.test(s.label, async () => {
    const { page, errors, close } = await openGame({ hurry: true });
    try {
      await page.exposeFunction('report', line => process.env.VERBOSE && console.log(`[${s.id}] ${line}`));
      const r = await page.evaluate(async ({ s, chatty, pick }) => { const [{ autoplay }, { begin }] = await Promise.all([import('/js/dev/autoplay.js'), import('/js/dev/chapters.js')]), G = window.__G; await begin(G, s.id); G.blind = true; return autoplay(G, { until: s.until, strict: true, max: 90000, chatty, pick, say: window.report }); }, { s, chatty: !!process.env.VERBOSE, pick: +process.env.PICK || 0 });
      assert.deepEqual(r.problems, []); assert.ok(r.reached, `got as far as ${r.area}. On screen: ${r.onScreen}`); assert.deepEqual(errors, []);
    } finally { await close(); }
  })));
});

test('the train comes back for you: Deneb, Penumbra and Kiln, from halfway through the story', async () => {
  const { page, errors, close } = await openGame({ hurry: true });
  try {
    const out = await page.evaluate(async () => {
      const G = window.__G, D = G.dbg, { begin } = await import('/js/dev/chapters.js'), { heading } = await import('/js/data/guide.js'), { flood } = await import('/js/dev/autoplay.js'), out = {}, wait = f => new Promise(async (r, j) => { for (let i = 0; i < 3000; i++) { if (f()) return r(); const d = document.getElementById('dialogue'), b = [...document.querySelectorAll('#dlg-choices button')]; if (b.length) (b.find(x => x.textContent.includes('Deleted Library')) || b[0]).dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })); else if (!d.classList.contains('hidden')) d.click(); await new Promise(q => requestAnimationFrame(q)); } j(Error('stuck in ' + G.areaId)); });
      await begin(G, 'ch6'); D.S.setFlag('l_arrived');
      for (const a of ['concourse', 'penumbra_market', 'kiln_yard']) {
        D.S.setFlag('visited_' + a); for (const p of Object.values(D.PLACES)) p.triggers.length = 0; D.enter(a, 'start'); await wait(() => !G.busy && G.mode === 'explore');
        const h = heading(a, D.PLACES, D.cond, G.leader.pos, []), train = D.PLACES[a].items.find(i => i.id === 'long_exposure'), c = flood(G).filter(c => Math.abs(c.y - (train.y || 0)) < 1.4).sort((p, q) => Math.hypot(p.x - train.x, p.z - train.z) - Math.hypot(q.x - train.x, q.z - train.z))[0];
        D.moveParty({ x: c.x, y: c.y, z: c.z }); await new Promise(r => setTimeout(r, 300)); const near = D.nearby(); if (near?.it?.id === 'long_exposure') { D.act(near); await wait(() => G.areaId === 'deleted_library' && !G.busy); }
        out[a] = [h?.x === train.x && h?.z === train.z, near?.it?.id, G.areaId];
      } return out;
    });
    for (const a in out) assert.deepEqual(out[a], [true, 'long_exposure', 'deleted_library'], a); assert.deepEqual(errors, []);
  } finally { await close(); }
});
