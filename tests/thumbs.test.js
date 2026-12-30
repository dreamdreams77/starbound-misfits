// The whole story on a phone: the automated player again, with nothing but its thumbs. WIDE=1 holds the phone sideways.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRETCHES } from '../game/js/dev/chapters.js';
import { openGame } from './browser.js';

const only = process.env.CHAPTER && process.env.CHAPTER.split(','), wide = !!process.env.WIDE;
// each run goes on until the next chapter's first place, so the joins between chapters get played as well
const runs = [{ id: 'new', label: '1: from New game', until: 'undercroft' }, ...STRETCHES.map((s, i) => ({ id: s.id, label: s.label, until: STRETCHES[i + 1]?.area || s.until }))];
test('on a phone', { concurrency: +process.env.WORKERS || 2 }, async t => {
  await Promise.all(runs.filter(s => !only || only.includes(s.id)).map(s => t.test(s.label, async t => {
    const { page, errors, close } = await openGame({ hurry: true, warp: +process.env.WARP || 8, width: wide ? 667 : 360, height: wide ? 330 : 640 });
    try {
      await page.exposeFunction('report', line => process.env.VERBOSE && console.log(`[${s.id}] ${line}`));
      const run = page.evaluate(async ({ s, max, chatty }) => {
        const [{ autoplay }, { begin }, { makeThumbs }] = await Promise.all([import('/js/dev/autoplay.js'), import('/js/dev/chapters.js'), import('/js/dev/thumbs.js')]), G = window.__G;
        document.body.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [], changedTouches: [] })); G.blind = true; const early = [];
        if (s.id === 'new') { await makeThumbs(G, (k, w) => early.push(k + ': ' + w)).tap(document.getElementById('btn-new'), 'New game'); while (G.mode === 'title') await new Promise(r => setTimeout(r, 50)); } else await begin(G, s.id);
        const r = await autoplay(G, { mode: 'thumbs', until: s.until, max, chatty, guided: s.id === 'ch1', say: window.report }); r.problems.unshift(...early); return r;
      }, { s, max: (+process.env.MAX || 2400000), chatty: !!process.env.VERBOSE });
      const r = await run; if (process.env.SHOTS) { await page.evaluate(() => { window.__G.blind = false; }); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.SHOTS}/t_${s.id}.png` }); }
      t.diagnostic(`${r.fights} fights in ${r.area}, ${(r.ms / 60000).toFixed(1)} minutes of play; pressed ${Object.entries(r.pressed).filter(([k]) => /^fight/.test(k)).map(([k, n]) => k.slice(7) + ' ' + n).join(', ')}`);
      assert.deepEqual(r.problems, []); assert.ok(r.reached, `got as far as ${r.area} without reaching ${s.until}. On screen: ${r.onScreen}`); assert.deepEqual(errors, []);
    } finally { await close(); }
  })));
});
