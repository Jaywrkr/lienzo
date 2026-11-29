# Handoff

- Estado: v99 en la rama `claude/escenas-barrio` (incluye `claude/minilab`, v98).
- Se trabaja con parches sobre `src/main.js` y `src/engine.js`; `build.py` mete `src/main.js` en el lugar de `/*MAIN*/` de `src/page.html` (ya no se pega a mano).
- Pruebas: abrir `public/` con un servidor local y usar `window.__lienzo` (API de prueba) desde Playwright, en celular (390×760) y compu (1280×800 / 1440×900).
- Guardado: localStorage (claves `lienzo-*`) + nube: `api/canciones.js` (función de Vercel) guarda cada canción en Vercel Blob en `lienzo/<sha256 del código>/<id>.json`. El cliente usa un adaptador `nubeDB(code)` con la misma forma que el db del artefacto (collection/doc/set/delete). Código en localStorage `lienzo-codigo`. Necesita la variable `BLOB_READ_WRITE_TOKEN` (la pone Vercel al conectar el almacenamiento). Prueba local: servidor con `@vercel/blob` falso.

- Set / mezcla (v97): módulo `SET` en `src/main.js` (buscar `MODO`, `MZ`). `activo(f)` decide qué figuras tienen audio armado (CREAR: el barrio de la cámara; TOCAR: deck A y B); `activos()` arma y desarma cada 250 ms. Cada figura pasa por `a.bz` (graves, medios, agudos, filtro) antes de su filtro propio; `bzG(f)` multiplica el volumen (barrio, crossfader, AYUDA). `mzCompas` suelta lo que espera en el compás 1 de cada frase de 8. Barrios guardan `n, su, key, maj, vol, eco`. Prueba: `__lienzo.mezcla({...})`.
- MIDI (v98): bloque `MIDI` en `src/main.js`. `midiMsg(data)` recibe CC (perilla: valor absoluto 0–127; botón: al pasar a ≥64) y notas (pad). Mapa en localStorage `lienzo-midi` (por equipo). Prueba: `__lienzo.midi([0xB0, 74, 100], 'xf')`.
- Escenas (v99): `ESCZ[zona]` con 8 escenas por barrio (zona '' = fuera de barrios). Posiciones guardadas relativas al centro del barrio (`rx`, `ry`). `focoZ()` = barrio de la cámara (CREAR) o deck que manda (TOCAR). `ESCN`/`ESCP` = escena actual / pendiente por zona. Van en la canción (`lzSnap().esc`).
