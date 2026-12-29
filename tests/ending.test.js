// The very end: the last choice, the dossiers, the Conduct Report, and the report waiting on the title screen afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';

test('the ending hands over a Conduct Report, and the title screen keeps it', { timeout: 110000 }, async () => {
  const { page, errors, close } = await openGame({ hurry: true });
  try {
    await page.evaluate(async () => {
      const G = window.__G, { S, PLACES, play } = G.dbg, { DLG } = await import('/js/data/dialogue.js');
      S.reset(0); PLACES.compiling_hall.triggers.length = 0; G.dbg.enter('compiling_hall', 'start'); await new Promise(r => setTimeout(r, 200));
      for (const k of ['ret_boot', 'done_boot', 'fee_map', 'done_map', 'st_nihal']) S.setFlag(k, true);
      DLG.t_end = [{ fx: [['call', 'finale']] }]; play('t_end');
    });
    for (let i = 0; i < 1200 && !await page.$('#report'); i++) {
      await page.evaluate(() => { const c = document.querySelector('#dlg-choices button'); if (c) c.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })); else document.getElementById('dialogue').click(); });
      await page.waitForTimeout(50);
    }
    const says = () => page.getAttribute('#report img', 'alt'), first = await says();
    assert.match(first, /Items returned: 1 of 14/); assert.match(first, /Owners charged: 1\./); assert.match(first, /Outcome: Told everybody everything/);
    await page.evaluate(() => { window.OLD = true; document.querySelector('#report [data-k=close]').click(); });
    await page.waitForFunction(() => !window.OLD && window.__G?.dbg && /open/.test(document.getElementById('load-progress').textContent), null, { timeout: 30000 });
    await page.evaluate(() => document.getElementById('btn-report').click()); await page.waitForSelector('#report img', { timeout: 10000 });
    assert.equal(await says(), first); assert.deepEqual(errors, []);
  } finally { await close(); }
});
