# Paquete de canción (`.paquete.json`)

Un paquete = **una canción de un set + los sonidos nuevos que necesita**.
Importarlo **agrega**: no borra ni cambia nada de lo que ya está en el lienzo.

Formas de importarlo:
- NUEVA CANCIÓN → `↓ IMPORTAR CANCIÓN`
- Arrastrar el archivo sobre el lienzo (compu)
- MIS CANCIONES → SUBIR ARCHIVO (si el archivo es un paquete, agrega en vez de reemplazar)

## Formato (v1)

```json
{
  "formato": "lienzo-paquete",
  "v": 1,
  "origen": "texto libre: de dónde salió",
  "cancion": {
    "n": "TOES",              // nombre (máx. 20)
    "g": "PRETTY TOES",       // etiqueta
    "su": "techno",           // suelo (género): una clave de SUELOS; si no existe → minimal
    "bpm": 127,               // v122, opcional: tempo propio de la canción (60–190); si no viene, el del suelo
    "key": -2,                // tono del lienzo (La = 0 … Sol = -2), como TONOS
    "maj": false,             // mayor / menor
    "f": {                    // figuras: clave corta (a-z0-9, máx. 8) → receta
      "k":  ["ktechno", 13, 5, 0, 0.9, 0, 0.55, "0 6 7 10 14|0 5 7 14 15"],
      "b8": ["tuvoz", 0, 5, 0, 0.75, -0.3, 0.72, "0 6 14", 2, "", "s808toes"]
    },
    "esc": ["k b8", "..."],   // hasta 8 escenas: claves de figuras separadas por espacio (máx. 16 por escena)
    "nom": ["INTRO", "..."],  // opcional: nombre de cada escena
    "len": [8, 8, 16, "..."]  // opcional: compases de cada escena (4, 8, 16 o 32)
  },
  "instrumentos": [           // sonidos nuevos → se instalan en MIS SONIDOS (máx. 200 en total, desde v121)
    { "id": "s808toes", "n": "808 TOES", "b": "<base64>" },
    { "id": "stoesk", "n": "KICK TOES", "b": "<base64>", "c": 1, "f0": 0 },     // v121: recorte del track (suena tal cual)
    { "id": "stoesb", "n": "BAJO TOES", "b": "<base64>", "c": 1, "f0": 62.5 }   // con tono: se afina a la tónica y sigue la nota de cada paso
  ]
}
```

### Receta de figura
`[tipo, variante, tamaño, giro, volumen, x, y, pasos, frase, efecto, sonido]`
- `tipo`: uno de `TY` (main.js). Para un sonido propio: `tuvoz` + `sonido` = id del instrumento.
- `x, y`: posición dentro del barrio, fracción del radio (−1..1).
- `pasos`: pasos 0–15 separados por espacio; `|` separa vueltas (1, 2, 4 u 8).
  Desde v120 cada paso puede llevar detalle: `paso/fuerza/nota/corrimiento` (campos vacíos = normal). Ej. `0 4/0.45 8/0.8` (acentos), `3//0 7//7 11//3` (notas en semitonos desde la tónica de la canción), `6///0.25` (suena ¼ de paso tarde). Fuerza 0.1–1, nota −36…36, corrimiento −0.45…0.45 de paso. La nota exacta solo aplica a sonidos que siguen el tono.
- `frase`: 1, 2, 4 u 8. `efecto`: '', 'eco', 'pasaaltos', 'sala'…

### Instrumento (sonido)
- `id`: `s` + 1–14 letras/números. Si ya está instalado, no se duplica.
- `b`: audio mono, PCM 16 bits little-endian, **22050 Hz**, en base64 (máx. 400 000 caracteres ≈ 6 s).
- Con tono claro (70–900 Hz), el Lienzo lo afina solo al tono de la canción.
