// Chequeos funcionales del sitio. Uso: node scripts/checks.mjs [url]
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://localhost:4321/';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browser = await chromium.launch({ executablePath: edge });

const results = [];
const check = (name, pass, detail = '') => results.push({ name, pass, detail });

async function newPage(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  return { page, context, errors };
}

// --- Escritorio ---
{
  const { page, context, errors } = await newPage();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  check('sin scroll horizontal (1440)', overflow <= 1, `exceso: ${overflow}px`);

  const heading = await page.evaluate(() => {
    const h1 = document.querySelector('#inicio h1');
    const spans = h1?.querySelectorAll('.split-word[aria-hidden="true"]');
    return { label: h1?.getAttribute('aria-label'), hiddenWords: spans?.length ?? 0 };
  });
  check('h1 con nombre accesible', Boolean(heading.label), heading.label ?? 'sin aria-label');
  check('palabras decorativas fuera del árbol AT', heading.hiddenWords > 3, `${heading.hiddenWords} spans`);

  check('Lenis inicializado', await page.evaluate(() => Boolean(window.lenis)));

  const activeSequence = await page.evaluate(async () => {
    const section = document.querySelector('#metodo');
    const steps = [...document.querySelectorAll('[data-method-step]')];
    const top = section.getBoundingClientRect().top + window.scrollY;
    const height = section.offsetHeight;
    const scrollTo = (y) => {
      if (window.lenis) window.lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    };
    const seen = [];

    for (let offset = -window.innerHeight * 0.4; offset <= height + 120; offset += 60) {
      scrollTo(top + offset);
      await new Promise((resolve) => setTimeout(resolve, 90));
      const index = steps.findIndex((item) => item.dataset.active === 'true');
      if (index !== -1 && seen[seen.length - 1] !== index) seen.push(index);
    }

    return seen;
  });
  check(
    'método avanza etapa por etapa',
    activeSequence.length >= 5 && activeSequence.every((index, position) => index === position),
    `secuencia: ${activeSequence.join(',')}`
  );

  const pinned = await page.evaluate(() => {
    const section = document.querySelector('#metodo');
    return {
      position: getComputedStyle(section).position,
      hasSpacer: Boolean(section.parentElement?.classList.contains('pin-spacer')),
    };
  });
  check('método sin pin (sin scroll extra)', pinned.position !== 'fixed' && !pinned.hasSpacer, JSON.stringify(pinned));

  const stickyRail = await page.evaluate(async () => {
    const section = document.querySelector('#metodo');
    const rail = document.querySelector('[data-method-rail]');
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.lenis?.scrollTo(top + 140, { immediate: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      position: getComputedStyle(rail).position,
      top: Math.round(rail.getBoundingClientRect().top),
    };
  });
  check(
    'riel del método se mantiene visible',
    stickyRail.position === 'sticky' && stickyRail.top >= 90 && stickyRail.top <= 100,
    JSON.stringify(stickyRail)
  );

  const faq = await page.evaluate(async () => {
    const item = document.querySelector('.faq-item');
    const answer = item?.querySelector('.faq-answer');
    const summary = item?.querySelector('summary');
    if (!item || !answer || !summary) return null;

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    summary.click();
    const opening = { running: answer.getAnimations().length > 0, open: item.open };
    await wait(90);
    const midOpen = Math.round(answer.getBoundingClientRect().height);
    await wait(260);
    const openedHeight = Math.round(answer.getBoundingClientRect().height);

    summary.click();
    const closing = { running: answer.getAnimations().length > 0 };
    await wait(90);
    const midClose = Math.round(answer.getBoundingClientRect().height);
    await wait(260);

    return {
      opening,
      midOpen,
      openedHeight,
      closing,
      midClose,
      open: item.open,
      inlineHeight: answer.style.height,
    };
  });
  check(
    'FAQ abre y cierra con animación',
    faq.opening.running &&
      faq.opening.open &&
      faq.midOpen > 0 &&
      faq.midOpen < faq.openedHeight &&
      faq.closing.running &&
      faq.midClose > 0 &&
      faq.midClose < faq.openedHeight &&
      faq.open === false &&
      faq.inlineHeight === '',
    JSON.stringify(faq)
  );

  const contactForm = await page.evaluate(() => {
    const form = document.querySelector('[data-contact-form]');
    const hero = document.querySelector('[data-contact-topic]');
    return {
      action: form?.getAttribute('action') ?? '',
      method: form?.getAttribute('method') ?? '',
      required: form?.querySelectorAll('[required]').length ?? 0,
      status: Boolean(form?.querySelector('[aria-live]')),
      heroHref: hero?.getAttribute('href') ?? '',
      heroTopic: hero?.getAttribute('data-contact-topic') ?? '',
    };
  });
  check(
    'formulario PHP con validación y estado accesible',
    contactForm.action.endsWith('/contacto.php') &&
      contactForm.method === 'post' &&
      contactForm.required >= 3 &&
      contactForm.status,
    JSON.stringify(contactForm)
  );
  check(
    'CTA del hero precarga el motivo',
    contactForm.heroHref === '#contacto' && contactForm.heroTopic === 'diagnostico',
    JSON.stringify(contactForm)
  );

  const selectState = await page.evaluate(() => {
    const wrapper = document.querySelector('[data-select]');
    const trigger = document.querySelector('[data-select-trigger]');
    const native = document.querySelector('select[name="topic"]');
    return {
      enhanced: wrapper?.dataset.enhanced === 'true',
      triggerVisible: trigger ? getComputedStyle(trigger).display !== 'none' : false,
      nativeHidden: native ? native.tabIndex === -1 && native.getAttribute('aria-hidden') === 'true' : false,
    };
  });
  check(
    'selector mejorado con fallback nativo',
    selectState.enhanced && selectState.triggerVisible && selectState.nativeHidden,
    JSON.stringify(selectState)
  );

  await page.click('[data-select-trigger]');
  await page.waitForTimeout(60);
  const selectOpen = await page.evaluate(() => ({
    open: document.querySelector('[data-select]')?.dataset.open,
    expanded: document.querySelector('[data-select-trigger]')?.getAttribute('aria-expanded'),
    visibility: getComputedStyle(document.querySelector('[data-select-list]')).visibility,
  }));
  check(
    'selector despliega con estado accesible',
    selectOpen.open === 'true' && selectOpen.expanded === 'true' && selectOpen.visibility === 'visible',
    JSON.stringify(selectOpen)
  );

  await page.click('[role="option"][data-value="otro"]');
  const selectChosen = await page.evaluate(() => ({
    value: document.querySelector('select[name="topic"]')?.value,
    label: document.querySelector('[data-select-value]')?.textContent?.trim(),
    open: document.querySelector('[data-select]')?.dataset.open,
  }));
  check(
    'selector elige opción y cierra',
    selectChosen.value === 'otro' && selectChosen.label === 'Otro' && selectChosen.open === 'false',
    JSON.stringify(selectChosen)
  );

  const images = await page.evaluate(() =>
    [...document.images].map((image) => image.hasAttribute('alt'))
  );
  check('todas las imágenes con alt', images.every(Boolean) && images.length > 0, `${images.length} imágenes`);

  check('sin errores de consola', errors.length === 0, errors.slice(0, 3).join(' | '));

  await context.close();
}

// --- Envío del formulario (endpoint simulado) ---
{
  const { page, context } = await newPage();

  await page.route('**/contacto.php', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, message: 'Gracias. Tu mensaje llegó.' }),
    });
  });
  await page.fill('#contacto-nombre', 'Ana');
  await page.fill('#contacto-email', 'ana@ejemplo.com');
  await page.fill('#contacto-mensaje', 'Problema con la vida útil.');
  await page.click('[data-submit]');
  await page.waitForTimeout(100);
  const busy = await page.evaluate(() => ({
    busy: document.querySelector('[data-submit]')?.dataset.busy,
    spinner: Number(getComputedStyle(document.querySelector('.btn-spinner')).opacity),
  }));
  check('envío muestra estado ocupado', busy.busy === 'true' && busy.spinner > 0, JSON.stringify(busy));

  await page.waitForTimeout(500);
  const sent = await page.evaluate(() => ({
    state: document.querySelector('[data-form-status]')?.dataset.state,
    visible: document.querySelector('[data-form-status]')?.dataset.visible,
    text: document.querySelector('[data-form-status]')?.textContent,
    sent: document.querySelector('[data-submit]')?.dataset.sent,
  }));
  check(
    'envío muestra confirmación',
    sent.state === 'success' && sent.visible === 'true' && sent.sent === 'true' && sent.text.includes('Gracias'),
    JSON.stringify(sent)
  );

  await page.unroute('**/contacto.php');
  await page.route('**/contacto.php', async (route) => {
    await route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        message: 'Revisá los campos marcados.',
        errors: { email: 'Escribí un email válido.' },
      }),
    });
  });
  await page.fill('#contacto-nombre', 'Ana');
  await page.fill('#contacto-email', 'ana@ejemplo.com');
  await page.fill('#contacto-mensaje', 'Problema con la vida útil.');
  await page.click('[data-submit]');
  await page.waitForTimeout(250);
  const invalid = await page.evaluate(() => ({
    invalid: document.querySelector('[data-field="email"]')?.dataset.invalid,
    note: document.querySelector('[data-error-for="email"]')?.textContent,
    state: document.querySelector('[data-form-status]')?.dataset.state,
  }));
  check(
    'errores de validación con feedback',
    invalid.invalid === 'true' && invalid.note === 'Escribí un email válido.' && invalid.state === 'error',
    JSON.stringify(invalid)
  );
  await page.unroute('**/contacto.php');
  await context.close();
}

// --- Móvil ---
{
  const { page, context } = await newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  check('sin scroll horizontal (390)', overflow <= 1, `exceso: ${overflow}px`);

  await page.click('[data-menu-toggle]');
  await page.waitForTimeout(250);
  const opened = await page.evaluate(() => ({
    expanded: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
    panelVisible: document.querySelector('[data-menu-panel]')?.dataset.open === 'true',
  }));
  check('menú móvil abre con estado accesible', opened.expanded === 'true' && opened.panelVisible);

  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const closed = await page.evaluate(() => ({
    expanded: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
    panelHidden: document.querySelector('[data-menu-panel]')?.dataset.open !== 'true',
  }));
  check('menú móvil cierra con Escape', closed.expanded === 'false' && closed.panelHidden);

  await page.click('[data-menu-toggle]');
  await page.waitForTimeout(250);
  await page.click('#menu-movil a[href="#servicios"]');
  await page.waitForTimeout(1200);
  const mobileNav = await page.evaluate(() => {
    const target = document.querySelector('#servicios');
    return {
      y: Math.round(window.scrollY),
      hash: location.hash,
      targetTop: Math.round(target.getBoundingClientRect().top),
      stopped: window.lenis?.isStopped,
    };
  });
  check(
    'nav móvil lleva a la sección',
    mobileNav.hash === '#servicios' &&
      mobileNav.y > 0 &&
      mobileNav.stopped === false &&
      mobileNav.targetTop >= 50 &&
      mobileNav.targetTop <= 90,
    JSON.stringify(mobileNav)
  );

  await context.close();
}

// --- Sin JavaScript ---
{
  const { page, context } = await newPage({ javaScriptEnabled: false });
  const hero = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    return {
      text: h1?.textContent?.trim().length ?? 0,
      opacity: h1 ? getComputedStyle(h1).opacity : '0',
    };
  });
  check('contenido presente sin JS', hero.text > 20 && hero.opacity === '1', `h1: ${hero.text} caracteres`);
  await page.screenshot({ path: 'shots/no-js.png' });
  await context.close();
}

// --- Movimiento reducido ---
{
  const { page, context } = await newPage({ reducedMotion: 'reduce' });
  const state = await page.evaluate(() => ({
    lenis: Boolean(window.lenis),
    opacity: getComputedStyle(document.querySelector('[data-reveal-item]')).opacity,
  }));
  check('reduced motion: sin Lenis', state.lenis === false);
  check('reduced motion: contenido visible', state.opacity === '1', state.opacity);

  const method = await page.evaluate(async () => {
    const section = document.querySelector('#metodo');
    const steps = [...document.querySelectorAll('[data-method-step]')];
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + section.offsetHeight + 200);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const active = steps.findIndex((step) => step.dataset.active === 'true');
    const bar = document.querySelector('[data-method-progress]');
    return { active, transform: bar?.style.transform ?? '' };
  });
  check(
    'reduced motion: el método sigue marcando la etapa',
    method.active === 4 && method.transform === 'scaleX(1)',
    JSON.stringify(method)
  );

  await page.screenshot({ path: 'shots/reduced.png' });
  await context.close();
}

await browser.close();

for (const { name, pass, detail } of results) {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const failed = results.filter((result) => !result.pass).length;
console.log(`\n${results.length - failed}/${results.length} chequeos OK`);
process.exit(failed === 0 ? 0 : 1);
