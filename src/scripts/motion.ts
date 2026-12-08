import gsap from 'gsap';
import Lenis from 'lenis';

declare global {
  interface Window {
    lenis?: Lenis;
  }
}

const SCROLL_DURATION = 0.8;
const SPLIT_DURATION = 0.7;
const REVEAL_DELAY_MS = 60;
const REVEAL_DELAY_MAX_MS = 180;
const REVEAL_MARGIN = '0px 0px -14% 0px';

let initialized = false;

// La misma curva que --ease-out en global.css (cubic-bezier .23, 1, .32, 1).
// Se usa un ease nativo para no cargar CustomEase por una sola curva.
const EASE_OUT = 'power3.out';

/** Parte un titular en palabras animables sin perder el nombre accesible. */
function splitHeading(heading: HTMLElement): HTMLElement[] {
  if (heading.dataset.split === 'true') return [];

  const text = heading.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  if (!text) return [];

  heading.setAttribute('aria-label', text);
  heading.textContent = '';

  const parts = text.split(' ');
  const fragment = document.createDocumentFragment();
  const words: HTMLElement[] = [];

  parts.forEach((part, index) => {
    const outer = document.createElement('span');
    outer.className = 'split-word';
    outer.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'split-word-inner';
    inner.textContent = part;
    outer.append(inner);

    fragment.append(outer);
    if (index < parts.length - 1) fragment.append(document.createTextNode(' '));
    words.push(inner);
  });

  heading.append(fragment);
  heading.dataset.split = 'true';
  // Las palabras ya están en su contenedor con overflow: ahora puede verse el heading.
  heading.style.opacity = '1';

  return words;
}

function createScroller(): Lenis {
  const lenis = new Lenis({
    duration: 0.9,
    smoothWheel: true,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

function enableAnchorScrolling(lenis: Lenis): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-anchor]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash?.startsWith('#')) return;

      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target, { duration: SCROLL_DURATION, force: true });
      history.replaceState(null, '', hash);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
}

function animateHero(): void {
  const heading = document.querySelector<HTMLElement>('#inicio h1');
  const heroMedia = document.querySelector<HTMLElement>('[data-hero-media]');
  const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-item]');

  const timeline = gsap.timeline({ defaults: { ease: EASE_OUT } });

  if (heroMedia?.parentElement) {
    const frame = heroMedia.parentElement;
    gsap.set(frame, { clipPath: 'inset(0 0 100% 0)' });
    timeline.to(frame, { clipPath: 'inset(0 0 0% 0)', duration: 0.7 }, 0);
  }

  if (heading) {
    const words = splitHeading(heading);
    if (words.length > 0) {
      gsap.set(words, { yPercent: 115 });
      timeline.to(words, { yPercent: 0, duration: 0.7, stagger: 0.035 }, 0.05);
    }
  }

  if (heroItems.length > 0) {
    gsap.set(heroItems, { opacity: 0, y: 12 });
    timeline.to(heroItems, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 }, 0.22);
  }
}

function revealSections(): void {
  const heroHeading = document.querySelector<HTMLElement>('#inicio h1');
  const line = window.innerHeight * 0.86;

  if (!('IntersectionObserver' in window)) {
    revealItems();
    return;
  }

  // Un solo observer para todos los titulares partidos: mismo margen y
  // criterio que los bloques, sin ScrollTrigger ni mediciones por frame.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const words = Array.from(
          entry.target.querySelectorAll<HTMLElement>('.split-word-inner')
        );

        if (words.length > 0) {
          gsap.to(words, {
            yPercent: 0,
            duration: SPLIT_DURATION,
            stagger: 0.035,
            ease: EASE_OUT,
          });
        }

        observer.unobserve(entry.target);
      });
    },
    { rootMargin: REVEAL_MARGIN }
  );

  gsap.utils.toArray<HTMLElement>('[data-split-heading]').forEach((heading) => {
    if (heading === heroHeading) return;

    const words = splitHeading(heading);
    if (words.length === 0) return;

    // Si ya está a la vista (recarga con hash), no se oculta.
    if (heading.getBoundingClientRect().top < line) return;

    gsap.set(words, { yPercent: 115 });
    observer.observe(heading);
  });

  revealItems();
}

/**
 * Bloques y filas: opacidad con IntersectionObserver. El estado inicial vive
 * en CSS (clase .js), así que no hay parpadeo ni contenido oculto si el bundle
 * falla. Un mismo grupo entra escalonado y no bloquea la interacción.
 */
function revealItems(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal-item]');
  if (items.length === 0 || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0;

      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target as HTMLElement;
        element.style.transitionDelay = `${Math.min(index * REVEAL_DELAY_MS, REVEAL_DELAY_MAX_MS)}ms`;
        element.classList.add('is-visible');
        element.addEventListener(
          'transitionend',
          () => {
            element.style.transitionDelay = '';
          },
          { once: true }
        );
        observer.unobserve(element);
        index += 1;
      });
    },
    { rootMargin: REVEAL_MARGIN }
  );

  items.forEach((item) => observer.observe(item));
}

/**
 * Marca el paso del método que cruzó la línea de etapa (30% del viewport).
 * No fija la sección ni escribe DOM en cada frame: solo al cambiar de etapa.
 * La línea alta evita que el contador arranque en 03 al entrar a la sección.
 */
function setupMethodProgress(): () => void {
  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-method-step]'));
  const progress = document.querySelector<HTMLElement>('[data-method-progress]');
  const counter = document.querySelector<HTMLElement>('[data-method-counter]');
  const spine = document.querySelector<HTMLElement>('[data-method-line]');
  const spineTrack = spine?.parentElement ?? null;

  if (steps.length === 0) return () => {};

  const total = String(steps.length).padStart(2, '0');
  const READING_LINE = 0.3;
  let activeIndex = -1;

  const setSpine = (index: number) => {
    if (!spine || !spineTrack) return;

    const dot = steps[index].querySelector<HTMLElement>('.method-dot');
    const trackHeight = spineTrack.clientHeight;
    if (!dot || trackHeight === 0) return;

    // Centro del punto activo relativo al riel: la línea llega justo ahí.
    const center = steps[index].offsetTop + dot.offsetTop + dot.offsetHeight / 2;
    spine.style.transform = `scaleY(${Math.min(1, center / trackHeight)})`;
  };

  const setActive = (index: number) => {
    if (index === activeIndex) return;
    activeIndex = index;

    steps.forEach((step, stepIndex) => {
      step.dataset.active = stepIndex === index ? 'true' : 'false';
    });

    if (counter) {
      counter.textContent = `${String(index + 1).padStart(2, '0')} / ${total}`;
    }

    if (progress) {
      // La barra acompaña al contador: la etapa 01 ya muestra un tramo.
      const ratio = Math.min(1, (index + 1) / steps.length);
      progress.style.transform = `scaleX(${ratio})`;
    }

    setSpine(index);
  };

  const update = () => {
    const line = window.innerHeight * READING_LINE;
    let nextIndex = 0;

    steps.forEach((step, index) => {
      const rect = step.getBoundingClientRect();
      if (rect.top + rect.height / 2 <= line) nextIndex = index;
    });

    setActive(nextIndex);
  };

  // rAF limita el cálculo a un frame; los saltos de scroll también se resuelven.
  let frame = 0;
  const schedule = () => {
    if (frame !== 0) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  // Al cambiar el tamaño hay que volver a medir la espina aunque la etapa no cambie.
  const onResize = () => {
    activeIndex = -1;
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', onResize);
  update();

  return () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onResize);
    if (frame !== 0) cancelAnimationFrame(frame);
  };
}

function setupPointerParallax(): void {
  const target = document.querySelector<HTMLElement>('[data-parallax]');
  const finePointer = window.matchMedia('(pointer: fine)');

  if (!target || !finePointer.matches) return;

  gsap.set(target, { scale: 1.06 });

  const moveX = gsap.quickTo(target, 'x', { duration: 0.55, ease: EASE_OUT });
  const moveY = gsap.quickTo(target, 'y', { duration: 0.55, ease: EASE_OUT });

  let frame = 0;
  let nextX = 0;
  let nextY = 0;
  let isVisible = false;

  const apply = () => {
    frame = 0;
    moveX(nextX);
    moveY(nextY);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!isVisible) return;

    nextX = (event.clientX / window.innerWidth - 0.5) * -20;
    nextY = (event.clientY / window.innerHeight - 0.5) * -20;
    if (frame === 0) frame = requestAnimationFrame(apply);
  };

  const reset = () => {
    nextX = 0;
    nextY = 0;
    if (frame !== 0) return;
    frame = requestAnimationFrame(apply);
  };

  // Fuera de pantalla no hay nada que mover: se corta el trabajo y se centra.
  const visibility = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (!isVisible) reset();
  });
  visibility.observe(target);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
}

/** Confirma que el motion inicializó: la clase `.js` se mantiene. */
function markMotionReady(): void {
  document.documentElement.dataset.motion = 'ready';
}

export function initMotion(): void {
  if (initialized) return;
  initialized = true;

  // El progreso del método es estado, no animación: funciona también
  // con reduced motion o si GSAP no llega a inicializar.
  setupMethodProgress();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    markMotionReady();
    return;
  }

  const lenis = createScroller();
  window.lenis = lenis;

  enableAnchorScrolling(lenis);
  animateHero();
  revealSections();
  setupPointerParallax();

  markMotionReady();
}
