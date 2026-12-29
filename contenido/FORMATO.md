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

## Se aprende jugando, desde cero (obligatorio)

El jugador NO sabe nada del tema al empezar. No se le examina de nada que el juego no le haya hecho entender antes. El orden es siempre: algo concreto que pasa → él apuesta qué ocurrirá → lo ve → lo entiende con un ejemplo → aparece la fórmula como resumen de lo que ya ha visto. Y no puede sonar a libro ni a juego educativo.

Cada concepto lleva `intuicion`:
```js
intuicion: {
  gancho: 'Pinchas la rueda de la bici y el aire que sale está helado. Nadie lo ha enfriado.',   // escena real, visual, sorprendente. 1-2 frases, sin jerga ni símbolos
  apuesta: '¿De dónde sale ese frío?',                                                          // se contesta con intuición, no con estudio
  opciones: ['El aire gasta su propia energía en abrirse paso', 'La goma absorbe el calor', 'Dentro ya estaba frío'], correcta: 0,
  revela: 'Qué pasa de verdad, contado como a un amigo listo que no ha dado la asignatura. 2-4 frases, por qué engañaban las otras.',
  ejemplo: 'Un caso con números redondos que se siga de cabeza.',
  puente: 'La frase que convierte lo visto en la fórmula: «lo que sale menos lo que entra es lo que falta».',
  simbolos: [{ s: 'h', es: 'la energía que lleva encima cada kilo de fluido, contando el empujón para entrar' }],   // de la fórmula principal del concepto
}
```
Cada fórmula de `conceptos[].formulas` lleva `lee`: la fórmula leída en voz alta en lenguaje normal («el vapor que hay, partido por el que cabría»).

Cada problema devuelve en `gen()` además `historia`: la misma situación con los mismos datos, contada como un encargo de alguien a quien le pasa algo (un piloto, un camping, una cocina a 4.000 m, un buzo). Breve, concreta, con gracia seca y sin moraleja; prohibido «calcula», «determina» o «apartado». Y cada paso lleva:
- `duda`: la pregunta natural que uno se haría ahí («¿a cuánto sale el aire si el compresor fuera perfecto?»), sin decir la relación.
- `lee`: la relación de `formula` en lenguaje normal.
- `idea`: por qué toca eso ahora, para alguien que lo ve por primera vez, con una comparación o un caso de números redondos.
Cada paso de derivación lleva también `idea`.

## Nada de ejercicios disfrazados (obligatorio, manda sobre todo lo anterior)

Un enunciado con la interfaz cambiada no vale. En el juego no aparece nunca el `enunciado`, ni una lista de datos, ni una fórmula grande para elegir o rellenar. Solo existen dentro del simulacro. Lo que hay es una máquina, y el jugador mide, decide, ajusta y la arranca. La física decide. La exactitud exige las mismas cuentas que el examen.

Para que los juegos puedan hacerlo, cada `gen()` devuelve también:
- En cada elemento de `datos`: `mide: { con, en }`. `con` es uno de `termometro | manometro | caudalimetro | anemometro | higrometro | balanza | regla | vatimetro | placa | botella` (`placa`: lo que viene grabado en la máquina, como un rendimiento; `botella`: la etiqueta del fluido). `en` es el sitio físico, corto: «la boca de entrada», «el vidrio del evaporador».
- `sobran`: 1 o 2 datos que se pueden medir de verdad en esa máquina y NO hacen falta, con la misma forma que `datos`. Decidir qué medir es media asignatura.
- `desenlace: { mando, corto, largo, bien }`: qué toca el jugador al final para meter el resultado (una rueda, una válvula, un tope, unas pesas) y qué pasa físicamente si se queda corto, si se pasa y si acierta. Que se vea y se oiga: «se escarcha y se para», «el sello revienta», «la campana suena». Nunca «incorrecto».

`historia` no lleva la lista de datos: cuenta qué pasa y qué se quiere conseguir, en 1 o 2 frases. Los números se descubren midiendo.
Las fórmulas se escriben como las apuntaría alguien a mano en un margen: cortas, una idea por línea.
