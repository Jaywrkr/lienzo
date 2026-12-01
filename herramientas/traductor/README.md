# Traductor

Convierte un track en una **canción del Lienzo** (un paquete `.paquete.json`): tempo, tono, partes → 8 escenas, ritmo de cada instrumento y sonidos nuevos para el bajo y la línea, creados a la medida del track.
Corre en tu compu: sin IA de pago, sin tokens, y la canción no sale de tu compu.

## Instalar (una sola vez)

### Windows
1. Doble clic en **instalar.bat** (si Windows avisa "protegió su PC": Más información → Ejecutar de todas formas).
2. Espera 10–20 min: instala Python si falta (winget), las herramientas y el modelo de Demucs, y deja el ícono **Traductor** en el escritorio.

### Mac
1. Instala Python desde https://www.python.org/downloads/
2. Doble clic en **instalar.command** (si el Mac lo bloquea: clic derecho → Abrir).

## Usar
1. Doble clic en el ícono **Traductor** del escritorio (o abrir.bat / abrir.command). Se abre el navegador en http://localhost:8797
2. Suelta una canción (mp3, wav, flac).
3. Toca **TRADUCIR** y espera (con Demucs, unos minutos por canción sin tarjeta gráfica).
4. Toca **↓ GUARDAR PAQUETE**.
5. En el Lienzo: **NUEVA CANCIÓN → ↓ IMPORTAR CANCIÓN** y elige el paquete. Se agrega al set sin borrar nada.


## Qué hace por dentro
| Paso | Herramienta (gratis, código abierto) |
|---|---|
| Separar batería, bajo, resto y voz | Demucs fino `htdemucs_ft` (si no: Demucs, si no: filtros) |
| Pulso y tiempo 1 del compás | beat_this (si no está: cálculo propio) |
| Golpes de batería (kick, caja, hats, toms) | ADTOF, transcriptor entrenado (si no está: plantillas) · licencia no comercial: uso personal |
| Tempo, compases, partes, tono | Librosa |
| Notas del bajo y de la línea | Basic Pitch |
| Qué papel suena en cada golpe | plantillas de los sonidos del Lienzo (NNLS) |
| **Qué sonido del Lienzo usar** | compara la huella de timbre de cada instrumento del track (ataque, cola, brillo, bandas, armónicos…) con las ~2900 variantes del Lienzo y elige la más parecida; muestra el % de parecido |
| Sonidos nuevos | si el bajo o la línea no se parecen a nada del Lienzo (< 55 %), crea uno desde cero ajustado al timbre del track |

## Catálogo de timbres
`catalogo.json` guarda la huella de cada sonido del Lienzo, medida con su propio motor. Si el Lienzo cambia o suma sonidos, se regenera desde `catalogo/`:
```
node renderizar.cjs ../../../src/engine.js /tmp/cat
python medir.py /tmp/cat
```

Formato del paquete: `PAQUETE.md` en la raíz del repo.
Por consola: `python traductor.py cancion.mp3 salida.paquete.json "NOMBRE"`.
