// The Auditor's view: opens three ways, tells the truth about the ledger, and cannot touch a save. SHOTS=dir keeps pictures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';

const saves = page => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.endsWith('-opt')).sort()));
const settle = page => page.waitForFunction(() => window.__G.mode === 'explore' && !window.__G.busy, null, { timeout: 30000 });

for (const [name, width, height] of [['phone', 360, 667], ['desktop', 1280, 720]]) test(name, async () => {
  const { page, errors, close } = await openGame({ width, height });
  const shot = async n => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}-${n}.png` });
  const shown = () => page.evaluate(() => !!document.querySelector('#audit:not(.hidden)'));
  const tab = t => page.click(`[data-tab=${t}]`);
  try {
    // A real save, with somebody hurt.
    await page.evaluate(async () => {
      const { begin } = await import('/js/dev/chapters.js'), G = window.__G, { S } = G.dbg;
      G.wake(); await begin(G, 'ch2'); S.setFlag('p_arrived', true, 'test'); S.setFlag('trig_p_arrive_t', true, 'test'); for (let i = 0; i < 30; i++) S.earn('scrip', 1, 'found on the floor');
      G.busy = false;
    });
    await settle(page);
    const hp = await page.evaluate(() => { const G = window.__G; G.dbg.S.d.chars.sirius.hp = 41; G.dbg.keep(true); return G.dbg.S.d.chars.sirius.hp; });
    assert.ok((await saves(page)).length > 50, 'the test game was not saved');

    if (name === 'phone') await page.evaluate(() => { const h = document.querySelector('.title-inner h1'); for (let i = 0; i < 7; i++) h.click(); }); else await page.keyboard.press('Backquote');
    await page.waitForSelector('#audit:not(.hidden)'); await page.waitForTimeout(900); await page.click('#au-check');
    assert.match(await page.textContent('#au-balance'), /Books balance/); await shot('ledger');
    assert.equal(await page.evaluate(() => !!window.__G.dbg.S.sandbox), false, 'looking should not start an audit');

    await tab('world'); for (const l of ['walls', 'triggers', 'reach']) await page.check(`[data-layer=${l}]`);
    await page.waitForTimeout(900); assert.match(await page.textContent('#au-world'), /penumbra_market/); await shot('world');

    await tab('ledger'); const n = await page.evaluate(() => window.__G.dbg.S.log.length);
    await page.evaluate(() => { const w = document.getElementById('au-wind'); w.value = w.max - 20; w.oninput(); }); await shot('wound');
    await page.click('#au-go'); await page.waitForTimeout(500);
    const after = await page.evaluate(() => ({ log: window.__G.dbg.S.log.length, sandbox: window.__G.dbg.S.sandbox, max: +document.getElementById('au-wind').max }));
    assert.ok(after.log < n && after.sandbox && after.max === n, 'winding back: ' + JSON.stringify(after) + ' from ' + n);
    // Starting an audit writes down the player's real place once, whole; after that nothing gets through.
    const kept = await saves(page), slots = JSON.parse(JSON.parse(kept).find(([k]) => k === 'starbound-misfits-ledger-v1')[1]), longest = Math.max(...Object.values(slots).map(s => s.log.length));
    assert.equal(longest, n, 'the save should hold the whole ledger, not the wound-back one');
    await page.evaluate(() => window.__G.dbg.keep(true)); assert.equal(await saves(page), kept, 'an audit wrote to a save');

    await settle(page); await tab('play'); await page.selectOption('#au-from', 'ch6'); const from = await page.evaluate(() => window.__G.areaId);
    await page.click('#au-run'); await page.waitForSelector('#au-says li', { timeout: 30000 }); // it reads the opening, then walks off by itself
    const stood = await page.evaluate(() => { const G = window.__G; G.dbg.S.setFlag('l_arrived', true, 'test'); return G.leader.pos.toArray(); });
    await page.waitForFunction(([x, , z]) => { const G = window.__G, d = document.getElementById('dialogue'); if (!d.classList.contains('hidden')) d.click(); return Math.hypot(G.leader.pos.x - x, G.leader.pos.z - z) > 1.5; }, stood, { timeout: 45000, polling: 200 });
    await shot('play');
    assert.notEqual(await page.evaluate(() => window.__G.areaId), from);
    await page.click('#au-run'); await page.waitForTimeout(400); assert.equal(await page.evaluate(() => window.__G.simMove), null); assert.equal(await page.textContent('#au-run'), 'Let it play');
    await page.click('#au-close'); assert.equal(await shown(), false); await page.waitForTimeout(300); await shot('closed'); await page.click('#audit-open'); assert.equal(await shown(), true);

    await Promise.all([page.waitForEvent('load'), page.click('#au-leave')]); await page.waitForFunction(() => /open/.test(document.getElementById('load-progress')?.textContent), null, { timeout: 60000 });
    assert.equal(await saves(page), kept, 'leaving the audit changed a save');
    await page.click('#btn-continue'); await page.click('#ledger-slots button:not(:disabled)');
    await page.waitForFunction(() => window.__G.mode !== 'title' && window.__G.areaId, null, { timeout: 30000 });
    assert.equal(await page.evaluate(() => window.__G.dbg.S.d.chars.sirius.hp), hp, 'health should survive saving and loading');
    assert.deepEqual(errors, []);
  } finally { await close(); }
});

test('?audit opens it on the title screen', async () => {
  const { page, errors, close } = await openGame({ query: '?audit' });
  try { await page.waitForSelector('#audit:not(.hidden)', { timeout: 20000 }); assert.deepEqual(errors, []); } finally { await close(); }
});
