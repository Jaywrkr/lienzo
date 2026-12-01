# Traductor

Convierte un track en una **canción del Lienzo** (un paquete `.paquete.json`): tempo, tono, partes → 8 escenas, ritmo de cada instrumento y sonidos nuevos para el bajo y la línea, creados a la medida del track.
Corre en tu compu: sin IA de pago, sin tokens, y la canción no sale de tu compu.

## Instalar (una sola vez)

### Windows
1. Instala Python desde https://www.python.org/downloads/ y marca **"Add python.exe to PATH"**.
2. Abre esta carpeta (`herramientas/traductor`).
3. Doble clic en **instalar.bat** (baja ~1 GB, tarda unos minutos).

### Mac
1. Instala Python desde https://www.python.org/downloads/
2. Abre esta carpeta (`herramientas/traductor`).
3. Doble clic en **instalar.command** (si el Mac lo bloquea: clic derecho → Abrir).

## Usar
1. Doble clic en **abrir.bat** (Windows) o **abrir.command** (Mac). Se abre el navegador en http://localhost:8797
2. Suelta una canción (mp3, wav, flac).
3. Toca **TRADUCIR** y espera (con Demucs, unos minutos por canción sin tarjeta gráfica).
4. Toca **↓ GUARDAR PAQUETE**.
5. En el Lienzo: **NUEVA CANCIÓN → ↓ IMPORTAR CANCIÓN** y elige el paquete. Se agrega al set sin borrar nada.

La primera vez que separa instrumentos, Demucs baja su modelo (~80 MB): necesita internet solo esa vez.

## Qué hace por dentro
| Paso | Herramienta (gratis, código abierto) |
|---|---|
| Separar batería, bajo, resto y voz | Demucs (si falla: filtros) |
| Tempo, compases, partes, tono | Librosa |
| Notas del bajo y de la línea | Basic Pitch |
| Sonidos nuevos | sintetizados desde cero con lo que mide del track (tono, cola, brillo) |

Formato del paquete: `PAQUETE.md` en la raíz del repo.
Por consola: `python traductor.py cancion.mp3 salida.paquete.json "NOMBRE"`.
