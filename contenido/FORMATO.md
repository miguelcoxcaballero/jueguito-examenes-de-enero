# Formato del contenido

Un módulo ES por tema en `contenido/<asignatura>/<tema>.js`, con `export default { ... }`. Los juegos leen este formato y no saben nada de la asignatura. Todo en español de España, claro y directo. Matemáticas en LaTeX entre `$...$` (KaTeX). Coma decimal en los textos (`0{,}622` dentro de LaTeX).

```js
import * as F from '../../nucleo/fluidos.js';           // solo si hace falta (propiedades reales)
import { n, entre, elige, redondea } from '../../nucleo/util.js';

export default {
  id: 'gases', titulo: 'Gases reales', corto: 'Gases reales',
  conceptos: [{
    id: 'boyle', titulo: 'Temperatura de Boyle',
    idea: 'Una o dos frases que se entienden a la primera.',
    teoria: ['Párrafo con $LaTeX$.', '...'],            // 2 a 6 párrafos: completo, no un resumen vago
    formulas: [{ tex: 'B(T_B)=0', nombre: 'Temperatura de Boyle', modo: 'memoriza' | 'deduce', cuando: 'cuándo se usa' }],
    trampa: 'El error típico y cómo evitarlo.',          // opcional
    ejemplo: 'Ejemplo numérico corto resuelto.',         // opcional
  }],
  preguntas: [{
    id: 'boyle-1', concepto: 'boyle', nivel: 1|2|3,
    enunciado: '...', opciones: ['...', '...', '...', '...'], correcta: 0,   // el juego las baraja
    porque: 'Por qué es esa y por qué fallan las otras (las que tengan miga).',
  }],
  derivaciones: [{                                       // demostraciones que caen en el examen
    id: 'boyle-vdw', concepto: 'boyle', titulo: 'Temperatura de Boyle de van der Waals', nivel: 2,
    pide: 'Obtén la temperatura de Boyle de un gas de van der Waals en función de $a$, $b$ y $R$.',
    origen: 'P2 enero 2025, problema 1' /* o null */,
    pasos: [{
      objetivo: 'Qué hay que conseguir ahora (sin revelar la respuesta).',
      tex: 'pv=\\frac{RT}{1-b/v}-\\frac{a}{v}',         // la línea correcta
      porque: 'Justificación que darías en el examen.',
      falsos: [{ tex: '...', error: 'Qué tiene mal' }],  // 2 o 3, errores REALES de alumno, no absurdos
    }],
    cierre: 'Resultado y comprobación de coherencia.',
  }],
  problemas: [{
    id: 'ciclo-verano', concepto: ['frigorifico'], titulo: '...', nivel: 1|2|3, origen: 'P2 enero 2026, problema 2 (50 %)' /* o 'Colección', 'Propio' */,
    receta: 'Nombre del tipo de problema', reconoce: 'Cómo reconocerlo en el enunciado',
    gen(r) {                                            // r() es un aleatorio [0,1) con semilla. gen(null) devuelve los datos EXACTOS del original
      const T1 = r ? entre(r, 5, 15, 1) : 10;
      // ... se calcula TODO aquí
      return {
        enunciado: 'Texto completo con los datos.',
        datos: [{ s: 'T_1', v: 283.15, u: 'K', n: 'Temperatura del evaporador' }],
        pasos: [{
          id: 'h1', pide: 'Entalpía a la entrada del compresor', s: 'h_1', u: 'kJ/kg',
          valor: 380.4, tol: 0.02,                      // tolerancia RELATIVA (o tolAbs si el valor puede rondar 0 o es una temperatura en °C)
          formula: 'h_1=h(T_1,p_1)',                    // la relación que hay que usar
          porque: 'Por qué se usa esta.',
          pista: 'Empujón sin dar el resultado.',
          falsos: [{ tex: '...', error: '...' }],       // 2 o 3 relaciones plausibles pero equivocadas en ESTE paso
          errores: [{ valor: 123, msg: 'Has usado °C en vez de K.' }],   // resultados que salen de fallos típicos, calculados
        }],
        cierre: 'Comprobación física del resultado: órdenes de magnitud, signo, límite.',
      };
    },
  }],
};
```

## Reglas

- **Cobertura total.** Cada apartado numerado del temario tiene su concepto y como mínimo una pregunta. Cada receta y cada examen real tiene su problema o derivación.
- **Los números se calculan**, no se copian. Con `gen(null)` se comprueba contra la solución del material.
- Si la solución oficial tiene un error o un redondeo raro, manda la física correcta y el matiz se cuenta en `cierre`.
- Cada paso pide **un** número que se obtiene en papel en 1 a 4 minutos con lo que ya se sabe (enunciado y pasos anteriores). Los rangos aleatorios siempre dan problemas físicamente razonables.
- Los `falsos` son fallos reales: dividir en vez de multiplicar por el rendimiento, °C por K, $u$ por $h$, presión total por parcial, signo, log por ln.
- Unidades de `u` en texto plano: `K`, `°C`, `kPa`, `bar`, `kJ/kg`, `kJ/(kg K)`, `kW`, `m/s`, `kg/s`, `kg/kg`, `%`, `-` (adimensional).
- No se copia texto literal del profesorado: se redacta de nuevo.
- `node herramientas/validar.mjs termo/<tema>` debe pasar sin errores.
