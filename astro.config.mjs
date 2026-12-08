import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

export default defineConfig({
  // TODO: reemplazar por el dominio real antes de publicar
  site: 'https://fidelia.ar',
  integrations: [icon({ include: { solar: ['*'] } })],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: 'auto',
  },
});
