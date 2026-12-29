# Jueguito exámenes de enero

Juegos 3D en el navegador para preparar los exámenes de enero, empezando por los segundos parciales. El primero es Termodinámica.

- `juegos/`: un juego por carpeta. `banco` es «Banco de pruebas».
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
