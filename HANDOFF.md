# Handoff

- Estado: v96 en la rama `claude/sync` (incluye `claude/app-vercel`).
- Se trabaja con parches sobre `src/main.js` y `src/engine.js`; `build.py` mete `src/main.js` en el lugar de `/*MAIN*/` de `src/page.html` (ya no se pega a mano).
- Pruebas: abrir `public/` con un servidor local y usar `window.__lienzo` (API de prueba) desde Playwright, en celular (390×760) y compu (1280×800 / 1440×900).
- Guardado: localStorage (claves `lienzo-*`) + nube: `api/canciones.js` (función de Vercel) guarda cada canción en Vercel Blob en `lienzo/<sha256 del código>/<id>.json`. El cliente usa un adaptador `nubeDB(code)` con la misma forma que el db del artefacto (collection/doc/set/delete). Código en localStorage `lienzo-codigo`. Necesita la variable `BLOB_READ_WRITE_TOKEN` (la pone Vercel al conectar el almacenamiento). Prueba local: servidor con `@vercel/blob` falso.
