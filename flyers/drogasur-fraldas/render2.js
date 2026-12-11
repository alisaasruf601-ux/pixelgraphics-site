// Renders index.html to a 1080x1920 PNG: node render.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, process.argv[2]||'index.html'));
  await page.evaluate(() => document.fonts.ready);
  // Report any element whose text overflows its box
  const issues = await page.evaluate(() => [...document.querySelectorAll('.name,.chip,.price,.brand,.line,.stamp .s2,.hero .big,.hero .outline,.note,.footer .t1,.info')]
    .filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.className + ': ' + e.textContent.trim()));
  console.log('overflow:', issues.length ? issues : 'none');
  await page.screenshot({ path: path.join(__dirname, process.argv[3]||'drogasur-fraldas-tradicionais.png') });
  await browser.close();
})();
