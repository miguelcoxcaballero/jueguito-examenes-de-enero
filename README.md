# Jueguito exámenes de enero

Juegos 3D en el navegador para preparar los exámenes de enero, empezando por los segundos parciales. El primero es Termodinámica.

- `juegos/estacion`: «Punto Triple», el juego principal. La línea que se sigue sale de `linea.js` y lo que dice la voz, de `guion.js`.
- `juegos/banco`: las máquinas, los problemas en papel y el simulacro, que Punto Triple reutiliza. `juegos/iso`: propuesta anterior.
- `contenido/`: temario, preguntas, demostraciones y problemas por asignatura (formato en `contenido/FORMATO.md`).
- `nucleo/`: motor 3D, guardado, cuenta, texto con fórmulas e interfaz comunes.
- `herramientas/`: validador de contenido y pruebas.

No hay compilación. Sirve la carpeta con cualquier servidor estático y abre `index.html`:

```bash
python3 -m http.server 8000
```

Comprobaciones:

```bash
node herramientas/validar.mjs
```

```bash
node herramientas/prueba_rondas.mjs
```

El progreso se guarda en el navegador y, si entras con Google, en tu Drive.

Modelos, texturas y HDRI: [Poly Haven](https://polyhaven.com), CC0. Usa three.js (MIT) y KaTeX (MIT). Fuente Archivo (OFL).

Voz sintética generada con [Supertonic 3](https://huggingface.co/Supertone/supertonic-3). Para rehacerla: `node herramientas/voces.mjs frases.txt` y `python herramientas/genera_voz.py frases.txt arte/voz M1` (igual con `herramientas/guion_voz.txt`).
