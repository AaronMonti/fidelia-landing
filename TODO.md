# Pendientes antes de publicar

Todo lo de esta lista está puesto como placeholder explícito en el código.

## 1. Datos de contacto — `src/lib/site.ts`

| Campo | Valor actual (falso) | Reemplazar por |
|---|---|---|
| `email` | `hola@fidelia.ar` | mail real |
| `whatsapp` | `5491100000000` | número con código de país, solo dígitos |
| `whatsappLabel` | `+54 9 11 0000-0000` | mismo número, formateado |
| `location` | `Buenos Aires, Argentina` | ciudad o base real |

También en `astro.config.mjs`: `site: 'https://fidelia.ar'` → dominio real (afecta canonical y JSON-LD). Lo mismo en la configuración de `public/contacto.php` (`$to`, `$from`, `$siteUrl`, `$subjectPrefix`).

## 2. Equipo — `src/lib/site.ts`, array `people`

- `name`: hoy `[ nombre ]`.
- `role`: hoy "Dirección técnica" y "Desarrollo y proceso". Ajustar a la especialidad real.
- `bio`: descripciones genéricas de responsabilidades, no credenciales verificadas.

**Fotos:** en `src/components/Team.astro` hay un marco vacío con la leyenda "retrato pendiente". Reemplazar por `<Image>` con fotografía real, ratio 4/5, fondo neutro y luz natural. No usar iniciales, siluetas ni retratos generados: serían personas falsas presentadas como reales.

## 3. Credenciales — `src/lib/site.ts`, array `fields`

Los cuatro valores son campos de trabajo, no años de experiencia ni certificaciones obtenidas. Si quieren declarar certificaciones o años, agregarlos con respaldo verificable.

## 4. Preguntas frecuentes — `src/lib/site.ts`, array `faq`

Las respuestas son un borrador razonable, no política comercial confirmada. Revisar especialmente:

- tamaño de cliente que aceptan,
- si firman confidencialidad antes o después del diagnóstico,
- qué hacen cuando el producto no se puede reformular.

## 5. Mercado y marco regulatorio

El copy menciona `Codex · ANMAT` en la franja de campos y "marco vigente" en servicios. Si operan en otro país, cambiar a la autoridad correspondiente (SENASA, FDA, INVIMA, etc.).

## 6. Legal

- No hay aviso legal, política de privacidad ni datos fiscales. Si el sitio capta consultas, conviene una línea de privacidad; el formulario ya incluye un aviso breve de uso de datos.
- Los créditos de imágenes del pie son obligatorios para la foto CC BY 4.0. No borrarlos.

## 7. Endpoint PHP — `public/contacto.php`

- Confirmar que el hosting tiene `mail()` habilitado; si no, configurar SMTP.
- Verificar que el mail llegue con el `Reply-To` correcto y que no caiga en spam.
