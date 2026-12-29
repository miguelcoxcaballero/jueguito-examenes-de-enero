// Termodinámica, 2.º parcial: cambios de fase y máquinas frigoríficas.
// Textos en String.raw (L) para escribir LaTeX sin duplicar barras. `correcta` es siempre 0: el juego baraja las opciones.
import * as F from '../../nucleo/fluidos.js';
import { n, nt, entre, elige, redondea } from '../../nucleo/util.js';

const L = String.raw, K0 = 273.15, P0 = 101325;
const f2 = l => l.map(([tex, error]) => ({ tex, error }));
const C = (id, titulo, idea, teoria, formulas, extra = {}) => ({ id, titulo, idea, teoria, formulas: formulas.map(([tex, nombre, modo, cuando]) => ({ tex, nombre, modo, cuando })), ...extra });
const Q = (id, concepto, nivel, enunciado, opciones, porque) => ({ id, concepto, nivel, enunciado, opciones, correcta: 0, porque });
const D = (id, concepto, titulo, nivel, origen, pide, pasos, cierre) => ({ id, concepto, titulo, nivel, pide, origen, cierre, pasos: pasos.map(([objetivo, tex, porque, falsos]) => ({ objetivo, tex, porque, falsos: f2(falsos) })) });
/** Paso de problema. tol: número = relativa; {abs:x} = absoluta. */
const P = (id, pide, s, u, valor, tol, formula, porque, pista, falsos, errores = []) => ({ id, pide, s, u, valor, ...(typeof tol === 'number' ? { tol } : { tolAbs: tol.abs }), formula, porque, pista, falsos: f2(falsos), errores: errores.map(([valor, msg]) => ({ valor, msg })) });
const dato = (s, v, u, nombre) => ({ s, v, u, n: nombre });
const dec = (x, d) => +x.toFixed(d);
/** Tabla en LaTeX: cabecera y filas ya formateadas. */
const tabla = (cab, filas) => '$\\begin{array}{' + 'c'.repeat(cab.length) + '}' + cab.join('&') + '\\\\\\hline ' + filas.map(f => f.map(x => typeof x === 'number' ? nt(x, 7) : x).join('&')).join('\\\\') + '\\end{array}$';
/** Fila de saturación redondeada como en una tabla impresa (t en °C, p en bar, v en m³/kg, energías en kJ/kg). */
const fila = (f, t, d = 1) => { const s = F.satT(f, t + K0); return { t, p: redondea(s.p / 1e5, 4), vl: redondea(s.vl, 4), vv: redondea(s.vv, 4), ul: dec(s.ul, d), uv: dec(s.uv, d), hl: dec(s.hl, d), hv: dec(s.hv, d), l: dec(dec(s.hv, d) - dec(s.hl, d), d), sl: dec(s.sl, 3), sv: dec(s.sv, 3) }; };
const NOMBRE = { Agua: 'agua', Butano: 'butano', Propano: 'propano', Metano: 'metano', Nitrogeno: 'nitrógeno', Amoniaco: 'amoniaco' };
/** Los cuatro puntos del ciclo de Rankine inverso con propiedades reales. Temperaturas en °C. */
function ciclo(f, Te, Tc, T1, T3) {
  const e = F.satT(f, Te + K0), c = F.satT(f, Tc + K0), a = F.vapTp(f, T1 + K0, e.p), b = F.vapPs(f, c.p, a.s), l = F.liqT(f, T3 + K0);
  return { p1: e.p / 1e5, p2: c.p / 1e5, h1: a.h, h2: b.h, T2: b.T - K0, h3: l.h, hLe: e.hl, hVe: e.hv, hLc: c.hl, hVc: c.hv };
}

// ───────────────────────────── CONCEPTOS ─────────────────────────────
const conceptos = [
C('cinco-lineas', 'Las cinco líneas de las que sale todo', 'Primer principio en flujo, $g_1=g_2$, calor latente, título y gas ideal. Con esas cinco líneas reconstruyes el tema entero.', [
  L`Todo el bloque se apoya en muy poco. Para un equipo estacionario (compresor, condensador, válvula, evaporador) el balance por kilogramo es $q-w=\Delta h$, con las energías cinética y potencial despreciadas. En dos fases que conviven, $g_1=g_2$, y como $dg=-s\,dT+v\,dp$ de ahí sale Clapeyron en cuatro renglones.`,
  L`El calor latente es el calor de un cambio de fase completo por kilogramo. Ocurre a $p$ y $T$ constantes: a $p$ constante el calor es $\Delta h$, y a $T$ constante y de forma reversible es $T\Delta s$. Por eso $l=\Delta h=T\Delta s$, y por eso mismo $\Delta g=\Delta h-T\Delta s=0$.`,
  L`El título $x=m_V/m$ reparte la masa dentro de la campana. El gas ideal $pv=RT$ solo se le aplica al vapor, con la $R$ del gas concreto: $R=\tilde R/M$.`,
  L`Convenio de signos de la asignatura: $q>0$ si entra al sistema y $w>0$ si lo hace el sistema. En el compresor sale $w<0$; las potencias se dan luego en valor absoluto.`,
], [
  [L`q-w=\Delta h`, 'Primer principio en un equipo estacionario', 'memoriza', 'Compresor, válvula, condensador, evaporador, turbina. Por kilogramo de fluido.'],
  [L`dg=-s\,dT+v\,dp`, 'Diferencial del potencial de Gibbs', 'memoriza', 'Punto de partida de Clapeyron.'],
  [L`l=T\Delta s=\Delta h`, 'Calor latente', 'memoriza', 'Cualquier cambio de fase a $p$ y $T$ constantes. Final menos inicial.'],
], { trampa: L`Escribir $l=\Delta u$. Al vaporizar, el fluido empuja el entorno y gasta $p\,\Delta v$: $\Delta u=l-p\,\Delta v$, que en el agua a 100 °C es un 7–8 % menos.`, ejemplo: L`Agua a 100 °C: $l=2257$ kJ/kg y $p\,v_V=101{,}3\cdot1{,}673=169$ kJ/kg. Entonces $\Delta u\approx2257-169=2088$ kJ/kg, y $\Delta s=2257/373{,}15=6{,}05$ kJ/(kg K).` }),

C('fases', 'Fases, regiones y nombres de los cambios', 'En el diagrama p-T cada región es una fase, cada línea un empate entre dos y el punto triple un empate a tres.', [
  L`Una fase es una porción de materia homogénea: sus propiedades intensivas son las mismas en todos sus puntos. Un vaso con agua y hielo tiene una sola sustancia y dos fases.`,
  L`En el diagrama p-T las regiones son superficies con una sola fase, donde $p$ y $T$ se eligen por separado. Las líneas son pares de fases en equilibrio: fijada $T$, la $p$ ya no se elige. En el punto triple conviven sólido, líquido y vapor y no queda ninguna libertad.`,
  L`La línea líquido-vapor termina en el punto crítico. Por encima de $T_c$ no se puede licuar el gas solo comprimiendo: se pasa de fluido ligero a fluido denso sin que aparezca nunca una superficie de separación. La línea de fusión no tiene punto crítico conocido.`,
  L`Fusión, vaporización y sublimación absorben calor ($l>0$). Solidificación, condensación y sublimación inversa lo ceden. Para orientarte en cualquier diagrama p-T: al ir hacia la derecha (calentar a $p$ constante) apareces en la fase de mayor entropía; al ir hacia abajo (bajar $p$ a $T$ constante) apareces en la de mayor volumen.`,
], [[L`\text{grados de libertad}=c+2-\varphi`, 'Regla de las fases', 'memoriza', 'Sustancia pura ($c=1$): una fase, 2; dos fases, 1; tres fases, 0.']],
{ trampa: L`Creer que comprimiendo vapor a $T$ constante siempre sale líquido. Si $T<T_3$ se cruza la línea de sublimación y sale sólido directamente. En el agua, si sigues subiendo la presión, ese hielo acaba fundiendo porque su línea de fusión se inclina a la izquierda.` }),

C('equilibrio-g', 'Condición de equilibrio: g₁ = g₂', 'Dos fases conviven cuando a ninguna molécula le sale a cuenta cambiarse: el potencial de Gibbs por kilogramo es el mismo en las dos.', [
  L`Encierra una sustancia pura en un cilindro con émbolo, a $T$ y $p$ fijadas desde fuera. En esas condiciones el equilibrio es el mínimo de $G$. Si pasa una masa $dm$ de una fase a la otra, en el mínimo $G$ no puede cambiar en primer orden.`,
  L`Con $G=m_1g_1+m_2g_2$ y masa total constante, $dG=(g_2-g_1)\,dm_2$. Como $dm_2$ puede ser positivo o negativo, la única forma de que $dG=0$ siempre es $g_1=g_2$.`,
  L`Es una tercera igualdad, además de $T_1=T_2$ (equilibrio térmico) y $p_1=p_2$ (mecánico). Fíjate en que las masas de cada fase no aparecen: con las dos fases en equilibrio puedes tener un 1 % o un 99 % de vapor a la misma $p$ y $T$.`,
  L`Si el recipiente es rígido y a $T$ constante, lo que se minimiza es $F$, con $m_1v_1+m_2v_2=V$ fijo. El resultado es $f_1+pv_1=f_2+pv_2$, o sea, otra vez $g_1=g_2$. La condición no depende de cómo esté encerrada la sustancia.`,
], [[L`g_1(T,p)=g_2(T,p)`, 'Equilibrio entre dos fases', 'memoriza', 'Sustancia pura con dos fases en contacto.']],
{ trampa: L`Poner $s_1=s_2$, $v_1=v_2$ o $h_1=h_2$. Justo esas son las que saltan en el cambio de fase. Solo $g$ (con $T$ y $p$) es igual.` }),

C('estabilidad', 'Estabilidad: gana la fase con menor g', 'Fuera de la línea de equilibrio toda la masa se va a la fase de menor g. Y una fase, sola, solo es estable si cv > 0 y χT > 0.', [
  L`Dibuja $g$ frente a $T$ a presión fija. Cada fase es una curva decreciente cuya pendiente es $-s$. El vapor, que tiene la entropía mayor, es la que baja más deprisa: por eso gana a temperaturas altas. La sustancia sigue siempre la curva más baja y cada quiebro es un cambio de fase.`,
  L`Prolongar una curva más allá del corte da estados metaestables: líquido sobrecalentado, vapor subenfriado, agua líquida bajo cero. Duran un rato porque para empezar el cambio hace falta un núcleo (una burbuja, una gota, una mota de polvo).`,
  L`Cada fase debe ser también estable frente a sus propias fluctuaciones. Si a $T$ constante una parte se expande $\delta v$ y otra igual se comprime $\delta v$, $F$ no puede bajar: $(\partial^2f/\partial v^2)_T>0$. Como $p=-(\partial f/\partial v)_T$, eso es $(\partial p/\partial v)_T<0$, es decir, $\chi_T>0$. Con intercambios de energía a $v$ constante, el máximo de $S$ exige $c_v>0$.`,
  L`Las isotermas de Van der Waals por debajo de $T_c$ tienen un tramo con $(\partial p/\partial v)_T>0$. Ahí la fase homogénea es inestable: se separa en líquido y vapor, y la isoterma real es un segmento horizontal a la presión de saturación.`,
], [
  [L`\left(\frac{\partial p}{\partial v}\right)_T<0\;\Rightarrow\;\chi_T>0`, 'Estabilidad mecánica', 'deduce', 'Decidir qué tramo de una isoterma es físico.'],
  [L`c_v>0`, 'Estabilidad térmica', 'deduce', 'Toda fase estable.'],
], { trampa: L`Decir que gana la fase de menor $h$ o de mayor $s$. A $T$ y $p$ dadas compiten las dos cosas a la vez y el árbitro es $g=h-Ts$.` }),

C('primer-orden', 'Transiciones de primer orden: saltan las derivadas de g', 'En el cambio de fase g no salta, pero sí sus primeras derivadas: la entropía y el volumen.', [
  L`En la línea de equilibrio $g$ vale lo mismo en las dos fases, así que es continua. Sus primeras derivadas, $s=-(\partial g/\partial T)_p$ y $v=(\partial g/\partial p)_T$, no lo son: saltan de golpe. De ahí el nombre, transición de primer orden.`,
  L`El salto de entropía es el calor latente dividido por la temperatura, $\Delta s=l/T$. El de volumen es el que separa $v_L$ de $v_V$ en la campana. Los dos saltos juntos dan la pendiente de Clapeyron.`,
  L`Durante el cambio entra calor y la temperatura no se mueve: $c_p=(\partial h/\partial T)_p$ se hace infinito. Por eso $\int c_p\,dT$ no sirve para contar ese calor y hay que sumar $l$ aparte.`,
  L`Al acercarse al punto crítico los dos saltos se cierran a la vez: $\Delta s\to0$ y $\Delta v\to0$, y con ellos $l\to0$. En el crítico ya no hay dos fases que distinguir.`,
], [
  [L`\Delta g=0,\qquad\Delta s=\frac lT`, 'Saltos en el cambio de fase', 'deduce', 'Rellenar la entropía que falta en una tabla: $s_V=s_L+l/T$.'],
  [L`s=-\left(\frac{\partial g}{\partial T}\right)_p,\quad v=\left(\frac{\partial g}{\partial p}\right)_T`, 'Derivadas de g', 'deduce', 'Interpretar la gráfica g-T o g-p.'],
], { ejemplo: L`Agua a 100 °C: $\Delta s=2257/373{,}15=6{,}05$ kJ/(kg K), y $\Delta g=2257-373{,}15\cdot6{,}05=0$.` }),

C('clapeyron', 'Clausius-Clapeyron: la pendiente de la línea de equilibrio', 'Si te mueves por la línea de equilibrio, las dos g cambian lo mismo. Eso fija la pendiente dp/dT.', [
  L`Toma dos puntos muy próximos A y B de la línea. En los dos hay empate, así que $dg_1=dg_2$. Con $dg=-s\,dT+v\,dp$ en cada fase queda $(v_2-v_1)\,dp=(s_2-s_1)\,dT$, y con $\Delta s=l/T$ sale la ecuación de Clausius-Clapeyron.`,
  L`Es exacta: no supone gas ideal ni $l$ constante. Vale para vaporización, sublimación, fusión y también para el paso entre dos sólidos (los hielos Ih, III y V).`,
  L`Los tres incrementos ($\Delta s$, $\Delta v$, $l$) se toman en el mismo sentido, final menos inicial. Si inviertes el sentido cambian de signo a la vez y la pendiente queda igual.`,
  L`La fusión tiene $\Delta v$ minúsculo (unos $10^{-4}$ m³/kg) y por eso su línea es casi vertical: en el agua, unos $-124$ bar por grado. En la vaporización $\Delta v$ es miles de veces mayor y la pendiente es suave: en el propano a 20 °C, 0,22 bar por grado.`,
], [[L`\frac{dp}{dT}=\frac{\Delta s}{\Delta v}=\frac{l}{T\,(v_2-v_1)}`, 'Clausius-Clapeyron', 'memoriza', 'Siempre que haya dos fases en equilibrio. $T$ en K, $l$ en J/kg, $v$ en m³/kg.']],
{ trampa: L`Usar °C, o meter $l$ en kJ/kg y esperar pascales. Comprueba: J/kg entre K·m³/kg es Pa/K.`, ejemplo: L`Propano a 20 °C: $l=343{,}9$ kJ/kg y $\Delta v=0{,}053251$ m³/kg. $\dfrac{343\,900}{293{,}15\cdot0{,}053251}=22\,030$ Pa/K, o sea, 0,22 bar por grado.` }),

C('signos', 'Signos y punto triple', 'l es positivo al ganar desorden. En vaporización y sublimación la pendiente es siempre positiva; en la fusión manda si el sólido flota.', [
  L`Al fundir, vaporizar o sublimar, $l>0$. El vapor ocupa siempre más que las fases condensadas, luego $\Delta v>0$ y las líneas líquido-vapor y sólido-vapor suben hacia la derecha en todas las sustancias.`,
  L`En la fusión $\Delta v=v_L-v_S$ puede tener cualquier signo. Casi todo se dilata al fundir: el sólido se hunde en su líquido y la pendiente es positiva, así que apretar ayuda a solidificar. El agua se contrae: el hielo flota, la pendiente es negativa y apretar ayuda a fundir.`,
  L`En el punto triple puedes ir de sólido a vapor directamente o pasando por líquido. Como $h$ es función de estado, $l_{sub}=l_{fus}+l_{vap}$. Es la vía para calcular el calor de fusión cuando solo te dan las curvas de vapor.`,
  L`Como $l_{sub}>l_{vap}$ y en ambas el volumen que cuenta es el del vapor, la línea de sublimación llega al triple más empinada que la de vaporización. Un diagrama dibujado al revés implicaría $l_{fus}<0$: imposible.`,
], [
  [L`l_{sub}=l_{fus}+l_{vap}`, 'Suma de calores latentes en el triple', 'deduce', 'Obtener el que falta por diferencia.'],
  [L`\left(\frac{dp}{dT}\right)_{sub}>\left(\frac{dp}{dT}\right)_{vap}`, 'Pendientes en el triple', 'deduce', 'Dibujar o criticar un diagrama p-T.'],
], { trampa: L`Pensar que al condensar la pendiente se vuelve negativa. Cambian a la vez $l$ y $\Delta v$, y el cociente es el mismo: la línea es una sola.` }),

C('clapeyron-lv', 'Clapeyron integrada para líquido-vapor', 'Con tres hipótesis (líquido despreciable, vapor ideal, l constante) la pendiente se convierte en una curva p(T).', [
  L`La forma exacta da la pendiente en un punto. Para tener $p(T)$ hay que integrar, y para eso escribes tres hipótesis: $v_L\ll v_V$, vapor ideal $v_V=RT/p$ y $l$ constante en el intervalo. Escríbelas en el examen: puntúan.`,
  L`Queda $dp/p=(l/R)\,dT/T^2$, cuya integral es $\ln(p/p_0)=\dfrac lR\left(\dfrac1{T_0}-\dfrac1T\right)$. Si $T>T_0$ el paréntesis es positivo y $p>p_0$: más temperatura, más presión de saturación.`,
  L`Con ella se calcula a qué presión hierve algo a una temperatura dada, o al revés. Hervir es que la presión de saturación iguale a la exterior: en una montaña el agua hierve antes de los 100 °C; en una olla a presión, después.`,
  L`En el laboratorio (PL5) se usa al revés: se mide $p(T)$, se representa $\ln p$ frente a $1/T$, sale casi una recta y su pendiente es $-l/R$. Se obtiene un calor latente sin medir ningún calor.`,
  L`También sirve para sublimación, con $v_S\ll v_V$. No sirve para la fusión: allí no hay vapor.`,
], [[L`\ln\frac p{p_0}=\frac lR\left(\frac1{T_0}-\frac1T\right)`, 'Clapeyron integrada (líquido-vapor)', 'deduce', 'Conoces un punto de ebullición y $l$, y te piden otro.'],
  [L`R=\frac{\tilde R}{M}=\frac{8314}{M}`, 'Constante del gas concreto', 'memoriza', 'Cuando $l$ va por kilogramo. $M$ en kg/kmol, $R$ en J/(kg K).']],
{ trampa: L`$l$ en kJ/kg con $R$ en J/(kg K): el exponente sale mil veces menor y la presión «no cambia». La otra clásica es usar °C dentro de $1/T$.`, ejemplo: L`Agua a 1,985 bar y 120 °C, $l=2202{,}6$ kJ/kg. A 130 °C: $p=1{,}985\exp\!\left[\dfrac{2\,202\,600}{461{,}5}\left(\dfrac1{393}-\dfrac1{403}\right)\right]=2{,}68$ bar. La tabla dice 2,70.` }),

C('clapeyron-fusion', 'Clapeyron integrada para la fusión', 'Sin vapor de por medio no hay gas ideal: Δv y l son casi constantes y sale un logaritmo de T.', [
  L`Entre sólido y líquido los dos volúmenes son parecidos: no puedes despreciar ninguno, y $pv=RT$ no pinta nada. A cambio, los dos son casi constantes, y $l_F$ también.`,
  L`Separando variables, $dp=\dfrac{l_F}{v_L-v_S}\dfrac{dT}{T}$. Integrando desde un punto conocido, $p-p_0=\dfrac{l_F}{v_L-v_S}\ln\dfrac T{T_0}$. A la izquierda va una resta de presiones, no un cociente.`,
  L`En el agua el factor $l_F/\Delta v$ vale unos $-3{,}38\cdot10^9$ Pa. Bajar la fusión 3 °C pide unos 374 bar de más. La curva es casi vertical, y por eso el punto triple del agua se puede tomar a 273 K sin calcular nada.`,
  L`Cerca de $T_0$, $\ln(T/T_0)\approx(T-T_0)/T_0$ y la curva es prácticamente una recta.`,
], [[L`p-p_0=\frac{l_F}{v_L-v_S}\ln\frac T{T_0}`, 'Clapeyron integrada (fusión)', 'deduce', 'Hielo y agua, metales, polímeros: dos fases condensadas con $\\Delta v$ constante.']],
{ trampa: L`Escribir $v_S-v_L$ en el denominador. Al fundir, el final es el líquido: $v_L-v_S=1/\rho_L-1/\rho_S$.`, ejemplo: L`Hielo a −3 °C: $\Delta v=1/1000-1/910=-9{,}89\cdot10^{-5}$ m³/kg, y $p-p_0=-3{,}381\cdot10^9\ln(270/273)=3{,}74\cdot10^7$ Pa.` }),

C('ajuste-latente', 'Del ajuste p(T) al calor latente', 'Te dan una curva con constantes: deriva, sustituye en Clapeyron y despeja l. Es la cuestión corta más repetida.', [
  L`Da igual la forma de la curva: el método es siempre derivar y meter el resultado en $l=T\,\Delta v\,dp/dT$. Cambian las constantes y poco más.`,
  L`Si la curva viene como $\ln p$, no la pases a exponencial. Con líquido despreciable y vapor ideal, $\dfrac{d\ln p}{dT}=\dfrac{l}{RT^2}$ y la presión desaparece sola: $l=RT^2\,\dfrac{d\ln p}{dT}$.`,
  L`Si el enunciado te da $\Delta v$ (una constante, una función de $T$, dos densidades), úsalo tal cual en la forma exacta. Meter gas ideal ahí es ignorar un dato.`,
  L`Los tres ajustes típicos: August $\ln p=A-B/T$ da $l=RB$, constante. Antoine $\ln p=A-B/(T+C)$ da $l=RB\,[T/(T+C)]^2$. Con término logarítmico $\ln p=A-B/T-C\ln T$ sale $l=R(B-CT)$, lineal en $T$.`,
  L`Si el logaritmo es decimal, $\ln p=2{,}3026\log p$: toda la pendiente se multiplica por $\ln10$. Las unidades de $p$ dan igual, solo cambian la constante $A$.`,
], [
  [L`l=RT^2\,\frac{d\ln p}{dT}`, 'Latente desde un ajuste (con vapor)', 'deduce', 'Líquido-vapor o sólido-vapor, sin $\\Delta v$ en el enunciado.'],
  [L`l=T\,\Delta v\,\frac{dp}{dT}`, 'Latente desde un ajuste (general)', 'deduce', 'Cuando te dan $\\Delta v$, o en una fusión.'],
], { trampa: L`Olvidar $\ln10$ con logaritmos decimales, o la regla de la cadena en Antoine: la derivada de $-B/(T+C)$ es $+B/(T+C)^2$.`, ejemplo: L`$\ln p=12{,}77-4751/T$ con $R=461{,}5$: $l=461{,}5\cdot4751=2{,}193\cdot10^6$ J/kg = 2193 kJ/kg.` }),

C('critico', 'Límites: cerca del punto crítico todo falla', 'El calor latente real cae a cero en el punto crítico. August y Antoine no se enteran.', [
  L`En el crítico $v_L=v_V$ y $s_L=s_V$: no hay nada que vaporizar y $l=0$. En las tablas del agua, $l$ baja de 2500 kJ/kg a 0 °C a 2257 a 100 °C, y luego se desploma al acercarse a 374 °C.`,
  L`August ($\ln p=A-B/T$) lleva implícito $l$ constante. Antoine lo deja bajar, pero poco: en el crítico del agua predice todavía unos 2100 kJ/kg.`,
  L`Cerca del crítico fallan además las otras dos hipótesis: $v_L$ ya es comparable a $v_V$, y el vapor está muy lejos de ser ideal ($Z$ se acerca a 0,2–0,3).`,
  L`Para examinar una ecuación propuesta, evalúala en el crítico. En variables reducidas $T_r=p_r=1$, así que $\ln p_r$ debe dar 0. Es una condición necesaria sobre el punto; que además la pendiente lleve a $l=0$ es otra exigencia que muchas correlaciones no cumplen.`,
], [[L`T\to T_c:\quad\Delta v\to0,\;\Delta s\to0,\;l\to0`, 'Límite crítico', 'memoriza', 'Comprobar correlaciones y descartar extrapolaciones.']],
{ trampa: L`Dar por buena una correlación porque pasa por el punto crítico. La extensión de August del examen de 2018 pasa por él (residuo −0,006), pero su $l$ allí vale $7{,}4\,RT_c$, no cero.` }),

C('calentar-isobaro', 'Calentar a presión constante: los cinco estados', 'Líquido subenfriado, líquido saturado, vapor húmedo, vapor saturado y vapor sobrecalentado. En el tramo húmedo T no se mueve.', [
  L`Calienta 1 kg de agua a 1 atm desde 0 °C. Hasta 100 °C es líquido subenfriado. A 100 °C, justo antes de la primera burbuja, es líquido saturado. Mientras hierve hay mezcla (vapor húmedo) a 100 °C clavados. Con la última gota es vapor saturado. A partir de ahí, vapor sobrecalentado.`,
  L`De 0 a 100 °C hacen falta 419 kJ/kg. Para evaporarlo a 100 °C, 2257: más de cinco veces esa cantidad. Ese es el truco de todas las máquinas de cambio de fase, mucho calor por kilogramo sin variar la temperatura.`,
  L`Con una sola fase, $p$ y $T$ son independientes y bastan para fijar el estado. Dentro de la campana van atadas y hace falta otro dato: el título, o $v$, o $h$, o $s$.`,
  L`Para saber en qué región estás: compara $T$ con $T_{sat}(p)$, o tu $v$ (o $h$, o $s$) con los valores de líquido y vapor saturados a esa presión. Entre medias, mezcla.`,
], [[L`y_L<y<y_V\;\Rightarrow\;\text{mezcla a }T_{sat}(p)`, 'Decidir la región', 'deduce', '$y$ puede ser $v$, $u$, $h$ o $s$ a la presión dada.']],
{ trampa: L`«Agua a 1,013 bar y 100 °C» no define un estado: puede ser líquido saturado, vapor saturado o cualquier mezcla.` }),

C('titulo', 'Título: la media ponderada que sirve para todo', 'x es la fracción de la masa que está en vapor, y cualquier propiedad por kilogramo de la mezcla es la media ponderada con x.', [
  L`$x=m_V/m$. Vale 0 en líquido saturado y 1 en vapor saturado. Fuera de la campana no está definido: ni 0 ni 1.`,
  L`Las propiedades extensivas se suman: $V=m_Lv_L+m_Vv_V$. Dividiendo entre $m$ sale $v=(1-x)v_L+xv_V=v_L+x(v_V-v_L)$. Igual con $u$, $h$ y $s$, porque también son por kilogramo.`,
  L`Despejando, $x=\dfrac{v-v_L}{v_V-v_L}$. Gráficamente es la regla de la palanca: distancia de tu punto al líquido, dividida por la anchura entera de la campana.`,
  L`Masa y volumen cuentan cosas distintas. La fracción de volumen ocupada por vapor es $xv_V/v$, y como $v_V\gg v_L$ suele ser enorme aunque $x$ sea pequeño.`,
  L`Si el dato está entre dos filas de la tabla, primero interpola las dos filas y luego aplica el título. Y ojo con las columnas de $v_L$ que vienen multiplicadas por $10^3$.`,
], [
  [L`x=\frac{m_V}{m}`, 'Definición de título', 'memoriza', 'Dentro de la campana.'],
  [L`y=(1-x)\,y_L+x\,y_V\iff x=\frac{y-y_L}{y_V-y_L}`, 'Regla de mezcla', 'deduce', 'Con $y=v,u,h,s$. No con la densidad.'],
], { trampa: L`Aplicar la media a la densidad: $\rho\ne(1-x)\rho_L+x\rho_V$. Se promedia $v$, que es por unidad de masa.`, ejemplo: L`Bombona con un 10 % de masa de vapor, $v_L=0{,}001999$ y $v_V=0{,}05525$: $v=0{,}007324$ m³/kg, y el vapor ocupa $0{,}1\cdot0{,}05525/0{,}007324=75$ % del volumen.` }),

C('rigido', 'Recipiente rígido: v manda', 'En una bombona cerrada no cambian ni V ni m, así que v es el mismo aunque la calientes. Lo que cambia es la fila de la tabla.', [
  L`Con $V$ y $m$ fijos, $v=V/m$ es constante. Al calentar cambian $v_L(T)$ y $v_V(T)$, y con el mismo $v$ sale otro título.`,
  L`Si sale masa a $T$ constante, la fila es la misma y lo que cambia es $v=V/m$: queda menos masa en el mismo volumen, $v$ sube y el título también.`,
  L`Mientras queden las dos fases, la presión es la de saturación a esa temperatura, haya mucho o poco líquido. Por eso el manómetro de una bombona no avisa de cuánto queda. Solo cae al acabarse el líquido: en ese instante $x=1$ y $m=V/v_V$.`,
  L`El límite por el otro lado es $x=0$: $m=V/v_L$. Entre $V/v_V$ y $V/v_L$ caben todas las masas que dan esa misma presión.`,
  L`Si $v<v_c$, al calentar la bombona cerrada el líquido se dilata, el vapor va desapareciendo y se llega a la rama de líquido. A partir de ahí la presión se dispara: por eso no se llenan del todo.`,
  L`El calor a volumen constante es $Q=m(u_2-u_1)$, con $u$, no con $h$: las paredes no se mueven y no hay trabajo.`,
], [
  [L`v=\frac Vm=\text{cte}\;\text{(cerrado y rígido)}`, 'Isócora', 'deduce', 'Bombonas y depósitos que se calientan o enfrían.'],
  [L`\frac V{v_V}\le m\le\frac V{v_L}`, 'Masas con dos fases', 'deduce', 'Última gota y llenado máximo.'],
  [L`Q=m\,(u_2-u_1)`, 'Calor a volumen constante', 'deduce', 'Depósito cerrado, sin trabajo de eje.'],
], { trampa: L`Pensar que consumir la mitad del gas baja la presión a la mitad. Eso sería un gas a $T$ constante; aquí hay líquido que repone el vapor.` }),

C('extraccion', 'Calor al extraer vapor: masa evaporada por l', 'Si de un recipiente rígido sale vapor saturado a T constante, el calor que absorbe es exactamente la masa evaporada por el calor latente.', [
  L`El balance del recipiente es $Q=\Delta U+m_{sale}h_V$: el calor paga lo que cambia la energía interna y la entalpía que se lleva el vapor.`,
  L`Parece que $Q=(m_{L1}-m_{L2})\,l$ fuera un atajo, pero es exacto. A $T$ constante $u=h-pv$ con $p$ fija y, como el volumen total no cambia, el término $p\,\Delta V$ se anula. Los términos con $\Delta m_V$ se cancelan y queda la masa de líquido desaparecida por $h_V-h_L$.`,
  L`Ojo: lo que se evapora no es lo que sale. Parte del vapor nuevo se queda rellenando el hueco del líquido: $m_{sale}=m_{evap}(1-v_L/v_V)$. En el agua a 120 °C la diferencia es del 0,12 %; en el propano a 20 °C, del 3,6 %.`,
  L`Con una válvula que fija la presión, la presión fija la temperatura. Cambiar el calor que entra no cambia $T$: cambia el caudal, $\dot m\approx\dot Q/l$. Bajar el fuego de una olla que ya pita no la enfría, solo gasta menos.`,
  L`Si el recipiente es adiabático, el calor de evaporación sale del propio líquido, que se enfría, y la presión cae con él. Entonces $U_1=U_0-m_{sale}h_V$ y hay que iterar con la tabla: supones una fila, sacas $x$ con la energía y compruebas que el volumen quepa.`,
], [
  [L`Q=(m_{L,1}-m_{L,2})\,l`, 'Calor de extracción isoterma', 'deduce', 'Sale vapor saturado de un recipiente rígido a $T$ constante.'],
  [L`m_{sale}=m_{evap}\left(1-\frac{v_L}{v_V}\right)`, 'Lo que sale y lo que se evapora', 'deduce', 'Afinar el gasto de una válvula.'],
  [L`U_1=U_0-m_{sale}\,h_V`, 'Extracción adiabática', 'deduce', 'Depósito aislado, con iteración en la tabla.'],
], { trampa: L`Multiplicar $l$ por la masa que ha salido. Con propano te equivocas un 3,6 %; cerca del crítico, muchísimo más.` }),

C('diagrama-ph', 'El diagrama p-h', 'Isobaras horizontales, isentálpicas verticales, isotermas que quiebran en la campana e isentrópicas inclinadas a la derecha.', [
  L`La campana separa tres zonas: líquido a la izquierda, mezcla dentro, vapor sobrecalentado a la derecha. El punto crítico está en la cima.`,
  L`Condensador y evaporador son horizontales, porque trabajan a $p$ constante. La válvula es una vertical, porque $h$ no cambia. Eso ya son tres de las cuatro líneas del ciclo.`,
  L`Las isotermas cambian de dirección: casi verticales en el líquido, horizontales en la campana (allí $T$ fija $p$) y en descenso en el vapor, cada vez más verticales al bajar la presión, porque el gas ideal cumple $h=h(T)$.`,
  L`Las isentrópicas suben inclinadas hacia la derecha en la zona de vapor. Como $(\partial h/\partial p)_s=v>0$, comprimir siempre aumenta $h$, y tanto más cuanto mayor es $v$: el vapor cuesta mucho, el líquido casi nada.`,
  L`En el líquido $h$ apenas depende de $p$: la entalpía de un líquido subenfriado es, con muy buena aproximación, la $h_L$ de la tabla a su misma temperatura.`,
  L`Antes de leer nada, mira el eje de presiones. Los exámenes de 2023 y 2026 lo llevan lineal; el problema 22 de clase, logarítmico. A mitad de camino entre 1 y 10 en un eje logarítmico no hay 5,5: hay 3,16.`,
], [[L`\left(\frac{\partial h}{\partial p}\right)_s=v`, 'Inclinación de las isentrópicas', 'deduce', 'Explicar por qué el compresor avanza hacia la derecha.'],
  [L`p=p_a\cdot10^{\,d/L}`, 'Lectura en eje logarítmico', 'deduce', '$d$: distancia desde la marca $p_a$; $L$: longitud de una década.']],
{ trampa: L`Dibujar la compresión vertical. Vertical es la válvula. El compresor sigue la isentrópica inclinada.` }),

C('leer-ph', 'Situar los cuatro puntos', 'Dos presiones, punto 1, punto 3, punto 4 y al final el 2. Siempre en ese orden.', [
  L`Las temperaturas de evaporación y condensación marcan dónde cortan sus isotermas la campana. De esos cortes salen las dos horizontales: $p_1=p_4$ y $p_2=p_3$.`,
  L`Punto 1 (entrada del compresor): horizontal baja hacia la derecha hasta la isoterma del sobrecalentamiento. Punto 3 (salida del condensador): horizontal alta hacia la izquierda hasta la isoterma del subenfriamiento.`,
  L`Punto 4 (salida de la válvula): vertical hacia abajo desde 3. $h_4=h_3$, cae dentro de la campana y su temperatura es la de evaporación.`,
  L`Punto 2 (salida del compresor): desde 1, paralelo a la isentrópica más cercana, hasta la presión alta. Es la lectura delicada, porque $h_2-h_1$ es una resta pequeña de números grandes: 2 kJ/kg de error en $h_2$ mueven la eficiencia más de un 10 %.`,
  L`La temperatura de descarga $T_2$ es mayor que la de condensación. El fluido entra sobrecalentado al condensador, se enfría hasta saturación, condensa y se subenfría.`,
], [[L`p_1=p_4=p_{sat}(T_{ev}),\quad p_2=p_3=p_{sat}(T_{cond})`, 'Las dos presiones', 'deduce', 'Primer paso de cualquier ciclo sobre el diagrama.'],
  [L`h_4=h_3,\qquad s_2=s_1`, 'Las dos condiciones que cierran el ciclo', 'deduce', 'Válvula isentálpica y compresor ideal.']],
{ trampa: L`Buscar $p_1$ con la temperatura del sobrecalentamiento. A 20 °C el fluido ya es vapor: la presión la fija la evaporación, a 10 °C.`, ejemplo: L`Lees $h_1=380$ y $h_2=398$: $\varepsilon=125/18=6{,}94$. Si $h_2$ era 400: $125/20=6{,}25$. Dos kilojulios, un 10 %.` }),

C('maquina', 'La máquina: cuatro equipos', 'Evaporador (absorbe calor en frío), compresor (paga), condensador (cede calor en caliente) y válvula (baja la presión gratis).', [
  L`Es el ciclo de Rankine inverso. A baja presión el refrigerante hierve a temperatura baja y roba calor del recinto frío. El compresor sube el vapor a una presión a la que condensa por encima de la temperatura exterior, y allí suelta el calor.`,
  L`Aplica $q-w=\Delta h$ a cada equipo. Compresor adiabático: $|w_c|=h_2-h_1$. Condensador, sin trabajo: $|q_c|=h_2-h_3$. Válvula, ni calor ni trabajo: $h_4=h_3$. Evaporador: $q_a=h_1-h_4$.`,
  L`El balance del ciclo cierra solo: $h_2-h_3=(h_1-h_4)+(h_2-h_1)$. Lo que sale por el condensador es lo que entró por el evaporador más el trabajo. Es la comprobación que salva el problema.`,
  L`¿Por qué válvula y no turbina? Porque entra líquido, con muy poco volumen, y el trabajo recuperable es mínimo; además las gotas y burbujas estropean la máquina. El precio es una irreversibilidad: en la válvula $h$ no cambia pero $s$ aumenta.`,
  L`Con caudal $\dot m$, las potencias son $\dot Q=\dot m\,q$ y $\dot W=\dot m\,|w_c|$. El caudal sale de la potencia que te den.`,
], [
  [L`q_a=h_1-h_4`, 'Calor absorbido en el evaporador', 'deduce', 'Por kilogramo de refrigerante.'],
  [L`|w_c|=h_2-h_1`, 'Trabajo del compresor', 'deduce', 'Compresor adiabático, ideal o real.'],
  [L`|q_c|=h_2-h_3`, 'Calor cedido en el condensador', 'deduce', 'Incluye enfriar el vapor, condensar y subenfriar.'],
], { trampa: L`Decir que la válvula es isentrópica porque es adiabática. Es isentálpica e irreversible.` }),

C('eficiencia', 'Eficiencia: ε para enfriar, εc para calentar', 'Lo que buscas entre lo que pagas. Lo que pagas es siempre el compresor.', [
  L`Si quieres frío, buscas el calor del evaporador: $\varepsilon=\dfrac{h_1-h_4}{h_2-h_1}$, el coeficiente de efecto frigorífico (COP de frío).`,
  L`Si quieres calor, buscas el del condensador: $\varepsilon_c=\dfrac{h_2-h_3}{h_2-h_1}$, el coeficiente de calefacción. En el mismo ciclo, $\varepsilon_c=1+\varepsilon$.`,
  L`Pueden ser mayores que 1, y suelen serlo. No es un rendimiento: el calor no se fabrica con el trabajo, se traslada de un sitio a otro.`,
  L`El caudal no influye en $\varepsilon$, solo en las potencias. Doblar el caudal dobla el frío y dobla la factura.`,
], [
  [L`\varepsilon=\frac{\dot Q_a}{\dot W}=\frac{h_1-h_4}{h_2-h_1}`, 'Coeficiente de efecto frigorífico', 'memoriza', 'Aire acondicionado, nevera, cámara.'],
  [L`\varepsilon_c=\frac{\dot Q_c}{\dot W}=\frac{h_2-h_3}{h_2-h_1}=1+\varepsilon`, 'Coeficiente de calefacción', 'deduce', 'Bomba de calor, modo invierno.'],
], { ejemplo: L`Con $h=(380,\,398,\,255,\,255)$ kJ/kg y 5 kW de frío: $\dot m=5/125=0{,}04$ kg/s, $\dot W=0{,}04\cdot18=0{,}72$ kW y $\varepsilon=6{,}94$.` }),

C('sobre-sub', 'Sobrecalentar y subenfriar', 'Sobrecalentar protege el compresor. Subenfriar da más frío gratis.', [
  L`Sobrecalentar lleva el punto 1 más allá del vapor saturado: así no entran gotas al compresor. Subenfriar lleva el 3 más allá del líquido saturado: así a la válvula llega solo líquido, sin burbujas.`,
  L`Subenfriar mejora siempre $\varepsilon$: $h_4$ baja, hay más frío por kilogramo y el compresor hace lo mismo. En el ciclo de verano de 2026, pasar de $h_3=270$ a 255 sube $\varepsilon$ de 6,11 a 6,94, un 14 %.`,
  L`Sobrecalentar aumenta el frío por kilogramo, pero también el trabajo, porque el vapor entra con más volumen. El efecto neto en $\varepsilon$ es pequeño y depende del refrigerante. Se hace por seguridad.`,
  L`Al salir de la válvula ya hay vapor. Su título, $x_4=\dfrac{h_3-h_L(T_{ev})}{h_V(T_{ev})-h_L(T_{ev})}$, es la parte de refrigerante que se ha evaporado enfriando al resto y ya no roba calor al recinto. Subenfriar reduce $x_4$.`,
], [[L`x_4=\frac{h_3-h_{L}(T_{ev})}{h_{V}(T_{ev})-h_{L}(T_{ev})}`, 'Título a la salida de la válvula', 'deduce', 'Justificar cuánto refrigerante llega útil al evaporador.']],
{ ejemplo: L`Con $h_4=255$ y, a 10 °C, $h_L=213$ y $h_V=370$ kJ/kg: $x_4=42/157=0{,}27$.` }),

C('carnot', 'Temperaturas de los focos y límite de Carnot', 'Cuanto más separas las dos temperaturas, más pagas. Y ninguna máquina supera a la de Carnot: úsalo para cazar errores.', [
  L`El evaporador tiene que estar más frío que el recinto y el condensador más caliente que la calle; sin salto de temperatura no pasa calor. Esas diferencias son las que alejan la máquina real de la ideal.`,
  L`En una máquina reversible la entropía que toma del foco frío es la que entrega al caliente: $q_a/T_f=|q_c|/T_c$. Con $|w|=|q_c|-q_a$ sale $\varepsilon_C=T_f/(T_c-T_f)$ y, para calentar, $\varepsilon_{c,C}=T_c/(T_c-T_f)$.`,
  L`Es un detector de fallos. Si con evaporación a 0 °C y condensación a 40 °C te sale $\varepsilon=9$, has leído mal: Carnot da $273/40=6{,}8$.`,
  L`Subir el condensador de 50 a 70 °C con el evaporador a 10 °C baja el límite de 7,1 a 4,7. El ciclo del examen de 2023 pierde por los dos lados: menos frío y más trabajo.`,
], [[L`\varepsilon\le\frac{T_f}{T_c-T_f},\qquad\varepsilon_c\le\frac{T_c}{T_c-T_f}`, 'Límites de Carnot', 'deduce', 'Comprobar cualquier COP. Temperaturas en kelvin.']],
{ trampa: L`Usar °C. Con 0 y 40 °C daría un COP de Carnot de 0 en frío. El numerador va en kelvin.` }),

C('compresor-real', 'Compresor real y variantes', 'El compresor real gasta más que el isentrópico: h₂ se corre a la derecha y la ε se multiplica por ηs.', [
  L`El rendimiento isentrópico compara, entre las mismas presiones, el trabajo ideal con el real: $\eta_s=\dfrac{h_{2s}-h_1}{h_2-h_1}$. Como es menor que 1, $h_2=h_1+\dfrac{h_{2s}-h_1}{\eta_s}$.`,
  L`El evaporador no se entera: $h_1$ y $h_4$ siguen igual, y con ellos el frío por kilogramo y el caudal. Solo sube el denominador, así que $\varepsilon=\eta_s\,\varepsilon_{ideal}$.`,
  L`Para calefacción no vale esa regla: el trabajo de más también sale por el condensador. $\varepsilon_c=1+\eta_s\,\varepsilon_{ideal}$, que cae menos.`,
  L`Variantes: si te dan la potencia del compresor, $\dot m=\dot W/(h_2-h_1)$; si te dan la calefacción, $\dot m=\dot Q_c/(h_2-h_3)$ con el $h_2$ real. La relación de compresión es $p_2/p_1$, con presiones absolutas.`,
], [[L`\eta_s=\frac{h_{2s}-h_1}{h_2-h_1}`, 'Rendimiento isentrópico del compresor', 'memoriza', 'Compresor adiabático real. En la turbina el cociente va al revés.']],
{ trampa: L`Multiplicar por $\eta_s$ el salto: $h_2=h_1+\eta_s(h_{2s}-h_1)$ daría un compresor real que gasta menos que el ideal.`, ejemplo: L`Verano de 2026 con $\eta_s=0{,}8$: $h_2=380+18/0{,}8=402{,}5$ kJ/kg y $\varepsilon=125/22{,}5=5{,}56$, el 80 % de 6,94.` }),

C('bomba-calor', 'Bomba de calor: la misma máquina girada', 'En invierno el aparato de dentro es el condensador. El numerador cambia: ahora buscas h₂ − h₃.', [
  L`Una bomba de calor es el mismo circuito aprovechado por el otro lado. Una válvula de cuatro vías decide a qué intercambiador llega primero el vapor caliente. El compresor siempre comprime en el mismo sentido.`,
  L`En verano la unidad interior es el evaporador y enfría la casa. En invierno es el condensador y la calienta, mientras el evaporador, en la calle, toma calor del aire frío.`,
  L`Al cambiar de estación cambian las cuatro entalpías, porque cambian las temperaturas de evaporación y condensación. No vale usar la tabla de verano con otra fórmula. Lo que suele mantenerse es el caudal, porque el compresor es el mismo.`,
  L`La potencia de calefacción es $\dot Q_c=\dot m\,(h_2-h_3)$ y se comprueba con $\dot Q_c=\dot Q_a+\dot W$. Frente a una estufa eléctrica, que da 1 kWh por kWh, una bomba con $\varepsilon_c=7$ da 7, porque 6 los toma gratis del exterior.`,
], [[L`\dot Q_c=\dot m\,(h_2-h_3)=\dot Q_a+\dot W`, 'Potencia de calefacción', 'deduce', 'Modo invierno.']],
{ trampa: L`Dar $\varepsilon$ en vez de $\varepsilon_c$. Es el despiste más caro del problema de 2026: si te calientas, el objetivo es el condensador.` }),

C('mollier', 'Mollier (h-s) y tablas', 'h en vertical y s en horizontal: la válvula es una horizontal, el compresor o la turbina ideales son una vertical.', [
  L`En el diagrama h-s el trabajo de una máquina adiabática es una distancia vertical, que se mide con regla.`,
  L`Como $dh=T\,ds+v\,dp$, la pendiente de una isobara es $(\partial h/\partial s)_p=T$. Dentro de la campana $T$ es constante, luego isobara e isoterma son la misma recta, más empinada cuanto más caliente. Fuera se separan: la isobara se curva hacia arriba y la isoterma tiende a horizontal, como en un gas ideal.`,
  L`Las tablas de saturación dan solo los extremos, con subíndices $f$ (líquido) y $g$ (gas) si están en inglés. Lo de en medio lo pones tú con el título.`,
  L`Huecos típicos: $u=h-pv$; $s_V=s_L+l/T$; $l=h_V-h_L$. Con $p$ en kPa y $v$ en m³/kg, $pv$ sale en kJ/kg (1 bar·m³ = 100 kJ).`,
  L`Si falta una fila, interpola en línea recta entre las dos vecinas, columna a columna.`,
], [
  [L`\left(\frac{\partial h}{\partial s}\right)_p=T`, 'Pendiente de la isobara en Mollier', 'deduce', 'Explicar por qué en la campana las isobaras son rectas.'],
  [L`u=h-pv,\qquad s_V=s_L+\frac{h_V-h_L}{T}`, 'Rellenar huecos de una tabla', 'deduce', 'Olla y contenedor de nitrógeno: apartado a) de examen.'],
], { trampa: L`Multiplicar bar por m³/kg y sumarlo a kJ/kg. Falta un factor 100.`, ejemplo: L`Vapor a 1,985 bar con $h_V=2706{,}3$ kJ/kg y $v_V=0{,}8919$ m³/kg: $pv=198{,}5\cdot0{,}8919=177{,}0$ y $u_V=2529{,}3$ kJ/kg.` }),

C('turbina', 'Turbina de vapor: ideal vertical, real a la derecha', 'La ideal acaba en la misma s; la real, en la misma presión, con más h y más título.', [
  L`Una turbina adiabática cumple $w=h_1-h_2$. La ideal conserva $s$: baja en vertical en Mollier hasta la isobara de salida. Si $s_1$ queda entre $s_L$ y $s_V$ a esa presión, sale vapor húmedo, y $x_{2s}=(s_1-s_L)/(s_V-s_L)$.`,
  L`El rendimiento isentrópico de una turbina es trabajo real entre ideal, al revés que en el compresor: $h_2=h_1-\eta_s(h_1-h_{2s})$.`,
  L`El título real se saca con $h_2$, no con $s_1$: la entropía real no la conoces hasta el final, y es mayor que $s_1$. Si la salida sigue en la campana, la real no está más caliente que la ideal: están a la misma $T_{sat}$, con más título.`,
  L`Las gotas erosionan los álabes, así que se sobrecalienta la entrada. Un mal rendimiento también seca el vapor, pero a costa de trabajo: no es una solución.`,
], [[L`\eta_s=\frac{h_1-h_2}{h_1-h_{2s}}`, 'Rendimiento isentrópico de la turbina', 'memoriza', 'Expansión adiabática real de vapor o gas.']],
{ trampa: L`Calcular $x_2$ real con $s_1$. Eso da el título ideal.`, ejemplo: L`$h_1=3520{,}9$ y $h_{2s}=2266{,}0$ con $\eta_s=0{,}85$: $h_2=2454{,}2$ kJ/kg y $x_2=(2454{,}2-251{,}4)/2358{,}3=0{,}934$. En el ideal era 0,854.` }),
];

// ───────────────────────────── PREGUNTAS ─────────────────────────────
const preguntas = [
// 3.1
Q('latente-es', 'cinco-lineas', 1, L`En un cambio de fase a $p$ y $T$ constantes, el calor latente por kilogramo coincide con…`, [
  L`$\Delta h$, y también con $T\Delta s$`, L`$\Delta u$, porque la temperatura no cambia`, L`$\Delta g$, porque $p$ y $T$ son constantes`, L`$\Delta f$, el trabajo máximo a $T$ constante`],
  L`A $p$ constante $q=\Delta u+p\Delta v=\Delta h$; a $T$ constante y reversible, $q=T\Delta s$. $\Delta g$ vale cero en el cambio de fase, así que no puede ser el latente, y $\Delta u$ se olvida del trabajo $p\Delta v$ de apartar el entorno. ($\Delta f=-p\Delta v$.) Cayó en el test de 2022.`),
Q('delta-u-vap', 'cinco-lineas', 2, L`Al vaporizar 1 kg de agua a 100 °C, $l=2257$ kJ y el volumen crece 1,672 m³ a 101,3 kPa. ¿Cuánto sube la energía interna?`, [
  'Unos 2088 kJ', '2257 kJ', 'Unos 2426 kJ', L`Nada: $T$ es constante`],
  L`$\Delta u=l-p\Delta v=2257-101{,}3\cdot1{,}672=2257-169=2088$ kJ. «$T$ constante, $u$ constante» solo vale para un gas ideal sin cambio de fase. 2426 sale de sumar $p\Delta v$ en vez de restarlo.`),
// 3.2
Q('comprimir-vapor', 'fases', 2, L`Tienes vapor de una sustancia normal a una temperatura menor que la del punto triple y lo comprimes a $T$ constante. ¿Qué aparece primero?`, [
  L`Sólido`, L`Líquido`, L`Líquido y sólido a la vez`, L`Nada: se vuelve supercrítico`],
  L`Por debajo de $T_3$ la vertical corta la línea de sublimación, no la de vaporización. El líquido solo existe en equilibrio con vapor entre $T_3$ y $T_c$. Las tres fases a la vez solo coinciden en el punto triple exacto.`),
Q('hielo-seco', 'fases', 1, L`El CO₂ tiene el punto triple a 5,2 bar y −57 °C. ¿Por qué el hielo seco no moja la mesa?`, [
  L`A 1 bar está por debajo de la presión triple y sublima`, L`A 1 bar está por encima de su temperatura crítica`, L`Su calor latente de fusión es cero`, L`El líquido se forma, pero hierve demasiado rápido para verlo`],
  L`La horizontal de 1 bar pasa por debajo del punto triple: solo cruza la línea sólido-vapor. No llega a formarse líquido, ni rápido ni despacio. Su $T_c$ es 31 °C, muy por encima.`),
Q('orientar-pt', 'fases', 2, L`En un diagrama p-T cualquiera, cruzas una línea de equilibrio bajando la presión a $T$ constante. La fase en la que apareces tiene siempre…`, [
  L`mayor volumen específico`, L`mayor entropía específica`, L`menor potencial de Gibbs en la propia línea`, L`mayor densidad`],
  L`$(\partial g/\partial p)_T=v$: al bajar $p$, la $g$ que más baja es la de la fase con más $v$, y esa gana. La entropía manda al moverte en $T$. En el agua, al bajar $p$ sobre la línea de fusión pasas de líquido a hielo: más volumen y menos entropía. En la propia línea las dos $g$ son iguales.`),
// 3.3
Q('que-se-iguala', 'equilibrio-g', 1, L`Líquido y vapor de una sustancia pura en equilibrio. ¿Qué trío de magnitudes es igual en las dos fases?`, [
  L`$T$, $p$ y $g$`, L`$T$, $p$ y $h$`, L`$T$, $p$ y $s$`, L`$T$, $p$ y $f$`],
  L`Equilibrio térmico, mecánico y de transferencia de masa. $h$ y $s$ se diferencian en $l$ y $l/T$. $f=g-pv$ tampoco coincide, porque los volúmenes son distintos.`),
Q('rigido-condicion', 'equilibrio-g', 2, L`Ahora las dos fases están en un recipiente rígido a $T$ constante, donde se minimiza $F$ y no $G$. La condición de equilibrio es…`, [
  L`la misma, $g_1=g_2$`, L`$f_1=f_2$`, L`$f_1v_1=f_2v_2$`, L`$g_1=g_2$ solo si $m_1=m_2$`],
  L`El volumen total está ligado, $m_1v_1+m_2v_2=V$, y esa ligadura mete el término $pv$: $f_1+pv_1=f_2+pv_2$, que es $g_1=g_2$. Minimizar $F$ olvidando la ligadura da $f_1=f_2$, que es falso.`),
// 3.4
Q('pendiente-g', 'estabilidad', 1, L`En la gráfica de $g$ frente a $T$ a presión constante, la curva del vapor…`, [
  L`baja con más pendiente que la del líquido`, L`baja con menos pendiente que la del líquido`, L`sube, porque su entalpía es mayor`, L`es horizontal en la zona de equilibrio`],
  L`$(\partial g/\partial T)_p=-s$ y $s_V>s_L$. Todas bajan y la del vapor es la que más, por eso acaba ganando al calentar.`),
Q('vdw-tramo', 'estabilidad', 2, L`Una isoterma de Van der Waals tiene un tramo donde $(\partial p/\partial v)_T>0$. ¿Qué pasa de verdad ahí?`, [
  L`La fase homogénea es inestable y se separa en líquido y vapor`, L`Es un estado metaestable que dura si no hay núcleos`, L`El fluido es más compresible que un gas ideal, pero estable`, L`La temperatura de esa isoterma supera la crítica`],
  L`Si una porción se expande un poco, su presión sube y se expande todavía más: no hay vuelta. Los metaestables son los tramos con pendiente aún negativa entre la saturación y los extremos. Esos bucles solo existen por debajo de $T_c$.`),
Q('cv-negativo', 'estabilidad', 3, L`¿Qué le pasaría a una fase con $c_v<0$ si dos partes iguales intercambian un poco de energía?`, [
  L`La que gana energía se enfría y sigue recibiendo: se dispara`, L`La que gana energía se calienta y devuelve el calor`, L`Nada, $c_v$ solo afecta a la estabilidad mecánica`, L`Se expandiría hasta anular $\chi_T$`],
  L`Con $c_v<0$ recibir energía baja la temperatura, el calor sigue entrando desde la parte ahora más caliente y la diferencia crece. $\partial^2s/\partial u^2=-1/(T^2c_v)$ sería positiva y la entropía no estaría en un máximo.`),
// 3.5
Q('que-salta', 'primer-orden', 1, L`En una transición de primer orden, al cruzar la línea de equilibrio…`, [
  L`$g$ es continua; $s$ y $v$ saltan`, L`$g$ salta; $s$ y $v$ son continuas`, L`$g$, $s$ y $v$ son continuas; salta $c_p$`, L`$T$ y $p$ saltan; $g$ es continua`],
  L`$s$ y $v$ son las primeras derivadas de $g$, y son ellas las discontinuas. Si solo saltara $c_p$ sería de segundo orden.`),
Q('cp-infinito', 'primer-orden', 2, L`¿Cuánto vale $c_p$ de una mezcla de líquido y vapor saturados?`, [
  L`Infinito`, L`$(1-x)\,c_{p,L}+x\,c_{p,V}$`, L`$l/T$`, L`Cero`],
  L`$c_p=(\partial h/\partial T)_p$: a $p$ constante entra calor y $T$ no se mueve. La media ponderada describiría calentar cada fase por separado sin evaporar nada, que no es lo que ocurre a $p$ constante. $l/T$ es $\Delta s$.`),
Q('salto-critico', 'primer-orden', 2, L`Al acercarte al punto crítico por la línea líquido-vapor, la pendiente $dp/dT$…`, [
  L`tiende a un valor finito: $l$ y $\Delta v$ van a cero a la vez`, L`tiende a cero, porque $l\to0$`, L`tiende a infinito, porque $\Delta v\to0$`, L`cambia de signo, porque $s_V$ pasa a ser menor que $s_L$`],
  L`Es un cociente 0/0 con límite finito: la curva de saturación llega al crítico con pendiente normal y se acaba. Fijarse solo en el numerador o solo en el denominador lleva a las otras respuestas.`),
// 3.6
Q('clap-hipotesis', 'clapeyron', 1, L`¿Qué hay que suponer para escribir $\dfrac{dp}{dT}=\dfrac{l}{T(v_2-v_1)}$?`, [
  L`Solo que las dos fases están en equilibrio`, L`Que una de las fases es un gas ideal`, L`Que $l$ no depende de $T$`, L`Que el volumen del líquido es despreciable`],
  L`Es exacta: sale de $dg_1=dg_2$. Las otras tres hipótesis se añaden después, para poder integrarla en líquido-vapor.`),
Q('fusion-vertical', 'clapeyron', 1, L`Bajar un grado el punto de fusión del hielo cuesta más de 100 bar. ¿Por qué tanto?`, [
  L`Porque $\Delta v$ entre hielo y agua es minúsculo`, L`Porque el calor latente de fusión es enorme`, L`Porque el hielo es incompresible`, L`Porque la fusión no cumple Clapeyron`],
  L`$l_F$ es casi siete veces menor que $l_V$, así que no es eso. $\Delta v\approx-10^{-4}$ m³/kg está en el denominador y dispara la pendiente. La compresibilidad de cada fase no entra en la ecuación.`),
Q('unidades-clap', 'clapeyron', 2, L`Butano a 20 °C: $l=367$ kJ/kg y $\Delta v=0{,}187$ m³/kg. Un compañero calcula $dp/dT=367/(20\cdot0{,}187)=98$. ¿Qué ha hecho mal?`, [
  L`Ha usado °C, y además su resultado estaría en kPa/K`, L`Solo las unidades de $l$; los 20 °C valen porque es una derivada`, L`Ha olvidado dividir por $R$`, L`Nada: son 98 Pa/K`],
  L`$T$ es la absoluta: 293,15 K. Con $l$ en kJ/kg sale $367/(293{,}15\cdot0{,}187)=6{,}7$ kPa/K. Que haya un $dT$ no permite usar °C en la $T$ del denominador, que no es una diferencia. $R$ aparece solo si metes gas ideal.`),
// 3.7
Q('flota', 'signos', 1, L`Un sólido flota en su propio líquido. Si subes la presión, su temperatura de fusión…`, [
  L`baja`, L`sube`, L`no cambia, porque ambas fases son condensadas`, L`sube o baja según el valor de $l_F$`],
  L`Flota: $v_S>v_L$, luego al fundir $\Delta v<0$ con $l_F>0$ y $dp/dT<0$. $l_F$ es siempre positivo, así que el signo lo decide solo $\Delta v$. Es lo que pide discutir el problema 66 del anexo.`),
Q('diagrama-imposible', 'signos', 2, L`Un diagrama p-T dibuja la línea líquido-vapor llegando al punto triple más empinada que la sólido-vapor. Es imposible porque obligaría a…`, [
  L`un calor de fusión negativo`, L`un volumen de vapor negativo`, L`un sólido menos denso que el líquido`, L`una presión triple mayor que la crítica`],
  L`Con $T$ y $v_V$ comunes, más pendiente es más latente: $l_{vap}>l_{sub}=l_{fus}+l_{vap}$, y entonces $l_{fus}<0$. Que el sólido sea menos denso solo afecta a la línea de fusión, y es perfectamente posible (agua).`),
Q('metal-dilata', 'signos', 2, L`La curva de fusión medida de un metal es $p=AT^2+B$, con $A>0$. ¿Qué dice eso del metal?`, [
  L`Se dilata al fundir`, L`Se contrae al fundir`, L`Su calor latente es constante`, L`Funde a menor temperatura cuando se comprime`],
  L`$dp/dT=2AT>0$ y $l_F>0$ exigen $v_L>v_S$. El latente es $l=2A\,\Delta v\,T^2$, que crece con $T$. Con pendiente positiva, comprimir sube la temperatura de fusión.`),
Q('amoniaco-inverso', 'signos', 2, L`En el triple del amoniaco (194,65 K), $l_{vap}=1497{,}8$ y $l_{fus}=337{,}9$ kJ/kg. Pasas 1 kg de vapor a sólido. El calor y la variación de entropía del amoniaco son…`, [
  L`$-1835{,}7$ kJ y $-9{,}43$ kJ/K`, L`$-1159{,}9$ kJ y $-5{,}96$ kJ/K`, L`$-1835{,}7$ kJ y $+9{,}43$ kJ/K`, L`$+1835{,}7$ kJ y $+9{,}43$ kJ/K`],
  L`Condensar y solidificar ceden calor las dos: $-(1497{,}8+337{,}9)=-1835{,}7$ kJ, y $\Delta S=Q/T=-9{,}43$ kJ/K. Los dos signos van juntos porque es isotermo y reversible. La entropía del entorno sube lo mismo. 1159,9 sale de restar los latentes.`),
// 3.8
Q('tres-hipotesis', 'clapeyron-lv', 1, L`¿Cuál de estas NO es una hipótesis para llegar a $\ln\dfrac p{p_0}=\dfrac lR\left(\dfrac1{T_0}-\dfrac1T\right)$?`, [
  L`El líquido es incompresible`, L`$v_L\ll v_V$`, L`El vapor se comporta como gas ideal`, L`$l$ no depende de la temperatura`],
  L`El volumen del líquido se desprecia, así que da igual cómo varíe. Las otras tres son las que hay que escribir en el examen.`),
Q('r-universal', 'clapeyron-lv', 2, L`Para el agua ($M=18$) tienes $l=2257$ kJ/kg. ¿Qué cociente va en el exponente?`, [
  L`$2\,257\,000/461{,}9$`, L`$2257/461{,}9$`, L`$2\,257\,000/8314$`, L`$2\,257\,000/8{,}314$`],
  L`$R=8314/18=461{,}9$ J/(kg K), con $l$ en J/kg. Con 8314 tendrías que usar $l$ por kmol. Con $l$ en kJ/kg el exponente sale mil veces menor y la presión apenas cambia, que es la pista de que algo va mal.`),
Q('bomba-vacio', 'clapeyron-lv', 2, L`Bajas la presión con una bomba de vacío sobre agua líquida a 60 °C, aislada, y empieza a hervir. Si sigues bombeando, el agua…`, [
  L`se enfría, porque la evaporación toma energía del líquido`, L`se calienta, porque está hirviendo`, L`sigue a 60 °C, porque hervir es isotermo`, L`deja de hervir al bajar de 1 atm`],
  L`Sin calor exterior, el latente sale del propio líquido, que baja por su curva de saturación. Hervir es isotermo solo si además la presión es constante. Es lo mismo que pasa en el tanque de metano de 2022.`),
// 3.9
Q('fusion-gas-ideal', 'clapeyron-fusion', 1, L`¿Qué error hay en usar $\ln(p/p_0)=\frac{l_F}R\left(\frac1{T_0}-\frac1T\right)$ para la fusión del hielo?`, [
  L`Supone que una de las fases es un gas ideal`, L`Supone que $l_F$ es constante`, L`Falta el término $c_p\ln T$`, L`Está bien si $l_F$ va en J/kg`],
  L`La exponencial sale de $\Delta v\approx RT/p$. Entre hielo y agua no hay vapor: $\Delta v$ es la diferencia de dos volúmenes condensados y la integral es $p-p_0=(l_F/\Delta v)\ln(T/T_0)$. Que $l_F$ sea constante se supone en las dos.`),
// 3.10
Q('ln-decimal', 'ajuste-latente', 1, L`Una presión de vapor se ajusta con $\log_{10}p=A-B/T$. El calor latente es…`, [
  L`$2{,}3026\,RB$`, L`$RB$`, L`$RB/2{,}3026$`, L`$2{,}3026\,B/R$`],
  L`$\ln p=2{,}3026\log_{10}p$, luego $d\ln p/dT=2{,}3026\,B/T^2$ y $l=RT^2\cdot2{,}3026\,B/T^2$. Es el fallo típico del problema del ácido cianhídrico.`),
Q('antoine-l', 'ajuste-latente', 2, L`Para el agua, Antoine es $\ln p=A-B/(T+C)$ con $C<0$ y $T$ en kelvin. Al calentar, el latente implícito…`, [
  L`disminuye, tendiendo a $RB$`, L`aumenta, tendiendo a $RB$`, L`es constante e igual a $RB$`, L`disminuye hasta anularse en el crítico`],
  L`$l=RB\left(\dfrac T{T+C}\right)^2$. Con $C<0$ el cociente es mayor que 1 y se acerca a 1 al subir $T$. Baja, pero nunca por debajo de $RB$: no se anula en el crítico, y ese es su límite.`),
Q('delta-v-dado', 'ajuste-latente', 2, L`Te dan $p(T)$ y además $\Delta v=C(T-T_0)^2$. ¿Qué expresión usas para $l$?`, [
  L`$l=T\,C(T-T_0)^2\,\dfrac{dp}{dT}$`, L`$l=RT^2\,\dfrac{d\ln p}{dT}$`, L`$l=C(T-T_0)^2\,\dfrac{dp}{dT}$`, L`$l=\dfrac{T}{C(T-T_0)^2}\,\dfrac{dp}{dT}$`],
  L`Si el enunciado da $\Delta v$, va tal cual en la forma exacta. La de $\ln p$ supone vapor ideal y contradice el dato. La tercera es $\Delta s$, le falta la $T$. Es la cuestión 3 de enero de 2025.`),
// 3.11
Q('critico-test', 'critico', 2, L`Proponen $\ln p_r=A+\dfrac B{T_r}+C\ln T_r+D\,T_r^2$. ¿Qué exige que la curva pase por el punto crítico?`, [
  L`$A+B+D=0$`, L`$A+B+C+D=0$`, L`$A+B+C+D=1$`, L`$C+2D-B=0$`],
  L`En el crítico $T_r=p_r=1$, y los dos logaritmos son cero: $C$ desaparece. $C+2D-B=0$ sería la condición de que $l$ se anulara allí, que es otra exigencia y que el ajuste de 2018 no cumple.`),
// 3.12
Q('estado-definido', 'calentar-isobaro', 1, L`¿Qué par de datos NO define el estado del agua?`, [
  L`100 °C y 1,013 bar`, L`100 °C y 5 bar`, L`1,013 bar y $v=0{,}8$ m³/kg`, L`1,013 bar y $x=0{,}3$`],
  L`En la saturación $p$ y $T$ dicen lo mismo: falta saber cuánto hay de cada fase. A 5 bar, 100 °C es líquido subenfriado y sí queda definido. Los otros dos dan el dato que faltaba.`),
Q('region-25bar', 'calentar-isobaro', 2, L`Agua a 25 bar ($T_{sat}=224$ °C, $v_L=0{,}0012$ y $v_V=0{,}080$ m³/kg). ¿Qué hay si $T=200$ °C? ¿Y si $v=0{,}05$ m³/kg?`, [
  L`Líquido subenfriado; mezcla a 224 °C`, L`Vapor sobrecalentado; mezcla a 224 °C`, L`Líquido subenfriado; vapor a menos de 224 °C`, L`Mezcla con $x$ bajo; mezcla con $x$ alto`],
  L`$200<224$: líquido, y su título no está definido. $0{,}05$ queda entre $v_L$ y $v_V$: mezcla, y por tanto a $T_{sat}$, con $x\approx0{,}62$.`),
// 3.13
Q('titulo-volumen', 'titulo', 1, L`Una bombona de propano tiene un 10 % de la masa en vapor ($v_L=0{,}0020$, $v_V=0{,}055$ m³/kg). ¿Qué parte del volumen es vapor?`, [
  'Un 75 %, aproximadamente', 'Un 10 %', 'Un 25 %, aproximadamente', 'Un 96 %, aproximadamente'],
  L`$v=0{,}9\cdot0{,}0020+0{,}1\cdot0{,}055=0{,}0073$; el vapor ocupa $0{,}0055/0{,}0073=75$ %. El 96 % es $v_V/(v_L+v_V)$, que valdría si hubiera la misma masa de cada fase.`),
Q('titulo-densidad', 'titulo', 2, L`¿Para qué propiedad NO sirve la media $y=(1-x)y_L+x\,y_V$?`, [
  L`La densidad $\rho$`, L`La energía interna $u$`, L`La entropía $s$`, L`El volumen específico $v$`],
  L`La regla sale de sumar extensivas y dividir por la masa total: vale para lo que es «por kilogramo». $\rho$ es la inversa de $v$, y la inversa de una media no es la media de las inversas.`),
// 3.14
Q('manometro', 'rigido', 1, L`Una bombona de butano a 20 °C marca 2,07 bar. Se gasta la mitad del butano y vuelve a estar a 20 °C. ¿Qué marca?`, [
  '2,07 bar', '1,03 bar', 'Algo menos de 2,07 bar', '4,14 bar'],
  L`Mientras quede líquido, $T$ fija $p$. El manómetro no sirve para saber cuánto queda: hay que pesarla. «Algo menos» es lo que ves mientras la usas, porque se enfría.`),
Q('isocora-titulo', 'rigido', 2, L`Calientas una bombona cerrada con líquido y vapor. Su $v$ es menor que el volumen crítico. Lo que acaba pasando es que…`, [
  L`el líquido la llena y la presión se dispara`, L`se evapora todo y queda vapor saturado`, L`el título sube siempre hasta 1`, L`llega al punto crítico y se queda allí`],
  L`En el diagrama p-v subes por una vertical a la izquierda del crítico y sales de la campana por la rama del líquido. Solo con $v>v_c$ se vacía de líquido, y solo con $v=v_c$ pasa por el crítico. Por eso no se llenan del todo.`),
Q('calor-u-o-h', 'rigido', 2, L`Un depósito rígido y cerrado con agua y vapor se enfría. El calor intercambiado es…`, [
  L`$m(u_2-u_1)$`, L`$m(h_2-h_1)$`, L`$m\,l\,(x_2-x_1)$`, L`$m\,c_v(T_2-T_1)$`],
  L`No hay trabajo: $Q=\Delta U$. $h$ incluiría un $V\Delta p$ que nadie ha intercambiado. $l(x_2-x_1)$ solo valdría a $p$ y $T$ constantes. $c_v\Delta T$ ignora la condensación, que es casi todo el calor.`),
// 3.15
Q('sale-o-evapora', 'extraccion', 2, L`De una botella de propano a 20 °C constantes salen 3,41 kg de vapor. ¿Cuánto líquido se ha evaporado?`, [
  'Algo más de 3,41 kg', '3,41 kg', 'Algo menos de 3,41 kg', 'Depende del calor latente'],
  L`El hueco que deja el líquido lo tiene que llenar vapor nuevo, que no sale: $m_{evap}=m_{sale}/(1-v_L/v_V)=3{,}54$ kg. Por eso en $Q=m_{evap}\,l$ se usa la variación de líquido, no el gasto.`),
Q('bajar-fuego', 'extraccion', 1, L`Una olla a presión ya está pitando a 120 °C. Bajas el fuego a la mitad y sigue pitando. ¿Qué cambia?`, [
  L`Sale la mitad de vapor; sigue a 120 °C`, L`Baja la temperatura; sale el mismo vapor`, L`Bajan a la mitad la temperatura y el vapor`, L`Nada: la válvula fija el caudal`],
  L`La válvula fija la presión y la presión fija la temperatura. El calor solo decide cuánto se evapora: $\dot m=\dot Q/l$. La comida se hace igual y gastas menos.`),
Q('aislar-nitrogeno', 'extraccion', 2, L`Aíslas mejor un contenedor de nitrógeno líquido con válvula de alivio tarada a presión fija. El interior…`, [
  L`sigue igual de frío y consume menos nitrógeno`, L`se enfría y consume menos nitrógeno`, L`se enfría y consume lo mismo`, L`se calienta, porque se evapora menos`],
  L`La temperatura es la de saturación a la presión de tarado. Menos calor es menos evaporación, no más frío. Para enfriar más habría que bajar el tarado. Examen de 2021, apartado e).`),
Q('metano-u-h', 'extraccion', 3, L`En el tanque rígido y adiabático de metano, la hoja resuelve con $H_1=H_0-m_{sale}h_V$. ¿Qué es lo que se conserva en rigor?`, [
  L`$U$: $U_1=U_0-m_{sale}h_V$`, L`$H$: es un sistema abierto`, L`$S$: es adiabático`, L`$U$: $U_1=U_0-m_{sale}u_V$`],
  L`El balance de un volumen de control rígido y adiabático es $dU=-h_V\,dm_{sale}$: dentro hay energía interna y lo que se va lleva entalpía. Usar $H$ añade un $V\Delta p$, aquí pequeño (la fila final es la misma). Con $u_V$ en la salida faltaría el trabajo de flujo.`),
// 3.16
Q('isentropica-ph', 'diagrama-ph', 2, L`Las isentrópicas del diagrama p-h suben inclinadas hacia la derecha porque…`, [
  L`$(\partial h/\partial p)_s=v>0$`, L`$(\partial h/\partial s)_p=T>0$`, L`$(\partial h/\partial p)_T=0$ en un gas ideal`, L`la entropía aumenta en la compresión`],
  L`De $dh=T\,ds+v\,dp$ con $ds=0$. La segunda es cierta, pero es la pendiente de las isobaras en Mollier. Y en una isentrópica la entropía, por definición, no aumenta.`),
Q('eje-log', 'diagrama-ph', 2, L`En un eje de presiones logarítmico, un punto está justo a mitad de camino entre las marcas de 1 y 10 bar. ¿Qué presión es?`, [
  '3,16 bar', '5,5 bar', '5 bar', '4,5 bar'],
  L`En escala logarítmica la mitad es la media geométrica: $10^{0{,}5}=3{,}16$. Leer 5,5 es tratarlo como lineal, el desliz que hay en la propia diapositiva del problema 22.`),
Q('liquido-sub', 'diagrama-ph', 2, L`Punto 3: R1234yf líquido a 40 °C y 13 bar, con condensación a 50 °C. ¿Qué fila de la tabla de saturación da una buena $h_3$?`, [
  L`$h_L$ a 40 °C`, L`$h_L$ a 13 bar (50 °C)`, L`La media de $h_L$ a 40 y a 50 °C`, L`$h_V$ a 40 °C`],
  L`En el líquido la isoterma es casi vertical: $h$ depende de $T$ y casi nada de $p$. La fila de 13 bar es la de 50 °C y borraría el subenfriamiento.`),
// 3.17
Q('t1-presion', 'leer-ph', 1, L`Evaporador a 10 °C, vapor a la entrada del compresor a 20 °C. ¿Con qué temperatura buscas $p_1$?`, [
  L`Con 10 °C, sobre la campana`, L`Con 20 °C, sobre la campana`, L`Con la media, 15 °C`, L`Con cualquiera: la diferencia es despreciable`],
  L`El evaporador trabaja a la presión de saturación de 10 °C. A 20 °C el fluido ya es vapor sobrecalentado a esa misma presión. Usar 20 °C daría casi un 35 % más de presión.`),
Q('error-h2', 'leer-ph', 2, L`Con $h_1=380$, $h_4=255$ y $h_2=398$ kJ/kg te sale $\varepsilon=6{,}94$. Si $h_2$ fuera 400, ¿cuánto cambiaría $\varepsilon$?`, [
  'Baja un 10 %', 'Baja un 0,5 %', 'Sube un 10 %', 'No cambia'],
  L`$125/20=6{,}25$. El error en $h_2$ es del 0,5 %, pero en la resta $h_2-h_1$ pasa de 18 a 20: un 11 %. Por eso el punto 2 es el que hay que leer con más cuidado.`),
// 3.18
Q('valvula-s', 'maquina', 1, L`En la válvula de expansión del frigorífico…`, [
  L`$h$ es constante y $s$ aumenta`, L`$s$ es constante y $h$ disminuye`, L`$h$ y $s$ son constantes`, L`$h$ es constante y $s$ disminuye`],
  L`Sin calor ni trabajo, $\Delta h=0$. Es adiabática pero irreversible, así que la entropía sube. Isentrópica sería una turbina ideal.`),
Q('balance-ciclo', 'maquina', 1, L`Una nevera absorbe 5 kW del recinto y su compresor gasta 0,8 kW. ¿Cuánto calor suelta por la rejilla de atrás?`, [
  '5,8 kW', '4,2 kW', '5 kW', '0,8 kW'],
  L`$\dot Q_c=\dot Q_a+\dot W$. En el diagrama p-h es ver que el tramo de arriba mide lo que el de abajo más el del compresor. Por eso no puedes enfriar la cocina dejando la nevera abierta: la calientas.`),
Q('valvula-turbina', 'maquina', 2, L`¿Por qué no se cambia la válvula por una turbina que recupere trabajo?`, [
  L`Entra líquido, con muy poco volumen: se recuperaría muy poco`, L`Porque el primer principio impide sacar trabajo ahí`, L`Porque la turbina subiría la entalpía del punto 4`, L`Porque el evaporador necesita que la entropía aumente`],
  L`$w=\int v\,dp$ es pequeño si $v$ lo es, y la mezcla de gotas y burbujas castiga los álabes. Termodinámicamente sería mejor: bajaría $h_4$ y daría algo de trabajo. Es una decisión de coste.`),
// 3.19
Q('eps-caudal', 'eficiencia', 1, L`Duplicas el caudal de refrigerante sin tocar los cuatro estados. ¿Qué pasa con $\varepsilon$ y con la potencia de frío?`, [
  L`$\varepsilon$ igual y el doble de frío`, L`El doble de $\varepsilon$ y el doble de frío`, L`$\varepsilon$ igual y el mismo frío`, L`La mitad de $\varepsilon$ y el doble de frío`],
  L`$\varepsilon$ es cociente de entalpías por kilogramo. El caudal multiplica por igual el frío y el consumo.`),
// 3.20
Q('subenfriar', 'sobre-sub', 1, L`Aumentas el subenfriamiento a la salida del condensador sin tocar nada más. ¿Qué pasa?`, [
  L`Más frío por kilogramo con el mismo trabajo`, L`Más frío por kilogramo con más trabajo`, L`El mismo frío con menos trabajo`, L`Menos frío, porque el fluido entra más frío al evaporador`],
  L`$h_3=h_4$ baja, así que $h_1-h_4$ crece; $h_1$ y $h_2$ no se enteran. $\varepsilon$ sube siempre.`),
Q('flash', 'sobre-sub', 2, L`A la salida de la válvula, el R1234yf tiene título 0,27. Ese 27 % de vapor…`, [
  L`se ha formado enfriando el líquido y ya no dará frío`, L`es vapor que no llegó a condensar`, L`es lo que falta por evaporar en el evaporador`, L`se debe al calor que entra por la válvula`],
  L`Al caer la presión, parte del líquido se evapora tomando energía del resto, que baja de 40 a 10 °C. Al evaporador llega solo un 73 % de líquido útil. La válvula es adiabática y a su entrada solo hay líquido.`),
// 3.21
Q('carnot-caza', 'carnot', 1, L`Un compañero obtiene $\varepsilon=9$ con evaporación a 0 °C y condensación a 40 °C. ¿Qué le dices?`, [
  L`Imposible: Carnot da 6,8. Ha leído mal $h_2$`, L`Correcto: el COP puede ser mayor que 1`, L`Imposible: el COP máximo entre focos es 1`, L`Correcto: con 40 °C de diferencia Carnot da 40`],
  L`$\varepsilon_C=273/40=6{,}8$. Que supere 1 es normal; que supere a Carnot, no. Lo habitual es haber dibujado la compresión demasiado vertical.`),
Q('condensador-70', 'carnot', 2, L`Subes la condensación de 50 a 70 °C con el mismo evaporador, el mismo caudal y el mismo grado de subenfriamiento. El frío producido…`, [
  L`baja, y además el compresor gasta más`, L`no cambia, pero el compresor gasta más`, L`sube, porque hay más diferencia de temperaturas`, L`baja, y el compresor gasta menos`],
  L`$h_3$ sube de 255 a 285 kJ/kg, y con él $h_4$: 30 kJ/kg menos de frío. Y hay que comprimir de 4 a 20 bar en vez de a 13. Creer que el frío no cambia porque el evaporador está a 10 °C es olvidar que $h_4=h_3$.`),
// 3.22
Q('real-frio', 'compresor-real', 1, L`El compresor pasa de ideal a $\eta_s=0{,}8$ sin cambiar presiones ni caudal. El frío producido…`, [
  L`no cambia; $\varepsilon$ baja al 80 %`, L`baja al 80 %, igual que $\varepsilon$`, L`no cambia; $\varepsilon$ tampoco`, L`sube, porque $h_2$ es mayor`],
  L`$h_1$ y $h_4$ no dependen del compresor. Solo crece el denominador: $\varepsilon=\eta_s\varepsilon_{ideal}$.`),
Q('real-calor', 'compresor-real', 3, L`Una bomba de calor ideal tiene $\varepsilon_c=7$. Con $\eta_s=0{,}75$ y las mismas presiones, $\varepsilon_c$ pasa a…`, [
  '5,5', '5,25', '4,5', '8,3'],
  L`$\varepsilon_{ideal}=6$, así que $\varepsilon_c=1+0{,}75\cdot6=5{,}5$. Multiplicar directamente por 0,75 da 5,25: olvida que el trabajo de más también sale por el condensador. 4,5 es el de frío.`),
Q('eta-lugar', 'compresor-real', 1, L`¿Dónde va $\eta_s$ para hallar el punto 2 real de un compresor?`, [
  L`$h_2=h_1+(h_{2s}-h_1)/\eta_s$`, L`$h_2=h_1+\eta_s(h_{2s}-h_1)$`, L`$h_2=h_{2s}/\eta_s$`, L`$h_2=h_1-\eta_s(h_1-h_{2s})$`],
  L`El real gasta más, así que se divide. La segunda y la cuarta son la misma expresión, la de la turbina. La tercera divide la entalpía entera, cuyo cero es arbitrario.`),
// 3.23
Q('invierno-cambia', 'bomba-calor', 2, L`Pasas la máquina de verano a invierno. ¿Qué dato de verano sigue valiendo si el enunciado no da otra potencia?`, [
  L`El caudal másico`, L`La potencia de frío de 5 kW`, L`La entalpía $h_1$`, L`La potencia del compresor`],
  L`Es el mismo compresor y el enunciado de 2026 mantiene $\dot m$. Las temperaturas cambian, con ellas las cuatro entalpías, y por tanto las potencias. Los 5 kW eran el dato del ciclo de verano.`),
// 3.24
Q('mollier-recta', 'mollier', 2, L`Dentro de la campana, las isobaras de Mollier son rectas porque…`, [
  L`su pendiente es $T$, que ahí es constante`, L`su pendiente es $v$, que ahí es constante`, L`la entropía es constante en el cambio de fase`, L`el vapor húmedo es un gas ideal`],
  L`$dh=T\,ds+v\,dp$ con $dp=0$ da $(\partial h/\partial s)_p=T$. Por eso en la campana coinciden con las isotermas, y son más empinadas las de más presión.`),
Q('pv-unidades', 'mollier', 2, L`Vapor a 2 bar con $h=2706$ kJ/kg y $v=0{,}89$ m³/kg. ¿Cuánto vale $u$?`, [
  '2528 kJ/kg', '2704 kJ/kg', '2884 kJ/kg', '2706 kJ/kg'],
  L`$pv=200\ \text{kPa}\cdot0{,}89=178$ kJ/kg, y $u=h-pv=2528$. Con 2 bar sin convertir restas 1,8 y sale 2704. 2884 es sumar en vez de restar.`),
// turbina
Q('turbina-real-t', 'turbina', 2, L`Dos turbinas expanden el mismo vapor hasta 0,2 bar y acaban en la campana: una ideal y otra con $\eta_s=0{,}85$. La salida de la real…`, [
  L`tiene la misma temperatura y más título`, L`está más caliente y con el mismo título`, L`está más fría, porque pierde energía`, L`tiene la misma temperatura y menos título`],
  L`A 0,2 bar dentro de la campana $T=T_{sat}=60$ °C para las dos. La irreversibilidad se queda en el vapor en forma de $h$ y eso evapora más líquido. En un gas sí saldría más caliente.`),
Q('turbina-seca', 'turbina', 3, L`Con $\eta_s=0{,}82$ la turbina saldría con solo un 5 % de humedad, y con la ideal un 15 %. ¿Conviene empeorar la turbina para proteger los álabes?`, [
  L`No: secas el vapor perdiendo trabajo; mejor recalentar`, L`Sí: el trabajo es casi el mismo y dura más`, L`No: una turbina peor da más humedad`, L`Sí: además sube el rendimiento del ciclo`],
  L`El vapor sale más seco porque se lleva energía que no se ha convertido en trabajo, unos 226 kJ/kg. Es mejor entrar con más temperatura o recalentar entre etapas.`),
];

// ───────────────────────────── DERIVACIONES ─────────────────────────────
const derivaciones = [
D('equilibrio-tp', 'equilibrio-g', 'Dos fases en equilibrio a T y p constantes', 1, 'Tema 9; base de casi todas las cuestiones de fases', L`Una sustancia pura tiene dos fases, 1 y 2, en contacto a $T$ y $p$ constantes. Demuestra que en equilibrio $g_1=g_2$.`, [
  ['Escribe el potencial que se minimiza a $T$ y $p$ constantes, como suma de las dos fases.', L`G=m_1g_1+m_2g_2`, L`A $T$ y $p$ fijas el equilibrio es el mínimo de $G$, que es extensivo.`, [[L`F=m_1f_1+m_2f_2`, 'Ese es el que se minimiza a T y V constantes.'], [L`G=g_1+g_2`, 'g es por kilogramo: falta multiplicar por la masa de cada fase.']]],
  ['Diferencia para un traspaso pequeño de masa.', L`dG=g_1\,dm_1+g_2\,dm_2`, L`$g_1$ y $g_2$ dependen solo de $T$ y $p$, que no cambian.`, [[L`dG=m_1\,dg_1+m_2\,dg_2`, 'Has dejado fijas las masas, y son justo lo que varía. Aquí dg₁ = dg₂ = 0.'], [L`dG=-S\,dT+V\,dp`, 'Con T y p constantes eso da cero siempre: falta el término de traspaso de masa entre fases.']]],
  ['Usa que la sustancia ni entra ni sale del cilindro.', L`dm_1=-dm_2`, 'La masa total es constante: lo que pierde una fase lo gana la otra.', [[L`dm_1=dm_2`, 'Significaría que las dos fases crecen a la vez.'], [L`m_1=m_2`, 'La masa total es constante, pero las fases no tienen por qué pesar lo mismo.']]],
  ['Sustituye e impón la condición de mínimo.', L`dG=(g_2-g_1)\,dm_2=0`, 'En el mínimo, la primera variación es nula para cualquier traspaso pequeño.', [[L`dG=(g_1+g_2)\,dm_2=0`, 'Signo: dm₁ entra con menos.'], [L`dG=(g_2-g_1)\,dm_2<0`, 'Eso describe un cambio espontáneo, todavía sin llegar al equilibrio.']]],
  ['Concluye.', L`g_1(T,p)=g_2(T,p)`, L`$dm_2$ es arbitrario y puede tener los dos signos, así que lo que se anula es el paréntesis.`, [[L`dm_2=0`, 'Eso es dejar de mirar: la condición debe valer para cualquier traspaso.'], [L`m_1g_1=m_2g_2`, 'Las masas no intervienen en la condición de equilibrio.']]],
], L`$g_1=g_2$. Las masas no aparecen: a la misma $p$ y $T$ cabe cualquier proporción de fases.`),

D('equilibrio-tv', 'equilibrio-g', 'La misma condición en un recipiente rígido', 3, 'Tema 9, ampliación', L`Repite la demostración con el recipiente rígido y a $T$ constante. Prueba que vuelve a salir $g_1=g_2$.`, [
  ['Potencial que se minimiza y ligadura que hay que respetar.', L`F=m_1f_1+m_2f_2,\qquad m_1v_1+m_2v_2=V`, L`A $T$ y $V$ constantes el equilibrio es el mínimo de $F$, con el volumen total fijo.`, [[L`G=m_1g_1+m_2g_2,\qquad m_1v_1+m_2v_2=V`, 'G se minimiza a p constante, y aquí la presión puede variar durante el proceso.'], [L`F=m_1f_1+m_2f_2,\qquad v_1=v_2`, 'Los volúmenes específicos son distintos; lo fijo es el volumen total.']]],
  [L`Diferencia F sabiendo que en cada fase, a T constante, $df=-p\,dv$.`, L`dF=f_1dm_1+f_2dm_2-p\,(m_1dv_1+m_2dv_2)`, L`Ahora los $v_i$ pueden cambiar. Equilibrio mecánico: la $p$ es la misma en las dos.`, [[L`dF=f_1dm_1+f_2dm_2`, 'Has supuesto constantes v₁ y v₂: falta el trabajo interno.'], [L`dF=f_1dm_1+f_2dm_2+p\,(m_1dv_1+m_2dv_2)`, 'Signo: a T constante df = −p dv.']]],
  ['Usa la ligadura diferenciada para quitar los $dv_i$.', L`m_1dv_1+m_2dv_2=-(v_1dm_1+v_2dm_2)`, L`Sale de $dV=0$.`, [[L`m_1dv_1+m_2dv_2=0`, 'Falta la parte de volumen que cambia al traspasar masa.'], [L`m_1dv_1+m_2dv_2=v_1dm_1+v_2dm_2`, 'Signo: la suma de los cuatro términos tiene que ser cero.']]],
  ['Sustituye y agrupa por masas.', L`dF=(f_1+pv_1)\,dm_1+(f_2+pv_2)\,dm_2=0`, 'Los términos de volumen se incorporan a cada fase.', [[L`dF=(f_1-pv_1)\,dm_1+(f_2-pv_2)\,dm_2=0`, 'Dos signos menos seguidos dan más.'], [L`dF=(f_1+pv_2)\,dm_1+(f_2+pv_1)\,dm_2=0`, 'Has cruzado los volúmenes de las fases.']]],
  ['Identifica $g$ y usa $dm_1=-dm_2$.', L`g=f+pv\;\Rightarrow\;g_1=g_2`, 'La misma condición que a T y p constantes: no depende de cómo esté encerrado el fluido.', [[L`g=f-pv\;\Rightarrow\;g_1=g_2`, 'La definición es g = h − Ts = f + pv.'], [L`f_1=f_2`, 'Ese es el resultado de olvidar la ligadura de volumen.']]],
], 'La condición de equilibrio es una propiedad local de las dos fases en contacto; el recipiente solo decide qué potencial es cómodo minimizar.'),

D('estab-mecanica', 'estabilidad', 'Estabilidad mecánica: χT > 0', 3, 'Tema 9, para el 10', L`Demuestra que una fase estable a $T$ constante cumple $(\partial p/\partial v)_T<0$ y por tanto $\chi_T>0$.`, [
  ['Compara el estado uniforme con otro en el que media parte se expande y la otra se comprime.', L`\Delta F=f(v+\delta v)+f(v-\delta v)-2f(v)`, L`Dos trozos iguales, por unidad de masa de cada uno, a $T$ constante y con volumen total fijo.`, [[L`\Delta F=f(v+\delta v)-f(v)`, 'Así cambia el volumen total: falta el trozo que se comprime.'], [L`\Delta F=f(v+\delta v)-f(v-\delta v)`, 'Has comparado los dos trozos entre sí, no el conjunto con el estado inicial.']]],
  ['Desarrolla en serie hasta el primer término que sobrevive.', L`\Delta F\approx\left(\frac{\partial^2f}{\partial v^2}\right)_T(\delta v)^2`, L`Los términos lineales se cancelan y quedan dos mitades de segundo orden.`, [[L`\Delta F\approx2\left(\frac{\partial f}{\partial v}\right)_T\delta v`, 'Los de primer orden tienen signos opuestos y se cancelan.'], [L`\Delta F\approx\frac12\left(\frac{\partial^2f}{\partial v^2}\right)_T(\delta v)^2`, 'Cada trozo aporta un medio: entre los dos suman uno.']]],
  ['Impón que el estado uniforme era estable.', L`\left(\frac{\partial^2f}{\partial v^2}\right)_T>0`, L`A $T$ y $V$ constantes $F$ es mínimo: cualquier fluctuación debe aumentarlo.`, [[L`\left(\frac{\partial^2f}{\partial v^2}\right)_T<0`, 'Eso sería un máximo: la fluctuación crecería sola.'], [L`\left(\frac{\partial^2f}{\partial v^2}\right)_T=0`, 'Eso marca el límite de estabilidad, no la condición de fase estable.']]],
  ['Pásalo a presión.', L`p=-\left(\frac{\partial f}{\partial v}\right)_T\;\Rightarrow\;\left(\frac{\partial p}{\partial v}\right)_T<0`, L`De $df=-s\,dT-p\,dv$.`, [[L`p=\left(\frac{\partial f}{\partial v}\right)_T\;\Rightarrow\;\left(\frac{\partial p}{\partial v}\right)_T>0`, 'Signo de p en df = −s dT − p dv.'], [L`v=\left(\frac{\partial f}{\partial p}\right)_T\;\Rightarrow\;\left(\frac{\partial v}{\partial p}\right)_T>0`, 'Esa derivada es de g, no de f.']]],
  ['Concluye con la compresibilidad.', L`\chi_T=-\frac1v\left(\frac{\partial v}{\partial p}\right)_T>0`, 'Al apretar una fase estable a T constante, su volumen disminuye.', [[L`\chi_T=\frac1v\left(\frac{\partial v}{\partial p}\right)_T>0`, 'Falta el signo menos de la definición.'], [L`\chi_T=-\frac1v\left(\frac{\partial v}{\partial p}\right)_T<0`, 'Con la derivada negativa y el menos delante sale positivo.']]],
], L`En el tramo de Van der Waals con $(\partial p/\partial v)_T>0$ esto falla: la fase homogénea se rompe en líquido y vapor.`),

D('estab-termica', 'estabilidad', 'Estabilidad térmica: cv > 0', 3, 'Tema 9, para el 10', L`Un sistema aislado formado por dos partes iguales intercambia un poco de energía entre ellas a volumen constante. Demuestra que la estabilidad exige $c_v>0$.`, [
  ['Escribe la variación de entropía del conjunto.', L`\Delta S=s(u+\delta u)+s(u-\delta u)-2s(u)`, L`A $v$ constante, lo que gana una parte lo pierde la otra.`, [[L`\Delta S=s(u+\delta u)-s(u)`, 'Falta la parte que cede la energía.'], [L`\Delta S=\frac{\delta u}{T}+\frac{\delta u}{T}`, 'Una gana y la otra pierde: en primer orden se cancelan.']]],
  ['Desarrolla e impón la condición de un sistema aislado estable.', L`\left(\frac{\partial^2s}{\partial u^2}\right)_v<0`, 'La entropía de un sistema aislado es máxima en el equilibrio.', [[L`\left(\frac{\partial^2s}{\partial u^2}\right)_v>0`, 'Sería un mínimo de entropía: cualquier fluctuación seguiría creciendo.'], [L`\left(\frac{\partial s}{\partial u}\right)_v=0`, 'Esa derivada vale 1/T, que no se anula.']]],
  ['Primera derivada de $s$ respecto a $u$.', L`\left(\frac{\partial s}{\partial u}\right)_v=\frac1T`, L`De $du=T\,ds-p\,dv$.`, [[L`\left(\frac{\partial s}{\partial u}\right)_v=T`, 'Es la inversa: (∂u/∂s)ᵥ = T.'], [L`\left(\frac{\partial s}{\partial u}\right)_v=\frac{c_v}{T}`, 'Eso es (∂s/∂T)ᵥ.']]],
  ['Deriva otra vez con la regla de la cadena.', L`\left(\frac{\partial^2s}{\partial u^2}\right)_v=-\frac1{T^2}\left(\frac{\partial T}{\partial u}\right)_v=-\frac1{T^2c_v}`, L`$(\partial u/\partial T)_v=c_v$, así que su inversa es $1/c_v$.`, [[L`\left(\frac{\partial^2s}{\partial u^2}\right)_v=-\frac{c_v}{T^2}`, 'La derivada de T respecto a u es 1/cᵥ.'], [L`\left(\frac{\partial^2s}{\partial u^2}\right)_v=-\frac1{T^2}`, 'Falta derivar T respecto a u.']]],
  ['Concluye.', L`-\frac1{T^2c_v}<0\;\Rightarrow\;c_v>0`, L`$T^2$ es positivo, así que el signo lo pone $c_v$.`, [[L`-\frac1{T^2c_v}<0\;\Rightarrow\;c_v<0`, 'Revisa el signo: el menos ya está delante.'], [L`c_v>c_p`, 'Al revés, y además no se deduce de aquí: cₚ − cᵥ sale de la relación de Mayer.']]],
], L`Con $c_v>0$, la parte que recibe energía se calienta y la devuelve: la fluctuación se amortigua.`),

D('clapeyron-exacta', 'clapeyron', 'Ecuación de Clausius-Clapeyron', 1, 'Paso previo de P2 2018, 2019, 2023, 2025 y 2026', L`Deduce la pendiente $dp/dT$ de la línea de equilibrio entre dos fases en función del calor latente y los volúmenes específicos.`, [
  ['Condición a lo largo de la línea, entre dos puntos muy próximos.', L`dg_1=dg_2`, L`$g_1=g_2$ en los dos puntos; restando, los incrementos son iguales.`, [[L`dg_1=dg_2=0`, 'Los incrementos son iguales entre sí, no nulos: al moverte por la línea g cambia.'], [L`g_1\,dg_1=g_2\,dg_2`, 'Se restan las igualdades de A y de B, no se multiplican.']]],
  ['Desarrolla con la diferencial de $g$ en cada fase.', L`-s_1dT+v_1dp=-s_2dT+v_2dp`, L`$dg=-s\,dT+v\,dp$, y $dT$ y $dp$ son comunes porque las dos fases siguen juntas.`, [[L`-s_1dT-v_1dp=-s_2dT-v_2dp`, 'El término de presión de dg es +v dp.'], [L`T\,ds_1+v_1dp=T\,ds_2+v_2dp`, 'Eso es dh, y h no es igual en las dos fases.']]],
  ['Agrupa y despeja la pendiente.', L`\frac{dp}{dT}=\frac{s_2-s_1}{v_2-v_1}`, L`$(v_2-v_1)dp=(s_2-s_1)dT$, con el mismo orden en los dos incrementos.`, [[L`\frac{dp}{dT}=\frac{v_2-v_1}{s_2-s_1}`, 'Cociente invertido: esa es dT/dp.'], [L`\frac{dp}{dT}=\frac{s_2-s_1}{v_1-v_2}`, 'Los dos incrementos deben tomarse en el mismo sentido.']]],
  ['Relaciona el salto de entropía con el calor latente.', L`s_2-s_1=\frac lT`, L`El cambio de fase es isotermo y reversible: $l=q=T\Delta s$.`, [[L`s_2-s_1=l\,T`, 'De l = TΔs se despeja dividiendo.'], [L`s_2-s_1=\int\frac{c_p}{T}dT`, 'La temperatura no cambia durante el cambio de fase y cₚ es infinito.']]],
  ['Escribe el resultado.', L`\frac{dp}{dT}=\frac{l}{T\,(v_2-v_1)}`, L`Exacta: no se ha supuesto ni gas ideal ni $l$ constante.`, [[L`\frac{dp}{dT}=\frac{l\,(v_2-v_1)}{T}`, 'El salto de volumen va en el denominador.'], [L`\frac{dp}{dT}=\frac{l\,p}{R\,T^2}`, 'Eso ya lleva dentro vapor ideal y líquido despreciable; no es la forma general.']]],
], L`Unidades: J/kg entre K·m³/kg da Pa/K. En vaporización y sublimación sale siempre positiva; en la fusión decide el signo de $v_L-v_S$.`),

D('clap-integra-lv', 'clapeyron-lv', 'Curva p(T) líquido-vapor', 1, 'P2 2020, 2021 y 2024', L`Integra Clapeyron para el equilibrio líquido-vapor entre un punto conocido $(T_0,p_0)$ y $(T,p)$. Enuncia las hipótesis.`, [
  ['Punto de partida exacto.', L`\frac{dp}{dT}=\frac{l}{T(v_V-v_L)}`, 'Clausius-Clapeyron para la vaporización.', [[L`\frac{dp}{dT}=\frac{l}{T(v_L-v_V)}`, 'l es de vaporización: el final es el vapor.'], [L`\frac{dp}{dT}=\frac{l}{v_V-v_L}`, 'Falta la T: el numerador es Δs = l/T.']]],
  ['Primera hipótesis, sobre los volúmenes.', L`v_L\ll v_V\;\Rightarrow\;\frac{dp}{dT}\approx\frac{l}{T\,v_V}`, 'El vapor ocupa cientos de veces más, lejos del punto crítico.', [[L`v_V\ll v_L\;\Rightarrow\;\frac{dp}{dT}\approx-\frac{l}{T\,v_L}`, 'Es el líquido el que se desprecia.'], [L`v_L\approx v_V\;\Rightarrow\;\frac{dp}{dT}\to\infty`, 'Solo se parecen junto al punto crítico.']]],
  ['Segunda hipótesis: ecuación de estado del vapor.', L`v_V=\frac{RT}p\;\Rightarrow\;\frac{dp}{dT}=\frac{l\,p}{R\,T^2}`, L`Vapor ideal, con la $R$ del gas concreto.`, [[L`v_V=\frac{RT}p\;\Rightarrow\;\frac{dp}{dT}=\frac{l\,p}{R}`, 'Hay una T de Clapeyron y otra del gas ideal: T².'], [L`v_V=\frac p{RT}\;\Rightarrow\;\frac{dp}{dT}=\frac{l\,R}{p}`, 'Has despejado mal el volumen.']]],
  ['Separa variables.', L`\frac{dp}p=\frac lR\,\frac{dT}{T^2}`, 'Cada variable a un lado.', [[L`\frac{dp}p=\frac lR\,\frac{dT}{T}`, 'Se ha perdido una T.'], [L`p\,dp=\frac lR\,\frac{dT}{T^2}`, 'p estaba multiplicando a la derecha: pasa dividiendo.']]],
  ['Tercera hipótesis e integración.', L`\ln\frac p{p_0}=\frac lR\left(\frac1{T_0}-\frac1T\right)`, L`$l$ constante sale de la integral y $\int dT/T^2=-1/T$.`, [[L`\ln\frac p{p_0}=\frac lR\left(\frac1T-\frac1{T_0}\right)`, 'La primitiva es −1/T: con T > T₀ la presión tiene que subir.'], [L`\ln\frac p{p_0}=\frac lR\ln\frac T{T_0}`, 'Eso integra dT/T.'], [L`p-p_0=\frac lR\left(\frac1{T_0}-\frac1T\right)`, 'La integral de dp/p es un logaritmo.']]],
], L`Con $T>T_0$ sale $p>p_0$. En forma exponencial, $p=p_0\exp[\frac lR(\frac1{T_0}-\frac1T)]$. Representar $\ln p$ frente a $1/T$ da una recta de pendiente $-l/R$.`),

D('clap-integra-fusion', 'clapeyron-fusion', 'Curva de fusión p(T)', 2, 'P2 enero 2024, problema 2 b)', L`Obtén la curva de equilibrio sólido-líquido que pasa por $(T_0,p_0)$, con densidades $\rho_L$ y $\rho_S$ y calor latente $l_F$ constantes.`, [
  ['Clapeyron para la fusión.', L`\frac{dp}{dT}=\frac{l_F}{T\,(v_L-v_S)}`, 'Final líquido, inicial sólido. Ninguno de los dos volúmenes se puede despreciar.', [[L`\frac{dp}{dT}=\frac{l_F}{T\,v_L}`, 'El volumen del sólido es casi igual al del líquido: no es despreciable.'], [L`\frac{dp}{dT}=\frac{l_F\,p}{R\,T^2}`, 'Ahí no hay vapor: no se puede usar gas ideal.']]],
  ['Escribe el salto de volumen con las densidades.', L`v_L-v_S=\frac1{\rho_L}-\frac1{\rho_S}`, 'Volumen específico es la inversa de la densidad.', [[L`v_L-v_S=\frac1{\rho_L-\rho_S}`, 'La inversa de una resta no es la resta de las inversas.'], [L`v_L-v_S=\rho_L-\rho_S`, 'Eso es un salto de densidad.']]],
  ['Separa variables.', L`dp=\frac{l_F}{v_L-v_S}\,\frac{dT}T`, L`$l_F$ y $\Delta v$ constantes salen fuera.`, [[L`\frac{dp}p=\frac{l_F}{v_L-v_S}\,\frac{dT}T`, 'Aquí p no aparece en el segundo miembro: no hay que dividir por p.'], [L`dp=\frac{l_F}{v_L-v_S}\,\frac{dT}{T^2}`, 'Solo hay una T.']]],
  ['Integra desde el punto conocido.', L`p-p_0=\frac{l_F}{v_L-v_S}\,\ln\frac T{T_0}`, 'Un logaritmo de temperaturas y una resta de presiones.', [[L`\ln\frac p{p_0}=\frac{l_F}{v_L-v_S}\,\ln\frac T{T_0}`, 'A la izquierda se integra dp, no dp/p.'], [L`p-p_0=\frac{l_F}{v_L-v_S}\,(T-T_0)`, 'Le falta dividir por T₀, y aun así sería solo la aproximación lineal.']]],
  ['Despeja la temperatura de fusión a una presión dada.', L`T=T_0\exp\!\left[\frac{(p-p_0)(v_L-v_S)}{l_F}\right]`, 'Es la forma que se usa en el apartado c) del hotel.', [[L`T=T_0\exp\!\left[\frac{(p-p_0)\,l_F}{v_L-v_S}\right]`, 'Cociente invertido: el exponente ni siquiera es adimensional.'], [L`T=T_0+\frac{(p-p_0)(v_L-v_S)}{l_F}`, 'Falta el factor T₀ en el segundo término, y la exponencial.']]],
], L`En el agua $v_L-v_S<0$: al subir $p$, $T$ baja. Con $p_0-p=0{,}3$ bar el cambio es de milésimas de grado: la curva es casi vertical.`),

D('sublimacion-empinada', 'signos', 'Suma de latentes y pendientes en el punto triple', 2, 'Anexo, problema 71', L`Demuestra que en el punto triple $l_{sub}=l_{fus}+l_{vap}$ y que la línea sólido-vapor llega con más pendiente que la líquido-vapor.`, [
  ['Une sólido y vapor por dos caminos usando la entalpía.', L`h_V-h_S=(h_V-h_L)+(h_L-h_S)`, L`$h$ es función de estado y en el triple las tres fases tienen la misma $p$ y $T$.`, [[L`h_V-h_S=(h_V-h_L)-(h_L-h_S)`, 'Sumar y restar h_L deja los dos paréntesis sumando.'], [L`g_V-g_S=(g_V-g_L)+(g_L-g_S)`, 'Es cierto, pero es 0 = 0 + 0: no dice nada de los latentes.']]],
  ['Identifica los latentes.', L`l_{sub}=l_{vap}+l_{fus}`, L`Cada diferencia de entalpías a $p$ y $T$ constantes es un calor latente.`, [[L`l_{fus}=l_{vap}+l_{sub}`, 'El camino más largo es sólido → vapor.'], [L`\frac1{l_{sub}}=\frac1{l_{vap}}+\frac1{l_{fus}}`, 'Se suman entalpías, no inversas.']]],
  ['Pendientes, despreciando el volumen de las fases condensadas.', L`\left.\frac{dp}{dT}\right|_{sub}\!\approx\frac{l_{sub}}{T\,v_V},\qquad\left.\frac{dp}{dT}\right|_{vap}\!\approx\frac{l_{vap}}{T\,v_V}`, L`Mismo $T$ y mismo $v_V$, porque es el mismo punto.`, [[L`\left.\frac{dp}{dT}\right|_{sub}\!\approx\frac{l_{sub}}{T\,v_S},\qquad\left.\frac{dp}{dT}\right|_{vap}\!\approx\frac{l_{vap}}{T\,v_L}`, 'Lo que se desprecia es el volumen condensado, no el del vapor.'], [L`\left.\frac{dp}{dT}\right|_{sub}\!\approx\frac{T\,v_V}{l_{sub}},\qquad\left.\frac{dp}{dT}\right|_{vap}\!\approx\frac{T\,v_V}{l_{vap}}`, 'Eso es dT/dp.']]],
  ['Compara.', L`l_{fus}>0\;\Rightarrow\;l_{sub}>l_{vap}\;\Rightarrow\;\left.\frac{dp}{dT}\right|_{sub}>\left.\frac{dp}{dT}\right|_{vap}`, 'Fundir siempre absorbe calor. Con el mismo denominador, gana el numerador mayor.', [[L`l_{fus}>0\;\Rightarrow\;l_{vap}>l_{sub}`, 'De l_sub = l_vap + l_fus sale lo contrario.'], [L`v_S>v_L\;\Rightarrow\;\left.\frac{dp}{dT}\right|_{sub}>\left.\frac{dp}{dT}\right|_{vap}`, 'El argumento no puede depender de que el sólido flote: vale para todas las sustancias.']]],
], L`Un diagrama con la vaporización más empinada exigiría $l_{fus}<0$. En el amoniaco: 1835,7 = 337,9 + 1497,8 kJ/kg.`),

D('l-august', 'ajuste-latente', 'Calor latente desde la ecuación de August', 1, 'P2 enero 2025, problema 2 b)', L`La presión de vapor de una sustancia sigue $\ln p=A-B/T$. Con las hipótesis habituales, obtén $l$ y $\Delta s$.`, [
  ['Escribe Clapeyron con las hipótesis de vapor ideal y volumen condensado despreciable.', L`\frac{d\ln p}{dT}=\frac{l}{RT^2}`, L`De $dp/dT=l/(Tv_V)$ con $v_V=RT/p$, pasando $p$ al otro lado.`, [[L`\frac{d\ln p}{dT}=\frac{l}{RT}`, 'Son dos T: una de Clapeyron y otra del gas ideal.'], [L`\frac{dp}{dT}=\frac{l}{RT^2}`, 'Falta p: la derivada limpia es la del logaritmo.']]],
  ['Deriva el ajuste.', L`\frac{d\ln p}{dT}=\frac B{T^2}`, L`La derivada de $-1/T$ es $+1/T^2$.`, [[L`\frac{d\ln p}{dT}=-\frac B{T^2}`, 'Dos signos menos: el de −B/T y el de derivar 1/T.'], [L`\frac{d\ln p}{dT}=A-B\ln T`, 'Has integrado en vez de derivar.']]],
  ['Compara y despeja el calor latente.', L`l=R\,B`, L`Los $T^2$ se cancelan: $l$ es constante.`, [[L`l=\frac BR`, 'R estaba dividiendo: pasa multiplicando.'], [L`l=\frac{R\,B}{T^2}`, 'Los T² de los dos miembros se cancelan.']]],
  ['Entropía del cambio de fase.', L`\Delta s=\frac lT=\frac{R\,B}T`, 'Cambio isotermo y reversible.', [[L`\Delta s=R\,B\,T`, 'Se divide por T.'], [L`\Delta s=R\ln\frac{p}{p_0}`, 'Eso es la compresión isoterma de un gas ideal.']]],
], L`Suponer que $\ln p$ es recta en $1/T$ es suponer $l$ constante. Con el amoniaco, $489\cdot3063=1498$ kJ/kg. Si el logaritmo fuera decimal, $l=R\,B\ln10$.`),

D('l-antoine', 'ajuste-latente', 'Calor latente desde la ecuación de Antoine', 2, 'Tema 9, clase', L`Para $\ln p=A-\dfrac{B}{T+C}$, halla el calor latente de vaporización en función de $T$ y di cómo varía si $C<0$.`, [
  ['Deriva el ajuste.', L`\frac{d\ln p}{dT}=\frac B{(T+C)^2}`, 'Regla de la cadena; la derivada interior vale 1.', [[L`\frac{d\ln p}{dT}=\frac B{T^2}`, 'Eso es August: C no desaparece al derivar.'], [L`\frac{d\ln p}{dT}=\frac B{T+C}`, 'Falta el cuadrado.']]],
  ['Sustituye en Clapeyron con vapor ideal.', L`\frac{l}{RT^2}=\frac B{(T+C)^2}`, L`La $T$ de Clapeyron y la del gas ideal son la absoluta, sin $C$.`, [[L`\frac{l}{R(T+C)^2}=\frac B{(T+C)^2}`, 'El T² de Clapeyron no lleva la constante C del ajuste.'], [L`\frac{l}{RT}=\frac B{(T+C)^2}`, 'En Clapeyron con gas ideal hay T².']]],
  ['Despeja.', L`l=R\,B\left(\frac T{T+C}\right)^2`, L`Con $C=0$ se recupera August.`, [[L`l=R\,B\left(\frac{T+C}T\right)^2`, 'Cociente al revés.'], [L`l=R\,B\,\frac T{T+C}`, 'Los dos factores están al cuadrado.']]],
  ['Estudia la tendencia con $C<0$.', L`\frac{dl}{dT}=2RBC\,\frac{T}{(T+C)^3}<0`, L`Con $T+C>0$ el signo lo pone $C$: el latente baja al calentar, como en la realidad.`, [[L`\frac{dl}{dT}=2RB\,\frac{T}{(T+C)^3}>0`, 'Al derivar T/(T+C) sale C/(T+C)²: falta la C.'], [L`\frac{dl}{dT}=0`, 'Solo si C = 0.']]],
], L`Baja, pero tiende a $RB$ y no a cero. En el punto crítico del agua predice unos 2100 kJ/kg: no sirve para extrapolar hasta allí.`),

D('l-logaritmico', 'ajuste-latente', 'Silicio líquido: ajuste con término logarítmico', 2, 'Test P2 enero 2021, pregunta 3', L`La presión de vapor (Pa) del silicio líquido se ajusta con $\ln p=19{,}93-\dfrac{48\,123}{T}-1{,}3\ln T$. Con $R=296$ J/(kg K), halla $l(T)$.`, [
  ['Deriva los tres términos.', L`\frac{d\ln p}{dT}=\frac{48\,123}{T^2}-\frac{1{,}3}T`, 'La constante desaparece.', [[L`\frac{d\ln p}{dT}=\frac{48\,123}{T^2}+\frac{1{,}3}T`, 'El término logarítmico entra con menos.'], [L`\frac{d\ln p}{dT}=-\frac{48\,123}{T^2}-\frac{1{,}3}T`, 'La derivada de −1/T es positiva.']]],
  ['Relación entre la pendiente y el latente.', L`l=RT^2\,\frac{d\ln p}{dT}`, L`Vapor ideal, $v_L\ll v_V$.`, [[L`l=\frac{R}{T^2}\,\frac{d\ln p}{dT}`, 'T² pasa multiplicando.'], [L`l=RT\,\frac{d\ln p}{dT}`, 'Eso es Δs, el latente dividido por T.']]],
  ['Sustituye y simplifica.', L`l=296\,(48\,123-1{,}3\,T)`, L`$T^2/T=T$ en el segundo término.`, [[L`l=296\,(48\,123-1{,}3)`, 'El segundo término conserva una T.'], [L`l=296\,(48\,123-1{,}3\,T^2)`, 'T² por 1/T es T.']]],
  ['Opera.', L`l=14\,244\,408-384{,}8\,T\ \text{J/kg}`, 'Con R en J/(kg K) el resultado sale en J/kg.', [[L`l=14\,244\,408-384{,}8\,T\ \text{kJ/kg}`, 'Son julios: unos 14 MJ/kg.'], [L`l=14\,244\,408-1{,}3\,T\ \text{J/kg}`, 'R multiplica a los dos términos.']]],
], L`Baja al subir $T$, como debe. En general, $\ln p=A-B/T-C\ln T$ equivale a $l=R(B-CT)$.`),

D('l-metal', 'ajuste-latente', 'Fusión de un metal con curva parabólica', 1, 'P2 enero 2026, cuestión 4', L`La curva de fusión medida de un metal es $p=AT^2+B$, con $A,B>0$. Obtén el calor latente de fusión en función de $T$, $A$ y $(v_l-v_s)$.`, [
  ['Parte del equilibrio y llega a la pendiente en función de las entropías.', L`-s_l\,dT+v_l\,dp=-s_s\,dT+v_s\,dp\;\Rightarrow\;\frac{dp}{dT}=\frac{s_l-s_s}{v_l-v_s}`, 'g igual en las dos fases a lo largo de la curva.', [[L`-s_l\,dT+v_l\,dp=-s_s\,dT+v_s\,dp\;\Rightarrow\;\frac{dp}{dT}=\frac{v_l-v_s}{s_l-s_s}`, 'Cociente invertido.'], [L`-s_l\,dT+v_l\,dp=-s_s\,dT+v_s\,dp\;\Rightarrow\;\frac{dp}{dT}=\frac{s_l+s_s}{v_l+v_s}`, 'Al pasar términos de un miembro a otro cambian de signo: son restas.']]],
  ['Introduce el calor latente.', L`\frac{dp}{dT}=\frac{l_f}{T\,(v_l-v_s)}`, L`$l_f=T(s_l-s_s)$.`, [[L`\frac{dp}{dT}=\frac{l_f\,p}{R\,T^2}`, 'Entre sólido y líquido no hay gas ideal, y además te dan (v_l − v_s).'], [L`\frac{dp}{dT}=\frac{l_f\,T}{v_l-v_s}`, 'Δs = l/T: la T va dividiendo.']]],
  ['Deriva la curva medida.', L`\frac{dp}{dT}=2AT`, L`$B$ solo desplaza la curva: al derivar se va.`, [[L`\frac{dp}{dT}=2AT+B`, 'B es constante: su derivada es cero.'], [L`\frac{dp}{dT}=\frac{2AT}{AT^2+B}`, 'Eso es d(ln p)/dT.']]],
  ['Iguala y despeja.', L`l_f=2A\,(v_l-v_s)\,T^2`, L`Una $T$ de la derivada y otra de Clapeyron.`, [[L`l_f=2A\,(v_l-v_s)`, 'Las dos T se multiplican, no se cancelan.'], [L`l_f=\frac{2A\,T^2}{v_l-v_s}`, 'El salto de volumen pasa multiplicando.']]],
], L`Como $l_f>0$ y $A>0$, tiene que ser $v_l>v_s$: el metal se dilata al fundir. Solo es «cuadrático en $T$» si $v_l-v_s$ no cambia.`),

D('l-2025', 'ajuste-latente', 'Curva logarítmica con Δv dado', 3, 'P2 enero 2025, cuestión 3', L`Dos fases coexisten en $\ln\!\left(\dfrac p{p_0}-1\right)=A-\dfrac B{T-T_0}$, y $\Delta v=C\,(T-T_0)^2$, con $A,B,C,p_0,T_0$ constantes. Halla $l(T)$.`, [
  ['Despeja la presión.', L`p=p_0\left[1+\exp\!\left(A-\frac B{T-T_0}\right)\right]`, 'Exponencial en los dos miembros y sumar 1.', [[L`p=p_0\exp\!\left(A-\frac B{T-T_0}\right)`, 'Falta deshacer el −1 de dentro del logaritmo.'], [L`p=p_0\left[\exp\!\left(A-\frac B{T-T_0}\right)-1\right]`, 'El −1 pasa sumando.']]],
  ['Deriva respecto a $T$.', L`\frac{dp}{dT}=\frac{B\,p_0}{(T-T_0)^2}\exp\!\left(A-\frac B{T-T_0}\right)`, L`La derivada de $-B/(T-T_0)$ es $+B/(T-T_0)^2$.`, [[L`\frac{dp}{dT}=-\frac{B\,p_0}{(T-T_0)^2}\exp\!\left(A-\frac B{T-T_0}\right)`, 'Signo: hay dos menos que se compensan.'], [L`\frac{dp}{dT}=p_0\exp\!\left(A-\frac B{T-T_0}\right)`, 'Falta la derivada del exponente.']]],
  ['Elige la forma de Clapeyron adecuada.', L`l=T\,\Delta v\,\frac{dp}{dT}`, L`El enunciado da $\Delta v$: se usa la forma exacta.`, [[L`l=RT^2\,\frac{d\ln p}{dT}`, 'Supone vapor ideal y contradice el Δv dado (y no te dan R).'], [L`l=\frac{\Delta v}{T}\,\frac{dp}{dT}`, 'La T pasa multiplicando.']]],
  ['Sustituye y simplifica.', L`l=B\,C\,p_0\,T\,\exp\!\left(A-\frac B{T-T_0}\right)`, L`Los $(T-T_0)^2$ se cancelan: el enunciado estaba preparado.`, [[L`l=B\,C\,p_0\,(T-T_0)\,\exp\!\left(A-\frac B{T-T_0}\right)`, 'La T de Clapeyron es la absoluta, no T − T₀.'], [L`l=\frac{B\,C\,p_0\,T}{(T-T_0)^4}\,\exp\!\left(A-\frac B{T-T_0}\right)`, 'Δv multiplica: los cuadrados se cancelan, no se acumulan.']]],
], L`Unidades: $BC$ en K·m³/(kg K²), por $p_0T$, da J/kg. La referencia $(T_0,p_0)$ no está en la curva, así que no se puede sustituir $T=T_0$.`),

D('s-amoniaco-2022', 'ajuste-latente', 'Entropía implícita en p = K·exp[T/(C+DT)]', 3, 'Test P2 enero 2022, pregunta 3', L`La presión de saturación del amoniaco se ajusta con $p=K\exp\!\left(\dfrac T{C+DT}\right)$. ¿Qué variación de entropía de vaporización lleva implícita?`, [
  ['Pasa a logaritmos.', L`\ln p=\ln K+\frac T{C+DT}`, 'Así la presión desaparecerá al derivar.', [[L`\ln p=K+\frac T{C+DT}`, 'Falta el logaritmo de K.'], [L`\ln p=\ln K\cdot\frac T{C+DT}`, 'El logaritmo de un producto es una suma.']]],
  ['Deriva el cociente.', L`\frac{d\ln p}{dT}=\frac{(C+DT)-T\,D}{(C+DT)^2}=\frac C{(C+DT)^2}`, L`Regla del cociente; los términos con $DT$ se cancelan.`, [[L`\frac{d\ln p}{dT}=\frac{(C+DT)+T\,D}{(C+DT)^2}=\frac{C+2DT}{(C+DT)^2}`, 'En la derivada de un cociente el segundo término resta.'], [L`\frac{d\ln p}{dT}=\frac1D`, 'Has derivado numerador y denominador por separado.']]],
  ['Calor latente.', L`l=RT^2\,\frac{d\ln p}{dT}=\frac{R\,C\,T^2}{(C+DT)^2}`, 'Hipótesis: vapor ideal y volumen del líquido despreciable.', [[L`l=RT\,\frac{d\ln p}{dT}=\frac{R\,C\,T}{(C+DT)^2}`, 'Eso ya es la entropía; el latente lleva T².'], [L`l=\frac{d\ln p}{dT}\,\frac1{RT^2}`, 'RT² pasa multiplicando.']]],
  ['Entropía.', L`\Delta s=\frac lT=\frac{R\,C\,T}{(C+DT)^2}`, L`$l=T\Delta s$.`, [[L`\Delta s=l\,T=\frac{R\,C\,T^3}{(C+DT)^2}`, 'Se divide por T, no se multiplica.'], [L`\Delta s=\frac{l}{T^2}=\frac{R\,C}{(C+DT)^2}`, 'Has dividido por T dos veces.']]],
], L`Es Antoine disfrazada: $\dfrac T{C+DT}=\dfrac1D-\dfrac{C/D^2}{T+C/D}$. Comprueba que así sale el mismo $l$.`),

D('l-2018', 'critico', 'Extensión de August para el agua', 3, 'P2 enero 2018, cuestión 3', L`Se propone $\ln p_r=A+\dfrac B{T_r}+C\ln T_r+D\,T_r^2$, con $p_r=p/p_c$ y $T_r=T/T_c$. Di qué condición debe cumplir en el punto crítico y halla el calor latente que lleva implícito.`, [
  ['Evalúa la ecuación en el punto crítico.', L`T_r=p_r=1\;\Rightarrow\;A+B+D=0`, L`$\ln1=0$ en los dos sitios: $C$ no interviene.`, [[L`T_r=p_r=1\;\Rightarrow\;A+B+C+D=0`, 'C multiplica a ln 1 = 0.'], [L`T_r=p_r=1\;\Rightarrow\;A+B+D=1`, 'El primer miembro es ln pᵣ = 0, no pᵣ.']]],
  ['Deriva respecto de $T_r$.', L`\frac{d\ln p_r}{dT_r}=-\frac B{T_r^2}+\frac C{T_r}+2D\,T_r`, 'Término a término.', [[L`\frac{d\ln p_r}{dT_r}=\frac B{T_r^2}+\frac C{T_r}+2D\,T_r`, 'Aquí B va sumando en la ecuación: su derivada lleva menos.'], [L`\frac{d\ln p_r}{dT_r}=-\frac B{T_r^2}+C+2D\,T_r`, 'La derivada de ln Tᵣ es 1/Tᵣ.']]],
  ['Pasa Clapeyron a variables reducidas.', L`l=RT^2\,\frac{d\ln p}{dT}=\frac{RT^2}{T_c}\,\frac{d\ln p_r}{dT_r}`, L`$dT=T_c\,dT_r$, y $\ln p$ y $\ln p_r$ solo difieren en una constante.`, [[L`l=RT^2\,T_c\,\frac{d\ln p_r}{dT_r}`, 'Al derivar respecto de T aparece 1/T_c.'], [L`l=RT_r^2\,\frac{d\ln p_r}{dT_r}`, 'Falta una temperatura con dimensiones: no puede dar J/kg.']]],
  ['Sustituye.', L`l=R\left(C\,T+\frac{2D\,T^3}{T_c^2}-B\,T_c\right)`, L`Deshaz $T_r=T/T_c$ en cada término.`, [[L`l=R\left(C\,T+2D\,T^3-B\right)`, 'Has olvidado las T_c de cada término.'], [L`l=R\left(C\,T+\frac{2D\,T^3}{T_c^2}+B\,T_c\right)`, 'Con B negativa ese signo daría un latente negativo.']]],
], L`Con $A=9{,}4858$, $B=-11{,}2544$ y $D=1{,}7624$ la suma da $-0{,}0062$, un 0,6 % en $p_c$: aceptable. Pero en el crítico $l=RT_c(C+2D-B)=7{,}4\,RT_c\ne0$: pasa por el punto con mala pendiente.`),

D('l-lineal', 'ajuste-latente', 'Curva referida al punto triple', 2, 'Anexo, problema 80', L`Se propone $\ln\dfrac p{p_3}=\dfrac{l_3+aT_3}R\left(\dfrac1{T_3}-\dfrac1T\right)-\dfrac aR\ln\dfrac T{T_3}$, donde 3 es el punto triple. ¿Qué $l(T)$ se ha supuesto? ¿Cómo cambia $\Delta s$?`, [
  ['Deriva respecto a $T$.', L`\frac{d\ln p}{dT}=\frac{l_3+aT_3}{RT^2}-\frac a{RT}`, L`$l_3$, $a$ y $T_3$ son constantes.`, [[L`\frac{d\ln p}{dT}=\frac{l_3+aT_3}{RT^2}+\frac a{RT}`, 'El término del logaritmo resta.'], [L`\frac{d\ln p}{dT}=\frac{l_3+aT}{RT^2}-\frac a{RT}`, 'T₃ es un valor fijo: no se cambia por T.']]],
  ['Obtén el latente con vapor ideal.', L`l=RT^2\frac{d\ln p}{dT}=l_3+aT_3-aT`, L`$R$ se cancela.`, [[L`l=RT^2\frac{d\ln p}{dT}=l_3+aT_3-a`, 'Queda una T en el segundo término.'], [L`l=RT^2\frac{d\ln p}{dT}=R\,(l_3+aT_3-aT)`, 'La R de la curva y la de Clapeyron se cancelan.']]],
  ['Escríbelo de forma que se lea.', L`l=l_3-a\,(T-T_3)`, 'Baja en línea recta desde el valor del punto triple.', [[L`l=l_3+a\,(T-T_3)`, 'Con a > 0 crecería al calentar.'], [L`l=l_3-a\,(T_3-T)`, 'Signo cambiado dentro del paréntesis.']]],
  ['Entropía de vaporización.', L`\Delta s=\frac lT=\frac{l_3+aT_3}T-a`, L`Decrece al subir $T$, como en la realidad.`, [[L`\Delta s=\frac{l_3}{T_3}`, 'Solo vale en el punto triple.'], [L`\Delta s=\frac{l_3+aT_3}T+a`, 'El término −aT dividido por T da −a.']]],
], L`En $T=T_3$ recupera $l=l_3$. Es la mejora natural de August. Si se quiere que $l$ se anule en el crítico, basta $a=l_3/(T_c-T_3)$.`),

D('polimero', 'signos', 'Polímero con curva de fusión p = A/T', 2, 'Anexo, problema 66', L`Un polímero tiene la curva sólido-líquido $p=A/T$, con $A>0$, y a la presión $p_0$ funde a $T_0$. ¿A qué presión funde a $T_1>T_0$? ¿Flota el sólido en su líquido?`, [
  ['Determina la constante.', L`A=p_0T_0`, 'El punto conocido está en la curva.', [[L`A=\frac{p_0}{T_0}`, 'De p = A/T, A = pT.'], [L`A=p_0`, 'Falta la temperatura.']]],
  ['Presión de fusión a la otra temperatura.', L`p_1=p_0\,\frac{T_0}{T_1}`, L`Con $T_1>T_0$ sale $p_1<p_0$: hace falta un ligero vacío.`, [[L`p_1=p_0\,\frac{T_1}{T_0}`, 'Eso sería p proporcional a T.'], [L`p_1=p_0\exp\!\left(1-\frac{T_0}{T_1}\right)`, 'La curva es p = A/T, no una exponencial.']]],
  ['Pendiente de la curva.', L`\frac{dp}{dT}=-\frac A{T^2}<0`, L`$A>0$.`, [[L`\frac{dp}{dT}=\frac A{T^2}>0`, 'La derivada de 1/T es −1/T².'], [L`\frac{dp}{dT}=-\frac A{T}<0`, 'Falta un T en el denominador.']]],
  [L`Compara con Clapeyron y deduce el signo de $\Delta v$.`, L`l_F=T(v_L-v_S)\frac{dp}{dT}>0\;\Rightarrow\;v_L<v_S`, L`$l_F$ es siempre positivo al fundir.`, [[L`l_F=T(v_L-v_S)\frac{dp}{dT}>0\;\Rightarrow\;v_L>v_S`, 'Con pendiente negativa, el salto de volumen tiene que ser negativo.'], [L`l_F<0`, 'Fundir siempre absorbe calor.']]],
], 'El sólido ocupa más que el líquido, así que flota, como el hielo: subir la presión baja la temperatura de fusión. Si el sólido se hundiera, pasaría lo contrario.'),

D('titulo-media', 'titulo', 'Regla de mezcla y título', 1, 'P2 2019, 2020, 2022 y 2023, apartado a)', L`Una mezcla de líquido y vapor saturados ocupa un volumen $V$. Obtén el título en función de $v$, $v_L$ y $v_V$.`, [
  ['Suma los volúmenes de las dos fases.', L`V=m_Lv_L+m_Vv_V`, 'El volumen es extensivo.', [[L`V=v_L+v_V`, 'Faltan las masas.'], [L`V=\frac{m_L}{v_L}+\frac{m_V}{v_V}`, 'm/v no es un volumen.']]],
  ['Divide por la masa total.', L`v=\frac{m_L}m\,v_L+\frac{m_V}m\,v_V`, L`$m=m_L+m_V$.`, [[L`v=\frac{v_L+v_V}2`, 'Solo si las dos masas fueran iguales.'], [L`v=\frac V{m_V}`, 'Es la masa total, no solo la del vapor.']]],
  ['Introduce el título.', L`v=(1-x)\,v_L+x\,v_V`, L`$x=m_V/m$, y $m_L/m=1-x$.`, [[L`v=x\,v_L+(1-x)\,v_V`, 'x es la fracción de vapor: multiplica a v_V.'], [L`v=v_L+x\,v_V`, 'Falta el (1 − x) del líquido.']]],
  ['Despeja.', L`x=\frac{v-v_L}{v_V-v_L}`, L`Regla de la palanca: distancia al líquido entre anchura total.`, [[L`x=\frac{v_V-v}{v_V-v_L}`, 'Eso es 1 − x, la fracción de líquido.'], [L`x=\frac{v}{v_V}`, 'Solo vale si v_L es despreciable frente a v.']]],
], L`Con $v=v_L$ da 0 y con $v=v_V$ da 1. La misma demostración vale para $u$, $h$ y $s$.`),

D('q-extraccion', 'extraccion', 'Q = masa evaporada por l en una extracción isoterma', 3, 'P2 enero 2019 d) y enero 2023 d)', L`De un recipiente rígido con líquido y vapor sale vapor saturado muy despacio, a $T$ constante. Demuestra que el calor absorbido es exactamente $Q=(m_{L1}-m_{L2})\,l$.`, [
  ['Balance de energía del recipiente.', L`Q=\Delta U+m_{sale}\,h_V`, 'Volumen de control rígido: el calor sube la energía de dentro y paga la entalpía de lo que se va.', [[L`Q=\Delta U+m_{sale}\,u_V`, 'La masa que cruza la frontera lleva entalpía: falta el trabajo de flujo.'], [L`Q=\Delta H+m_{sale}\,h_V`, 'Dentro de un volumen rígido se acumula energía interna.']]],
  ['Desarrolla la variación de energía interna con $u=h-pv$.', L`\Delta U=\Delta m_Lh_L+\Delta m_Vh_V-p\,(\Delta m_Lv_L+\Delta m_Vv_V)`, L`A $T$ constante con dos fases, $h_L$, $h_V$, $v_L$, $v_V$ y $p$ no cambian.`, [[L`\Delta U=\Delta m_Lh_L+\Delta m_Vh_V+p\,(\Delta m_Lv_L+\Delta m_Vv_V)`, 'u = h − pv.'], [L`\Delta U=(m_L+m_V)\,(u_2-u_1)`, 'La masa cambia: hay que contar cada fase por separado.']]],
  ['Usa que el recipiente es rígido.', L`\Delta m_Lv_L+\Delta m_Vv_V=\Delta V=0`, 'El último paréntesis es la variación del volumen total.', [[L`\Delta m_L+\Delta m_V=0`, 'Eso diría que no sale masa.'], [L`\Delta m_Lv_V+\Delta m_Vv_L=0`, 'Cada masa va con el volumen de su fase.']]],
  ['Expresa la masa que sale.', L`m_{sale}=-(\Delta m_L+\Delta m_V)`, 'Lo que falta dentro.', [[L`m_{sale}=-\Delta m_L`, 'Parte del líquido evaporado se queda dentro como vapor.'], [L`m_{sale}=-\Delta m_V`, 'El vapor de dentro no disminuye: aumenta.']]],
  ['Sustituye todo y simplifica.', L`Q=-\Delta m_L\,(h_V-h_L)=(m_{L1}-m_{L2})\,l`, L`Los términos con $\Delta m_V\,h_V$ se cancelan.`, [[L`Q=m_{sale}\,(h_V-h_L)`, 'La masa que multiplica a l es la evaporada, no la que sale.'], [L`Q=-\Delta m_L\,h_V`, 'Falta descontar la entalpía que ya tenía el líquido.']]],
  ['Relaciona lo evaporado con lo que sale.', L`m_{sale}=m_{evap}\left(1-\frac{v_L}{v_V}\right)`, L`De $\Delta m_V=m_{evap}v_L/v_V$, que es el vapor que rellena el hueco.`, [[L`m_{sale}=m_{evap}\left(1+\frac{v_L}{v_V}\right)`, 'Sale menos de lo que se evapora, no más.'], [L`m_{sale}=m_{evap}\left(1-\frac{v_V}{v_L}\right)`, 'Cociente invertido: daría una masa negativa enorme.']]],
], 'No es un atajo: es exacto si T es constante y sale vapor saturado. En la olla a 120 °C, evaporado y salida se diferencian un 0,12 %; en el propano a 20 °C, un 3,6 %.'),

D('balances-frigo', 'maquina', 'Balances de la máquina frigorífica', 1, 'P2 2023 y 2026, problema largo', L`Aplica el primer principio a cada equipo del ciclo 1-2-3-4 (1: entrada del compresor) y comprueba el balance global.`, [
  ['Compresor adiabático: trabajo consumido.', L`|w_c|=h_2-h_1`, L`$q=0$, así que $-w=\Delta h$.`, [[L`|w_c|=u_2-u_1`, 'Equipo con flujo: cuenta la entalpía.'], [L`|w_c|=\int_1^2p\,dv`, 'Eso es trabajo de sistema cerrado; en flujo es ∫v dp, y solo si es reversible.']]],
  ['Condensador: calor cedido.', L`|q_c|=h_2-h_3`, 'A presión constante y sin trabajo de eje.', [[L`|q_c|=h_{V}-h_{L}`, 'Solo cuenta la condensación: falta enfriar el vapor y subenfriar.'], [L`|q_c|=h_3-h_2`, 'Saldría negativo: se pide el valor absoluto.']]],
  ['Válvula de expansión.', L`h_4=h_3`, 'Sin calor ni trabajo, y con energía cinética despreciable.', [[L`s_4=s_3`, 'Es irreversible: la entropía aumenta.'], [L`T_4=T_3`, 'Solo pasaría en un gas ideal; aquí se enfría hasta la temperatura de evaporación.']]],
  ['Evaporador: calor absorbido.', L`q_a=h_1-h_4`, 'Es el frío útil, por kilogramo.', [[L`q_a=h_1-h_3-(h_2-h_1)`, 'El trabajo del compresor no interviene en el evaporador.'], [L`q_a=h_{V}-h_{L}`, 'Al entrar ya hay vapor y al salir está sobrecalentado.']]],
  ['Balance global.', L`h_2-h_3=(h_1-h_4)+(h_2-h_1)`, L`$|q_c|=q_a+|w_c|$; se cumple porque $h_3=h_4$.`, [[L`h_1-h_4=(h_2-h_3)+(h_2-h_1)`, 'El calor grande es el del condensador.'], [L`h_2-h_3=(h_1-h_4)-(h_2-h_1)`, 'El trabajo también acaba en el condensador: se suma.']]],
], 'En el diagrama p-h es literal: el segmento de arriba mide lo que el de abajo más el salto del compresor.'),

D('eps-c', 'eficiencia', 'εc = 1 + ε', 1, 'P2 enero 2026, comprobación del apartado d)', L`Demuestra que, para un mismo ciclo, el coeficiente de calefacción es uno más que el de efecto frigorífico.`, [
  ['Define el coeficiente de calefacción.', L`\varepsilon_c=\frac{h_2-h_3}{h_2-h_1}`, 'Calor del condensador entre trabajo del compresor.', [[L`\varepsilon_c=\frac{h_1-h_4}{h_2-h_1}`, 'Ese es el de frío.'], [L`\varepsilon_c=\frac{h_2-h_1}{h_2-h_3}`, 'Al revés: es lo que buscas entre lo que pagas.']]],
  ['Suma y resta $h_1$ en el numerador.', L`\varepsilon_c=\frac{(h_2-h_1)+(h_1-h_3)}{h_2-h_1}`, 'Aparecen por separado el trabajo y el frío.', [[L`\varepsilon_c=\frac{(h_2-h_1)-(h_1-h_3)}{h_2-h_1}`, 'Al sumar y restar h₁ los dos paréntesis suman.'], [L`\varepsilon_c=\frac{(h_2-h_4)+(h_1-h_3)}{h_2-h_1}`, 'Has introducido h₄ y h₁ sin compensarlas.']]],
  ['Usa la válvula.', L`h_3=h_4\;\Rightarrow\;\varepsilon_c=1+\frac{h_1-h_4}{h_2-h_1}`, 'La expansión es isentálpica.', [[L`h_3=h_4\;\Rightarrow\;\varepsilon_c=1-\frac{h_1-h_4}{h_2-h_1}`, 'Los dos sumandos son positivos.'], [L`h_2=h_3\;\Rightarrow\;\varepsilon_c=0`, 'El condensador sí cambia la entalpía.']]],
  ['Identifica.', L`\varepsilon_c=1+\varepsilon`, 'Vale con compresor ideal o real, siempre que sea adiabático.', [[L`\varepsilon_c=\varepsilon-1`, 'Calentar siempre rinde más que enfriar con el mismo ciclo.'], [L`\varepsilon_c=\frac1\varepsilon`, 'No son inversos.']]],
], L`Con el invierno de 2026: $1+133/22=7{,}05=155/22$. La hoja oficial da 6,74, que no cuadra con su propia tabla.`),

D('carnot-frio', 'carnot', 'Límite de Carnot de un frigorífico', 2, 'Tema 9, para el 10', L`Obtén la eficiencia máxima de una máquina frigorífica entre un foco frío a $T_f$ y uno caliente a $T_c$, y la de una bomba de calor.`, [
  ['Segundo principio para el ciclo reversible.', L`\frac{q_a}{T_f}=\frac{|q_c|}{T_c}`, 'La entropía que toma del foco frío es la que entrega al caliente.', [[L`q_a\,T_f=|q_c|\,T_c`, 'La entropía es calor dividido por temperatura.'], [L`\frac{q_a}{T_c}=\frac{|q_c|}{T_f}`, 'Cada calor va con la temperatura de su foco.']]],
  ['Primer principio del ciclo.', L`|w|=|q_c|-q_a`, 'El trabajo es la diferencia entre lo que sale y lo que entra como calor.', [[L`|w|=|q_c|+q_a`, 'Lo que sale por arriba es la suma de las otras dos entradas.'], [L`|w|=q_a`, 'Eso obligaría a ε = 1.']]],
  ['Elimina el calor cedido.', L`|w|=q_a\left(\frac{T_c}{T_f}-1\right)`, L`$|q_c|=q_aT_c/T_f$.`, [[L`|w|=q_a\left(1-\frac{T_f}{T_c}\right)`, 'Ese factor es el rendimiento del motor de Carnot y multiplica al calor caliente.'], [L`|w|=q_a\left(\frac{T_f}{T_c}-1\right)`, 'Saldría negativo.']]],
  ['Divide para tener la eficiencia de frío.', L`\varepsilon_C=\frac{q_a}{|w|}=\frac{T_f}{T_c-T_f}`, 'Cuanto más juntas las temperaturas, mayor.', [[L`\varepsilon_C=\frac{T_c-T_f}{T_f}`, 'Inversa.'], [L`\varepsilon_C=1-\frac{T_f}{T_c}`, 'Ese es el rendimiento de un motor.']]],
  ['Y la de calefacción.', L`\varepsilon_{c,C}=\frac{|q_c|}{|w|}=\frac{T_c}{T_c-T_f}=1+\varepsilon_C`, 'Inversa del rendimiento del motor de Carnot.', [[L`\varepsilon_{c,C}=\frac{T_c}{T_c-T_f}=\varepsilon_C-1`, 'Es una unidad más, no menos.'], [L`\varepsilon_{c,C}=\frac{T_c}{T_f}`, 'Falta restar en el denominador.']]],
], L`Entre 10 y 50 °C: $283/40=7{,}1$. Un ciclo real debe quedar por debajo.`),

D('eps-real', 'compresor-real', 'Efecto del rendimiento isentrópico en ε y εc', 2, 'Tema 9; variante esperable de P2 2026', L`Con un compresor de rendimiento $\eta_s$ entre las mismas presiones, expresa $\varepsilon$ y $\varepsilon_c$ reales en función de la $\varepsilon$ ideal.`, [
  ['Define el rendimiento del compresor.', L`\eta_s=\frac{h_{2s}-h_1}{h_2-h_1}`, 'Trabajo ideal entre trabajo real: menor que 1.', [[L`\eta_s=\frac{h_2-h_1}{h_{2s}-h_1}`, 'Saldría mayor que 1: esa es la forma de la turbina.'], [L`\eta_s=\frac{h_{2s}}{h_2}`, 'Se comparan saltos, no entalpías: el cero de h es arbitrario.']]],
  ['Despeja el trabajo real.', L`h_2-h_1=\frac{h_{2s}-h_1}{\eta_s}`, 'El real consume más.', [[L`h_2-h_1=\eta_s\,(h_{2s}-h_1)`, 'Consumiría menos que el ideal.'], [L`h_2-h_1=(2-\eta_s)(h_{2s}-h_1)`, 'Un 20 % menos de rendimiento no es un 20 % más de trabajo: 1/0,8 = 1,25.']]],
  ['Sustituye en la eficiencia de frío.', L`\varepsilon=\frac{h_1-h_4}{h_2-h_1}=\eta_s\,\varepsilon_{ideal}`, L`$h_1$ y $h_4$ no dependen del compresor.`, [[L`\varepsilon=\frac{\varepsilon_{ideal}}{\eta_s}`, 'Mejoraría con un compresor peor.'], [L`\varepsilon=\varepsilon_{ideal}`, 'El frío no cambia, pero lo que pagas sí.']]],
  ['Y en la de calefacción.', L`\varepsilon_c=1+\varepsilon=1+\eta_s\,\varepsilon_{ideal}`, 'El trabajo de más también acaba calentando la casa.', [[L`\varepsilon_c=\eta_s\,\varepsilon_{c,ideal}`, 'Olvida que el condensador también entrega el trabajo extra.'], [L`\varepsilon_c=\eta_s\,(1+\varepsilon_{ideal})`, 'Es el mismo fallo: ηs solo afecta a la parte de frío.']]],
], L`Con $\eta_s=0{,}75$ y $\varepsilon_{ideal}=6{,}05$: $\varepsilon_c=5{,}53$, no 5,29.`),

D('isobara-mollier', 'mollier', 'Pendiente de las isobaras en Mollier', 1, 'PL5, sustancias puras', L`Demuestra que en el diagrama h-s las isobaras son rectas dentro de la campana y se curvan hacia arriba fuera de ella.`, [
  ['Diferencial de la entalpía.', L`dh=T\,ds+v\,dp`, L`De $h=u+pv$ y $du=T\,ds-p\,dv$.`, [[L`dh=T\,ds-v\,dp`, 'El término de presión es positivo.'], [L`dh=T\,ds-p\,dv`, 'Eso es du.']]],
  ['Pendiente a presión constante.', L`\left(\frac{\partial h}{\partial s}\right)_p=T`, L`Con $dp=0$.`, [[L`\left(\frac{\partial h}{\partial s}\right)_p=\frac1T`, 'Es la inversa.'], [L`\left(\frac{\partial h}{\partial s}\right)_p=v`, 'Esa es (∂h/∂p) a s constante.']]],
  ['Aplica a la zona de mezcla.', L`T=T_{sat}(p)\;\Rightarrow\;h=h_L+T_{sat}\,(s-s_L)`, L`A $p$ constante, $T$ no varía: pendiente constante, recta.`, [[L`T=T_{sat}(p)\;\Rightarrow\;h=h_L+c_p\,(T-T_{sat})`, 'Eso es calentar vapor, no evaporar.'], [L`T=T_{sat}(p)\;\Rightarrow\;h=h_L`, 'h sí cambia: crece con s.']]],
  ['Aplica al vapor sobrecalentado.', L`\left(\frac{\partial^2h}{\partial s^2}\right)_p=\left(\frac{\partial T}{\partial s}\right)_p=\frac T{c_p}>0`, L`La pendiente crece con $s$: curva hacia arriba, sin quiebro al cruzar $x=1$.`, [[L`\left(\frac{\partial^2h}{\partial s^2}\right)_p=0`, 'Eso solo ocurre dentro de la campana, donde cₚ es infinito.'], [L`\left(\frac{\partial^2h}{\partial s^2}\right)_p=\frac{c_p}T`, 'Cociente invertido: ds = cₚ dT/T.']]],
], L`Haciendo $s=s_V$ sale $h_V-h_L=T(s_V-s_L)$: el calor latente. A 1 bar, $372{,}8\cdot6{,}057=2258$ kJ/kg.`),

D('hotel-altura', 'clapeyron-lv', 'Altura a la que el agua hierve a una temperatura dada', 2, 'P2 enero 2024, problema 2 a)', L`En una atmósfera con $p(h)=p_0\left(1-\dfrac{Lh}{T_0}\right)^{g/(R_aL)}$, el agua hierve a $T_{e0}$ cuando la presión es $p_0$. Halla a qué altura hierve a $T_e$.`, [
  ['Condición de ebullición en olla abierta.', L`p_{sat}(T_e)=p(h)`, 'Hierve cuando la presión de saturación iguala a la del aire.', [[L`p_{sat}(T_e)=p_0`, 'Eso es a nivel del mar.'], [L`T_e=T_0-Lh`, 'La temperatura del aire no es la de ebullición.']]],
  ['Presión de saturación.', L`\frac{p_{sat}(T_e)}{p_0}=\exp\!\left[\frac{l_v}{R_v}\left(\frac1{T_{e0}}-\frac1{T_e}\right)\right]`, L`Clapeyron integrada, con la $R$ del agua.`, [[L`\frac{p_{sat}(T_e)}{p_0}=\exp\!\left[\frac{l_v}{R_a}\left(\frac1{T_{e0}}-\frac1{T_e}\right)\right]`, 'Lo que se evapora es agua: 462, no 287 J/(kg K).'], [L`\frac{p_{sat}(T_e)}{p_0}=\exp\!\left[\frac{l_v}{R_v}\left(\frac1{T_e}-\frac1{T_{e0}}\right)\right]`, 'Con T_e menor la presión tiene que salir menor que p₀.']]],
  ['Iguala con la ley barométrica y quita el exponente.', L`1-\frac{Lh}{T_0}=\left(\frac{p_{sat}}{p_0}\right)^{R_aL/g}`, L`Se eleva a la inversa de $g/(R_aL)$. Aquí la $R$ es la del aire.`, [[L`1-\frac{Lh}{T_0}=\left(\frac{p_{sat}}{p_0}\right)^{g/(R_aL)}`, 'Hay que elevar al exponente inverso.'], [L`1-\frac{Lh}{T_0}=\frac{R_aL}g\ln\frac{p_{sat}}{p_0}`, 'Has tomado logaritmos en un solo miembro.']]],
  ['Despeja la altura.', L`h=\frac{T_0}L\left[1-\left(\frac{p_{sat}}{p_0}\right)^{R_aL/g}\right]`, L`Con $p_{sat}<p_0$ sale $h>0$.`, [[L`h=\frac{T_0}L\left[\left(\frac{p_{sat}}{p_0}\right)^{R_aL/g}-1\right]`, 'Saldría bajo tierra.'], [L`h=\frac L{T_0}\left[1-\left(\frac{p_{sat}}{p_0}\right)^{R_aL/g}\right]`, 'No tiene unidades de metros.']]],
], L`Con los datos del Hotel Borges, 82 °C son 71,6 kPa y unos 2830 m. Hay dos constantes de gas distintas en el mismo problema: 462 para el vapor y 287 para el aire.`),

D('hielo-isentropico', 'clapeyron-fusion', 'Hielo comprimido adiabáticamente hasta fundir', 3, 'Colección, problema 20 d)', L`Un trozo de hielo a $(T_1,p_0)$ se comprime de forma adiabática y reversible. Con $c_p$, $\alpha$, $v$ y $l_F$ constantes, plantea a qué temperatura empieza a fundir. La fusión a $p_0$ ocurre a $T_0$.`, [
  ['Entropía del hielo en función de $T$ y $p$.', L`ds=\frac{c_p}T\,dT-\alpha v\,dp`, L`Maxwell: $(\partial s/\partial p)_T=-(\partial v/\partial T)_p=-\alpha v$.`, [[L`ds=\frac{c_p}T\,dT+\alpha v\,dp`, 'Signo de la relación de Maxwell que sale de g.'], [L`ds=\frac{c_p}T\,dT-\frac Rp\,dp`, 'Eso es un gas ideal; el hielo no lo es.']]],
  ['Compresión isentrópica.', L`p-p_0=\frac{c_p}{\alpha v}\,\ln\frac T{T_1}`, L`$ds=0$ e integración con coeficientes constantes.`, [[L`p-p_0=\frac{\alpha v}{c_p}\,\ln\frac T{T_1}`, 'Cociente invertido: ni las unidades salen en Pa.'], [L`T=T_1`, 'Es adiabática, no isoterma: el hielo se calienta un poco.']]],
  ['Curva de fusión.', L`p-p_0=\frac{l_F}{v_L-v_S}\,\ln\frac T{T_0}`, L`Clapeyron integrada, con $v_L-v_S<0$.`, [[L`p-p_0=\frac{l_F}{v_S-v_L}\,\ln\frac T{T_0}`, 'Al fundir el final es el líquido.'], [L`p-p_0=\frac\alpha{\chi_T}\,(T-T_0)`, 'Eso es calentar hielo a volumen constante.']]],
  ['Corta las dos curvas.', L`M\ln\frac T{T_1}=N\ln\frac T{T_0},\quad M=\frac{c_p}{\alpha v},\;N=\frac{l_F}{v_L-v_S}`, 'Empieza a fundir cuando la isentrópica llega a la línea de equilibrio.', [[L`M\ln\frac T{T_1}+N\ln\frac T{T_0}=0,\quad M=\frac{c_p}{\alpha v},\;N=\frac{l_F}{v_L-v_S}`, 'Las dos presiones se igualan, no se suman.'], [L`M=N`, 'Son constantes conocidas; la incógnita es T.']]],
  ['Despeja.', L`\ln T=\frac{M\ln T_1-N\ln T_0}{M-N}`, L`Es una media de logaritmos: con $M>0$ y $N<0$, $T$ queda entre $T_1$ y $T_0$.`, [[L`\ln T=\frac{M\ln T_1-N\ln T_0}{M+N}`, 'Al agrupar ln T queda M − N.'], [L`T=\frac{M\,T_1-N\,T_0}{M-N}`, 'Es aproximadamente cierto porque T₁ y T₀ se parecen, pero la relación exacta es entre logaritmos.']]],
], L`Con hielo a −3 °C sale 270,64 K y 29,5 MPa, menos que los 37,5 MPa de la compresión isoterma: el hielo se calienta y llega antes a la curva.`),
];

// ───────────────────────────── PROBLEMAS ─────────────────────────────
const REC = {
  ciclo: ['Ciclo frigorífico sobre el diagrama p-h', 'Dan un diagrama p-h y las temperaturas de evaporador, condensador, sobrecalentamiento y subenfriamiento.'],
  bomba: ['Bomba de calor o modo invierno', 'Piden potencia de calefacción o coeficiente de calefacción.'],
  botella: ['Bombona u olla con tabla de saturación', 'Recipiente de volumen fijo, tabla con dos fases, piden masas.'],
  triple: ['Punto triple', 'Dan dos curvas de equilibrio, o piden el calor de fusión sin dar su curva.'],
  hervir: ['Presión para hervir a otra temperatura', 'Dan un punto de ebullición conocido y el calor latente.'],
  itera: ['Extracción adiabática con iteración', 'El recipiente está aislado y piden presión y temperatura finales.'],
  ajuste: ['Calor latente desde una curva p(T)', 'Dan una fórmula con constantes y piden $l$ o $\\Delta s$.'],
  fusion: ['Curva de fusión: dos fases condensadas', 'Sólido y líquido, con dos densidades o dos volúmenes específicos.'],
  tabla: ['Situar un estado en las tablas', 'Dan dos propiedades y piden las demás.'],
};
const B = (id, concepto, titulo, nivel, origen, rec, gen, extra = {}) => ({ id, concepto, titulo, nivel, origen, receta: REC[rec][0], reconoce: REC[rec][1], gen, ...extra });
/** Elige temperaturas (°C) de un ciclo con R1234yf y calcula sus estados. */
const R = 'R1234yf', LEE = L`Los datos de $h$ y $p$ se leen en el diagrama p-h del R1234yf.`;
const tolW = 0.15, tolEps = e => ({ abs: Math.min(0.155 * e, 0.88) }), tolEpsC = e => ({ abs: Math.min(0.12 * e, 0.88) });
/** Pasos de lectura comunes a los ciclos. */
const lect = {
  p1: (c, Te, T1) => P('p1', 'Presión en el evaporador (puntos 1 y 4)', 'p_1', 'bar', c.p1, 0.1, L`p_1=p_{sat}(T_{ev})`, 'Dentro de la campana, la temperatura fija la presión.', L`Busca dónde corta la campana la isoterma de ${nt(Te)} °C y sigue la horizontal hasta el eje.`,
    [[L`p_1=p_{sat}(T_1)`, 'T₁ es la del vapor ya sobrecalentado: a esa temperatura el fluido no está en la campana.'], [L`p_1=p_{sat}(T_{cond})`, 'Esa es la presión alta.']], [[F.satT(R, T1 + K0).p / 1e5, 'Has usado la temperatura del sobrecalentamiento. La presión la fija la evaporación.'], [c.p2, 'Esa es la presión del condensador.']]),
  h1: (c, T1) => P('h1', 'Entalpía a la entrada del compresor', 'h_1', 'kJ/kg', c.h1, { abs: 3.5 }, L`h_1=h(p_1,T_1)`, 'Es vapor sobrecalentado: se fija con la presión del evaporador y la temperatura del sobrecalentamiento.', L`Sigue la horizontal baja, sal de la campana por la derecha y para en la isoterma de ${nt(T1)} °C.`,
    [[L`h_1=h_V(T_{ev})`, 'Eso es vapor saturado: te has saltado el sobrecalentamiento.'], [L`h_1=h_V(T_1)`, 'La fila de saturación a T₁ tiene otra presión.']], [[c.hVe, 'Es la entalpía del vapor saturado. Falta llegar hasta la isoterma del sobrecalentamiento.'], [c.hLe, 'Has parado en el lado del líquido de la campana.']]),
  p2: (c, Tc, T3) => P('p2', 'Presión en el condensador (puntos 2 y 3)', 'p_2', 'bar', c.p2, 0.04, L`p_2=p_{sat}(T_{cond})`, 'En el condensador hay cambio de fase a la temperatura de condensación.', L`Isoterma de ${nt(Tc)} °C dentro de la campana.`,
    [[L`p_2=p_{sat}(T_3)`, 'T₃ es la del líquido ya subenfriado.'], [L`p_2=p_1\,\frac{T_{cond}}{T_{ev}}`, 'No es un gas a volumen constante: hay que ir a la curva de saturación.']], [[F.satT(R, T3 + K0).p / 1e5, 'Has usado la temperatura del subenfriamiento.']]),
  h3: (c, T3) => P('h3', 'Entalpía a la salida del condensador', 'h_3', 'kJ/kg', c.h3, { abs: 3.5 }, L`h_3\approx h_L(T_3)`, L`Líquido subenfriado: la isoterma es casi vertical y $h$ apenas depende de $p$.`, L`Desde la campana, sigue la horizontal alta hacia la izquierda hasta la isoterma de ${nt(T3)} °C.`,
    [[L`h_3=h_L(T_{cond})`, 'Eso es líquido saturado: falta el subenfriamiento.'], [L`h_3=h_V(T_{cond})`, 'Ahí empieza la condensación; el punto 3 está al final.']], [[c.hLc, 'Es líquido saturado a la temperatura de condensación. Te falta subenfriar.'], [c.hVc, 'Estás en el lado del vapor saturado.']]),
  h4: c => P('h4', 'Entalpía a la salida de la válvula', 'h_4', 'kJ/kg', c.h3, { abs: 3.5 }, L`h_4=h_3`, 'La válvula ni intercambia calor ni da trabajo.', 'En el diagrama, baja en vertical desde el punto 3.',
    [[L`h_4=h_L(T_{ev})`, 'Al salir de la válvula ya hay parte de vapor.'], [L`s_4=s_3`, 'La expansión en la válvula es irreversible: la entropía aumenta.']], [[c.hLe, 'Eso es líquido saturado a la presión baja. El punto 4 ya está dentro de la campana.']]),
  h2: (c, extra = []) => P('h2', 'Entalpía a la salida del compresor', 'h_2', 'kJ/kg', c.h2, { abs: 4 }, L`h_2=h(p_2,\;s_2=s_1)`, 'Compresor ideal: adiabático y reversible, es decir, isentrópico.', 'Desde 1, sube en paralelo a la isentrópica más cercana hasta la presión alta. Es la lectura delicada: repásala.',
    [[L`h_2=h_1`, 'Vertical es la válvula. La isentrópica se inclina a la derecha.'], [L`h_2=h_V(T_{cond})`, 'El compresor no descarga vapor saturado: sale más caliente que la condensación.']], [[c.h1, 'Has comprimido en vertical. Eso sería h constante.'], ...extra]),
};

const problemas = [
B('ciclo-verano', ['leer-ph', 'maquina', 'eficiencia'], 'Aire acondicionado con R1234yf en verano', 2, 'P2 enero 2026, problema 2 a) y b) (y P2 enero 2023, a) y b))', 'ciclo', r => {
  const Te = r ? entre(r, 2, 14, 1) : 10, Tc = r ? entre(r, 40, 60, 1) : 50, T1 = Te + (r ? entre(r, 5, 12, 1) : 10), T3 = Tc - (r ? entre(r, 5, 12, 1) : 10), Qa = r ? entre(r, 3, 14, 0.5) : 5;
  const c = ciclo(R, Te, Tc, T1, T3), qa = c.h1 - c.h3, wc = c.h2 - c.h1, m = Qa / qa, W = m * wc, e = qa / wc, eC = (Te + K0) / (Tc - Te);
  return {
    enunciado: L`El aire acondicionado de una casa funciona con R1234yf según el ciclo de Rankine inverso y da ${n(Qa)} kW de frío. El evaporador trabaja a ${n(Te)} °C y el condensador a ${n(Tc)} °C. El vapor se sobrecalienta hasta ${n(T1)} °C antes del compresor y el líquido se subenfría hasta ${n(T3)} °C antes de la válvula. Compresor ideal y sin pérdidas de presión. Halla presiones y entalpías de los cuatro puntos (1: entrada del compresor), el caudal, la potencia del compresor y el coeficiente de efecto frigorífico. ${LEE}`,
    datos: [dato('T_{ev}', Te, '°C', 'Temperatura de evaporación'), dato('T_{cond}', Tc, '°C', 'Temperatura de condensación'), dato('T_1', T1, '°C', 'Entrada al compresor'), dato('T_3', T3, '°C', 'Salida del condensador'), dato(L`\dot Q_a`, Qa, 'kW', 'Potencia de frío')],
    pasos: [lect.p1(c, Te, T1), lect.h1(c, T1), lect.p2(c, Tc, T3), lect.h3(c, T3), lect.h4(c), lect.h2(c),
      P('m', 'Caudal másico de refrigerante', L`\dot m`, 'kg/s', m, 0.05, L`\dot m=\frac{\dot Q_a}{h_1-h_4}`, 'El frío se produce en el evaporador, donde no hay trabajo.', 'kW entre kJ/kg da kg/s.',
        [[L`\dot m=\frac{\dot Q_a}{h_2-h_3}`, 'Ese salto es el del condensador: valdría si te dieran la calefacción.'], [L`\dot m=\frac{\dot Q_a}{h_2-h_1}`, 'Ese salto es el del compresor.']], [[Qa / (c.h2 - c.h3), 'Has dividido por el salto del condensador.'], [Qa / wc, 'Has dividido por el salto del compresor.']]),
      P('W', 'Potencia que consume el compresor', L`|\dot W|`, 'kW', W, tolW, L`|\dot W|=\dot m\,(h_2-h_1)`, 'Compresor adiabático: todo el salto de entalpía es trabajo.', 'Es una resta pequeña de números grandes: un par de kJ/kg al leer mueven mucho el resultado, y se admite.',
        [[L`|\dot W|=\dot m\,(h_2-h_3)`, 'Eso es el calor del condensador.'], [L`|\dot W|=h_2-h_1`, 'Falta el caudal: eso son kJ/kg.']], [[wc, 'Eso es el trabajo por kilogramo. Falta multiplicar por el caudal.'], [m * (c.h2 - c.h3), 'Eso es lo que cede el condensador.']]),
      P('cop', 'Coeficiente de efecto frigorífico', L`\varepsilon`, '-', e, tolEps(e), L`\varepsilon=\frac{\dot Q_a}{|\dot W|}=\frac{h_1-h_4}{h_2-h_1}`, 'Lo que buscas (frío) entre lo que pagas (compresor).', 'Debe salir por debajo de Carnot entre las mismas temperaturas.',
        [[L`\varepsilon=\frac{h_2-h_3}{h_2-h_1}`, 'Ese es el de calefacción: uno más.'], [L`\varepsilon=\frac{|\dot W|}{\dot Q_a}`, 'Al revés.']], [[1 + e, 'Has calculado el de calefacción. En verano se busca el frío.'], [1 / e, 'Has invertido el cociente.']])],
    cierre: L`Carnot entre esas dos temperaturas da ${n(eC, 3)}, y sale ${n(e, 3)}: por debajo, bien. El condensador cede ${n(Qa + W, 3)} kW, que es el frío más el trabajo. La descarga está a unos ${n(c.T2, 3)} °C, más caliente que la condensación.` + (r ? '' : L` La solución oficial redondea a 4 y 13 bar, lee $h_2=398$ y obtiene 0,72 kW y $\varepsilon=6{,}94$. Con las propiedades reales $h_2$ es 400, y salen 0,82 kW y 6,1. Las dos lecturas se dan por buenas: en este problema puntúan el método y la coherencia.`),
  };
}, { diagrama: R }),

B('ciclo-condensador-caliente', ['carnot', 'leer-ph', 'eficiencia'], 'El mismo equipo con la calle ardiendo', 2, 'P2 enero 2023, problema 2 c) y d) (50 % el problema)', 'ciclo', r => {
  const Te = r ? entre(r, 4, 14, 1) : 10, sc = r ? entre(r, 6, 12, 1) : 10, T1 = Te + (r ? entre(r, 6, 12, 1) : 10), Tc0 = r ? entre(r, 42, 52, 1) : 50, Tc = r ? Tc0 + entre(r, 12, 22, 1) : 70, T3 = Tc - sc, Q0 = r ? entre(r, 3, 12, 0.5) : 5;
  const a = ciclo(R, Te, Tc0, T1, Tc0 - sc), m = r ? redondea(Q0 / (a.h1 - a.h3), 3) : 0.04, c = ciclo(R, Te, Tc, T1, T3), qa = c.h1 - c.h3, wc = c.h2 - c.h1, e = qa / wc, e0 = (a.h1 - a.h3) / (a.h2 - a.h1), eC = (Te + K0) / (Tc - Te);
  return {
    enunciado: L`Un aire acondicionado de R1234yf daba ${n(Q0)} kW de frío con evaporación a ${n(Te)} °C, condensación a ${n(Tc0)} °C, sobrecalentamiento hasta ${n(T1)} °C y subenfriamiento hasta ${n(Tc0 - sc)} °C. Su caudal es de ${n(m)} kg/s. Para poder ceder calor en olas de calor se sube la condensación a ${n(Tc)} °C, con subenfriamiento hasta ${n(T3)} °C, sin tocar el evaporador ni el caudal. El compresor es ideal. Halla los puntos nuevos, la potencia de frío, la del compresor, la relación de compresión y el COP. ${LEE}`,
    datos: [dato('T_{ev}', Te, '°C', 'Temperatura de evaporación'), dato('T_1', T1, '°C', 'Entrada al compresor'), dato('T_{cond}', Tc, '°C', 'Condensación nueva'), dato('T_3', T3, '°C', 'Salida del condensador'), dato(L`\dot m`, m, 'kg/s', 'Caudal, el de antes')],
    pasos: [lect.p1(c, Te, T1), lect.h1(c, T1), lect.p2(c, Tc, T3), lect.h3(c, T3), lect.h2(c, [[a.h2, 'Ese es el punto 2 del ciclo antiguo. La isentrópica es la misma, pero ahora hay que seguir subiendo hasta la presión nueva.']]),
      P('Qa', 'Nueva potencia de refrigeración', L`\dot Q_a`, 'kW', m * qa, 0.06, L`\dot Q_a=\dot m\,(h_1-h_4),\quad h_4=h_3`, 'El caudal es el mismo, pero el punto 4 se ha movido a la derecha.', 'El evaporador trabaja a la misma temperatura, pero el fluido le llega con más vapor.',
        [[L`\dot Q_a=\dot Q_{a,\text{antes}}`, 'El caudal se mantiene, el frío no: h₄ ha subido.'], [L`\dot Q_a=\dot m\,(h_2-h_3)`, 'Eso es lo que cede el condensador.']], [[Q0, 'Has dejado el frío de antes. Al subir h₃ sube h₄ y se pierde frío.'], [m * (c.h2 - c.h3), 'Ese es el calor del condensador.']]),
      P('W', 'Potencia del compresor', L`|\dot W|`, 'kW', m * wc, tolW, L`|\dot W|=\dot m\,(h_2-h_1)`, 'Mismo caudal y más salto de presión.', 'Tiene que salir más que antes.',
        [[L`|\dot W|=\frac{\dot Q_a}{\varepsilon_{\text{antes}}}`, 'La eficiencia también ha cambiado.'], [L`|\dot W|=\dot m\,(h_3-h_4)`, 'En la válvula no hay salto de entalpía.']], [[m * (a.h2 - a.h1), 'Es la potencia de antes de subir el condensador.']]),
      P('rp', 'Relación de compresión', L`p_2/p_1`, '-', c.p2 / c.p1, 0.1, L`r_p=\frac{p_2}{p_1}`, 'Cociente de presiones absolutas leídas en el diagrama.', 'Las dos presiones ya las tienes.',
        [[L`r_p=\frac{T_{cond}}{T_{ev}}`, 'Es de presiones, no de temperaturas.'], [L`r_p=p_2-p_1`, 'Es un cociente, no una diferencia.']], [[a.p2 / a.p1, 'Es la relación del ciclo antiguo.'], [c.p2 - c.p1, 'Has restado en vez de dividir.']]),
      P('cop', 'COP de refrigeración', L`\varepsilon`, '-', e, tolEps(e), L`\varepsilon=\frac{\dot Q_a}{|\dot W|}`, 'Frío entre trabajo.', 'Baja por los dos lados: menos numerador y más denominador.',
        [[L`\varepsilon=\frac{\dot Q_a+|\dot W|}{|\dot W|}`, 'Eso es el coeficiente de calefacción.'], [L`\varepsilon=\frac{T_{ev}}{T_{cond}-T_{ev}}`, 'Eso es el límite de Carnot, no tu máquina.']], [[e0, 'Es el COP del ciclo antiguo.'], [eC, 'Ese es el límite de Carnot.'], [1 + e, 'Ese es el coeficiente de calefacción.']])],
    cierre: L`El COP pasa de ${n(e0, 3)} a ${n(e, 3)}, un ${n(100 * (1 - e / e0), 2)} % menos. Carnot baja a ${n(eC, 3)}: sigue por encima. Se pierden ${n(m * (c.h3 - a.h3), 3)} kW de frío solo porque $h_4$ sube con $h_3$.` + (r ? '' : L` La solución oficial lee 20 bar, 285 y 405 kJ/kg, y da 3,8 kW, 1,0 kW, relación 5 y COP 3,8. Con propiedades reales $h_2$ ronda 408 y el COP baja a 3,3: otra vez la lectura delicada es el punto 2.`),
  };
}, { diagrama: R }),

B('bomba-calor-invierno', ['bomba-calor', 'leer-ph', 'eficiencia'], 'La misma máquina en invierno', 2, 'P2 enero 2026, problema 2 c) y d) (25 %)', 'bomba', r => {
  const Te = r ? entre(r, -10, 5, 1) : 0, Tc = r ? entre(r, 35, 50, 1) : 40, T1 = Te + (r ? entre(r, 5, 12, 1) : 10), T3 = Tc - (r ? entre(r, 5, 12, 1) : 10), m = r ? entre(r, 0.02, 0.12, 0.005) : 0.04;
  const c = ciclo(R, Te, Tc, T1, T3), W = m * (c.h2 - c.h1), Qc = m * (c.h2 - c.h3), Qa = m * (c.h1 - c.h3), e = Qc / W, eC = (Tc + K0) / (Tc - Te);
  return {
    ctx: { Te },
    enunciado: L`En invierno el aire acondicionado invierte su ciclo y calienta la casa. El evaporador, en la calle, pasa a ${n(Te)} °C y el condensador, dentro, a ${n(Tc)} °C. El R1234yf se sobrecalienta hasta ${n(T1)} °C y se subenfría hasta ${n(T3)} °C. El compresor es ideal y mueve el mismo caudal que en verano, ${n(m)} kg/s. Halla los puntos del ciclo, la potencia del compresor, la de calefacción y el coeficiente de calefacción. ${LEE}`,
    datos: [dato('T_{ev}', Te, '°C', 'Temperatura de evaporación'), dato('T_{cond}', Tc, '°C', 'Temperatura de condensación'), dato('T_1', T1, '°C', 'Entrada al compresor'), dato('T_3', T3, '°C', 'Salida del condensador'), dato(L`\dot m`, m, 'kg/s', 'Caudal, el de verano')],
    pasos: [lect.p1(c, Te, T1), lect.h1(c, T1), lect.p2(c, Tc, T3), lect.h3(c, T3), lect.h2(c),
      P('W', 'Potencia del compresor', L`|\dot W|`, 'kW', W, tolW, L`|\dot W|=\dot m\,(h_2-h_1)`, 'Con las entalpías nuevas y el caudal de verano.', 'No reutilices los valores de verano: han cambiado los cuatro puntos.',
        [[L`|\dot W|=\dot m\,(h_2-h_3)`, 'Eso es la calefacción.'], [L`|\dot W|=\dot m\,(h_1-h_4)`, 'Eso es el calor tomado del exterior.']], [[Qa, 'Ese es el calor que toma del exterior.'], [Qc, 'Esa es la potencia de calefacción.']]),
      P('Qc', 'Potencia de calefacción', L`\dot Q_c`, 'kW', Qc, 0.05, L`\dot Q_c=\dot m\,(h_2-h_3)`, 'El que calienta la casa es el condensador.', 'Compruébalo sumando el calor del evaporador y el trabajo.',
        [[L`\dot Q_c=\dot m\,(h_1-h_4)`, 'Eso es lo que absorbe el evaporador en la calle.'], [L`\dot Q_c=\dot m\,(h_2-h_1)`, 'Eso es solo el compresor.']], [[Qa, 'Has dado el calor del evaporador. En invierno interesa el del condensador.']]),
      P('copc', 'Coeficiente de calefacción', L`\varepsilon_c`, '-', e, tolEpsC(e), L`\varepsilon_c=\frac{\dot Q_c}{|\dot W|}=\frac{h_2-h_3}{h_2-h_1}`, 'Lo que buscas ahora es calor.', 'Tiene que salir uno más que el frigorífico del mismo ciclo.',
        [[L`\varepsilon_c=\frac{h_1-h_4}{h_2-h_1}`, 'Ese es el de verano. Es el despiste más caro del problema.'], [L`\varepsilon_c=\varepsilon-1`, 'Es uno más, no uno menos.']], [[e - 1, 'Has dado el coeficiente de frío. En invierno el objetivo es el condensador: uno más.']])],
    cierre: L`Balance: ${n(Qa, 3)} kW de la calle más ${n(W, 3)} kW del compresor dan los ${n(Qc, 3)} kW de la casa. El límite de Carnot para calentar es ${n(eC, 3)}. Una estufa eléctrica gastaría ${n(e, 2)} veces más.` + (r ? '' : L` Con la tabla oficial (373, 395 y 240 kJ/kg) salen 0,88 kW, 6,2 kW y $\varepsilon_c=7{,}05$. La hoja escribe 0,92 kW y 6,74, que corresponden a un salto de 23 kJ/kg y no a los 22 de su tabla. Las dos respuestas caen dentro de la tolerancia.`),
  };
}, { diagrama: R }),

B('compresor-real-frigorifico', ['compresor-real', 'eficiencia'], 'El ciclo de verano con un compresor de verdad', 2, 'Variante de P2 enero 2026 con rendimiento isentrópico', 'ciclo', r => {
  const eta = r ? entre(r, 0.65, 0.9, 0.01) : 0.8, Qa = r ? entre(r, 3, 20, 0.5) : 5; let h1 = 380, h2s = 398, h3 = 255, Te = 10, Tc = 50;
  if (r) { Te = entre(r, -5, 12, 1); Tc = entre(r, 40, 58, 1); const c = ciclo(R, Te, Tc, Te + entre(r, 5, 12, 1), Tc - entre(r, 5, 12, 1)); h1 = dec(c.h1, 1); h2s = dec(c.h2, 1); h3 = dec(c.h3, 1); }
  const ws = h2s - h1, h2 = h1 + ws / eta, qa = h1 - h3, m = Qa / qa, W = m * (h2 - h1), e = qa / (h2 - h1), Qc = m * (h2 - h3);
  return {
    enunciado: L`Un aire acondicionado de R1234yf evapora a ${n(Te)} °C y condensa a ${n(Tc)} °C. En el diagrama se ha leído $h_1=${nt(h1)}$ kJ/kg a la entrada del compresor, $h_{2s}=${nt(h2s)}$ kJ/kg en la isentrópica a la presión alta y $h_3=${nt(h3)}$ kJ/kg a la salida del condensador. El compresor es adiabático con rendimiento isentrópico ${n(eta)}. Se piden ${n(Qa)} kW de frío. Halla $h_2$, el caudal, la potencia del compresor, el coeficiente de efecto frigorífico y el calor cedido al exterior.`,
    datos: [dato('h_1', h1, 'kJ/kg', 'Entrada al compresor'), dato('h_{2s}', h2s, 'kJ/kg', 'Salida isentrópica'), dato('h_3', h3, 'kJ/kg', 'Salida del condensador'), dato(L`\eta_s`, eta, '-', 'Rendimiento isentrópico'), dato(L`\dot Q_a`, Qa, 'kW', 'Potencia de frío')],
    pasos: [
      P('h2', 'Entalpía real a la salida del compresor', 'h_2', 'kJ/kg', h2, { abs: 0.8 }, L`h_2=h_1+\frac{h_{2s}-h_1}{\eta_s}`, 'El compresor real gasta más que el ideal entre las mismas presiones.', 'El punto real queda a la derecha del ideal.',
        [[L`h_2=h_1+\eta_s\,(h_{2s}-h_1)`, 'Así gastaría menos que el ideal: esa forma es la de la turbina.'], [L`h_2=\frac{h_{2s}}{\eta_s}`, 'El rendimiento se aplica al salto, no a la entalpía entera.']], [[h1 + eta * ws, 'Has multiplicado por el rendimiento. En un compresor se divide.'], [h2s / eta, 'Has dividido la entalpía entera, no el salto.'], [h2s, 'Ese es el punto ideal.']]),
      P('m', 'Caudal másico', L`\dot m`, 'kg/s', m, 0.015, L`\dot m=\frac{\dot Q_a}{h_1-h_3}`, L`$h_4=h_3$. El compresor real no cambia el frío por kilogramo.`, L`Usa los puntos del evaporador.`,
        [[L`\dot m=\frac{\dot Q_a}{\eta_s\,(h_1-h_3)}`, 'El rendimiento del compresor no afecta al evaporador.'], [L`\dot m=\frac{\dot Q_a}{h_2-h_3}`, 'Ese es el salto del condensador.']], [[m / eta, 'Has metido el rendimiento donde no toca.'], [Qa / (h2 - h3), 'Has usado el salto del condensador.']]),
      P('W', 'Potencia del compresor', L`|\dot W|`, 'kW', W, 0.02, L`|\dot W|=\dot m\,(h_2-h_1)`, L`Con el $h_2$ real.`, L`También vale $\dot m(h_{2s}-h_1)/\eta_s$.`,
        [[L`|\dot W|=\dot m\,(h_{2s}-h_1)`, 'Esa es la potencia ideal.'], [L`|\dot W|=\frac{\dot m\,(h_2-h_1)}{\eta_s}`, 'El rendimiento ya está dentro de h₂.']], [[m * ws, 'Es la potencia del compresor ideal.'], [W / eta, 'Has aplicado el rendimiento dos veces.']]),
      P('cop', 'Coeficiente de efecto frigorífico real', L`\varepsilon`, '-', e, 0.02, L`\varepsilon=\frac{h_1-h_4}{h_2-h_1}`, L`Equivale a $\eta_s$ por la eficiencia ideal.`, 'Tiene que bajar respecto al ideal.',
        [[L`\varepsilon=\frac{h_1-h_4}{h_{2s}-h_1}`, 'Con el punto ideal no ves la pérdida.'], [L`\varepsilon=\frac{h_2-h_3}{h_2-h_1}`, 'Ese es el de calefacción.']], [[qa / ws, 'Es la eficiencia ideal.'], [1 + e, 'Es la de calefacción.']]),
      P('Qc', 'Calor cedido al exterior', L`\dot Q_c`, 'kW', Qc, 0.015, L`\dot Q_c=\dot m\,(h_2-h_3)=\dot Q_a+|\dot W|`, 'El trabajo de más también hay que tirarlo a la calle.', 'Suma frío y trabajo.',
        [[L`\dot Q_c=\dot m\,(h_{2s}-h_3)`, 'El condensador recibe el vapor en el punto real.'], [L`\dot Q_c=\dot Q_a-|\dot W|`, 'Se suman.']], [[m * (h2s - h3), 'Has usado el punto 2 ideal.'], [Qa - W, 'El trabajo se suma, no se resta.']])],
    cierre: L`La eficiencia real es el ${n(eta * 100)} % de la ideal: ${n(eta, 3)} · ${n(qa / ws, 3)} = ${n(e, 3)}. El frío y el caudal no se enteran del compresor; la factura sí.`,
  };
}),

B('bomba-calor-real', ['compresor-real', 'bomba-calor'], 'Bomba de calor con compresor real', 3, 'Te toca 3.13 (propio)', 'bomba', r => {
  const eta = r ? entre(r, 0.65, 0.88, 0.01) : 0.75, Qc = r ? entre(r, 4, 20, 0.5) : 8; let h1 = 373, h2s = 395, h3 = 240, Te = 0, Tc = 40;
  if (r) { Te = entre(r, -10, 6, 1); Tc = entre(r, 35, 50, 1); const c = ciclo(R, Te, Tc, Te + entre(r, 5, 12, 1), Tc - entre(r, 5, 12, 1)); h1 = dec(c.h1, 1); h2s = dec(c.h2, 1); h3 = dec(c.h3, 1); }
  const ws = h2s - h1, h2 = h1 + ws / eta, m = Qc / (h2 - h3), W = m * (h2 - h1), e = Qc / W, Qa = m * (h1 - h3), ei = (h2s - h3) / ws;
  return {
    enunciado: L`Una casa necesita ${n(Qc)} kW de calefacción. Se los da una bomba de calor de R1234yf con evaporador a ${n(Te)} °C y condensador a ${n(Tc)} °C. Lecturas del diagrama: $h_1=${nt(h1)}$, $h_{2s}=${nt(h2s)}$ y $h_3=${nt(h3)}$ kJ/kg. El rendimiento isentrópico del compresor es ${n(eta)}. Halla $h_2$, el caudal, la potencia, el coeficiente de calefacción y el calor que toma del exterior.`,
    datos: [dato('h_1', h1, 'kJ/kg', 'Entrada al compresor'), dato('h_{2s}', h2s, 'kJ/kg', 'Salida isentrópica'), dato('h_3', h3, 'kJ/kg', 'Salida del condensador'), dato(L`\eta_s`, eta, '-', 'Rendimiento isentrópico'), dato(L`\dot Q_c`, Qc, 'kW', 'Calefacción')],
    pasos: [
      P('h2', 'Entalpía real a la salida del compresor', 'h_2', 'kJ/kg', h2, { abs: 0.8 }, L`h_2=h_1+\frac{h_{2s}-h_1}{\eta_s}`, 'Trabajo real igual a ideal entre rendimiento.', 'A la derecha del punto ideal.',
        [[L`h_2=h_1+\eta_s\,(h_{2s}-h_1)`, 'Es la forma de la turbina.'], [L`h_2=h_{2s}+\eta_s\,(h_{2s}-h_1)`, 'No es sumar otro salto: es dividir el que hay.']], [[h1 + eta * ws, 'Has multiplicado por el rendimiento en vez de dividir.'], [h2s, 'Ese es el punto ideal.']]),
      P('m', 'Caudal másico', L`\dot m`, 'kg/s', m, 0.015, L`\dot m=\frac{\dot Q_c}{h_2-h_3}`, 'El dato es la calefacción, así que se usa el salto del condensador.', L`Con el $h_2$ real.`,
        [[L`\dot m=\frac{\dot Q_c}{h_1-h_4}`, 'Eso valdría si el dato fuera el frío.'], [L`\dot m=\frac{\dot Q_c}{h_{2s}-h_3}`, 'El vapor entra al condensador en el punto real.']], [[Qc / (h1 - h3), 'Has usado el salto del evaporador; el dato es la calefacción.'], [Qc / (h2s - h3), 'Has usado el punto 2 ideal.']]),
      P('W', 'Potencia del compresor', L`|\dot W|`, 'kW', W, 0.02, L`|\dot W|=\dot m\,(h_2-h_1)`, 'Compresor adiabático.', 'Con el salto real.',
        [[L`|\dot W|=\dot m\,(h_{2s}-h_1)`, 'Es la potencia ideal con este caudal.'], [L`|\dot W|=\eta_s\,\dot m\,(h_2-h_1)`, 'El rendimiento ya está en h₂.']], [[m * ws, 'Has usado el salto ideal.']]),
      P('copc', 'Coeficiente de calefacción', L`\varepsilon_c`, '-', e, 0.02, L`\varepsilon_c=\frac{\dot Q_c}{|\dot W|}`, 'Calor útil entre trabajo.', L`También es $1+\eta_s\varepsilon_{ideal}$.`,
        [[L`\varepsilon_c=\eta_s\,\varepsilon_{c,ideal}`, 'El rendimiento solo multiplica a la parte de frío.'], [L`\varepsilon_c=\frac{\dot Q_a}{|\dot W|}`, 'Ese es el de frío.']], [[eta * ei, 'Has multiplicado el coeficiente ideal por el rendimiento: así no se cuenta que el trabajo extra también calienta.'], [e - 1, 'Ese es el de frío.'], [ei, 'Ese es el ideal.']]),
      P('Qa', 'Calor tomado del exterior', L`\dot Q_a`, 'kW', Qa, 0.015, L`\dot Q_a=\dot m\,(h_1-h_4)=\dot Q_c-|\dot W|`, 'El evaporador está en la calle.', 'Resta el trabajo a la calefacción.',
        [[L`\dot Q_a=\dot Q_c+|\dot W|`, 'El condensador es el que suma.'], [L`\dot Q_a=\dot m\,(h_2-h_3)`, 'Eso es la calefacción.']], [[Qc + W, 'Has sumado el trabajo en vez de restarlo.']])],
    cierre: L`Con compresor ideal el coeficiente sería ${n(ei, 3)}. Baja a ${n(e, 3)}, menos de lo que baja el rendimiento, porque el trabajo de más también acaba dentro de casa. Balance: ${n(Qa, 3)} + ${n(W, 3)} = ${n(Qc, 3)} kW.`,
  };
}),

B('ciclo-eje-log', ['diagrama-ph', 'maquina', 'eficiencia'], 'Ciclo sobre un diagrama con eje logarítmico', 2, 'Colección, problema 22', 'ciclo', r => {
  let Te = -30, Tc = 40, T1 = 0, T3 = 30, h1 = 260, h2 = 310, h3 = 80, L10 = 100, d1 = 20.4, d2 = 18.5; const Qa = r ? entre(r, 4, 30, 1) : 10;
  if (r) { Te = entre(r, -38, -18, 1); Tc = entre(r, 32, 48, 1); T1 = Te + entre(r, 8, 25, 1); T3 = Tc - entre(r, 5, 12, 1); const c = ciclo('Propano', Te, Tc, T1, T3); L10 = entre(r, 60, 140, 5); d1 = dec(L10 * Math.log10(c.p1), 1); d2 = dec(L10 * Math.log10(c.p2 / 10), 1); h1 = dec(c.h1, 0); h2 = dec(c.h2, 0); h3 = dec(c.h3, 0); }
  const p1 = 10 ** (d1 / L10), p2 = 10 * 10 ** (d2 / L10), m = Qa / (h1 - h3), W = m * (h2 - h1), e = (h1 - h3) / (h2 - h1), eC = (Te + K0) / (Tc - Te);
  return {
    enunciado: L`Una instalación de refrigeración da ${n(Qa)} kW de frío con el ciclo de Rankine inverso, evaporando a ${n(Te)} °C y condensando a ${n(Tc)} °C, con sobrecalentamiento hasta ${n(T1)} °C, subenfriamiento hasta ${n(T3)} °C y compresor ideal. El eje de presiones del diagrama es logarítmico, con ${n(L10)} mm por década. La horizontal del evaporador queda ${n(d1)} mm por encima de la marca de 1 bar y la del condensador, ${n(d2)} mm por encima de la de 10 bar. En el eje de entalpías se lee $h_1=${nt(h1)}$, $h_2=${nt(h2)}$ y $h_3=${nt(h3)}$ kJ/kg. Halla las presiones, el caudal, la potencia del compresor, la eficiencia y el calor que cede el condensador.`,
    datos: [dato('h_1', h1, 'kJ/kg', 'Entrada al compresor'), dato('h_2', h2, 'kJ/kg', 'Salida del compresor'), dato('h_3', h3, 'kJ/kg', 'Salida del condensador'), dato('L', L10, 'mm', 'Longitud de una década'), dato('d_1', d1, 'mm', 'Altura sobre la marca de 1 bar'), dato('d_2', d2, 'mm', 'Altura sobre la marca de 10 bar'), dato(L`\dot Q_a`, Qa, 'kW', 'Potencia de frío')],
    pasos: [
      P('p1', 'Presión del evaporador', 'p_1', 'bar', p1, 0.02, L`p_1=1\cdot10^{\,d_1/L}`, 'En un eje logarítmico, distancias iguales son cocientes iguales.', 'La marca de 1 es el origen de la década.',
        [[L`p_1=1+9\,\frac{d_1}L`, 'Eso es leer el eje como si fuera lineal.'], [L`p_1=e^{\,d_1/L}`, 'La década es de base 10.']], [[1 + 9 * d1 / L10, 'Has leído el eje como lineal.'], [Math.exp(d1 / L10), 'Has usado base e.']]),
      P('p2', 'Presión del condensador', 'p_2', 'bar', p2, 0.02, L`p_2=10\cdot10^{\,d_2/L}`, 'La misma regla, partiendo de la marca de 10.', 'Entre 10 y 20 hay 0,301 décadas, no la décima parte.',
        [[L`p_2=10+90\,\frac{d_2}L`, 'Lectura lineal.'], [L`p_2=10+\frac{d_2}L`, 'La distancia va en el exponente.']], [[10 + 90 * d2 / L10, 'Has leído el eje como lineal.']]),
      P('m', 'Caudal másico', L`\dot m`, 'kg/s', m, 0.015, L`\dot m=\frac{\dot Q_a}{h_1-h_4},\quad h_4=h_3`, 'El frío se produce en el evaporador.', L`La válvula conserva $h$.`,
        [[L`\dot m=\frac{\dot Q_a}{h_2-h_3}`, 'Ese es el salto del condensador.'], [L`\dot m=\frac{\dot Q_a}{h_1}`, 'Lo que cuenta es el salto de entalpía.']], [[Qa / (h2 - h3), 'Has usado el salto del condensador.']]),
      P('W', 'Potencia del compresor', L`|\dot W|`, 'kW', W, 0.02, L`|\dot W|=\dot m\,(h_2-h_1)`, 'Compresor adiabático.', 'Salto del compresor por caudal.',
        [[L`|\dot W|=\dot m\,(h_2-h_3)`, 'Eso es el condensador.'], [L`|\dot W|=\dot m\,(p_2-p_1)\,v`, 'Eso vale para una bomba de líquido.']], [[m * (h2 - h3), 'Es el calor del condensador.']]),
      P('cop', 'Coeficiente de efecto frigorífico', L`\varepsilon`, '-', e, 0.02, L`\varepsilon=\frac{h_1-h_4}{h_2-h_1}`, 'Frío entre trabajo.', 'Compáralo luego con Carnot.',
        [[L`\varepsilon=\frac{h_2-h_3}{h_2-h_1}`, 'Ese es el de calefacción.'], [L`\varepsilon=\frac{h_2-h_1}{h_1-h_4}`, 'Invertido.']], [[1 + e, 'Es el de calefacción.'], [1 / e, 'Cociente invertido.']]),
      P('Qc', 'Calor cedido en el condensador', L`\dot Q_c`, 'kW', Qa + W, 0.015, L`\dot Q_c=\dot m\,(h_2-h_3)=\dot Q_a+|\dot W|`, 'Balance del ciclo.', 'Suma.',
        [[L`\dot Q_c=\dot Q_a`, 'También sale el trabajo del compresor.'], [L`\dot Q_c=\dot Q_a-|\dot W|`, 'Se suman.']], [[Qa - W, 'Se suman, no se restan.'], [Qa, 'Falta el trabajo del compresor.']])],
    cierre: L`Carnot entre esas temperaturas: ${n(eC, 3)}. ` + (e > eC ? L`Sale una eficiencia de ${n(e, 3)}, mayor que Carnot: imposible. La cuenta está bien, lo que falla es la lectura de la hoja. La campana coincide con la del R22, y con sus tablas $h_2$ ronda 323 kJ/kg y la eficiencia se queda en 2,7. La diapositiva rotula además 10,5 bar en una horizontal que está en 15,3, por leer el eje logarítmico como lineal; eso no altera las entalpías.` : L`La eficiencia, ${n(e, 3)}, queda por debajo, como debe.`),
  };
}),

B('subenfriar-flash', ['sobre-sub', 'eficiencia'], '¿Qué se gana subenfriando?', 2, 'Tema 9; ampliación de P2 enero 2026', 'ciclo', r => {
  let Te = 10, Tc = 50, T3 = 40, h1 = 380, h2 = 398, hs = 270, h3 = 255, hL = 213, hV = 370;
  if (r) { Te = entre(r, -10, 12, 1); Tc = entre(r, 38, 58, 1); T3 = Tc - entre(r, 5, 15, 1); const c = ciclo(R, Te, Tc, Te + entre(r, 5, 12, 1), T3); h1 = dec(c.h1, 1); h2 = dec(c.h2, 1); hs = dec(c.hLc, 1); h3 = dec(c.h3, 1); hL = dec(c.hLe, 1); hV = dec(c.hVe, 1); }
  const w = h2 - h1, e0 = (h1 - hs) / w, e = (h1 - h3) / w, x0 = (hs - hL) / (hV - hL), x = (h3 - hL) / (hV - hL), g = 100 * (e / e0 - 1);
  return {
    enunciado: L`Un ciclo de R1234yf evapora a ${n(Te)} °C ($h_L=${nt(hL)}$, $h_V=${nt(hV)}$ kJ/kg) y condensa a ${n(Tc)} °C, donde $h_L=${nt(hs)}$ kJ/kg. Los puntos del compresor son $h_1=${nt(h1)}$ y $h_2=${nt(h2)}$ kJ/kg. Compara el ciclo sin subenfriar con el que subenfría el líquido hasta ${n(T3)} °C, con $h_3=${nt(h3)}$ kJ/kg: eficiencias, título a la salida de la válvula y mejora en tanto por ciento.`,
    datos: [dato('h_1', h1, 'kJ/kg', 'Entrada al compresor'), dato('h_2', h2, 'kJ/kg', 'Salida del compresor'), dato('h_{L,cond}', hs, 'kJ/kg', 'Líquido saturado a la condensación'), dato('h_3', h3, 'kJ/kg', 'Líquido subenfriado'), dato('h_{L,ev}', hL, 'kJ/kg', 'Líquido saturado a la evaporación'), dato('h_{V,ev}', hV, 'kJ/kg', 'Vapor saturado a la evaporación')],
    pasos: [
      P('e0', 'Eficiencia frigorífica sin subenfriamiento', L`\varepsilon_0`, '-', e0, 0.015, L`\varepsilon_0=\frac{h_1-h_{L,cond}}{h_2-h_1}`, L`Sin subenfriar, a la válvula entra líquido saturado y $h_4=h_{L,cond}$.`, 'El punto 3 está en el borde de la campana.',
        [[L`\varepsilon_0=\frac{h_1-h_{L,ev}}{h_2-h_1}`, 'La salida de la válvula no es líquido saturado a la presión baja.'], [L`\varepsilon_0=\frac{h_{V,ev}-h_{L,cond}}{h_2-h_1}`, 'El evaporador entrega el vapor sobrecalentado, en h₁.']], [[(h1 - hL) / w, 'Has tomado líquido saturado a la salida de la válvula.'], [1 + e0, 'Ese es el de calefacción.']]),
      P('x0', 'Título a la salida de la válvula sin subenfriar', 'x_{4,0}', '-', x0, 0.02, L`x_{4,0}=\frac{h_{L,cond}-h_{L,ev}}{h_{V,ev}-h_{L,ev}}`, L`$h$ se conserva en la válvula; dentro de la campana, regla de la palanca a la presión baja.`, 'Los extremos son los de la temperatura de evaporación.',
        [[L`x_{4,0}=\frac{h_{V,ev}-h_{L,cond}}{h_{V,ev}-h_{L,ev}}`, 'Esa es la fracción de líquido.'], [L`x_{4,0}=0`, 'Al bajar la presión parte se evapora de golpe.']], [[1 - x0, 'Esa es la fracción de líquido, 1 − x.']]),
      P('e', 'Eficiencia con subenfriamiento', L`\varepsilon`, '-', e, 0.015, L`\varepsilon=\frac{h_1-h_3}{h_2-h_1}`, 'El compresor hace lo mismo; el evaporador rinde más.', 'Solo cambia el punto 4.',
        [[L`\varepsilon=\frac{h_1-h_3}{h_2-h_3}`, 'El denominador es el compresor.'], [L`\varepsilon=\varepsilon_0`, 'h₄ baja con h₃: el frío aumenta.']], [[(h1 - h3) / (h2 - h3), 'Has dividido por el salto del condensador.'], [1 + e, 'Ese es el de calefacción.']]),
      P('x', 'Título a la salida de la válvula con subenfriamiento', 'x_4', '-', x, 0.02, L`x_4=\frac{h_3-h_{L,ev}}{h_{V,ev}-h_{L,ev}}`, 'Misma palanca con la entalpía nueva.', 'Menor que antes.',
        [[L`x_4=\frac{h_3}{h_{V,ev}}`, 'Hay que restar el líquido saturado: el cero de h es arbitrario.'], [L`x_4=\frac{h_1-h_3}{h_{V,ev}-h_{L,ev}}`, 'Mide desde el líquido, no desde el punto 1.']], [[1 - x, 'Esa es la fracción de líquido.'], [h3 / hV, 'No has restado la entalpía del líquido saturado.']]),
      P('g', 'Mejora de la eficiencia', L`\Delta\varepsilon/\varepsilon_0`, '%', g, 0.05, L`100\left(\frac{\varepsilon}{\varepsilon_0}-1\right)=100\,\frac{h_{L,cond}-h_3}{h_1-h_{L,cond}}`, 'El trabajo se cancela en el cociente.', 'Respecto al ciclo sin subenfriar.',
        [[L`100\,(\varepsilon-\varepsilon_0)`, 'Eso es la diferencia, no la relativa.'], [L`100\,\frac{\varepsilon_0}{\varepsilon}`, 'Es un cociente al revés y sin restar 1.']], [[100 * (e - e0), 'Falta dividir por la eficiencia de partida.'], [100 * (1 - e0 / e), 'Has tomado como referencia el ciclo mejorado.']])],
    cierre: L`Ese ${n(g, 3)} % es frío extra con el mismo consumo. El título baja de ${n(x0, 3)} a ${n(x, 3)}: llega más líquido útil al evaporador. Subenfriar siempre mejora; sobrecalentar cambia el numerador y el denominador a la vez y apenas mueve la eficiencia.`,
  };
}),
B('botella-butano', ['rigido', 'titulo', 'extraccion'], 'Botella de butano: del almacén a la cocina', 2, 'P2 enero 2023, problema 1 (50 %)', 'botella', r => {
  const f = r ? elige(r, ['Butano', 'Butano', 'Propano']) : 'Butano', V = r ? entre(r, 6, 30, 1) : 10, x1 = r ? entre(r, 0.05, 0.2, 0.01) : 0.1, c = r ? entre(r, 15, 45, 5) : 25, ta = r ? entre(r, 5, 22, 1) : 20, tb = r ? ta + entre(r, 8, 16, 1) : 35;
  const A = r ? fila(f, ta) : { t: 20, p: 2.066, vl: 0.00173, vv: 0.189, ul: 247, uv: 575, hl: 247, hv: 614, l: 367 }, Bf = r ? fila(f, tb) : { t: 35, p: 3.269, vl: 0.00178, vv: 0.122, ul: 283, uv: 595, hl: 284, hv: 635, l: 351 };
  const Vm = V / 1000, v1 = (1 - x1) * A.vl + x1 * A.vv, m1 = Vm / v1, x2 = (v1 - Bf.vl) / (Bf.vv - Bf.vl), mL2 = (1 - x2) * m1, m3 = m1 * (1 - c / 100), v3 = Vm / m3, x3 = (v3 - Bf.vl) / (Bf.vv - Bf.vl), mL3 = (1 - x3) * m3, Qq = (mL2 - mL3) * Bf.l, m4 = Vm / Bf.vv, xm = (v1 - A.vl) / (A.vv - A.vl);
  const Qex = m3 * ((1 - x3) * Bf.ul + x3 * Bf.uv) - m1 * ((1 - x2) * Bf.ul + x2 * Bf.uv) + (m1 - m3) * Bf.hv;
  return {
    ctx: { A, Bf },
    enunciado: L`Una botella de ${NOMBRE[f]} de ${n(V)} litros está en un almacén a ${n(ta)} °C (estado 1), con el ${n(100 * x1)} % de la masa en vapor. Se lleva a la cocina, a ${n(tb)} °C (estado 2). Se consume, siempre como vapor y a ${n(tb)} °C, el ${n(c)} % de la masa (estado 3). Halla las masas de cada estado, la presión en 3, el calor absorbido entre 2 y 3 y la masa que queda justo al agotarse el líquido. ${tabla(['T\\,(^\\circ\\text{C})', 'p\\,(\\text{bar})', 'v_L\\,(\\text{m}^3/\\text{kg})', 'v_V', 'u_L\\,(\\text{kJ/kg})', 'u_V', 'h_L', 'h_V'], [A, Bf].map(s => [s.t, s.p, s.vl, s.vv, s.ul, s.uv, s.hl, s.hv]))}`,
    datos: [dato('V', Vm, 'm³', 'Volumen de la botella'), dato('x_1', x1, '-', 'Título inicial'), dato('c', c / 100, '-', 'Fracción de masa consumida'), dato('T_1', ta, '°C', 'Almacén'), dato('T_2', tb, '°C', 'Cocina')],
    pasos: [
      P('v1', 'Volumen específico en el estado 1', 'v_1', 'm³/kg', v1, 0.01, L`v_1=(1-x_1)\,v_L+x_1\,v_V`, 'Media ponderada con la fila del almacén.', 'El título va con el vapor.',
        [[L`v_1=x_1\,v_L+(1-x_1)\,v_V`, 'x es la fracción de vapor: multiplica a v_V.'], [L`v_1=\frac{v_L+v_V}{2}`, 'Solo si hubiera la misma masa de cada fase.']], [[x1 * A.vl + (1 - x1) * A.vv, 'Has cruzado las fracciones.'], [(1 - x1) * Bf.vl + x1 * Bf.vv, 'Has usado la fila de la cocina.']]),
      P('m1', 'Masa total', 'm_1', 'kg', m1, 0.01, L`m_1=\frac V{v_1}`, 'Definición de volumen específico.', 'Litros a metros cúbicos.',
        [[L`m_1=V\,v_1`, 'Al revés.'], [L`m_1=\frac V{v_L}`, 'Eso sería la botella llena de líquido.']], [[Vm / A.vl, 'Has supuesto que todo es líquido.']]),
      P('mL1', 'Masa de líquido en 1', L`m_{L1}`, 'kg', (1 - x1) * m1, 0.01, L`m_{L1}=(1-x_1)\,m_1`, 'Reparto con el título.', 'El resto es vapor.',
        [[L`m_{L1}=x_1\,m_1`, 'Ese es el vapor.'], [L`m_{L1}=\frac V{v_L}-m_1`, 'No tiene sentido físico.']], [[x1 * m1, 'Esa es la masa de vapor.']]),
      P('x2', 'Título en la cocina', 'x_2', '-', x2, 0.015, L`x_2=\frac{v_1-v_L(T_2)}{v_V(T_2)-v_L(T_2)}`, L`Botella cerrada y rígida: $v_2=v_1$. Cambia la fila de la tabla.`, L`Mismo $v$, fila de ${nt(tb)} °C.`,
        [[L`x_2=x_1`, 'Se conserva v, no el título.'], [L`x_2=\frac{v_1-v_L(T_1)}{v_V(T_1)-v_L(T_1)}`, 'Con la fila del almacén recuperas x₁.']], [[x1, 'El título cambia: lo que se conserva es v.'], [1 - x2, 'Esa es la fracción de líquido.']]),
      P('mL2', 'Masa de líquido en 2', L`m_{L2}`, 'kg', mL2, 0.01, L`m_{L2}=(1-x_2)\,m_1`, 'La masa total no ha cambiado.', 'Título nuevo, masa de siempre.',
        [[L`m_{L2}=(1-x_1)\,m_1`, 'El título ya es otro.'], [L`m_{L2}=x_2\,m_1`, 'Ese es el vapor.']], [[(1 - x1) * m1, 'Es el líquido del estado 1.'], [x2 * m1, 'Es el vapor.']]),
      P('p3', 'Presión en el estado 3', 'p_3', 'bar', Bf.p, 0.01, L`p_3=p_{sat}(T_2)`, 'Siguen quedando líquido y vapor: la temperatura fija la presión.', 'Comprueba después que el título de 3 está entre 0 y 1.',
        [[L`p_3=p_2\,\frac{m_3}{m_1}`, 'Eso valdría para un gas; aquí el líquido repone el vapor.'], [L`p_3=\frac{m_3RT}{V}`, 'Casi todo es líquido: no es un gas ideal.']], [[Bf.p * (1 - c / 100), 'La presión no baja con la masa mientras quede líquido.'], [A.p, 'Esa es la presión en el almacén.']]),
      P('x3', 'Título en el estado 3', 'x_3', '-', x3, 0.015, L`x_3=\frac{V/m_3-v_L}{v_V-v_L}`, L`Al salir masa cambia $v$: $v_3=V/m_3$.`, L`Primero $m_3=${nt(1 - c / 100)}\,m_1$.`,
        [[L`x_3=x_2`, 'v ha aumentado, así que el título también.'], [L`x_3=\frac{v_1-v_L}{v_V-v_L}`, 'v ya no es el inicial: hay menos masa en el mismo volumen.']], [[x2, 'Con menos masa el volumen específico ha cambiado.'], [x2 / (1 - c / 100), 'Has escalado el título; lo que escala es v.']]),
      P('mL3', 'Masa de líquido en 3', L`m_{L3}`, 'kg', mL3, 0.005, L`m_{L3}=(1-x_3)\,m_3`, 'Reparto con la masa que queda.', 'Masa y título del estado 3.',
        [[L`m_{L3}=(1-x_3)\,m_1`, 'Ya no queda toda la masa.'], [L`m_{L3}=m_{L2}-${nt(c / 100)}\,m_1`, 'Lo que sale no es lo que se evapora.']], [[(1 - x3) * m1, 'Has usado la masa inicial.'], [mL2 - m1 * c / 100, 'Has supuesto que se evapora justo lo que sale. Parte del vapor nuevo rellena el hueco.']]),
      P('Q', 'Calor absorbido entre 2 y 3', 'Q', 'kJ', Qq, 0.012, L`Q=(m_{L2}-m_{L3})\,l`, L`Recipiente rígido, $T$ constante, sale vapor saturado: es exacto.`, L`$l=h_V-h_L$ en la fila de la cocina.`,
        [[L`Q=(m_1-m_3)\,l`, 'La masa que multiplica a l es la evaporada, algo mayor que la que sale.'], [L`Q=m_3u_3-m_1u_2`, 'Falta la entalpía que se lleva el vapor que sale.']], [[(m1 - m3) * Bf.l, 'Has usado la masa que sale. Se evapora algo más: el vapor rellena el hueco del líquido.'], [(mL2 - mL3) * A.l, 'Has usado el calor latente del almacén.'], [(mL2 - mL3) * Bf.hv, 'Es el calor latente, no la entalpía del vapor.']]),
      P('m4', 'Masa al agotarse el líquido', 'm_4', 'kg', m4, 0.01, L`m_4=\frac V{v_V(T_2)}`, L`Solo queda vapor saturado: $x=1$.`, 'A partir de ahí la presión empieza a caer.',
        [[L`m_4=x_3\,m_3`, 'Ese es el vapor del estado 3; al vaciarse el líquido habrá algo más.'], [L`m_4=\frac V{v_L(T_2)}`, 'Eso es la botella llena de líquido.']], [[Vm / A.vv, 'Has usado la fila del almacén.'], [x3 * m3, 'Es el vapor que hay en 3, no el que llena toda la botella.']])],
    cierre: L`El vapor apenas cambia (de ${n(x2 * m1, 3)} a ${n(x3 * m3, 3)} kg) y el líquido sí: es la reserva. Con el balance completo, $\Delta U+m_{sale}h_V=${nt(Qex, 3)}$ kJ: coincide salvo el redondeo de la tabla.` + (r ? '' : ' Los decimales oficiales (0,1551; 0,2117; 0,0818) salen de una tabla con más cifras que la impresa.'),
  };
}),

B('botella-propano-clapeyron', ['rigido', 'extraccion', 'clapeyron'], 'Botella de propano y comprobación de Clapeyron', 2, 'P2 enero 2019, problema 2', 'botella', r => {
  const f = r ? elige(r, ['Propano', 'Butano']) : 'Propano', V = r ? entre(r, 20, 100, 5) : 50, x1 = r ? entre(r, 0.05, 0.15, 0.01) : 0.1, c = r ? entre(r, 30, 60, 5) : 50, t = r ? entre(r, 10, 30, 1) : 20;
  const mk = r ? tt => fila(f, tt) : tt => ({ 16: { t: 16, p: 7.515, vl: 0.001975, vv: 0.06149, hl: 136.4, hv: 486.9, l: 350.5, sl: 0.519, sv: 1.731 }, 20: { t: 20, p: 8.362, vl: 0.001999, vv: 0.05525, hl: 147.1, hv: 491.0, l: 343.9, sl: 0.555, sv: 1.728 }, 24: { t: 24, p: 9.278, vl: 0.002024, vv: 0.04973, hl: 158.0, hv: 495.0, l: 337.0, sl: 0.591, sv: 1.725 } }[tt]);
  const a = mk(t - 4), s = mk(t), b = mk(t + 4), Vm = V / 1000, v1 = (1 - x1) * s.vl + x1 * s.vv, m1 = Vm / v1, mL1 = (1 - x1) * m1, m2 = m1 * (1 - c / 100), v2 = Vm / m2, x2 = (v2 - s.vl) / (s.vv - s.vl), mL2 = (1 - x2) * m2, ev = mL1 - mL2, Qq = ev * s.l, T = t + K0, dv = s.vv - s.vl, cl = s.l * 1000 / (T * dv) / 1e5, tb = (b.p - a.p) / (b.t - a.t);
  return {
    ctx: { a, s, b },
    enunciado: L`Una cocina industrial usa una botella de ${NOMBRE[f]} de ${n(V)} litros que se mantiene a ${n(t)} °C. Al principio (estado 1) el ${n(100 * x1)} % de la masa es vapor. Se consume, en fase vapor, el ${n(c)} % de la masa (estado 2). Halla las masas, la presión en 2, el líquido evaporado y el calor absorbido. Después comprueba Clausius-Clapeyron en torno a ${n(t)} °C con la tabla. ${tabla(['T\\,(^\\circ\\text{C})', 'p\\,(\\text{bar})', 'v_L\\,(\\text{m}^3/\\text{kg})', 'v_V', 'h_L\\,(\\text{kJ/kg})', 'l', 'h_V'], [a, s, b].map(q => [q.t, q.p, q.vl, q.vv, q.hl, q.l, q.hv]))}`,
    datos: [dato('V', Vm, 'm³', 'Volumen de la botella'), dato('T', T, 'K', 'Temperatura'), dato('x_1', x1, '-', 'Título inicial'), dato('c', c / 100, '-', 'Fracción consumida')],
    pasos: [
      P('m1', 'Masa total en 1', 'm_1', 'kg', m1, 0.01, L`m_1=\frac{V}{(1-x_1)\,v_L+x_1\,v_V}`, 'Volumen total entre volumen específico de la mezcla.', L`Primero $v_1$ con la regla de mezcla.`,
        [[L`m_1=\frac{V}{x_1\,v_L+(1-x_1)\,v_V}`, 'Fracciones cruzadas.'], [L`m_1=\frac{(1-x_1)V}{v_L}+\frac{x_1V}{v_V}`, 'El título reparte masa, no volumen.']], [[(1 - x1) * Vm / s.vl + x1 * Vm / s.vv, 'Has repartido el volumen con el título. El título es de masa.'], [Vm / (x1 * s.vl + (1 - x1) * s.vv), 'Has cruzado las fracciones.']]),
      P('mL1', 'Masa de líquido en 1', L`m_{L1}`, 'kg', mL1, 0.01, L`m_{L1}=(1-x_1)\,m_1`, 'El resto es vapor.', 'Aplica el título.',
        [[L`m_{L1}=x_1\,m_1`, 'Ese es el vapor.'], [L`m_{L1}=\frac{V}{v_L}`, 'Botella llena de líquido.']], [[x1 * m1, 'Ese es el vapor.']]),
      P('p2', 'Presión tras el consumo', 'p_2', 'bar', s.p, 0.01, L`p_2=p_1=p_{sat}(T)`, 'Quedan dos fases a la misma temperatura.', '¿Queda líquido? Entonces la temperatura manda.',
        [[L`p_2=p_1\,\frac{m_2}{m_1}`, 'Eso valdría para un gas.'], [L`p_2=p_1\,\frac{v_1}{v_2}`, 'Boyle no se aplica: hay cambio de fase.']], [[s.p * (1 - c / 100), 'La presión no baja mientras quede líquido.']]),
      P('x2', 'Título en 2', 'x_2', '-', x2, 0.015, L`x_2=\frac{V/m_2-v_L}{v_V-v_L}`, L`Menos masa en el mismo volumen: $v$ sube.`, L`$v_2=v_1/${nt(1 - c / 100)}$.`,
        [[L`x_2=x_1\,\frac{m_1}{m_2}`, 'Lo que escala es v, no x.'], [L`x_2=x_1`, 'La fila es la misma, pero v no.']], [[x1 / (1 - c / 100), 'Has escalado el título en vez del volumen específico.'], [x1, 'El título ha cambiado: hay menos masa en el mismo volumen.']]),
      P('mL2', 'Masa de líquido en 2', L`m_{L2}`, 'kg', mL2, 0.01, L`m_{L2}=(1-x_2)\,m_2`, 'Con la masa que queda.', 'Masa y título del estado 2.',
        [[L`m_{L2}=(1-x_2)\,m_1`, 'La masa ya no es la inicial.'], [L`m_{L2}=m_{L1}-(m_1-m_2)`, 'Supone que se evapora justo lo que sale.']], [[mL1 - (m1 - m2), 'Has restado al líquido la masa que sale. Se evapora algo más.'], [(1 - x2) * m1, 'Has usado la masa inicial.']]),
      P('ev', 'Líquido evaporado', L`m_{evap}`, 'kg', ev, 0.01, L`m_{evap}=m_{L1}-m_{L2}`, 'Lo que ha perdido el líquido.', L`Compáralo con la masa que ha salido, ${nt(m1 - m2, 3)} kg.`,
        [[L`m_{evap}=m_1-m_2`, 'Eso es lo que sale. Parte del vapor nuevo se queda dentro.'], [L`m_{evap}=m_{V2}-m_{V1}`, 'Eso es lo que gana el vapor de dentro.']], [[x2 * m2 - x1 * m1, 'Es el aumento del vapor de dentro.']]),
      P('Q', 'Calor absorbido', 'Q', 'kJ', Qq, 0.015, L`Q=m_{evap}\,l`, L`Exacto a $T$ constante en recipiente rígido.`, 'Masa evaporada, no masa que sale.',
        [[L`Q=(m_1-m_2)\,l`, 'La masa correcta es la evaporada.'], [L`Q=(m_1-m_2)\,h_V`, 'Solo el vapor que se va; falta la variación de energía interna.']], [[(m1 - m2) * s.l, L`Has usado la masa que sale: te quedas un ${n(100 * s.vl / s.vv, 2)} % corto.`], [(m1 - m2) * s.hv, 'Falta contar la energía interna que pierde la botella.']]),
      P('cl', 'Pendiente según Clapeyron', L`\left.\frac{dp}{dT}\right|_{teo}`, 'bar/K', cl, 0.01, L`\frac{dp}{dT}=\frac{l}{T\,(v_V-v_L)}`, 'Forma exacta con los datos de la fila central.', 'Julios y kelvin: sale en Pa/K. Divide por 10⁵.',
        [[L`\frac{dp}{dT}=\frac{l}{v_V-v_L}`, 'Falta la temperatura.'], [L`\frac{dp}{dT}=\frac{l}{T\,(v_V+v_L)}`, 'Es el salto de volumen: se restan.']], [[s.l * 1000 / (t * dv) / 1e5, 'Has usado grados Celsius en la T de Clapeyron.'], [s.l * 1000 / dv / 1e5, 'Falta dividir por T.']]),
      P('tb', 'Pendiente medida en la tabla', L`\left.\frac{\Delta p}{\Delta T}\right|_{tabla}`, 'bar/K', tb, 0.01, L`\frac{dp}{dT}\approx\frac{p(T+4)-p(T-4)}{8}`, 'Diferencia central: usa las filas de los lados.', 'La central es mejor que una lateral porque la curva se dobla.',
        [[L`\frac{dp}{dT}\approx\frac{p(T+4)-p(T)}{8}`, 'Entre esas filas hay 4 K, no 8.'], [L`\frac{dp}{dT}\approx\frac{p(T)}{T}`, 'Eso es una secante desde el origen, no la pendiente.']], [[(b.p - s.p) / 4, 'Es la diferencia hacia delante: sale algo alta porque la curva es convexa.'], [(b.p - a.p) / 4, 'Entre las filas extremas hay 8 K.']])],
    cierre: L`${n(cl)} frente a ${n(tb)} bar/K: Clapeyron se cumple. Salen ${n(m1 - m2, 3)} kg y se evaporan ${n(ev, 3)}; la diferencia es lo que gana el vapor de dentro. También podías usar $\Delta s/\Delta v$ con las entropías de la tabla.`,
  };
}),

B('botella-propano-27', ['rigido', 'titulo', 'extraccion'], 'Botella de 27 litros: calor al calentarla y al cocinar', 2, 'Anexo, problema 83', 'botella', r => {
  const f = r ? elige(r, ['Propano', 'Butano']) : 'Propano', ta = r ? entre(r, 5, 20, 1) : 16, tb = r ? ta + entre(r, 6, 12, 1) : 24;
  const A = r ? fila(f, ta) : { t: 16, p: 7.515, vl: 0.001975, vv: 0.06149, ul: 135.0, uv: 440.7, l: 350.5 }, S = r ? fila(f, tb) : { t: 24, p: 9.278, vl: 0.002024, vv: 0.04973, ul: 156.1, uv: 448.9, l: 337.0 };
  const V = r ? entre(r, 12, 60, 1) : 27, m = r ? dec(V / 1000 / (S.vl * entre(r, 1.15, 1.6, 0.05)), 1) : 11, g = r ? entre(r, 100, 600, 25) : 250, Vm = V / 1000;
  const v = Vm / m, x1 = (v - A.vl) / (A.vv - A.vl), x2 = (v - S.vl) / (S.vv - S.vl), u1 = A.ul + x1 * (A.uv - A.ul), u2 = S.ul + x2 * (S.uv - S.ul), Qq = m * (u2 - u1), Pw = g * 1e-6 * S.l * 1000;
  return {
    ctx: { A, S },
    enunciado: L`Una botella de ${NOMBRE[f]} de ${n(V)} litros contiene ${n(m)} kg a ${n(ta)} °C. Sin usarla, se calienta hasta ${n(tb)} °C. Después se cocina, y salen ${n(g)} mg/s de vapor a ${n(tb)} °C constantes. Halla el título en cada temperatura, la masa de vapor inicial, el calor del calentamiento, la potencia que absorbe la botella al cocinar y entre qué masas la presión a ${n(tb)} °C sería la misma. ${tabla(['T\\,(^\\circ\\text{C})', 'p\\,(\\text{bar})', 'v_L\\,(\\text{m}^3/\\text{kg})', 'v_V', 'u_L\\,(\\text{kJ/kg})', 'u_V', 'l'], [A, S].map(q => [q.t, q.p, q.vl, q.vv, q.ul, q.uv, q.l]))}`,
    datos: [dato('V', Vm, 'm³', 'Volumen'), dato('m', m, 'kg', 'Masa'), dato(L`\dot m`, g * 1e-6, 'kg/s', 'Gasto de vapor')],
    pasos: [
      P('x1', L`Título a ${n(ta)} °C`, 'x_1', '-', x1, 0.03, L`x_1=\frac{V/m-v_L}{v_V-v_L}`, L`$v=V/m$ y la fila de ${nt(ta)} °C.`, 'Guarda bastantes decimales: es una resta de números parecidos.',
        [[L`x_1=\frac{V/m}{v_V}`, 'Aquí v_L no es despreciable frente a v.'], [L`x_1=\frac{v_V-V/m}{v_V-v_L}`, 'Esa es la fracción de líquido.']], [[v / A.vv, 'No puedes despreciar el volumen del líquido: la botella está casi llena de él.']]),
      P('mV1', 'Masa de vapor inicial', L`m_{V1}`, 'kg', x1 * m, 0.03, L`m_{V1}=x_1\,m`, 'Definición de título.', 'El resto, casi todo, es líquido.',
        [[L`m_{V1}=(1-x_1)\,m`, 'Ese es el líquido.'], [L`m_{V1}=\frac V{v_V}`, 'El vapor no ocupa toda la botella.']], [[(1 - x1) * m, 'Ese es el líquido.'], [Vm / A.vv, 'Eso es la botella llena de vapor.']]),
      P('x2', L`Título a ${n(tb)} °C`, 'x_2', '-', x2, 0.03, L`x_2=\frac{V/m-v_L(T_2)}{v_V(T_2)-v_L(T_2)}`, L`Mismo $v$, otra fila.`, 'Botella cerrada y rígida.',
        [[L`x_2=x_1`, 'Se conserva v, no x.'], [L`x_2=x_1\,\frac{T_2}{T_1}`, 'No hay ninguna ley así.']], [[x1, 'El título no se conserva: se conserva v.']]),
      P('Q', 'Calor al calentar la botella cerrada', 'Q', 'kJ', Qq, 0.03, L`Q=m\,(u_2-u_1)`, 'Volumen constante: no hay trabajo.', L`$u=u_L+x(u_V-u_L)$ en cada fila.`,
        [[L`Q=m\,(h_2-h_1)`, 'Las paredes no se mueven: va con u.'], [L`Q=m\,(x_2-x_1)\,l`, 'Eso solo cuenta la evaporación; la mayor parte es calentar líquido.']], [[m * (x2 - x1) * S.l, 'Solo has contado la evaporación. Falta calentar el líquido.']]),
      P('Pw', 'Potencia que absorbe al cocinar', L`\dot Q`, 'W', Pw, 0.045, L`\dot Q\approx\dot m\,l(T_2)`, L`Lo que sale es casi lo que se evapora; el factor exacto es $v_V/(v_V-v_L)$.`, 'mg/s a kg/s y kJ a J.',
        [[L`\dot Q=\dot m\,u_V`, 'Se cambia de fase: cuenta el calor latente.'], [L`\dot Q=\dot m\,l(T_1)`, 'La botella ya está a la temperatura de la cocina.']], [[g * 1e-6 * S.uv * 1000, 'Has usado la energía interna del vapor en vez del calor latente.']]),
      P('mmax', L`Masa máxima a ${n(tb)} °C con esa presión`, L`m_{max}`, 'kg', Vm / S.vl, 0.01, L`m_{max}=\frac V{v_L(T_2)}`, 'Botella llena de líquido saturado.', L`$x=0$.`,
        [[L`m_{max}=\frac V{v_L(T_2)-v_V(T_2)}`, 'Saldría negativa.'], [L`m_{max}=\frac{V}{v_L(T_1)}`, 'Es la fila de la otra temperatura.']], [[Vm / A.vl, 'Has usado la fila fría.']]),
      P('mmin', L`Masa mínima a ${n(tb)} °C con esa presión`, L`m_{min}`, 'kg', Vm / S.vv, 0.01, L`m_{min}=\frac V{v_V(T_2)}`, 'Botella llena de vapor saturado.', L`$x=1$.`,
        [[L`m_{min}=0`, 'Sin líquido, la presión ya habría bajado.'], [L`m_{min}=x_2\,m`, 'Es el vapor que hay ahora, no el que llena la botella.']], [[x2 * m, 'Es el vapor que hay ahora mismo.'], [Vm / A.vv, 'Has usado la fila fría.']])],
    cierre: L`A ${n(tb)} °C la presión es ${n(S.p)} bar con cualquier masa entre ${n(Vm / S.vv, 3)} y ${n(Vm / S.vl, 3)} kg. Cocinando absorbe unos ${n(Pw, 2)} W del aire de la cocina: por eso la botella se nota fría al tocarla.`,
  };
}),

B('metano-extraccion', ['extraccion', 'titulo'], 'Tanque de metano de un cohete, con iteración', 3, 'P2 enero 2022, problema 2 (60 %)', 'itera', r => {
  let V = 100, x0 = 0.001, ms = 487, F4 = [{ t: -161, p: 1.041, vl: 0.00237, vv: 0.537, hl: 1.163, hv: 511.382 }, { t: -160, p: 1.129, vl: 0.00238, vv: 0.498, hl: 4.663, hv: 513.034 }, { t: -159, p: 1.223, vl: 0.00239, vv: 0.463, hl: 8.171, hv: 514.666 }, { t: -158, p: 1.322, vl: 0.0024, vv: 0.431, hl: 11.687, hv: 516.278 }];
  const bal = m => { const s = F4[3], v0 = (1 - x0) * s.vl + x0 * s.vv, m0 = V / v0, H0 = m0 * (s.hl + x0 * (s.hv - s.hl)), m1 = m0 - m, H1 = H0 - m * s.hv, e = H1 / m1; const pr = q => { const x = (e - q.hl) / (q.hv - q.hl); return { x, V: m1 * ((1 - x) * q.vl + x * q.vv), VL: m1 * (1 - x) * q.vl, VV: m1 * x * q.vv }; }; return { v0, m0, H0, m1, H1, e, a: pr(F4[0]), b: pr(F4[1]), c: pr(F4[2]) }; };
  if (r) {
    const t0 = entre(r, -158, -146, 1); V = entre(r, 40, 300, 10); x0 = entre(r, 0.0006, 0.0016, 0.0001);
    F4 = [3, 2, 1, 0].map(k => { const s = F.satT('Metano', t0 - k + K0); return { t: t0 - k, p: dec(s.p / 1e5, 3), vl: dec(s.vl, 6), vv: dec(s.vv, 4), hl: dec(s.hl, 3), hv: dec(s.hv, 3) }; });
    let lo = 0, hi = V / F4[3].vl * 0.06; for (let i = 0; i < 60; i++) { const k = (lo + hi) / 2; bal(k).b.V > V ? lo = k : hi = k; } ms = Math.round((lo + hi) / 2); // la extracción que deja el tanque dos filas más abajo
  }
  const s = F4[3], k = bal(ms), Ur = k.H1 + (F4[1].p - s.p) * 100 * V, er = Ur / k.m1, xr = (er - F4[1].hl) / (F4[1].hv - F4[1].hl), Vr = k.m1 * ((1 - xr) * F4[1].vl + xr * F4[1].vv), mV = x0 * k.m0, mL = k.m0 - mV;
  return {
    ctx: { F4 },
    enunciado: L`Un depósito de gas natural licuado (metano) de ${n(V)} m³ está a ${n(s.p)} bar con título ${n(x0)}. Las válvulas de seguridad extraen ${n(ms)} kg de vapor, sin que cambien las condiciones interiores durante la extracción. El depósito es adiabático. Halla la situación inicial, las entalpías totales antes y después, y la presión, el título y los volúmenes finales. La iteración es así: supones una fila, sacas el título con la entalpía y compruebas si el volumen cabe. ${tabla(['T\\,(^\\circ\\text{C})', 'p\\,(\\text{bar})', 'v_L\\,(\\text{m}^3/\\text{kg})', 'v_V', 'h_L\\,(\\text{kJ/kg})', 'h_V'], F4.map(q => [q.t, q.p, q.vl, q.vv, q.hl, q.hv]))}`,
    datos: [dato('V', V, 'm³', 'Volumen del depósito'), dato('p_0', s.p, 'bar', 'Presión inicial'), dato('x_0', x0, '-', 'Título inicial'), dato('m_{sale}', ms, 'kg', 'Vapor extraído')],
    pasos: [
      P('v0', 'Volumen específico inicial', 'v_0', 'm³/kg', k.v0, 0.005, L`v_0=(1-x_0)\,v_L+x_0\,v_V`, L`Hay dos fases a ${nt(s.p)} bar: la fila es la de ${nt(s.t)} °C.`, 'Aunque el título sea minúsculo, el vapor cuenta.',
        [[L`v_0=v_L`, 'El título es pequeño, pero v_V es casi 200 veces v_L.'], [L`v_0=x_0\,v_L+(1-x_0)\,v_V`, 'Fracciones cruzadas.']], [[s.vl, 'No puedes despreciar el vapor: ocupa una parte apreciable del tanque.']]),
      P('m0', 'Masa total inicial', 'm_0', 'kg', k.m0, 0.008, L`m_0=\frac V{v_0}`, 'Definición de volumen específico.', 'Son decenas de toneladas.',
        [[L`m_0=V\,v_0`, 'Al revés.'], [L`m_0=\frac V{v_L}`, 'El tanque no está lleno de líquido.']], [[V / s.vl, 'Has supuesto el tanque lleno de líquido.']]),
      P('VV0', 'Volumen inicial de vapor', L`V_{V0}`, 'm³', mV * s.vv, 0.02, L`V_{V0}=x_0\,m_0\,v_V`, 'Masa de vapor por su volumen específico.', 'Compáralo con el del tanque.',
        [[L`V_{V0}=x_0\,V`, 'El título reparte masa, no volumen.'], [L`V_{V0}=(1-x_0)\,m_0\,v_L`, 'Ese es el líquido.']], [[x0 * V, 'El título no es la fracción de volumen.'], [mL * s.vl, 'Ese es el volumen de líquido.']]),
      P('H0', 'Entalpía total inicial', 'H_0', 'kJ', k.H0, 0.01, L`H_0=m_L\,h_L+m_V\,h_V`, 'Suma de las dos fases.', L`También $m_0[h_L+x_0(h_V-h_L)]$.`,
        [[L`H_0=m_0\,h_L`, 'Falta el vapor, que pesa poco pero tiene mucha entalpía.'], [L`H_0=m_0\,(h_L+h_V)`, 'Hay que ponderar con las masas.']], [[k.m0 * s.hl, 'Has olvidado la entalpía del vapor.']]),
      P('H1', 'Entalpía total tras la extracción', 'H_1', 'kJ', k.H1, 0.02, L`H_1=H_0-m_{sale}\,h_V`, L`El vapor se lleva su entalpía, la de la fila inicial. En rigor lo que se conserva es $U$; mira el cierre.`, 'Cada kilo que sale se lleva más de 500 kJ.',
        [[L`H_1=H_0-m_{sale}\,h_L`, 'Lo que sale es vapor.'], [L`H_1=H_0-m_{sale}\,(h_V-h_L)`, 'Se va la entalpía entera del vapor, no solo el latente.']], [[k.H0 - ms * (s.hv - s.hl), 'Has restado solo el calor latente.'], [k.H0 - ms * s.hl, 'Lo que sale es vapor, no líquido.']]),
      P('e', 'Entalpía media por kilogramo de lo que queda', 'h_1', 'kJ/kg', k.e, 0.02, L`h_1=\frac{H_1}{m_0-m_{sale}}`, 'Es el dato que se reparte entre las dos fases en cada prueba.', 'Divide por la masa que queda.',
        [[L`h_1=\frac{H_1}{m_0}`, 'Ya no queda toda la masa.'], [L`h_1=\frac{H_1}{m_{sale}}`, 'Esa es la masa que se ha ido.']], []),
      P('Va', L`Prueba con ${n(F4[0].p)} bar: volumen que ocuparía`, 'V_a', 'm³', k.a.V, 0.05, L`x=\frac{h_1-h_L}{h_V-h_L},\quad V_a=m_1\,[(1-x)\,v_L+x\,v_V]`, L`Primera fila de la tabla. El título sale ${nt(k.a.x, 3)}.`, 'Primero el título con las entalpías de esa fila, luego el volumen.',
        [[L`x=x_0,\quad V_a=m_1\,[(1-x_0)\,v_L+x_0\,v_V]`, 'El título ya no es el inicial: lo da la energía.'], [L`V_a=m_1\,v_L`, 'Falta el vapor, que es lo que descuadra el volumen.']], [[k.m1 * F4[0].vl, 'Has contado solo líquido.']]),
      P('xc', L`Prueba con ${n(F4[2].p)} bar: título que sale`, 'x_c', '-', k.c.x, { abs: Math.max(0.0003, Math.abs(k.c.x) * 0.06) }, L`x_c=\frac{h_1-h_L}{h_V-h_L}`, L`Tercera fila. ${k.c.x < 0 ? 'Sale negativo: imposible, te has pasado de presión.' : 'Sale tan pequeño que no llena el tanque: te has pasado de presión.'}`, 'No te asustes si el signo es raro: es información.',
        [[L`x_c=\frac{h_1-h_L}{h_V}`, 'El denominador es la anchura de la campana.'], [L`x_c=\frac{h_L-h_1}{h_V-h_L}`, 'Signo cambiado: esconde que la prueba es imposible.']], []),
      P('xb', L`Prueba con ${n(F4[1].p)} bar: título`, 'x_b', '-', k.b.x, { abs: Math.max(0.00008, k.b.x * 0.09) }, L`x_b=\frac{h_1-h_L}{h_V-h_L}`, 'La fila de en medio.', 'Es una resta de números parecidos: usa todos los decimales.',
        [[L`x_b=\frac{h_1}{h_V}`, 'Hay que restar h_L.'], [L`x_b=x_0-\frac{m_{sale}}{m_0}`, 'Ese balance ignora la evaporación que rellena el hueco.']], [[k.e / F4[1].hv, 'No has restado la entalpía del líquido.']]),
      P('Vb', 'Volumen que ocupa en esa prueba', 'V_b', 'm³', k.b.V, 0.03, L`V_b=m_1\,[(1-x_b)\,v_L+x_b\,v_V]`, 'Tiene que coincidir con el del tanque.', L`Si da cerca de ${nt(V)} m³, has terminado.`,
        [[L`V_b=m_0\,[(1-x_b)\,v_L+x_b\,v_V]`, 'La masa que queda es menor.'], [L`V_b=m_1\,x_b\,v_V`, 'Falta el líquido.']], [[k.b.VL, 'Solo has contado el líquido.'], [k.b.VV, 'Solo has contado el vapor.']]),
      P('VLf', 'Volumen final de líquido', L`V_{L1}`, 'm³', k.b.VL, 0.02, L`V_{L1}=m_1\,(1-x_b)\,v_L`, 'Con el título de la prueba buena.', 'El resto del tanque es vapor.',
        [[L`V_{L1}=(1-x_b)\,V`, 'El título no reparte volúmenes.'], [L`V_{L1}=V_{L0}`, 'Se ha evaporado líquido y además se ha contraído al enfriarse.']], [[(1 - k.b.x) * V, 'Has repartido el volumen con el título.']])],
    cierre: L`Solución: ${n(F4[1].p)} bar y ${n(F4[1].t)} °C. El tanque se enfría 2 °C y la presión baja ${n(s.p - F4[1].p, 2)} bar: para eso se extrae vapor. En rigor, en un recipiente rígido y adiabático se conserva $U_1=U_0-m_{sale}h_V$, no $H$. Corrigiéndolo sale $V=${nt(Vr, 3)}$ m³ en la misma fila: el resultado aguanta, y decirlo en una línea suma puntos.` + (r ? '' : ' La hoja oficial da 35 407 kg por redondeos.'),
  };
}),

B('contenedor-nitrogeno', ['extraccion', 'clapeyron-lv', 'mollier'], 'Contenedor biológico con nitrógeno líquido', 2, 'P2 enero 2021, problema 1 (50 %)', 'botella', r => {
  const f = 'Nitrogeno', q1 = r ? entre(r, 100, 800, 20) : 300, q2 = r ? dec(q1 * entre(r, 0.4, 0.8, 0.05), 0) : 200, hrs = r ? entre(r, 2, 24, 1) : 3;
  let s = { t: -196, vl: 0.001241, vv: 0.216819, hl: -122.018, hv: 77.158, sl: 2.834 }, Rg = 297, t2 = -150;
  if (r) { const o = F.satP(f, P0); s = { t: dec(o.T - K0, 1), vl: dec(o.vl, 6), vv: dec(o.vv, 4), hl: dec(o.hl, 2), hv: dec(o.hv, 2), sl: dec(o.sl, 3) }; Rg = dec(F.info(f).R, 1); t2 = Math.round(s.t) + entre(r, 15, 45, 1); }
  const pk = 101.325, uL = s.hl - pk * s.vl, uV = s.hv - pk * s.vv, l = s.hv - s.hl, T0 = s.t + K0, T2 = t2 + K0, sV = s.sl + l / T0, Vl = q1 * hrs * 3600 / 1000 / l * s.vl * 1000, p2 = P0 * Math.exp(l * 1000 / Rg * (1 / T0 - 1 / T2)) / 1e5, g1 = q1 / l, g2 = q2 / l;
  return {
    ctx: { hrs },
    enunciado: L`Un contenedor biológico se refrigera evaporando ${NOMBRE[f]} líquido. A 101 325 Pa el equilibrio está a ${n(s.t)} °C, con $v_L=${nt(s.vl)}$ y $v_V=${nt(s.vv, 6)}$ m³/kg, $h_L=${nt(s.hl, 6)}$ y $h_V=${nt(s.hv, 6)}$ kJ/kg, $s_L=${nt(s.sl)}$ kJ/(kg K). $R=${nt(Rg)}$ J/(kg K). Primero está abierto a la atmósfera, entran ${n(q1)} W y se quieren ${n(hrs)} h de autonomía. Después se diseña uno presurizado, con válvula de alivio, para que el cambio de fase sea a ${n(t2)} °C (con $l$ constante, líquido despreciable y vapor ideal). Por último se aísla mejor y entran solo ${n(q2)} W.`,
    datos: [dato('T_0', T0, 'K', 'Ebullición a 1 atm'), dato('v_L', s.vl, 'm³/kg', 'Volumen del líquido'), dato('v_V', s.vv, 'm³/kg', 'Volumen del vapor'), dato('h_L', s.hl, 'kJ/kg', 'Entalpía del líquido'), dato('h_V', s.hv, 'kJ/kg', 'Entalpía del vapor'), dato('s_L', s.sl, 'kJ/(kg K)', 'Entropía del líquido'), dato('R', Rg, 'J/(kg K)', 'Constante del gas'), dato(L`\dot Q_1`, q1, 'W', 'Calor que entra'), dato(L`\dot Q_2`, q2, 'W', 'Calor con mejor aislamiento'), dato('T_2', T2, 'K', 'Temperatura buscada')],
    pasos: [
      P('uV', 'Energía interna del vapor saturado', 'u_V', 'kJ/kg', uV, { abs: 0.6 }, L`u_V=h_V-p\,v_V`, 'Definición de entalpía.', 'Con p en kPa sale en kJ/kg.',
        [[L`u_V=h_V+p\,v_V`, 'h = u + pv: se resta.'], [L`u_V=h_V-RT`, 'Es la aproximación de gas ideal; aquí te dan el volumen.']], [[s.hv + pk * s.vv, 'Has sumado pv en vez de restarlo.'], [s.hv - 1.01325 * s.vv, 'Has metido la presión en bar: falta un factor 100.']]),
      P('uL', 'Energía interna del líquido saturado', 'u_L', 'kJ/kg', uL, { abs: 0.06 }, L`u_L=h_L-p\,v_L`, L`En el líquido $pv$ es minúsculo y $u\approx h$.`, 'La corrección es de una décima.',
        [[L`u_L=h_L+p\,v_L`, 'Se resta.'], [L`u_L=h_L-p\,v_V`, 'Has usado el volumen del vapor.']], [[s.hl - pk * s.vv, 'Has usado el volumen del vapor.']]),
      P('l', 'Calor latente', 'l', 'kJ/kg', l, 0.004, L`l=h_V-h_L`, 'Cambio de fase a presión constante.', 'Ojo con el signo de la entalpía del líquido.',
        [[L`l=u_V-u_L`, 'Falta el trabajo de expansión.'], [L`l=h_V+h_L`, 'Es una diferencia: con el líquido negativo, crece.']], [[s.hv + s.hl, 'Con h del líquido negativa, restar suma.'], [uV - uL, 'Es Δh, no Δu.']]),
      P('sV', 'Entropía del vapor saturado', 's_V', 'kJ/(kg K)', sV, 0.004, L`s_V=s_L+\frac l{T_0}`, L`$l=T\Delta s$.`, 'Temperatura en kelvin.',
        [[L`s_V=s_L-\frac l{T_0}`, 'El vapor tiene más entropía.'], [L`s_V=s_L+l\,T_0`, 'Se divide por T.']], [[s.sl + l / s.t, 'Has usado grados Celsius.'], [l / T0, 'Eso es el salto: falta sumar la del líquido.']]),
      P('V', 'Volumen mínimo de líquido', 'V', 'L', Vl, 0.015, L`V=\frac{\dot Q_1\,t}{l}\,v_L`, 'Abierto a la atmósfera: todo el vapor se va y se lleva l por kilogramo.', 'Horas a segundos, y m³ a litros.',
        [[L`V=\frac{\dot Q_1\,t}{l}\,v_V`, 'Se guarda líquido, no vapor.'], [L`V=\frac{\dot Q_1\,t}{h_V}\,v_L`, 'Se absorbe el latente.']], [[Vl / 3600, 'Las horas no están en segundos.'], [Vl * s.vv / s.vl, 'Has usado el volumen del vapor.']]),
      P('p2', 'Presión de tarado de la válvula', 'p_2', 'bar', p2, 0.035, L`p_2=p_0\exp\!\left[\frac lR\left(\frac1{T_0}-\frac1{T_2}\right)\right]`, 'Clapeyron integrada con las tres hipótesis.', 'l en J/kg y temperaturas en kelvin.',
        [[L`p_2=p_0\exp\!\left[\frac lR\left(\frac1{T_2}-\frac1{T_0}\right)\right]`, 'Saldría menor que la atmosférica.'], [L`p_2=p_0+\frac{l}{T_0\,(v_V-v_L)}\,(T_2-T_0)`, 'La recta tangente no vale para un salto tan grande.']], [[1.01325 + l * 1000 / (T0 * (s.vv - s.vl)) * (T2 - T0) / 1e5, 'Has usado pendiente constante; en un intervalo así la curva se aleja mucho de su tangente.'], [1.01325 * Math.exp(l / Rg * (1 / T0 - 1 / T2)), 'El calor latente está en kJ y R en J.'], [1 / p2 * 1.01325 ** 2, 'Has invertido la resta de inversas.']]),
      P('g1', L`Caudal por la válvula con ${n(q1)} W`, L`\dot m_1`, 'g/s', g1, 0.015, L`\dot m_1=\frac{\dot Q_1}{l}`, 'En régimen estable, lo que entra evapora líquido.', 'W entre kJ/kg da g/s.',
        [[L`\dot m_1=\frac{\dot Q_1}{c_p\,(T_2-T_0)}`, 'No se calienta: cambia de fase.'], [L`\dot m_1=\frac{\dot Q_1}{h_V}`, 'La energía por kilogramo evaporado es l.']], [[q1 / s.hv, 'Has dividido por la entalpía del vapor.']]),
      P('g2', L`Caudal con ${n(q2)} W`, L`\dot m_2`, 'g/s', g2, 0.015, L`\dot m_2=\frac{\dot Q_2}{l}`, 'La válvula sigue fijando la presión, y la presión la temperatura. Solo cambia el gasto.', 'Proporcional al calor.',
        [[L`\dot m_2=\dot m_1`, 'La válvula fija la presión, no el caudal.'], [L`\dot m_2=\frac{\dot Q_1-\dot Q_2}{l}`, 'Es el calor que entra ahora, no la mejora.']], [[g1, 'El caudal baja con el calor.'], [(q1 - q2) / l, 'Ese es el ahorro.']])],
    cierre: L`Con mejor aislamiento la evaporación sigue a ${n(t2)} °C: aislar no enfría más, gasta menos.` + (r ? '' : L` La hoja toma el punto conocido a −195,645 °C y da 25,3 bar y 5,409; con los −196 °C del enunciado salen 26,1 y 5,416. Valen las dos si explicas el dato.`) + L` Ojo al realismo: la presión real de saturación a esa temperatura es ${n(F.satT(f, T2).p / 1e5, 3)} bar.`,
  };
}),

B('olla-presion', ['mollier', 'clapeyron-lv', 'extraccion', 'titulo'], 'Olla a presión para un hervido', 2, 'P2 enero 2020, problema 1', 'botella', r => {
  const t = r ? entre(r, 108, 128, 1) : 120, t2 = t + (r ? entre(r, 5, 14, 1) : 10), q1 = r ? entre(r, 0.8, 3, 0.1) : 2, q2 = r ? entre(r, 0.05, 0.5, 0.05) : 0.1, V = r ? entre(r, 4, 10, 0.5) : 4.5;
  let s = { p: 1.985, vl: 0.0010603, vv: 0.8919, hl: 503.71, hv: 2706.3, sl: 1.5276 };
  if (r) { const o = F.satT('Agua', t + K0); s = { p: redondea(o.p / 1e5, 4), vl: dec(o.vl, 7), vv: dec(o.vv, 4), hl: dec(o.hl, 2), hv: dec(o.hv, 1), sl: dec(o.sl, 4) }; }
  const m = r ? dec(V * entre(r, 0.45, 0.8, 0.05), 1) : 3.5, Rg = 461.5, pk = s.p * 100, T = t + K0, T2 = t2 + K0, uL = s.hl - pk * s.vl, uV = s.hv - pk * s.vv, l = s.hv - s.hl, sV = s.sl + l / T, p2 = s.p * Math.exp(l * 1000 / Rg * (1 / T - 1 / T2)), g1 = q1 / l * 3600, g2 = q2 / l * 3600, v = V / 1000 / m, x = (v - s.vl) / (s.vv - s.vl), VV = x * m * s.vv * 1000;
  return {
    ctx: { q1, q2, t2 },
    enunciado: L`Una olla a presión trabaja a ${n(s.p)} bar, con agua a ${n(t)} °C. De la tabla: $v_L=${nt(s.vl, 5)}$ y $v_V=${nt(s.vv)}$ m³/kg, $h_L=${nt(s.hl, 5)}$ y $h_V=${nt(s.hv, 5)}$ kJ/kg, $s_L=${nt(s.sl, 5)}$ kJ/(kg K); $R=461{,}5$ J/(kg K). Completa la fila, estima la presión para trabajar a ${n(t2)} °C, halla el vapor que sale por la válvula a ${n(t)} °C con ${n(q1)} kW netos y con ${n(q2)} kW, y el título y los volúmenes cuando la olla, de ${n(V)} L, contiene ${n(m)} kg de agua.`,
    datos: [dato('p', s.p, 'bar', 'Presión de trabajo'), dato('T', T, 'K', 'Temperatura'), dato('v_L', s.vl, 'm³/kg', 'Volumen del líquido'), dato('v_V', s.vv, 'm³/kg', 'Volumen del vapor'), dato('h_L', s.hl, 'kJ/kg', 'Entalpía del líquido'), dato('h_V', s.hv, 'kJ/kg', 'Entalpía del vapor'), dato('s_L', s.sl, 'kJ/(kg K)', 'Entropía del líquido'), dato('R', Rg, 'J/(kg K)', 'Constante del vapor de agua'), dato('V', V / 1000, 'm³', 'Volumen de la olla'), dato('m', m, 'kg', 'Masa de agua')],
    pasos: [
      P('uL', 'Energía interna del líquido', 'u_L', 'kJ/kg', uL, { abs: 0.08 }, L`u_L=h_L-p\,v_L`, L`En el líquido $pv$ apenas cuenta.`, 'kPa por m³/kg.',
        [[L`u_L=h_L-p\,v_V`, 'Volumen del vapor en la fila del líquido.'], [L`u_L=h_L+p\,v_L`, 'Se resta.']], [[s.hl - pk * s.vv, 'Has usado el volumen del vapor.'], [s.hl - pk, 'Has olvidado el factor 10⁻³ del volumen del líquido.']]),
      P('uV', 'Energía interna del vapor', 'u_V', 'kJ/kg', uV, { abs: 1.5 }, L`u_V=h_V-p\,v_V`, 'Definición de entalpía.', 'p en kPa.',
        [[L`u_V=h_V+p\,v_V`, 'Signo.'], [L`u_V=u_L+l`, 'Entre líquido y vapor u cambia l − pΔv.']], [[s.hv - s.p * s.vv, 'Has dejado la presión en bar.'], [s.hv + pk * s.vv, 'Has sumado pv.'], [uL + l, 'El latente es Δh, no Δu.']]),
      P('sV', 'Entropía del vapor', 's_V', 'kJ/(kg K)', sV, 0.004, L`s_V=s_L+\frac{h_V-h_L}{T}`, 'Cambio de fase isotermo y reversible.', 'T en kelvin.',
        [[L`s_V=h_L+\frac{h_V-h_L}{T}`, 'Mezcla entalpía y entropía (la errata de la hoja oficial).'], [L`s_V=s_L+\frac{h_V}{T}`, 'Es el salto de entalpía.']], [[s.sl + l / t, 'Has usado grados Celsius.'], [l / T, 'Falta sumar la entropía del líquido.']]),
      P('p2', L`Presión para trabajar a ${n(t2)} °C`, 'p_2', 'bar', p2, 0.012, L`p_2=p\exp\!\left[\frac lR\left(\frac1{T}-\frac1{T_2}\right)\right]`, 'Clapeyron integrada: vapor ideal, líquido despreciable y l constante.', 'Es la vía buena; con pendiente constante sale algo menos.',
        [[L`p_2=p+\frac{l}{T\,(v_V-v_L)}\,(T_2-T)`, 'Pendiente constante: vale como primera estimación, pero se queda corta porque la curva es convexa.'], [L`p_2=p\,\frac{T_2}{T}`, 'Es la ley del gas a volumen constante; aquí se evapora más agua.']], [[s.p + l * 1000 / (T * (s.vv - s.vl)) * (t2 - t) / 1e5, 'Es la estimación con pendiente constante, que en el examen se admite como primera aproximación. Hazlo con la exponencial.'], [s.p * T2 / T, 'La olla no es un gas encerrado: hay líquido evaporándose.']]),
      P('g1', L`Vapor que sale con ${n(q1)} kW`, L`\dot m_1`, 'kg/h', g1, 0.015, L`\dot m_1\approx\frac{\dot Q}{l}`, L`El factor exacto $v_V/(v_V-v_L)$ vale 1,001.`, 'Por 3600 para pasar a horas.',
        [[L`\dot m_1=\frac{\dot Q}{h_V}`, 'El líquido ya tenía entalpía.'], [L`\dot m_1=\frac{\dot Q}{c_p\,T}`, 'No se calienta: se evapora.']], [[q1 / s.hv * 3600, 'Has dividido por la entalpía del vapor en vez del latente.'], [q1 / l * 60, 'Eso son kg por minuto.']]),
      P('g2', L`Vapor que sale con ${n(q2)} kW`, L`\dot m_2`, 'kg/h', g2, 0.015, L`\dot m_2=\frac{\dot Q_2}{l}`, L`La válvula fija la presión y la presión la temperatura: sigue a ${nt(t)} °C.`, 'Solo cambia el gasto.',
        [[L`\dot m_2=\dot m_1`, 'El caudal lo decide el calor.'], [L`\dot m_2=0`, 'Mientras entre calor neto, algo se evapora.']], [[g1, 'Con menos fuego sale menos vapor.']]),
      P('x', L`Título con ${n(m)} kg dentro`, 'x', '-', x, 0.03, L`x=\frac{V/m-v_L}{v_V-v_L}`, L`$v=V/m$.`, 'Sale del orden de diezmilésimas.',
        [[L`x=\frac{V/m}{v_V}`, 'El líquido ocupa casi todo: no se puede despreciar.'], [L`x=1-\frac{m\,v_L}{V}`, 'Eso es la fracción de volumen de vapor.']], [[v / s.vv, 'No puedes despreciar el volumen del líquido.'], [1 - m * s.vl / (V / 1000), 'Es la fracción de volumen, no de masa.']]),
      P('VV', 'Volumen ocupado por el vapor', 'V_V', 'L', VV, 0.03, L`V_V=x\,m\,v_V`, 'Masa de vapor por su volumen específico.', 'El resto es líquido.',
        [[L`V_V=x\,V`, 'El título reparte masa.'], [L`V_V=V-m`, 'El agua caliente ya no pesa 1 kg por litro.']], [[x * V, 'El título no es una fracción de volumen.'], [V - m, 'A esta temperatura el litro de agua pesa menos de 1 kg.']])],
    cierre: L`El vapor pesa ${n(x * m * 1000, 2)} g y ocupa ${n(VV, 2)} L. La tabla da ${n(F.satT('Agua', T2).p / 1e5)} bar a ${n(t2)} °C: la exponencial acierta mejor que la recta. Bajar el fuego no enfría la olla, ahorra energía y agua.`,
  };
}),
B('amoniaco-punto-triple', ['signos', 'ajuste-latente'], 'Del punto triple al calor de fusión', 2, 'P2 enero 2025, problema 2', 'triple', r => {
  let Av = 26.67, Bv = 3063, As = 30.22, Bs = 3754, Rg = 489, nom = 'amoniaco';
  if (r) { [nom, Rg] = elige(r, [['amoniaco', 489], ['un refrigerante en pruebas', 144], ['un disolvente criogénico', 260], ['un propelente experimental', 307]]); const T = entre(r, 150, 260, 1); Bv = entre(r, 2000, 4200, 10); Bs = Math.round(Bv * entre(r, 1.12, 1.32, 0.01)); Av = dec(Math.log(entre(r, 8000, 90000, 1000)) + Bv / T, 2); As = dec(Av + (Bs - Bv) / T, 2); }
  const T3 = (Bs - Bv) / (As - Av), p3 = Math.exp(Av - Bv / T3), lv = Rg * Bv / 1000, ls = Rg * Bs / 1000, lf = ls - lv;
  return {
    ctx: { Av, Bv, As, Bs, Rg, nom },
    enunciado: L`Cerca del punto triple, las curvas de equilibrio de ${nom} son, con $p$ en Pa y $T$ en K, $\ln p=${nt(Av)}-\dfrac{${nt(Bv)}}{T}$ para líquido-vapor y $\ln p=${nt(As)}-\dfrac{${nt(Bs)}}{T}$ para sólido-vapor. La constante del gas es $R=${nt(Rg)}$ J/(kg K). Halla la temperatura y la presión del punto triple, los calores latentes de vaporización y sublimación, sus variaciones de entropía allí y el calor latente de fusión.`,
    datos: [dato('A_v', Av, '-', 'Constante, líquido-vapor'), dato('B_v', Bv, 'K', 'Pendiente, líquido-vapor'), dato('A_s', As, '-', 'Constante, sólido-vapor'), dato('B_s', Bs, 'K', 'Pendiente, sólido-vapor'), dato('R', Rg, 'J/(kg K)', 'Constante del gas')],
    pasos: [
      P('T3', 'Temperatura del punto triple', 'T_3', 'K', T3, 0.003, L`A_v-\frac{B_v}{T_3}=A_s-\frac{B_s}{T_3}`, 'Las tres fases conviven, así que las dos curvas dan la misma presión.', L`Agrupa los términos en $1/T$.`,
        [[L`T_3=\frac{B_s+B_v}{A_s+A_v}`, 'Al pasar de miembro los términos se restan.'], [L`T_3=\frac{A_s-A_v}{B_s-B_v}`, 'Cociente invertido: eso es 1/T₃.']], [[(Bs + Bv) / (As + Av), 'Has sumado en vez de restar.']]),
      P('p3', 'Presión del punto triple', 'p_3', 'kPa', p3 / 1000, 0.02, L`p_3=\exp\!\left(A_v-\frac{B_v}{T_3}\right)`, 'El punto está en las dos curvas: vale cualquiera.', L`No redondees $T_3$ antes de meterla en la exponencial.`,
        [[L`p_3=10^{\,A_v-B_v/T_3}`, 'El logaritmo es neperiano.'], [L`p_3=A_v-\frac{B_v}{T_3}`, 'Eso es ln p.']], [[Av - Bv / T3, 'Te has quedado en el logaritmo.']]),
      P('lv', 'Calor latente de vaporización', L`l_{vap}`, 'kJ/kg', lv, 0.006, L`l_{vap}=R\,B_v`, L`Clapeyron con vapor ideal: $d\ln p/dT=l/(RT^2)$, y derivando la curva sale $B/T^2$.`, 'La curva del líquido, y de J a kJ.',
        [[L`l_{vap}=R\,B_s`, 'Esa es la curva del sólido (la errata de la hoja oficial).'], [L`l_{vap}=\frac{R\,B_v}{T_3}`, 'Eso es la entropía.']], [[ls, 'Has usado la curva sólido-vapor.'], [8.314 * Bv, 'Con la constante universal te sale por kmol. Aquí R ya es la del gas.']]),
      P('ls', 'Calor latente de sublimación', L`l_{sub}`, 'kJ/kg', ls, 0.006, L`l_{sub}=R\,B_s`, 'La misma cuenta con la otra curva.', 'La más empinada.',
        [[L`l_{sub}=R\,(B_s-B_v)`, 'Eso ya es la fusión.'], [L`l_{sub}=R\,B_s\ln10`, 'Aquí el logaritmo es neperiano.']], [[ls * Math.LN10, 'Has metido un ln 10 que no toca.']]),
      P('dsv', 'Entropía de vaporización en el triple', L`\Delta s_{vap}`, 'kJ/(kg K)', lv / T3, 0.01, L`\Delta s_{vap}=\frac{l_{vap}}{T_3}`, 'Cambio isotermo y reversible.', 'En kelvin.',
        [[L`\Delta s_{vap}=l_{vap}\,T_3`, 'Se divide.'], [L`\Delta s_{vap}=\frac{l_{vap}}{T_3-273}`, 'La temperatura va en kelvin.']], []),
      P('dss', 'Entropía de sublimación en el triple', L`\Delta s_{sub}`, 'kJ/(kg K)', ls / T3, 0.01, L`\Delta s_{sub}=\frac{l_{sub}}{T_3}`, 'La misma idea.', 'Tiene que ser mayor que la de vaporización.',
        [[L`\Delta s_{sub}=\frac{l_{vap}}{T_3}`, 'Ese es el otro latente.'], [L`\Delta s_{sub}=\Delta s_{vap}-\frac{l_{fus}}{T_3}`, 'La fusión se suma: del sólido al vapor hay más salto.']], [[lv / T3, 'Has repetido la de vaporización.']]),
      P('lf', 'Calor latente de fusión', L`l_{fus}`, 'kJ/kg', lf, 0.015, L`l_{fus}=l_{sub}-l_{vap}`, 'La entalpía es función de estado: sólido a vapor es fundir y luego vaporizar.', 'Una resta.',
        [[L`l_{fus}=l_{sub}+l_{vap}`, 'El camino largo es la sublimación, no la fusión.'], [L`l_{fus}=R\,T_3^2\,\frac{d\ln p}{dT}`, 'Esa fórmula es para vapor ideal; en la fusión no hay vapor.']], [[ls + lv, 'Has sumado los dos latentes.'], [-lf, 'Resta en el otro orden.']])],
    cierre: L`La curva del sólido es la más empinada (${n(Bs)} > ${n(Bv)}), como debe ser en el triple. Fundir cuesta ${n(lf, 3)} kJ/kg, unas ${n(lv / lf, 2)} veces menos que evaporar.` + (r ? '' : L` En una línea de la hoja oficial se cuela $l_{vap}=3754R$, aunque el número final está bien.`),
  };
}),

B('hotel-borges', ['clapeyron-lv', 'clapeyron-fusion', 'fases'], 'Hotel Borges: huevos poché a 82 grados', 3, 'P2 enero 2024, problema 2 (30 %)', 'hervir', r => {
  const te = r ? entre(r, 82, 91, 1) : 82, tp = r ? entre(r, 18, 26, 1) : 23, lv = r ? 2257 : 1180, lf = 334.4, Rv = 462, Ra = 287, g = 9.8, La = 0.0065, T0 = 288, cL = 4.18, cS = 2.09;
  const ph = P0 * Math.exp(lv * 1000 / Rv * (1 / 373 - 1 / (te + 273))), h = T0 / La * (1 - (ph / P0) ** (Ra * La / g)), dv = 1 / 1000 - 1 / 910, p3 = P0 * Math.exp(lv * 1000 / Rv * (1 / 373 - 1 / 273)), Ta = T0 - La * h, dT = 273 * (Math.exp((ph - P0) * dv / (lf * 1000)) - 1) * 1000, q = cS * (273 - Ta) + lf + cL * tp;
  return {
    ctx: { te, tp, lv },
    enunciado: L`En un hotel altísimo la atmósfera sigue $T(h)=T_0-Lh$ y $p(h)=p_0\left(1-\dfrac{Lh}{T_0}\right)^{g/(R_aL)}$, con $p_0=101\,325$ Pa, $L=0{,}0065$ K/m, $T_0=288$ K, $g=9{,}8$ m/s² y $R_a=287$ J/(kg K). El chef necesita que el agua hierva a ${n(te)} °C en una olla abierta. Las plantas están a ${n(tp)} °C. ¿A qué altura cocina? Halla la curva de fusión y estima el punto triple. Un día no hay calefacción y el hotel está a la temperatura de la atmósfera: ¿a qué temperatura funde el hielo y cuánta energía de más por kilogramo hace falta? Agua: $R_v=462$ J/(kg K), $l_v=${nt(lv)}$ y $l_f=334{,}4$ kJ/kg, $c_{pL}=4{,}18$ y $c_{pS}=2{,}09$ kJ/(kg K), $\rho_L=1000$ y $\rho_S=910$ kg/m³. A $p_0$ funde a 273 K y hierve a 373 K.`,
    datos: [dato('T_e', te + 273, 'K', 'Temperatura de ebullición buscada'), dato('T_p', tp, '°C', 'Temperatura de las plantas'), dato('l_v', lv, 'kJ/kg', 'Latente de vaporización'), dato('l_f', lf, 'kJ/kg', 'Latente de fusión'), dato('R_v', Rv, 'J/(kg K)', 'Constante del vapor'), dato('R_a', Ra, 'J/(kg K)', 'Constante del aire'), dato('L', La, 'K/m', 'Gradiente térmico'), dato('T_0', T0, 'K', 'Temperatura a nivel del mar'), dato(L`\rho_L`, 1000, 'kg/m³', 'Densidad del agua'), dato(L`\rho_S`, 910, 'kg/m³', 'Densidad del hielo')],
    pasos: [
      P('ph', L`Presión a la que hierve a ${n(te)} °C`, 'p_h', 'kPa', ph / 1000, 0.01, L`p_h=p_0\exp\!\left[\frac{l_v}{R_v}\left(\frac1{373}-\frac1{T_e}\right)\right]`, L`Clapeyron integrada desde el punto conocido (373 K, $p_0$).`, L`La $R$ es la del agua y $l_v$ va en J/kg.`,
        [[L`p_h=p_0\exp\!\left[\frac{l_v}{R_a}\left(\frac1{373}-\frac1{T_e}\right)\right]`, 'Lo que se evapora es agua: 462, no 287.'], [L`p_h=p_0\,\frac{T_e}{373}`, 'No es un gas a volumen constante.']], [[P0 / 1000 * Math.exp(lv * 1000 / Ra * (1 / 373 - 1 / (te + 273))), 'Has usado la R del aire.'], [P0 / 1000 * Math.exp(-lv * 1000 / Rv * (1 / 373 - 1 / (te + 273))), 'Te sale más que la atmosférica: has invertido la resta.']]),
      P('h', 'Altura de la cocina', 'h', 'm', h, 0.02, L`h=\frac{T_0}L\left[1-\left(\frac{p_h}{p_0}\right)^{R_aL/g}\right]`, 'Se despeja la ley de presiones del enunciado.', L`Aquí la $R$ sí es la del aire. El exponente vale 0,19.`,
        [[L`h=\frac{T_0}L\left[1-\left(\frac{p_h}{p_0}\right)^{g/(R_aL)}\right]`, 'El exponente al despejar es el inverso.'], [L`h=\frac{T_0-T_e}{L}`, 'La temperatura del aire no es la de ebullición.']], [[T0 / La * (1 - (ph / P0) ** (g / (Ra * La))), 'No has invertido el exponente al despejar.'], [Ra * T0 / g * Math.log(P0 / ph), 'Es la atmósfera isoterma; la del enunciado se enfría con la altura.']]),
      P('dv', 'Salto de volumen al fundir', 'v_L-v_S', 'm³/kg', dv, 0.01, L`v_L-v_S=\frac1{\rho_L}-\frac1{\rho_S}`, 'Es lo que decide hacia dónde se inclina la curva de fusión.', 'Final menos inicial: líquido menos hielo.',
        [[L`v_L-v_S=\frac1{\rho_L-\rho_S}`, 'La inversa de una resta no es la resta de inversas.'], [L`v_L-v_S=\frac1{\rho_S}-\frac1{\rho_L}`, 'Al fundir el final es el líquido.']], [[1 / 90, 'Has invertido la diferencia de densidades.']]),
      P('p3', 'Presión del punto triple con estos datos', 'p_3', 'kPa', p3 / 1000, 0.03, L`p_3\approx p_0\exp\!\left[\frac{l_v}{R_v}\left(\frac1{373}-\frac1{273}\right)\right]`, 'La curva de fusión es casi vertical, así que el triple está a 273 K: basta evaluar allí la de vapor.', 'La misma curva que en la cocina, a otra temperatura.',
        [[L`p_3=p_0`, 'A la presión atmosférica no conviven las tres fases.'], [L`p_3=p_0\exp\!\left[\frac{l_f}{R_v}\left(\frac1{373}-\frac1{273}\right)\right]`, 'Es la curva líquido-vapor: el latente de vaporización.']], [[P0 / 1000 * Math.exp(lf * 1000 / Rv * (1 / 373 - 1 / 273)), 'Has usado el latente de fusión en la curva de vapor.']]),
      P('Ta', 'Temperatura de la cocina sin calefacción', 'T_a', 'K', Ta, { abs: 0.7 }, L`T_a=T_0-L\,h`, 'La ley de temperaturas del enunciado, a esa altura.', 'Mira si queda por encima o por debajo de 273 K: decide si el agua está helada.',
        [[L`T_a=T_0\left(\frac{p_h}{p_0}\right)^{g/(R_aL)}`, 'El exponente está invertido.'], [L`T_a=T_0+L\,h`, 'Al subir hace más frío.']], [[T0 + La * h, 'Al subir la temperatura baja.']]),
      P('dT', 'Cuánto sube allí la temperatura de fusión', L`T_f-273`, 'mK', dT, 0.06, L`T_f=273\exp\!\left[\frac{(p_h-p_0)(v_L-v_S)}{l_f}\right]`, 'Hay menos presión y el hielo ocupa más que el agua: dos signos menos.', 'Son milésimas de grado. Pascales y julios.',
        [[L`T_f=273\exp\!\left[\frac{(p_h-p_0)\,l_f}{v_L-v_S}\right]`, 'Cociente invertido: el exponente tendría unidades.'], [L`\ln\frac{p_h}{p_0}=\frac{l_f}{R_v}\left(\frac1{273}-\frac1{T_f}\right)`, 'Eso es para vapor ideal; entre hielo y agua no hay vapor.']], [[dT / 1000, 'Eso está en kelvin; se piden milésimas.']]),
      P('q', 'Energía de más por kilogramo el día sin calefacción', 'q', 'kJ/kg', q, 0.008, L`q=c_{pS}\,(273-T_a)+l_f+c_{pL}\,T_p`, 'Tres tramos: calentar el hielo, fundirlo y llevar el agua a la temperatura de un día normal.', 'Lo que viene después es igual los dos días y se cancela.',
        [[L`q=c_{pS}\,(273-T_a)+c_{pL}\,T_p`, 'Falta fundirlo, que es lo que más cuesta.'], [L`q=c_{pL}\,(273-T_a)+l_f+c_{pL}\,T_p`, 'Por debajo de 273 K es hielo: su capacidad es la mitad.']], [[lf, 'Solo has contado la fusión.'], [cS * (273 - Ta) + cL * tp, 'Has olvidado fundir el hielo.'], [cS * (273 - Ta) + lf + cL * te, 'Hasta la temperatura de las plantas: el resto ya lo pagabas antes.']])],
    cierre: L`Fundir se lleva ${n(100 * lf / q, 2)} de cada 100 kJ de más. La curva de fusión es $p-p_0=-3{,}38\cdot10^9\ln(T/273)$ Pa, casi vertical: ni a esa altura se nota.` + (r ? L` El punto triple real del agua está a 612 Pa; con $l_v$ constante sale algo distinto porque se extrapola cien grados.` : L` La hoja oficial escribe 824,9 Pa para el triple: con sus datos salen 8249, se le va un factor 10. El real es 612 Pa; la diferencia viene del $l_v$ de 1180 kJ/kg del enunciado, la mitad del verdadero.`),
  };
}),

B('satelite-hielos', ['clapeyron', 'signos', 'fases'], 'Un satélite con tres hielos', 3, 'P2 enero 2018, problema 2 (anexo, 64)', 'triple', r => {
  const w = (x, d) => r ? dec(x * entre(r, 0.95, 1.05, 0.005), d) : x, tA = -21.99, tB = -16.99, pA = 209.9, pB = 350.1;
  const h1 = w(-234.7, 1), v1 = w(135.1, 1), h2 = w(-212.5, 1), v2 = w(-46.6, 1), h3 = w(-255.8, 1), v3 = w(-24.1, 1), h4 = w(-4.44, 2), v4 = w(-54.7, 1), TA = tA + K0, TB = tB + K0;
  const hA = h2 - h1, vA = v2 - v1, hB = h3 + h4, vB = v3 + v4, s = (h, v, T) => h / T / v * 1000, cu = (pB - pA) / (tB - tA);
  return {
    ctx: { h1, v1, h2, v2, h3, v3, h4, v4, r: !!r },
    enunciado: L`En un satélite helado la presión es tan grande que hay dos puntos triples: A (líquido L, hielo Ih y hielo III), a ${n(pA)} MPa y ${n(tA)} °C; y B (líquido L, hielo III y hielo V), a ${n(pB)} MPa y ${n(tB)} °C. Se han medido, en kJ/kg y cm³/kg, en A: L→Ih, $\Delta h=${nt(h1)}$ y $\Delta v=${nt(v1)}$; L→III, $${nt(h2)}$ y $${nt(v2)}$. En B: L→III, $${nt(h3)}$ y $${nt(v3)}$; III→V, $${nt(h4)}$ y $${nt(v4)}$. Completa Ih→III en A y L→V en B, halla las pendientes $dp/dT$ de las seis líneas y di cómo se curva la línea L-III entre A y B.`,
    datos: [dato('T_A', TA, 'K', 'Triple A'), dato('T_B', TB, 'K', 'Triple B'), dato(L`\Delta h_{L\to Ih}`, h1, 'kJ/kg', 'En A'), dato(L`\Delta v_{L\to Ih}`, v1, 'cm³/kg', 'En A'), dato(L`\Delta h_{L\to III}^A`, h2, 'kJ/kg', 'En A'), dato(L`\Delta v_{L\to III}^A`, v2, 'cm³/kg', 'En A'), dato(L`\Delta h_{L\to III}^B`, h3, 'kJ/kg', 'En B'), dato(L`\Delta v_{L\to III}^B`, v3, 'cm³/kg', 'En B'), dato(L`\Delta h_{III\to V}`, h4, 'kJ/kg', 'En B'), dato(L`\Delta v_{III\to V}`, v4, 'cm³/kg', 'En B')],
    pasos: [
      P('hA', 'Entalpía de Ih → III en A', L`\Delta h_{Ih\to III}`, 'kJ/kg', hA, { abs: 0.3 }, L`\Delta h_{Ih\to III}=\Delta h_{L\to III}-\Delta h_{L\to Ih}`, 'De Ih a III pasando por el líquido: el primer tramo se recorre al revés.', 'Resta con cuidado: los dos datos son negativos.',
        [[L`\Delta h_{Ih\to III}=\Delta h_{L\to III}+\Delta h_{L\to Ih}`, 'Al recorrer L→Ih al revés cambia de signo.'], [L`\Delta h_{Ih\to III}=\Delta h_{L\to Ih}-\Delta h_{L\to III}`, 'Eso es III → Ih.']], [[h1 + h2, 'Has sumado: el primer tramo va al revés.'], [-hA, 'Ese es el cambio de III a Ih.']]),
      P('vA', 'Volumen de Ih → III en A', L`\Delta v_{Ih\to III}`, 'cm³/kg', vA, { abs: 0.6 }, L`\Delta v_{Ih\to III}=\Delta v_{L\to III}-\Delta v_{L\to Ih}`, 'El volumen también es función de estado.', 'El hielo Ih es el que flota: el III es mucho más compacto.',
        [[L`\Delta v_{Ih\to III}=\Delta v_{L\to III}+\Delta v_{L\to Ih}`, 'El primer tramo va al revés.'], [L`\Delta v_{Ih\to III}=|\Delta v_{L\to III}|-|\Delta v_{L\to Ih}|`, 'Los signos cuentan.']], [[v1 + v2, 'Has sumado en vez de restar.'], [Math.abs(v2) - Math.abs(v1), 'Has quitado los signos.']]),
      P('hB', 'Entalpía de L → V en B', L`\Delta h_{L\to V}`, 'kJ/kg', hB, { abs: 0.4 }, L`\Delta h_{L\to V}=\Delta h_{L\to III}+\Delta h_{III\to V}`, 'Aquí los dos tramos van en el mismo sentido.', 'Suma.',
        [[L`\Delta h_{L\to V}=\Delta h_{L\to III}-\Delta h_{III\to V}`, 'Los dos tramos van en el sentido del recorrido: se suman.'], [L`\Delta h_{L\to V}=\Delta h_{III\to V}`, 'Falta solidificar primero.']], [[h3 - h4, 'Los dos tramos van en el mismo sentido: se suman.']]),
      P('vB', 'Volumen de L → V en B', L`\Delta v_{L\to V}`, 'cm³/kg', vB, { abs: 0.5 }, L`\Delta v_{L\to V}=\Delta v_{L\to III}+\Delta v_{III\to V}`, 'Igual que la entalpía.', 'Suma.',
        [[L`\Delta v_{L\to V}=\Delta v_{III\to V}-\Delta v_{L\to III}`, 'Se suman.'], [L`\Delta v_{L\to V}=\Delta v_{L\to III}`, 'Falta el segundo tramo.']], [[v4 - v3, 'Has restado los tramos.']]),
      P('a1', 'Pendiente de L-Ih en A', L`\left.\frac{dp}{dT}\right|_{L\text{-}Ih}`, 'MPa/K', s(h1, v1, TA), 0.015, L`\frac{dp}{dT}=\frac{\Delta h}{T_A\,\Delta v}`, L`Clapeyron, con $\Delta h$ y $\Delta v$ en el mismo sentido.`, 'kJ entre cm³ son 1000 MPa.',
        [[L`\frac{dp}{dT}=\frac{\Delta h}{\Delta v}`, 'Falta dividir por la temperatura.'], [L`\frac{dp}{dT}=\frac{T_A\,\Delta v}{\Delta h}`, 'Al revés.']], [[h1 / tA / v1 * 1000, 'Has usado grados Celsius.']]),
      P('a2', 'Pendiente de L-III en A', L`\left.\frac{dp}{dT}\right|_{L\text{-}III}^A`, 'MPa/K', s(h2, v2, TA), 0.015, L`\frac{dp}{dT}=\frac{\Delta h}{T_A\,\Delta v}`, 'Los dos incrementos son negativos: el cociente es positivo.', 'El hielo III se hunde.',
        [[L`\frac{dp}{dT}=-\frac{|\Delta h|}{T_A\,|\Delta v|}`, 'Menos entre menos da más.'], [L`\frac{dp}{dT}=\frac{\Delta h}{T_B\,\Delta v}`, 'Es la temperatura del punto A.']], []),
      P('a3', 'Pendiente de Ih-III en A', L`\left.\frac{dp}{dT}\right|_{Ih\text{-}III}`, 'MPa/K', s(hA, vA, TA), 0.03, L`\frac{dp}{dT}=\frac{\Delta h_{Ih\to III}}{T_A\,\Delta v_{Ih\to III}}`, 'Clapeyron vale también entre dos sólidos.', 'Casi horizontal y negativa.',
        [[L`\frac{dp}{dT}=\left.\frac{dp}{dT}\right|_{L\text{-}III}-\left.\frac{dp}{dT}\right|_{L\text{-}Ih}`, 'Se restan entalpías y volúmenes, no pendientes.'], [L`\frac{dp}{dT}=\frac{\Delta h}{R\,T_A^2}`, 'No hay ningún gas.']], [[s(h2, v2, TA) - s(h1, v1, TA), 'Las pendientes no se restan: se restan Δh y Δv por separado.']]),
      P('b1', 'Pendiente de L-III en B', L`\left.\frac{dp}{dT}\right|_{L\text{-}III}^B`, 'MPa/K', s(h3, v3, TB), 0.015, L`\frac{dp}{dT}=\frac{\Delta h}{T_B\,\Delta v}`, 'La misma línea que antes, en su otro extremo.', 'Más empinada que en A.',
        [[L`\frac{dp}{dT}=\left.\frac{dp}{dT}\right|_{L\text{-}III}^A`, 'La línea no es recta: Δv ha bajado a la mitad.'], [L`\frac{dp}{dT}=\frac{\Delta v}{T_B\,\Delta h}`, 'Cociente invertido.']], [[s(h2, v2, TA), 'Esa es la pendiente en A.']]),
      P('b2', 'Pendiente de L-V en B', L`\left.\frac{dp}{dT}\right|_{L\text{-}V}`, 'MPa/K', s(hB, vB, TB), 0.02, L`\frac{dp}{dT}=\frac{\Delta h_{L\to V}}{T_B\,\Delta v_{L\to V}}`, 'Con los dos valores que acabas de sumar.', 'Positiva.',
        [[L`\frac{dp}{dT}=\frac{\Delta h_{III\to V}}{T_B\,\Delta v_{III\to V}}`, 'Esa es la línea entre los dos hielos.'], [L`\frac{dp}{dT}=\left.\frac{dp}{dT}\right|_{L\text{-}III}+\left.\frac{dp}{dT}\right|_{III\text{-}V}`, 'Las pendientes no se suman.']], [[s(h3, v3, TB) + s(h4, v4, TB), 'Has sumado pendientes; se suman Δh y Δv.']]),
      P('b3', 'Pendiente de III-V en B', L`\left.\frac{dp}{dT}\right|_{III\text{-}V}`, 'MPa/K', s(h4, v4, TB), 0.02, L`\frac{dp}{dT}=\frac{\Delta h_{III\to V}}{T_B\,\Delta v_{III\to V}}`, 'Muy poco calor y mucho cambio de volumen.', 'Casi horizontal.',
        [[L`\frac{dp}{dT}=\frac{\Delta h_{L\to V}}{T_B\,\Delta v_{III\to V}}`, 'Numerador y denominador deben ser de la misma transición.'], [L`\frac{dp}{dT}=\frac{\Delta h_{III\to V}\,\Delta v_{III\to V}}{T_B}`, 'El volumen va dividiendo.']], []),
      P('cu', 'Pendiente de la cuerda que une A con B', L`\frac{p_B-p_A}{T_B-T_A}`, 'MPa/K', cu, 0.01, L`\frac{p_B-p_A}{T_B-T_A}`, 'Es la pendiente media de la línea L-III: sirve de comprobación.', 'Una diferencia de 5 K vale lo mismo en °C.',
        [[L`\frac{p_B}{T_B}-\frac{p_A}{T_A}`, 'No es una resta de cocientes.'], [L`\frac12\left(\left.\frac{dp}{dT}\right|^A+\left.\frac{dp}{dT}\right|^B\right)`, 'Se parece, pero no es la cuerda: la cuerda sale de los dos puntos.']], [])],
    cierre: L`La pendiente de L-III pasa de ${n(s(h2, v2, TA), 3)} en A a ${n(s(h3, v3, TB), 3)} MPa/K en B, y la cuerda, ${n(cu, 3)}, queda en medio: cuadra. La pendiente crece, así que la línea se curva hacia arriba y va por debajo de la cuerda. La hoja la llama «cóncava»; para evitar líos, escribe «la pendiente aumenta» y dibújala. El hielo III toca los dos triples, encajado entre Ih y V a la izquierda del líquido.`,
  };
}),

B('deposito-rigido-enfria', ['rigido', 'titulo', 'calentar-isobaro'], 'Un depósito de vapor que se enfría', 2, 'PL5, cuestión C3 (Te toca 3.12)', 'botella', r => {
  const pa = r ? entre(r, 8, 28, 1) : 15, pb = r ? Math.max(2, Math.round(pa * entre(r, 0.4, 0.75, 0.05))) : 10, V = r ? entre(r, 2, 20, 1) : 12;
  let a = { t: 198.3, vv: 0.1318, uv: 2594.5, sv: 6.4448 }, b = { t: 179.9, vl: 0.0011273, vv: 0.1944, ul: 761.68, uv: 2583.6, sl: 2.1387, sv: 6.5863 };
  if (r) { const A = F.satP('Agua', pa * 1e5), S = F.satP('Agua', pb * 1e5); a = { t: dec(A.T - K0, 1), vv: redondea(A.vv, 4), uv: dec(A.uv, 1), sv: dec(A.sv, 4) }; b = { t: dec(S.T - K0, 1), vl: redondea(S.vl, 5), vv: redondea(S.vv, 4), ul: dec(S.ul, 1), uv: dec(S.uv, 1), sl: dec(S.sl, 4), sv: dec(S.sv, 4) }; }
  const m = V / a.vv, x = (a.vv - b.vl) / (b.vv - b.vl), u2 = b.ul + x * (b.uv - b.ul), q = u2 - a.uv, s2 = b.sl + x * (b.sv - b.sl), qa = 0.717 * (a.t + K0) * (pb / pa - 1), hm = x;
  return {
    ctx: { pa, pb, V, a, b },
    enunciado: L`Un depósito rígido de ${n(V)} m³ contiene vapor de agua saturado seco a ${n(pa)} bar (${n(a.t)} °C). Se enfría hasta ${n(pb)} bar. A ${n(pa)} bar: $v_V=${nt(a.vv)}$ m³/kg, $u_V=${nt(a.uv, 5)}$ kJ/kg, $s_V=${nt(a.sv, 5)}$ kJ/(kg K). A ${n(pb)} bar (${n(b.t)} °C): $v_L=${nt(b.vl, 5)}$ y $v_V=${nt(b.vv)}$; $u_L=${nt(b.ul, 5)}$ y $u_V=${nt(b.uv, 5)}$; $s_L=${nt(b.sl, 5)}$ y $s_V=${nt(b.sv, 5)}$. Halla la masa, el estado final, el calor por kilogramo y en total, y la variación de entropía. Compara con el calor por kilogramo que cedería aire ($c_v=0{,}717$ kJ/(kg K)) entre las mismas presiones.`,
    datos: [dato('V', V, 'm³', 'Volumen'), dato('p_1', pa, 'bar', 'Presión inicial'), dato('p_2', pb, 'bar', 'Presión final'), dato('v_1', a.vv, 'm³/kg', 'Volumen específico inicial'), dato('u_1', a.uv, 'kJ/kg', 'Energía interna inicial'), dato('s_1', a.sv, 'kJ/(kg K)', 'Entropía inicial'), dato('T_1', dec(a.t + K0, 2), 'K', 'Temperatura inicial')],
    pasos: [
      P('m', 'Masa de agua', 'm', 'kg', m, 0.01, L`m=\frac V{v_V(p_1)}`, 'Al principio todo es vapor saturado.', 'Volumen entre volumen específico.',
        [[L`m=\frac V{v_V(p_2)}`, 'Esa es la fila final.'], [L`m=V\,v_V(p_1)`, 'Al revés.']], [[V / b.vv, 'Has usado la fila final.']]),
      P('x2', 'Título final', 'x_2', '-', x, 0.012, L`x_2=\frac{v_1-v_L}{v_V-v_L}`, L`Depósito cerrado y rígido: $v_2=v_1$. Como queda entre los dos de la segunda fila, hay mezcla.`, L`La fila de ${nt(pb)} bar con el $v$ de antes.`,
        [[L`x_2=1`, 'Al enfriarse a volumen fijo, parte condensa.'], [L`x_2=\frac{p_2}{p_1}`, 'Eso vale para la temperatura de un gas ideal, no para el título.']], [[pb / pa, 'El título no es un cociente de presiones.'], [1 - x, 'Esa es la parte condensada.']]),
      P('u2', 'Energía interna final', 'u_2', 'kJ/kg', u2, 0.008, L`u_2=u_L+x_2\,(u_V-u_L)`, 'Regla de mezcla en la fila final.', 'El mismo título sirve para u, h y s.',
        [[L`u_2=x_2\,u_V`, 'Falta la parte del líquido.'], [L`u_2=u_V`, 'Eso sería si no condensara nada.']], [[x * b.uv, 'Has olvidado la energía del líquido.'], [b.uv, 'Has supuesto que sigue siendo todo vapor.']]),
      P('q', 'Calor por kilogramo', 'q', 'kJ/kg', q, 0.02, L`q=u_2-u_1`, 'Paredes rígidas: no hay trabajo. Sale negativo porque lo cede.', 'Va con u, no con h.',
        [[L`q=h_2-h_1`, 'Las paredes no se mueven: no hay trabajo que incluir.'], [L`q=c_v\,(T_2-T_1)`, 'Ignora la condensación, que es casi todo.']], [[0.717 * (b.t - a.t), 'Has tratado el vapor como aire.']]),
      P('Q', 'Calor total', 'Q', 'MJ', m * q / 1000, 0.025, L`Q=m\,q`, 'Todo el depósito.', 'De kJ a MJ.',
        [[L`Q=V\,q`, 'Es la masa la que multiplica.'], [L`Q=\frac{m\,q}{x_2}`, 'q ya es por kilogramo de mezcla.']], [[V * q / 1000, 'Has multiplicado por el volumen.']]),
      P('ds', 'Variación de entropía por kilogramo', L`\Delta s`, 'kJ/(kg K)', s2 - a.sv, 0.015, L`\Delta s=s_L+x_2\,(s_V-s_L)-s_1`, 'Misma regla de mezcla.', 'Baja: está cediendo calor.',
        [[L`\Delta s=\frac{q}{T_1}`, 'La temperatura cambia durante el proceso.'], [L`\Delta s=0`, 'Rígido no es adiabático.']], [[q / (a.t + K0), 'La temperatura no es constante: no vale q/T.'], [s2, 'Falta restar la entropía inicial.']]),
      P('qa', 'Calor por kilogramo si fuera aire', 'q_{aire}', 'kJ/kg', qa, 0.02, L`q_{aire}=c_v\,T_1\left(\frac{p_2}{p_1}-1\right)`, L`Gas ideal a volumen constante: $T_2=T_1\,p_2/p_1$.`, 'Temperatura en kelvin.',
        [[L`q_{aire}=c_p\,T_1\left(\frac{p_2}{p_1}-1\right)`, 'A volumen constante es c_v.'], [L`q_{aire}=c_v\,(T_{sat,2}-T_1)`, 'El aire no sigue la curva de saturación del agua.']], [[0.717 * a.t * (pb / pa - 1), 'Has usado grados Celsius.'], [1.004 * (a.t + K0) * (pb / pa - 1), 'A volumen constante es c_v, no c_p.']])],
    cierre: L`Ha condensado el ${n(100 * (1 - x), 3)} % de la masa. El agua cede ${n(q / qa, 2)} veces más calor por kilogramo que el aire: la diferencia es el calor latente. La entropía del agua baja porque cede calor; la del entorno sube más.`,
  };
}),
B('titulo-basico', ['titulo', 'mollier'], 'Vapor húmedo: todas las propiedades desde el título', 1, 'PL5 (Te toca 1.11) y ficha T11.4 c)', 'tabla', r => {
  const f = 'Agua', nom = NOMBRE[f], x = r ? entre(r, 0.1, 0.95, 0.01) : 0.82;
  let s = { p: 1, vl: 0.001043, vv: 1.694, hl: 417.5, hv: 2675.5, sl: 1.303, sv: 7.359 };
  if (r) { const p = entre(r, 1, 30, 1), o = F.satP(f, p * 1e5); s = { p, vl: redondea(o.vl, 4), vv: redondea(o.vv, 4), hl: dec(o.hl, 1), hv: dec(o.hv, 1), sl: dec(o.sl, 3), sv: dec(o.sv, 3) }; }
  const v = s.vl + x * (s.vv - s.vl), h = s.hl + x * (s.hv - s.hl), S = s.sl + x * (s.sv - s.sl), u = h - 100 * s.p * v, fv = 100 * x * s.vv / v;
  return {
    enunciado: L`Tienes ${nom} a ${n(s.p)} bar con título ${n(x)}. La tabla da $v_L=${nt(s.vl)}$ y $v_V=${nt(s.vv)}$ m³/kg; $h_L=${nt(s.hl)}$ y $h_V=${nt(s.hv, 5)}$ kJ/kg; $s_L=${nt(s.sl)}$ y $s_V=${nt(s.sv)}$ kJ/(kg K). Halla $v$, $h$, $s$, $u$ y qué parte del volumen es vapor.`,
    datos: [dato('p', s.p, 'bar', 'Presión'), dato('x', x, '-', 'Título'), dato('v_L', s.vl, 'm³/kg', 'Volumen del líquido'), dato('v_V', s.vv, 'm³/kg', 'Volumen del vapor'), dato('h_L', s.hl, 'kJ/kg', 'Entalpía del líquido'), dato('h_V', s.hv, 'kJ/kg', 'Entalpía del vapor'), dato('s_L', s.sl, 'kJ/(kg K)', 'Entropía del líquido'), dato('s_V', s.sv, 'kJ/(kg K)', 'Entropía del vapor')],
    pasos: [
      P('v', 'Volumen específico', 'v', 'm³/kg', v, 0.01, L`v=(1-x)\,v_L+x\,v_V`, 'Media ponderada por masas.', 'El término del líquido casi no se nota.',
        [[L`v=x\,v_L+(1-x)\,v_V`, 'x es la parte de vapor.'], [L`v=\frac{1}{(1-x)/v_L+x/v_V}`, 'Eso promedia densidades; se promedia el volumen por kilogramo.']], [[x * s.vl + (1 - x) * s.vv, 'Has cruzado las fracciones.']]),
      P('h', 'Entalpía específica', 'h', 'kJ/kg', h, 0.005, L`h=h_L+x\,(h_V-h_L)`, 'La misma regla.', 'Parte del líquido y añade la fracción evaporada.',
        [[L`h=h_L+x\,h_V`, 'Es x por el salto, no por la entalpía del vapor.'], [L`h=x\,(h_V-h_L)`, 'Falta la del líquido de partida.']], [[s.hl + x * s.hv, 'Has sumado x veces la del vapor sin restar la del líquido.'], [x * (s.hv - s.hl), 'Falta sumar la del líquido.']]),
      P('s', 'Entropía específica', 's', 'kJ/(kg K)', S, 0.006, L`s=s_L+x\,(s_V-s_L)`, 'Y la misma otra vez.', 'Tercera vez que usas la receta.',
        [[L`s=x\,s_V`, 'Falta el líquido.'], [L`s=\frac hT`, 'Eso no es la entropía: solo vale para saltos a T constante.']], [[x * s.sv, 'Falta la entropía del líquido.'], [(1 - x) * s.sv + x * s.sl, 'Has cruzado las fracciones.']]),
      P('u', 'Energía interna específica', 'u', 'kJ/kg', u, 0.005, L`u=h-p\,v`, 'La tabla no la da: sale de la definición de entalpía.', 'Presión en kPa y el v de la mezcla.',
        [[L`u=h+p\,v`, 'h incluye pv: se resta.'], [L`u=h-p\,v_V`, 'El volumen es el de la mezcla.']], [[h + 100 * s.p * v, 'Has sumado pv.']]),
      P('fv', 'Parte del volumen ocupada por vapor', 'V_V/V', '%', fv, { abs: Math.min(1, (100 - fv) * 0.4 + 0.02) }, L`\frac{V_V}{V}=\frac{x\,v_V}{v}`, 'El título es de masa; el volumen se reparte de otra forma.', 'Volumen del vapor entre volumen total, por kilogramo.',
        [[L`\frac{V_V}{V}=x`, 'Eso es la fracción de masa.'], [L`\frac{V_V}{V}=\frac{v_V}{v_L+v_V}`, 'Supone la misma masa de cada fase.']], [[100 * x, 'Has dado la fracción de masa.']])],
    cierre: L`El ${n(100 * (1 - x), 2)} % de la masa que es líquido ocupa solo el ${n(100 - fv, 2)} % del volumen. Comprueba siempre que cada propiedad cae entre las dos de la tabla.`,
  };
}),

B('interpola-tabla', ['titulo', 'calentar-isobaro'], 'Entre dos filas de la tabla', 1, 'Ficha T07.2', 'tabla', r => {
  const pa = r ? entre(r, 2, 12, 0.5) : 2, pb = pa + 0.5, fr = r ? entre(r, 0.2, 0.8, 0.1) : 0.5, p = dec(pa + fr * 0.5, 3), xi = r ? entre(r, 0.1, 0.9, 0.02) : 0.5;
  let a = { t: 120.2, vl: 0.0010605, vv: 0.8857, hl: 504.7, hv: 2706.7 }, b = { t: 127.4, vl: 0.0010672, vv: 0.7187, hl: 535.37, hv: 2716.9 };
  if (r) [a, b] = [pa, pb].map(q => { const o = F.satP('Agua', q * 1e5); return { t: dec(o.T - K0, 1), vl: dec(o.vl, 7), vv: redondea(o.vv, 4), hl: dec(o.hl, 1), hv: dec(o.hv, 1) }; });
  const I = k => a[k] + fr * (b[k] - a[k]), hL = I('hl'), hV = I('hv'), vL = I('vl'), vV = I('vv'), h = r ? dec(hL + (xi === 0.5 ? 0.52 : xi) * (hV - hL), 1) : 1615.92, x = (h - hL) / (hV - hL), v = vL + x * (vV - vL);
  return {
    ctx: { a, b, pa, pb },
    enunciado: L`Agua a ${n(p, 5)} bar con $h=${nt(h, 6)}$ kJ/kg. La tabla solo trae las filas vecinas; la columna del líquido está multiplicada por mil. ¿En qué región está? Halla su título, su volumen específico y qué parte del volumen es vapor. ${tabla(['p\\,(\\text{bar})', 'T_{sat}\\,(^\\circ\\text{C})', '10^3v_L', 'v_V\\,(\\text{m}^3/\\text{kg})', 'h_L\\,(\\text{kJ/kg})', 'h_V'], [[pa, a], [pb, b]].map(([q, o]) => [q, o.t, dec(o.vl * 1000, 4), o.vv, o.hl, o.hv]))}`,
    datos: [dato('p', p, 'bar', 'Presión'), dato('h', h, 'kJ/kg', 'Entalpía')],
    pasos: [
      P('w', 'Qué fracción del hueco entre filas has avanzado', 'w', '-', fr, 0.01, L`w=\frac{p-p_a}{p_b-p_a}`, 'Interpolación lineal: lo andado entre lo que hay entre las dos filas.', 'Está entre 0 y 1.',
        [[L`w=\frac{p}{p_b}`, 'Se mide desde la primera fila, no desde cero.'], [L`w=\frac{p_b-p}{p_b-p_a}`, 'Eso es lo que falta para la fila de arriba.']], [[p / pb, 'Has medido desde cero en vez de desde la primera fila.']]),
      P('hL', 'Entalpía del líquido saturado a esa presión', 'h_L', 'kJ/kg', hL, { abs: 0.6 }, L`h_L=h_{L,a}+w\,(h_{L,b}-h_{L,a})`, 'La fila de abajo más la parte del salto que toca.', 'La misma fracción sirve para todas las columnas.',
        [[L`h_L=\frac{p}{p_a}\,h_{L,a}`, 'La entalpía no es proporcional a la presión.'], [L`h_L=h_{L,b}+w\,(h_{L,b}-h_{L,a})`, 'Se parte de la primera fila.']], [[a.hl, 'Esa es la primera fila sin interpolar.'], [b.hl, 'Esa es la segunda fila sin interpolar.']]),
      P('hV', 'Entalpía del vapor saturado a esa presión', 'h_V', 'kJ/kg', hV, { abs: 0.8 }, L`h_V=h_{V,a}+w\,(h_{V,b}-h_{V,a})`, 'La misma fracción, otra columna.', 'Apenas cambia entre filas.',
        [[L`h_V=h_L+w\,(h_{V,b}-h_{V,a})`, 'Has empezado en la columna del líquido.'], [L`h_V=h_{V,b}-h_{V,a}`, 'Eso es el salto entre filas.']], []),
      P('x', 'Título', 'x', '-', x, 0.01, L`x=\frac{h-h_L}{h_V-h_L}`, L`$h$ queda entre $h_L$ y $h_V$: es mezcla.`, 'Distancia al líquido entre anchura de la campana.',
        [[L`x=\frac{h}{h_V}`, 'Hay que medir desde el líquido saturado.'], [L`x=\frac{h_V-h}{h_V-h_L}`, 'Esa es la fracción de líquido.']], [[h / hV, 'No has restado la entalpía del líquido.'], ...(r ? [[1 - x, 'Esa es la fracción de líquido.']] : [])]),
      P('v', 'Volumen específico', 'v', 'm³/kg', v, 0.012, L`v=(1-x)\,v_L+x\,v_V`, 'Volúmenes también interpolados.', 'Deshaz el factor mil del líquido.',
        [[L`v=\frac{v_L+v_V}2`, 'Solo con título 0,5.'], [L`v=x\,v_L+(1-x)\,v_V`, 'Fracciones cruzadas.']], [[(1 - x) * vL * 1000 + x * vV, 'No has deshecho el factor 10³ de la columna del líquido.']]),
      P('fv', 'Parte del volumen que es vapor', 'V_V/V', '%', 100 * x * vV / v, { abs: 0.3 }, L`\frac{V_V}V=\frac{x\,v_V}{v}`, 'Reparto de volumen, no de masa.', 'Muy cerca de 100.',
        [[L`\frac{V_V}V=x`, 'Esa es la de masa.'], [L`\frac{V_V}V=\frac{v}{v_V}`, 'Compara la mezcla con vapor puro, no reparte el volumen.']], [[100 * x, 'Has dado la fracción de masa.']])],
    cierre: L`Temperatura: ${n(a.t + fr * (b.t - a.t))} °C, la de saturación. Si el título hubiera salido mayor que 1, tocaría ir a la tabla de vapor sobrecalentado; si negativo, a la de líquido subenfriado.`,
  };
}),

B('presion-ebullicion', ['clapeyron-lv', 'clapeyron'], '¿A qué presión hierve? ¿A qué temperatura?', 1, 'Receta del tema 9; paso repetido en P2 2020, 2021 y 2024', 'hervir', r => {
  const f = r ? elige(r, ['Agua', 'Agua', 'Butano', 'Propano', 'Amoniaco', 'Nitrogeno']) : 'Agua', o = r ? F.satP(f, P0) : null;
  const T0 = r ? dec(o.T, 1) : 373.15, l = r ? Math.round(o.l) : 2257, Rg = r ? dec(F.info(f).R, 1) : 461.5, T1 = r ? dec(T0 + (r() < 0.5 ? -1 : 1) * entre(r, 8, 25, 1) * (f === 'Nitrogeno' ? 0.4 : 1), 1) : 353.15, pb = r ? (T1 < T0 ? entre(r, 1.6, 4, 0.2) : entre(r, 0.4, 0.85, 0.05)) : 0.5;
  const c = l * 1000 / Rg, p1 = 1.01325 * Math.exp(c * (1 / T0 - 1 / T1)), T2 = 1 / (1 / T0 - Math.log(pb / 1.01325) / c), sl = P0 * c / T0 ** 2 / 1000, real = F.satT(f, T1).p / 1e5;
  return {
    enunciado: L`${NOMBRE[f][0].toUpperCase() + NOMBRE[f].slice(1)}: a 1,01325 bar hierve a ${n(T0, 5)} K, con $l=${nt(l)}$ kJ/kg y $R=${nt(Rg)}$ J/(kg K). Con líquido despreciable, vapor ideal y $l$ constante, halla la presión a la que hierve a ${n(T1, 5)} K, la temperatura a la que hierve a ${n(pb)} bar y la pendiente de la curva en el punto normal.`,
    datos: [dato('T_0', T0, 'K', 'Ebullición normal'), dato('p_0', 1.01325, 'bar', 'Presión normal'), dato('l', l, 'kJ/kg', 'Calor latente'), dato('R', Rg, 'J/(kg K)', 'Constante del gas'), dato('T_1', T1, 'K', 'Primera temperatura'), dato('p_2', pb, 'bar', 'Segunda presión')],
    pasos: [
      P('p1', L`Presión a la que hierve a ${n(T1, 5)} K`, 'p_1', 'bar', p1, 0.012, L`p_1=p_0\,e^{\frac lR\left(\frac1{T_0}-\frac1{T_1}\right)}`, 'Clapeyron integrada desde el punto conocido.', L`Primero $l/R$, en kelvin.`,
        [[L`p_1=p_0\,e^{\frac lR\left(\frac1{T_1}-\frac1{T_0}\right)}`, 'Resta invertida: más temperatura daría menos presión.'], [L`p_1=p_0\,\frac{T_1}{T_0}`, 'Eso es un gas encerrado, sin líquido que se evapore.']], [[1.01325 ** 2 / p1, 'Has invertido la resta de inversas.'], [1.01325 * Math.exp(c / 1000 * (1 / T0 - 1 / T1)), 'l estaba en kJ y R en J: el exponente te sale mil veces menor.']]),
      P('T2', L`Temperatura a la que hierve a ${n(pb)} bar`, 'T_2', 'K', T2, { abs: Math.max(0.3, T0 * 0.0012) }, L`\frac1{T_2}=\frac1{T_0}-\frac Rl\,\ln\frac{p_2}{p_0}`, 'La misma ecuación, despejando la temperatura.', 'Se despeja la inversa; no te olvides de invertir al final.',
        [[L`T_2=T_0-\frac Rl\,\ln\frac{p_2}{p_0}`, 'Lo que es lineal en ln p es 1/T, no T.'], [L`\frac1{T_2}=\frac1{T_0}+\frac Rl\,\ln\frac{p_2}{p_0}`, 'Con ese signo, más presión daría menos temperatura.']], [[1 / (1 / T0 + Math.log(pb / 1.01325) / c), 'Signo cambiado delante del logaritmo.'], [T0 * pb / 1.01325, 'No es un gas a volumen constante.']]),
      P('dp', 'Pendiente en el punto normal de ebullición', L`dp/dT`, 'kPa/K', sl, 0.015, L`\frac{dp}{dT}=\frac{l\,p_0}{R\,T_0^2}`, L`Clapeyron con $v_V=RT/p$.`, 'Presión en kPa y l en J.',
        [[L`\frac{dp}{dT}=\frac{l}{R\,T_0^2}`, 'Eso es la pendiente de ln p: falta multiplicar por p.'], [L`\frac{dp}{dT}=\frac{p_0}{T_0}`, 'Eso es un gas a volumen constante.']], [[sl * T0, 'Falta una T: es T al cuadrado.'], [101.325 / T0, 'Eso es un gas a volumen constante, sin evaporación.']])],
    cierre: L`Con las propiedades reales, a ${n(T1, 5)} K la presión de saturación es ${n(real)} bar: el modelo se desvía un ${n(100 * Math.abs(p1 / real - 1), 2)} %. Cuanto más te alejes del punto conocido, peor.`,
  };
}),

B('turbina-vapor', ['turbina', 'mollier', 'titulo'], 'Turbina de vapor ideal y real', 2, 'PL5, guion DMO, ejercicio 3 (rendimiento añadido)', 'tabla', r => {
  let p1 = 80, p2 = 0.2, ta = 520, tb = 560, t = 550, eta = 0.85, A = [3447.7, 6.7871], Z = [3545.3, 6.9072], s = { t: 60.1, hl: 251.4, hlv: 2358.3, sl: 0.832, sv: 7.9085 };
  const go = () => { const w = (t - ta) / (tb - ta), h1 = A[0] + w * (Z[0] - A[0]), s1 = A[1] + w * (Z[1] - A[1]), xs = (s1 - s.sl) / (s.sv - s.sl), hs = s.hl + xs * s.hlv, ws = h1 - hs, h2 = h1 - eta * ws, x2 = (h2 - s.hl) / s.hlv; return { w, h1, s1, xs, hs, ws, h2, x2, s2: s.sl + x2 * (s.sv - s.sl) }; };
  if (r) for (let i = 0; i < 60; i++) {
    p1 = entre(r, 40, 140, 10); p2 = entre(r, 0.05, 0.25, 0.05); ta = entre(r, 440, 540, 20); tb = ta + 40; t = ta + entre(r, 10, 30, 20); eta = entre(r, 0.75, 0.9, 0.01);
    const g = q => { const o = F.vapTp('Agua', q + K0, p1 * 1e5); return [dec(o.h, 1), dec(o.s, 4)]; }; A = g(ta); Z = g(tb); const o = F.satP('Agua', p2 * 1e5); s = { t: dec(o.T - K0, 1), hl: dec(o.hl, 1), hlv: dec(o.l, 1), sl: dec(o.sl, 4), sv: dec(o.sv, 4) };
    if (go().x2 < 0.98) break;
  }
  const k = go(), Ta = (t + K0) * (p2 / p1) ** (0.4 / 1.4), wa = 1.004 * (t + K0 - Ta);
  return {
    ctx: { ta, tb, A, Z },
    enunciado: L`Una turbina adiabática expande vapor de agua desde ${n(p1)} bar y ${n(t)} °C hasta ${n(p2)} bar, con rendimiento isentrópico ${n(eta)}. La tabla de ${n(p1)} bar solo trae ${n(ta)} °C ($h=${nt(A[0], 5)}$ kJ/kg, $s=${nt(A[1], 5)}$ kJ/(kg K)) y ${n(tb)} °C ($h=${nt(Z[0], 5)}$, $s=${nt(Z[1], 5)}$). A ${n(p2)} bar la saturación está a ${n(s.t)} °C, con $h_L=${nt(s.hl)}$, $h_V-h_L=${nt(s.hlv, 5)}$ kJ/kg, $s_L=${nt(s.sl)}$ y $s_V=${nt(s.sv, 5)}$ kJ/(kg K). Halla el estado de entrada, la salida ideal, el trabajo ideal y el real, y el estado real de salida.`,
    datos: [dato('p_1', p1, 'bar', 'Presión de entrada'), dato('T_1', t, '°C', 'Temperatura de entrada'), dato('p_2', p2, 'bar', 'Presión de salida'), dato(L`\eta_s`, eta, '-', 'Rendimiento isentrópico'), dato('h_L', s.hl, 'kJ/kg', 'Líquido saturado a la salida'), dato('h_V-h_L', s.hlv, 'kJ/kg', 'Latente a la salida'), dato('s_L', s.sl, 'kJ/(kg K)', 'Líquido saturado a la salida'), dato('s_V', s.sv, 'kJ/(kg K)', 'Vapor saturado a la salida')],
    pasos: [
      P('h1', 'Entalpía de entrada', 'h_1', 'kJ/kg', k.h1, 0.0015, L`h_1=h_a+\frac{T_1-T_a}{T_b-T_a}\,(h_b-h_a)`, 'Interpolación lineal entre las dos filas.', L`${n(t)} °C está al ${n(100 * k.w)} % del intervalo.`,
        [[L`h_1=\frac{h_a+h_b}2`, 'Solo si la temperatura estuviera justo en medio.'], [L`h_1=h_a\,\frac{T_1}{T_a}`, 'La entalpía de la tabla no es proporcional a T.']], [[(A[0] + Z[0]) / 2, 'Has hecho la media de las dos filas sin mirar dónde cae la temperatura.']]),
      P('s1', 'Entropía de entrada', 's_1', 'kJ/(kg K)', k.s1, 0.0015, L`s_1=s_a+\frac{T_1-T_a}{T_b-T_a}\,(s_b-s_a)`, 'Misma fracción, otra columna.', 'Es la llave de la salida ideal.',
        [[L`s_1=\frac{h_1}{T_1}`, 'Eso no es la entropía del vapor.'], [L`s_1=s_V(p_2)`, 'Es la entropía de entrada, a la presión alta.']], [[(A[1] + Z[1]) / 2, 'Has hecho la media sin mirar dónde cae la temperatura.']]),
      P('xs', 'Título de la salida ideal', 'x_{2s}', '-', k.xs, 0.008, L`x_{2s}=\frac{s_1-s_L}{s_V-s_L}`, L`Ideal: $s_{2s}=s_1$, que queda entre $s_L$ y $s_V$. Sale vapor húmedo.`, 'Regla de la palanca con entropías.',
        [[L`x_{2s}=\frac{h_1-h_L}{h_V-h_L}`, 'Lo que se conserva en la turbina ideal es s, no h.'], [L`x_{2s}=\frac{s_1}{s_V}`, 'Hay que medir desde el líquido saturado.']], [[k.s1 / s.sv, 'No has restado la entropía del líquido.'], [1 - k.xs, 'Esa es la humedad.']]),
      P('hs', 'Entalpía de la salida ideal', 'h_{2s}', 'kJ/kg', k.hs, 0.005, L`h_{2s}=h_L+x_{2s}\,(h_V-h_L)`, 'Regla de mezcla.', 'Con el título que acabas de sacar.',
        [[L`h_{2s}=x_{2s}\,(h_V-h_L)`, 'Falta la del líquido.'], [L`h_{2s}=h_1\,\frac{T_2}{T_1}`, 'Eso es para un gas ideal; aquí el vapor condensa.']], [[k.xs * s.hlv, 'Falta sumar la entalpía del líquido.']]),
      P('ws', 'Trabajo ideal por kilogramo', 'w_s', 'kJ/kg', k.ws, 0.008, L`w_s=h_1-h_{2s}`, 'Turbina adiabática: el trabajo es la caída de entalpía.', 'En Mollier, una distancia vertical.',
        [[L`w_s=h_{2s}-h_1`, 'La turbina da trabajo: positivo.'], [L`w_s=c_p\,(T_1-T_2)`, 'Ignora la condensación.']], []),
      P('w', 'Trabajo real por kilogramo', 'w', 'kJ/kg', eta * k.ws, 0.008, L`w=\eta_s\,w_s`, 'En una turbina el real es menor que el ideal.', 'Se multiplica.',
        [[L`w=\frac{w_s}{\eta_s}`, 'Eso es para un compresor.'], [L`w=\eta_s\,h_1-h_{2s}`, 'El rendimiento va con el salto entero.']], [[k.ws / eta, 'Has dividido: así trabajan los compresores.']]),
      P('h2', 'Entalpía real de salida', 'h_2', 'kJ/kg', k.h2, 0.004, L`h_2=h_1-w`, 'Lo que no se ha convertido en trabajo se queda en el vapor.', 'Mayor que la ideal.',
        [[L`h_2=\eta_s\,h_{2s}`, 'El rendimiento se aplica al salto.'], [L`h_2=h_{2s}-(w_s-w)`, 'La real queda por encima de la ideal, no por debajo.']], [[eta * k.hs, 'Has multiplicado la entalpía por el rendimiento.'], [k.hs, 'Esa es la ideal.']]),
      P('x2', 'Título real de salida', 'x_2', '-', k.x2, 0.006, L`x_2=\frac{h_2-h_L}{h_V-h_L}`, L`Con $h_2$: la entropía real todavía no la conoces.`, 'Tiene que salir mayor que el ideal.',
        [[L`x_2=\frac{s_1-s_L}{s_V-s_L}`, 'Ese es el título ideal.'], [L`x_2=\eta_s\,x_{2s}`, 'La real sale más seca, no más húmeda.']], [[k.xs, 'Has usado la entropía de entrada: ese es el ideal.'], [eta * k.xs, 'El rendimiento no multiplica al título.']]),
      P('s2', 'Entropía real de salida', 's_2', 'kJ/(kg K)', k.s2, 0.004, L`s_2=s_L+x_2\,(s_V-s_L)`, 'Ahora sí, con el título real.', 'Compárala con la de entrada.',
        [[L`s_2=s_1`, 'Eso es la turbina ideal.'], [L`s_2=s_1+\frac{w_s-w}{T_1}`, 'Lo perdido se queda a la temperatura de salida, no a la de entrada.']], [[k.s1, 'Es la de entrada: solo se conserva en la ideal.']])],
    cierre: L`La entropía sube de ${n(k.s1)} a ${n(k.s2)}: la expansión real es posible. Las dos salidas están a ${n(s.t)} °C; la real tiene más vapor, no más temperatura. Con aire en las mismas condiciones saldrían ${n(wa, 3)} kJ/kg ideales y ${n(Ta, 3)} K a la salida: el vapor rinde más porque además condensa.`,
  };
}),

B('acido-cianhidrico', ['ajuste-latente', 'signos'], 'Dos rectas con logaritmo decimal', 2, 'Colección, problema 21', 'triple', r => {
  let As = 11.464, Bs = 1864.8, Al = 9.869, Bl = 1453.06, Rg = 307.58, nom = 'ácido cianhídrico';
  if (r) { [nom, Rg] = elige(r, [['ácido cianhídrico', 307.58], ['benceno', 106.4], ['un disolvente de limpieza', 180.2], ['un monómero', 230.4]]); const T = entre(r, 220, 300, 1); Bl = entre(r, 1200, 2200, 5); Bs = dec(Bl * entre(r, 1.15, 1.32, 0.01), 1); Al = dec(Math.log10(entre(r, 4000, 45000, 500)) + Bl / T, 3); As = dec(Al + (Bs - Bl) / T, 3); }
  const q = Math.LN10, ls = Rg * Bs * q / 1000, lv = Rg * Bl * q / 1000, T3 = (Bs - Bl) / (As - Al), p3 = 10 ** (Al - Bl / T3), Tb = Bl / (Al - Math.log10(P0));
  return {
    enunciado: L`Las presiones de vapor de ${nom} (en Pa, con logaritmo decimal y $T$ en K) son $\log p_S=${nt(As, 5)}-\dfrac{${nt(Bs, 6)}}{T}$ para el sólido y $\log p_L=${nt(Al, 5)}-\dfrac{${nt(Bl, 6)}}{T}$ para el líquido. $R=${nt(Rg, 5)}$ J/(kg K). Halla los calores latentes de sublimación, vaporización y fusión, el punto triple y la temperatura normal de ebullición.`,
    datos: [dato('A_S', As, '-', 'Constante del sólido'), dato('B_S', Bs, 'K', 'Pendiente del sólido'), dato('A_L', Al, '-', 'Constante del líquido'), dato('B_L', Bl, 'K', 'Pendiente del líquido'), dato('R', Rg, 'J/(kg K)', 'Constante del gas')],
    pasos: [
      P('ls', 'Calor latente de sublimación', L`l_{sub}`, 'kJ/kg', ls, 0.008, L`l_{sub}=R\,B_S\ln10`, L`$\ln p=2{,}3026\log p$: la pendiente se multiplica por $\ln10$.`, 'El logaritmo es decimal. Eso lo cambia todo.',
        [[L`l_{sub}=R\,B_S`, 'Falta el ln 10.'], [L`l_{sub}=\frac{R\,B_S}{\ln10}`, 'Se multiplica: ln p es mayor que log p.']], [[ls / q, 'Has tratado el logaritmo decimal como neperiano.'], [ls / q / q, 'Has dividido por 2,3026 en vez de multiplicar.']]),
      P('lv', 'Calor latente de vaporización', L`l_{vap}`, 'kJ/kg', lv, 0.008, L`l_{vap}=R\,B_L\ln10`, 'La misma cuenta con la otra recta.', 'La curva del líquido.',
        [[L`l_{vap}=R\,B_L`, 'Falta el ln 10.'], [L`l_{vap}=R\,B_S\ln10`, 'Esa es la del sólido.']], [[lv / q, 'Falta el ln 10.'], [ls, 'Has repetido la curva del sólido.']]),
      P('lf', 'Calor latente de fusión', L`l_{fus}`, 'kJ/kg', ls - lv, 0.02, L`l_{fus}=l_{sub}-l_{vap}`, 'Los dos caminos de sólido a vapor cuestan lo mismo.', 'Una resta.',
        [[L`l_{fus}=l_{sub}+l_{vap}`, 'El camino largo es la sublimación.'], [L`l_{fus}=R\,(B_S-B_L)`, 'La idea es buena, pero falta el ln 10.']], [[(ls - lv) / q, 'Falta el ln 10.'], [ls + lv, 'Has sumado.']]),
      P('T3', 'Temperatura del punto triple', 'T_3', 'K', T3, 0.003, L`T_3=\frac{B_S-B_L}{A_S-A_L}`, 'Las dos rectas dan la misma presión.', 'La base del logaritmo aquí da igual: afecta igual a los dos miembros.',
        [[L`T_3=\frac{(B_S-B_L)\ln10}{A_S-A_L}`, 'El ln 10 multiplica arriba y abajo: se cancela.'], [L`T_3=\frac{A_S-A_L}{B_S-B_L}`, 'Es la inversa.']], [[T3 * q, 'El ln 10 se cancela en este paso.']]),
      P('p3', 'Presión del punto triple', 'p_3', 'kPa', p3 / 1000, 0.025, L`p_3=10^{\,A_L-B_L/T_3}`, 'Deshaz el logaritmo decimal.', 'Potencia de 10, no exponencial.',
        [[L`p_3=e^{\,A_L-B_L/T_3}`, 'Es base 10.'], [L`p_3=10^{\,A_L}-\frac{B_L}{T_3}`, 'El cociente va en el exponente.']], [[Math.exp(Al - Bl / T3) / 1000, 'Has usado e en vez de 10.']]),
      P('Tb', 'Temperatura normal de ebullición', 'T_b', 'K', Tb, 0.004, L`T_b=\frac{B_L}{A_L-\log(101\,325)}`, 'Hierve cuando la presión de vapor del líquido es la atmosférica.', L`$\log(101\,325)=5{,}006$.`,
        [[L`T_b=\frac{B_S}{A_S-\log(101\,325)}`, 'Lo que hierve es el líquido.'], [L`T_b=\frac{B_L}{A_L-\ln(101\,325)}`, 'Las constantes son para logaritmo decimal.']], [[Bs / (As - Math.log10(P0)), 'Has usado la curva del sólido.']])],
    cierre: L`${n(ls, 5)} = ${n(ls - lv, 4)} + ${n(lv, 5)} kJ/kg. La temperatura normal de ebullición queda por encima de la del triple, como tiene que ser si a 1 atm existe el líquido.`,
  };
}),

B('silla-hielo', ['clapeyron-fusion', 'signos'], 'Una silla sobre el hielo', 2, 'Anexo, problema 75', 'fusion', r => {
  const m = r ? entre(r, 50, 120, 5) : 80, t = r ? -entre(r, 0.5, 5, 0.5) : -2, A2 = r ? entre(r, 0.2, 2, 0.1) : 0.5, vs = 1.0911e-3, vl = 1.0002e-3, lf = 333.4, dv = vl - vs, W = m * 9.81, C = lf * 1000 / dv;
  const dp = C * Math.log((t + K0) / K0), A = W / dp * 1e4, dp2 = W / (A2 * 1e-4), T2 = K0 * Math.exp(dp2 / C) - K0;
  return {
    enunciado: L`Una silla de cuatro patas está sobre una placa de hielo. Silla y persona suman ${n(m)} kg. Con el hielo a ${n(t)} °C, ¿qué área total mínima deben tener las patas para que no se funda? Si el área total fuera de ${n(A2)} cm², ¿a qué temperatura empezaría a fundirse? A 0 °C y 1 atm: $v_s=1{,}0911\cdot10^{-3}$ y $v_l=1{,}0002\cdot10^{-3}$ m³/kg, $l_f=333{,}4$ kJ/kg. $g=9{,}81$ m/s².`,
    datos: [dato('m', m, 'kg', 'Masa'), dato('T', t, '°C', 'Temperatura del hielo'), dato('A_2', A2, 'cm²', 'Área del segundo caso'), dato('v_s', vs, 'm³/kg', 'Volumen del hielo'), dato('v_l', vl, 'm³/kg', 'Volumen del agua'), dato('l_f', lf, 'kJ/kg', 'Latente de fusión')],
    pasos: [
      P('dp', L`Presión de más que funde hielo a ${n(t)} °C`, L`\Delta p`, 'MPa', dp / 1e6, 0.02, L`\Delta p=\frac{l_f}{v_l-v_s}\,\ln\frac{T}{273{,}15}`, 'Curva de fusión con volúmenes y latente constantes.', 'El salto de volumen y el logaritmo son los dos negativos.',
        [[L`\Delta p=\frac{l_f}{v_l+v_s}\,\ln\frac{T}{273{,}15}`, 'Es el salto de volumen: se restan.'], [L`\ln\frac{p}{p_0}=\frac{l_f}R\left(\frac1{273{,}15}-\frac1T\right)`, 'Aquí no hay vapor.']], [[dp / 1e9, 'l está en kJ: faltan mil.']]),
      P('A', 'Área mínima de las patas', 'A', 'cm²', A, 0.025, L`A=\frac{m\,g}{\Delta p}`, 'Con menos área la presión supera la de fusión.', 'Peso en newtons, área en m² y luego a cm².',
        [[L`A=\frac{m}{\Delta p}`, 'Falta la gravedad: la presión es fuerza por área.'], [L`A=\frac{m\,g}{4\,\Delta p}`, 'Se pide el área total de las cuatro patas.']], [[A / 9.81, 'Has usado la masa en vez del peso.'], [A / 4, 'Esa es el área de una pata.']]),
      P('dp2', L`Presión que hacen con ${n(A2)} cm²`, L`\Delta p_2`, 'MPa', dp2 / 1e6, 0.012, L`\Delta p_2=\frac{m\,g}{A_2}`, 'Fuerza entre área, sobre la atmosférica.', L`1 cm² son $10^{-4}$ m².`,
        [[L`\Delta p_2=\frac{m\,g}{4A_2}`, 'El área dada ya es la total.'], [L`\Delta p_2=m\,g\,A_2`, 'Se divide.']], [[dp2 / 4e6, 'El área ya es la de las cuatro patas juntas.']]),
      P('T2', 'Temperatura a la que empieza a fundirse', 'T_2', '°C', T2, { abs: Math.max(0.03, Math.abs(T2) * 0.04) }, L`T_2=273{,}15\,e^{\Delta p_2\,(v_l-v_s)/l_f}`, 'La misma curva despejando la temperatura.', 'Bajo cero, porque el hielo ocupa más que el agua.',
        [[L`T_2=273{,}15\,e^{\Delta p_2\,(v_s-v_l)/l_f}`, 'Saldría por encima de cero: el signo del salto de volumen.'], [L`T_2=273{,}15+\frac{\Delta p_2}{l_f}`, 'Falta el salto de volumen.']], [[-T2, 'Bajo presión el hielo funde antes, no después: signo del salto de volumen.']])],
    cierre: L`Hacen falta patas finísimas para fundir el hielo apretando: ${n(A, 2)} cm² entre las cuatro. Por eso la presión casi nunca explica que resbales.` + (r ? '' : ' El anexo da 271,8 K en el segundo caso porque parte de 273 K; con 273,15 salen 271,98.'),
  };
}),

B('hielo-comprimido', ['clapeyron-fusion', 'clapeyron'], 'Hielo apretado: despacio y de golpe', 3, 'Colección, problema 20', 'fusion', r => {
  const d = r ? entre(r, 1, 8, 0.4) : 3, T0 = 273, T1 = T0 - d, lF = 334.4, dv = 1 / 1000 - 1 / 910, al = 1.52e-4, chi = 1.195e-10, cp = 2090, N = lF * 1000 / dv, M = cp * 910 / al;
  const piso = P0 + N * Math.log(T1 / T0), T = Math.exp((M * Math.log(T1) - N * Math.log(T0)) / (M - N)), pad = P0 + M * Math.log(T / T1);
  return {
    enunciado: L`Hielo a 1 atm: $\rho_L=1000$ y $\rho_H=910$ kg/m³, $c_{p,H}=2090$ J/(kg K), $\alpha=1{,}52\cdot10^{-4}$ K⁻¹, $\chi_T=1{,}195\cdot10^{-10}$ Pa⁻¹, $l_F=334{,}4$ kJ/kg; funde a 273 K. Halla la pendiente de la curva de fusión a 1 atm y la pendiente $p(T)$ al calentar hielo a volumen constante. Un trozo a −${n(d)} °C se comprime isotérmicamente: ¿a qué presión empieza a fundir? ¿Y a qué temperatura y presión si la compresión es adiabática y reversible?`,
    datos: [dato('T_1', T1, 'K', 'Temperatura inicial del hielo'), dato('T_0', T0, 'K', 'Fusión a 1 atm'), dato(L`\rho_L`, 1000, 'kg/m³', 'Densidad del agua'), dato(L`\rho_H`, 910, 'kg/m³', 'Densidad del hielo'), dato('l_F', lF, 'kJ/kg', 'Latente de fusión'), dato('c_{p,H}', cp, 'J/(kg K)', 'Calor específico del hielo'), dato(L`\alpha`, al, '1/K', 'Dilatación'), dato(L`\chi_T`, chi, '1/Pa', 'Compresibilidad')],
    pasos: [
      P('pf', 'Pendiente de la curva de fusión a 1 atm', L`dp/dT`, 'MPa/K', N / T0 / 1e6, 0.015, L`\frac{dp}{dT}=\frac{l_F}{T_0\,(v_L-v_H)}`, 'Clapeyron exacta, con los dos volúmenes condensados.', 'Sale negativa y enorme.',
        [[L`\frac{dp}{dT}=\frac{l_F}{T_0\,(v_H-v_L)}`, 'Al fundir el final es el líquido: sale negativa.'], [L`\frac{dp}{dT}=\frac{l_F\,p}{R\,T_0^2}`, 'No hay vapor.']], [[N / 1e6, 'Falta dividir por la temperatura.'], [-N / T0 / 1e6, 'Final menos inicial: líquido menos hielo.']]),
      P('piv', 'Pendiente al calentar hielo a volumen constante', L`(\partial p/\partial T)_v`, 'MPa/K', al / chi / 1e6, 0.012, L`\left(\frac{\partial p}{\partial T}\right)_v=\frac{\alpha}{\chi_T}`, L`Una sola fase: $dv/v=\alpha\,dT-\chi_T\,dp=0$.`, 'Aquí no se funde nada.',
        [[L`\left(\frac{\partial p}{\partial T}\right)_v=\frac{\chi_T}{\alpha}`, 'Al revés.'], [L`\left(\frac{\partial p}{\partial T}\right)_v=-\frac{\alpha}{\chi_T}`, 'Calentar a volumen fijo sube la presión.']], []),
      P('piso', 'Presión de fusión en la compresión isoterma', L`p_{iso}`, 'MPa', piso / 1e6, 0.015, L`p_{iso}=p_0+\frac{l_F}{v_L-v_H}\,\ln\frac{T_1}{T_0}`, 'Subes en vertical hasta la curva de fusión.', 'Producto de dos negativos.',
        [[L`p_{iso}=p_0+\frac{l_F}{v_L-v_H}\,\ln\frac{T_0}{T_1}`, 'Saldría negativa.'], [L`p_{iso}=p_0+\frac{\alpha}{\chi_T}\,(T_0-T_1)`, 'Eso es calentar a volumen constante.']], [[(P0 + al / chi * d) / 1e6, 'Has usado la pendiente a volumen constante, no la de fusión.']]),
      P('Tad', 'Temperatura al empezar a fundir, compresión adiabática', L`T_{ad}`, 'K', T, { abs: Math.min(0.25, d * 0.08) }, L`M\ln\frac{T}{T_1}=N\ln\frac T{T_0},\quad M=\frac{c_p}{\alpha v_H},\;N=\frac{l_F}{v_L-v_H}`, 'La isentrópica del hielo corta a la curva de fusión.', L`Despeja $\ln T$; $N$ es negativa.`,
        [[L`T_{ad}=T_1`, 'Comprimir sin dejar salir calor calienta un poco el hielo.'], [L`T_{ad}=T_0`, 'Con presión funde por debajo de 273 K.']], [[T1, 'Eso es la compresión isoterma.'], [T0, 'Esa es la fusión a 1 atm.']]),
      P('pad', 'Presión en ese momento', L`p_{ad}`, 'MPa', pad / 1e6, 0.03, L`p_{ad}=p_0+M\,\ln\frac{T_{ad}}{T_1}`, 'Se evalúa cualquiera de las dos curvas en el corte.', 'No redondees la temperatura: el factor es enorme.',
        [[L`p_{ad}=p_{iso}`, 'El hielo se ha calentado: llega antes a la curva.'], [L`p_{ad}=p_0+\frac1M\,\ln\frac{T_{ad}}{T_1}`, 'M multiplica.']], [[piso / 1e6, 'Es la presión de la compresión isoterma.']])],
    cierre: L`De golpe funde antes (${n(pad / 1e6, 3)} frente a ${n(piso / 1e6, 3)} MPa), porque el hielo se calienta ${n(T - T1, 2)} K por el camino y se acerca él solo a la curva.` + (r ? '' : ' La hoja redondea a 271 K y 29,6 MPa.'),
  };
}),

B('polimero-vacio', ['signos', 'clapeyron-fusion'], 'Un polímero que solidifica con vacío', 2, 'Anexo, problema 66', 'fusion', r => {
  const ta = r ? entre(r, 5, 20, 1) : 10, tb = r ? ta + entre(r, 8, 30, 1) : 27, l = r ? entre(r, 60, 200, 5) : 100, Ta = ta + 273, Tb = tb + 273, p1 = P0 * Ta / Tb, sl = -P0 / Ta;
  return {
    enunciado: L`Un polímero tiene la curva de coexistencia sólido-líquido $p=A/T$, con $A>0$, y funde a ${n(ta)} °C (${n(Ta)} K) a la presión atmosférica (101 325 Pa). Se quiere solidificar a ${n(tb)} °C (${n(Tb)} K). ¿Qué presión hay que aplicar? ¿Cuánto vale la pendiente a ${n(ta)} °C? Si su calor latente es ${n(l)} kJ/kg, ¿cuánto cambia de volumen al fundir?`,
    datos: [dato('T_0', Ta, 'K', 'Fusión a 1 atm'), dato('p_0', P0, 'Pa', 'Presión atmosférica'), dato('T_1', Tb, 'K', 'Temperatura del molde'), dato('l_F', l, 'kJ/kg', 'Latente de fusión')],
    pasos: [
      P('p1', L`Presión para que solidifique a ${n(tb)} °C`, 'p_1', 'kPa', p1 / 1000, 0.006, L`p_1=p_0\,\frac{T_0}{T_1}`, L`$pT=A$ es el mismo en los dos puntos.`, 'Temperaturas en kelvin. Sale menos que la atmosférica.',
        [[L`p_1=p_0\,\frac{T_1}{T_0}`, 'Eso sería p proporcional a T.'], [L`p_1=p_0\,\frac{T_0-273}{T_1-273}`, 'La T de la curva va en kelvin.']], [[P0 / 1000 * Tb / Ta, 'Has invertido el cociente.'], [P0 / 1000 * ta / tb, 'Has usado grados Celsius.']]),
      P('sl', 'Pendiente de la curva en el punto conocido', L`dp/dT`, 'Pa/K', sl, 0.012, L`\frac{dp}{dT}=-\frac{A}{T_0^2}=-\frac{p_0}{T_0}`, L`Derivada de $A/T$.`, 'Negativa.',
        [[L`\frac{dp}{dT}=-\frac{A}{T_0}`, 'Falta un T en el denominador.'], [L`\frac{dp}{dT}=\frac{p_0}{T_0}`, 'Signo: la derivada de 1/T es negativa.']], [[-P0, 'Falta dividir por la temperatura.'], [-sl, 'La derivada de 1/T es negativa.']]),
      P('dv', 'Cambio de volumen al fundir', 'v_L-v_S', 'm³/kg', l * 1000 / (Ta * sl), 0.02, L`v_L-v_S=\frac{l_F}{T_0\,(dp/dT)}=-\frac{l_F}{p_0}`, 'Clapeyron al revés: conocida la pendiente, sale el salto de volumen.', 'El signo te dice si el sólido flota.',
        [[L`v_L-v_S=\frac{l_F}{dp/dT}`, 'Falta la temperatura.'], [L`v_L-v_S=\frac{R\,T_0}{p_0}`, 'No hay ningún vapor.']], [[l / (Ta * sl), 'l está en kJ.']])],
    cierre: L`Negativo: el sólido ocupa más y flota, como el hielo. Con una pendiente tan suave el salto sale disparatado, ${n(Math.abs(l * 1000 / (Ta * sl)), 2)} m³/kg: la curva $p=A/T$ es un ejercicio, no un polímero de verdad.` + (r ? '' : ' El anexo escribe 95 562,5 Pa; con 283 y 300 K salen 95 583.'),
  };
}),

B('silicio-latente', ['ajuste-latente'], 'Silicio fundido: latente a partir del ajuste', 1, 'Test P2 enero 2021, pregunta 3', 'ajuste', r => {
  const B0 = r ? entre(r, 30000, 60000, 1) : 48123, c = r ? entre(r, 0.5, 2.5, 0.1) : 1.3, Rg = r ? elige(r, [296, 148.7, 361.9, 308.2]) : 296, T = r ? entre(r, 1700, 2600, 50) : 2000, l = Rg * (B0 - c * T) / 1000;
  return {
    enunciado: L`La presión de vapor de un metal líquido (Pa, $T$ en K) se ajusta con $\ln p=19{,}93-\dfrac{${nt(B0, 5)}}{T}-${nt(c)}\ln T$, con $R=${nt(Rg)}$ J/(kg K). ¿Cuánto vale su calor latente de vaporización a ${n(T)} K? ¿Y la variación de entropía? ¿Cuánto baja el latente por cada 100 K?`,
    datos: [dato('B', B0, 'K', 'Constante del ajuste'), dato('C', c, '-', 'Coeficiente del logaritmo'), dato('R', Rg, 'J/(kg K)', 'Constante del gas'), dato('T', T, 'K', 'Temperatura')],
    pasos: [
      P('l', L`Calor latente a ${n(T)} K`, 'l', 'MJ/kg', l / 1000, 0.012, L`l=RT^2\,\frac{d\ln p}{dT}=R\,(B-C\,T)`, 'Vapor ideal y líquido despreciable.', 'Deriva los dos términos que llevan T.',
        [[L`l=R\,(B+C\,T)`, 'El término logarítmico resta.'], [L`l=R\,B`, 'Eso es August: has ignorado el logaritmo.']], [[Rg * B0 / 1e6, 'Has ignorado el término del logaritmo.'], [Rg * (B0 + c * T) / 1e6, 'El logaritmo entra restando.']]),
      P('ds', 'Variación de entropía al vaporizar', L`\Delta s`, 'kJ/(kg K)', l / T, 0.015, L`\Delta s=\frac lT`, 'Cambio de fase isotermo.', 'La temperatura a la que se evapora.',
        [[L`\Delta s=l\,T`, 'Se divide.'], [L`\Delta s=\frac{R\,B}{T^2}`, 'Eso es R veces la derivada de ln p, no l/T.']], []),
      P('dl', 'Lo que baja el latente cada 100 K', L`-\Delta l`, 'kJ/kg', Rg * c * 0.1, 0.02, L`-\Delta l=R\,C\,\Delta T`, L`$l$ es una recta de pendiente $-RC$.`, 'Solo cuenta el término lineal.',
        [[L`-\Delta l=R\,B\,\Delta T`, 'B no multiplica a T.'], [L`-\Delta l=C\,\Delta T`, 'Falta R.']], [[c * 0.1, 'Falta la constante del gas.']])],
    cierre: L`${n(l / 1000, 3)} MJ/kg, unas ${n(l / 2257, 2)} veces el del agua, y baja despacio al calentar. La constante 19,93 no pinta nada: al derivar se va.`,
  };
}),

B('august-extendida', ['critico', 'ajuste-latente'], '¿Vale esta ecuación para el agua?', 3, 'P2 enero 2018, cuestión 3 (Te toca 3.4)', 'ajuste', r => {
  const t = r ? entre(r, 20, 300, 5) : 100, A = 9.4858, B1 = -11.2544, c = -7.38, D1 = 1.7624, Tc = 374.14 + K0, T = t + K0, Rg = 461.5, tr = T / Tc, l = Rg * (c * T + 2 * D1 * T ** 3 / Tc ** 2 - B1 * Tc) / 1000, lr = F.satT('Agua', T).l, lc = Rg * Tc * (c + 2 * D1 - B1) / 1000;
  return {
    enunciado: L`Para el agua se propone $\ln p_r=A+\dfrac B{T_r}+C\ln T_r+D\,T_r^2$, con $p_r=p/p_c$, $T_r=T/T_c$, $A=9{,}4858$, $B=-11{,}2544$, $C=-7{,}38$, $D=1{,}7624$, $T_c=374{,}14$ °C y $R=461{,}5$ J/(kg K). ¿Es válida en el punto crítico? ¿Qué calor latente lleva implícito a ${n(t)} °C? ¿Y en el propio punto crítico?`,
    datos: [dato('A', A, '-', 'Coeficiente'), dato('B', B1, '-', 'Coeficiente'), dato('C', c, '-', 'Coeficiente'), dato('D', D1, '-', 'Coeficiente'), dato('T_c', dec(Tc, 2), 'K', 'Temperatura crítica'), dato('T', dec(T, 2), 'K', 'Temperatura'), dato('R', Rg, 'J/(kg K)', 'Constante del vapor')],
    pasos: [
      P('res', L`Valor de $\ln p_r$ en el punto crítico`, L`\ln p_r(1)`, '-', A + B1 + D1, { abs: 0.0004 }, L`\ln p_r(1)=A+B+D`, L`En el crítico $T_r=1$ y $\ln1=0$: el término de $C$ se va.`, 'Debería dar 0. ¿Cuánto se queda de cero?',
        [[L`\ln p_r(1)=A+B+C+D`, 'C multiplica a ln 1 = 0.'], [L`\ln p_r(1)=1`, 'Es la presión reducida la que vale 1; su logaritmo, 0.']], [[A + B1 + c + D1, 'C va con ln 1, que es cero.']]),
      P('tr', L`Temperatura reducida a ${n(t)} °C`, 'T_r', '-', tr, 0.003, L`T_r=\frac T{T_c}`, 'Las dos en kelvin.', 'Suma 273,15 arriba y abajo.',
        [[L`T_r=\frac{t(^\circ\text{C})}{t_c(^\circ\text{C})}`, 'El cociente solo tiene sentido en kelvin.'], [L`T_r=\frac{T_c}T`, 'Invertido.']], [[t / 374.14, 'Has dividido grados Celsius.'], [Tc / T, 'Cociente invertido.']]),
      P('l', L`Calor latente implícito a ${n(t)} °C`, 'l', 'kJ/kg', l, 0.01, L`l=R\,T_c\left(-B+C\,T_r+2D\,T_r^3\right)`, 'Clapeyron con vapor ideal, en variables reducidas.', 'B es negativa: su término suma.',
        [[L`l=R\,T_c\left(B+C\,T_r+2D\,T_r^3\right)`, 'La derivada de B/Tᵣ lleva un menos.'], [L`l=R\,T_c\left(-B+C\,T_r+2D\,T_r\right)`, 'Al multiplicar por Tᵣ² queda Tᵣ³.']], [[-Rg * Tc * B1 / 1000, 'Solo has contado el término de B.'], [Rg * Tc * (-B1 + c * tr + 2 * D1 * tr) / 1000, 'En el último término va Tᵣ al cubo.']]),
      P('lc', 'Calor latente que predice en el crítico', 'l_c', 'kJ/kg', lc, 0.01, L`l_c=R\,T_c\,(-B+C+2D)`, L`La misma expresión con $T_r=1$.`, 'De verdad vale cero. Mira qué dice la ecuación.',
        [[L`l_c=0`, 'Eso es lo que debería dar, no lo que da.'], [L`l_c=R\,T_c\,(A+B+D)`, 'Eso es el valor de la curva, no su derivada.']], [])],
    cierre: L`El residuo es −0,0062, un 0,6 % en $p_c$: pasa por el punto crítico. A ${n(t)} °C da ${n(l)} kJ/kg y las tablas dicen ${n(lr)}` + (t < 200 ? ': se defiende.' : ': ya se le ve la costura.') + L` Pero en el crítico predice ${n(lc)} en vez de cero. Pasa por el punto con mala pendiente, porque las hipótesis de vapor ideal y líquido despreciable allí no valen.`,
  };
}),

B('latente-dos-medidas', ['clapeyron-lv', 'ajuste-latente'], 'Un calor latente sin medir calor', 1, 'PL5, medidas de 2020-21 (Te toca 1.14)', 'ajuste', r => {
  let t1 = 75.5, t2 = 110.5, p1 = 0.42, p2 = 1.53; if (r) { t1 = entre(r, 60, 85, 0.5); t2 = entre(r, 98, 118, 0.5); p1 = dec(F.satT('Agua', t1 + K0).p / 1e5 * entre(r, 0.98, 1.03, 0.01), 2); p2 = dec(F.satT('Agua', t2 + K0).p / 1e5 * entre(r, 0.98, 1.02, 0.01), 2); }
  const Rg = 0.4615, a = 1 / (t1 + K0) - 1 / (t2 + K0), b = Math.log(p2 / p1), l = Rg * b / a, t3 = Math.round((t1 + t2) / 2), p3 = p1 * Math.exp(l / Rg * (1 / (t1 + K0) - 1 / (t3 + K0)));
  return {
    enunciado: L`En una olla con ventana, sensor de presión y termopar se han medido dos puntos de saturación del agua: ${n(t1)} °C a ${n(p1)} bar y ${n(t2)} °C a ${n(p2)} bar (absolutos). Con $R=0{,}4615$ kJ/(kg K), estima el calor latente y la presión de saturación a ${n(t3)} °C.`,
    datos: [dato('T_1', dec(t1 + K0, 2), 'K', 'Primer punto'), dato('p_1', p1, 'bar', 'Primer punto'), dato('T_2', dec(t2 + K0, 2), 'K', 'Segundo punto'), dato('p_2', p2, 'bar', 'Segundo punto'), dato('R', Rg, 'kJ/(kg K)', 'Constante del vapor'), dato('T_3', dec(t3 + K0, 2), 'K', 'Punto intermedio')],
    pasos: [
      P('a', 'Diferencia de inversas de temperatura', L`\Delta(1/T)`, '1/K', a, 0.012, L`\Delta(1/T)=\frac1{T_1}-\frac1{T_2}`, L`Es el eje horizontal de la recta $\ln p$ frente a $1/T$.`, 'En kelvin y con seis decimales por lo menos.',
        [[L`\Delta(1/T)=\frac1{T_1-T_2}`, 'La inversa de una resta no es la resta de inversas.'], [L`\Delta(1/T)=\frac1{t_1}-\frac1{t_2}\ (^\circ\text{C})`, 'Las inversas solo valen con kelvin.']], [[1 / t1 - 1 / t2, 'Has usado grados Celsius.']]),
      P('b', 'Logaritmo del cociente de presiones', L`\Delta\ln p`, '-', b, 0.012, L`\Delta\ln p=\ln\frac{p_2}{p_1}`, 'El eje vertical. Las unidades de presión se cancelan.', 'Neperiano.',
        [[L`\Delta\ln p=\log_{10}\frac{p_2}{p_1}`, 'Neperiano: es el que sale de integrar dp/p.'], [L`\Delta\ln p=\frac{p_2-p_1}{p_1}`, 'Solo vale para cambios muy pequeños.']], [[Math.log10(p2 / p1), 'Has usado el logaritmo decimal.']]),
      P('l', 'Calor latente', 'l', 'kJ/kg', l, 0.02, L`l=R\,\frac{\Delta\ln p}{\Delta(1/T)}`, L`La pendiente de la recta es $-l/R$.`, 'Cociente de lo que ya tienes, por R.',
        [[L`l=\frac{1}{R}\,\frac{\Delta\ln p}{\Delta(1/T)}`, 'R multiplica.'], [L`l=R\,\Delta\ln p\,\Delta(1/T)`, 'Las inversas van dividiendo.']], [[l / Rg / Rg, 'Has dividido por R.'], [l / Rg, 'Falta multiplicar por R.']]),
      P('p3', L`Presión a ${n(t3)} °C`, 'p_3', 'bar', p3, 0.02, L`p_3=p_1\,e^{\frac lR\left(\frac1{T_1}-\frac1{T_3}\right)}`, 'Ahora la recta ya es tuya: úsala en un punto intermedio.', 'Entre las dos medidas.',
        [[L`p_3=p_1+(p_2-p_1)\,\frac{T_3-T_1}{T_2-T_1}`, 'La que es recta es ln p, no p.'], [L`p_3=\frac{p_1+p_2}2`, 'Solo si la curva fuera una recta.']], [[p1 + (p2 - p1) * (t3 - t1) / (t2 - t1), 'Has interpolado en línea recta: la curva se dobla hacia arriba y ahí vale menos.']])],
    cierre: L`La tabla da 2257 kJ/kg a 100 °C: un ${n(100 * Math.abs(l / 2257 - 1), 2)} % de diferencia con solo dos lecturas. A ${n(t3)} °C la tabla dice ${n(F.satT('Agua', t3 + K0).p / 1e5, 3)} bar. El punto de baja presión es el que más error mete: 0,02 bar ahí pesan mucho más que en el otro.`,
  };
}),
];

// ───────────────────────────── LA CAPA DE JUEGO: intuición, voz, mandos ─────────────────────────────
const I = (gancho, apuesta, opciones, revela, ejemplo, puente, sim) => ({ gancho, apuesta, opciones, correcta: 0, revela, ejemplo, puente, simbolos: sim.map(([s, es]) => ({ s, es })) });
const INTUICION = {
'cinco-lineas': I('Un botijo al sol de agosto da el agua más fría que el aire que lo rodea. Sin enchufe y sin hielo.', '¿Quién enfría esa agua?',
  ['La parte que se escapa por el barro y se evapora', 'El barro, que aísla del calor de fuera', 'El frío de la noche, que el barro guarda'],
  'El barro suda. Cada gota que se va al aire arranca energía al agua que se queda, y la que se queda se enfría. Un buen aislante solo retrasaría el calentamiento: nunca te dejaría por debajo del aire.',
  'Si se evapora 1 g de cada 100, el resto pone unos 2400 J. Repartidos entre 99 g son casi 6 grados menos.',
  'Lo que entra menos lo que sale es lo que cambia dentro. Con esa contabilidad se escriben las cinco líneas.',
  [['q', 'el calor que recibe cada kilo que pasa'], ['w', 'el trabajo que cada kilo entrega'], [L`\Delta h`, 'lo que cambia la energía que lleva encima cada kilo, contando el empujón para pasar']]),
fases: I('Metes un vaso de agua en una campana y le vas sacando el aire. El agua rompe a hervir y, sin parar de hervir, se le forma hielo encima.', '¿A qué temperatura está esa agua que burbujea?',
  ['A cero grados, más o menos', 'A cien, como todo lo que hierve', 'A la de la habitación, porque nadie la calienta'],
  'Hervir no es estar caliente: es que el vapor pueda abrirse sitio. Sin aire encima basta muy poca temperatura. Y como al evaporarse se enfría sola, baja hasta helarse. Hay un único punto en que hielo, agua y vapor aguantan juntos.',
  'Para el agua ese punto está a 0,01 °C y 612 Pa: la presión del aire dividida entre 165.',
  'Cada fase que añades te quita un mando. Con una mueves presión y temperatura; con dos, solo una; con tres, ninguna.',
  [['c', 'cuántas sustancias distintas hay'], [L`\varphi`, 'cuántas fases conviven a la vez']]),
'equilibrio-g': I('En un termo perfecto dejas hielo flotando en agua a cero grados. Vuelves al día siguiente y hay el mismo hielo.', '¿Qué han hecho sus moléculas toda la noche?',
  ['Cambiar de bando sin parar, las mismas en cada sentido', 'Nada: a cero grados se quedan quietas', 'Fundirse, pero tan despacio que no se nota'],
  'Cada segundo salen millones del hielo y entran otras tantas. Parece quieto porque los dos caminos cuestan lo mismo. Si uno saliera más barato, todas acabarían en ese lado, por despacio que fuera.',
  'Dos bares con la misma cerveza al mismo precio: hay gente yendo de uno a otro y los dos siguen llenos. Baja uno 10 céntimos y vacía al otro.',
  'Llama precio por kilo a eso que se compara. Conviven cuando el precio es el mismo en los dos lados.',
  [['g_1', 'el precio de estar en la fase 1, por kilo'], ['g_2', 'el precio de estar en la fase 2'], ['T', 'la temperatura, igual en las dos'], ['p', 'la presión, igual en las dos']]),
estabilidad: I('Sacas del congelador una botella de agua que sigue líquida. Le das un golpe en la mesa y se convierte en granizado en dos segundos.', '¿Por qué no se había helado ya?',
  ['Le faltaba un primer cristal por el que empezar', 'El golpe la terminó de enfriar', 'Dentro de la botella hay demasiada presión'],
  'A siete bajo cero el hielo ya sale más barato que el agua, pero hay que empezar por algún sitio. El golpe crea ese primer cristal y el resto se apunta. El golpe calienta, si acaso, y la presión de dentro es la normal.',
  'Una bola en un hoyo pequeño a media ladera: abajo se está mejor, pero necesita un toque para salir.',
  'Gana siempre el precio más bajo. Y una fase sola solo aguanta si, al apretarla, se defiende.',
  [[L`\chi_T`, 'cuánto se deja apretar a temperatura fija'], ['v', 'lo que ocupa cada kilo'], ['p', 'la presión']]),
'primer-orden': I('Esas bolsitas de gel para las manos: líquidas y frías en el bolsillo. Doblas la chapita, se ponen duras y queman.', '¿De dónde sale ese calor?',
  ['Lo llevaban guardado desde que las fundiste', 'De la chapita al doblarse', 'De una reacción con el aire'],
  'Para fundir el gel lo tuviste que hervir en agua. Esa energía no subió su temperatura: se gastó en deshacer el orden del sólido. Al volver a ordenarse la devuelve entera. La bolsa está sellada, así que el aire no pinta nada.',
  'Un kilo de hielo a 0 °C pide 334 kJ para ser agua a 0 °C. Con eso mismo calientas esa agua hasta 80 °C.',
  'El precio no salta, pero el desorden sí: el salto es el calor guardado repartido entre la temperatura.',
  [['g', 'el precio por kilo de estar en una fase'], [L`\Delta s`, 'el salto de desorden por kilo'], ['l', 'la energía que cuesta cambiar de fase un kilo'], ['T', 'la temperatura a la que cambia']]),
clapeyron: I('En el fondo del conducto de un géiser hay agua a 120 grados. Está tan tranquila, sin una burbuja.', '¿Qué le impide hervir?',
  ['El peso del agua que tiene encima', 'Los minerales disueltos', 'Que ahí abajo no hay aire para hacer burbujas'],
  'Para hervir, el vapor tiene que levantar todo lo que hay encima. Con diez metros de agua, cien grados no bastan. Las burbujas son de vapor, no de aire, y los minerales apenas cambian un par de décimas. En cuanto se derrama un poco de arriba, baja la presión y revienta.',
  'Cerca de 100 °C, cada 3,6 kPa de más suben un grado el punto de ebullición. Diez metros de agua son 98 kPa y la cuenta se va endureciendo: unos 20 grados.',
  'Hay un tipo de cambio entre grados y pascales: el calor que cuesta, partido por la temperatura y por lo que se hincha.',
  [[L`\frac{dp}{dT}`, 'los pascales que hay que subir por cada grado'], ['l', 'lo que cuesta cambiar de fase un kilo'], ['T', 'la temperatura del cambio, en kelvin'], ['v_2-v_1', 'lo que se hincha un kilo al cambiar']]),
signos: I('La mantequilla sólida se hunde en mantequilla fundida. El hielo flota en agua. El raro es el hielo.', 'Tienes hielo a punto de fundir y lo aprietas con una prensa. ¿Qué hace?',
  ['Se funde', 'Se pone más duro', 'Nada: solo manda la temperatura'],
  'Apretar favorece a quien ocupa menos sitio. En casi todo ese es el sólido, por eso suena raro. Pero el agua líquida ocupa menos que el hielo, así que la prensa empuja hacia el agua. Con mantequilla pasaría al revés.',
  'Un kilo de hielo son 1,10 litros; fundido, 1 litro justo. Aprieta y gana el litro.',
  'Mira quién ocupa más y ya sabes hacia dónde se inclina la línea. Con vapor de por medio siempre gana el vapor.',
  [['l_{sub}', 'lo que cuesta pasar un kilo de sólido a vapor'], ['l_{fus}', 'lo que cuesta fundirlo'], ['l_{vap}', 'lo que cuesta evaporarlo ya líquido']]),
'clapeyron-lv': I('Campamento a 8000 metros en el Everest. La olla de pasta hierve a borbotones y a la media hora los macarrones siguen duros.', '¿Qué falla?',
  ['El agua hierve sin estar bastante caliente', 'Hierve antes, así que se evapora sin cocer', 'El fuego calienta poco por falta de oxígeno'],
  'Allí arriba hay un tercio del aire que tenemos aquí y el vapor sale con menos esfuerzo: hierve a unos 72 grados. Por más fuego que pongas, de ahí no pasa. Hervir antes no es cocer antes: a la pasta le importa la temperatura.',
  'Cada 300 metros que subes, un grado menos. A 3000 m, unos 90 °C.',
  'Subir unos pocos grados multiplica la presión del vapor. Lo que va recto es el logaritmo de la presión contra la inversa de la temperatura.',
  [['p_0', 'una presión a la que ya sabes que hierve'], ['T_0', 'la temperatura a la que hierve entonces, en kelvin'], ['l', 'lo que cuesta evaporar un kilo'], ['R', 'la constante de ese gas en concreto, por kilo']]),
'clapeyron-fusion': I('Dicen que los patines resbalan porque la cuchilla aprieta el hielo y lo funde. Una persona entera sobre un filo de acero.', '¿Cuánto baja el punto de fusión con ese peso?',
  ['Como medio grado', 'Unos diez grados', 'De sobra para fundir a veinte bajo cero'],
  'Setenta kilos en un centímetro cuadrado son 70 atmósferas y el hielo casi ni se entera. Entre sólido y líquido el volumen cambia tan poco que hacen falta presiones brutales. Patinas porque la superficie del hielo ya es resbaladiza y el roce la calienta.',
  'Un grado menos cuesta 13 MPa: 130 kilos apoyados en una uña.',
  'Aquí no hay vapor que se comprima. La línea sube casi a plomo, y la presión sale del calor de fundir entre lo que cambia el volumen.',
  [['l_F', 'lo que cuesta fundir un kilo'], ['v_L-v_S', 'lo que cambia de volumen un kilo al fundirse'], ['T_0', 'la temperatura a la que funde a la presión conocida'], ['p_0', 'esa presión conocida']]),
'ajuste-latente': I('Nadie mete un calorímetro en silicio fundido a dos mil grados. Para saber cuánto cuesta evaporarlo basta con vigilar la presión de su vapor.', 'Dos líquidos empatan hoy en presión. Los calientas igual: uno la triplica y el otro casi no se mueve. ¿A cuál le cuesta más evaporarse?',
  ['Al que la triplica', 'Al que casi no se mueve', 'A los dos igual: hoy empataban'],
  'Engaña, porque el que se dispara parece el fácil. Es justo al revés: si las moléculas están muy agarradas, poca temperatura de más multiplica las que consiguen soltarse. Si están casi sueltas, calentar cambia poco.',
  'El agua, con 41 kJ por mol, sube un 3,5 % de presión por grado a 100 °C. A algo con la mitad de coste le subiría la mitad.',
  'La cuesta del logaritmo de la presión te chiva el calor. Solo hay que derivar.',
  [['l', 'lo que cuesta evaporar un kilo'], ['R', 'la constante de ese gas, por kilo'], [L`\frac{d\ln p}{dT}`, 'el tanto por uno que sube la presión con cada grado']]),
critico: I('Un tubo de vidrio cerrado con CO₂: abajo líquido, arriba vapor y una raya clarísima entre los dos. Pasas de 31 grados y la raya se borra.', '¿Qué ha pasado con el líquido?',
  ['Que él y su vapor se han vuelto lo mismo', 'Que se ha evaporado entero', 'Que se ha helado y es transparente'],
  'No ha hervido nada. Al calentar, el líquido se hincha y el vapor, cada vez más apretado, se espesa. Llega un punto en que pesan igual y ya no hay frontera. Ni raya, ni burbujas, ni coste por cruzar.',
  'El agua cuesta 2257 kJ/kg a 100 °C, 1400 a 300 °C y cero a 374 °C.',
  'Si las dos fases acaban siendo iguales, sus diferencias se van a cero a la vez.',
  [['T_c', 'la temperatura a la que se borra la frontera'], [L`\Delta v`, 'lo que se hincha al evaporarse'], [L`\Delta s`, 'lo que se desordena'], ['l', 'lo que cuesta evaporar un kilo']]),
'calentar-isobaro': I('Un vaso de papel lleno de agua, puesto encima de una vela. El agua acaba hirviendo y el papel ni se tuesta.', '¿Por qué no arde?',
  ['Porque mientras quede agua no pasa de cien grados', 'Porque está mojado', 'Porque una vela no llega a quemar papel'],
  'El papel arde a más de doscientos y la vela llega de sobra. Pero toda la energía se va en hacer vapor y el agua no se mueve de cien. El papel, pegado a ella, tampoco. Cuando se vaya la última gota, corre.',
  'Llevar un litro de 20 a 100 °C cuesta 335 kJ. Secarlo, casi siete veces más, y sin mover el termómetro.',
  'Compara tu energía por kilo con la del líquido y la del vapor. Si cae en medio, aún hay de los dos.',
  [['y', 'cualquier cosa contada por kilo: volumen, energía, entropía'], ['y_L', 'esa cosa en el líquido a punto de hervir'], ['y_V', 'en el vapor recién hervido']]),
titulo: I('Mira una tetera pitando. Entre el pitorro y la nube blanca hay dos dedos en los que no se ve nada.', '¿Dónde está el vapor?',
  ['En el hueco que parece vacío', 'En la nube blanca', 'En los dos sitios por igual'],
  'El vapor de agua es transparente. Lo blanco son gotitas: agua que ya ha vuelto a ser líquida al enfriarse. En muchas máquinas circula justo eso, vapor con gotas, y hay que saber cuánto hay de cada.',
  'Si de cada 10 kg hay 8 de vapor y 2 de gotas, vas por el 0,8. Y la energía media sale de 8 partes de una y 2 de la otra.',
  'Es la nota media de toda la vida: cada fase pesa según los kilos que pone.',
  [['x', 'la parte de los kilos que ya es vapor'], ['y_L', 'la propiedad por kilo en el líquido'], ['y_V', 'la misma en el vapor']]),
rigido: I('Un mechero transparente. El líquido baja semana a semana y la llama sale igual de alta hasta casi el último día.', '¿Cuándo empieza a caer la presión de dentro?',
  ['Cuando se acaba la última gota de líquido', 'Desde el primer día, poco a poco', 'Al llegar a la mitad'],
  'Mientras haya líquido, repone el vapor que se va y la presión la pone solo la temperatura. Sin líquido ya nadie repone y cae en picado. Por eso el manómetro de una bombona no sirve para saber cuánto queda: hay que pesarla.',
  'En 1 litro de butano a 20 °C caben 5,3 g si todo es vapor y 578 g si todo es líquido. Entre medias, siempre 2,1 bar.',
  'Ni el bote crece ni se escapa nada, así que litros entre kilos no se mueve. Con ese número entras en la tabla a la temperatura nueva.',
  [['v', 'los metros cúbicos que le tocan a cada kilo'], ['V', 'el volumen del recipiente'], ['m', 'los kilos que hay dentro']]),
extraccion: I('Llevas una hora con el camping gas a tope. El cartucho está cubierto de escarcha y la llama, mustia. Es julio.', '¿Qué lo ha congelado?',
  ['El propio líquido, al evaporarse dentro', 'El gas, que ya venía frío', 'La llama, que le roba el calor'],
  'Cada gramo que sale como gas antes ha tenido que evaporarse, y el calor lo ha sacado de lo que tenía más cerca: el líquido y el metal. Si el aire no lo repone a tiempo, el cartucho se hiela y la presión se hunde con él.',
  'Quemar 100 g de butano le quita al cartucho unos 36 kJ. Con eso enfrías casi medio litro de agua 20 grados.',
  'El calor que entra es, ni más ni menos, los kilos evaporados por lo que cuesta cada uno.',
  [['Q', 'el calor que toma el recipiente'], ['m_{L,1}', 'los kilos de líquido antes'], ['m_{L,2}', 'los kilos de líquido después'], ['l', 'lo que cuesta evaporar un kilo']]),
'diagrama-ph': I('Quien arregla cámaras frigoríficas lleva en la furgoneta una hoja con una campana dibujada. Con dos manómetros y dos termómetros pinta encima la máquina entera.', '¿Qué lee después con una regla?',
  ['Cuánta energía entra y sale en cada aparato', 'La longitud que debe tener cada tubo', 'El tiempo que tarda el gas en dar la vuelta'],
  'En ese papel, ir hacia la derecha es ganar energía por kilo y subir es ganar presión. Cada aparato queda como un segmento, y su largo en horizontal es lo que da o lo que gasta. Ni metros ni segundos: kilojulios.',
  'Si el tramo de abajo mide 125 y el de subida se corre 18, por cada 18 que pagas mueves 125.',
  'La raya del compresor se tumba a la derecha porque apretar un gas le mete energía: tanta como sitio ocupe.',
  [['h', 'la energía que lleva encima cada kilo'], ['p', 'la presión'], ['v', 'lo que ocupa cada kilo'], ['s', 'el desorden por kilo, que no cambia si se aprieta bien']]),
'leer-ph': I('Detrás de la nevera hay un tubo que quema y otro que está helado. Por los dos corre exactamente lo mismo.', '¿Cuántas presiones distintas hay en todo el circuito?',
  ['Dos', 'Una sola: es un circuito cerrado', 'Una distinta en cada curva del tubo'],
  'Hay un lado de baja y un lado de alta. El compresor sube de una a otra y la válvula deja caer. En medio, tubo casi libre: la presión no cambia. Que esté cerrado no la iguala, igual que en tu cuerpo la sangre no va a la misma presión en todas partes.',
  'Con R1234yf, 10 °C de un lado piden 4,4 bar y 50 °C del otro, 13 bar. Triplicar y soltar, todo el día.',
  'Dime a qué temperatura hierve y a qué temperatura condensa, y tengo las dos rayas horizontales.',
  [['T_{ev}', 'la temperatura a la que hierve en el lado frío'], ['T_{cond}', 'la temperatura a la que condensa en el lado caliente'], ['p_{sat}', 'la presión a la que hierve justo a esa temperatura']]),
maquina: I('Ola de calor y se te ocurre dejar la nevera abierta para refrescar la cocina.', 'Vuelves a la hora. ¿Cómo está la cocina?',
  ['Más caliente que antes', 'Más fresca', 'Igual: lo que enfría por un lado lo calienta por otro'],
  'La nevera no fabrica frío, lo que hace es mudar calor de dentro a la rejilla de atrás. Dentro, un líquido hierve a muy baja presión y al hervir roba calor. Un compresor aprieta ese vapor hasta que quema. Detrás suelta el calor y vuelve a ser líquido. Una válvula lo deja caer de presión, se enfría de golpe y otra vez dentro. Lo que se muda sale más la luz del compresor: por eso la cocina pierde.',
  'Entran 125 por el frío, 18 por el enchufe y salen 143 por detrás. Con la puerta abierta, la cocina gana 18.',
  'Cada caja se paga con una resta: energía por kilo al salir menos la que traía.',
  [['h_1', 'la energía de cada kilo al entrar en el compresor'], ['h_2', 'al salir de él, caliente y apretado'], ['h_3', 'ya líquido, tras soltar el calor'], ['h_4', 'tras caer por la válvula: la misma que antes de caer']]),
eficiencia: I('La pegatina de un aire acondicionado dice que gasta 1 kW de luz y saca 5 kW de calor de tu casa.', '¿Dónde está el truco?',
  ['No hay: no fabrica nada, solo lo muda de sitio', 'Cuenta como suyo el calor que se va por las ventanas', 'Es publicidad: de 1 no pueden salir 5'],
  'Si convirtiera luz en frío, uno sería el tope. Pero hace de porteador: con un poco de esfuerzo carga mucho calor que ya existía. Todo cuadra, porque a la calle no salen 5 sino 6.',
  'Un kilo de refrigerante recoge 125 kJ dentro y el compresor le mete 20. Sale a poco más de 6 por 1.',
  'Lo que querías, partido por lo que pagas. En verano quieres lo que recoge; en invierno, lo que suelta.',
  [[L`\varepsilon`, 'lo que enfrías por cada unidad que pagas'], [L`\dot Q_a`, 'el calor que se saca de casa cada segundo'], [L`\dot W`, 'lo que chupa el compresor'], [L`\varepsilon_c`, 'lo que calientas por cada unidad que pagas']]),
'sobre-sub': I('A un compresor le entra una cucharadita de líquido con el gas. Se oye un martillazo y la culata ya no sirve.', '¿Qué ha roto el metal?',
  ['Que el líquido no se deja aplastar', 'El choque del líquido frío con el metal caliente', 'Que el líquido disuelve el aceite'],
  'El pistón sube contando con que lo de dentro cede. El gas cede, el líquido no, y algo tiene que partirse. Por eso se deja que el vapor se caliente unos grados de más antes de entrar: garantía de que no queda ni una gota.',
  'Y en el otro extremo, enfriar 10 grados más el líquido antes de la válvula regala unos 15 kJ de frío por kilo sin un vatio extra.',
  'Al caer por la válvula, parte del líquido hierve solo para enfriarse. Cuanto más frío llegue, menos desperdicia.',
  [['x_4', 'la parte que ya se ha evaporado al salir de la válvula'], ['h_3', 'la energía por kilo antes de la válvula'], ['h_L', 'la del líquido a la temperatura fría'], ['h_V', 'la del vapor a esa temperatura']]),
carnot: I('El día que la calle llega a 43 grados, tu aire acondicionado enfría menos que nunca y el contador va más rápido que nunca.', '¿Se ha estropeado?',
  ['No: ahora tiene que subir el calor una cuesta más larga', 'Sí, le falta gas', 'No, pero el motor pierde fuerza con el calor'],
  'El calor no se tira solo a un sitio más caliente. Hay que subirlo, y la altura de la cuesta es la diferencia de temperaturas. Con más desnivel, más esfuerzo por cada paquete. Le pasa a la mejor máquina posible, así que no es avería.',
  'De 10 a 50 °C la mejor del mundo mueve 7 por cada 1. De 10 a 70 °C, menos de 5.',
  'El tope es la temperatura fría partida por el desnivel. Si te sale más, has metido la pata en alguna parte.',
  [['T_f', 'la temperatura del lado frío, en kelvin'], ['T_c', 'la del lado caliente, en kelvin'], [L`\varepsilon`, 'lo que enfrías por cada unidad que pagas']]),
'compresor-real': I('Dos compresores iguales por fuera. El barato gasta más, y el tubo que sale de él quema bastante más.', '¿Dónde acaba la luz que gasta de más?',
  ['Dentro del gas, calentándolo', 'En ruido y vibración', 'En apretar más el gas'],
  'La presión final es la misma: la fija el condensador. Los roces y los remolinos se quedan en el gas como calor. El ruido impresiona, pero se lleva migajas. Y encima ese calor de más luego hay que tirarlo.',
  'Si el perfecto mete 18 kJ por kilo y el tuyo es del 80 %, mete 22,5. Esos 4,5 van en la temperatura de salida.',
  'Lo que habría bastado, partido por lo que has gastado. En un compresor el ideal va arriba.',
  [[L`\eta_s`, 'lo bueno que es el compresor, de 0 a 1'], ['h_{2s}', 'la energía de salida si fuera perfecto'], ['h_2', 'la energía de salida de verdad'], ['h_1', 'la de entrada']]),
'bomba-calor': I('Fuera está helando. En el balcón, una caja sopla aire todavía más frío. Dentro hay 22 grados y ni una resistencia encendida.', '¿De dónde sale casi todo ese calor?',
  ['De la calle helada', 'Del compresor, que se calienta', 'De la electricidad, como en una estufa'],
  'Si metes en el balcón un líquido que hierve a cinco bajo cero, para él una calle a cero grados es un horno. Hierve, se lleva ese calor y lo suelta dentro. La luz solo paga la mudanza. El aire de la caja sale más frío porque ha perdido calor de verdad.',
  'De 6 kW que entran en casa, 5 vienen de la calle y 1 del enchufe. Una estufa te cobraría los 6.',
  'Lo que llega a casa es lo robado fuera más lo pagado.',
  [[L`\dot Q_c`, 'el calor que entra en casa cada segundo'], [L`\dot m`, 'los kilos de refrigerante que pasan cada segundo'], [L`\dot Q_a`, 'el robado a la calle'], [L`\dot W`, 'el que paga el compresor']]),
mollier: I('Una válvula a medio cerrar en una tubería de vapor. Lleva años silbando. No gira nada, no alimenta nada.', 'El vapor sale con la mitad de presión. ¿Cuánta energía se ha dejado?',
  ['Ninguna', 'La mitad', 'La que se oye y poco más'],
  'No hay eje por el que salga trabajo ni sitio por el que escape calor: cada kilo sale con lo que traía. Lo que se ha perdido es la oportunidad. Ese desnivel de presión podía haber movido una turbina y ahora es desorden.',
  'Vapor a 30 bar que cae a 15 por una válvula: cero kJ. Por una turbina, más de 100 por kilo.',
  'Pinta energía hacia arriba y desorden hacia la derecha. La válvula sale en horizontal y la turbina perfecta, a plomo.',
  [['h', 'la energía que lleva encima cada kilo'], ['s', 'su desorden'], ['T', 'la temperatura, que aquí es la cuesta de la línea de presión']]),
turbina: I('Las últimas palas de una turbina de vapor vieja están comidas por el borde, como si alguien les hubiera disparado perdigones.', '¿Quién ha disparado?',
  ['Gotas de agua que nacen dentro del propio vapor', 'Arenilla que trae el agua', 'El óxido, que va soltando escamas'],
  'El vapor se enfría tanto al empujar las palas que una parte vuelve a ser agua. Son gotitas a más de mil por hora contra acero. El agua de central está más limpia que la que bebes, así que arena no hay.',
  'Vapor que entra a 550 °C y sale a 60: de cada 10 kg, uno y medio sale ya como gotas si la turbina fuera perfecta.',
  'De toda la caída posible, ¿qué parte has aprovechado? Aquí lo real va arriba, porque lo real es menos.',
  [[L`\eta_s`, 'la parte de la caída ideal que aprovechas'], ['h_1', 'la energía por kilo al entrar'], ['h_2', 'la que se lleva al salir de verdad'], ['h_{2s}', 'la que se llevaría si fuera perfecta']]),
};
const LEE_F = {
'cinco-lineas': ['Lo que calientas menos lo que te saca es lo que gana cada kilo al cruzar el aparato.', 'El precio por kilo baja al calentar, tanto como desorden tenga, y sube al apretar, tanto como sitio ocupe.', 'El calor de cambiar de fase es la temperatura por el salto de desorden, y también el salto de energía por kilo.'],
fases: ['Los mandos que te quedan libres: sustancias más dos, menos las fases que conviven.'],
'equilibrio-g': ['A esa temperatura y esa presión, un kilo cuesta lo mismo en una fase que en la otra.'],
estabilidad: ['Si le das más sitio, la presión baja; o sea, apretarla cuesta.', 'Si le metes calor, se calienta. Parece poco, pero hay que exigirlo.'],
'primer-orden': ['El precio no salta. El desorden sí: el calor de cambiar de fase partido por la temperatura.', 'El desorden es lo que cae el precio por cada grado; el volumen, lo que sube por cada pascal.'],
clapeyron: ['Los pascales por grado son el salto de desorden entre el salto de volumen: el calor del cambio, partido por la temperatura y por lo que se hincha.'],
signos: ['Ir de sólido a vapor de un tirón cuesta lo mismo que fundir y luego evaporar.', 'Donde se juntan las tres líneas, la del hielo llega más empinada que la del agua.'],
'clapeyron-lv': ['El logaritmo de cuántas veces ha subido la presión es el calor entre la constante del gas, por lo que ha bajado la inversa de la temperatura.', 'La constante de tu gas es la de todos, 8314, repartida entre lo que pesa su molécula.'],
'clapeyron-fusion': ['La presión que hay que añadir es el calor de fundir entre lo que cambia el volumen, por el logaritmo de lo que cambia la temperatura.'],
'ajuste-latente': ['El calor de evaporar es la constante del gas por la temperatura al cuadrado, por la cuesta del logaritmo de la presión.', 'Sin gas ideal: temperatura, por lo que se hincha, por los pascales que sube cada grado.'],
critico: ['Al acercarte a la temperatura crítica, el salto de volumen, el de desorden y el calor se van a cero cogidos de la mano.'],
'calentar-isobaro': ['Si tu valor cae entre el del líquido y el del vapor, tienes mezcla, y la temperatura es la de hervir a esa presión.'],
titulo: ['Kilos de vapor entre kilos totales.', 'La media de las dos fases, cada una con su peso; y del revés, lo que te has alejado del líquido entre la distancia de lado a lado.'],
rigido: ['Volumen entre kilos: si el bote no crece ni pierde, no cambia.', 'Hay mezcla mientras los kilos estén entre los que caben como vapor y los que caben como líquido.', 'El calor son los kilos por lo que sube su energía interna, porque las paredes no se mueven.'],
extraccion: ['El calor que entra es el líquido que ha desaparecido por lo que cuesta evaporar cada kilo.', 'Sale un poco menos de lo que se evapora: una pizca se queda rellenando el hueco del líquido que falta.', 'Lo que queda dentro es lo que había menos lo que se ha llevado cada kilo al salir.'],
'diagrama-ph': ['Si aprietas sin meter desorden, la energía por kilo sube tanto como sitio ocupa el gas.', 'La presión es la de la marca de abajo por diez elevado a la parte de década que has subido con la regla.'],
'leer-ph': ['Abajo manda la temperatura a la que hierve; arriba, la temperatura a la que condensa.', 'La válvula no cambia la energía por kilo; el compresor perfecto no cambia el desorden.'],
maquina: ['Lo que recoge en el frío: la energía con la que sale menos con la que entró.', 'Lo que mete el compresor: la energía de después menos la de antes.', 'Lo que suelta detrás: la energía del gas caliente menos la del líquido que queda.'],
eficiencia: ['Lo que enfrías por lo que pagas: el tramo largo de abajo entre el tramo corto de la subida.', 'Lo que calientas por lo que pagas; siempre uno más que enfriando.'],
'sobre-sub': ['La parte evaporada de golpe: lo que le sobra al líquido para estar frío, entre lo que cuesta evaporar un kilo.'],
carnot: ['Enfriando, el tope es la temperatura fría entre el desnivel. Calentando, la caliente entre el mismo desnivel.'],
'compresor-real': ['Lo que habría gastado el perfecto entre lo que gasta el tuyo.'],
'bomba-calor': ['El calor que entra en casa son los kilos por segundo por lo que suelta cada uno; o lo robado fuera más lo pagado.'],
mollier: ['En ese papel, la cuesta de una línea de presión es la temperatura.', 'La energía interna es la entalpía sin el empujón; el desorden del vapor es el del líquido más el calor de evaporar entre la temperatura.'],
turbina: ['Lo que ha bajado de verdad entre lo que podía haber bajado.'],
};
for (const c of conceptos) { c.intuicion = INTUICION[c.id]; c.formulas.forEach((f, i) => { f.lee = LEE_F[c.id]?.[i]; }); }
const IDEAS = {
'equilibrio-tp': [
  'Un cilindro con hielo y agua, tapado con un pistón suelto y metido en un baño. Fuera mandan la temperatura y la presión, y para ese caso ya hay un marcador hecho: G. Baja hasta que no puede bajar más.',
  'Pasa un gramo de hielo a agua. El precio por kilo no ha cambiado, porque depende solo de T y p. Lo que cambia es cuántos kilos hay a cada precio.',
  'El gramo que aparece en un lado es el que falta en el otro. Con eso pasas de dos incógnitas a una.',
  'En el fondo de un valle, moverte un pelín a izquierda o derecha no te baja. Eso es «la variación es cero».',
  'Podrías mover ese gramo en cualquiera de los dos sentidos. Para que ninguno compense, los precios han de ser iguales.'],
'equilibrio-tv': [
  'Ahora el recipiente es de acero y no cede. Cambia el marcador, que pasa a ser F, y aparece una regla: entre las dos fases tienen que llenar justo ese volumen.',
  'Al mover masa también se reacomodan los volúmenes por kilo. Cada fase paga con su presión, y es la misma en las dos porque se empujan entre sí.',
  'El acero no cede: lo que una fase gana de sitio lo pierde la otra. Diferenciar esa frase te quita de en medio los volúmenes por kilo.',
  'Al colocar todo junto a cada masa aparece la misma pareja, energía más empujón, una vez por fase.',
  'Esa pareja es el precio por kilo de antes. Da igual que el recipiente ceda o no: el equilibrio entre fases es el mismo.'],
'estab-mecanica': [
  'Pregunta tonta y útil: ¿y si media parte se hincha un poco y la otra se encoge lo mismo? Si eso sale más barato, la fase se rompe sola.',
  'Los dos cambios van en sentidos opuestos y a primer orden se anulan. Lo que queda es la curvatura, igual que en un cuenco importa si es hacia arriba o hacia abajo.',
  'Si estabas cómodo, cualquier reparto desigual sale más caro. O sea, el cuenco mira hacia arriba.',
  'La presión es la cuesta de F cambiada de signo. Si la cuesta crece con el volumen, la presión baja.',
  'Dicho en la calle: si aprietas, encoge. Una sustancia que se hinchara al apretarla reventaría sola.'],
'estab-termica': [
  'Dos mitades iguales y bien aisladas. Pasas un julio de una a otra y miras si el desorden total sube o baja.',
  'Si estabas en lo más alto del desorden, cualquier reparto distinto lo baja. En una cima la curva mira hacia abajo.',
  'La temperatura es justo eso: cuánto desorden compras con un julio. En algo frío compras mucho; en algo caliente, poco.',
  'Quieres saber cómo cambia ese precio al añadir energía. Lo que sube la temperatura por cada julio es la inversa de la capacidad calorífica.',
  'Todo es cuadrado salvo un factor. Para que el conjunto sea negativo, ese factor tiene que ser positivo: si calientas, se calienta.'],
'clapeyron-exacta': [
  'Vas por la frontera como por un muro con un pie en cada lado. A cada paso los dos precios siguen empatados, así que cambian lo mismo.',
  'Cada fase cambia de precio a su manera: baja con los grados según su desorden y sube con los pascales según su sitio.',
  'Junta grados a un lado y pascales al otro. La inclinación de la frontera es una carrera entre desorden y espacio.',
  'El desorden no se mide con un aparato; el calor sí. Como todo pasa a temperatura fija, uno es el otro entre T.',
  'Cambia uno por otro y ya tienes algo que se comprueba con un manómetro y un termómetro.'],
'clap-integra-lv': [
  'La versión exacta sirve siempre, pero solo te da la inclinación en un punto. Quieres la curva entera.',
  'Un kilo de agua ocupa un litro; de vapor a 100 °C, casi 1700. Quitar el líquido de la resta es quitar un litro de 1700.',
  'Lejos del punto crítico, el vapor se porta como gas ideal. Eso cambia un volumen que no sabes por una presión y una temperatura.',
  'Presiones con presiones, temperaturas con temperaturas. Como separar la colada antes de meterla.',
  'El calor de evaporar cambia poco en un tramo corto, así que sale fuera. Queda una suma de pasitos: arriba un logaritmo, abajo una inversa.'],
'clap-integra-fusion': [
  'La misma frontera, pero entre sólido y líquido. Aquí no hay vapor: nada de gases ideales.',
  'Te suelen dar densidades. Lo que ocupa un kilo es una entre la densidad: con 1000 y 910 salen 1,000 y 1,099 litros.',
  'Ni el calor ni el salto de volumen notan casi la presión. Salen fuera y solo queda la temperatura a un lado.',
  'Sumar dT entre T da un logaritmo de temperaturas. La presión va tal cual, sin logaritmo: es la gran diferencia con el vapor.',
  'Muchas veces lo que quieres es lo contrario: sé la presión y quiero saber a cuánto funde. Se da la vuelta.'],
'sublimacion-empinada': [
  'De hielo a vapor puedes ir directo o parar en agua. Subir a un tercer piso cuesta lo mismo con o sin descanso en el segundo.',
  'Pon nombre a cada tramo. Agua cerca del triple: 334 de fundir más 2500 de evaporar dan unos 2834.',
  'Las dos líneas acaban en vapor, que ocupa miles de veces más que lo demás. Abajo del todo tienen lo mismo.',
  'Mismo divisor y numerador mayor: más cuesta. Si en tu dibujo la del hielo sale más tumbada, está mal.'],
'l-august': [
  'Tienes una curva medida y buscas calor. El puente es la frontera entre fases, contada con el logaritmo de la presión.',
  'La constante A se va al derivar: solo dice a qué altura está la curva, no cuánta cuesta tiene.',
  'Dos maneras de escribir la misma cuesta. Las T al cuadrado se tachan y queda un número fijo.',
  'El calor repartido entre la temperatura a la que cambia. Con calor fijo, a más temperatura menos desorden ganas.'],
'l-antoine': [
  'La misma jugada con una constante más pegada a la T. Se deriva igual y el cuadrado se queda con ella dentro.',
  'La cuesta de la curva medida tiene que ser la cuesta que manda la física. Las pones frente a frente.',
  'Ahora las temperaturas no se tachan del todo: el calor ya depende de T. Más realista que antes.',
  'Con C negativa, el denominador es más pequeño que T y el cociente pasa de uno, pero se va acercando a uno al calentar. Por eso baja, como en la vida real.'],
'l-logaritmico': [
  'Tres trozos: una constante que desaparece, una inversa y un logaritmo. Cada uno se deriva por separado.',
  'Para pasar de cuesta a calor se multiplica por la constante del gas y por T al cuadrado. Siempre igual.',
  'Ese T al cuadrado se come los denominadores: el primero entero y el segundo a medias.',
  'Queda una recta que baja: por cada grado de más, 385 J menos en cada kilo. A 2000 K son unos 13,5 MJ/kg.'],
'l-metal': [
  'Un metal al fundirse: sólido y líquido a la vez en el crisol. Los precios empatan y siguen empatados al moverte por la frontera.',
  'Lo que se mide en un horno es calor, no desorden. Se cambia uno por otro con la temperatura.',
  'Han medido la frontera y sale una parábola. Su inclinación es inmediata.',
  'Dos expresiones de la misma cuesta. Una T viene de la parábola y otra de la frontera: por eso sale al cuadrado.'],
'l-2025': [
  'La presión está atrapada dentro de un logaritmo raro. Antes de derivar, sácala.',
  'Es una exponencial: se deriva y reaparece ella misma, por la derivada de lo de dentro.',
  'Aquí te dan el salto de volumen escrito. No hay que suponer gas ideal: la forma general lleva directa.',
  'El cuadrado del salto de volumen mata al cuadrado del denominador. Cuando algo encaja así, vas bien.'],
's-amoniaco-2022': [
  'Una exponencial con un cociente dentro. El logaritmo la desnuda.',
  'Derivada de un cociente de toda la vida. Al restar, los términos con D y T se cancelan.',
  'Lo de siempre: cuesta, por constante del gas, por T al cuadrado.',
  'Piden desorden, no calor. Una división más por la temperatura y listo.'],
'l-2018': [
  'Toda curva de vapor muere en el punto crítico. Si allí presión y temperatura valen uno, el logaritmo tiene que valer cero.',
  'Cada término a lo suyo. Trabajar en proporciones, no en grados, evita arrastrar la temperatura crítica.',
  'Las proporciones no saben de kelvin: al volver a grados de verdad aparece la temperatura crítica dividiendo.',
  'Se multiplica y se ordena. Queda un calor que cambia con la temperatura, y puedes comprobar si en el crítico se anula.'],
'l-lineal': [
  'Tiene pinta de monstruo, pero casi todo son constantes. Solo hay dos sitios donde vive la T.',
  'Multiplicas por lo habitual y los denominadores se van. Queda algo muy corto.',
  'Reagrupado se ve lo que alguien supuso: que el calor baja en línea recta al alejarte del triple.',
  'Entre la temperatura. Un trozo cae como una inversa y el otro es fijo.'],
polimero: [
  'La fórmula tiene una constante sin valor y tú un punto que sí conoces. Con uno basta.',
  'La multiplicación presión por temperatura es la misma en cualquier punto. Si sube una, baja la otra en proporción.',
  'Una inversa siempre va cuesta abajo. Quédate con el signo.',
  'Fundir siempre cuesta energía. Si la cuesta es negativa, para que la cuenta salga positiva el volumen tiene que bajar al fundir: el sólido flota.'],
'titulo-media': [
  'Lo que mides desde fuera es el bote entero. Dentro, cada fase ocupa lo suyo y suman.',
  'Por kilo todo se vuelve manejable: da igual que sea un mechero o un camión cisterna.',
  'Dos fracciones que suman uno. Con llamar x a la del vapor, la otra ya está dicha.',
  'Despejado se lee como distancia: cuánto te has separado del líquido, de todo lo que hay hasta el vapor.'],
'q-extraccion': [
  'Una bombona abierta un pelín. Entra calor por la chapa y sale vapor con su energía puesta. Cuenta las dos cosas.',
  'Como la temperatura no cambia, cada kilo vale lo mismo antes y después. Solo cambian los kilos de cada fase.',
  'El acero no se mueve: el hueco que deja el líquido lo rellena vapor. Todo ese paréntesis vale cero y desaparece.',
  'Lo que sale por la válvula es lo que falta dentro, contando líquido y vapor.',
  'Al juntarlo se tachan los términos del vapor y queda una frase: evaporado por lo que cuesta. Ese es el premio de haber ido con cuidado.',
  'No todo lo evaporado sale: una pizca se queda llenando el hueco. En butano a 35 °C, un 1,5 %.'],
'balances-frigo': [
  'Una caja con una entrada, una salida y un enchufe. Tan rápido que no le da tiempo a perder calor: lo que chupa se queda en el gas.',
  'Un serpentín no tiene motor. Lo que pierde el gas al hacerse líquido es lo que notas en la rejilla de atrás.',
  'Un estrechamiento sin motor y casi sin superficie. Ni trabajo ni calor: la energía por kilo sale como entró, aunque se enfríe de golpe.',
  'Otra vez un serpentín, ahora robando. El líquido hierve y se lleva el calor de la comida.',
  'Suma las entradas y mira la salida. Lo que sale por detrás es lo del frío más lo del enchufe: nada se pierde.'],
'eps-c': [
  'En invierno quieres lo que suelta el condensador. Se divide por lo mismo de siempre, el compresor.',
  'Truco de quien ya sabe adónde va: parar a medio camino, en el punto de entrada del compresor.',
  'Un trozo queda idéntico al de abajo y da uno. En el otro, la válvula te deja cambiar el punto 3 por el 4.',
  'Ese segundo trozo ya tiene nombre: lo que enfrías por lo que pagas. El uno de más es la luz, que también calienta.'],
'carnot-frio': [
  'La máquina perfecta no crea desorden: el que se lleva del frío es el que deja en el caliente.',
  'Ninguna energía desaparece. Lo que pagas es la diferencia entre lo que sueltas y lo que recogiste.',
  'Con la primera línea cambias lo que sueltas por lo que recoges y una proporción de temperaturas.',
  'Lo que recoges se tacha. Queda solo temperatura: da igual el gas, la marca y el precio.',
  'Calentando se cobra también la luz, así que es uno más.'],
'eps-real': [
  'El compresor perfecto gastaría menos. Su nota es lo que habría bastado entre lo que ha gastado.',
  'Si saca un 0,8, gasta un 25 % más. Dividir por la nota, no multiplicar.',
  'El frío que recoges no se entera: esos puntos no se han movido. Solo crece lo de abajo.',
  'Calentando no se pierde todo: lo que gastas de más acaba también en casa. Por eso el uno se salva.'],
'isobara-mollier': [
  'Energía por kilo escrita con desorden y presión, que son justo los ejes y las líneas de ese papel.',
  'Fija la presión y un término desaparece. La cuesta es la temperatura, ni más ni menos.',
  'Mientras hierve, la temperatura está clavada. Cuesta fija, línea recta.',
  'Ya sin líquido, meter calor sí sube la temperatura. La cuesta crece y la línea se levanta.'],
'hotel-altura': [
  'En una olla sin tapa, el vapor tiene que poder con el aire de encima. Hierve cuando empatan.',
  'Tienes un punto que sabes seguro: la temperatura a la que hierve a nivel del mar. Desde ahí tiras de la curva del agua.',
  'La atmósfera está escrita con un exponente. Para despejar la altura hay que quitárselo, elevando al inverso.',
  'Lo que queda es una ecuación de primaria: algo es uno menos una fracción de altura.'],
'hielo-isentropico': [
  'Vas a apretar sin dejar que escape calor. Sin calor y sin roces, el desorden no cambia; escríbelo con las variables que controlas.',
  'Las dos partes tienen que compensarse. Sale que apretar calienta un poco, menos de un grado por cada 40 MPa.',
  'La otra condición es la frontera con el agua, la de siempre entre sólido y líquido.',
  'El hielo recorre una curva y la frontera es otra. Funde donde se cruzan.',
  'Una sola incógnita, metida en dos logaritmos. Se separan y se despeja como una ecuación de primer grado.'],
};
for (const x of derivaciones) x.pasos.forEach((p, i) => { p.idea = IDEAS[x.id]?.[i]; });
const CON = { T: 'termometro', M: 'manometro', Q: 'caudalimetro', A: 'anemometro', H: 'higrometro', B: 'balanza', R: 'regla', W: 'vatimetro', P: 'placa', E: 'botella' };
const mide = t => ({ con: CON[t[0]], en: t.slice(2) });
/** Dato extra: [símbolo, valor, unidad, nombre, 'X:sitio']. */
const extra = ([s, v, u, nom, m]) => ({ s, v, u, n: nom, mide: mide(m) });
const COL = { p: ['p', 'bar', 'Presión de saturación'], vl: ['v_L', 'm³/kg', 'Volumen por kilo del líquido'], vv: ['v_V', 'm³/kg', 'Volumen por kilo del vapor'], ul: ['u_L', 'kJ/kg', 'Energía interna del líquido'], uv: ['u_V', 'kJ/kg', 'Energía interna del vapor'], hl: ['h_L', 'kJ/kg', 'Entalpía del líquido'], hv: ['h_V', 'kJ/kg', 'Entalpía del vapor'], l: ['l', 'kJ/kg', 'Calor latente'] };
/** Datos de una fila de tabla a la temperatura t (°C). */
const filaD = (t, o, cols, en) => cols.split(' ').map(k => [`${COL[k][0]}(${nt(t)}^\\circ)`, o[k], COL[k][1], `${COL[k][2]} a ${n(t)} °C`, 'E:' + en]);
const CICLO_M = ['T:el serpentín frío', 'T:el serpentín caliente', 'T:la boca de entrada del compresor', 'T:el tubo de líquido, antes de la válvula'];

const CAPA = {
'ciclo-verano': {
  h: 'Julio, cuarto piso, orientación sur. El aire de Marisa hace ruido pero no enfría: alguien cambió el compresor a ojo. Hay que ponerlo a la velocidad que toca antes de que llegue de trabajar.',
  m: [...CICLO_M, 'P:la chapa del equipo'],
  s: [['T_{calle}', 38, '°C', 'Temperatura de la calle', 'T:el balcón'], ['p_{atm}', 1.013, 'bar', 'Presión del aire', 'M:el salón']],
  f: ['La rueda de velocidad del compresor', 'Sale aire tibio. Marisa abre la puerta y no dice nada, que es peor.', 'El serpentín se cubre de escarcha, el ventilador empieza a rozar y el contador gira como una peonza.', 'El tubo ancho suda frío, el fino quema y a los diez minutos alguien pide una manta.'],
  p: {
    p1: ['¿Qué presión hay en el tubo helado?', 'La presión de abajo es la que hace hervir al fluido justo a la temperatura del serpentín frío.', 'El serpentín frío es donde pasa la magia: dentro hierve un líquido y al hervir roba calor al salón. Para que hierva a 10 grados y no a 50, hay que tenerlo con poca presión. Dime la temperatura y tengo la presión.'],
    h1: ['¿Cuánta energía trae el gas al salir del salón?', 'La energía por kilo a esa presión y con los grados de más que ha cogido.', 'Ya no queda líquido: ha hervido todo y encima se ha templado unos grados. Buscas ese punto en el papel, a la derecha de la campana. Sin esos grados de más podría colarse una gota en el compresor.'],
    p2: ['¿Y en el tubo que quema?', 'La presión de arriba es la que lo hace condensar a la temperatura del serpentín caliente.', 'Hay que tirar el calor a una calle a casi 40 grados. Solo se va si el fluido está más caliente que la calle, y a esa temperatura solo condensa si va muy apretado. El compresor está para eso.'],
    h3: ['¿Qué le queda dentro después de soltar el calor?', 'La energía por kilo del líquido a la temperatura con la que sale de la caja de la calle.', 'En la calle el gas se ha vuelto líquido y además se ha enfriado unos grados de más. A un líquido la presión casi no le hace nada: vale con mirar su temperatura.'],
    h4: ['El tubo pasa de quemar a estar helado en un palmo. ¿Qué energía ha perdido ahí?', 'La energía por kilo es la misma a los dos lados de la válvula.', 'Es un estrechamiento sin motor y sin sitio por donde se vaya el calor. No pierde nada. Se enfría porque, al bajar la presión de golpe, una parte hierve y le roba el calor al resto.'],
    h2: ['¿Con cuánta energía sale disparado del compresor?', 'La energía por kilo a la presión de arriba, con el mismo desorden que tenía a la entrada.', 'Un compresor perfecto aprieta sin meter desorden. En el papel son esas líneas inclinadas: te subes a la que pasa por el punto 1 y te bajas en la presión de arriba.'],
    m: ['¿Cuánto fluido tiene que dar vueltas?', 'Los kilos por segundo son el frío que hace falta entre lo que recoge cada kilo.', 'Cada kilo se lleva del salón unos 125 kJ por vuelta. Si necesitas 5 cada segundo, hacen falta 40 gramos por segundo. Cuenta de porteadores: carga total entre lo que carga cada uno.'],
    W: ['¿Cuánto va a chupar del enchufe?', 'Los kilos por segundo por lo que el compresor le mete a cada uno.', 'El compresor es lo único que pagas. A cada kilo le mete unos 20 kJ para subirlo de presión, y ya sabes cuántos kilos pasan.'],
    cop: ['¿Sale a cuenta?', 'Lo que enfría entre lo que gasta.', 'Es la nota del aparato. Un 6 quiere decir que por cada euro de luz saca de casa seis euros de calor. No lo fabrica, lo muda.'] } },
'ciclo-condensador-caliente': {
  h: 'La calle de Écija a las cinco de la tarde. El equipo que iba tan bien ahora no suelta el calor, así que el dueño quiere subir la presión del lado de fuera. Antes de girar nada conviene saber qué le va a costar.',
  m: ['T:el serpentín frío', 'T:la boca de entrada del compresor', 'T:el serpentín de la azotea', 'T:el tubo de líquido, antes de la válvula', 'Q:el tubo de aspiración'],
  s: [['T_{calle}', 47, '°C', 'Temperatura de la azotea', 'T:la azotea, a la sombra'], [L`\dot W_{vent}`, 0.06, 'kW', 'Consumo del ventilador', 'W:el cable del ventilador']],
  f: ['El tornillo de la válvula de alta', 'El serpentín de la azotea no llega a condensar. El tubo silba, pasa gas sin licuar y dentro sopla aire de secador.', 'El presostato salta con un chasquido y la azotea se queda en silencio. En Écija. A las cinco.', 'Vuelve a condensar. Enfría menos y gasta más, pero enfría, y el dueño ya sabe por qué en agosto paga el doble.'],
  p: {
    p1: ['El lado del salón, ¿ha notado algo?', 'La presión de abajo sigue siendo la de hervir a la temperatura del serpentín frío.', 'Nadie ha tocado la parte de dentro. Hierve a la misma temperatura, así que su presión es la de siempre. Empieza por lo que no cambia.'],
    h1: ['¿Con qué energía llega el gas al compresor?', 'La energía por kilo a esa presión y a la temperatura de la boca.', 'Misma presión y misma temperatura: es el mismo punto del papel que en un día normal.'],
    p2: ['¿A cuánto hay que apretar para que condense con este calor?', 'La presión de arriba es la de condensar a la temperatura nueva del serpentín de fuera.', 'El fluido solo suelta calor si está más caliente que la azotea. Unos grados más ahí son un montón de bares: la presión no sube en línea recta, se dispara.'],
    h3: ['¿Cómo de caliente vuelve el líquido?', 'La energía por kilo del líquido a la temperatura con la que sale de la azotea.', 'Vuelve bastante más caliente que antes. Eso es energía que no ha sido capaz de soltar fuera y que va a volver a entrar en tu casa.'],
    h2: ['¿Y a la salida del compresor?', 'La energía por kilo a la presión de arriba, con el desorden de la entrada.', 'La misma línea inclinada de siempre, pero ahora te bajas mucho más arriba. Subir más alto cuesta más por kilo.'],
    Qa: ['¿Cuánto frío queda?', 'Los kilos por segundo por lo que recoge cada uno, que es su energía al salir menos la que traía.', 'Cada kilo entra en el salón ya medio lleno, porque el líquido venía caliente. Le queda menos sitio para cargar calor: donde cogía 125 puede que ya no coja ni 100.'],
    W: ['¿Y cuánta luz?', 'Los kilos por segundo por lo que le mete el compresor a cada uno.', 'Mismos kilos, cuesta más larga. Donde metía 20 por kilo, ahora anda más cerca de 30.'],
    rp: ['¿Cuánto trabaja el compresor respecto a antes?', 'La presión de arriba partida por la de abajo.', 'Con los fabricantes se habla así: cuántas veces multiplica la presión. Alrededor de 3 va cómodo. Con casi 5 se calienta y dura menos.'],
    cop: ['¿Qué nota saca ahora?', 'Lo que enfría entre lo que gasta.', 'Pierde por los dos lados: menos frío arriba y más luz abajo. Por eso cae tanto con tan pocos grados.'] } },
'bomba-calor-invierno': {
  h: 'Enero en Teruel. La caldera de Paco murió anoche y el aire acondicionado tiene un botón con un sol que nadie ha pulsado nunca. Fuera hace un frío que pela.',
  m: ['T:el serpentín del balcón', 'T:el serpentín del salón', 'T:la boca de entrada del compresor', 'T:el tubo de líquido, antes de la válvula', 'Q:el tubo de aspiración'],
  s: [['T_{casa}', 14, '°C', 'Temperatura del salón', 'T:el salón'], ['T_{calle}', k => k.Te + 6, '°C', 'Temperatura de la calle', 'T:el balcón']],
  f: ['El dial de calefacción', 'Paco sigue con el abrigo puesto y el gorro de la peña.', 'El serpentín del balcón se hiela entero, el ventilador se atasca y toca descongelar.', 'El salón llega a 21. Paco se quita el gorro. En el balcón sopla un aire que corta.'],
  p: {
    p1: ['¿Qué puede hervir en un balcón en enero?', 'La presión de abajo es la de hervir a la temperatura del serpentín del balcón.', 'Han girado una válvula y los papeles se cambian: ahora el que hierve está en la calle. Para robar calor a un sitio frío hay que hervir aún más frío, así que la presión es más baja que en verano.'],
    h1: ['¿Con qué energía vuelve de la calle?', 'La energía por kilo a esa presión, con unos grados de más.', 'Ha recogido calor de un aire que a ti te hace tiritar. Ya es todo gas y lleva unos grados extra de propina.'],
    p2: ['¿Cuánto hay que apretarlo para que caliente el salón?', 'La presión de arriba es la de condensar a la temperatura del serpentín de dentro.', 'Para calentar un salón, el tubo de dentro tiene que estar bastante más caliente que el salón. La presión se encarga: bien apretado, condensa a una temperatura que ya calienta las manos.'],
    h3: ['¿Qué energía se lleva el líquido de vuelta?', 'La energía por kilo del líquido a la temperatura con la que sale del salón.', 'Lo que aún le quede al salir es calor que no se ha quedado en casa. Cuanto más frío vuelva, mejor.'],
    h2: ['¿Cómo de cargado sale el gas del compresor?', 'La energía por kilo a la presión de arriba, sin cambiar de desorden.', 'Lleva el calor del balcón y encima el trabajo del compresor. Este es el punto que más importa en invierno: de aquí sale todo lo que vas a repartir.'],
    W: ['¿Cuánto marcará el contador?', 'Los kilos por segundo por lo que el compresor mete en cada uno.', 'Unos veintitantos kJ por kilo, por los gramos que pasan cada segundo. Es lo único de toda la máquina que pagas.'],
    Qc: ['¿Cuánto calor cae de verdad en el salón?', 'Los kilos por segundo por lo que suelta cada uno al condensar.', 'Ahora la caja que te interesa es la otra: la que suelta. El tramo va del gas caliente al líquido que sale, y es más largo que el de recoger porque incluye la luz.'],
    copc: ['¿Mejor esto o una estufa?', 'El calor que entra en casa entre la luz que gastas.', 'Una estufa saca un 1 clavado. Esto puede sacar un 7: seis partes las pone la calle y no pasa factura.'] } },
'compresor-real-frigorifico': {
  h: 'El compresor nuevo venía con una pegatina que promete maravillas. El técnico lo ha oído arrancar y ha torcido el gesto. Hay que darle al cuadro el amperaje que de verdad va a pedir.',
  m: ['E:el punto marcado en la entrada del compresor', 'E:la línea perfecta, a la presión alta', 'E:el tubo de líquido', 'P:la pegatina del compresor', 'P:la chapa del equipo'],
  s: [['T_{sal}', 58, '°C', 'Temperatura del tubo de salida', 'T:el tubo que sale del compresor']],
  f: ['El tope del interruptor térmico', 'Arranca, zumba dos segundos y salta. Y otra vez. Y otra.', 'No salta nunca. Ni cuando debe: huele a barniz quemado.', 'Arranca de una y se queda en un ronroneo. El técnico recoge sin decir nada, que en él es un aplauso.'],
  p: {
    h2: ['¿Cuánta energía lleva el gas al salir de un compresor normalito?', 'La de entrada más lo que habría metido el perfecto, dividido por la nota del tuyo.', 'Si el perfecto mete 18 y el tuyo saca un 0,8, gasta 22,5 para lograr la misma presión. Los 4,5 de propina se quedan en el gas y por eso el tubo quema más.'],
    m: ['¿Cambia la cantidad de fluido que hay que mover?', 'El frío que se pide entre lo que recoge cada kilo.', 'El lado frío no se ha enterado de nada: ni entra distinto ni sale distinto. Mismos kilos que con el compresor perfecto.'],
    W: ['¿Qué va a pedir al enchufe?', 'Los kilos por segundo por lo que se mete de verdad en cada uno.', 'Los mismos kilos, cada uno más caro. Aquí es donde se nota la chapuza en la factura.'],
    cop: ['¿En cuánto se queda la pegatina?', 'Lo recogido entre lo metido de verdad.', 'La nota del perfecto por la nota del compresor. Un 80 % de compresor te deja un 80 % de rendimiento, limpio.'],
    Qc: ['¿Cuánto calor tendrá que tirar la caja de fuera?', 'Los kilos por segundo por lo que suelta cada uno: el frío más la luz.', 'Lo que gastas de más también hay que echarlo a la calle. Si te quedas corto de ventilador por no contarlo, vuelve a salir todo mal.'] } },
'bomba-calor-real': {
  h: 'Una casa rural en Sanabria con las reservas de Navidad cerradas. El instalador ha montado la bomba y ha desaparecido. Hay que regular el caudal para que las habitaciones aguanten la noche.',
  m: ['E:el punto marcado en la entrada del compresor', 'E:la línea perfecta, a la presión alta', 'E:el tubo de líquido', 'P:la pegatina del compresor', 'P:el papel de la instaladora'],
  s: [['S', 140, 'm²', 'Superficie de la casa', 'P:el plano de la entrada']],
  f: ['La válvula de caudal', 'A las tres de la mañana, la huésped de la 2 baja en albornoz a preguntar.', 'Los radiadores hacen clac, las ventanas se empañan y duermen todos sin manta y con la luz del compresor parpadeando.', 'Los kilovatios justos. A las tres de la mañana solo se oye la nieve.'],
  p: {
    h2: ['¿Cuánto calienta el compresor de más por ser del montón?', 'La de entrada más el trabajo perfecto partido por la nota.', 'Con una nota de 0,75, para meter 22 hay que gastar 29. En verano ese extra fastidia. En invierno, mira qué bien, también calienta.'],
    m: ['¿Cuánto fluido hace falta para esos kilovatios?', 'El calor que pide la casa entre lo que suelta cada kilo dentro.', 'Ojo: ahora lo que se pide es calor, no frío. Así que divides por el tramo de soltar, el largo, que empieza en la salida real del compresor.'],
    W: ['¿Y de luz?', 'Los kilos por segundo por lo que mete el compresor de verdad.', 'Ya sabes los kilos y ya sabes lo que se le mete a cada uno. Si pones el trabajo del perfecto, te quedas corto de fusible.'],
    copc: ['¿Cuántas veces mejor que una estufa?', 'Lo que recibe la casa entre lo que paga.', 'Baja respecto a la máquina perfecta, pero menos de lo que esperas: lo desperdiciado también termina en el salón.'],
    Qa: ['¿Cuánto le has robado al patio?', 'Lo que llega a casa menos lo que has pagado.', 'Lo que no sale del enchufe tiene que venir de algún sitio, y el único que queda es un patio en pleno invierno.'] } },
'ciclo-eje-log': {
  h: 'En la cámara de los langostinos de una nave de Vinaròs los manómetros están rotos. Queda un papel mojado con el ciclo dibujado a lápiz, una regla y un camión que llega a las seis.',
  m: ['E:la marca 1 del papel', 'E:la marca 2 del papel', 'E:la marca 3 del papel', 'R:el eje, de 1 a 10 bar', 'R:de la marca de 1 bar a la raya de abajo', 'R:de la marca de 10 bar a la raya de arriba', 'P:la chapa de la cámara'],
  s: [['T_{nave}', 24, '°C', 'Temperatura de la nave', 'T:el muelle de carga'], ['b', 210, 'mm', 'Ancho del papel', 'R:el borde del papel']],
  f: ['La rueda de velocidad del compresor', 'A las cinco los langostinos ya brillan. Mala señal.', 'La puerta de la cámara se hiela y hacen falta dos personas y una patada para abrirla.', 'La cámara vuelve a su sitio, el camión carga y nadie pregunta por los manómetros.'],
  p: {
    p1: ['La raya de abajo cae entre dos números. ¿Qué presión es?', 'La marca de 1 bar por diez elevado a la parte de tramo que has subido.', 'En ese eje cada palmo multiplica, no suma: de 1 a 10 hay lo mismo que de 10 a 100. Un quinto del palmo no es un quinto de 10, es diez elevado a un quinto: 1,6.'],
    p2: ['¿Y la de arriba?', 'La marca de 10 bar por diez elevado a la parte de tramo que has subido.', 'Igual, empezando desde el 10. A un quinto del tramo pondrías 12 a ojo, y son casi 16. Ese es el fallo de casi todo el mundo.'],
    m: ['¿Cuánto fluido tiene que correr?', 'El frío que pide la cámara entre lo que recoge cada kilo, sabiendo que la válvula no quita energía.', 'De la marca 3 cae a plomo hasta la raya de abajo: esa es la entrada al frío. Desde ahí hasta la marca 1 es lo que recoge cada kilo.'],
    W: ['¿Aguanta el generador?', 'Los kilos por segundo por lo que mete el compresor en cada uno.', 'En el papel, el tramo inclinado. Bastante más por kilo que en una casa: aquí se baja a muchos grados bajo cero.'],
    cop: ['¿Es buena o mala máquina?', 'El tramo de recoger entre el tramo de subir.', 'Un 3 parece poco al lado del 6 de una casa. Pero la cuesta anda por los setenta grados, no por los cuarenta.'],
    Qc: ['¿Cuánto calor va a soltar en la nave?', 'Los kilos por segundo por el tramo de arriba: lo del frío más lo de la luz.', 'Cierra la cuenta. Si el tramo de arriba no es la suma de los otros dos, has leído algo mal.'] } },
'subenfriar-flash': {
  h: 'Un heladero de Xixona ha comprado un serpentín de segunda mano para enfriar un poco más el líquido antes de la válvula. Su cuñado dice que es tirar el dinero. Hay una cena en juego.',
  m: ['E:la entrada del compresor', 'E:la salida del compresor', 'E:el líquido recién condensado', 'E:el líquido tras el serpentín nuevo', 'E:el líquido en el lado frío', 'E:el vapor en el lado frío'],
  s: [['L_{serp}', 6.4, 'm', 'Largo del serpentín nuevo', 'R:el serpentín'], ['T_{taller}', 19, '°C', 'Temperatura del obrador', 'T:el obrador']],
  f: ['La llave del serpentín nuevo', 'Por la mirilla se ven burbujas: llega medio gas y el helado sale con textura de sopa.', 'El líquido no baja de la temperatura del aire por mucho que abras. La llave gira en vacío.', 'La mirilla queda limpia, sin una burbuja. Más turrón por el mismo recibo. Paga el cuñado.'],
  p: {
    e0: ['¿Qué nota saca hoy, sin el invento?', 'Lo que recoge cada kilo entre lo que mete el compresor, con el líquido recién condensado.', 'Primero la foto de antes. La válvula no quita energía, así que cada kilo entra al frío con la que traía el líquido.'],
    x0: ['Al salir de la válvula, ¿cuánto es ya gas?', 'Lo que le sobra al líquido para estar frío, entre lo que cuesta evaporar un kilo.', 'Llega caliente a un sitio de baja presión y una parte hierve de golpe para enfriar al resto. Ese gas ya no recoge nada: va de paseo. A menudo es un tercio del total.'],
    e: ['¿Y con el serpentín puesto?', 'La misma cuenta, con el líquido más frío.', 'El compresor ni se entera: lo suyo no ha cambiado. Pero cada kilo recoge de más justo lo que el serpentín le ha quitado al líquido. Es frío gratis.'],
    x: ['¿Hay menos gas de paseo ahora?', 'La misma cuenta de la parte evaporada, partiendo de un líquido más frío.', 'Llega más frío, necesita hervir menos para ponerse a tono. Más líquido útil, que es el que enfría.'],
    g: ['¿Quién paga la cena?', 'Lo ganado entre lo que había, en tanto por ciento.', 'Como el trabajo no cambia, se tacha. Si recoge 15 de más sobre 110 que ya recogía, son casi 14 de cada 100.'] } },
'botella-butano': {
  h: 'La bombona de casa de la abuela lleva semanas en el trastero y hoy toca paella para doce. La suben a la cocina, que está como un horno. Nadie sabe si llegará al segundo arroz.',
  m: ['P:el lomo de la bombona', 'E:la ficha de llenado', 'B:lo que se gastará en la paella', 'T:el trastero', 'T:la cocina'],
  mas: k => [...filaD(k.A.t, k.A, 'vl vv', 'la tabla del reverso'), ...filaD(k.Bf.t, k.Bf, 'p vl vv l', 'la tabla del reverso')],
  s: [['m_{tara}', 9.2, 'kg', 'Peso de la bombona vacía', 'P:el asa de la bombona'], ['p_{reg}', 28, 'mbar', 'Presión tras el regulador', 'M:la goma del fogón']],
  f: ['La llave del fogón grande', 'El arroz se queda a medio hacer y la abuela mira la bombona como si fuera un yerno.', 'El metal se cubre de escarcha, la llama se pone amarilla y se encoge.', 'Hierve parejo hasta el final. Queda líquido para el segundo arroz y se oye chapotear.'],
  p: {
    v1: ['¿A cuánto sitio toca cada kilo?', 'La media de lo que ocupan las dos fases, cada una con su parte.', 'Aunque haya pocos kilos de vapor, ocupan casi todo el bote. El líquido va apretadísimo abajo.'],
    m1: ['¿Cuánto gas hay de verdad ahí dentro?', 'Los litros de la bombona entre lo que ocupa cada kilo.', 'Sabes lo que cabe en total y lo que ocupa un kilo. No hace falta ni abrirla.'],
    mL1: ['¿Cuánto de eso es líquido?', 'Lo que no es vapor, por los kilos totales.', 'El líquido es la despensa. El vapor es solo lo que asoma por la llave.'],
    x2: ['Se ha calentado en la cocina. ¿Hay más vapor que antes?', 'Lo que se separa del líquido el sitio de siempre, medido con la fila de la cocina.', 'La bombona no crece y nadie ha abierto. Cada kilo tiene el mismo sitio de antes. Solo cambia la fila de la tabla. Se busca ese número entre los dos nuevos.'],
    mL2: ['¿Cuánto líquido queda después de subirla?', 'Lo que no es vapor, por los mismos kilos.', 'Los kilos no han cambiado, el reparto sí: un poco de líquido se ha vuelto vapor solo por el calor de la cocina.'],
    p3: ['Ya han gastado un buen rato. ¿Qué marca el manómetro?', 'La de hervir a la temperatura de la cocina.', 'Mientras oigas chapotear, la presión la pone la temperatura y nada más. Que haya mucho o poco líquido le da igual, por eso el manómetro no sirve para saber cuánto queda.'],
    x3: ['¿Y cómo ha quedado el reparto?', 'El sitio por kilo, ahora con menos kilos, medido entre el líquido y el vapor.', 'Aquí sí cambia el sitio: mismo bote, menos gente. A cada kilo le toca más, y por tanto hay más parte de vapor.'],
    mL3: ['¿Cuánto líquido queda para el segundo arroz?', 'Lo que no es vapor, por los kilos que quedan.', 'Ojo con los kilos, que ya no son los del principio.'],
    Q: ['¿Cuánto calor ha tenido que robarle a la cocina?', 'El líquido que ha desaparecido por lo que cuesta evaporar un kilo.', 'Todo lo que se ha ido como gas antes era líquido, y ese salto se paga. Si la cocina no lo pone, lo pone la bombona y se escarcha.'],
    m4: ['¿Con cuántos kilos se acaba la última gota?', 'Los litros de la bombona entre lo que ocupa un kilo de vapor.', 'En ese instante es todo vapor y la llena entera. De ahí en adelante la presión ya cae, y la llama con ella.'] } },
'botella-propano-clapeyron': {
  h: 'Boda en una carpa, doscientos cubiertos y una bombona por fogón. El jefe de cocina quiere saber cuánto líquido queda sin mirar el manómetro, porque ya le engañó una vez.',
  m: ['P:el lomo de la bombona', 'T:la chapa de la bombona', 'E:la ficha de llenado', 'B:la báscula, tras el primer plato'],
  mas: k => [...filaD(k.a.t, k.a, 'p', 'la tabla del reverso'), ...filaD(k.s.t, k.s, 'p vl vv l', 'la tabla del reverso'), ...filaD(k.b.t, k.b, 'p', 'la tabla del reverso')],
  s: [['m_{tara}', 38, 'kg', 'Peso de la bombona vacía', 'P:el collarín'], ['T_{llama}', 1900, '°C', 'Temperatura de la llama', 'T:el fogón']],
  f: ['La llave de la segunda bombona', 'A mitad de los solomillos la llama se apaga con un puf.', 'Has abierto la de repuesto demasiado pronto y al postre no hay fuego ni para flambear.', 'Cambio limpio entre plato y plato. El manómetro no se ha movido en toda la noche y al jefe le parece brujería.'],
  p: {
    m1: ['¿Cuántos kilos hay al empezar?', 'Los litros entre lo que ocupa de media cada kilo.', 'Mucho líquido apretado abajo y un poco de vapor suelto arriba. Ese poco de vapor ocupa la mayor parte de la bombona.'],
    mL1: ['¿Cuántos son líquido?', 'Lo que no es vapor, por el total.', 'Es la reserva de verdad. El vapor de arriba se iría en nada.'],
    p2: ['Han salido ya los primeros. ¿Y el manómetro?', 'El mismo que antes: el de hervir a la temperatura de la carpa.', 'La temperatura no ha cambiado y sigue habiendo líquido. No puede marcar otra cosa. Aquí picó el jefe la otra vez.'],
    x2: ['¿Qué parte es vapor ahora?', 'El sitio por kilo con lo que queda, medido entre el líquido y el vapor.', 'Mismo volumen para menos kilos: a cada uno le toca más sitio. Eso empuja el reparto hacia el vapor.'],
    mL2: ['¿Cuánto líquido queda?', 'Lo que no es vapor, por los kilos que quedan.', 'Compáralo con el del principio. Ha bajado más de lo que ha salido por la llave: el líquido paga lo que sale y además rellena el hueco.'],
    ev: ['¿Cuánto se ha evaporado en total?', 'El líquido de antes menos el de ahora.', 'Es un pelín más de lo que ha salido por la llave, porque parte se queda dentro ocupando el hueco.'],
    Q: ['¿De dónde ha salido la energía para eso?', 'Lo evaporado por lo que cuesta cada kilo.', 'Más de 300 kJ por kilo, tomados del aire de la carpa a través de la chapa. Por eso las bombonas se notan frías en una boda larga.'],
    cl: ['Si la carpa se calienta un grado, ¿cuánto sube la presión?', 'El calor de evaporar entre la temperatura y lo que se hincha un kilo.', 'Es el tipo de cambio entre grados y bares, sacado del calor y de los volúmenes, sin medir ninguna presión nueva.'],
    tb: ['¿Y qué dice la tabla?', 'Lo que sube la presión entre la fila de arriba y la de abajo, por cada grado.', 'Dos filas, ocho grados de distancia, una resta. Si coincide con lo anterior es que la teoría no se lo inventa.'] } },
'botella-propano-27': {
  h: 'Una furgoneta de comida aparcada al sol en Benicàssim. La bombona se está calentando sola y dentro de una hora empieza la cola de los bocatas. El inspector también.',
  m: ['P:el collarín de la bombona', 'B:la báscula, descontada la tara', 'Q:la goma, con los dos fuegos abiertos'],
  mas: k => [...filaD(k.A.t, k.A, 'vl vv ul uv', 'la hoja del inspector'), ...filaD(k.S.t, k.S, 'vl vv ul uv l', 'la hoja del inspector')],
  s: [['m_{tara}', 14.5, 'kg', 'Peso de la bombona vacía', 'P:el asa'], ['T_{chapa}', 41, '°C', 'Temperatura del techo', 'T:el techo de la furgoneta']],
  f: ['La manta mojada sobre la bombona', 'La chapa se escarcha con los dos fuegos abiertos y las hamburguesas salen a la japonesa.', 'La bombona se calienta de más, la válvula de seguridad escupe y se vacía la cola.', 'La presión se queda clavada. El inspector pide un bocata de lomo.'],
  p: {
    x1: ['¿Cuánto es vapor con la bombona casi llena?', 'El sitio por kilo, medido entre el líquido y el vapor de la mañana.', 'Va cargada de líquido. El vapor son cuatro gramos mal contados, aunque ocupe un buen trozo del bote.'],
    mV1: ['¿Cuántos kilos son esos?', 'La parte de vapor por los kilos totales.', 'Muy pocos, flotando encima de kilos y kilos de líquido.'],
    x2: ['Al calentarse al sol, ¿el líquido se gasta?', 'El mismo sitio por kilo, medido con la fila de la tarde.', 'Nadie ha abierto. Mismo bote, mismos kilos. Solo se mira en otra fila. El vapor cambia muy poco, y según lo llena que vaya podría hasta bajar.'],
    Q: ['¿Cuánta energía le ha metido el sol?', 'Los kilos por lo que sube la energía interna de cada uno.', 'Las paredes no se mueven, así que el gas no empuja nada: todo el calor se queda dentro. Por eso se usa u y no h.'],
    Pw: ['Con los fuegos abiertos, ¿cuánto calor pide la bombona?', 'Lo que sale por segundo por lo que cuesta evaporarlo.', 'Si sale un cuarto de gramo por segundo y cada gramo pide 340 julios, son 85 vatios: una bombilla de las de antes.'],
    mmax: ['¿Con cuántos kilos se llenaría de líquido hasta arriba?', 'Los litros entre lo que ocupa un kilo de líquido.', 'Es el tope. Por encima ya no hay hueco de vapor y un grado de más revienta el metal. Por eso nunca se llenan del todo.'],
    mmin: ['¿Y con cuántos se quedaría sin una gota?', 'Los litros entre lo que ocupa un kilo de vapor.', 'Entre ese mínimo y el máximo el manómetro marca lo mismo. Hay muchísima diferencia de uno a otro y la aguja, quieta.'] } },
'metano-extraccion': {
  h: 'Cuarenta minutos para el despegue y el depósito de metano sube de presión. Sala de control abre las válvulas unos segundos. Ahora alguien tiene que decir a cuánto se va a quedar antes de cerrar la escotilla.',
  m: ['P:la chapa del depósito', 'M:la cúpula del depósito', 'E:el sensor de nivel', 'Q:la chimenea de venteo'],
  mas: k => [...filaD(k.F4[3].t, k.F4[3], 'vl vv hl hv', 'la tabla de la consola'), ...filaD(k.F4[2].t, k.F4[2], 'p hl hv', 'la tabla de la consola'), ...filaD(k.F4[1].t, k.F4[1], 'p vl vv hl hv', 'la tabla de la consola'), ...filaD(k.F4[0].t, k.F4[0], 'p vl vv hl hv', 'la tabla de la consola')],
  s: [['v_{viento}', 6, 'm/s', 'Viento en la plataforma', 'A:la torre'], ['T_{ext}', 19, '°C', 'Temperatura de fuera', 'T:la torre']],
  f: ['El tarado de la válvula de venteo', 'La válvula se abre sola en plena cuenta atrás y una nube blanca tapa la plataforma. Lanzamiento parado.', 'La presión cae tanto que las bombas chupan vapor y se pasan de vueltas.', 'La aguja se queda donde habías dicho. En la sala alguien suelta el aire que llevaba un rato aguantando.'],
  p: {
    v0: ['¿Cuánto sitio le toca a cada kilo?', 'La media de lo que ocupan líquido y vapor, cada uno con su parte.', 'Uno de cada mil kilos, más o menos, es vapor, pero ocupa unas cien veces lo que ocupa uno de líquido, o más. Se nota.'],
    m0: ['¿Cuántas toneladas hay ahí?', 'El volumen del depósito entre el sitio que ocupa un kilo.', 'Toneladas y toneladas de líquido helado. Hace falta el número, porque vas a llevar una contabilidad de energía.'],
    VV0: ['¿Cuánto hueco de vapor hay arriba?', 'Los kilos de vapor por lo que ocupa cada uno.', 'La cámara de arriba es el colchón. Casi no pesa y ya se come un buen trozo del depósito.'],
    H0: ['¿Cuánta energía hay antes de abrir?', 'Los kilos de líquido por lo que vale cada uno, más los de vapor por lo suyo.', 'Es el saldo de la cuenta antes de sacar dinero. Los kilos de vapor son pocos, pero cada uno vale muchísimo más.'],
    H1: ['¿Cuánta se ha llevado la nube?', 'Lo que había menos lo que se lleva cada kilo de vapor al salir.', 'Se ha escapado muy poca masa, pero era la cara. La cuenta pega un buen bajón. Nadie la repone, porque el depósito va aislado.'],
    e: ['¿Y a cuánto toca cada kilo de los que quedan?', 'El saldo que queda entre los kilos que quedan.', 'Con este número por kilo puedes buscar en la tabla. Aún no sabes en qué fila: hay dos incógnitas y una sola pista más, que tiene que caber en el depósito.'],
    Va: ['Prueba con la fila más fría. ¿Cabe?', 'Con esa fila sacas la parte de vapor y luego el sitio que haría falta para todo.', 'Es como probarse zapatos. Con esta fila sale demasiado vapor y haría falta mucho más volumen del que hay. El depósito no es de goma. Fuera.'],
    xc: ['¿Y con la más templada?', 'Lo que le sobra de energía al kilo respecto al líquido, entre lo que cuesta evaporarlo.', 'Sale menos de cero kilos de vapor. Imposible, pero útil: quiere decir que te has pasado de fila. Está entre las dos.'],
    xb: ['¿Y con la de en medio?', 'La misma cuenta de la parte de vapor, con la fila intermedia.', 'Una pizca, como al principio. Suena razonable. Pero sonar bien no basta: hay que ver si cabe.'],
    Vb: ['¿Cabe esta vez?', 'Los kilos que quedan por lo que ocupa cada uno, con esa mezcla.', 'La prueba de fuego. Si sale casi el volumen del depósito, tienes la fila, y con ella la presión y la temperatura.'],
    VLf: ['¿Hasta dónde llega el líquido ahora?', 'Los kilos que siguen líquidos por lo que ocupa cada uno.', 'Es lo que verá el sensor de nivel. Ha bajado porque ha salido masa y, encima, lo que queda está más frío y ocupa menos.'] } },
'contenedor-nitrogeno': {
  h: 'Muestras de médula que viajan de un hospital a otro en un cajón con nitrógeno líquido. Si se secan por el camino, no hay repuesto. Y ahora piden otra versión que trabaje menos fría.',
  m: ['T:el líquido que burbujea', 'E:la hoja del nitrógeno', 'E:la hoja del nitrógeno', 'E:la hoja del nitrógeno', 'E:la hoja del nitrógeno', 'E:la hoja del nitrógeno', 'E:la hoja del nitrógeno', 'W:la pared del cajón viejo', 'W:la pared del cajón nuevo', 'P:la orden de la clínica'],
  mas: k => [['t', k.hrs, 'h', 'Lo que dura el viaje', 'P:la hoja de ruta'], ['p_0', 101.325, 'kPa', 'Presión con la tapa abierta', 'M:la boca del cajón']],
  s: [['m_{caja}', 22, 'kg', 'Peso del cajón vacío', 'B:la báscula de carga'], ['T_{furgo}', 21, '°C', 'Temperatura de la furgoneta', 'T:la cabina']],
  f: ['El muelle de la válvula de alivio', 'Se abre antes de tiempo, silba todo el viaje y a mitad de camino ya no queda líquido.', 'No abre. La tapa se abomba y el conductor para en el arcén y se aleja andando.', 'Un soplido cortito cada pocos minutos. La aguja no se mueve y las muestras llegan enteras.'],
  p: {
    uV: ['¿Cuánta energía es del gas y cuánta del empujón?', 'La energía total del vapor menos el empujón, que es presión por volumen.', 'En la hoja la energía lleva sumado el trabajo de hacerse hueco. El vapor ocupa mucho, así que quitarlo se nota: más de 20 kJ por kilo.'],
    uL: ['¿Y en el líquido?', 'La energía total del líquido menos su empujón.', 'Un kilo de líquido ocupa poco más de un litro. El empujón es una décima: casi ni se ve.'],
    l: ['¿Cuánto calor se traga cada kilo al evaporarse?', 'La energía del vapor menos la del líquido.', 'Es la gracia del invento: el calor que entra se gasta en evaporar y la temperatura no se mueve. Un kilo aguanta 199 kJ. El agua aguanta once veces más, pero a cien grados.'],
    sV: ['¿Cuánto se desordena al hacerse gas?', 'El desorden del líquido más el calor de evaporar entre la temperatura.', 'El cambio ocurre a temperatura fija, así que el desorden ganado es calor partido por temperatura. A 77 kelvin cada julio desordena mucho.'],
    V: ['¿Cuántos litros hay que cargar?', 'Todo el calor que entra en el viaje entre lo que se traga un kilo, por lo que ocupa.', 'Suma el calor que se cuela por la pared en todo el trayecto y divide por lo que aguanta cada kilo. Con 300 vatios y tres horas, unos 20 litros: una garrafa grande.'],
    p2: ['Quieren que esté menos frío. ¿A qué presión hay que dejarlo?', 'La de siempre por la exponencial del calor entre la constante, por lo que baja la inversa de la temperatura.', 'Si no lo dejas escapar, aprieta, y apretado hierve a más temperatura. Casi 50 grados más piden multiplicar por 26. La curva se empina muchísimo.'],
    g1: ['¿Cuánto gas tiene que soltar la válvula?', 'El calor que entra entre lo que se traga cada kilo.', 'Lo que entra en calor sale en vapor. Si la válvula suelta menos, sube la presión; si suelta más, baja.'],
    g2: ['¿Y con el cajón mejor aislado?', 'La misma cuenta con menos calor entrando.', 'La mitad de calor, la mitad de gas; y así. Ojo con lo que no cambia: la presión y la temperatura las sigue mandando la válvula.'] } },
'olla-presion': {
  h: 'La olla de la residencia tiene que sacar lentejas para noventa a la una. Funciona, pero la jefa quiere apretarla un poco más y que deje de echar vapor como una locomotora.',
  m: ['M:la tapa de la olla', 'T:el termopar de la olla', 'E:la tabla de la pared', 'E:la tabla de la pared', 'E:la tabla de la pared', 'E:la tabla de la pared', 'E:la tabla de la pared', 'E:la tabla de la pared', 'P:el fondo de la olla', 'B:el agua, antes de cerrar'],
  mas: k => [['T_2', k.t2 + K0, 'K', 'Temperatura que quiere la jefa', 'P:la nota de la jefa'], [L`\dot Q`, k.q1, 'kW', 'Calor neto a fuego fuerte', 'W:el fogón a tope'], [L`\dot Q_2`, k.q2, 'kW', 'Calor neto a fuego lento', 'W:el fogón al mínimo']],
  s: [['m_{tapa}', 1.9, 'kg', 'Peso de la tapa', 'B:la báscula de cocina'], ['T_{coc}', 26, '°C', 'Temperatura de la cocina', 'T:la pared']],
  f: ['El peso de la válvula', 'Pita sin parar y la cocina parece una sauna. A la una las lentejas tienen la consistencia de la grava.', 'La goma de la tapa se arruga, silba por el lado y se apartan todos.', 'Un hilito de vapor y un ronroneo. A la una menos cinco, lentejas.'],
  p: {
    uL: ['¿Cuánta energía guarda el agua sin contar el empujón?', 'La energía total del líquido menos presión por volumen.', 'Un kilo de agua ocupa un litro: el empujón es una propina de 0,2 kJ. Hazlo una vez y verás que en líquidos da casi igual.'],
    uV: ['¿Y el vapor?', 'La energía total del vapor menos presión por volumen.', 'El vapor ocupa cientos de veces más. Aquí el empujón ya pasa de 170 kJ por kilo.'],
    sV: ['Falta un hueco en la tabla de la pared. ¿Qué desorden tiene el vapor?', 'El del líquido más el calor de evaporar entre la temperatura.', 'Se evapora a temperatura clavada, así que basta dividir. Cualquier hueco de esa tabla se rellena con lo que hay al lado.'],
    p2: ['Más caliente aún. ¿Cuánta presión tiene que aguantar?', 'La de ahora por la exponencial del calor entre la constante, por lo que baja la inversa de la temperatura.', 'Cerrar la olla hace que el vapor apriete y el agua hierva más caliente. Las reacciones que ablandan una lenteja se duplican cada diez grados, más o menos. Y la presión sube un tercio en esos mismos diez.'],
    g1: ['Con el fuego a tope, ¿cuánto vapor sale?', 'El calor que entra entre lo que cuesta evaporar un kilo.', 'Una vez arriba, todo el calor de más se va en vapor. La temperatura ya no se mueve. Con 2 kW son más de tres litros de agua a la hora, tirados por la chimenea.'],
    g2: ['¿Y si se baja?', 'Lo mismo con el fuego al mínimo.', 'Las lentejas están igual de calientes y sale muchísimo menos vapor. Aquí está el ahorro de la jefa.'],
    x: ['¿Qué parte del agua está hecha vapor ahí dentro?', 'El sitio por kilo de la olla, medido entre el líquido y el vapor.', 'Va llena de agua. De vapor habrá un gramo, o unos pocos.'],
    VV: ['¿Y cuánto hueco ocupa?', 'La parte de vapor, por los kilos, por lo que ocupa cada kilo.', 'Esa miseria de vapor llena todo el hueco de arriba. Ese hueco de seguridad es el que se pierde si alguien la llena hasta arriba.'] } },
'amoniaco-punto-triple': {
  h: 'Hay que congelar un tanque de prueba para una misión a una luna helada, y quien midió las curvas del fluido dejó dos rectas garabateadas en una servilleta. Con eso y poco más hay que saber cuánto frío hace falta.',
  m: ['E:la recta del líquido, en la servilleta', 'E:la recta del líquido, en la servilleta', 'E:la recta del hielo, en la servilleta', 'E:la recta del hielo, en la servilleta', 'E:la etiqueta del bidón'],
  s: [['T_{lab}', 294, 'K', 'Temperatura del laboratorio', 'T:la mesa'], ['V_{tan}', 3.5, 'L', 'Volumen del tanque', 'P:la chapa del tanque']],
  f: ['El dial de la presión de la cámara', 'El fluido hierve y desaparece por el desagüe sin haber cuajado.', 'Se hiela de golpe, las tuberías se atascan y el tanque cruje.', 'Por la ventana se ve lo que casi nadie ha visto: hielo flotando o hundido en líquido que burbujea, todo a la vez.'],
  p: {
    T3: ['¿Hay algún punto en que convivan las tres fases?', 'La temperatura en la que las dos rectas dan la misma presión.', 'Una línea dice cuándo empatan líquido y vapor; la otra, sólido y vapor. Donde se cruzan empatan los tres. Son dos caminos que solo se ven en una plaza.'],
    p3: ['¿Y a qué presión está esa plaza?', 'Metes esa temperatura en cualquiera de las dos rectas y deshaces el logaritmo.', 'El punto está en las dos líneas, así que da igual cuál uses. Usa la otra para comprobar.'],
    lv: ['¿Cuánto cuesta evaporarlo?', 'La constante del gas por la cuesta de la recta del líquido.', 'La inclinación de esa recta ya es un calor disfrazado. Cuanto más empinada, más agarradas están las moléculas.'],
    ls: ['¿Y pasarlo de hielo a gas del tirón?', 'La constante del gas por la cuesta de la recta del hielo.', 'La misma lectura en la otra línea. Tiene que salir más: del hielo hay que arrancarlas dos veces.'],
    dsv: ['¿Cuánto se desordena al evaporarse?', 'El calor de evaporar entre la temperatura del cruce.', 'Todo pasa a una sola temperatura. Repartes el calor entre ella y ya está.'],
    dss: ['¿Y desde el hielo?', 'El calor de sublimar entre la misma temperatura.', 'De un cristal ordenado a un gas suelto hay más desorden que desde un líquido. Si te sale menos, revisa.'],
    lf: ['Nadie midió el calor de fundir. ¿Se puede saber?', 'Lo que cuesta ir de hielo a gas menos lo que cuesta de líquido a gas.', 'Ir al ático cuesta lo mismo con parada o sin ella. Sabes el total y el segundo tramo: el primero sale restando. No hacía falta medirlo.'] } },
'hotel-borges': {
  h: 'Hotel Borges, tantos pisos que nadie ha visto el último. El chef quiere el agua de los huevos poché hirviendo suave, en olla abierta, y para eso no hay que mover el fuego: hay que mover la cocina de piso.',
  m: ['P:la receta del chef', 'T:el pasillo, un día normal', 'E:la ficha del agua', 'E:la ficha del agua', 'E:la ficha del agua', 'E:la ficha del aire', 'P:la placa meteorológica del vestíbulo', 'T:la puerta de la calle', 'B:una probeta de agua', 'B:un cubito'],
  mas: () => [['p_0', 101325, 'Pa', 'Presión en el vestíbulo', 'M:el vestíbulo'], ['g', 9.8, 'm/s²', 'Gravedad', 'P:la placa del ascensor'], ['T_{e0}', 373, 'K', 'A la que hierve en el vestíbulo', 'T:una olla en el vestíbulo'], ['T_{f0}', 273, 'K', 'A la que funde en el vestíbulo', 'T:un cubo con hielo'], ['c_{pL}', 4.18, 'kJ/(kg K)', 'Calor específico del agua', 'E:la ficha del agua'], ['c_{pS}', 2.09, 'kJ/(kg K)', 'Calor específico del hielo', 'E:la ficha del agua']],
  s: [['m_{huevo}', 0.062, 'kg', 'Peso de un huevo', 'B:la despensa'], ['v_{asc}', 7, 'm/s', 'Velocidad del ascensor', 'P:la placa del ascensor']],
  f: ['El botón del ascensor', 'El agua hierve demasiado fuerte y las claras se deshilachan como una medusa.', 'Hierve tan floja que la yema se queda mirándote, cruda.', 'Burbujas pequeñas, clara cuajada, yema líquida. El chef dice «hmm», que no se le oía desde la inauguración.'],
  p: {
    ph: ['¿Cuánto tiene que apretar el aire para que hierva antes de los cien?', 'La del vestíbulo por la exponencial del calor entre la constante del agua, por lo que baja la inversa de la temperatura.', 'El agua hierve cuando su vapor puede con el aire de encima. Con menos aire, menos temperatura. Tienes un punto conocido, el del vestíbulo, y desde ahí tiras de la curva.'],
    h: ['¿En qué piso hay ese aire?', 'La altura es la temperatura entre lo que baja por metro, por uno menos el cociente de presiones elevado a un exponente pequeño.', 'La presión baja al subir porque queda menos aire encima. La placa del vestíbulo dice cómo; solo hay que leerla del revés. Ojo, que este gas es aire y antes era agua: cada uno con su constante.'],
    dv: ['¿Qué ocupa más, el hielo o el agua?', 'Lo que ocupa un kilo de agua menos lo que ocupa uno de hielo.', 'El cubito flota: ocupa más. Esa resta sale negativa y va a decidir hacia dónde se inclina la frontera entre hielo y agua.'],
    p3: ['¿Hay alguna presión en la que haya hielo, agua y vapor a la vez?', 'La misma curva del agua que hierve, llevada hasta la temperatura del hielo.', 'La frontera entre hielo y agua sube casi a plomo, así que el triple cae casi en la misma temperatura a la que funde el hielo. Mira qué presión tiene el vapor ahí.'],
    Ta: ['Un día se rompe la calefacción. ¿Qué frío hace en la cocina?', 'La del vestíbulo menos lo que baja cada metro por los metros.', 'Seis grados y medio menos por kilómetro. Lo importante es de qué lado del cero cae: si está por debajo, los grifos dan hielo.'],
    dT: ['¿Funde ahí arriba el hielo a cero grados justos?', 'La exponencial de lo que falta de presión por el cambio de volumen, entre el calor de fundir.', 'Con menos presión el hielo se apaña un poquito mejor y aguanta una pizca más. Son milésimas: puedes seguir diciendo cero.'],
    q: ['¿Cuánto más cuesta la olla ese día?', 'Templar el hielo hasta cero, fundirlo y llevar el agua a la temperatura de un día normal.', 'Tres tramos, uno detrás de otro. El de en medio no sube ni un grado y se lleva casi todo: fundir un kilo cuesta como calentarlo ochenta grados.'] } },
'satelite-hielos': {
  h: 'La sonda va a perforar una luna con un océano a presiones de miles de atmósferas. Ahí abajo hay tres hielos distintos y dos de ellos se hunden. Quien elija mal la profundidad se queda con la broca soldada.',
  m: ['T:la celda, en la primera plaza triple', 'T:la celda, en la segunda plaza triple', 'E:el cuaderno del primer punto', 'E:el cuaderno del primer punto', 'E:el cuaderno del primer punto', 'E:el cuaderno del primer punto', 'E:el cuaderno del segundo punto', 'E:el cuaderno del segundo punto', 'E:el cuaderno del segundo punto', 'E:el cuaderno del segundo punto'],
  mas: () => [['p_A', 209.9, 'MPa', 'Presión de la primera plaza triple', 'M:la celda de diamante'], ['p_B', 350.1, 'MPa', 'Presión de la segunda plaza triple', 'M:la celda de diamante']],
  s: [['g_{luna}', 1.31, 'm/s²', 'Gravedad en la superficie', 'P:la ficha de la misión']],
  f: ['La profundidad de la broca', 'Te quedas en el hielo que flota. La broca gira en seco y no hay océano.', 'El hielo de abajo es más denso que el agua y se cierra detrás de la broca. Se oye un crac y se pierde la señal.', 'La broca deja de encontrar resistencia: agua líquida. En control hay quien llora y dice que es alergia.'],
  p: {
    hA: ['No se puede medir el paso directo de un hielo a otro. ¿Cuánto cuesta?', 'Lo de líquido al segundo hielo menos lo de líquido al primero.', 'Da un rodeo por el agua: deshaces el primer hielo y formas el segundo. Un tramo lo recorres al revés, y por eso cambia de signo.'],
    vA: ['¿Y cuánto encoge?', 'El mismo rodeo, con volúmenes.', 'El primero es el hielo de tu nevera, el que flota. El otro está mucho más apretado: por kilo pierde el volumen de un vaso pequeño.'],
    hB: ['En la otra plaza, ¿cuánto suelta el agua al hacerse el hielo del fondo?', 'Lo del primer tramo más lo del segundo.', 'Aquí los dos tramos van en el mismo sentido, así que se suman. Primero un hielo y de ese al otro.'],
    vB: ['¿Y cuánto se encoge?', 'Los dos encogimientos sumados.', 'Fíjate en el segundo tramo: casi no cuesta calor y en cambio encoge un montón. Eso va a dar una línea muy rara.'],
    a1: ['¿Cómo está de inclinada la frontera del hielo que flota?', 'El calor entre la temperatura y el cambio de volumen.', 'Pascales por grado. Al helarse suelta calor y se hincha: signos contrarios, cuesta abajo. Es el hielo de siempre.'],
    a2: ['¿Y la del hielo que se hunde?', 'La misma cuenta, con los números de ese hielo.', 'Este al formarse suelta calor y también encoge. Los dos con menos, así que la cuesta sube, como en casi cualquier otra sustancia.'],
    a3: ['¿Y la frontera entre los dos hielos?', 'El calor del rodeo entre la temperatura y el volumen del rodeo.', 'Muy poco calor para muchísimo encogimiento. La línea sale casi tumbada: basta apretar para cambiar de hielo, los grados casi no pintan.'],
    b1: ['El borde del hielo que se hunde, ¿sigue igual de empinado más arriba?', 'La misma cuenta con los datos de la segunda plaza.', 'El agua a esa presión ya va muy apretada y se parece más al hielo. Encoge la mitad, y la cuesta se dobla.'],
    b2: ['¿Y la frontera del agua con el hielo del fondo?', 'El calor total entre la temperatura y el volumen total.', 'Con las dos sumas que ya tienes. No se suman las cuestas: se suman calores y volúmenes y luego se divide.'],
    b3: ['¿Y la que separa los dos hielos de abajo?', 'El calor de ese tramo entre la temperatura y su cambio de volumen.', 'La línea rara que veías venir: casi sin calor, casi horizontal.'],
    cu: ['¿Encaja todo?', 'Lo que sube la presión entre las dos plazas por cada grado que hay entre ellas.', 'Une las dos plazas con una recta. Si las cuentas están bien, su cuesta cae entre las dos que sacaste en las puntas. Es la forma barata de dormir tranquilo.'] } },
'deposito-rigido-enfria': {
  h: 'Son las ocho en una lavandería industrial. Han cerrado las válvulas con el depósito lleno de vapor y se está enfriando solo. A las diez alguien va a abrir la purga y conviene saber qué va a salir.',
  m: ['P:la chapa del depósito', 'M:el depósito, a las ocho', 'M:el depósito, a las diez', 'E:la fila de las ocho', 'E:la fila de las ocho', 'E:la fila de las ocho', 'T:el depósito, a las ocho'],
  mas: k => [['v_L', k.b.vl, 'm³/kg', 'Volumen por kilo del líquido, a las diez', 'E:la fila de las diez'], ['v_V', k.b.vv, 'm³/kg', 'Volumen por kilo del vapor, a las diez', 'E:la fila de las diez'], ['u_L', k.b.ul, 'kJ/kg', 'Energía interna del líquido, a las diez', 'E:la fila de las diez'], ['u_V', k.b.uv, 'kJ/kg', 'Energía interna del vapor, a las diez', 'E:la fila de las diez'], ['s_L', k.b.sl, 'kJ/(kg K)', 'Entropía del líquido, a las diez', 'E:la fila de las diez'], ['s_V', k.b.sv, 'kJ/(kg K)', 'Entropía del vapor, a las diez', 'E:la fila de las diez'], ['c_v', 0.717, 'kJ/(kg K)', 'Calor específico del aire', 'E:la ficha del aire']],
  s: [['e', 12, 'mm', 'Grosor de la chapa', 'R:la boca de hombre'], ['T_{amb}', 23, '°C', 'Temperatura de la nave', 'T:la pared']],
  f: ['La llave de purga', 'Queda agua dentro. Al volver a meter vapor sale a martillazos por las tuberías y tiembla media calle.', 'Purgas de más y se va el vapor bueno con un rugido que saca a los vecinos al balcón.', 'Sale el agua justa, luego un soplido seco, y cierras. Ni un golpe en las tuberías.'],
  p: {
    m: ['¿Cuántos kilos quedaron encerrados?', 'El volumen del depósito entre lo que ocupa cada kilo a las ocho.', 'A las ocho era todo vapor recién hecho, sin una gota. Basta una división. Y esos kilos ya no cambian: está cerrado.'],
    x2: ['¿Queda todo en vapor a las diez?', 'El sitio por kilo de las ocho, medido entre el líquido y el vapor de las diez.', 'El depósito no encoge, así que a cada kilo le toca el mismo sitio. Pero el vapor frío pide más espacio del que hay. Como no cabe entero, una parte se hace agua.'],
    u2: ['¿Cuánta energía le queda a cada kilo?', 'La del líquido más la parte de vapor por el salto.', 'La nota media otra vez. El mismo reparto vale para cualquier cosa que se cuente por kilo.'],
    q: ['¿Cuánto calor ha soltado cada uno?', 'La energía interna de las diez menos la de las ocho.', 'Las paredes no se mueven: nadie empuja a nadie. Todo lo que falta se ha ido como calor. Por eso interesa la energía de dentro y no la que incluye el empujón.'],
    Q: ['¿Y el depósito entero?', 'Los kilos por lo que ha soltado cada uno.', 'Todo eso, calentando una nave vacía.'],
    ds: ['¿Está más ordenado que a las ocho?', 'El desorden de la mezcla de las diez menos el del vapor de las ocho.', 'Ha soltado calor y parte se ha vuelto líquido: más ordenado. No se salta ninguna ley, porque la nave se ha llevado ese desorden y un poco más.'],
    qa: ['¿Y si hubiera sido aire?', 'El calor específico por la temperatura, por lo que baja la presión en tanto por uno.', 'El aire no se hace agua. Solo se enfría y ya, así que suelta una miseria. Toda la diferencia es la condensación, y por eso se calienta con vapor y no con aire.'] } },
'titulo-basico': {
  h: 'Una planta que plancha sábanas para hoteles se queja de que el vapor «moja». Alguien ha medido por fin cuánta agua lleva mezclada. Hay que contarle a la caldera qué está mandando.',
  m: ['M:el colector de vapor', 'E:el separador de gotas', 'E:la tabla de la sala de calderas', 'E:la tabla de la sala de calderas', 'E:la tabla de la sala de calderas', 'E:la tabla de la sala de calderas', 'E:la tabla de la sala de calderas', 'E:la tabla de la sala de calderas'],
  s: [['D', 80, 'mm', 'Diámetro de la tubería', 'R:la brida'], ['T_{nave}', 31, '°C', 'Temperatura de la nave', 'T:las planchas']],
  f: ['El purgador de la línea', 'Las sábanas salen con cercos y el hotel las devuelve dobladas con mucha educación.', 'Tiras vapor bueno al desagüe y la presión de la línea se desinfla.', 'Vapor seco en la plancha. La sábana sale lisa y cruje al doblarla.'],
  p: {
    v: ['¿Cuánto ocupa un kilo de esa mezcla?', 'La media de lo que ocupan las dos fases, cada una con su parte.', 'Una nota media: vapor por su parte más líquido por la suya. El líquido suma tan poco que casi es una cortesía.'],
    h: ['¿Cuánta energía lleva cada kilo?', 'La del líquido más la parte que ya se ha evaporado por lo que cuesta evaporar.', 'La misma nota media escrita de otra forma: parte de agua a punto de hervir y añade solo la fracción que ha hervido.'],
    s: ['¿Y el desorden?', 'El del líquido más la parte evaporada por el salto.', 'Tercera vez con la misma receta. Vale para cualquier cosa que se cuente por kilo, y ese es el truco del tema.'],
    u: ['¿Y si no quiero contar el empujón?', 'La energía total menos presión por volumen.', 'En una tubería cada kilo lleva también el trabajo de empujar al de delante. Quítaselo y queda lo que guarda dentro.'],
    fv: ['Si miras dentro del tubo, ¿verías agua?', 'Lo que ocupa el vapor entre lo que ocupa todo.', 'Casi nada. Aunque haya bastantes kilos de agua, van en gotitas y no se ven. Por eso el vapor engaña.'] } },
'interpola-tabla': {
  h: 'La única tabla de vapor de la fábrica es una fotocopia de fotocopia y le falta justo la fila que hace falta. La jefa de turno quiere saber si por esa línea va vapor, agua o las dos cosas.',
  m: ['M:la línea de vapor', 'E:el medidor de energía de la línea'],
  mas: k => [['a', k.pa, k.a], ['b', k.pb, k.b]].flatMap(([z, q, o]) => [[`p_${z}`, q, 'bar', 'Presión de la fila ' + z, 'E:la fotocopia'], [`h_{L,${z}}`, o.hl, 'kJ/kg', 'Entalpía del líquido, fila ' + z, 'E:la fotocopia'], [`h_{V,${z}}`, o.hv, 'kJ/kg', 'Entalpía del vapor, fila ' + z, 'E:la fotocopia'], [`v_{L,${z}}`, o.vl, 'm³/kg', 'Volumen del líquido, fila ' + z, 'E:la fotocopia'], [`v_{V,${z}}`, o.vv, 'm³/kg', 'Volumen del vapor, fila ' + z, 'E:la fotocopia']]),
  s: [['L_{tub}', 34, 'm', 'Largo de la tubería', 'R:el pasillo'], ['T_{pas}', 28, '°C', 'Temperatura del pasillo', 'T:el pasillo']],
  f: ['La válvula del separador', 'El agua se queda en la línea y empieza a golpear en los codos.', 'Se escapa vapor por el desagüe y el suelo desaparece bajo la niebla.', 'El separador traga el agua y suelta un vapor seco que casi no se ve. La fotocopia se plastifica.'],
  p: {
    w: ['La presión cae entre dos filas. ¿Cuánto me he alejado de la primera?', 'Lo que has avanzado desde la primera fila entre lo que hay de una a otra.', 'Como leer una regla entre dos rayas. Si estás a mitad de camino en presión, das por hecho que todo lo demás va también a mitad.'],
    hL: ['¿Qué energía tiene ahí el agua a punto de hervir?', 'La de la primera fila más tu parte del salto.', 'Partes de la primera raya y andas la fracción que toca. Nada más.'],
    hV: ['¿Y el vapor recién hervido?', 'La misma fracción, en la columna del vapor.', 'Misma regla, otra columna. Esta casi no cambia entre filas, así que un despiste aquí se nota poco.'],
    x: ['Entonces, ¿agua, vapor o las dos cosas?', 'Lo que te separas del líquido entre lo que hay hasta el vapor.', 'Tu medidor marca algo entre las dos: va mezclado. Lo lejos que estés del agua te dice cuánto es ya vapor.'],
    v: ['¿Cuánto sitio pide cada kilo?', 'La media de los dos volúmenes, cada uno con su parte.', 'Cuidado con la fotocopia: en muchas tablas la columna del líquido va multiplicada por mil y se olvida.'],
    fv: ['¿Qué verías por una mirilla?', 'Lo que ocupa el vapor entre lo que ocupa todo.', 'Vapor por todas partes y algo de brillo en el suelo del tubo. La mitad de los kilos pueden ser agua y no verse.'] } },
'presion-ebullicion': {
  h: 'Un laboratorio quiere que un líquido hierva a otra temperatura sin tocar la calefacción. Tienen una bomba, una válvula y prisa. Falta decirles a qué presión dejar el matraz.',
  m: ['T:el matraz, con la tapa abierta', 'M:la ventana del laboratorio', 'E:la etiqueta del líquido', 'E:la etiqueta del líquido', 'P:el papel del encargo', 'M:el otro matraz, ya cerrado'],
  s: [['V_{mat}', 0.5, 'L', 'Volumen del matraz', 'P:el cuello del matraz'], ['m_{liq}', 0.31, 'kg', 'Peso del líquido', 'B:la balanza de la mesa']],
  f: ['El dial de la bomba', 'La presión se queda baja: rompe a hervir a lo bruto, salpica y el líquido se va por la manguera.', 'La presión se queda alta. Se calienta, se calienta más y no sale ni una burbuja.', 'Una hilera de burbujas finitas justo en la temperatura que pedían.'],
  p: {
    p1: ['¿Qué presión lo hace hervir a la temperatura del encargo?', 'La normal por la exponencial del calor entre la constante, por lo que baja la inversa de la temperatura.', 'Tienes un punto seguro, el que hierve con la ventana abierta. La curva pasa por ahí y su forma la pone el calor de evaporar. Piénsalo en veces, no en restas: cada pocos grados multiplica.'],
    T2: ['Y el otro matraz, el que ya está cerrado, ¿a cuánto hierve?', 'La inversa de la temperatura es la inversa de la normal menos un trocito: constante entre calor, por el logaritmo de las veces que ha subido la presión.', 'La misma curva leída desde el otro eje. Lo que sale es una inversa: dale la vuelta al final o te saldrá un número ridículo.'],
    dp: ['Si se me va un grado, ¿cuánto se me va la presión?', 'El calor por la presión, entre la constante y la temperatura al cuadrado.', 'La cuesta en el punto de siempre. Sirve para saber cómo de fino hay que ser con el dial: unos pocos kilopascales por grado.'] } },
'turbina-vapor': {
  h: 'La central arranca mañana y el generador hay que tararlo hoy. El vapor entra a presión de submarino y sale casi al vacío. Si las cuentas del vapor fallan, o no da luz o se come las palas.',
  m: ['M:la tubería de entrada', 'T:la tubería de entrada', 'M:el condensador', 'P:la chapa de la turbina', 'E:la hoja del condensador', 'E:la hoja del condensador', 'E:la hoja del condensador', 'E:la hoja del condensador'],
  mas: k => [['T_a', k.ta, '°C', 'Primera fila de la tabla', 'E:la tabla de vapor'], ['h_a', k.A[0], 'kJ/kg', 'Entalpía en esa fila', 'E:la tabla de vapor'], ['s_a', k.A[1], 'kJ/(kg K)', 'Entropía en esa fila', 'E:la tabla de vapor'], ['T_b', k.tb, '°C', 'Segunda fila de la tabla', 'E:la tabla de vapor'], ['h_b', k.Z[0], 'kJ/kg', 'Entalpía en esa fila', 'E:la tabla de vapor'], ['s_b', k.Z[1], 'kJ/(kg K)', 'Entropía en esa fila', 'E:la tabla de vapor']],
  s: [['L_{pala}', 0.71, 'm', 'Largo de la última pala', 'R:la última rueda'], ['T_{sala}', 34, '°C', 'Temperatura de la sala', 'T:la barandilla']],
  f: ['La carga del generador', 'Al generador le falta par: la turbina se embala, aúlla y salta la protección.', 'La turbina no puede con él. Baja de vueltas, las luces parpadean y se cala con un gemido.', 'Se clava en tres mil vueltas. Un zumbido grave, y en el pueblo ni se han enterado.'],
  p: {
    h1: ['¿Con cuánta energía entra cada kilo?', 'La de la primera fila más la parte del salto que toca por temperatura.', 'La tabla no trae justo tu temperatura. Miras entre qué dos filas cae y cuánto has avanzado. Tres cuartos del camino, tres cuartos del salto.'],
    s1: ['¿Y con cuánto desorden?', 'La misma fracción en la columna de al lado.', 'Parece un dato de relleno y es la llave: una turbina perfecta no toca este número.'],
    xs: ['Si fuera perfecta, ¿saldría seco?', 'Lo que se separa el desorden de entrada del desorden del agua, entre lo que hay hasta el vapor.', 'A la salida hay muy poca presión y está templado. Con ese desorden no llega para ser todo vapor: una parte sale en gotas. Esas son las que muerden las palas.'],
    hs: ['¿Cuánta energía se llevaría?', 'La del líquido más la parte de vapor por lo que cuesta evaporar.', 'Ya sabes cuánto es vapor. La nota media de siempre.'],
    ws: ['¿Cuánto le sacaría la turbina perfecta?', 'Lo que traía menos lo que se lleva.', 'No le da tiempo a perder calor. Lo que le falta al vapor al salir está en el eje.'],
    w: ['¿Y la nuestra?', 'La nota de la turbina por lo que sacaría la perfecta.', 'Aquí se multiplica: una turbina de verdad da menos. En un compresor sería al revés, porque ahí se gasta más.'],
    h2: ['¿Con qué sale entonces el vapor?', 'Lo que traía menos lo que ha dejado en el eje.', 'Lo que no has aprovechado no se esfuma: sigue en el vapor. Sale con más energía que en el caso perfecto.'],
    x2: ['¿Y las gotas?', 'Lo que se separa del líquido la energía real, entre lo que cuesta evaporar.', 'Ironías: como es peor, sale más seca. Los roces han reevaporado parte de las gotas y las palas lo agradecen.'],
    s2: ['¿Cuánto desorden ha metido?', 'El del líquido más la parte real de vapor por el salto.', 'Compáralo con el de entrada. Si te saliera menor, habrías inventado algo ilegal.'] } },
'acido-cianhidrico': {
  h: 'Un almacén de productos químicos sin aire acondicionado, en junio. En el bidón hay algo que no se debe oler. La única información es un informe viejo con dos rectas, escritas con el logaritmo de antes.',
  m: ['E:la recta del sólido, en el informe', 'E:la recta del sólido, en el informe', 'E:la recta del líquido, en el informe', 'E:la recta del líquido, en el informe', 'E:la etiqueta del bidón'],
  s: [['T_{alm}', 301, 'K', 'Temperatura del almacén', 'T:la estantería'], ['m_{bid}', 58, 'kg', 'Peso del bidón', 'B:la carretilla']],
  f: ['El termostato de la cámara', 'Se congela entero, el bidón se abomba y hay que esperar días para moverlo.', 'Empieza a hervir dentro. La tapa se hincha, suena la alarma y todo el polígono a la calle.', 'Se queda líquido y quieto. La alarma, callada. Nadie respira hondo, por si acaso.'],
  p: {
    ls: ['¿Cuánto cuesta pasarlo de sólido a gas?', 'La constante del gas por la cuesta del sólido, y por 2,3 porque el logaritmo es decimal.', 'La cuesta de la recta es el calor disfrazado. Pero está escrita en base diez y la física habla en base e. Cambiar de idioma cuesta un factor 2,3.'],
    lv: ['¿Y de líquido a gas?', 'Lo mismo con la cuesta del líquido.', 'La recta del líquido es más tumbada: ya está medio suelto y cuesta menos.'],
    lf: ['¿Y fundirlo?', 'Lo de sólido a gas menos lo de líquido a gas.', 'No hay ninguna recta de fusión en el informe, ni falta. Es la diferencia entre subir desde la calle o desde el primero.'],
    T3: ['¿A qué temperatura empieza a haber líquido?', 'La diferencia de cuestas entre la diferencia de constantes.', 'Donde se cruzan las dos rectas hay las tres cosas a la vez. En qué base esté el logaritmo da igual para un cruce.'],
    p3: ['¿Con qué presión?', 'Diez elevado a lo que da la recta en ese punto.', 'Deshaces el logaritmo con la misma base con la que se hizo. Si usas la otra, te vas por un factor de cientos.'],
    Tb: ['¿A cuánto hierve con la tapa abierta?', 'La cuesta del líquido entre su constante menos el logaritmo de la presión del aire.', 'Hierve cuando su vapor iguala al aire de la calle. Metes ahí la presión de siempre y despejas. Compáralo con el termómetro del almacén y sabrás si hay prisa.'] } },
'silla-hielo': {
  h: 'Terraza montada sobre un lago helado. El dueño quiere sillas de patas finas porque quedan bien en las fotos. El del seguro quiere saber si alguien va a acabar en el agua antes del segundo vermú.',
  m: ['B:la silla con el cliente encima', 'T:el hielo de la terraza', 'R:las patas del modelo fino', 'E:la ficha del hielo', 'E:la ficha del hielo', 'E:la ficha del hielo'],
  mas: () => [['g', 9.81, 'm/s²', 'Gravedad', 'P:la ficha del seguro'], ['T_0', 273.15, 'K', 'A la que funde sin apretar', 'T:un cubo con hielo y agua']],
  s: [['e', 34, 'cm', 'Grosor del hielo', 'R:un agujero en el hielo'], ['h_{silla}', 46, 'cm', 'Altura del asiento', 'R:la silla']],
  f: ['Los tacos de las patas', 'Las cuatro patas se hunden a la vez, despacito, con el cliente mirando el móvil.', 'Tacos como platos. No se hunde, pero la silla parece de hospital y el dueño se niega.', 'El hielo cruje una vez, por educación, y aguanta. Sale otra ronda.'],
  p: {
    dp: ['¿Cuánto hay que apretar para fundir ese hielo sin calentarlo?', 'El calor de fundir entre lo que cambia de volumen, por el logaritmo de lo que baja la temperatura.', 'El agua ocupa menos que el hielo, así que apretando ayudas a que se funda. Pero ayuda poquísimo: dos grados cuestan más de 250 atmósferas.'],
    A: ['¿Cómo de fina puede ser la pata?', 'El peso entre esa presión.', 'La presión es peso repartido. Si reparte en menos sitio, aprieta más. Sale algo como la punta de cuatro lápices, así que la presión no suele ser el problema.'],
    dp2: ['¿Y el modelo fino, cuánto aprieta?', 'El peso entre el área de sus patas.', 'La cuenta del tacón de aguja. Ojo, que el área ya es la de las cuatro juntas.'],
    T2: ['¿A qué temperatura empieza a ceder con esas?', 'La de fundir normal, rebajada por la presión, el cambio de volumen y el calor de fundir.', 'La misma frontera mirada desde la presión. Si el hielo de esta noche está más frío que eso, a dormir.'] } },
'hielo-comprimido': {
  h: 'Una prensa de laboratorio, un cilindro de hielo y una apuesta: ¿funde antes si aprietas despacio o si le pegas un mazazo? Los de la bata dicen que da igual. No da igual.',
  m: ['T:el cilindro de hielo', 'T:un cubo con hielo y agua', 'B:una probeta de agua', 'B:un taco de hielo', 'E:la ficha del hielo', 'E:la ficha del hielo', 'E:la ficha del hielo', 'E:la ficha del hielo'],
  mas: () => [['p_0', 101325, 'Pa', 'Presión del laboratorio', 'M:el laboratorio']],
  s: [['L_{cil}', 80, 'mm', 'Largo del cilindro', 'R:el cilindro']],
  f: ['La rueda de la prensa', 'Se oye crujir y nada más. El hielo sale entero y con cara de satisfecho.', 'Se funde de golpe, el pistón cae y el agua sale por la junta como un cuchillo.', 'Una gota en el borde justo cuando la aguja llega a tu marca. Alguien paga los cafés.'],
  p: {
    pf: ['¿Cuánto hay que apretar para que funda un grado antes?', 'El calor de fundir entre la temperatura y el cambio de volumen.', 'Negativa: al apretar, funde antes. Y enorme, porque entre hielo y agua el volumen cambia muy poco. Un grado, más de 120 atmósferas.'],
    piv: ['¿Y si lo encierro y lo caliento un grado, cuánto empuja?', 'Lo que se dilata entre lo que se deja apretar.', 'Aquí no se funde nada: quiere crecer, no puede y empuja. Es otro número y se confunde mucho con el anterior.'],
    piso: ['Apretando despacio, ¿cuándo cede?', 'La del laboratorio más el calor de fundir entre el cambio de volumen, por el logaritmo de las temperaturas.', 'Despacio, el calor se escapa y sigue igual de frío. Solo sube la presión hasta topar con la frontera del agua.'],
    Tad: ['¿Y de un mazazo?', 'La temperatura en la que se cruzan la línea del hielo apretado de golpe y la frontera del agua.', 'De golpe no le da tiempo a soltar calor y se calienta algo. Va hacia la frontera por su propio pie, y la frontera viene hacia él.'],
    pad: ['¿Con cuánta presión, entonces?', 'La del laboratorio más el factor del hielo por el logaritmo de lo que se ha calentado.', 'Ya sabes dónde se cruzan; solo falta leer la altura. Tiene que salir menos que apretando despacio.'] } },
'polimero-vacio': {
  h: 'Una empresa de moldes tiene un plástico que se niega a cuajar en el taller. Meterlo en la nevera estropea la pieza. Alguien ha dicho «¿y si le quitamos aire?» y todos se han reído menos una.',
  m: ['T:una muestra que empieza a fundir', 'M:el taller', 'T:el molde', 'E:la etiqueta del plástico'],
  s: [['m_{pieza}', 0.42, 'kg', 'Peso de la pieza', 'B:la mesa de moldes'], ['H_{taller}', 55, '%', 'Humedad del taller', 'H:el taller']],
  f: ['La bomba de vacío', 'Sigue hecho una sopa. Al abrir el molde se va por el suelo.', 'Cuaja en un segundo, se hincha de más y revienta la junta del molde.', 'Se pone mate de fuera adentro y sale de una pieza. La que no se rio pide un aumento.'],
  p: {
    p1: ['¿Cuánto aire hay que quitar?', 'La del taller por el cociente entre la temperatura a la que funde y la del molde.', 'En este plástico la presión por la temperatura da siempre lo mismo. Quieres más temperatura, pues menos presión. Y no hace falta tanto vacío como parece.'],
    sl: ['¿Cómo de fino hay que ser con la bomba?', 'Menos la presión entre la temperatura.', 'Cuesta abajo y muy suave: unos cientos de pascales por grado. Al revés que casi todo, aquí apretar lo derrite.'],
    dv: ['¿Y por qué al cuajar empuja el molde?', 'El calor de fundir entre la temperatura y la cuesta; al final, el calor entre la presión, con signo menos.', 'Si apretar lo derrite, es que derretido ocupa menos. Como el hielo: al cuajar crece. Lo dice el signo, sin haber medido un solo volumen.'] } },
'silicio-latente': {
  h: 'En una planta que recubre espejos de telescopio se evapora metal fundido en una cámara. La potencia del horno la puso alguien «a sentimiento» y los espejos salen con ronchas.',
  m: ['E:la curva pegada en el horno', 'E:la curva pegada en el horno', 'E:la etiqueta del lingote', 'T:el crisol'],
  s: [['m_{ling}', 1.8, 'kg', 'Peso del lingote', 'B:la mesa'], ['A', 19.93, '-', 'La otra constante de la curva', 'E:la curva pegada en el horno']],
  f: ['La potencia del horno', 'El metal se queda en el crisol, brillante e inútil. El espejo sale transparente.', 'Hierve a borbotones, salpica y el espejo parece una pared con gotelé.', 'Una niebla que no se ve y, a los diez minutos, un espejo en el que da apuro mirarse.'],
  p: {
    l: ['¿Cuánta energía se lleva cada kilo que se evapora?', 'La constante del metal por la primera constante menos la segunda por la temperatura.', 'La curva de la presión lleva escondido el calor: cuanto más se dispara, más cuesta arrancar. Al derivar, el número suelto desaparece. No busques para qué sirve.'],
    ds: ['¿Y cuánto se desordena?', 'Ese calor entre la temperatura.', 'De líquido apretado a átomos sueltos, a temperatura fija. Repartes y listo. En casi todos los metales sale parecido por cada átomo.'],
    dl: ['Si subo cien grados más, ¿ahorro?', 'La constante del metal por la segunda constante, por los grados.', 'Cuanto más caliente, menos agarrados están ya. Ahorras algo, pero es una miseria frente al total.'] } },
'august-extendida': {
  h: 'Una empresa ha comprado una ecuación «definitiva» para el vapor de agua y quiere meterla en el ordenador de una central. Antes de que mande sobre válvulas de verdad, alguien tiene que buscarle las cosquillas.',
  m: ['E:el contrato de la ecuación', 'E:el contrato de la ecuación', 'E:el contrato de la ecuación', 'E:el contrato de la ecuación', 'E:la ficha del agua', 'T:la caldera de pruebas', 'E:la ficha del agua'],
  s: [['p_c', 22.06, 'MPa', 'Presión crítica', 'E:la ficha del agua']],
  f: ['El tope de temperatura del programa', 'El ordenador se niega a pasar de ahí y la caldera trabaja a medio gas, humillada.', 'Le dejas usarla cerca del límite. Predice calor donde ya no hay y las válvulas bailan solas.', 'La usa donde se defiende y salta a las tablas donde miente. La empresa pide que le devuelvan parte del dinero.'],
  p: {
    res: ['En el punto en que líquido y vapor se confunden, ¿acierta?', 'La suma de tres de las constantes; la del logaritmo no cuenta.', 'Allí presión y temperatura valen uno, en proporción. Su logaritmo es cero, así que la ecuación debería dar cero. Lo que se aparte de cero es su error.'],
    tr: ['¿A qué fracción de ese límite está la caldera?', 'La temperatura de la caldera entre la del límite, las dos en kelvin.', 'La ecuación no entiende de grados, solo de fracciones. Con kelvin; con grados corrientes la fracción no significa nada.'],
    l: ['¿Qué calor de evaporar lleva escondido?', 'La constante del agua por la temperatura límite, por la suma de los tres términos.', 'Toda curva de presión esconde un calor en su cuesta. Se deriva término a término y se compara con la tabla de verdad.'],
    lc: ['¿Y en el límite?', 'La misma cuenta con la fracción igual a uno.', 'Líquido y vapor ya son lo mismo: cruzar no cuesta nada. Si la ecuación te cobra por cruzar, la has pillado.'] } },
'latente-dos-medidas': {
  h: 'Una olla con ventanita, un manómetro algo torcido y un termopar pegado con cinta. Con eso, dicen, se puede saber cuánto cuesta evaporar agua sin medir ni un julio. Hay quien no se lo cree.',
  m: ['T:la olla, primera lectura', 'M:la olla, primera lectura', 'T:la olla, segunda lectura', 'M:la olla, segunda lectura', 'E:la etiqueta del agua', 'P:el papel del reto'],
  s: [['m_{agua}', 0.85, 'kg', 'Agua en la olla', 'B:la balanza'], [L`\dot Q_{pl}`, 1.2, 'kW', 'Potencia de la placa', 'W:el cable de la placa']],
  f: ['La marca de tiza en el manómetro', 'La aguja pasa de largo por encima de la tiza. Risitas al fondo.', 'El agua llega a la temperatura y la aguja se queda por debajo de la tiza. Alguien recoge su dinero.', 'La aguja se para encima de la tiza. Silencio, y luego alguien pregunta si eso se puede hacer con cualquier líquido. Sí.'],
  p: {
    a: ['¿Por qué no usar los grados tal cual?', 'La inversa de la primera temperatura menos la inversa de la segunda.', 'La curva de la presión está muy doblada. Si la dibujas contra la inversa de la temperatura, se endereza, y una recta se mide con dos puntos.'],
    b: ['¿Y la presión, cómo la pongo?', 'El logaritmo de las veces que ha subido la presión.', 'Lo que cuenta es por cuánto se ha multiplicado. Por eso da igual medir en bares o en lo que marque ese trasto, si es absoluta.'],
    l: ['¿Y el calor dónde está?', 'La constante del agua por lo que sube el logaritmo, entre lo que baja la inversa de la temperatura.', 'Es la cuesta de la recta. Muy empinada quiere decir muy agarradas. Con dos lecturas malas de cocina te quedas cerquísima de los libros.'],
    p3: ['¿Adivinas lo que marcará a mitad de camino?', 'La primera presión por la exponencial del calor entre la constante, por lo que baja la inversa.', 'La recta ya es tuya, así que puedes predecir sitios donde no has medido. No hagas la media de las dos presiones: la curva va por debajo.'] } },
};
for (const x of problemas) {
  const c = CAPA[x.id], g0 = x.gen;
  x.gen = r => {
    const g = g0(r), k = g.ctx || {}; delete g.ctx; g.historia = c.h;
    g.datos.forEach((o, i) => { o.mide = mide(c.m[i]); });
    if (c.mas) g.datos.push(...c.mas(k).map(extra));
    g.sobran = c.s.map(e => extra(e.map((z, i) => i === 1 && typeof z === 'function' ? z(k) : z))); g.desenlace = { mando: c.f[0], corto: c.f[1], largo: c.f[2], bien: c.f[3] };
    for (const o of g.datos) o.v = +o.v.toPrecision(9);
    // un error típico que con esta semilla cae dentro de la tolerancia no se avisa
    for (const p of g.pasos) { [p.duda, p.lee, p.idea] = c.p[p.id]; p.errores = p.errores.filter(e => Math.abs(e.valor - p.valor) > (p.tolAbs ?? p.tol * Math.abs(p.valor))); }
    return g;
  };
}

export default {
  id: 'fases', titulo: 'Cambios de fase y máquinas frigoríficas', corto: 'Fases y frigoríficos',
  conceptos, preguntas, derivaciones, problemas,
};
