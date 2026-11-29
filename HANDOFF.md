# Handoff

- Estado: v97 en la rama `claude/mezcla` (incluye `claude/sync` y `claude/app-vercel`).
- Se trabaja con parches sobre `src/main.js` y `src/engine.js`; `build.py` mete `src/main.js` en el lugar de `/*MAIN*/` de `src/page.html` (ya no se pega a mano).
- Pruebas: abrir `public/` con un servidor local y usar `window.__lienzo` (API de prueba) desde Playwright, en celular (390×760) y compu (1280×800 / 1440×900).
- Guardado: localStorage (claves `lienzo-*`) + nube: `api/canciones.js` (función de Vercel) guarda cada canción en Vercel Blob en `lienzo/<sha256 del código>/<id>.json`. El cliente usa un adaptador `nubeDB(code)` con la misma forma que el db del artefacto (collection/doc/set/delete). Código en localStorage `lienzo-codigo`. Necesita la variable `BLOB_READ_WRITE_TOKEN` (la pone Vercel al conectar el almacenamiento). Prueba local: servidor con `@vercel/blob` falso.

- Set / mezcla (v97): módulo `SET` en `src/main.js` (buscar `MODO`, `MZ`). `activo(f)` decide qué figuras tienen audio armado (CREAR: el barrio de la cámara; TOCAR: deck A y B); `activos()` arma y desarma cada 250 ms. Cada figura pasa por `a.bz` (graves, medios, agudos, filtro) antes de su filtro propio; `bzG(f)` multiplica el volumen (barrio, crossfader, AYUDA). `mzCompas` suelta lo que espera en el compás 1 de cada frase de 8. Barrios guardan `n, su, key, maj, vol, eco`. Prueba: `__lienzo.mezcla({...})`.
