#!/usr/bin/env node
// Screenshots a page at three watch sizes in WebKit and lists common problems.
// node <this file> <url-or-file> [out-dir] [setup.js]
// setup.js runs before the page, for example to put saved data in localStorage.
// Run it from a folder that has: npm i playwright && npx playwright install webkit
// This is desktop WebKit at watch sizes: it checks layout, not the watch itself.
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { webkit } = createRequire(process.cwd() + '/')('playwright'); // from the current folder, not this script's

const [src, out = 'watch-shots', setup] = process.argv.slice(2);
if (!src) { console.error('usage: node check.mjs <url-or-file> [out-dir] [setup.js]'); process.exit(2); }
const url = existsSync(src) ? pathToFileURL(resolve(src)).href : src;
mkdirSync(out, { recursive: true });

const audit = () => {
  const found = [];
  const name = e => `<${e.tagName.toLowerCase()}> "${(e.getAttribute('aria-label') || e.innerText || e.id || e.className || '').toString().trim().slice(0, 24)}"`;
  if (!document.querySelector('meta[name=disabled-adaptations][content=watch]')) found.push('no <meta name="disabled-adaptations" content="watch">');
  if (!/width=device-width/.test(document.querySelector('meta[name=viewport]')?.content || '')) found.push('no width=device-width viewport');
  if (document.documentElement.scrollWidth > innerWidth) found.push(`scrolls sideways: ${document.documentElement.scrollWidth}px wide`);
  // Set on an ancestor it counts too, up to the nearest inner scroll area.
  const noDoubleTap = e => {
    for (; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.touchAction !== 'auto') return true;
      if (e !== document.body && /auto|scroll/.test(s.overflowX + s.overflowY)) return false;
    }
    return false;
  };
  // The size a finger can hit, which a ::before can make larger than the box.
  const hitSize = e => {
    const y0 = scrollY, box = e.getBoundingClientRect();
    scrollTo({ top: y0 + box.top + box.height / 2 - innerHeight / 2, behavior: 'instant' });
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    const reach = (dx, dy) => { let d = 0; while (d < 40 && e.contains(document.elementFromPoint(x + dx * (d + .5), y + dy * (d + .5)))) d += .5; return d; };
    const size = [Math.max(r.width, reach(-1, 0) + reach(1, 0)), Math.max(r.height, reach(0, -1) + reach(0, 1))];
    scrollTo({ top: y0, behavior: 'instant' });
    return size;
  };
  let firstAction = false;
  for (const e of document.querySelectorAll('button, a[href], input, select, textarea, [role=button]')) {
    const r = e.getBoundingClientRect();
    if (!r.width || getComputedStyle(e).visibility === 'hidden') continue;
    if (r.width < 44 || r.height < 44) {
      const [w, h] = hitSize(e).map(Math.round);
      if (w < 44 || h < 44) found.push(`small target ${w}x${h}: ${name(e)}`);
    }
    if (scrollY === 0 && r.top < 44) found.push(`under the back button and clock: ${name(e)}`);
    if (!noDoubleTap(e)) found.push(`no touch-action: manipulation: ${name(e)}`);
    if (r.top >= 44 && r.bottom <= innerHeight) firstAction = true;
  }
  if (!firstAction) found.push('no whole control on the first screen');
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) {
    const p = t.parentElement, size = parseFloat(getComputedStyle(p).fontSize);
    if (t.data.trim() && size < 12 && p.getClientRects().length && !p.closest('script, style')) found.push(`${size}px text: "${t.data.trim().slice(0, 24)}"`);
  }
  return [...new Set(found)];
};

const browser = await webkit.launch();
let total = 0;
for (const [width, height, radius] of [[162, 197, 28], [184, 224, 34], [208, 248, 40]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: 'dark', hasTouch: true });
  await page.route('**/*', r => r.request().resourceType() === 'font' ? r.abort() : r.continue()); // watchOS loads no web fonts
  if (setup) await page.addInitScript({ path: resolve(setup) });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  const found = await page.evaluate(audit);
  total += found.length;
  if (width === 162 && await page.evaluate(() => document.fonts.size)) console.log('note: web fonts blocked, as on watchOS; these shots show the fallback font');
  console.log(`${width}x${height}: ${found.length ? '\n  - ' + found.join('\n  - ') : 'ok'}`);
  await page.screenshot({ path: `${out}/${width}-full.png`, fullPage: true });
  await page.evaluate(radius => { // approximate corners, back button and clock
    const d = document.body.appendChild(document.createElement('div'));
    d.innerHTML = `<i style="position:fixed;inset:0;border-radius:${radius}px;box-shadow:0 0 0 80px #777;z-index:2147483647;pointer-events:none"></i>
      <i style="position:fixed;left:7.2vw;top:8.7vw;width:16.8vw;height:16.8vw;border-radius:50%;background:#555;z-index:2147483646"></i>
      <b style="position:fixed;right:7.7vw;top:7.7vw;font:600 16px system-ui;color:#fff;z-index:2147483646">10:09</b>`;
  }, radius);
  await page.screenshot({ path: `${out}/${width}.png` });
  await page.close();
}
await browser.close();
process.exitCode = total ? 1 : 0;
