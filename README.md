# Lienzo sonoro

Instrumento web donde las figuras en un lienzo generan la música. JS puro, sin librerías: el motor calcula cada sonido muestra por muestra.

## Estructura
- `src/page.html` — interfaz y lógica de la app (el código vive dentro, al final).
- `src/main.js` — copia de la lógica que está dentro de `page.html` (es la que se edita y se vuelve a pegar).
- `src/engine.js` — motor de sonido (279 sonidos, modelos físicos, voces).
- `src/acid-core.js`, `src/acid-worklet.js` — la voz del ácido (AudioWorklet).
- `build.py` — arma `public/index.html` (página + motor) y sube la versión de caché.
- `public/` — lo que publica Vercel: app instalable (manifest, íconos, service worker).

## Publicar
1. Cambiar `src/` y subir `VERSION` en `build.py`.
2. `python3 build.py`
3. Commit en una rama; Vercel arma la preview; merge a `main` = producción.

Lo guardado vive en el navegador (localStorage). La sincronización entre equipos está en `PENDIENTES.md`.
