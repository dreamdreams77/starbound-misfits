// The first ten minutes, on a phone, the way a stranger meets them.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';
let { page, errors, close } = await openGame({ width: 360, height: 667 }); after(() => close());
const shot = n => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
const shown = id => page.evaluate(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return !e.classList.contains('hidden') && r.width > 0; }, id);
const text = id => page.evaluate(id => document.getElementById(id).textContent, id);
const click = sel => page.evaluate(sel => document.querySelector(sel).click(), sel);
const free = () => page.waitForFunction(() => !window.__G.busy && window.__G.mode === 'explore', null, { timeout: 20000 });
const talking = () => page.waitForFunction(() => !document.getElementById('dialogue').classList.contains('hidden'), null, { timeout: 20000 });
const move = (x, z) => page.evaluate(([x, z]) => window.__G.dbg.moveParty({ x, y: 0, z }), [x, z]);
const touch = () => page.evaluate(() => { document.body.classList.add('touch'); const z = document.getElementById('stick-zone'), t = new Touch({ identifier: 5, target: z, clientX: 5, clientY: 300 }); for (const e of ['touchstart', 'touchend']) z.dispatchEvent(new TouchEvent(e, { bubbles: true, cancelable: true, changedTouches: [t], touches: [] })); });
const boxes = () => page.evaluate(() => ['objective', 'aside', 'toasts', 'chapter-tag', 'radio-btn'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return { id, l: r.left, t: r.top, r: r.right, b: r.bottom, on: r.width > 4 && r.height > 4 && !document.getElementById(id).classList.contains('hidden') }; }).filter(b => b.on));
const apart = async () => { const b = await boxes(); for (const p of b) for (const q of b) if (p.id < q.id) assert.ok(p.l >= q.r - 1 || q.l >= p.r - 1 || p.t >= q.b - 1 || q.t >= p.b - 1, `${p.id} is on top of ${q.id}`); return b.map(x => x.id); };

test('a stranger is offered a new game and is in a fight within a dozen lines', async () => {
  await touch(); assert.ok(!(await shown('btn-continue')), 'nothing to open yet'); await shot('h0');
  await click('#btn-new'); await talking(); await shot('h1'); let taps = 0;
  while (await page.evaluate(() => window.__G.mode !== 'combat') && taps < 60) { if (await shown('dialogue')) { await click('#dialogue'); taps++; } await page.waitForTimeout(40); }
  assert.ok(taps <= 28, `${taps} taps before anything happens`);
  await page.waitForTimeout(1500); await shot('h2');
  const bar = await page.evaluate(() => [...document.querySelectorAll('#actionbar .ab')].filter(b => b.getBoundingClientRect().width && !['attack', 'heavy', 'dodge'].includes(b.dataset.a)).map(b => ({ a: b.dataset.a, cut: b.scrollWidth > b.clientWidth + 1 })));
  assert.deepEqual(bar.map(b => b.a), ['art1', 'art2', 'burst', 'item']); assert.ok(!bar.some(b => b.cut), 'a label is cut off');
  assert.ok(!(await shown('heat'))); assert.equal(await page.evaluate(() => document.querySelector('.tb[data-act=switch]').getBoundingClientRect().width), 0);
});

test('Skip goes to the next choice, or the end, and still hands everything over', async () => {
  assert.deepEqual(errors, []); await close(); ({ page, errors, close } = await openGame({ width: 360, height: 667 })); await touch(); // a clean page, not halfway through a fight
  await page.evaluate(() => { const { S, enter } = window.__G.dbg; S.reset(0); S.sandbox = true; S.setFlag('tut_combat'); S.setFlag('van_open'); S.setFlag('con_started'); S.setFlag('trig_t_algol_note'); enter('concourse', 'start'); });
  await free(); await page.evaluate(() => { window.__G.dbg.play('van_body'); }); await talking(); await shot('h3'); await click('#dlg-skip');
  await page.waitForFunction(() => document.querySelectorAll('#dlg-choices button').length === 2, null, { timeout: 5000 }); assert.ok(!(await page.evaluate(() => window.__G.dbg.S.flag('got_return'))));
  await page.evaluate(() => document.querySelectorAll('#dlg-choices button')[1].dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }))); await page.waitForFunction(() => document.getElementById('dlg-text').textContent && !document.querySelector('#dlg-choices button')); await click('#dlg-skip'); await free();
  assert.ok(await page.evaluate(() => { const { S } = window.__G.dbg; return S.flag('got_return') && S.d.evidence.includes('ev_return'); })); assert.match(await text('objective'), /Platform 4/);
});

test('something always points the way, and stops when you get there', async () => {
  await page.evaluate(() => { const { S, enter } = window.__G.dbg; S.reset(0); S.sandbox = true; S.setFlag('tut_combat'); enter('concourse', 'start'); });
  await talking(); await click('#dlg-skip'); await free(); await page.waitForTimeout(1200); await shot('h4'); assert.match(await text('way'), /Platform 4 · \d+ paces/); assert.ok(await page.evaluate(() => !document.getElementById('way').classList.contains('hidden')));
  await page.evaluate(() => window.__G.dbg.UI.aside('Station announcement', 'The knocking from the luggage van has stopped. Thank you for your patience.')); await page.waitForTimeout(100); await shot('h5');
  const on = await apart(); assert.ok(on.includes('aside') && on.includes('toasts') && on.includes('objective'), on.join());
  await page.evaluate(() => { window.__G.dbg.E.cam.yaw += Math.PI; }); await page.waitForTimeout(700); await shot('h6');
  const at = await page.evaluate(() => { const r = document.querySelector('#way i').getBoundingClientRect(), s = document.querySelector('#way span').getBoundingClientRect(); return [r.left, r.top, s.left, s.right]; }); assert.ok(at[0] > 0 && at[0] < 350 && at[1] > 100 && at[1] < 450 && at[2] >= 0 && at[3] <= 360, `the pointer is at ${at}`);
  const over = await page.evaluate(() => { const t = document.getElementById('toasts').getBoundingClientRect(), s = document.querySelector('#way i').getBoundingClientRect(); return t.height && s.top < t.bottom && s.bottom > t.top; }); assert.ok(!over, 'the pointer is on top of a message');
  const go = async (flags, area, where) => { await page.evaluate(([flags, area]) => { const { S, enter, PLACES } = window.__G.dbg; for (const f of flags) S.setFlag(f, true); PLACES[area].triggers.length = 0; enter(area, area === 'concourse' ? 'start' : 'fromConcourse'); }, [flags, area]); await free(); await page.waitForTimeout(500); assert.match(await text('way'), where); const s = await page.evaluate(() => { const s = document.querySelector('#way span').getBoundingClientRect(); return [s.left, s.right]; }); assert.ok(s[0] >= 0 && s[1] <= 360, `the label runs off the screen (${s})`); };
  await go(['van_open'], 'concourse', /Luggage van/); await go(['got_return', 'lockdown'], 'concourse', /Capella's workshop/); await shot('h7'); await go([], 'depot', /Capella's workshop/); await shot('h8');
  await move(25, 2); await page.waitForTimeout(400); assert.ok(await page.evaluate(() => document.getElementById('way').classList.contains('hidden')), 'you have arrived');
  await page.evaluate(() => { window.__G.dbg.S.options.way = false; }); await move(-20, 0); await page.waitForTimeout(400); assert.ok(await page.evaluate(() => document.getElementById('way').classList.contains('hidden')), 'switched off');
  assert.deepEqual(errors, []);
});
