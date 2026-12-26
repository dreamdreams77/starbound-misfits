// The automated player gets through the main story of every chapter, losing each fight once on the way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRETCHES } from '../game/js/dev/chapters.js';
import { openGame } from './browser.js';

const only = process.env.CHAPTER && process.env.CHAPTER.split(',');
test('playthroughs', { concurrency: +process.env.WORKERS || 2 }, async t => {
  await Promise.all(STRETCHES.filter(s => !only || only.includes(s.id)).map(s => t.test(s.label, async t => {
    const { page, errors, close } = await openGame({ hurry: true });
    try {
      await page.exposeFunction('report', line => process.env.VERBOSE && console.log(`[${s.id}] ${line}`));
      const r = await page.evaluate(async ({ id, max, chatty }) => {
        const [{ autoplay }, { begin }, { S, replay }] = await Promise.all([import('/js/dev/autoplay.js'), import('/js/dev/chapters.js'), import('/js/core/state.js')]);
        window.__G.blind = true;
        const { until } = await begin(window.__G, id), r = await autoplay(window.__G, { until, lose: true, max, chatty, say: window.report });
        const books = d => { const c = structuredClone(d); for (const x of Object.values(c.chars)) delete x.hp; return c; }; // health is kept beside the log
        return { ...r, live: books(S.d), replayed: books(replay(S.base, S.log)) };
      }, { id: s.id, max: +process.env.MAX || 240000, chatty: !!process.env.VERBOSE });
      t.diagnostic(`${r.fights} fights, ${r.losses} lost on purpose, ${r.changes} ledger entries, ${(r.ms / 1000).toFixed(0)} s`);
      assert.deepEqual(r.problems, []); assert.ok(r.reached, `got as far as ${r.area} without reaching ${s.until}. On screen: ${r.onScreen}`);
      assert.deepEqual(r.replayed, r.live, 'something changed without being written in the ledger'); assert.deepEqual(errors, []);
    } finally { await close(); }
  })));
});
