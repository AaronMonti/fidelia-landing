// Verificación visual del sitio en Edge headless.
// Uso: node scripts/screenshot.mjs [url] [outDir]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] ?? 'http://localhost:4321/';
const outDir = process.argv[3] ?? 'shots';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: edge });

/** Recorre la página para disparar los reveals de GSAP. */
async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = 500;
    const total = document.body.scrollHeight;
    const scrollTo = (y) => {
      if (window.lenis) window.lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    };

    for (let y = 0; y < total; y += step) {
      scrollTo(y);
      await new Promise((resolve) => setTimeout(resolve, 70));
    }

    scrollTo(0);
    await new Promise((resolve) => setTimeout(resolve, 600));
  });
}

async function open({ width, height, reducedMotion = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  return { page, context };
}

{
  const { page, context } = await open({ width: 1440, height: 900 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${outDir}/hero.png` });
  await autoScroll(page);
  await page.screenshot({ path: `${outDir}/desktop-full.png`, fullPage: true });

  for (const id of ['problema', 'servicios', 'metodo', 'nosotras', 'entregables', 'preguntas', 'contacto']) {
    const section = page.locator(`#${id}`);
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await section.screenshot({ path: `${outDir}/section-${id}.png` });
  }

  await context.close();
}

{
  const { page, context } = await open({ width: 390, height: 844 });
  await autoScroll(page);
  await page.screenshot({ path: `${outDir}/mobile-full.png`, fullPage: true });

  for (const id of ['servicios', 'metodo', 'nosotras']) {
    const section = page.locator(`#${id}`);
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await section.screenshot({ path: `${outDir}/mobile-${id}.png` });
  }

  await context.close();
}

{
  const { page, context } = await open({ width: 1440, height: 900, reducedMotion: true });
  await page.screenshot({ path: `${outDir}/reduced-hero.png` });
  await page.screenshot({ path: `${outDir}/reduced-full.png`, fullPage: true });
  await context.close();
}

await browser.close();
console.log('ok');
