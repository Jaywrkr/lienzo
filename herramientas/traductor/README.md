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
2. Suelta una canción (mp3, wav, flac) y toca **TRADUCIR**. Con Demucs tarda unos minutos por canción sin tarjeta gráfica.
3. Arriba salen los **SONIDOS DE ESTA CANCIÓN**, por familia: kick, batería, bajo, música y voz. Hay unos 12 propuestos, los más distintos entre sí; **VER TODOS** muestra el resto.
4. Toca ▶ para escuchar cada uno. Los compases suenan en loop.
5. Marca con ☆ los que te gusten y toca **↓ GUARDAR SONIDOS ★**. Es un archivo chico.
6. En el Lienzo: **SONIDOS → CANCIONES → ↓ IMPORTAR DEL TRADUCTOR** y elige ese archivo. Los sonidos entran directo, al tempo y al tono de tu canción.
7. Si también quieres la canción armada: abre **LA CANCIÓN ENTERA** y toca **↓ GUARDAR TAMBIÉN LA CANCIÓN**. En el Lienzo elige SONIDOS + CANCIÓN.

Cada canción traducida queda en **CANCIONES YA TRADUCIDAS** (carpeta `traducciones/`): se vuelve a abrir sin esperar otra vez.

## Archivos
| Archivo | Qué hace |
|---|---|
| `servidor.py` | la app local: la página, traducir, sonidos, historial |
| `traductor.py` | escucha la canción: separa, compás, tono, escenas, patrones y recortes |
| `sonidos.py` | el banco: nombres (BAJO · DROP), frases de voz y los 12 propuestos |
| `escucha.py` | toca la traducción como el Lienzo y mide cuánto se parece |
| `web/index.html` | la pantalla |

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
