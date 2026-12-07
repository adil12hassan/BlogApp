import { chromium } from '@playwright/test';
import { mockApi } from './tests/fixtures.js';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const label = process.argv[2] || 'after';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const samples = [];
try {
  for (const [name, width, motion] of [['desktop', 1440, 'no-preference'], ['mobile', 390, 'no-preference'], ['reduced-motion', 1440, 'reduce']]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: motion });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await mockApi(page);
    await page.addInitScript(() => {
      window.lcp = 0;
      new PerformanceObserver(list => { window.lcp = list.getEntries().at(-1).startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    await page.goto('http://127.0.0.1:4174/');
    await page.locator('h1').waitFor();
    await page.waitForTimeout(3500);
    samples.push({ name, errors, ...await page.evaluate(() => ({
      lcp: Math.round(window.lcp),
      canvas: !!document.querySelector('canvas'),
      resources: performance.getEntriesByType('resource').map(r => ({ name: new URL(r.name).pathname, bytes: r.decodedBodySize })),
    })) });
    if (name === 'desktop') await page.screenshot({ path: '../docs/v2/previews/performance-' + label + '.png' });
    await context.close();
  }
  const bundles = [];
  for (const name of await readdir('dist/assets')) {
    const data = await readFile('dist/assets/' + name);
    bundles.push({ name, bytes: data.length, gzip: gzipSync(data).length });
  }
  const result = { label, samples, bundles };
  await writeFile('../docs/v2/performance-' + label + '.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify(samples.map(({ resources, ...sample }) => ({ ...sample, resourceBytes: resources.reduce((n, r) => n + r.bytes, 0), heroLoaded: resources.some(r => r.name.includes('HeroScene')) })), null, 2));
} finally { await browser.close(); }
