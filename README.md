# Fidelia — landing

Landing de consultoría en ingeniería de alimentos. Astro 7 + Tailwind 4 + GSAP + Lenis, salida estática.

## Comandos

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve dist/
```

Verificación visual y funcional (requiere Edge instalado):

```bash
node scripts/screenshot.mjs http://localhost:4321/ shots
node scripts/checks.mjs http://localhost:4321/
```

## Estructura

```
src/
├─ layouts/Base.astro        head, fuentes, metadatos, JSON-LD
├─ pages/index.astro         orden de secciones
├─ components/               una sección por componente
├─ lib/site.ts               todo el contenido y los datos de contacto
├─ scripts/motion.ts         GSAP + Lenis, split accesible, progreso del método
├─ scripts/nav.ts            nav condensada y menú móvil
├─ scripts/faq.ts            acordeón del FAQ con alto medido
└─ assets/img/               imágenes originales (Astro las optimiza)
```

## Despliegue con PHP

`dist/` se sube tal cual a un hosting con PHP; no funciona en hosting puramente estático (CDN). Antes de publicar, editar la configuración al inicio de `public/contacto.php` (`$to`, `$from`, `$fromName`, `$siteUrl`, `$subjectPrefix`) y el email en `src/lib/site.ts`. Si el hosting deshabilita `mail()`, hay que habilitarlo o configurar SMTP en el servidor.

`npm run dev` no ejecuta PHP: el formulario se ve y valida, pero el envío solo funciona con el endpoint servido por PHP. Para probarlo después de `npm run build`:

```bash
php -S localhost:8000 -t dist
```

## Decisiones

- **Un solo motor de scroll: Lenis.** Sin `scroll-behavior: smooth` ni otros motores de scroll.
- **Sin Three.js.** El hero se sostiene con máscara de imagen y parallax de puntero acotado (solo `pointer: fine`, se resetea en blur y en `visibilitychange`).
- **Método sin pin.** La etapa activa se define por una línea de etapa al 30% del viewport; barra, contador y espina avanzan por paso, con transición y sin scrub. Nada queda fijo ni agrega scroll artificial.
- **Entregables a sangre completa.** La imagen toca el borde de la ventana y el texto vive sobre `paper`: es el corte de ritmo entre las secciones de grilla.
- **Reveals con IntersectionObserver.** Titulares partidos y bloques usan el mismo observer y el mismo margen: sin ScrollTrigger. El estado inicial vive en CSS bajo la clase `.js`, que un script inline agrega antes del primer paint: no hay parpadeo. Si el bundle no inicializa en 2,5 s, la clase se quita y todo el contenido queda visible.
- **FAQ con alto medido.** El `<details>` sigue siendo nativo (sin JS abre solo); con JS se intercepta el click y se anima alto + opacidad con WAAPI, que sí interpola al cerrar — el truco de `grid-template-rows` no, porque el contenido deja de renderizarse al cerrar.
- **Formulario PHP autocontenido.** `public/contacto.php` se copia a `dist/` y envía con `mail()`, sin dependencias. Con JS se envía por `fetch` y muestra el resultado en línea; sin JS, el POST devuelve una página propia. Incluye honeypot, validación en servidor y `Reply-To` con el email del visitante. El `<select>` sigue siendo nativo sin JS y se mejora con una lista navegable por teclado; el foco barre la línea del campo, los errores entran con un leve desplazamiento y el envío alterna spinner y check con un crossfade con blur. El CTA del hero abre el formulario con el motivo "Diagnóstico" preseleccionado.
- **Una sola curva.** `--ease-out` (cubic-bezier .23, 1, .32, 1) en CSS; en JS se usa `power3.out`, un ease nativo de GSAP con la misma salida suave y sin cargar `CustomEase`.
- **Animación con estado final por defecto.** Sin JS el sitio se ve completo, y con `prefers-reduced-motion` no se inicializa nada (sólo se conservan color y opacidad).
- **Titulares partidos con nombre accesible.** El `h1`/`h2` conserva `aria-label` con el texto completo y las palabras animadas van con `aria-hidden`.

## Pendientes

Ver `TODO.md`. Ningún dato de contacto, nombre propio o credencial debe publicarse sin reemplazarse antes.
