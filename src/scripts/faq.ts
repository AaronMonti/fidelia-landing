const OPEN_DURATION = 240;
const CLOSE_DURATION = 180;
// Misma curva que --ease-out en global.css.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

interface AnswerState {
  height: number;
  opacity: number;
}

/** Alto y opacidad visibles ahora, incluida una animación en curso. */
function readCurrentState(element: HTMLElement): AnswerState {
  return {
    height: element.getBoundingClientRect().height,
    opacity: Number(getComputedStyle(element).opacity),
  };
}

/**
 * Alto y opacidad en una sola animación: el contenido se recorta mientras
 * crece (overflow: hidden) y no aparece de golpe. Interrumpible: se puede
 * revertir a mitad de camino porque el punto de partida es el visible.
 */
function animateAnswer(
  element: HTMLElement,
  from: AnswerState,
  to: AnswerState,
  duration: number
): Animation {
  return element.animate(
    [
      { height: `${from.height}px`, opacity: from.opacity },
      { height: `${to.height}px`, opacity: to.opacity },
    ],
    { duration, easing: EASE_OUT, fill: 'both' }
  );
}

function setupFaqItem(details: HTMLDetailsElement): void {
  const summary = details.querySelector('summary');
  const answer = details.querySelector<HTMLElement>('.faq-answer');

  if (!summary || !answer) return;

  let isExpanded = details.open;
  let animation: Animation | null = null;

  const stopAnimation = () => {
    animation?.cancel();
    animation = null;
  };

  const expand = () => {
    isExpanded = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.classList.remove('is-closing');
      details.open = true;
      return;
    }

    // Si venía cerrándose, arranca desde el alto y la opacidad visibles.
    const from = details.open ? readCurrentState(answer) : { height: 0, opacity: 0 };

    stopAnimation();
    details.classList.remove('is-closing');
    details.open = true;

    const running = animateAnswer(
      answer,
      from,
      { height: answer.scrollHeight, opacity: 1 },
      OPEN_DURATION
    );
    animation = running;

    running.onfinish = () => {
      if (animation === running) animation = null;
      // Libera el fill: el alto vuelve a auto con el contenido ya visible.
      running.cancel();
    };
  };

  const collapse = () => {
    isExpanded = false;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = false;
      return;
    }

    if (!details.open) return;

    const from = readCurrentState(answer);
    stopAnimation();
    // El icono vuelve a "+" apenas empieza a cerrarse, no al terminar.
    details.classList.add('is-closing');

    const running = animateAnswer(answer, from, { height: 0, opacity: 0 }, CLOSE_DURATION);
    animation = running;

    running.onfinish = () => {
      if (animation === running) animation = null;
      running.cancel();
      details.open = false;
      details.classList.remove('is-closing');
    };
  };

  // Evita el toggle nativo: el estado se aplica al principio y al final
  // de cada animación, así el alto medido manda.
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    if (isExpanded) collapse();
    else expand();
  });

  // Cambios externos (buscar en la página, restaurar estado): sin animación.
  details.addEventListener('toggle', () => {
    if (animation) return;
    isExpanded = details.open;
    details.classList.remove('is-closing');
  });
}

export function initFaq(): void {
  document.querySelectorAll<HTMLDetailsElement>('.faq-item').forEach(setupFaqItem);
}
