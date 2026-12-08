const SCROLLED_CLASS = 'nav-shell-scrolled';
const SCROLL_THRESHOLD = 24;
const SCROLL_HYSTERESIS = 16;

export function initNav(): void {
  const shell = document.querySelector<HTMLElement>('[data-nav-shell]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const panel = document.querySelector<HTMLElement>('[data-menu-panel]');
  const closeButton = document.querySelector<HTMLButtonElement>('[data-menu-close]');

  if (!shell || !toggle || !panel) return;

  // El panel sólo existe visualmente con data-open: inerte en reposo.
  panel.inert = true;

  // Banda muerta: evita que el fondo parpadee si el scroll oscila en el umbral.
  const setScrolled = () => {
    const isScrolled = shell.classList.contains(SCROLLED_CLASS);
    const threshold = isScrolled ? SCROLL_THRESHOLD - SCROLL_HYSTERESIS : SCROLL_THRESHOLD;
    shell.classList.toggle(SCROLLED_CLASS, window.scrollY > threshold);
  };

  setScrolled();
  window.addEventListener('scroll', setScrolled, { passive: true });

  const focusableSelector =
    'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

  let isOpen = false;

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    panel.dataset.open = 'true';
    panel.inert = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    window.lenis?.stop();
    closeButton?.focus();
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    delete panel.dataset.open;
    panel.inert = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    window.lenis?.start();
    toggle.focus();
  };

  toggle.addEventListener('click', () => (isOpen ? close() : open()));
  closeButton?.addEventListener('click', close);

  // En captura: cerrar antes de que motion.ts maneje el ancla. Si no, close()
  // hace lenis.start() después del scrollTo y resetea la animación.
  panel.addEventListener(
    'click',
    (event) => {
      if ((event.target as HTMLElement).closest('a')) close();
    },
    true
  );

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      close();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector)).filter(
      (element) => element.offsetParent !== null
    );

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches && isOpen) close();
  });
}
