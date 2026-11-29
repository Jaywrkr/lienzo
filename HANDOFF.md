# Handoff

- Estado: v95 en la rama `claude/app-vercel`. Misma app que el artefacto "Lienzo estudio" (v94) + PWA.
- Se trabaja con parches sobre `src/main.js` y `src/engine.js`; la lógica de `src/main.js` se pega dentro de `src/page.html` después del último `<script>\n(() => {`.
- Pruebas: abrir `public/` con un servidor local y usar `window.__lienzo` (API de prueba) desde Playwright, en celular (390×760) y compu (1280×800 / 1440×900).
- Guardado: localStorage (claves `lienzo-*`). En el artefacto de Claude existía sincronización por `window.claude` (db); aquí no hay, por eso el pendiente 1.
