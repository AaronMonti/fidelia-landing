# Procedencia de imágenes

Todas las imágenes son fotografías reales de microscopía o macro, con licencia verificada. No hay ilustraciones ni personas generadas.

| Archivo | Tema | Autor | Licencia | Fuente |
|---|---|---|---|---|
| `starch-wheat.jpg` | Gránulos de almidón de trigo, luz transmitida | Kiselov Yuri | Dominio público | https://commons.wikimedia.org/wiki/File:Wheat_starch_granules.JPG |
| `starch-potato.jpg` | Gránulos de almidón de papa con anillos de crecimiento | Makergreen | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Potato_starch_microscope-20240525.jpg |
| `sugar-crystals.jpg` | Cristales de azúcar en campo oscuro | Zoran Ugrenovic | CC0 | https://commons.wikimedia.org/wiki/File:Sugar_macro_camera.jpg |

## Obligaciones

- `starch-potato.jpg` es **CC BY 4.0**: requiere atribución. Está en el pie de página (`src/components/Footer.astro`). Si se mueve la imagen a otra sección, mantener el crédito visible.
- Dominio público y CC0 no exigen atribución, pero se acreditan igual por transparencia.

## Uso

Astro optimiza las tres a WebP con `widths` y `sizes` declarados por uso. La imagen del hero va con `loading="eager"` y `fetchpriority="high"`; el resto, lazy.

## Reemplazos

Si se cambian por fotografías propias o de banco, actualizar esta tabla y los créditos del pie. Cualquier imagen nueva debe tener licencia compatible y texto alternativo real, no decorativo.
