// node render3.js <html> <png>  — renders a 1080x1920 flyer and reports layout problems
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [src, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, src));
  await p.waitForFunction(() => document.body.dataset.ready === '1');
  const report = await p.evaluate(() => {
    const r = e => e.getBoundingClientRect();
    const issues = [];
    document.querySelectorAll('.brand,.line,.chip,.note,.price,.t1,.t2,.l1,.l2,.kicker').forEach(e => {
      if (e.scrollWidth > e.clientWidth + 1) issues.push('overflow-x: ' + e.className + ' ' + e.textContent.trim());
    });
    const grid = r(document.querySelector('.grid')), foot = r(document.querySelector('.footer'));
    const rows = {};
    document.querySelectorAll('.price').forEach(e => { const y = Math.round(r(e).top); rows[y] = (rows[y]||0)+1; });
    const imgs = [...document.querySelectorAll('.photo img')].map(i => { const a = r(i); return Math.round(a.width)+'x'+Math.round(a.height); });
    return { issues, priceRows: rows, gridBottom: Math.round(grid.bottom), footTop: Math.round(foot.top), imgs,
      fit: [...document.querySelectorAll('[data-fit]')].map(e => Math.round(r(e).width)), card: (a => Math.round(a.width)+'x'+Math.round(a.height))(r(document.querySelector('.card'))) };
  });
  console.log(JSON.stringify(report));
  await p.screenshot({ path: path.join(__dirname, out) });
  await b.close();
})();
