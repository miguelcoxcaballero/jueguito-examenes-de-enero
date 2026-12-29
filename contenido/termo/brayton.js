// Termodinámica, 2.º parcial · Ciclos en sistemas con flujo: Brayton.
import { n, nt, entre, elige } from '../../nucleo/util.js';
const t = String.raw;
const K = 2 / 7, R = 287, CP = 1004.5; // aire: (γ−1)/γ, J/(kg K), J/(kg K)
const d = (s, v, u, nombre, m) => ({ s, v, u, n: nombre, ...(m && { mide: { con: m.split("|")[0], en: m.split("|")[1] } }) }); // m: "aparato|sitio"
const F = (tex, nombre, modo, cuando, lee) => ({ tex, nombre, modo, cuando, lee });
/** Pregunta: la primera opción es la buena (el juego baraja). */
const Q = (id, concepto, nivel, enunciado, opciones, porque) => ({ id, concepto, nivel, enunciado, opciones, correcta: 0, porque });
/** Paso de demostración: objetivo, línea buena, justificación y falsos [tex, error]. */
const D = (objetivo, tex, porque, ...falsos) => ({ objetivo, tex, porque, falsos: falsos.map(([x, error]) => ({ tex: x, error })) });
/** Paso numérico. o = {tol|tolAbs, f: fórmula, p: porqué, i: pista, x: falsos [tex, error], e: errores [valor, msg]}. */
const P = (id, pide, s, u, valor, o) => ({
  id, pide, s, u, valor, ...(o.tolAbs ? { tolAbs: o.tolAbs } : { tol: o.tol ?? 0.02 }), formula: o.f, porque: o.p, pista: o.i,
  falsos: o.x.map(([tex, error]) => ({ tex, error })), errores: (o.e || []).filter(([v]) => Number.isFinite(v)).map(([v, msg]) => ({ valor: v, msg })),
});
/** Brayton real de gas perfecto. cp en kJ/(kg K). */
const ciclo = (T1, T3, pi, ec, et, cp) => {
  const y = pi ** K, T2s = T1 * y, T2 = T1 + (T2s - T1) / ec, T4s = T3 / y, T4 = T3 - et * (T3 - T4s);
  const wc = cp * (T2 - T1), wt = cp * (T3 - T4), w = wt - wc, qa = cp * (T3 - T2);
  return { y, T2s, T2, T4s, T4, wc, wt, w, qa, eta: w / qa };
};

const conceptos = [
  {
    id: 'construccion', titulo: 'Cómo se construye el Brayton',
    idea: 'Comprime aire frío, caliéntalo a presión constante y expándelo: el gas caliente devuelve más trabajo del que costó comprimirlo.',
    teoria: [
      t`Es el ciclo de la turbina de gas. 1→2, compresor. 2→3, cámara de combustión, calor $q_a$ a presión constante. 3→4, turbina. 4→1, el gas caliente se va a la atmósfera y entra aire nuevo; se modela como una cesión de calor a $p_1$ constante. En la realidad la instalación es abierta, pero el balance es el mismo que si el ciclo se cerrara.`,
      t`El parámetro clave es la **relación de compresión** $\pi_c=p_2/p_1$, un cociente de presiones (no de volúmenes, como en Otto).`,
      t`Hipótesis del ciclo ideal, que se escriben: gas perfecto, compresor y turbina isentrópicos, sin pérdidas de presión en cámara ni conductos, energía cinética despreciable y masa de combustible despreciable frente a la de aire.`,
      t`¿Por qué sobra trabajo si se sube y se baja entre las mismas presiones? Porque el salto de temperatura entre dos isóbaras es proporcional a la temperatura de partida: $T_{2s}-T_1=T_1(y-1)$ y $T_3-T_{4s}=T_{4s}(y-1)$, con $T_{4s}>T_1$. En el diagrama T-s las isóbaras se abren hacia arriba. Es lo mismo que decir que el gas caliente ocupa más y da más por cada bar ($-\int v\,dp$).`,
      t`Cada elemento es un balance del tema anterior: $w_c=c_p(T_2-T_1)$, $q_a=c_p(T_3-T_2)$, $w_t=c_p(T_3-T_4)$ y $|q_c|=c_p(T_4-T_1)$. El neto es $w=w_t-w_c=q_a-|q_c|$.`,
    ],
    formulas: [
      F(t`w=w_t-w_c`, 'Trabajo neto', 'deduce', t`Siempre; con $w_t=c_p(T_3-T_4)$ y $w_c=c_p(T_2-T_1)$`, 'Te quedas con lo que da la turbina menos lo que se traga el compresor.'),
      F(t`q_a=c_p\,(T_3-T_2)`, 'Calor aportado', 'deduce', 'Sin regenerador', 'El combustible solo paga desde donde te dejó el compresor hasta la temperatura máxima.'),
    ],
    trampa: 'Olvidar que la turbina mueve el compresor. El rendimiento usa el trabajo neto, no el de la turbina.',
    ejemplo: t`$T_1=300$ K, $\pi_c=8$, $T_3=1500$ K, ideal: $8^{0{,}2857}=1{,}811$; $w_c=244{,}5$ y $w_t=674{,}9$ kJ/kg. Quedan 430 kJ/kg.`,
  },
  {
    id: 'rend-ideal', titulo: 'Rendimiento del ciclo ideal',
    idea: t`Solo depende de la relación de compresión: $\eta=1-1/y$, con $y=\pi_c^{(\gamma-1)/\gamma}$.`,
    teoria: [
      t`La abreviatura $y=\pi_c^{(\gamma-1)/\gamma}$ acorta todo el tema: es por cuánto se multiplica la temperatura en un compresor perfecto. Compresor ideal: $T_2=yT_1$. Turbina ideal: $T_3=yT_4$. Es la misma $y$ porque las presiones son las mismas en las dos máquinas.`,
      t`De ahí, $T_2/T_1=T_3/T_4$ y $T_3-T_2=y(T_4-T_1)$. Al escribir $\eta=1-|q_c|/q_a$ el paréntesis se cancela y queda $1-1/y$.`,
      t`$T_3$ desaparece: en el ciclo ideal quemar más no mejora el rendimiento, aunque sí el trabajo por kilo. En el ciclo real deja de ser cierto.`,
      t`También puede escribirse con la relación de volúmenes del compresor, $\varphi=v_1/v_2$: como $T_2/T_1=\varphi^{\gamma-1}$, queda $\eta=1-1/\varphi^{\gamma-1}$, formalmente igual que en Otto. Cayó así en el primer parcial de 2025. No confundas $\varphi$ con $\pi_c$: $\pi_c=\varphi^\gamma$.`,
      t`Como $y=T_2/T_1$, el rendimiento es $1-T_1/T_2$. Siempre está por debajo de Carnot, $1-T_1/T_3$, porque $T_2<T_3$.`,
    ],
    formulas: [
      F(t`y=\pi_c^{(\gamma-1)/\gamma}`, 'La abreviatura', 'memoriza', t`Primer paso de cualquier Brayton: $T_{2s}=yT_1$ y $T_{4s}=T_3/y$`, 'Un único número dice por cuánto se multiplica la temperatura al comprimir, y es el mismo que la divide al expandir.'),
      F(t`\eta=1-\frac1y`, 'Rendimiento ideal', 'deduce', 'Solo si compresor y turbina son isentrópicos y no hay regenerador', 'De cada euro de combustible pierdes «uno partido por lo que se calienta el aire al comprimir». Aprieta más y pierdes menos.'),
    ],
    trampa: t`Aplicar $1-1/y$ a un ciclo que tiene rendimientos de compresor y turbina. Esa fórmula es solo del ideal.`,
    ejemplo: t`$\pi_c=8$: $\eta=1-8^{-0{,}2857}=0{,}448$. $\pi_c=16$: 0,547. Duplicar la presión sube 10 puntos.`,
  },
  {
    id: 'max-ideal', titulo: 'Trabajo máximo del ciclo ideal',
    idea: t`Con $T_1$ y $T_3$ fijas, el trabajo sube y luego baja al comprimir más. El máximo llega cuando $T_2=T_4$.`,
    teoria: [
      t`$T_1$ la pone el ambiente y $T_3$ los álabes. Solo queda por elegir $\pi_c$. Si $\pi_c\to1$, compresor y turbina recorren el mismo salto y $w=0$. Si $\pi_c$ es tan grande que $T_2=T_3$, no cabe calor y otra vez $w=0$. Entre los dos ceros hay un máximo.`,
      t`$\dfrac{w}{c_p}=T_3\Big(1-\dfrac1y\Big)-T_1(y-1)$. Se deriva respecto de $y$, que es función creciente de $\pi_c$ y tiene el máximo en el mismo punto: $T_3/y^2=T_1$, es decir, $y=\sqrt{T_3/T_1}$.`,
      t`En ese punto $T_2=T_4=\sqrt{T_1T_3}$: la salida del compresor y la de la turbina están a la misma temperatura. Y el trabajo es un cuadrado: $w_{max}=c_p\big(\sqrt{T_3}-\sqrt{T_1}\big)^2$.`,
      t`La segunda derivada, $-2T_3/y^3$, es negativa: es un máximo. El rendimiento en ese punto vale $1-\sqrt{T_1/T_3}$.`,
    ],
    formulas: [
      F(t`y^2=\frac{T_3}{T_1}`, 'Compresión de trabajo máximo (ideal)', 'deduce', t`Luego $\pi_c=y^{\gamma/(\gamma-1)}=(T_3/T_1)^{1{,}75}$ con aire`, 'La temperatura del aire se multiplica dos veces por lo mismo: una en el compresor y otra en la llama.'),
      F(t`w_{max}=c_p\big(\sqrt{T_3}-\sqrt{T_1}\big)^2`, 'Trabajo máximo (ideal)', 'deduce', 'Con $T_1$ y $T_3$ fijas', 'Raíz de la caliente menos raíz de la fría, al cuadrado. No hay más jugo que ese.'),
    ],
    trampa: t`Pensar que más compresión da siempre más trabajo porque da más rendimiento. En el ideal $\eta$ crece siempre, pero $q_a$ se va a cero.`,
    ejemplo: t`$T_1=300$, $T_3=1500$ K: $\pi=5^{1{,}75}=16{,}7$, $w_{max}=460$ kJ/kg y $T_2=T_4=671$ K.`,
  },
  {
    id: 'ciclo-real', titulo: 'El ciclo real',
    idea: 'El compresor gasta más y la turbina da menos. Como el neto es la resta de dos números grandes, un fallo pequeño se nota mucho.',
    teoria: [
      t`Mismas presiones, dos rendimientos isentrópicos. Compresor (divide): $T_2=T_1\big(1+\frac{y-1}{\eta_c}\big)$. Turbina (multiplica): $T_4=T_3\big[1-\eta_t\big(1-\frac1y\big)\big]$. En el diagrama T-s las líneas 1-2 y 3-4 se inclinan hacia la derecha: 2 y 4 quedan más calientes que 2s y 4s.`,
      t`El rendimiento es $\eta=\dfrac{(T_3-T_4)-(T_2-T_1)}{T_3-T_2}$. Ya no se simplifica y sí depende de $T_3$: con gas más caliente, el trabajo de la turbina crece y el gasto del compresor no, así que las pérdidas pesan menos.`,
      t`El compresor se come entre el 40 y el 65 % del trabajo de la turbina. Es la gran diferencia con un ciclo de vapor, donde se bombea líquido y la bomba apenas gasta.`,
      t`Con máquinas malas el neto puede ser nulo o negativo. Con $T_1=300$, $T_3=900$ K, $\pi_c=6$ y rendimientos de 0,70 el compresor pide un 14 % más de lo que da la turbina: el conjunto no puede ni moverse a sí mismo.`,
      t`Atención al $q_a$: como el compresor real calienta más el aire, $T_2>T_{2s}$ y el calor aportado es algo menor que en el ideal. No compensa el trabajo perdido.`,
    ],
    formulas: [
      F(t`T_2-T_1=\frac{T_{2s}-T_1}{\eta_c}`, 'Compresor real', 'memoriza', 'Compresor divide', 'El compresor real calienta el aire más de la cuenta.'),
      F(t`T_3-T_4=\eta_t\,(T_3-T_{4s})`, 'Turbina real', 'memoriza', 'Turbina multiplica', 'La turbina real enfría el gas menos de la cuenta.'),
      F(t`\eta=\frac{w}{q_a}`, 'Rendimiento', 'deduce', 'Con las temperaturas reales 2 y 4, una a una', 'Lo que te llevas partido por lo que has quemado.'),
    ],
    trampa: t`Calcular $\eta=1-\frac{T_{4s}-T_1}{T_3-T_{2s}}$ en un ciclo con pérdidas. Eso es el ideal: hay que usar 2 y 4, no 2s y 4s.`,
    ejemplo: t`$T_1=288$, $T_3=1400$ K, $\pi_c=12$, $\eta_c=0{,}85$, $\eta_t=0{,}88$: $T_2=638{,}3$ K, $T_4=773{,}7$ K, $w=277{,}2$ y $q_a=765{,}1$ kJ/kg, $\eta=0{,}362$. El ideal daría 0,508.`,
  },
  {
    id: 'porque-maximo', titulo: t`Por qué $w$ y $\eta$ reales tienen un máximo`,
    idea: t`El trabajo tiene su máximo primero; el rendimiento, después. En el máximo de trabajo el rendimiento todavía está subiendo.`,
    teoria: [
      t`**Trabajo.** Al subir $\pi_c$ la turbina da más, pero cada vez menos (el término $1-1/y$ se satura), mientras que el compresor pide cada vez más (crece con $y$). Al final gana el compresor y el neto baja.`,
      t`**Rendimiento.** Al principio sube, como en el ideal. Pero en el real el trabajo neto se hace cero antes de que se anule el calor aportado, y con $w=0$ es $\eta=0$. Si empieza en cero y acaba en cero, tiene un máximo.`,
      t`Derivando el trabajo real sale la misma cuenta que en el ideal, con $\eta_c\eta_t$ dentro: $y=\sqrt{\eta_c\eta_tT_3/T_1}$, y el máximo vale $w_{max}=\frac{c_pT_1}{\eta_c}(y-1)^2$. Las pérdidas adelantan el máximo de trabajo.`,
      t`Orden de los máximos: $\eta'=\dfrac{w'q_a-wq_a'}{q_a^2}$. En el máximo de $w$ es $w'=0$, y $q_a'<0$ porque $T_2$ sube con $\pi_c$. Queda $\eta'=-wq_a'/q_a^2>0$: el rendimiento sigue creciendo, luego su máximo está a mayor $\pi_c$.`,
      t`Consecuencia de diseño: un motor de avión se acerca al máximo de trabajo específico (menos aire, motor más pequeño y ligero); una central se acerca al de rendimiento (menos combustible). En la práctica se elige entre los dos.`,
    ],
    formulas: [
      F(t`y^2=\eta_c\,\eta_t\,\frac{T_3}{T_1}`, 'Compresión de trabajo máximo (real)', 'deduce', t`De $dw/dy=0$; después $\pi_c=y^{\gamma/(\gamma-1)}$`, 'La misma receta que con máquinas perfectas, rebajada por lo malas que sean las tuyas.'),
      F(t`\pi_{\eta\,max}>\pi_{w\,max}`, 'Orden de los máximos', 'memoriza', 'La demostración es una línea', 'Para gastar poco hay que apretar más el aire que para sacar mucho.'),
    ],
    trampa: t`Decir que el máximo de rendimiento está donde $T_2=T_4$. Eso es el máximo de trabajo, y solo en el ciclo ideal.`,
    ejemplo: t`$T_1=300$, $T_3=1500$ K, $\eta_c=0{,}90$, $\eta_t=0{,}92$: trabajo máximo en $\pi_c=12{,}0$ (358 kJ/kg) y rendimiento máximo (0,48) en $\pi_c=37{,}6$.`,
  },
  {
    id: 'subir-t3', titulo: t`Subir $T_3$`,
    idea: t`Si sube la temperatura de entrada a la turbina crecen a la vez el trabajo máximo, el rendimiento máximo y las dos relaciones de compresión óptimas.`,
    teoria: [
      t`$T_3$ es la temperatura de entrada a la turbina. Al subirla, la turbina da más y el compresor gasta lo mismo: el neto crece y las irreversibilidades pesan menos en proporción.`,
      t`De $\pi_{w\,max}\propto T_3^{1{,}75}$ se ve que la relación óptima de trabajo sube. La de rendimiento también, porque el punto en que el neto se anula se aleja.`,
      t`Si $T_3$ baja, bajan las cuatro cosas. En el plano $\eta$-$w$, cada $T_3$ da un lazo que sale del origen y vuelve al eje; los lazos de $T_3$ menor quedan dentro de los de $T_3$ mayor.`,
      t`El límite es tecnológico: materiales, recubrimientos y refrigeración de los álabes.`,
      t`Recuerda el contraste: en el ciclo ideal simple el rendimiento no depende de $T_3$; en el real y en el regenerativo, sí.`,
    ],
    formulas: [F(t`T_3\uparrow\;\Rightarrow\;w,\;\eta,\;\pi_{opt}\uparrow`, 'Efecto de la temperatura de turbina', 'memoriza', 'Máximos del ciclo real; ha caído en 2018 y 2022', 'Gas más caliente en la turbina: más potencia, menos gasto, y conviene comprimir más en los dos casos.')],
    trampa: t`Contestar con la fórmula ideal que «el rendimiento no depende de $T_3$» en una pregunta sobre el ciclo real.`,
    ejemplo: t`Con $T_1=300$ K, $\eta_c=0{,}90$ y $\eta_t=0{,}92$. A 1200 K: 225 kJ/kg en $\pi=8{,}1$ y $\eta=0{,}409$ en 20,4. A 1800 K: 505 kJ/kg en 16,5 y $\eta=0{,}529$ en 61,6.`,
  },
  {
    id: 'regeneracion', titulo: 'Regeneración',
    idea: 'El escape sale caliente y el aire comprimido entra más frío: pásale calor de uno a otro y quema menos combustible.',
    teoria: [
      t`Si $T_4>T_2$, un intercambiador (regenerador) calienta el aire comprimido con los gases de escape. El aire entra en la cámara a $T_{2r}$ en lugar de a $T_2$ y la cámara solo aporta de 2r a 3.`,
      t`**El trabajo no cambia**: ninguna de las cuatro temperaturas de las turbomáquinas se ha movido. Baja $q_a$ y por eso sube $\eta$. Quien diga que regenerar da más potencia se equivoca (y si se cuentan las pérdidas de presión del aparato, hasta la baja un poco).`,
      t`La eficacia compara lo que se calienta el aire con lo máximo posible, que es llegar a $T_4$: $\varepsilon_R=\dfrac{T_{2r}-T_2}{T_4-T_2}$. Con gastos y $c_p$ iguales, los gases se enfrían lo mismo que se calienta el aire: $T_{4r}=T_4-(T_{2r}-T_2)$.`,
      t`Una eficacia necesaria mayor que 1 significa que pides algo imposible: calentar el aire por encima de la temperatura del escape.`,
      t`Ventajas: sube el rendimiento y baja la $\pi_c$ óptima, con lo que el motor es más sencillo. Inconvenientes: peso, volumen, coste, ensuciamiento y pérdidas de presión. En aviones casi nunca compensa, y con las $\pi_c$ de 30 a 50 que usan ni siquiera hay margen, porque $T_4<T_2$.`,
    ],
    formulas: [
      F(t`\varepsilon_R=\frac{T_{2r}-T_2}{T_4-T_2}`, 'Eficacia del regenerador', 'memoriza', t`Solo si $T_4>T_2$`, 'Lo que has calentado el aire, partido por lo que habrías podido calentarlo si igualara al escape.'),
      F(t`q_a=c_p\,(T_3-T_{2r})`, 'Calor con regenerador', 'deduce', 'El trabajo es el del ciclo sin regenerador', 'Quemas solo lo que falta desde donde te ha dejado el escape.'),
    ],
    trampa: t`Aplicar $\varepsilon_R$ sin mirar si $T_4>T_2$. Si no lo es, el regenerador enfría el aire y gastas más.`,
    ejemplo: t`El ciclo de $\pi_c=12$ anterior con $\varepsilon_R=0{,}8$: $T_{2r}=638{,}3+0{,}8\cdot135{,}4=746{,}6$ K, $q_a=656{,}3$ kJ/kg y $\eta=0{,}422$ (antes 0,362).`,
  },
  {
    id: 'regen-ideal', titulo: 'Rendimiento regenerativo ideal',
    idea: t`Al revés que en el ciclo simple: $\eta=1-\frac{T_1}{T_3}y$, así que conviene comprimir poco.`,
    teoria: [
      t`Ideal quiere decir $\eta_c=\eta_t=\varepsilon_R=1$. El aire llega hasta $T_{2r}=T_4$ y los gases bajan hasta $T_2$. Entonces $q_a=c_p(T_3-T_4)$, que coincide con el trabajo de la turbina, y $|q_c|=c_p(T_2-T_1)$, que coincide con el del compresor.`,
      t`Sustituyendo $T_2=yT_1$ y $T_4=T_3/y$ y usando $y-1=y(1-1/y)$ queda $\eta=1-\frac{T_1}{T_3}\pi_c^{(\gamma-1)/\gamma}$.`,
      t`Cuanto menor es $\pi_c$, mejor. En el límite $\pi_c\to1$ se alcanza el rendimiento de Carnot, $1-T_1/T_3$, porque el calor se toma casi a $T_3$ y se cede casi a $T_1$. Pero ahí el trabajo tiende a cero: es un límite, no un punto de funcionamiento.`,
      t`Aquí $T_3$ sí aparece, y por eso en regenerativo subirla mejora el rendimiento incluso en el caso ideal.`,
    ],
    formulas: [F(t`\eta=1-\frac{T_1}{T_3}\,y`, 'Rendimiento regenerativo ideal', 'deduce', t`Todo ideal y $\varepsilon_R=1$`, 'Pierdes la proporción entre la calle y el fuego, y esa pérdida se agranda cuanto más comprimes.')],
    trampa: t`Usar esta expresión con $\varepsilon_R<1$ o con máquinas reales. En cuanto algo no es ideal, vuelve a las temperaturas una a una.`,
    ejemplo: t`$T_3/T_1=4$ y $\pi_c=5$: $\eta=1-1{,}584/4=0{,}604$. Sin regenerar, 0,369.`,
  },
  {
    id: 'limite-regen', titulo: 'Límite para regenerar',
    idea: t`Al comprimir más, $T_2$ sube y $T_4$ baja. Regenerar solo sirve por debajo de la $\pi_c$ en la que se cruzan.`,
    teoria: [
      t`Es la cuestión de enero de 2024. Con compresor y turbina ideales, $T_2=T_1y$ y $T_4=T_3/y$. La condición límite $T_2=T_4$ da $y^2=T_3/T_1$ y, deshaciendo el cambio, $\pi_{lim}=(T_3/T_1)^{\gamma/[2(\gamma-1)]}$.`,
      t`Hay que decir hacia qué lado: se puede regenerar con $\pi_c<\pi_{lim}$. Por encima, el escape está más frío que el aire comprimido y el regenerador trabaja al revés.`,
      t`En el ciclo ideal ese límite coincide con la $\pi_c$ de trabajo máximo: las dos cosas ocurren cuando $T_2=T_4=\sqrt{T_1T_3}$. También es el punto donde se cortan las curvas $\eta(\pi_c)$ simple y regenerativa, porque ahí el regenerador no transfiere nada.`,
      t`En el ciclo real las pérdidas calientan tanto 2 como 4, y el cruce se mueve: con máquinas de 0,90 y 0,92 entre 300 y 1200 K pasa de 11,3 a 11,8; si el compresor es mucho peor que la turbina puede incluso bajar un poco. Se iguala $T_1\big(1+\frac{y-1}{\eta_c}\big)=T_3\big[1-\eta_t\big(1-\frac1y\big)\big]$ y, multiplicando por $y$, sale una ecuación de segundo grado: $\frac{T_1}{\eta_c}y^2+\big[T_1\big(1-\frac1{\eta_c}\big)-T_3(1-\eta_t)\big]y-\eta_tT_3=0$. El trabajo máximo real queda a la izquierda del cruce: a potencia máxima hay margen para regenerar.`,
    ],
    formulas: [
      F(t`T_2=T_4`, 'Condición límite', 'memoriza', 'Ideal o real: iguala las dos temperaturas y despeja y', 'Cuando el aire comprimido sale tan caliente como el escape, ya no hay nada que recuperar.'),
      F(t`\pi_{lim}=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, 'Límite de regeneración (ideal)', 'deduce', 'Se regenera por debajo', 'Hasta aquí puedes comprimir sin que el aire salga ya más caliente que el escape.'),
    ],
    trampa: 'Dar la relación de compresión y no decir a qué lado se puede regenerar. Es la mitad de la respuesta.',
    ejemplo: t`$T_1=300$, $T_3=1200$ K: $\pi_{lim}=4^{1{,}75}=11{,}3$. Con $\pi_c=5$, $T_2=475$ y $T_4=757$ K: hay margen. Con $\pi_c=20$, 706 y 510 K: ya no.`,
  },
  {
    id: 'vdp', titulo: t`El trabajo de eje reversible es $-\int v\,dp$`,
    idea: t`En una máquina con flujo el trabajo es el área entre la curva y el eje de presiones. Con poco volumen se gasta poco.`,
    teoria: [
      t`En un cilindro cerrado y reversible el trabajo es $\int p\,dv$. En un volumen de control estacionario, reversible y sin cambios de cinética ni potencial, el trabajo de eje es $w_s=-\int v\,dp$. La diferencia entre los dos es el trabajo de flujo, $d(pv)$.`,
      t`Sale en dos líneas: $\delta q-\delta w_s=dh$, y con $\delta q=T\,ds$ y $dh=T\,ds+v\,dp$ queda $\delta w_s=-v\,dp$. Al comprimir $dp>0$ y el trabajo es negativo: lo recibe el fluido.`,
      t`Entre dos presiones dadas, gasta menos quien trabaja con menor volumen específico. Por eso una bomba de agua consume poquísimo (el agua ocupa unas mil veces menos que el aire) y por eso conviene comprimir en frío y expandir en caliente.`,
      t`Comparación clásica de 1 a 8 bar desde 300 K: isoterma $RT_1\ln8=179$ kJ/kg; adiabática $c_pT_1(y-1)=244{,}5$ kJ/kg. Enfriar durante la compresión ahorra un 27 %. En la isoterma, además, todo el trabajo sale como calor, porque $\Delta h=0$.`,
    ],
    formulas: [
      F(t`w_s=-\int v\,dp`, 'Trabajo de eje reversible', 'deduce', 'Estacionario, reversible, sin cinética ni potencial', 'Cada escaloncito de presión cuesta lo que abulta el fluido en ese momento. Súmalos todos.'),
      F(t`|w|=RT\ln\frac{p_2}{p_1}`, 'Compresión isoterma de gas ideal', 'deduce', t`$v=RT/p$ en la integral; además $|q|=|w|$`, 'Si no dejas que se caliente, el gasto solo depende de cuántas veces subes la presión.'),
    ],
    trampa: t`Usar $\int p\,dv$ en un compresor. Para una adiabática daría $c_v\Delta T$ en vez de $c_p\Delta T$.`,
    ejemplo: t`Bombear agua de 1 a 100 bar: $v\Delta p=0{,}001\cdot99\cdot10^5$ J/kg $=9{,}9$ kJ/kg. Comprimir aire isentrópicamente de 1 a 100 bar desde 300 K: 822 kJ/kg.`,
  },
  {
    id: 'ericsson', titulo: 'Ciclo Ericsson',
    idea: t`Comprime isotermo a $T_1$ y expande isotermo a $T_3$. Con regeneración perfecta tiene el rendimiento de Carnot.`,
    teoria: [
      t`Son dos isotermas y dos isóbaras. Lleva al límite la idea de comprimir en frío y expandir en caliente, así que da más trabajo neto que un Brayton entre las mismas presiones y temperaturas: $w=R(T_3-T_1)\ln\pi$.`,
      t`En cada isoterma de un gas ideal $\Delta h=0$ y el calor es igual al trabajo: $q_{34}=RT_3\ln\pi$ y $|q_{12}|=RT_1\ln\pi$.`,
      t`Las dos isóbaras intercambian lo mismo, $c_p(T_3-T_1)$, una cediendo y otra absorbiendo, y entre las mismas temperaturas. Un regenerador perfecto hace que ese calor no venga de fuera. Entonces solo hay calor exterior en las isotermas y $\eta=1-T_1/T_3$.`,
      t`Sin regenerador hay que calentar el aire desde $T_1$ hasta $T_3$ con combustible, $q_a=RT_3\ln\pi+c_p(T_3-T_1)$, y el rendimiento se hunde.`,
      t`No se puede construir tal cual: en una turbomáquina el gas pasa demasiado deprisa para mantenerse isotermo. Se aproxima con etapas: refrigeración intermedia y recalentamiento.`,
    ],
    formulas: [
      F(t`w=R\,(T_3-T_1)\ln\pi`, 'Trabajo neto del Ericsson', 'deduce', 'Resta de las dos isotermas', 'La misma compresión hecha en frío y deshecha en caliente; te quedas la diferencia.'),
      F(t`\eta=1-\frac{T_1}{T_3}`, 'Ericsson con regeneración perfecta', 'deduce', 'Igual que Carnot', 'Solo pierdes la proporción entre lo frío y lo caliente. Nadie puede hacerlo mejor entre esas dos temperaturas.'),
    ],
    trampa: 'Atribuirle el rendimiento de Carnot sin decir «con regeneración perfecta».',
    ejemplo: t`300 K, 1500 K y $\pi=8$: $w=0{,}287\cdot1200\ln8=716$ kJ/kg. Con regenerador, 0,80. Sin él, $q_a=895+1205=2101$ kJ/kg y 0,34.`,
  },
  {
    id: 'etapas', titulo: 'Refrigeración intermedia y recalentamiento',
    idea: 'El Ericsson a escalones: comprimir enfriando entre etapas y expandir recalentando. Suben el trabajo; el rendimiento, solo con seguridad si además regeneras.',
    teoria: [
      t`**Refrigeración intermedia**: se comprime hasta $p_m$, se enfría hasta la temperatura inicial y se vuelve a comprimir. Baja el trabajo de compresión. **Recalentamiento**: se expande hasta una presión intermedia, se vuelve a quemar hasta $T_3$ y se sigue expandiendo. Sube el trabajo de la turbina.`,
      t`Por separado o juntos aumentan el trabajo neto, pero no aseguran más rendimiento: el aire refrigerado entra más frío en la cámara y hay que quemar más; y el recalentamiento es un segundo aporte de calor.`,
      t`Lo que sí hacen es dejar $T_2$ baja y $T_4$ alta, el escenario perfecto para regenerar. Los tres juntos suben mucho el rendimiento, y con infinitas etapas se tiende al ciclo Ericsson.`,
      t`En las cuentas: el trabajo de compresión es la suma de las dos etapas, $w_c=c_p[(T_{2m}-T_1)+(T_2-T_{1m})]$, y el calor aportado es la suma de las dos cámaras: $q_a=c_p(T_3-T_{2r})+c_p(T_{3m}-T_{4m})$.`,
    ],
    formulas: [
      F(t`w_c=w_{c1}+w_{c2}`, 'Compresión en dos etapas', 'deduce', 'Iguales entre sí si la presión intermedia es la óptima', 'Suma los dos calentones del aire. Enfriarlo entre medias no lo paga el eje.'),
      F(t`q_a=q_{\text{cámara}}+q_{\text{recal}}`, 'Calor con recalentamiento', 'deduce', t`$q_{\text{recal}}=c_p(T_{3m}-T_{4m})$`, 'Hay dos quemadores, así que hay dos facturas.'),
    ],
    trampa: 'Olvidar el calor del recalentamiento en $q_a$. El rendimiento sale altísimo y falso.',
    ejemplo: t`De 1 a 9 bar con 300 K, 1300 K, $\eta_c=0{,}84$ y $\eta_t=0{,}88$. Simple: 222 kJ/kg y 0,322. Solo con refrigeración intermedia: 271 kJ/kg pero 0,311. Con compresión y expansión en dos etapas y $\varepsilon_R=0{,}8$: 355 kJ/kg y 0,485.`,
  },
  {
    id: 'presion-intermedia', titulo: 'Presión intermedia óptima',
    idea: t`Para gastar lo mínimo se reparte por igual la relación de presiones: $p_m=\sqrt{p_1p_2}$.`,
    teoria: [
      t`Hipótesis que hay que escribir: gas perfecto, enfriamiento hasta la temperatura inicial ($T_{1m}=T_1$) sin pérdida de presión, y los dos compresores con el mismo rendimiento.`,
      t`Con $k=(\gamma-1)/\gamma$, $|w|=\dfrac{c_pT_1}{\eta_c}\Big[\Big(\dfrac{p_m}{p_1}\Big)^k+\Big(\dfrac{p_2}{p_m}\Big)^k-2\Big]$. El producto de las dos potencias es fijo, $(p_2/p_1)^k$, y la suma de dos números de producto fijo es mínima cuando son iguales. Derivar lleva a lo mismo.`,
      t`Resultado: $p_m^2=p_1p_2$. Las dos etapas tienen la misma relación $\sqrt{\pi}$, gastan lo mismo y salen a la misma temperatura. Con $n$ etapas, cada una lleva $\pi^{1/n}$ y el gasto total es $n$ veces el de una.`,
      t`Es un mínimo y no un máximo: si $p_m\to p_1$ o $p_m\to p_2$ se recupera el trabajo de una sola etapa, que es mayor.`,
      t`Para la expansión con recalentamiento hasta $T_3$ la cuenta es la misma y el trabajo es máximo con $p_{4m}=\sqrt{p_3p_4}$. Si las hipótesis no se cumplen (enfriador imperfecto, rendimientos distintos, un eje de alta que se equilibra), la media geométrica deja de ser la óptima.`,
    ],
    formulas: [
      F(t`p_m=\sqrt{p_1p_2}`, 'Presión intermedia óptima', 'deduce', 'Igual rendimiento y vuelta a la temperatura inicial; conviene recordarla', 'Párate donde las dos subidas multipliquen la presión por lo mismo.'),
      F(t`\pi_{etapa}=\pi^{1/n}`, 'Reparto con n etapas', 'deduce', 'Mismas hipótesis', 'Si hay tres escalones, cada uno multiplica por la raíz cúbica.'),
    ],
    trampa: 'Usar la media aritmética. De 1 a 16 bar serían 8,5 bar en lugar de 4.',
    ejemplo: t`De 1 a 16 bar desde 300 K con $\eta_c=0{,}85$: una etapa, 428 kJ/kg; dos con $p_m=4$ bar, 345 kJ/kg.`,
  },
  {
    id: 'ejes', titulo: 'Un eje o dos ejes',
    idea: 'Con dos ejes, la turbina de alta mueve el compresor de alta y la de baja da la potencia. El eje de alta impone un equilibrio.',
    teoria: [
      t`Una instalación compuesta (dos compresores, dos turbinas) puede ir en un solo eje o en dos. En dos ejes: el de alta presión une el compresor de alta con la turbina de alta; el de baja lleva el compresor de baja, la turbina de potencia y el alternador.`,
      t`Ventaja: el rendimiento varía poco con la carga. El eje de alta puede girar a su velocidad buena aunque el alternador vaya fijo a la frecuencia de la red o la demanda cambie.`,
      t`Precio: la turbina de alta tiene que dar exactamente lo que pide el compresor de alta. Con gastos y $c_p$ iguales y sin pérdidas mecánicas, $T_3-T_{4m}=T_2-T_{1m}$. Fijada una presión intermedia, la otra sale de ahí: ya no se pueden elegir las dos por separado.`,
      t`Con un rendimiento mecánico $\eta_m$ en el eje, $\eta_m(T_3-T_{4m})=T_2-T_{1m}$: la turbina tiene que dar un poco más.`,
    ],
    formulas: [F(t`T_3-T_{4m}=T_2-T_{1m}`, 'Equilibrio del eje de alta', 'deduce', t`Mismo gasto y $c_p$, sin pérdidas mecánicas`, 'Lo que se enfría el gas en la primera turbina es lo que se calienta el aire en el segundo compresor. Grado por grado.')],
    trampa: 'Imponer la media geométrica en las dos presiones intermedias de una instalación de dos ejes. El eje de alta ya ha decidido una de ellas.',
    ejemplo: t`Si el compresor de alta calienta el aire de 300 a 432 K, la turbina de alta tiene que enfriar el gas esos mismos 132 K: de 1300 a 1168 K.`,
  },
  {
    id: 'inverso', titulo: 'Brayton inverso',
    idea: 'El mismo ciclo al revés es un frigorífico de aire. El frío lo consigue la turbina, porque le saca trabajo al gas.',
    teoria: [
      t`1→2 comprime el aire que viene del recinto frío. 2→3 cede calor al exterior. 3→4 se expande en una turbina. 4→1 absorbe calor del recinto. El punto 4 es el más frío del ciclo.`,
      t`No vale una válvula: con gas ideal $T$ no cambia al estrangular, y entraría en el recinto aire a $T_3$, más caliente que él. Hace falta una turbina. (En los frigoríficos de vapor sí vale la válvula, porque hay cambio de fase.)`,
      t`Eficiencia frigorífica (COP): lo que enfrías entre el trabajo neto que pagas, $\varepsilon=\dfrac{q_{41}}{w_c-w_t}=\dfrac{T_1-T_4}{(T_2-T_1)-(T_3-T_4)}$. Puede ser mayor que 1: no es un rendimiento.`,
      t`Ciclo ideal: $T_2=yT_1$ y $T_3=yT_4$, y queda $\varepsilon=1/(y-1)$. Al revés que en el motor, comprimir más empeora la eficiencia. A cambio, con $\pi_c$ mayor se llega a temperaturas más bajas.`,
      t`Con máquinas reales la eficiencia se desploma, por la misma razón que en el directo: es la resta de dos trabajos parecidos. Primer principio del conjunto: $q_{23}=q_{41}+w_{neto}$.`,
    ],
    formulas: [
      F(t`\varepsilon=\frac{q_{41}}{w_c-w_t}`, 'Eficiencia frigorífica', 'memoriza', 'Se memoriza la frase: frío entre trabajo neto', 'El calor que te llevas de dentro, partido por lo que has tenido que enchufar de verdad.'),
      F(t`\varepsilon_{ideal}=\frac{1}{y-1}`, 'Eficiencia ideal', 'deduce', 'Máquinas isentrópicas', 'Cuanto menos aprietes el aire, más frío por euro.'),
    ],
    trampa: t`Dividir el frío solo entre el trabajo del compresor. La turbina devuelve parte: se divide entre el neto.`,
    ejemplo: t`$T_1=263$, $T_3=303$ K, $\pi_c=3$, $\eta_c=0{,}8$, $\eta_t=0{,}85$: $T_4=233{,}6$ K, 29,5 kJ/kg de frío por 52,1 de trabajo, $\varepsilon=0{,}57$. El ideal, 2,71.`,
  },
  {
    id: 'gas-regenerativa', titulo: 'Instalación de gas regenerativa',
    idea: 'El gas que vuelve frío enfría al que va a entrar en la turbina. Así la turbina parte de más abajo y llega a unos −150 °C.',
    teoria: [
      t`Es un Brayton inverso con un regenerador entre el gas comprimido (ya enfriado con el ambiente) y el gas que sale del recinto frío. 1→2 comprime, 2→3 cede calor al ambiente, 3→4 se enfría en el regenerador, 4→5 turbina, 5→6 absorbe calor del recinto y 6→1 se calienta en el regenerador.`,
      t`Sin regenerador, la turbina parte siempre de la temperatura ambiente, y para llegar muy abajo haría falta una relación de presiones enorme, con un trabajo disparado. Con regenerador se llega muy abajo con relaciones de presiones moderadas. Se usa en criogenia y para licuar gases.`,
      t`Diferencia con el ciclo directo: allí el regenerador ahorra combustible; aquí sirve para **alcanzar temperaturas más bajas**.`,
      t`Con gastos y $c_p$ iguales, lo que se enfría el gas a presión alta es lo que se calienta el de baja: $T_3-T_4=T_1-T_6$. Con regenerador perfecto, $T_4=T_6$ y $T_1=T_3$. La eficacia es $\varepsilon_R=\dfrac{T_3-T_4}{T_3-T_6}$.`,
    ],
    formulas: [
      F(t`T_3-T_4=T_1-T_6`, 'Regenerador del ciclo frigorífico', 'deduce', 'Gastos y calores específicos iguales', 'Los grados que pierde el gas que va hacia el frío los gana el que vuelve.'),
      F(t`\varepsilon_R=\frac{T_3-T_4}{T_3-T_6}`, 'Eficacia del regenerador frío', 'deduce', 'Lo conseguido entre lo máximo', 'Lo que has preenfriado, partido por lo que habrías preenfriado igualando al gas que vuelve.'),
    ],
    trampa: 'Decir que el regenerador sirve aquí para ahorrar trabajo de compresión. El compresor aspira más caliente que sin él; lo que se gana es temperatura.',
    ejemplo: t`Con turbina de $\pi=4$ y $\eta_t=0{,}85$, partir de 300 K lleva a 217 K. Si el gas que vuelve a 160 K lo enfría antes hasta 174 K, la turbina llega a 126 K (−147 °C).`,
  },
  {
    id: 'cabina', titulo: 'Aire acondicionado de cabina',
    idea: 'Se sangra aire caliente del motor y se enfría con un Brayton inverso abierto: la máquina de ciclo de aire (ACM).',
    teoria: [
      t`**Objetivos**: presión de cabina entre 75 y 84 kPa (limita la estructura), unos 22 °C, humedad relativa entre 0,3 y 0,7, filtrar y renovar el aire; además, enfriar la electrónica y calentar bodegas. **Requisitos**: poco peso y volumen, funcionar en condiciones muy distintas y responder deprisa.`,
      t`En crucero fuera hay unos 22 kPa y 217 K. ¿Por qué hay que enfriar si fuera hace −56 °C? Porque hay que comprimir. Pasar de 22 a unos 250 kPa, la presión del sangrado, sube la temperatura hasta 435 K incluso con compresor ideal.`,
      t`**Recorrido del aire de cabina**: sangrado del compresor del motor → intercambiador primario → compresor de la ACM → intercambiador secundario → turbina de la ACM → mezcla con aire recirculado → cabina. Compresor y turbina de la ACM van en el mismo eje: la turbina paga al compresor.`,
      t`**Foco frío**: aire dinámico exterior, que entra por una toma, pasa primero por el secundario y luego por el primario, y sale por una tobera. Se instalan dos sistemas gemelos por seguridad.`,
      t`¿Para qué comprimir si luego vas a expandir? Al comprimir sube la temperatura y el secundario puede ceder mucho más calor al exterior; además la turbina dispone de más relación de presiones y enfría más. La mezcla con aire recirculado evita soplar aire bajo cero y ahorra sangrado.`,
    ],
    formulas: [
      F(t`\varepsilon=\frac{T_{ent}-T_{sal}}{T_{ent}-T_f}`, 'Eficacia de un intercambiador con foco a $T_f$', 'deduce', 'Primario y secundario', 'Lo que ha bajado, partido por lo que le separaba de lo más frío que tiene a mano.'),
      F(t`\dot Q_f=\dot m\,c_p\,(T_{cab}-T_5)`, 'Frío disponible en cabina', 'deduce', 'Lo que se calienta el aire hasta la temperatura de cabina', 'El frío que das es lo que ese aire puede calentarse antes de llegar a la temperatura de la gente.'),
    ],
    trampa: 'Contestar que en crucero basta con meter aire exterior. A 22 kPa no se puede respirar, y al comprimirlo se calienta.',
    ejemplo: t`Aire a 217 K y 22 kPa comprimido solo hasta 82 kPa, ideal: $217\,(82/22)^{0{,}2857}=316$ K, 43 °C. Ya está más caliente de lo que se quiere en cabina.`,
  },
  {
    id: 'turborreactor', titulo: 'Turborreactor',
    idea: 'La turbina da justo lo que pide el compresor. Lo que queda de expansión se hace en la tobera y sale como velocidad.',
    teoria: [
      t`En un turborreactor no se quiere trabajo de eje, sino chorro. Balance del eje, sin pérdidas mecánicas y con combustible despreciable: $T_3-T_4=T_2-T_1$. Con eso $T_4$ sale directamente, sin rendimiento de turbina.`,
      t`El rendimiento de la turbina no cambia $T_4$, pero sí cuánta presión ha hecho falta gastar. Se calcula el estado ideal, $T_{4s}=T_3-(T_3-T_4)/\eta_t$, y con él la presión: $p_4=p_3(T_{4s}/T_3)^{\gamma/(\gamma-1)}$. Los estados 4 y 4s comparten presión.`,
      t`Después, tobera: $T_5$ con la isentrópica hasta la presión exterior (y rendimiento, si lo dan) y $c_5=\sqrt{2c_p(T_4-T_5)}$, despreciando la velocidad a la entrada de la tobera.`,
      t`Mira siempre el Mach de salida. Una tobera solo convergente no pasa de $M=1$: se bloquea si $p_4/p_{ext}>1{,}893$. Entonces sale a $T^*=T_{04}/1{,}2$, con una presión $p^*=p_{04}/1{,}893$ mayor que la exterior. Para expandir del todo hace falta una convergente-divergente.`,
      t`Comparado con el ciclo de eje de la misma $\pi_c$, la caída de entalpía de una tobera ideal supera el trabajo neto: esa parte de la expansión ya no pasa por una turbina con pérdidas.`,
    ],
    formulas: [
      F(t`T_3-T_4=T_2-T_1`, 'Balance del eje', 'deduce', 'La turbina solo mueve el compresor', 'La turbina enfría el gas exactamente los grados que el compresor calentó el aire.'),
      F(t`\frac{p_4}{p_3}=\Big(\frac{T_{4s}}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'Presión tras la turbina', 'deduce', 'La isentrópica une 3 con 4s, no con 4', 'La presión gastada se lee en la turbina perfecta, no en la tuya.'),
      F(t`c_5=\sqrt{2c_p\,(T_4-T_5)}`, 'Velocidad del chorro', 'deduce', 'Entrada de la tobera casi en reposo', 'Lo que se enfría el gas en la tobera se ha convertido entero en velocidad.'),
    ],
    trampa: t`Calcular $p_4$ con $T_4$ en vez de con $T_{4s}$. Sale una presión demasiado alta: es ignorar las pérdidas de la turbina.`,
    ejemplo: t`$T_1=300$ K, $\pi_c=17$, $T_2=715{,}6$, $T_3=1800$ K, $\eta_t=0{,}92$: $T_4=1384$ K, $p_4=6{,}18$ bar, $c_5=1062$ m/s.`,
  },
  {
    id: 'empuje', titulo: 'Turboeje, empuje y consumo',
    idea: 'Si quieres par, la turbina se lleva la expansión y mueve una carga. Si quieres empuje, la expansión acaba en una tobera.',
    teoria: [
      t`**Turboeje** (helicóptero, central): la turbina de alta mueve el compresor y otra turbina libre, la de baja, da la potencia útil. La magnitud útil es $\dot W_u$ y se mide el consumo específico $SFC=\dot m_f/\dot W_u$, que está ligado al rendimiento: $\eta=\dfrac{1}{SFC\cdot P_{ci}}$.`,
      t`**Turborreactor**: la magnitud útil es el empuje, $E=\dot m(c_9-c_0)$, el cambio de cantidad de movimiento del aire. Si la tobera no expande hasta la presión exterior se añade $(p_9-p_{ext})A_9$. Sin acelerar el aire no hay empuje, por muy caliente que salga.`,
      t`No confundas tres potencias: la que aporta el combustible, la que gana el aire en energía cinética, $\frac12\dot m(c_9^2-c_0^2)$, y la propulsiva, $E\,c_0$, que es la que mueve el avión. La diferencia entre las dos últimas se queda en la estela.`,
      t`Avión e industria eligen distinto con la misma física: en el aire manda el trabajo por kilo (tamaño y peso), y se diseña cerca de $\pi_{w\,max}$; en tierra manda el combustible, y se usan relaciones de compresión más altas para la misma $T_3$.`,
    ],
    formulas: [
      F(t`E=\dot m\,(c_9-c_0)`, 'Empuje', 'deduce', 'Descarga adaptada y combustible despreciable', 'Kilos de aire por segundo, por lo que le has subido la velocidad a cada uno.'),
      F(t`\eta=\frac{\dot W_u}{\dot m_fP_{ci}}`, 'Rendimiento de un turboeje', 'deduce', 'Potencia al eje entre potencia del combustible', 'Lo que sale por el eje partido por lo que traía el queroseno.'),
      F(t`SFC=\frac{\dot m_f}{\dot W_u}`, 'Consumo específico', 'memoriza', 'Cuanto menor, mejor', 'Los kilos de queroseno que te cuesta cada kilovatio.'),
    ],
    trampa: 'Llamar potencia útil del avión al incremento de energía cinética del chorro. La que empuja el avión es $E\\,c_0$.',
    ejemplo: t`20 kg/s de aire de 200 a 500 m/s: 6000 N de empuje, 2,10 MW ganados en cinética y solo 1,20 MW de potencia propulsiva.`,
  },
];
const I = (gancho, apuesta, opciones, revela, ejemplo, puente, ...simbolos) => ({ gancho, apuesta, opciones, correcta: 0, revela, ejemplo, puente, simbolos: simbolos.map(([s, es]) => ({ s, es })) });
const INTUICION = {
  construccion: I('Un motor de avión es un tubo abierto por las dos puntas. Una rueda delante mete aire, hay fuego en medio y otra rueda detrás mueve a la de delante. Y encima sobra.',
    '¿De dónde sale lo que sobra?', ['El aire caliente abulta más y empuja más al salir', 'De que la rueda de atrás es más grande', 'Del empujón del arranque, que se conserva'],
    'La rueda de atrás puede ser hasta más pequeña y el motor de arranque hace rato que se ha soltado. Lo que cambia es el aire: entra frío y encogido, y sale hinchado por el fuego. Apretar algo pequeño cuesta poco; dejar que se suelte algo grande da mucho.',
    'Apretar un kilo de aire frío cuesta 250. Al soltarlo caliente devuelve 670. Te quedas con 420 y has pagado el fuego.',
    'Lo que da la rueda de atrás menos lo que se traga la de delante.',
    ['w_t', 'lo que da la turbina por cada kilo de aire'], ['w_c', 'lo que se queda el compresor'], ['q_a', 'el fuego que has puesto en cada kilo']),
  'rend-ideal': I('Dos turbinas perfectas con la misma llama. Una aprieta el aire 8 veces antes de quemar; la otra, 16. Pones la mano, con guante, en cada tubo de escape.',
    '¿Cuál quema menos la mano?', ['La que aprieta 16', 'La que aprieta 8', 'Igual, la llama es la misma'],
    'La llama es la misma, pero la de 16 tiene el doble de recorrido para soltarse, y al soltarse se enfría. Calor que sale por el escape es calor que has pagado y no has usado. Apretar más es dejar menos dinero en la chimenea.',
    'Llama a 1500 K. Apretando 8 veces el escape sale a 828 K; apretando 16, a 679 K.',
    'La parte que se pierde es uno partido por lo que se multiplica la temperatura al apretar.',
    ['y', 'por cuánto se multiplica la temperatura del aire al apretarlo sin fallos'], [t`\pi_c`, 'cuántas veces sube la presión'], [t`\eta`, 'qué parte del fuego acaba en el eje']),
  'max-ideal': I('Le vas subiendo la presión a una turbina sin dejar que la llama pase de su tope. Primero da más y más. Sigues, y llega un punto en que gira, ruge y no da nada.',
    '¿Qué se ha quedado sin sitio?', ['El fuego', 'El aire, que ya no cabe', 'La turbina, que no puede girar más'],
    'De tanto apretar, el aire llega a la cámara casi tan caliente como el tope. No puedes echar combustible sin pasarte, así que no hay fuego que aprovechar. Sin apretar nada tampoco da: no hay salto que bajar. Lo bueno está en medio.',
    'Calle a 300 K y tope a 1200 K. El mejor punto deja el aire a 600 K al salir del compresor y a 600 K al salir de la turbina.',
    'Repartes el camino de la calle al fuego en dos multiplicaciones iguales.',
    ['T_1', 'el aire de la calle'], ['T_3', 'lo más caliente que aguantan los álabes'], ['w_{max}', 'lo máximo que da cada kilo']),
  'ciclo-real': I('Se ensucian los álabes de una turbina de gas y dan un 10 % menos. En la central, los megavatios que salen por el cable caen mucho más.',
    '¿Cuánto cae lo que vendes?', ['Como un 20 %', 'Un 10 %, lo mismo', 'Un 5 %, el compresor lo compensa'],
    'La mitad de lo que da la turbina ni sale de la máquina: se va por el eje a mover el compresor, que sigue pidiendo lo suyo. Todo lo que falta te lo quitan a ti. Es como cobrar menos y pagar el mismo alquiler.',
    'Da 100 y el compresor pide 50: vendes 50. Ahora da 90 y pide 50: vendes 40. Un 10 % peor, un 20 % menos.',
    'El compresor paga de más, la turbina cobra de menos, y lo tuyo es la resta.',
    [t`\eta_c`, 'lo bien que aprieta el compresor'], [t`\eta_t`, 'lo bien que cobra la turbina'], ['T_{2s},T_{4s}', 'cómo saldría el aire si fueran perfectos']),
  'porque-maximo': I('Un motor de avión y una central de gas con la misma llama. La central aprieta el aire bastante más.',
    '¿Por qué no lo aprietan igual?', ['Uno cuida el peso y la otra la factura', 'Porque en el cielo hay menos presión', 'Porque el queroseno arde peor si aprietas'],
    'Hay dos óptimos y no coinciden. Uno saca lo máximo de cada kilo de aire: motor pequeño y ligero, ideal para llevarlo colgado de un ala. El otro gasta lo mínimo por cada kilovatio: motor más grande, pero nadie tiene que levantarlo.',
    'Con la llama a 1500 K, el que quiere potencia aprieta 12 veces. El que quiere ahorrar, 38.',
    'Donde más potencia sacas, el consumo todavía puede mejorar apretando un poco más.',
    [t`\pi_{w\,max}`, 'cuánto apretar para sacar lo máximo de cada kilo'], [t`\pi_{\eta\,max}`, 'cuánto apretar para gastar lo mínimo']),
  'subir-t3': I('En la primera rueda de una turbina moderna, el gas llega más caliente que la temperatura a la que se funde el metal de los álabes. Van agujereados por dentro para que corra aire fresco.',
    '¿Por qué no bajan la llama y se ahorran el lío?', ['Perderían potencia y gastarían más por cada kilovatio', 'El queroseno no ardería', 'Los álabes fríos se agrietan'],
    'Apretar el aire cuesta lo mismo con llama fuerte que con llama floja. Todo el calor de más que aguanta la turbina va casi limpio a tu bolsillo. Por eso merece la pena agujerear un álabe del tamaño de un dedo.',
    'De 1200 a 1800 K es la mitad más de llama. El trabajo de cada kilo pasa de 225 a 505: más del doble.',
    'Sube la llama y suben a la vez la potencia, el rendimiento y lo que conviene apretar.',
    ['T_3', 'la temperatura del gas justo antes de la turbina'], [t`\pi_{opt}`, 'lo que conviene apretar, tanto si buscas potencia como si buscas ahorro']),
  regeneracion: I('Un pato pasa la noche de pie sobre el hielo. Las patas van descalzas y aun así no pierde el calor del cuerpo por ahí.',
    '¿Cómo lo hace?', ['La sangre que baja calienta a la que sube', 'En las patas no tiene sangre', 'Las patas fabrican calor de sobra'],
    'Las venas y las arterias van pegadas. La sangre caliente que baja le pasa el calor a la fría que vuelve, así que a los pies llega fría y al cuerpo llega templada. En una turbina el truco es el mismo: el escape, que iba a la calle, calienta el aire antes del fuego.',
    'El aire sale del compresor a 600 K y el escape a 800. Si le pasas la mitad de lo posible, entra al fuego a 700. Son 100 grados que ya no quemas.',
    'Lo que has calentado, partido por lo que podías haber calentado.',
    ['T_{2r}', 'a cómo entra el aire en la cámara después del truco'], [t`\varepsilon_R`, 'qué parte de lo posible has recuperado'], ['T_4', 'el escape: el techo al que puedes llegar']),
  'regen-ideal': I('Con el truco del pato puesto, una turbina que casi no aprieta el aire gasta menos por kilovatio que una que aprieta a fondo. Aun así nadie la construye.',
    '¿Qué pega tiene?', ['Que casi no da nada: harían falta motores enormes', 'Que se derretiría', 'Que el truco solo funciona con el motor parado'],
    'Apretando poco, el escape sale caliente y el aire fresco: hay muchísimo calor que recuperar y casi no quemas. Pero cada kilo de aire apenas deja trabajo. Gastar poquísimo para dar casi nada no mueve un barco.',
    'Llama cuatro veces más caliente que la calle. Apretando 5 veces, aprovechas un 60 %. Apretando 11, un 50 %.',
    'Pierdes la proporción calle entre fuego, y apretar la agranda.',
    ['T_1/T_3', 'la calle partida por el fuego'], ['y', 'lo que se multiplica la temperatura al apretar']),
  'limite-regen': I('A un motor que aprieta muchísimo le instalan un aparato para aprovechar el calor del escape. Lo encienden y el consumo sube.',
    '¿Qué ha fallado?', ['El escape estaba más frío que el aire comprimido', 'El aparato perdía calor por la chapa', 'El escape llevaba hollín'],
    'Apretar mucho hace dos cosas: el aire sale muy caliente del compresor y el gas sale muy frío de la turbina. Si te pasas, se cruzan, y el aparato calienta el escape con tu aire. Estás regalando calor a la calle con mucha eficacia.',
    'Calle a 300 K y llama a 1200. Apretando 5 veces: aire a 475, escape a 757. Con 20 veces: aire a 706, escape a 510.',
    'El límite está donde el aire comprimido y el escape llegan igual de calientes.',
    ['T_2', 'el aire al salir del compresor: sube si aprietas'], ['T_4', 'el escape: baja si aprietas'], [t`\pi_{lim}`, 'lo más que puedes apretar y seguir recuperando']),
  vdp: I('Una hidrolimpiadora que coges con una mano lanza agua a 150 bar. Un compresor de taller que no levantan dos personas no pasa de 10.',
    '¿Por qué le cuesta tan poco al agua?', ['Porque apenas abulta', 'Porque pesa y se empuja sola', 'Porque la hidrolimpiadora gasta más luz'],
    'Subir la presión de algo cuesta según el sitio que ocupa. Un kilo de agua cabe en una botella; un kilo de aire llena un armario. Empujar un armario entero escalón a escalón es lo que pesa.',
    'Un kilo de agua, de 1 a 100 bar: 10 kJ. Un kilo de aire, lo mismo: 822 kJ.',
    'Cada escaloncito de presión cuesta lo que abulte el fluido en ese momento.',
    ['v', 'lo que abulta cada kilo'], ['dp', 'un escaloncito de presión'], ['w_s', 'el trabajo del eje; el menos dice que al apretar lo pones tú']),
  ericsson: I('Infla una rueda a toda prisa y la bomba quema. Ínflala despacísimo, descansando, y sigue fría. La rueda acaba con la misma presión y el mismo aire frío.',
    '¿Cuándo has trabajado más?', ['Con prisa', 'Despacio, que son más minutos', 'Lo mismo, la rueda está igual'],
    'Con prisa el aire se calienta, se hincha y se resiste más a cada bombeo. Si le das tiempo a enfriarse se queda pequeño y se deja. Ahora dale la vuelta: al soltarlo, mantenlo caliente todo el rato y empujará más.',
    'De 1 a 8 bar a toda prisa, 245 por kilo. Manteniéndolo frío, 179. Un 27 % menos.',
    'Aprieta en frío, suelta en caliente y quédate la diferencia.',
    ['T_1', 'lo frío que mantienes el aire al apretar'], ['T_3', 'lo caliente que lo mantienes al soltar'], [t`\ln\pi`, 'lo que cuesta subir la presión tantas veces si no dejas que se caliente']),
  etapas: I('Un coche turbo lleva un radiador para el aire que respira. Lo enfría con cuidado y, un palmo después, lo mete en el fuego.',
    '¿Para qué enfriar algo que vas a quemar?', ['Frío abulta menos y cuesta menos moverlo', 'Para que no se recaliente el motor', 'Para que el combustible no prenda antes de tiempo'],
    'Lo segundo y lo tercero ayudan, pero el premio gordo es otro: el aire frío es pequeño. En un coche caben más kilos. En una planta con dos compresores, al segundo le cuesta mucho menos apretarlo. A cambio llega más frío al fuego y hay que quemar más.',
    'De 1 a 16 bar de un tirón: 428 por kilo. Parando a enfriar a 4 bar: 345.',
    'Dos empujones con descanso cuestan menos que uno largo, pero hay que volver a calentar.',
    ['w_{c1}', 'lo que se traga el primer compresor'], ['w_{c2}', 'lo que se traga el segundo'], [t`q_{\text{recal}}`, 'el fuego de la segunda cámara']),
  'presion-intermedia': I('El compresor que llena botellas de buceo a 200 bar lo hace en cuatro escalones. El primero sube menos de 3 bar. El último, casi 150.',
    '¿Cuál de los cuatro trabaja más?', ['Todos lo mismo', 'El último, de largo', 'El primero, que mueve más volumen'],
    'Al último le toca una barbaridad de bares, pero el aire le llega ya diminuto. Al primero le tocan pocos, pero con el aire hinchado de la calle. Lo que cuenta no es cuántos bares sumas, sino por cuánto multiplicas, y los cuatro multiplican por lo mismo.',
    'De 1 a 16 en dos pasos: 1, 4, 16. Por cuatro y otra vez por cuatro.',
    'El punto justo está a las mismas «veces» del principio que del final.',
    ['p_m', 'dónde paras a enfriar'], ['p_1,p_2', 'de dónde sales y adónde llegas'], ['n', 'cuántos escalones tienes']),
  ejes: I('Dentro de muchos motores de avión hay dos ejes, uno metido en el otro como una pajita dentro de otra, y giran a velocidades distintas.',
    '¿Qué se gana con ese jaleo?', ['Cada rueda va a la velocidad que le conviene', 'Si se rompe uno, el otro sigue', 'Pesa la mitad que un eje solo'],
    'Las ruedas que tocan aire muy apretado son pequeñas y quieren girar deprisa. Las grandes de delante, despacio. Atadas a un solo eje, una de las dos va siempre a disgusto. El precio es que la turbina de dentro tiene que dar justo lo que pide su compresor, ni más ni menos.',
    'El compresor de dentro calienta el aire 132 grados. Su turbina tiene que enfriar el gas esos mismos 132.',
    'En el eje de dentro, lo que uno da es lo que el otro toma.',
    ['T_{4m}', 'el gas entre las dos turbinas'], ['T_{1m}', 'el aire al entrar en el segundo compresor']),
  inverso: I('Hay neveras sin ningún líquido raro dentro: solo aire. Lo aprietas, dejas que se temple y lo sueltas helado.',
    '¿Cómo lo sueltas para que salga helado?', ['Haciéndole mover una rueda', 'Por un agujerito muy fino', 'Dejándolo salir muy despacio'],
    'El agujerito es la respuesta de casi todos, y con aire no funciona: no ha empujado nada, así que sale casi igual de templado. Si lo obligas a mover una turbina, paga con su propia temperatura. Encima, esa rueda te devuelve parte de lo que gastaste apretando.',
    'Aire a 3 bar y 303 K. Por el agujerito, 303 K. Por una rueda decente, 234 K: 39 bajo cero.',
    'Lo que enfrías, partido por lo que de verdad has enchufado.',
    [t`q_{41}`, 'el calor que el aire helado se lleva de la cámara'], ['w_c-w_t', 'lo que gasta el compresor menos lo que devuelve la rueda']),
  'gas-regenerativa': I('Para hacer aire líquido hay que bajar de 190 grados bajo cero. Lo más frío que tienes al empezar es la calle.',
    '¿Cómo se llega tan abajo?', ['Usando el gas que ya salió frío para enfriar al siguiente', 'Con un compresor descomunal de una sola vez', 'Dejándolo muchas horas con hielo'],
    'La turbina solo sabe bajar desde donde empieza. Si empieza en la calle, llega hasta donde llega. Pero si el gas frío que vuelve enfría al que está por entrar, la turbina empieza más abajo, y su salida es más fría todavía, y la vuelta siguiente parte de ahí. Es una escalera que se construye bajándola.',
    'La misma turbina: si le entra aire a 300 K, sale a 217. Si le entra a 174, sale a 126.',
    'Los grados que pierde el que va los gana el que vuelve.',
    ['T_3', 'el gas comprimido, ya templado con la calle'], ['T_4', 'ese mismo gas justo antes de la turbina'], ['T_6', 'el que vuelve de la cámara, todavía muy frío']),
  cabina: I('A once mil metros hace 56 grados bajo cero. Y el avión lleva aire acondicionado, y lo usa para enfriar.',
    '¿Quién necesita frío ahí arriba?', ['El aire de respirar, que llega ardiendo', 'La cocina y sus hornos', 'El techo, que recibe todo el sol'],
    'Fuera casi no hay aire: hay que apretarlo para poder respirar. Y apretarlo desde ahí lo deja más caliente que un horno de cocina suave. El avión lo saca del motor ya apretado, lo enfría con el viento de fuera y lo remata en una rueda que lo suelta helado.',
    'Aire a 217 K apretado once veces: 435 K, 162 grados. A eso no le puedes abrir la rejilla.',
    'El frío que das es lo que ese aire se puede calentar hasta llegar a la temperatura de la gente.',
    [t`\varepsilon`, 'qué parte del camino hasta lo más frío recorre el aire en el radiador'], ['T_f', 'el viento de fuera'], ['T_5', 'lo frío que sale el aire de la rueda']),
  turborreactor: I('La turbina de un reactor da una potencia monstruosa. Al avión no le llega nada de ella: se la come entera su propio compresor.',
    '¿Quién empuja entonces?', ['Lo que le queda al gas, que sale disparado', 'El chorro, apoyándose en el aire de detrás', 'El eje, que tira del avión hacia delante'],
    'Apoyarse en el aire de detrás suena bien, pero un cohete vuela sin nada detrás. El motor lanza gas hacia atrás y se lleva el empujón contrario. La turbina cobra lo justo para mantener la rueda de delante; el resto de la presión se gasta en correr.',
    'El compresor sube el aire 400 grados. La turbina baja el gas 400: de 1800 a 1400. Lo que quede por encima de la calle es para el chorro.',
    'Grado que sube el compresor, grado que baja la turbina.',
    ['T_3-T_4', 'lo que se enfría el gas moviendo la turbina'], ['T_2-T_1', 'lo que se calienta el aire en el compresor'], ['c_5', 'la velocidad del chorro']),
  empuje: I('Siéntate en una silla de oficina con ruedas y lanza un saco de arena con todas tus fuerzas. Te vas hacia atrás.',
    '¿De qué depende el empujón?', ['De los kilos y de la prisa que les das', 'De contra qué choque el saco', 'De lo caliente que esté el saco'],
    'Da igual dónde caiga: el empujón te lo llevas al soltarlo. Un motor lanza sacos de aire sin parar, y lo que cuenta es cuánto los acelera respecto a como venían. Si el aire sale igual de rápido que entró, por mucho que queme, no empuja.',
    '20 kilos por segundo que entran a 200 m/s y salen a 500: 20 por 300 son 6000 newtons.',
    'Kilos por segundo, por lo que les has subido la velocidad.',
    ['E', 'el empuje'], ['c_9', 'la velocidad del chorro'], ['c_0', 'la velocidad del avión, que es a la que llega el aire']),
};
const preguntas = [
  Q('co-sobra', 'construccion', 1, 'Compresor y turbina trabajan entre las mismas dos presiones y son ideales. ¿Por qué la turbina da más trabajo del que pide el compresor?', [
    'Porque expande gas caliente, con más volumen específico', 'Porque por la turbina pasa mucho más gasto, el del combustible', 'Porque la turbina tiene más etapas que el compresor', 'Porque en la cámara sube la presión del gas'],
    t`El trabajo reversible es $-\int v\,dp$: mismo salto de presión y más volumen, más trabajo. El combustible apenas suma un 2 % de masa y en la cámara la presión no sube: en el modelo ideal es constante, y en la realidad baja un poco.`),
  Q('co-pi', 'construccion', 1, t`La relación de compresión $\pi_c$ de un Brayton es…`, [
    t`el cociente de presiones $p_2/p_1$`, t`el cociente de volúmenes $v_1/v_2$`, t`el cociente de temperaturas $T_3/T_1$`, t`el cociente de presiones $p_1/p_2$`],
    t`En Otto y Diésel la $r$ es de volúmenes; en turbinas de gas se trabaja con presiones. Si un enunciado te da $v_1/v_2=\varphi$, conviértelo: $\pi_c=\varphi^\gamma$.`),
  Q('co-hip', 'construccion', 2, '¿Cuál de estas afirmaciones NO es una hipótesis del Brayton ideal de aire?', [
    'La combustión es isoterma', 'Compresor y turbina son isentrópicos', 'La presión no cae en la cámara', 'La masa de combustible es despreciable'],
    t`En la cámara la presión es constante, no la temperatura: al revés, el gas pasa de $T_2$ a $T_3$. Isotermo sería el calentamiento del Ericsson.`),
  Q('ri-t3', 'rend-ideal', 1, t`En un Brayton ideal simple subes $T_3$ sin tocar $\pi_c$. ¿Qué pasa?`, [
    'Sube el trabajo y el rendimiento sigue igual', 'Suben el trabajo y el rendimiento', 'Sube el rendimiento y el trabajo sigue igual', 'No cambia ninguno de los dos'],
    t`$\eta=1-1/y$ solo mira la presión. El trabajo, $c_p[T_3(1-1/y)-T_1(y-1)]$, crece con $T_3$, pero el calor crece en la misma proporción.`),
  Q('ri-num', 'rend-ideal', 1, t`Brayton ideal de aire con $\pi_c=8$. Dato: $8^{0{,}2857}=1{,}811$. ¿Qué rendimiento tiene?`, [
    '0,448', '0,875', '0,552', '0,811'],
    t`$1-1/1{,}811=0{,}448$. 0,875 sale de olvidar el exponente ($1-1/8$); 0,552 es $1/y$, la parte que se pierde; 0,811 es $y-1$.`),
  Q('ri-phi', 'rend-ideal', 3, t`Te dan la relación de volúmenes del compresor isentrópico, $\varphi=v_1/v_2$. El rendimiento del Brayton ideal es…`, [
    t`$1-\dfrac{1}{\varphi^{\gamma-1}}$`, t`$1-\dfrac{1}{\varphi^{(\gamma-1)/\gamma}}$`, t`$1-\dfrac{1}{\varphi^{\gamma}}$`, t`$1-\dfrac{1}{\varphi}$`],
    t`$T_2/T_1=(v_1/v_2)^{\gamma-1}$ en una isentrópica, y $\eta=1-T_1/T_2$. El exponente $(\gamma-1)/\gamma$ es para presiones: aplicarlo a volúmenes es el despiste clásico.`),
  Q('mi-cond', 'max-ideal', 2, t`En un Brayton ideal, con $T_1$ y $T_3$ fijas, el trabajo es máximo cuando…`, [
    t`$T_2=T_4$`, t`$T_2=T_3$`, t`$T_4=T_1$`, t`$T_2-T_1=T_3-T_4$`],
    t`$y^2=T_3/T_1$ da $T_2=T_4=\sqrt{T_1T_3}$. Con $T_2=T_3$ no cabe calor y el trabajo es nulo. $T_2-T_1=T_3-T_4$ quiere decir que el compresor se lo come todo: también cero.`),
  Q('mi-ext', 'max-ideal', 2, t`¿Qué le ocurre a un Brayton ideal cuando $\pi_c$ llega al valor en que $T_2=T_3$?`, [
    'Trabajo nulo, con rendimiento límite igual al de Carnot', 'Trabajo máximo, con rendimiento igual al de Carnot', 'Trabajo nulo y rendimiento también nulo', 'Trabajo negativo, porque el compresor pide más'],
    t`$1-T_1/T_2$ tiende a $1-T_1/T_3$: Carnot, pero con $q_a\to0$ y $w\to0$. Es un cociente de dos cosas que se anulan. En el ciclo real sí se llega antes a trabajo negativo.`),
  Q('mi-num', 'max-ideal', 2, t`$T_1=300$ K y $T_3=1200$ K, ciclo ideal. ¿Qué temperatura hay a la salida del compresor cuando el trabajo es máximo?`, [
    '600 K', '750 K', '900 K', '475 K'],
    t`$\sqrt{300\cdot1200}=600$ K, media geométrica. 750 K es la media aritmética, que no pinta nada aquí.`),
  Q('cr-back', 'ciclo-real', 1, 'En una turbina de gas real, el compresor consume del trabajo que da la turbina…', [
    'entre un 40 y un 65 %', 'menos de un 5 %', 'entre un 10 y un 20 %', 'más de un 90 %'],
    'Es la gran servidumbre de comprimir gas. En un ciclo de vapor la bomba se lleva en torno al 1 %, porque comprime líquido.'),
  Q('cr-sens', 'ciclo-real', 2, 'La turbina da 100 kJ/kg y el compresor consume 60. Si el rendimiento de la turbina cae un 5 % relativo, el trabajo neto cae…', [
    'un 12,5 %', 'un 5 %', 'un 2 %', 'un 8,3 %'],
    'De 40 a 95 − 60 = 35: 5 de 40, un 12,5 %. La resta amplifica los fallos. 8,3 % sale de dividir 5 entre 60.'),
  Q('cr-t3', 'ciclo-real', 2, t`En el ciclo real el rendimiento crece al subir $T_3$ con $\pi_c$ fija. ¿Por qué, si en el ideal no cambia?`, [
    'El gasto del compresor es fijo y pesa menos en proporción', 'Porque el rendimiento isentrópico de la turbina mejora con el calor', 'Porque el calor aportado disminuye al subir la temperatura', 'Porque la relación de presiones de la turbina aumenta'],
    t`La turbina crece en proporción a $T_3$ y el compresor no se entera. En el ideal el calor crece justo en la misma proporción que el neto; en el real, el neto arranca de un valor más castigado y crece más deprisa.`),
  Q('cr-orden', 'ciclo-real', 1, t`Un alumno escribe, para un compresor de $\eta_c=0{,}8$, $T_2-T_1=0{,}8\,(T_{2s}-T_1)$. ¿Qué delata que está mal?`, [
    'Su compresor real gasta menos que el ideal', 'Su compresor real enfría el aire', 'Su aire sale a menos presión que el ideal', 'Nada: la expresión es correcta'],
    t`El ideal es el que menos gasta. En compresor se divide: $T_2-T_1=(T_{2s}-T_1)/0{,}8$. Multiplicar es de turbinas.`),
  Q('cr-14', 'ciclo-real', 2, t`Ciclo real con $T_1=300$, $T_2=700$, $T_3=1500$ y $T_4=900$ K. ¿Rendimiento?`, [
    '0,25', '0,75', '0,40', '0,33'],
    t`Turbina 600, compresor 400, neto 200; calor 800: 0,25. 0,75 olvida el compresor, 0,40 es $600/1500$ y 0,33 divide el neto entre la turbina.`),
  Q('pm-orden', 'porque-maximo', 2, t`En un Brayton real, en la $\pi_c$ que da el trabajo máximo, el rendimiento…`, [
    'todavía crece al aumentar la compresión', 'también es máximo en ese mismo punto', 'ya está bajando al aumentar la compresión', 'vale lo mismo que en el ciclo ideal'],
    t`$w'=0$ y $q_a'<0$, así que $\eta'=-wq_a'/q_a^2>0$. El máximo de rendimiento cae más a la derecha.`),
  Q('pm-cero', 'porque-maximo', 3, t`¿Por qué $\eta$ real tiene un máximo y la ideal no?`, [
    'El neto real se anula antes de anularse el calor', 'El calor real se anula antes de anularse el neto', 'La turbina real se bloquea a presiones altas', t`En el real $T_3$ baja cuando sube la compresión`],
    t`En el ideal, $w$ y $q_a$ se anulan a la vez y el cociente tiende a Carnot. En el real queda calor por aportar cuando el neto ya es cero: $\eta$ sale de cero y vuelve a cero.`),
  Q('pm-perd', 'porque-maximo', 2, t`Empeoran $\eta_c$ y $\eta_t$. La relación de compresión de trabajo máximo…`, [
    'baja', 'sube', 'no cambia, solo baja el trabajo', 'baja si empeora la turbina y sube si empeora el compresor'],
    t`$y=\sqrt{\eta_c\eta_tT_3/T_1}$. Entran los dos como producto, así que da igual cuál empeore: conviene comprimir menos.`),
  Q('t3-todo', 'subir-t3', 1, t`Baja $T_3$ en un ciclo real. ¿Qué hacen $w_{max}$, $\eta_{max}$ y las dos relaciones de compresión óptimas?`, [
    'Bajan las cuatro', 'Bajan los máximos y suben las compresiones', 'Baja el trabajo y lo demás sigue igual', 'Suben los máximos y bajan las compresiones'],
    'Van todas en el mismo sentido que la temperatura de turbina.'),
  Q('t3-lazo', 'subir-t3', 3, t`En el plano rendimiento-trabajo, las curvas de un ciclo real para distintas $T_3$, recorridas con $\pi_c$, son…`, [
    t`lazos, uno dentro de otro, el mayor con $T_3$ mayor`, t`rectas paralelas, la más alta con $T_3$ mayor`, 'lazos que se cortan entre sí en el punto de trabajo máximo', t`una única curva, porque $\eta$ no depende de $T_3$`],
    t`Cada curva sale del origen ($\pi_c\to1$, $w=0$ y $\eta=0$) y vuelve a él cuando el compresor se come la turbina. Dos paradas útiles: el punto más a la derecha (máximo trabajo) y el más alto (máximo rendimiento).`),
  Q('t3-lim', 'subir-t3', 1, t`¿Qué fija en la práctica el valor de $T_3$?`, [
    'Lo que aguantan los álabes de la turbina', 'La temperatura máxima de la llama del queroseno', 'El rendimiento isentrópico del compresor', 'La relación de compresión que se elija'],
    'La llama con aire justo sería bastante más caliente; por eso se quema con mucho exceso de aire.'),
  Q('re-pot', 'regeneracion', 1, 'Añades un regenerador sin pérdidas de presión a una turbina de gas. La potencia…', [
    'no cambia', 'sube, al aprovechar el calor del escape', 'baja, al enfriarse el escape', 'sube si el regenerador es ideal'],
    'Las temperaturas de compresor y turbina son las de antes. Lo que baja es el combustible.'),
  Q('re-num', 'regeneracion', 1, t`$T_2=600$ K, $T_4=800$ K y $\varepsilon_R=0{,}75$. ¿A qué temperatura entra el aire en la cámara?`, [
    '750 K', '650 K', '600 K', '1050 K'],
    t`$600+0{,}75\cdot200=750$ K. 650 K sale de restar desde $T_4$ la fracción buena en lugar de la perdida.`),
  Q('re-uno', 'regeneracion', 2, t`Para lograr cierto ahorro te sale que hace falta $\varepsilon_R=1{,}18$. ¿Qué significa?`, [
    'Que pides calentar el aire por encima del escape', 'Que hace falta un regenerador en contracorriente', 'Que la relación de compresión es demasiado baja', 'Que el regenerador también produce trabajo'],
    'Ningún intercambiador pasa calor de lo frío a lo caliente. El tope es 1 y los reales andan por 0,7 a 0,9.'),
  Q('re-avion', 'regeneracion', 2, 'Los motores de avión modernos comprimen 40 veces y no llevan regenerador. La razón termodinámica es que…', [
    'su aire comprimido ya va más caliente que el escape', 'su escape va demasiado caliente para un intercambiador', 'el regenerador reduciría el trabajo de la turbina', 'en altura el escape no tiene energía aprovechable'],
    t`Con $\pi_c$ altas, $T_2>T_4$. Peso, volumen y pérdida de presión rematan el argumento, pero con esas compresiones ni aunque pesara cero.`),
  Q('rg-t3', 'regen-ideal', 2, t`En el Brayton ideal con regeneración perfecta, para subir el rendimiento conviene…`, [
    t`bajar $\pi_c$ y subir $T_3$`, t`subir $\pi_c$ y subir $T_3$`, t`subir $\pi_c$; $T_3$ no influye`, t`bajar $\pi_c$ y bajar $T_3$`],
    t`$\eta=1-\frac{T_1}{T_3}y$: decrece con $y$ y crece con $T_3$. Lo contrario que el simple en la compresión.`),
  Q('rg-lim', 'regen-ideal', 2, t`El rendimiento regenerativo ideal tiende al de Carnot cuando $\pi_c\to1$. ¿Se construye así?`, [
    'No: el trabajo por kilo tiende a cero', 'Sí: es la base de las turbinas pequeñas', 'No: el regenerador tendría eficacia nula', t`No: haría falta una $T_3$ infinita`],
    'Rendimiento altísimo de casi nada. Haría falta un caudal enorme, y cualquier rozamiento se comería el trabajo.'),
  Q('li-lado', 'limite-regen', 1, t`$T_1=300$ y $T_3=1200$ K, ciclo ideal; el límite de regeneración es 11,3. Una planta con $\pi_c=20$…`, [
    'empeora si le pones regenerador', 'mejora si el regenerador es muy bueno', 'mejora, pero menos que una de 5', 'ni mejora ni empeora'],
    t`A 20, $T_2=706$ y $T_4=510$ K: el aire cedería calor al escape. Cuanto mejor el regenerador, peor el resultado.`),
  Q('li-coinc', 'limite-regen', 2, 'En el ciclo ideal, la relación de compresión límite para regenerar coincide con…', [
    'la de trabajo máximo', 'la de rendimiento máximo', t`la que hace $T_2=T_3$`, 'la que anula el trabajo'],
    t`Las dos salen de $T_2=T_4$, o sea, $y^2=T_3/T_1$. En el ideal el rendimiento simple no tiene máximo.`),
  Q('li-curvas', 'limite-regen', 3, t`Dibujas $\eta$ frente a $\pi_c$ para el ciclo ideal simple y para el regenerativo ideal. En el punto donde se cortan…`, [
    'el regenerador no transfiere calor', 'el regenerador tiene su mayor ahorro', 'los dos ciclos tienen trabajo nulo', 'los dos alcanzan el rendimiento de Carnot'],
    t`Ahí $T_2=T_4$ y el aparato sobra: los dos ciclos son el mismo. A la izquierda gana el regenerativo; a la derecha, el simple. Y es el punto de trabajo máximo, no nulo.`),
  Q('vd-bomba', 'vdp', 1, 'Entre 1 y 100 bar, bombear agua cuesta unas 80 veces menos por kilo que comprimir aire. ¿Por qué?', [
    'Porque su volumen específico es mucho menor', 'Porque su calor específico es mucho mayor', 'Porque la bomba trabaja de forma isoterma', 'Porque el agua no gana entalpía al bombearla'],
    t`$|w|=\int v\,dp$: mandan los litros por kilo. El agua sí gana entalpía, justo $v\Delta p$; si no, no costaría nada.`),
  Q('vd-iso', 'vdp', 2, 'Comprimes aire reversiblemente de 1 a 8 bar desde 300 K. ¿De qué forma gastas menos?', [
    t`Isoterma: $RT\ln8$`, t`Adiabática: $c_p(T_2-T_1)$`, t`Las dos igual: depende solo de $p_1$ y $p_2$`, t`Isoterma: $\int p\,dv=0$`],
    '179 kJ/kg frente a 244,5. Al enfriarlo, el aire ocupa menos en cada escalón de presión.'),
  Q('vd-error', 'vdp', 3, t`Alguien integra $\int p\,dv$ para el trabajo de eje de un compresor adiabático reversible de flujo. ¿Qué obtiene, en valor absoluto?`, [
    t`$c_v\Delta T$: se queda corto en un factor $\gamma$`, t`$c_p\Delta T$: acierta de casualidad`, t`$R\Delta T$: solo el trabajo de flujo`, t`$\gamma c_p\Delta T$: se pasa en un factor $\gamma$`],
    t`$\int p\,dv$ es el trabajo de masa cerrada, $|\Delta u|$. Le falta el trabajo de flujo, $R\Delta T$: $c_v+R=c_p$.`),
  Q('er-carnot', 'ericsson', 2, 'El Ericsson alcanza el rendimiento de Carnot…', [
    'solo con regeneración perfecta', 'siempre, por tener dos isotermas', 'solo si la relación de presiones es muy alta', 'solo con compresor y turbina adiabáticos'],
    'Sin regenerador, calentar el aire a presión constante corre de tu cuenta y a temperaturas intermedias. Con 300/1500 K y π = 8 pasas de 0,80 a 0,34.'),
  Q('er-calor', 'ericsson', 2, t`En la expansión isoterma de un gas ideal a $T_3$, con flujo estacionario, el calor recibido es…`, [
    'igual al trabajo que da el eje', 'nulo, porque la temperatura no cambia', t`$c_p\Delta T$ de la expansión`, 'la mitad del trabajo que da el eje'],
    t`$\Delta h=0$, luego $q=w=RT_3\ln\pi$. Temperatura constante no quiere decir adiabático: justo al revés, hay que calentar sin parar.`),
  Q('et-rend', 'etapas', 2, 'Añades refrigeración intermedia a un Brayton simple, sin regenerador. Lo seguro es que…', [
    'sube el trabajo neto; el rendimiento puede bajar', 'suben el trabajo neto y el rendimiento', 'sube el rendimiento y el trabajo sigue igual', 'baja el trabajo neto y sube el rendimiento'],
    t`El aire llega más frío a la cámara y hay que quemar más. Con 300/1300 K y $\pi=9$ el trabajo pasa de 222 a 271 kJ/kg y el rendimiento baja de 0,322 a 0,311.`),
  Q('et-qa', 'etapas', 1, 'En una planta con recalentamiento, un rendimiento de 0,75 da mala espina. ¿Qué se ha olvidado casi seguro?', [
    'El calor de la segunda cámara', 'El trabajo de la segunda turbina', 'El calor cedido en el enfriador', 'El trabajo del segundo compresor'],
    'Olvidar la segunda turbina bajaría el resultado. El calor del enfriador se tira: no entra en el rendimiento.'),
  Q('et-lim', 'etapas', 2, 'Infinitas etapas de compresión con enfriamiento, infinitas de expansión con recalentamiento y regenerador perfecto. Eso tiende al ciclo…', [
    'Ericsson', 'Otto', 'Brayton ideal', 'Rankine'],
    'Cada serie de etapas se convierte en una isoterma, unidas por dos isóbaras.'),
  Q('pi-num', 'presion-intermedia', 1, 'Dos etapas entre 1 y 16 bar, con enfriamiento hasta la temperatura inicial y el mismo rendimiento. ¿Presión intermedia óptima?', [
    '4 bar', '8,5 bar', '8 bar', '7,5 bar'],
    t`$\sqrt{1\cdot16}=4$: cada etapa multiplica por cuatro. 8,5 es la media aritmética y dejaría la primera etapa con casi todo el trabajo.`),
  Q('pi-tres', 'presion-intermedia', 2, 'Tres etapas iguales con enfriamiento completo entre 1 y 27 bar. ¿Presiones intermedias?', [
    '3 y 9 bar', '9 y 18 bar', '9,7 y 18,3 bar', '5,2 y 9 bar'],
    t`Cada una multiplica por $27^{1/3}=3$. Repartir la presión a partes iguales sumando, en vez de multiplicando, es el error.`),
  Q('pi-hip', 'presion-intermedia', 3, t`¿Cuándo deja de ser óptima $p_m=\sqrt{p_1p_2}$?`, [
    'Si el enfriador no devuelve el aire a la temperatura inicial', 'Si el rendimiento de los dos compresores es 0,8 en vez de 1', 'Si el gas es argón en vez de aire', 'Si la presión inicial no es la atmosférica'],
    t`Con el mismo $\eta_c$ en los dos, sea cual sea, sale factor común. El exponente de cada gas tampoco cambia dónde está el mínimo. Pero si la segunda etapa arranca más caliente, conviene darle menos trabajo a ella.`),
  Q('ej-libre', 'ejes', 2, 'Instalación de dos ejes con compresión y expansión en dos etapas. ¿Cuántas presiones intermedias puedes elegir libremente?', [
    'Una: la otra la impone el eje de alta', 'Dos: una para comprimir y otra para expandir', 'Ninguna: las dos son medias geométricas', 'Una: la otra la impone la frecuencia de la red'],
    t`$T_3-T_{4m}=T_2-T_{1m}$ liga las dos. Primero el compresor, luego la turbina que lo mueve.`),
  Q('ej-carga', 'ejes', 1, 'Frente a un solo eje, la ventaja de los dos ejes es que…', [
    'el rendimiento varía poco cuando cambia la carga', 'el trabajo del compresor de alta desaparece', 'ya no hace falta cámara de combustión de baja', 'la turbina de alta da también potencia útil'],
    'El eje de alta gira a su aire mientras el de baja va atado al alternador. La turbina de alta solo mueve su compresor.'),
  Q('in-valvula', 'inverso', 1, 'En un frigorífico de aire cambias la turbina por una válvula para ahorrar. ¿Qué entra en la cámara fría?', [
    'Aire a la temperatura de salida del enfriador', 'Aire igual de frío, pero a menor presión', 'Aire frío, aunque algo menos que antes', 'Aire líquido, por la caída de presión'],
    t`Gas ideal y $h$ constante: $T$ constante. Sale más caliente que la propia cámara, así que la calentaría.`),
  Q('in-comp', 'inverso', 2, 'En un Brayton inverso ideal comprimes más. ¿Qué pasa con la eficiencia y con la temperatura mínima?', [
    'Bajan las dos', 'Suben las dos', 'Sube la eficiencia y baja la temperatura', 'Baja la eficiencia y sube la temperatura'],
    t`$\varepsilon=1/(y-1)$ decrece y $T_4=T_3/y$ también. Más frío, pero más caro.`),
  Q('gr-para', 'gas-regenerativa', 2, 'En una instalación frigorífica de gas regenerativa, el regenerador sirve para…', [
    'que la turbina arranque desde más abajo', 'que el compresor aspire aire más frío', 'recuperar trabajo de la expansión', 'no tener que ceder calor al ambiente'],
    'El compresor aspira incluso más caliente que sin él, porque el gas que vuelve se templa. Lo que se compra es temperatura mínima.'),
  Q('ca-enfria', 'cabina', 1, 'En crucero fuera hay 217 K. ¿Por qué el sistema de cabina tiene que enfriar aire?', [
    'Porque el aire del motor llega comprimido y muy caliente', 'Porque el aire exterior se calienta al rozar el fuselaje', 'Porque el aire recirculado sale a más de 60 °C', 'Porque a baja presión el aire no conduce el calor'],
    'Llevarlo de 22 a 250 kPa lo pone, como poco, a 435 K. El frío de fuera se aprovecha en los intercambiadores.'),
  Q('ca-orden', 'cabina', 3, 'El aire dinámico exterior enfría los dos intercambiadores. ¿En qué orden los atraviesa?', [
    'Secundario y luego primario', 'Primario y luego secundario', 'Los dos en paralelo, a partes iguales', 'Solo pasa por el primario'],
    'El secundario va justo antes de la turbina: cada grado que se gana ahí es un grado más frío a la salida. El primario recibe aire tan caliente que el exterior, ya templado, todavía le sirve.'),
  Q('tj-t4', 'turborreactor', 2, t`En un turborreactor empeora el rendimiento de la turbina, con el mismo compresor y la misma $T_3$. ¿Qué cambia a su salida?`, [
    t`$T_4$ sigue igual y $p_4$ baja`, t`$T_4$ sube y $p_4$ sigue igual`, t`Suben $T_4$ y $p_4$`, t`$T_4$ baja y $p_4$ sigue igual`],
    t`El trabajo lo fija el compresor, así que $T_3-T_4$ no se mueve. Para darlo, la peor turbina necesita gastar más presión, y queda menos para la tobera.`),
  Q('tj-conv', 'turborreactor', 3, t`A la tobera llega aire a 6 bar de parada y fuera hay 1 bar. La tobera es solo convergente. A la salida…`, [
    'M = 1 y presión mayor que 1 bar', 'M = 1 y presión igual a 1 bar', 'M > 1 y presión igual a 1 bar', 'M < 1 y presión igual a 1 bar'],
    t`$6>1{,}893$: bloqueada. Sale sónica a $6/1{,}893=3{,}17$ bar y termina de expandirse fuera. Para pasar de 1 hace falta ensanchar después del cuello.`),
  Q('em-pot', 'empuje', 2, 'Un motor acelera 20 kg/s de aire de 200 a 500 m/s. ¿Qué potencia empuja de verdad al avión?', [
    '1,2 MW', '2,1 MW', '2,5 MW', '3,0 MW'],
    t`$E=20\cdot300=6000$ N y $E\,c_0=6000\cdot200=1{,}2$ MW. 2,1 MW es lo que gana el aire en cinética; la diferencia se queda en la estela. 3,0 MW es multiplicar por la velocidad del chorro.`),
];

const DT = [
  { id: 'db-ideal', concepto: 'rend-ideal', titulo: 'Rendimiento del Brayton ideal', nivel: 1, origen: 'Teoría 2.2 (cae casi cada año)',
    pide: t`Obtén el rendimiento de un ciclo Brayton ideal de gas perfecto en función de $\pi_c$ y $\gamma$.`,
    pasos: [
      D('Escribe el rendimiento con los dos calores y pásalo a temperaturas.', t`\eta=1-\frac{|q_c|}{q_a}=1-\frac{T_4-T_1}{T_3-T_2}`, t`Ciclo: $w=q_a-|q_c|$. Los dos calores son a presión constante y sin trabajo, $q=c_p\Delta T$, con el mismo $c_p$.`,
        [t`\eta=1-\frac{T_4-T_3}{T_1-T_2}`, 'Esos son los saltos de la turbina y del compresor, que son trabajos, no calores.'], [t`\eta=1-\frac{T_3-T_2}{T_4-T_1}`, 'El cociente está al revés: es calor cedido entre calor aportado. Saldría negativo.']),
      D('Relaciona las temperaturas en compresor y turbina.', t`\frac{T_2}{T_1}=\frac{T_3}{T_4}=\pi_c^{(\gamma-1)/\gamma}\equiv y`, 'Las dos máquinas son isentrópicas y trabajan entre las mismas presiones, así que comparten la misma relación.',
        [t`\frac{T_2}{T_1}=\frac{T_4}{T_3}=y`, 'En la turbina el gas se enfría: la grande es la de entrada, la 3.'], [t`\frac{T_2}{T_1}=\frac{T_3}{T_4}=\pi_c^{\gamma/(\gamma-1)}`, 'Exponente invertido: con π = 8 el aire saldría a cientos de miles de kelvin.']),
      D('Expresa el salto de la cámara con el salto del escape.', t`T_3-T_2=y\,(T_4-T_1)`, t`$T_3=yT_4$ y $T_2=yT_1$: se saca factor común $y$.`,
        [t`T_3-T_2=\frac{T_4-T_1}{y}`, 'Al revés: la isóbara de arriba tiene el salto mayor.'], [t`T_3-T_2=T_4-T_1`, 'Eso anularía el trabajo: los dos calores serían iguales. Las isóbaras se abren hacia arriba.']),
      D('Sustituye y simplifica.', t`\eta=1-\frac{1}{\pi_c^{(\gamma-1)/\gamma}}`, 'El paréntesis se cancela y con él desaparece la temperatura máxima.',
        [t`\eta=1-\pi_c^{(\gamma-1)/\gamma}`, t`Saldría negativo: $y>1$. Falta el uno partido por.`], [t`\eta=1-\frac{1}{\pi_c^{\gamma-1}}`, t`Ese exponente es para relaciones de volúmenes. Con presiones es $(\gamma-1)/\gamma$.`]),
    ], cierre: t`Crece con $\pi_c$ y no depende de $T_3$. Si $\pi_c=1$ da cero, como debe. Con $\pi_c=8$ y aire, 0,448.`,
    ideas: ['Lo que no se va por el escape es lo que te quedas. Empieza por lo que se pierde.', 'Las dos máquinas suben y bajan la misma escalera de presión. Lo que una multiplica, la otra lo divide.', 'Arriba todo es $y$ veces más grande que abajo: las temperaturas y también las diferencias.', 'Al dividir se va todo lo que tiene que ver con la llama. Por eso la llama no aparece.'] },
  { id: 'db-phi', concepto: 'rend-ideal', titulo: 'Rendimiento con la relación de volúmenes', nivel: 2, origen: 'P1 2025, cuestión 3',
    pide: t`Expresa el rendimiento de un Brayton ideal de gas perfecto en función de $\varphi=v_1/v_2$, siendo 1-2 la compresión.`,
    pasos: [
      D('Parte del rendimiento con las temperaturas del compresor.', t`\eta=1-\frac{T_4-T_1}{T_3-T_2}=1-\frac{T_1}{T_2}`, t`Como $T_3/T_4=T_2/T_1$, el cociente de saltos es igual al cociente de temperaturas.`,
        [t`\eta=1-\frac{T_1}{T_3}`, 'Ese es el de Carnot entre las temperaturas extremas. El Brayton se queda por debajo.'], [t`\eta=1-\frac{T_2}{T_1}`, 'Invertido: daría negativo.']),
      D('Usa la isentrópica con volúmenes.', t`\frac{T_2}{T_1}=\Big(\frac{v_1}{v_2}\Big)^{\gamma-1}=\varphi^{\gamma-1}`, t`De $Tv^{\gamma-1}=$ cte.`,
        [t`\frac{T_2}{T_1}=\varphi^{(\gamma-1)/\gamma}`, 'Ese exponente va con presiones.'], [t`\frac{T_2}{T_1}=\varphi^{1-\gamma}`, 'Signo cambiado: al encoger el volumen la temperatura sube.']),
      D('Sustituye.', t`\eta=1-\frac{1}{\varphi^{\gamma-1}}`, 'Misma forma que un Otto con esa relación de volúmenes.',
        [t`\eta=1-\frac{1}{\varphi^{\gamma}}`, t`$\varphi^\gamma$ es la relación de presiones, no la de temperaturas.`], [t`\eta=1-\varphi^{\gamma-1}`, 'Falta invertir: daría negativo.']),
    ], cierre: t`Comprobación: $\pi_c=\varphi^\gamma$, y $\pi_c^{(\gamma-1)/\gamma}=\varphi^{\gamma-1}$. Es la misma fórmula de siempre.`,
    ideas: ['Todo el rendimiento cabe en una pregunta: ¿por cuánto se multiplica la temperatura al apretar?', 'Te han dado cuánto encoge el aire en vez de cuánto sube la presión. Cambia la regla, no el motor.', 'Solo queda poner una cosa dentro de la otra.'] },
  { id: 'db-wmax', concepto: 'max-ideal', titulo: 'Relación de compresión de trabajo máximo (ideal)', nivel: 2, origen: 'Teoría 2.3',
    pide: t`Con $T_1$ y $T_3$ dadas, halla la $\pi_c$ que hace máximo el trabajo de un Brayton ideal, ese trabajo y las temperaturas $T_2$ y $T_4$.`,
    pasos: [
      D(t`Escribe el trabajo en función de $y$, $T_1$ y $T_3$.`, t`\frac{w}{c_p}=T_3\Big(1-\frac1y\Big)-T_1\,(y-1)`, t`Turbina menos compresor, con $T_4=T_3/y$ y $T_2=yT_1$.`,
        [t`\frac{w}{c_p}=T_3\,(y-1)-T_1\Big(1-\frac1y\Big)`, t`Has cambiado los papeles: en la turbina la temperatura se divide entre $y$.`], [t`\frac{w}{c_p}=T_3\Big(1-\frac1y\Big)+T_1\,(y-1)`, 'El compresor gasta: va restando.']),
      D('Deriva e iguala a cero.', t`\frac{T_3}{y^2}-T_1=0`, t`Se puede derivar respecto de $y$ porque crece siempre con $\pi_c$: el máximo cae en el mismo sitio.`,
        [t`-\frac{T_3}{y^2}-T_1=0`, t`La derivada de $-1/y$ es $+1/y^2$. Con ese signo no habría solución.`], [t`\frac{T_3}{y}-T_1=0`, t`La derivada de $1/y$ lleva $y^2$. Esa condición es $T_2=T_3$, justo donde el trabajo es cero.`]),
      D(t`Despeja y deshaz el cambio.`, t`\pi_c=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, t`$y=(T_3/T_1)^{1/2}$ y $\pi_c=y^{\gamma/(\gamma-1)}$.`,
        [t`\pi_c=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma-1}{2\gamma}}`, 'Al deshacer el cambio el exponente se invierte. Con 5 de cociente daría 1,26, y son 16,7.'], [t`\pi_c=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{\gamma-1}}`, t`Falta la raíz cuadrada. Con esa $\pi_c$ sería $T_2=T_3$.`]),
      D('Obtén las temperaturas intermedias.', t`T_2=T_4=\sqrt{T_1T_3}`, t`$yT_1$ y $T_3/y$ con $y=\sqrt{T_3/T_1}$.`,
        [t`T_2=T_4=\frac{T_1+T_3}{2}`, 'Es la media geométrica, no la aritmética.'], [t`T_2=\sqrt{T_1T_3},\;T_4=T_1`, t`Si $T_4=T_1$ no se cedería calor: rendimiento 1, imposible.`]),
      D('Sustituye en el trabajo.', t`w_{max}=c_p\big(\sqrt{T_3}-\sqrt{T_1}\big)^2`, t`$T_3-2\sqrt{T_1T_3}+T_1$ es un cuadrado perfecto.`,
        [t`w_{max}=c_p\,(T_3-T_1)`, t`Falta el doble producto, $-2\sqrt{T_1T_3}$. Eso sería sacar todo el calor como trabajo.`], [t`w_{max}=c_p\big(\sqrt{T_3-T_1}\big)^2`, 'La raíz de una resta no es la resta de las raíces.']),
    ], cierre: t`Es máximo porque $w''=-2c_pT_3/y^3<0$. Con 300 y 1500 K: $\pi_c=16{,}7$, 671 K en 2 y en 4, y 460 kJ/kg.`,
    ideas: ['Pon todo en función de lo único que puedes tocar: cuánto aprietas.', 'Donde está la cima, subir un poco más ni gana ni pierde.', 'La cuenta estaba en «cuántas veces sube la temperatura». Vuelve a presiones.', 'Del frío al caliente en dos saltos iguales, multiplicando: el punto medio es el mismo por los dos lados.', 'Mira si lo que queda es el cuadrado de algo. Casi siempre que hay una raíz de un producto, lo es.'] },
  { id: 'db-real', concepto: 'ciclo-real', titulo: 'Rendimiento del ciclo real', nivel: 2, origen: 'Teoría 2.4',
    pide: t`Obtén el rendimiento de un Brayton con rendimientos isentrópicos $\eta_c$ y $\eta_t$ en función de $T_1$, $T_3$ e $y$.`,
    pasos: [
      D('Temperatura real a la salida del compresor.', t`T_2=T_1\Big(1+\frac{y-1}{\eta_c}\Big)`, t`$\eta_c=(T_{2s}-T_1)/(T_2-T_1)$ con $T_{2s}=yT_1$.`,
        [t`T_2=T_1\big[1+\eta_c\,(y-1)\big]`, 'En compresor se divide: así saldría más frío que el ideal.'], [t`T_2=\frac{yT_1}{\eta_c}`, 'El rendimiento afecta al salto, no a la temperatura entera.']),
      D('Temperatura real a la salida de la turbina.', t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, t`$\eta_t=(T_3-T_4)/(T_3-T_{4s})$ con $T_{4s}=T_3/y$.`,
        [t`T_4=T_3\Big[1-\frac{1}{\eta_t}\Big(1-\frac1y\Big)\Big]`, 'En turbina se multiplica: así sacaría más que la ideal.'], [t`T_4=\eta_t\,\frac{T_3}{y}`, 'El rendimiento afecta al salto. Con esto saldría más fría que la ideal.']),
      D('Escribe el rendimiento.', t`\eta=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_2}`, t`Neto entre calor aportado; $c_p$ se va.`,
        [t`\eta=\frac{T_3-T_4}{T_3-T_2}`, 'Has olvidado que el compresor lo paga la turbina.'], [t`\eta=1-\frac1y`, 'Eso solo vale con máquinas ideales.']),
      D('Sustituye.', t`\eta=\frac{\eta_tT_3\big(1-\frac1y\big)-\frac{T_1}{\eta_c}(y-1)}{T_3-T_1\big(1+\frac{y-1}{\eta_c}\big)}`, t`Ya no se simplifica: $T_3$ se queda dentro.`,
        [t`\eta=\eta_c\,\eta_t\Big(1-\frac1y\Big)`, 'Los rendimientos no multiplican al del ciclo: uno afecta al trabajo de la turbina y el otro al del compresor.'], [t`\eta=\frac{\eta_tT_3\big(1-\frac1y\big)-\eta_cT_1(y-1)}{T_3-yT_1}`, t`El compresor va dividido por $\eta_c$ y el calor parte de la $T_2$ real, no de la ideal.`]),
    ], cierre: t`Con $\eta_c=\eta_t=1$ se recupera $1-1/y$. En el examen conviene calcular $T_2$ y $T_4$ y usar la expresión del tercer paso.`,
    ideas: ['Tu compresor se pasa de caliente. Si rinde 0,8, sube 100 donde bastaban 80.', 'Tu turbina se queda corta. Si rinde 0,9, baja 90 donde se podían 100.', 'Lo que te llevas entre lo que has quemado. Siempre es eso, por fea que se ponga la expresión.', 'Al meterlo todo no se cancela nada. Es buena señal: la llama ahora importa.'] },
  { id: 'db-wmax-real', concepto: 'porque-maximo', titulo: 'Trabajo máximo con pérdidas', nivel: 3, origen: 'Teoría 2.5',
    pide: t`Halla la $\pi_c$ de trabajo máximo de un Brayton con $\eta_c$ y $\eta_t$, con $T_1$ y $T_3$ fijas, y el valor de ese trabajo.`,
    pasos: [
      D(t`Escribe el trabajo en función de $y$.`, t`\frac{w}{c_p}=\eta_tT_3\Big(1-\frac1y\Big)-\frac{T_1}{\eta_c}\,(y-1)`, 'Turbina real menos compresor real.',
        [t`\frac{w}{c_p}=\eta_c\eta_t\Big[T_3\Big(1-\frac1y\Big)-T_1(y-1)\Big]`, 'Cada rendimiento va con su máquina: uno multiplica y el otro divide.'], [t`\frac{w}{c_p}=\eta_tT_3\Big(1-\frac1y\Big)-\eta_cT_1\,(y-1)`, 'El compresor malo gasta más, no menos: se divide.']),
      D('Deriva e iguala a cero.', t`\frac{\eta_tT_3}{y^2}=\frac{T_1}{\eta_c}`, 'En el máximo, lo que gana la turbina por apretar un poco más es lo que pierde el compresor.',
        [t`\frac{\eta_tT_3}{y}=\frac{T_1}{\eta_c}`, t`La derivada de $1/y$ lleva $y^2$.`], [t`\frac{\eta_tT_3}{y^2}=\eta_cT_1`, t`$\eta_c$ divide a $T_1$.`]),
      D(t`Despeja $\pi_c$.`, t`\pi_c=\Big(\eta_c\eta_t\,\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, t`$y^2=\eta_c\eta_tT_3/T_1$.`,
        [t`\pi_c=\Big(\frac{T_3}{\eta_c\eta_tT_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, 'Con máquinas peores saldría que conviene comprimir más. Es al contrario.'], [t`\pi_c=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, 'Eso es el caso ideal: han desaparecido los rendimientos.']),
      D('Sustituye en el trabajo.', t`w_{max}=\frac{c_pT_1}{\eta_c}\,(y-1)^2`, t`Con $\eta_tT_3=y^2T_1/\eta_c$ queda $\frac{T_1}{\eta_c}(y^2-y-y+1)$.`,
        [t`w_{max}=\frac{c_pT_1}{\eta_c}\,(y^2-1)`, t`Falta el término $-2y$: el compresor también resta.`], [t`w_{max}=c_pT_1\,(y-1)^2`, t`Has perdido el $\eta_c$ del camino.`]),
    ], cierre: t`Con $\eta_c=\eta_t=1$ se recupera el ideal. Con 300 y 1500 K, 0,90 y 0,92: $y=2{,}035$, $\pi_c=12{,}0$ y 358 kJ/kg.`,
    ideas: ['Misma pregunta que con máquinas perfectas, con un descuento en la turbina y un recargo en el compresor.', 'La cima: el último empujoncito de presión da en la turbina lo mismo que cuesta en el compresor.', 'Las pérdidas entran como si la llama fuera menos caliente. Y con llama floja conviene apretar menos.', 'Usa la condición de la cima para quitar de en medio la temperatura de la llama. Todo queda en $y$.'] },
  { id: 'db-orden', concepto: 'porque-maximo', titulo: t`El máximo de $\eta$ está a mayor $\pi_c$ que el de $w$`, nivel: 3, origen: 'Te toca 2.3 y test de 2018',
    pide: t`Demuestra que en un Brayton real, con $T_1$ y $T_3$ fijas, la relación de compresión de rendimiento máximo es mayor que la de trabajo máximo.`,
    pasos: [
      D(t`Deriva $\eta=w/q_a$ respecto de $\pi_c$.`, t`\eta'=\frac{w'\,q_a-w\,q_a'}{q_a^2}`, 'Derivada de un cociente.',
        [t`\eta'=\frac{w'}{q_a'}`, 'El cociente de derivadas no es la derivada del cociente.'], [t`\eta'=\frac{w'\,q_a+w\,q_a'}{q_a^2}`, 'El signo es menos: esa es la de un producto dividida por algo.']),
      D('Particulariza en el punto de trabajo máximo.', t`w'=0\;\Rightarrow\;\eta'=-\frac{w\,q_a'}{q_a^2}`, 'En la cima del trabajo su derivada es nula, pero el trabajo no.',
        [t`w=0\;\Rightarrow\;\eta'=\frac{w'}{q_a}`, 'En un máximo se anula la derivada, no la función.'], [t`w'=0\;\Rightarrow\;\eta'=0`, t`Queda el término de $q_a'$: el calor sigue cambiando con la compresión.`]),
      D(t`Estudia el signo de $q_a'$.`, t`q_a=c_p\,(T_3-T_2)\;\Rightarrow\;q_a'=-c_pT_2'<0`, t`$T_3$ es fija y $T_2$ crece con $\pi_c$.`,
        [t`q_a'=c_pT_2'>0`, t`$T_2$ entra restando: al comprimir más hace falta menos calor.`], [t`q_a'=0`, t`$T_3$ es constante, pero $T_2$ no.`]),
      D('Concluye.', t`\eta'>0\;\Rightarrow\;\pi_{\eta\,max}>\pi_{w\,max}`, 'En el máximo de trabajo el rendimiento todavía sube, así que su cima está más a la derecha.',
        [t`\eta'>0\;\Rightarrow\;\pi_{\eta\,max}<\pi_{w\,max}`, 'Si una función sube en un punto, su máximo queda por delante, no por detrás.'], [t`\eta'<0\;\Rightarrow\;\pi_{\eta\,max}<\pi_{w\,max}`, 'Menos por menos es más: el trabajo es positivo y la derivada del calor, negativa.']),
    ], cierre: t`Con 300 y 1500 K, 0,90 y 0,92: 12,0 frente a 37,6. En el ideal no hay máximo de rendimiento: crece siempre.`,
    ideas: ['El rendimiento sube si lo que das crece más deprisa que lo que quemas. Mira las dos cosas a la vez.', 'Ponte en la cima del trabajo. Ahí, dar un paso no cambia lo que das.', 'Pero sí cambia lo que quemas: el aire llega más caliente y hace falta menos fuego.', 'Mismo trabajo con menos fuego: el rendimiento aún mejora. La otra cima está más adelante.'] },
  { id: 'db-limite', concepto: 'limite-regen', titulo: 'Límite de regeneración', nivel: 2, origen: 'P2 enero 2024, cuestión 1',
    pide: t`En un Brayton con compresor y turbina ideales, con $T_1$ y $T_3$ dadas, ¿para qué valores de $\pi_c$ es posible regenerar? Aplícalo a 300 y 1200 K.`,
    pasos: [
      D('Escribe la condición para que el regenerador sirva.', t`T_4>T_2`, 'El calor pasa del escape al aire solo si el escape está más caliente.',
        [t`T_3>T_2`, 'Eso solo dice que cabe calor en la cámara.'], [t`T_4>T_1`, 'Eso se cumple siempre en un ciclo que da trabajo; no garantiza que caliente el aire comprimido.']),
      D(t`Expresa las dos temperaturas con $y$.`, t`T_2=T_1\,y,\qquad T_4=\frac{T_3}{y}`, 'Máquinas isentrópicas entre las mismas presiones.',
        [t`T_2=T_1\,y,\qquad T_4=T_3\,y`, 'En la turbina el gas se enfría.'], [t`T_2=T_1\pi_c,\qquad T_4=\frac{T_3}{\pi_c}`, 'La temperatura no va como la presión: falta el exponente.']),
      D('Impón la condición.', t`\frac{T_3}{y}>T_1y\;\Rightarrow\;y^2<\frac{T_3}{T_1}`, t`Se multiplica por $y>0$ sin cambiar el sentido.`,
        [t`y^2>\frac{T_3}{T_1}`, 'Sentido al revés: comprimir mucho enfría el escape y calienta el aire.'], [t`y<\frac{T_3}{T_1}`, t`Falta el cuadrado: $y$ aparece en las dos temperaturas.`]),
      D('Pasa a relación de compresión.', t`\pi_c<\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, t`$\pi_c=y^{\gamma/(\gamma-1)}$, función creciente.`,
        [t`\pi_c<\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma-1}{2\gamma}}`, 'Exponente sin invertir: con 4 de cociente daría 1,2.'], [t`\pi_c<\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{\gamma-1}}`, t`Falta la mitad: eso es donde $T_2=T_3$.`]),
      D('Pon los números.', t`\pi_c<4^{1{,}75}=11{,}3`, t`$1{,}4/(2\cdot0{,}4)=1{,}75$.`,
        [t`\pi_c>11{,}3`, 'La cifra está bien y el lado no.'], [t`\pi_c<4^{3{,}5}=128`, t`Has olvidado el 2 del denominador.`]),
    ], cierre: t`En el límite $T_2=T_4=600$ K. Comprueba con uno de cada lado: a 5, 475 y 757 K (sirve); a 20, 706 y 510 K (no sirve).`,
    ideas: ['El calor va de lo caliente a lo frío. Pregúntate quién está más caliente: el escape o el aire que quieres calentar.', 'Aprieta más: uno sube y el otro baja. Escríbelos con la misma letra y verás cuándo se cruzan.', 'Los dos se mueven a la vez hacia el encuentro. De ahí el cuadrado.', 'La respuesta la quieren en presión, que es lo que se elige en la placa.', 'Prueba con números a los dos lados. En diez segundos sabes si has puesto bien el sentido.'] },
  { id: 'db-limite-real', concepto: 'limite-regen', titulo: 'Límite de regeneración con pérdidas', nivel: 3, origen: 'Teoría 2.9 (ampliación)',
    pide: t`Repite el límite de regeneración con rendimientos $\eta_c$ y $\eta_t$: obtén la ecuación que cumple $y$.`,
    pasos: [
      D('Iguala las temperaturas reales.', t`T_1\Big(1+\frac{y-1}{\eta_c}\Big)=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, t`La condición es la misma, $T_2=T_4$, con las expresiones reales.`,
        [t`T_1y=\frac{T_3}{y}`, 'Esas son las ideales.'], [t`T_1\big[1+\eta_c(y-1)\big]=T_3\Big[1-\frac{1}{\eta_t}\Big(1-\frac1y\Big)\Big]`, 'Los rendimientos están cambiados: compresor divide y turbina multiplica.']),
      D(t`Multiplica por $y$ y ordena por potencias.`, t`\frac{T_1}{\eta_c}y^2+\Big[T_1\Big(1-\frac{1}{\eta_c}\Big)-T_3(1-\eta_t)\Big]y-\eta_tT_3=0`, t`El término en $1/y$ de la turbina pasa a ser el independiente.`,
        [t`\frac{T_1}{\eta_c}y^2+\Big[T_1\Big(1-\frac{1}{\eta_c}\Big)-T_3(1-\eta_t)\Big]y+\eta_tT_3=0`, t`Signo del término independiente: pasa restando. Con $+$ no sale ninguna solución real.`], [t`\frac{T_1}{\eta_c}y^2-\eta_tT_3=0`, t`Has perdido el término en $y$, que solo se anula en el caso ideal. Eso es el trabajo máximo real.`]),
      D('Elige la raíz y deshaz el cambio.', t`y>0,\qquad \pi_{lim}=y^{\gamma/(\gamma-1)}`, 'El producto de las raíces es negativo: solo hay una positiva.',
        [t`y<0,\qquad \pi_{lim}=|y|^{\gamma/(\gamma-1)}`, t`$y$ es un cociente de temperaturas absolutas: nunca es negativo.`], [t`y>0,\qquad \pi_{lim}=y^{(\gamma-1)/\gamma}`, 'Exponente sin invertir.']),
    ], cierre: t`Con $\eta_c=\eta_t=1$ el término central se anula y queda $y^2=T_3/T_1$. Con 300 y 1800 K, 0,90 y 0,92: $y=2{,}51$ y $\pi_{lim}=25{,}1$, frente a 23,0 del ideal.`,
    ideas: ['La pregunta no ha cambiado: ¿cuándo están los dos igual de calientes? Solo han cambiado las máquinas.', 'Una $y$ dividiendo molesta. Multiplica todo por ella y sale algo que sabes resolver desde los quince años.', 'De las dos soluciones, una no puede ser una temperatura de nada.'] },
  { id: 'db-regen', concepto: 'regen-ideal', titulo: 'Rendimiento regenerativo ideal', nivel: 2, origen: 'Teoría 2.8',
    pide: t`Obtén el rendimiento de un Brayton ideal con regenerador perfecto en función de $\pi_c$, $T_1$ y $T_3$.`,
    pasos: [
      D('Usa la regeneración perfecta para el calor aportado.', t`T_{2r}=T_4\;\Rightarrow\;q_a=c_p\,(T_3-T_4)`, t`$\varepsilon_R=1$: el aire llega hasta la temperatura del escape.`,
        [t`T_{2r}=T_3\;\Rightarrow\;q_a=0`, 'El escape está a la temperatura 4, no a la 3: no puede calentar el aire más allá de la suya.'], [t`q_a=c_p\,(T_3-T_2)`, 'Ese es el calor sin regenerador.']),
      D('Escribe el rendimiento.', t`\eta=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_4}=1-\frac{T_2-T_1}{T_3-T_4}`, 'El calor aportado coincide con el trabajo de la turbina.',
        [t`\eta=1-\frac{T_4-T_1}{T_3-T_4}`, t`El gas ya no se va a $T_4$, sino a $T_2$, después de pasar por el regenerador.`], [t`\eta=1-\frac{T_3-T_4}{T_2-T_1}`, 'Invertido: la turbina da más que el compresor, saldría negativo.']),
      D(t`Sustituye con $y$.`, t`\eta=1-\frac{T_1\,(y-1)}{T_3\,(1-1/y)}`, t`$T_2=yT_1$ y $T_4=T_3/y$.`,
        [t`\eta=1-\frac{T_1\,(y-1)}{T_3\,(y-1)}`, t`En la turbina el salto es $T_3(1-1/y)$, porque se parte de arriba.`], [t`\eta=1-\frac{T_1\,(1-1/y)}{T_3\,(y-1)}`, 'Los paréntesis están cambiados de máquina.']),
      D('Simplifica.', t`\eta=1-\frac{T_1}{T_3}\,\pi_c^{(\gamma-1)/\gamma}`, t`$y-1=y\,(1-1/y)$.`,
        [t`\eta=1-\frac{T_1}{T_3}\,\pi_c^{-(\gamma-1)/\gamma}`, t`El cociente de paréntesis es $y$, no $1/y$.`], [t`\eta=1-\frac{T_1}{T_3}`, t`Eso es solo el límite $\pi_c\to1$.`]),
    ], cierre: t`Baja al comprimir, al revés que el simple. Se cortan donde $1/y=yT_1/T_3$, es decir, en $y^2=T_3/T_1$: el límite de regeneración.`,
    ideas: ['Con el truco del pato perfecto, el aire llega al fuego tan caliente como sale el escape. El fuego pone solo el resto.', 'Curioso: ahora quemas exactamente lo que da la turbina. Lo que pierdes es lo que se traga el compresor.', 'Pon las dos máquinas con la misma letra.', 'Los dos paréntesis son casi el mismo. Saca una $y$ y se cancelan.'] },
  { id: 'db-vdp', concepto: 'vdp', titulo: t`Trabajo de eje reversible: $-\int v\,dp$`, nivel: 2, origen: 'Teoría 2.10',
    pide: 'Demuestra que el trabajo de eje de una máquina de flujo estacionario, reversible y con cinética y potencial despreciables es $-\\int v\\,dp$.',
    pasos: [
      D('Balance de energía por kilo entre dos secciones muy próximas.', t`\delta q-\delta w_s=dh`, 'Volumen de control estacionario, sin cambios de cinética ni potencial.',
        [t`\delta q-\delta w_s=du`, 'En un volumen de control lo que cruza la boca lleva entalpía, no energía interna.'], [t`\delta q+\delta w_s=dh`, 'Con el convenio usado, el trabajo que sale resta.']),
      D('Introduce la reversibilidad.', t`\delta q=T\,ds`, 'En un proceso reversible el calor es temperatura por variación de entropía.',
        [t`\delta q=0`, 'No hace falta que sea adiabático: el resultado vale también para una isoterma.'], [t`\delta q=c_p\,dT`, 'Eso es a presión constante, y aquí la presión cambia.']),
      D(t`Usa la ecuación de Gibbs para $dh$.`, t`dh=T\,ds+v\,dp`, t`De $h=u+pv$ y $T\,ds=du+p\,dv$.`,
        [t`dh=T\,ds-p\,dv`, t`Esa es $du$.`], [t`dh=T\,ds-v\,dp`, 'Signo cambiado.']),
      D('Despeja e integra.', t`w_s=-\int_1^2v\,dp`, t`El término $T\,ds$ se cancela.`,
        [t`w_s=\int_1^2p\,dv`, 'Ese es el trabajo de una masa cerrada. Se diferencian en el trabajo de flujo.'], [t`w_s=\int_1^2v\,dp`, 'Con este signo, un compresor produciría trabajo.']),
    ], cierre: t`Para un líquido, $v$ apenas cambia y $|w|=v\,\Delta p$. Para una adiabática de gas perfecto la integral da $c_p(T_1-T_2)$, como debe.`,
    ideas: ['Corta una rodaja finísima de la máquina. En ella solo entra una pizca de calor y sale una pizca de trabajo.', 'Sin destrozos, el calor y la entropía van de la mano.', 'Hay una identidad que vale para cualquier fluido en cualquier proceso. Es la llave.', 'El calor se cancela solo. Queda lo que abulta el fluido por cada escalón de presión.'] },
  { id: 'db-iso', concepto: 'vdp', titulo: 'Compresión isoterma frente a adiabática', nivel: 2, origen: 'Te toca 2.6',
    pide: t`Gas perfecto comprimido reversiblemente de $p_1$ a $p_2$ desde $T_1$. Obtén el trabajo consumido en la isoterma y en la adiabática y razona cuál es menor.`,
    pasos: [
      D('Isoterma: sustituye el volumen e integra.', t`|w|_{iso}=\int_{p_1}^{p_2}\frac{RT_1}{p}\,dp=RT_1\ln\frac{p_2}{p_1}`, t`$v=RT_1/p$ con $T_1$ constante.`,
        [t`|w|_{iso}=RT_1\,(p_2-p_1)`, t`$v$ no es constante: cae al subir la presión.`], [t`|w|_{iso}=0`, t`$\Delta h=0$ no quiere decir trabajo nulo: sale todo como calor.`]),
      D('Adiabática: usa el primer principio.', t`|w|_{ad}=c_p\,(T_2-T_1)=c_pT_1\,(y-1)`, t`$q=0$ y $T_2=yT_1$.`,
        [t`|w|_{ad}=c_v\,(T_2-T_1)`, 'Es una máquina con flujo: cuenta la entalpía.'], [t`|w|_{ad}=c_pT_1\Big(1-\frac1y\Big)`, 'Ese es el salto de una expansión que parte de la temperatura 1.']),
      D('Compara los dos.', t`c_pT_1\,(y-1)>c_pT_1\ln y=RT_1\ln\frac{p_2}{p_1}`, t`$\ln y=\frac{R}{c_p}\ln\frac{p_2}{p_1}$ y $y-1>\ln y$ para $y>1$.`,
        [t`c_pT_1\,(y-1)<c_pT_1\ln y`, t`Para $y>1$ el logaritmo se queda siempre por debajo de la recta.`], [t`c_pT_1\,(y-1)=c_pT_1\ln y`, t`Solo coinciden en $y=1$, sin compresión.`]),
    ], cierre: t`De 1 a 8 bar desde 300 K: 179 y 244,5 kJ/kg. En el diagrama p-v la isoterma va siempre por la izquierda de la adiabática: menos volumen a cada presión.`,
    ideas: ['Si no dejas que se caliente, cada vez que doblas la presión el aire se queda en la mitad. Doblar cuesta siempre lo mismo.', 'Si lo forras, todo lo que pones se queda dentro. Basta con mirar el termómetro.', 'Uno sube en línea recta y el otro se va doblando. Dibújalos y se acabó la duda.'] },
  { id: 'db-ericsson', concepto: 'ericsson', titulo: 'Rendimiento del Ericsson', nivel: 2, origen: 'Teoría 2.11 y Te toca 2.8',
    pide: t`Obtén el trabajo neto y el rendimiento de un ciclo Ericsson reversible de gas perfecto entre $T_1$ y $T_3$, con regeneración perfecta y sin ella.`,
    pasos: [
      D('Trabajo de las dos isotermas.', t`w_t=RT_3\ln\pi,\qquad |w_c|=RT_1\ln\pi`, t`$-\int v\,dp$ con $v=RT/p$ a temperatura constante y la misma relación de presiones.`,
        [t`w_t=c_p\,(T_3-T_4)`, 'En una isoterma no hay salto de temperatura: daría cero.'], [t`w_t=RT_1\ln\pi,\qquad |w_c|=RT_3\ln\pi`, 'Temperaturas cambiadas: se expande en caliente y se comprime en frío.']),
      D('Trabajo neto.', t`w=R\,(T_3-T_1)\ln\pi`, 'Resta de los dos.',
        [t`w=RT_3\ln\pi`, 'Falta restar la compresión.'], [t`w=R\ln\frac{T_3}{T_1}\ln\pi`, 'La resta de temperaturas sale factor común, no como cociente.']),
      D('Calor aportado con regeneración perfecta.', t`q_a=RT_3\ln\pi`, t`Las isóbaras se compensan entre sí. En la isoterma $\Delta h=0$ y $q=w$.`,
        [t`q_a=RT_3\ln\pi+c_p(T_3-T_1)`, 'Ese segundo término lo pone el regenerador, no el combustible.'], [t`q_a=0`, 'La expansión isoterma sí necesita calor exterior: si no, se enfriaría.']),
      D('Rendimiento con regeneración.', t`\eta=\frac{R(T_3-T_1)\ln\pi}{RT_3\ln\pi}=1-\frac{T_1}{T_3}`, t`$R\ln\pi$ se cancela: es el de Carnot.`,
        [t`\eta=1-\frac{1}{\pi^{(\gamma-1)/\gamma}}`, 'Eso es el Brayton ideal, con máquinas adiabáticas.'], [t`\eta=\frac{T_3-T_1}{T_1}`, 'Has dividido por el calor cedido.']),
      D('Rendimiento sin regenerador.', t`\eta=\frac{R(T_3-T_1)\ln\pi}{RT_3\ln\pi+c_p(T_3-T_1)}`, t`Ahora el calentamiento isobárico de $T_1$ a $T_3$ lo paga el combustible.`,
        [t`\eta=1-\frac{T_1}{T_3}`, 'Ese exige regeneración perfecta.'], [t`\eta=\frac{R(T_3-T_1)\ln\pi}{c_p(T_3-T_1)}`, 'Falta el calor de la isoterma caliente.']),
    ], cierre: t`300 y 1500 K con $\pi=8$: 716 kJ/kg, 0,80 con regenerador y 0,34 sin él.`,
    ideas: ['Dos máquinas que no cambian de temperatura: solo cuenta cuántas veces cambia la presión.', 'Misma escalera de presión, una en caliente y otra en frío.', 'Lo que uno tira al enfriarse es justo lo que el otro necesita para calentarse, y a las mismas temperaturas.', 'Se va todo menos las dos temperaturas. Es la señal de que has llegado al mejor posible.', 'Quita el pato y mira qué factura te llega.'] },
  { id: 'db-pm', concepto: 'presion-intermedia', titulo: 'Presión intermedia óptima', nivel: 2, origen: 'Te toca 2.7',
    pide: t`Compresión en dos etapas del mismo rendimiento, de $p_1$ a $p_2$, con enfriamiento intermedio hasta $T_1$ y sin pérdida de presión. Halla la presión intermedia de mínimo consumo.`,
    pasos: [
      D(t`Escribe el trabajo consumido, con $k=(\gamma-1)/\gamma$.`, t`|w|=\frac{c_pT_1}{\eta_c}\Big[\Big(\frac{p_m}{p_1}\Big)^k+\Big(\frac{p_2}{p_m}\Big)^k-2\Big]`, t`Suma de las dos etapas; las dos arrancan a $T_1$.`,
        [t`|w|=\frac{c_pT_1}{\eta_c}\Big[\Big(\frac{p_2}{p_1}\Big)^k-1\Big]`, 'Eso es una sola etapa: no aparece la presión intermedia.'], [t`|w|=\frac{c_pT_1}{\eta_c}\Big[\Big(\frac{p_m}{p_1}\Big)^k\Big(\frac{p_2}{p_m}\Big)^k-1\Big]`, 'Los trabajos se suman, no se multiplican.']),
      D(t`Deriva respecto de $p_m$ e iguala a cero.`, t`\frac{k\,p_m^{k-1}}{p_1^k}-\frac{k\,p_2^k}{p_m^{k+1}}=0`, 'Un término crece con la presión intermedia y el otro decrece.',
        [t`\frac{k\,p_m^{k-1}}{p_1^k}+\frac{k\,p_2^k}{p_m^{k+1}}=0`, t`La derivada de $p_m^{-k}$ es negativa. Con más no hay solución.`], [t`\frac{k\,p_m^{k-1}}{p_1^k}-\frac{k\,p_2^k}{p_m^{k-1}}=0`, t`Al derivar $p_m^{-k}$ el exponente baja a $-k-1$.`]),
      D('Despeja.', t`p_m^{2k}=(p_1p_2)^k\;\Rightarrow\;p_m=\sqrt{p_1p_2}`, t`$k$ desaparece: el resultado no depende del gas.`,
        [t`p_m=\frac{p_1+p_2}{2}`, 'Es la media geométrica, no la aritmética.'], [t`p_m=(p_1p_2)^{k/2}`, t`El exponente $k$ está en los dos lados y se va.`]),
      D('Comprueba el reparto y que es un mínimo.', t`\frac{p_m}{p_1}=\frac{p_2}{p_m}=\sqrt{\pi}\;\Rightarrow\;|w_1|=|w_2|`, t`En los extremos, $p_m=p_1$ o $p_m=p_2$, se vuelve a una sola etapa, que gasta más: el punto interior es un mínimo.`,
        [t`p_m-p_1=p_2-p_m\;\Rightarrow\;|w_1|=|w_2|`, 'Iguales son los cocientes, no las diferencias.'], [t`\frac{p_m}{p_1}=\frac{p_2}{p_m}=\frac{\pi}{2}`, t`El producto de las dos relaciones tiene que dar $\pi$, no su doble.`]),
    ], cierre: t`De 1 a 16 bar: 4 bar. Hipótesis que hay que escribir: gas perfecto, vuelta a $T_1$, mismo $\eta_c$ y sin pérdidas de presión.`,
    ideas: ['Dos escalones y un descanso que te devuelve al principio. Suma lo que cuesta cada escalón.', 'Si subes el descanso, el primer escalón cuesta más y el segundo menos. Busca dónde se compensan.', 'El exponente feo estaba en los dos lados. Fuera.', 'Dos números que multiplicados dan siempre lo mismo suman lo mínimo cuando son iguales. Como un rectángulo: el de menos valla es el cuadrado.'] },
  { id: 'db-inverso', concepto: 'inverso', titulo: 'Eficiencia del Brayton inverso', nivel: 2, origen: 'Teoría 2.15',
    pide: t`Obtén la eficiencia frigorífica de un Brayton inverso y particularízala al caso ideal.`,
    pasos: [
      D('Escribe la definición con los flujos del ciclo.', t`\varepsilon=\frac{q_{41}}{|w_c|-w_t}`, 'Lo que se busca, frío, entre lo que cuesta, trabajo neto.',
        [t`\varepsilon=\frac{q_{41}}{|w_c|}`, 'La turbina devuelve trabajo al eje: se paga el neto.'], [t`\varepsilon=\frac{q_{23}}{|w_c|-w_t}`, 'Ese es el calor que se tira al exterior: sería la eficiencia de una bomba de calor.']),
      D('Pasa a temperaturas.', t`\varepsilon=\frac{T_1-T_4}{(T_2-T_1)-(T_3-T_4)}`, t`Cuatro balances con $c_p$ constante.`,
        [t`\varepsilon=\frac{T_1-T_4}{(T_2-T_1)+(T_3-T_4)}`, 'La turbina devuelve trabajo: su salto resta al del compresor.'], [t`\varepsilon=\frac{T_3-T_4}{T_2-T_1}`, 'Eso es turbina entre compresor: ni frío ni neto.']),
      D('Ideal: relaciona las temperaturas.', t`T_2=y\,T_1,\qquad T_3=y\,T_4`, 'Máquinas isentrópicas entre las mismas presiones.',
        [t`T_2=y\,T_1,\qquad T_4=y\,T_3`, 'El gas se enfría al expandirse: la grande es la 3.'], [t`T_2=y\,T_3,\qquad T_1=y\,T_4`, t`Las isentrópicas unen 1 con 2 y 3 con 4.`]),
      D('Sustituye y simplifica.', t`\varepsilon=\frac{1}{\pi_c^{(\gamma-1)/\gamma}-1}`, t`El denominador es $(y-1)(T_1-T_4)$.`,
        [t`\varepsilon=1-\frac{1}{\pi_c^{(\gamma-1)/\gamma}}`, 'Eso es el rendimiento del ciclo directo.'], [t`\varepsilon=\pi_c^{(\gamma-1)/\gamma}-1`, 'Invertido: crecería al comprimir más, y es lo contrario.']),
    ], cierre: t`Con $\pi_c=3$: 2,71. Con máquinas de 0,80 y 0,85 cae a 0,57: la resta de dos trabajos parecidos amplifica las pérdidas.`,
    ideas: ['Pregunta qué quieres y qué pagas. Quieres frío; pagas lo que enchufas, descontando lo que devuelve la rueda.', 'Cada flujo es un salto de temperatura. Recorre el ciclo de punto en punto.', 'La misma escalera de presión, con el gas caliente bajándola y el frío subiéndola.', 'Aparece el mismo paréntesis arriba y abajo. Lo que queda dice que apretar poco sale a cuenta.'] },
  { id: 'db-turbo', concepto: 'turborreactor', titulo: 'Turborreactor: presión tras la turbina y chorro', nivel: 3, origen: 'Teoría 2.18',
    pide: t`En un turborreactor conoces $T_1$, $T_2$, $T_3$, $p_3$, $\eta_t$ y $p_5$. Obtén $T_4$, $p_4$ y la velocidad de salida de una tobera ideal.`,
    pasos: [
      D('Balance del eje.', t`T_4=T_3-(T_2-T_1)`, t`$w_t=|w_c|$ con el mismo $c_p$, combustible despreciable y sin pérdidas mecánicas.`,
        [t`T_4=T_3-\frac{T_2-T_1}{\eta_t}`, t`El trabajo real de la turbina ya es $c_p(T_3-T_4)$. $\eta_t$ entra después, para la presión.`], [t`T_4=T_3-\eta_t\Big(T_3-\frac{T_3}{y}\Big)`, 'Eso supone que la turbina expande hasta la presión atmosférica: es el ciclo de eje, no un reactor.']),
      D('Temperatura que tendría la turbina ideal a esa misma presión de salida.', t`T_{4s}=T_3-\frac{T_3-T_4}{\eta_t}`, 'La definición del rendimiento, despejando el estado ideal.',
        [t`T_{4s}=T_3-\eta_t\,(T_3-T_4)`, 'El salto ideal es mayor que el real, no menor.'], [t`T_{4s}=T_4`, 'Eso sería una turbina sin pérdidas.']),
      D('Presión de salida de la turbina.', t`p_4=p_3\Big(\frac{T_{4s}}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'Los estados 4 y 4s comparten presión, y es 3-4s la que es isentrópica.',
        [t`p_4=p_3\Big(\frac{T_4}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'La evolución 3-4 no es isentrópica: así sale presión de más.'], [t`p_4=p_3\Big(\frac{T_{4s}}{T_3}\Big)^{(\gamma-1)/\gamma}`, 'Exponente invertido al pasar de temperaturas a presiones.']),
      D('Velocidad de salida.', t`c_5=\sqrt{2c_pT_4\Big[1-\Big(\frac{p_5}{p_4}\Big)^{(\gamma-1)/\gamma}\Big]}`, t`Tobera ideal: $c_5^2/2=c_p(T_4-T_5)$, con $T_5=T_4(p_5/p_4)^{(\gamma-1)/\gamma}$.`,
        [t`c_5=\sqrt{2c_pT_{4s}\Big[1-\Big(\frac{p_5}{p_4}\Big)^{(\gamma-1)/\gamma}\Big]}`, 'El gas entra en la tobera a su temperatura real, la 4.'], [t`c_5=\sqrt{2c_pT_4\Big[1-\Big(\frac{p_5}{p_3}\Big)^{(\gamma-1)/\gamma}\Big]}`, 'La tobera recibe la presión que ha dejado la turbina, no la de la cámara.']),
    ], cierre: t`Con 300, 715,6 y 1800 K, 17 bar y 0,92: 1384 K, 6,18 bar y 1062 m/s hasta 1 bar. Sale a $M=1{,}85$, así que hace falta una tobera convergente-divergente.`,
    ideas: ['La turbina no trabaja para ti, trabaja para el compresor. Lo que uno calienta, la otra enfría.', 'Una turbina con pérdidas gasta la presión de otra perfecta que tuviera que bajar más grados.', 'La presión se lee en la perfecta, que es la que sigue la regla de las isentrópicas.', 'Lo que queda de presión es para correr. Cuenta desde la temperatura de verdad.'] },
  { id: 'db-ejes', concepto: 'ejes', titulo: 'Las dos presiones intermedias no son libres', nivel: 3, origen: 'Teoría 2.14',
    pide: t`Dos ejes: el de alta une el segundo compresor (de $p_m$ a $p_2$, desde $T_{1m}$) con la primera turbina (desde $T_3$ y $p_2$). Obtén la presión $p_{4m}$ entre turbinas.`,
    pasos: [
      D('Equilibrio del eje de alta.', t`T_3-T_{4m}=T_2-T_{1m}`, t`Mismo gasto, mismo $c_p$, sin pérdidas mecánicas ni potencia útil en ese eje.`,
        [t`T_3-T_{4m}=T_2-T_1`, 'El primer compresor lo mueve la turbina de baja.'], [t`T_3-T_{4m}=T_{4m}-T_4`, 'Nadie ha dicho que las dos turbinas se repartan el trabajo.']),
      D('Trabajo del compresor de alta.', t`T_2-T_{1m}=\frac{T_{1m}}{\eta_c}\Big[\Big(\frac{p_2}{p_m}\Big)^k-1\Big]`, t`Compresor real, con $k=(\gamma-1)/\gamma$.`,
        [t`T_2-T_{1m}=\eta_cT_{1m}\Big[\Big(\frac{p_2}{p_m}\Big)^k-1\Big]`, 'En compresor se divide por el rendimiento.'], [t`T_2-T_{1m}=\frac{T_{1m}}{\eta_c}\Big[\Big(\frac{p_2}{p_1}\Big)^k-1\Big]`, 'El de alta solo comprime desde la intermedia.']),
      D('Presión entre turbinas.', t`p_{4m}=p_2\Big[1-\frac{T_2-T_{1m}}{\eta_tT_3}\Big]^{1/k}`, t`$T_{4ms}=T_3-(T_3-T_{4m})/\eta_t$ y la isentrópica 3-4ms.`,
        [t`p_{4m}=p_2\Big[1-\frac{\eta_t(T_2-T_{1m})}{T_3}\Big]^{1/k}`, 'El salto ideal es mayor que el real: se divide.'], [t`p_{4m}=\sqrt{p_2p_1}`, 'La media geométrica optimiza un ciclo con presiones libres. Aquí manda el equilibrio del eje.']),
    ], cierre: t`Elegida $p_m$, sale $p_{4m}$. Solo queda un grado de libertad.`,
    ideas: ['Ese eje no sale a la calle: lo que da la turbina se lo queda su compresor.', 'Mira qué pide el compresor. Con lo que sube de presión ya lo sabes.', 'Ahora pregunta cuánta presión tiene que gastar la turbina para darlo. No la eliges tú.'] },
];
const derivaciones = DT.map(({ ideas, ...x }) => ({ ...x, pasos: x.pasos.map((p, i) => ({ ...p, idea: ideas[i] })) }));
/** Pasos que se repiten en casi todos los ciclos. */
const FY = t`y=\pi_c^{(\gamma-1)/\gamma}`;
const pY = pi => P('y', t`Cociente de temperaturas de una isentrópica entre las dos presiones`, 'y', '-', pi ** K, {
  tol: 0.004, f: FY, p: t`Es el número que comparten el compresor y la turbina ideales. Con $\gamma=1{,}4$ el exponente es 0,2857.`, i: 'Exponente 2/7 y sin redondear antes de tiempo: lleva cuatro cifras.',
  x: [[t`y=\pi_c^{\gamma/(\gamma-1)}`, 'Exponente invertido: así se pasa de temperaturas a presiones.'], [t`y=\pi_c^{\gamma-1}`, 'Ese exponente es para relaciones de volúmenes.']],
  e: [[pi ** 3.5, 'Has invertido el exponente.'], [pi ** 0.4, t`Has usado $\gamma-1$, que va con volúmenes.`]] });
const pT2 = (T1, y, ec) => P('T2', 'Temperatura real a la salida del compresor', 'T_2', 'K', T1 * (1 + (y - 1) / ec), {
  tol: 0.004, f: t`T_2=T_1\Big(1+\frac{y-1}{\eta_c}\Big)`, p: 'El compresor real calienta más que el ideal: el salto se divide por el rendimiento.', i: 'Halla primero el salto ideal; después hazlo mayor.',
  x: [[t`T_2=T_1\big[1+\eta_c(y-1)\big]`, 'Compresor divide. Así saldría más frío que el ideal.'], [t`T_2=\frac{yT_1}{\eta_c}`, 'El rendimiento va con el salto, no con la temperatura entera.']],
  e: [[T1 * (1 + ec * (y - 1)), 'Has multiplicado por el rendimiento: en compresor se divide.'], [T1 * y, 'Esa es la ideal, 2s.']] });
const pT4 = (T3, y, et) => P('T4', 'Temperatura real a la salida de la turbina', 'T_4', 'K', T3 * (1 - et * (1 - 1 / y)), {
  tol: 0.004, f: t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, p: 'La turbina real aprovecha solo una parte del salto ideal: se multiplica.', i: t`Salto ideal: $T_3-T_3/y$. Quédate con la parte $\eta_t$.`,
  x: [[t`T_4=T_3\Big[1-\frac{1}{\eta_t}\Big(1-\frac1y\Big)\Big]`, 'Turbina multiplica. Así sacaría más que la ideal.'], [t`T_4=T_3\big[1-\eta_t(y-1)\big]`, t`El salto ideal es $T_3(1-1/y)$: la turbina parte de la temperatura alta.`]],
  e: [[T3 * (1 - (1 - 1 / y) / et), 'Has dividido por el rendimiento: en turbina se multiplica.'], [T3 / y, 'Esa es la ideal, 4s.']] });

const problemas = [
  {
    id: 'brayton-ideal', concepto: ['construccion', 'rend-ideal'], titulo: 'Brayton ideal punto a punto', nivel: 1, origen: 'Cuaderno T05, problema 1',
    receta: 'Receta 7A: ciclo Brayton ideal', reconoce: 'Turbina de gas sin rendimientos isentrópicos: compresor y turbina ideales.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1200, 1700, 50) : 1400, pi = r ? entre(r, 5, 14, 1) : 8, cp = CP / 1000;
      const y = pi ** K, T2 = T1 * y, T4 = T3 / y, wc = cp * (T2 - T1), wt = cp * (T3 - T4), w = wt - wc, qa = cp * (T3 - T2);
      return {
        enunciado: t`Un ciclo Brayton ideal de aire toma aire a ${n(T1)} K, tiene relación de compresión ${n(pi)} y temperatura de entrada a la turbina de ${n(T3)} K. Halla las temperaturas, el trabajo neto, el calor aportado y el rendimiento. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara')],
        pasos: [
          pY(pi),
          P('T2', 'Temperatura a la salida del compresor', 'T_2', 'K', T2, { tol: 0.004, f: t`T_2=y\,T_1`, p: 'Compresor isentrópico.', i: 'El aire se calienta al comprimirlo: multiplica.', x: [[t`T_2=\frac{T_1}{y}`, 'Al comprimir la temperatura sube.'], [t`T_2=\pi_cT_1`, 'La temperatura no crece como la presión.']], e: [[T1 / y, 'Has dividido: comprimir calienta.'], [T1 * pi, 'Falta el exponente.']] }),
          P('T4', 'Temperatura a la salida de la turbina', 'T_4', 'K', T4, { tol: 0.004, f: t`T_4=\frac{T_3}{y}`, p: 'Turbina isentrópica entre las mismas presiones.', i: 'El mismo número, pero ahora divide.', x: [[t`T_4=y\,T_3`, 'La turbina enfría el gas.'], [t`T_4=T_3-(T_2-T_1)`, 'Eso sería una turbina que solo mueve el compresor.']], e: [[T3 - (T2 - T1), 'Ese es el balance de un turborreactor. Aquí la turbina llega hasta la presión baja.']] }),
          P('w', 'Trabajo neto por kilo de aire', 'w', 'kJ/kg', w, { tol: 0.015, f: t`w=c_p\big[(T_3-T_4)-(T_2-T_1)\big]`, p: 'Turbina menos compresor.', i: 'Dos saltos de temperatura y una resta.', x: [[t`w=c_p\,(T_3-T_4)`, 'Falta pagar el compresor.'], [t`w=c_p\,(T_3-T_2)`, 'Ese es el calor aportado.']], e: [[wt, 'Ese es el trabajo de la turbina sin descontar el compresor.'], [qa, 'Ese es el calor aportado.']] }),
          P('qa', 'Calor aportado por kilo de aire', 'q_a', 'kJ/kg', qa, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_2)`, p: 'Calentamiento a presión constante y sin trabajo.', i: 'La cámara empieza donde acaba el compresor.', x: [[t`q_a=c_p\,(T_3-T_1)`, 'El compresor ya ha subido el aire hasta 2.'], [t`q_a=c_p\,(T_3-T_4)`, 'Ese es el trabajo de la turbina.']], e: [[cp * (T3 - T1), 'Has empezado en la temperatura ambiente.']] }),
          P('eta', 'Rendimiento del ciclo', t`\eta`, '-', w / qa, { tol: 0.015, f: t`\eta=\frac{w}{q_a}=1-\frac1y`, p: 'Los dos caminos tienen que dar lo mismo: buena comprobación.', i: 'Hazlo por el cociente y por la fórmula corta.', x: [[t`\eta=1-\frac{T_1}{T_3}`, 'Ese es Carnot.'], [t`\eta=\frac{w_t}{q_a}`, 'Hay que usar el trabajo neto.']], e: [[1 - T1 / T3, 'Ese es el rendimiento de Carnot.'], [wt / qa, 'Te has dejado el compresor.'], [1 / y, 'Eso es la parte que se pierde.']] }),
        ],
        cierre: t`El compresor se lleva ${n(100 * wc / wt, 3)} % de la turbina incluso siendo todo ideal. El calor cedido es $q_a-w=${nt(qa - w)}$ kJ/kg, que coincide con $c_p(T_4-T_1)$.`,
      };
    },
  },
  {
    id: 'brayton-real', concepto: ['ciclo-real', 'construccion'], titulo: 'Ciclo Brayton real', nivel: 2, origen: 'Práctica 4 (ciclo Brayton)',
    receta: 'Receta 7A: Brayton con rendimientos isentrópicos', reconoce: 'Turbina de gas con rendimiento de compresor y de turbina, sin regenerador.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1350, 1800, 50) : 1800, pi = r ? entre(r, 7, 18, 1) : 17, ec = r ? entre(r, 0.82, 0.9, 0.01) : 0.9, et = r ? entre(r, 0.85, 0.93, 0.01) : 0.92, cp = 1.004;
      const c = ciclo(T1, T3, pi, ec, et, cp), { y } = c;
      return {
        enunciado: t`Una turbina de gas aspira aire a ${n(T1)} K y 1 bar. La relación de compresión es ${n(pi)}, la temperatura de entrada a la turbina ${n(T3)} K, y los rendimientos isentrópicos son ${n(ec)} (compresor) y ${n(et)} (turbina). Halla las temperaturas, el trabajo neto, el calor aportado y el rendimiento. $c_p=1{,}004$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          pY(pi),
          P('T2s', 'Temperatura de salida del compresor ideal', 'T_{2s}', 'K', c.T2s, { tol: 0.004, f: t`T_{2s}=y\,T_1`, p: 'Compresión isentrópica desde el aire ambiente.', i: 'Comprimir calienta: multiplica.', x: [[t`T_{2s}=\frac{T_1}{y}`, 'Al comprimir la temperatura sube.'], [t`T_{2s}=\pi_cT_1`, 'Falta el exponente.']], e: [[T1 / y, 'Has dividido en vez de multiplicar.'], [T1 * pi, 'Has multiplicado por la relación de presiones.']] }),
          pT2(T1, y, ec),
          P('T4s', 'Temperatura de salida de la turbina ideal', 'T_{4s}', 'K', c.T4s, { tol: 0.004, f: t`T_{4s}=\frac{T_3}{y}`, p: 'Expansión isentrópica entre las mismas presiones.', i: 'El mismo número que en el compresor, dividiendo.', x: [[t`T_{4s}=y\,T_3`, 'La expansión enfría.'], [t`T_{4s}=T_3-(T_{2s}-T_1)`, 'Los saltos no son iguales: a más temperatura, más salto.']], e: [[T3 - (c.T2s - T1), 'Has restado el salto del compresor. En la isentrópica se divide.']] }),
          pT4(T3, y, et),
          P('w', 'Trabajo neto por kilo de aire', 'w', 'kJ/kg', c.w, { tol: 0.02, f: t`w=c_p\big[(T_3-T_4)-(T_2-T_1)\big]`, p: 'Con las temperaturas reales: la turbina paga el compresor.', i: 'Usa 2 y 4, no 2s y 4s.', x: [[t`w=c_p\big[(T_3-T_{4s})-(T_{2s}-T_1)\big]`, 'Ese es el neto del ciclo ideal.'], [t`w=c_p\,(T_3-T_4)`, 'Falta restar el compresor.']], e: [[c.wt, 'Ese es el trabajo de la turbina.'], [cp * ((T3 - c.T4s) - (c.T2s - T1)), 'Has usado las temperaturas ideales.']] }),
          P('qa', 'Calor aportado por kilo de aire', 'q_a', 'kJ/kg', c.qa, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_2)`, p: 'La cámara recibe el aire a la temperatura real del compresor.', i: 'De la salida real del compresor a la entrada de la turbina.', x: [[t`q_a=c_p\,(T_3-T_{2s})`, 'El aire sale del compresor a 2, no a 2s.'], [t`q_a=c_p\,(T_3-T_1)`, 'El compresor ya ha calentado el aire.']], e: [[cp * (T3 - c.T2s), 'Has partido de la salida ideal.'], [cp * (T3 - T1), 'Has partido de la temperatura ambiente.']] }),
          P('eta', 'Rendimiento del ciclo', t`\eta`, '-', c.eta, { tol: 0.01, f: t`\eta=\frac{w}{q_a}`, p: 'Neto entre calor. La fórmula corta ya no sirve.', i: 'Divide lo que ya tienes.', x: [[t`\eta=1-\frac1y`, 'Eso es el ideal.'], [t`\eta=\eta_c\eta_t\Big(1-\frac1y\Big)`, 'Los rendimientos no multiplican al del ciclo.']], e: [[1 - 1 / y, 'Ese es el rendimiento ideal.'], [c.wt / c.qa, 'Te has dejado el compresor.'], [ec * et * (1 - 1 / y), 'Los rendimientos isentrópicos no se multiplican por el del ciclo ideal.']] }),
        ],
        cierre: t`El ideal con la misma compresión daría ${n(1 - 1 / y, 3)}. El compresor se queda con ${n(100 * c.wc / c.wt, 3)} % de la turbina. Mira también $T_4-T_2=${nt(c.T4 - c.T2)}$ K: ${c.T4 > c.T2 + 15 ? 'hay calor que recuperar en el escape' : 'aquí no hay nada que regenerar'}.`,
      };
    },
  },
  {
    id: 'brayton-regenerado', concepto: ['regeneracion', 'ciclo-real'], titulo: 'Brayton real con regenerador', nivel: 2, origen: 'Práctica 4 (ciclo Brayton con regeneración)',
    receta: 'Receta 7B: Brayton con regenerador', reconoce: 'Aparece una eficacia de regenerador o «se aprovecha el calor de los gases de escape».',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1300, 1800, 50) : 1800, ec = r ? entre(r, 0.82, 0.9, 0.01) : 0.9, et = r ? entre(r, 0.85, 0.93, 0.01) : 0.92, er = r ? entre(r, 0.65, 0.9, 0.05) : 0.85, cp = 1.004;
      const pi = r ? entre(r, 4, Math.floor(0.55 * (T3 / T1) ** 1.75), 1) : 17;
      const c = ciclo(T1, T3, pi, ec, et, cp), { y, T2, T4 } = c, T2r = T2 + er * (T4 - T2), qa = cp * (T3 - T2r), eta = c.w / qa;
      return {
        enunciado: t`Una turbina de gas aspira aire a ${n(T1)} K. Relación de compresión ${n(pi)}, entrada a la turbina a ${n(T3)} K, rendimientos isentrópicos ${n(ec)} (compresor) y ${n(et)} (turbina). Un regenerador de eficacia ${n(er)} calienta el aire antes de la cámara con los gases de escape. Halla el calor aportado y el rendimiento. $c_p=1{,}004$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina'), d('\\varepsilon_R', er, '-', 'Eficacia del regenerador', 'placa|el costado del regenerador')],
        pasos: [
          pY(pi), pT2(T1, y, ec), pT4(T3, y, et),
          P('T2r', 'Temperatura del aire a la entrada de la cámara', 'T_{2r}', 'K', T2r, { tol: 0.005, f: t`T_{2r}=T_2+\varepsilon_R\,(T_4-T_2)`, p: 'La eficacia compara lo que sube el aire con lo máximo, que es llegar a la temperatura del escape.', i: t`Comprueba antes que $T_4>T_2$. Después avanza desde $T_2$.`, x: [[t`T_{2r}=T_4-\varepsilon_R\,(T_4-T_2)`, 'Eso es la salida de los gases, no la del aire.'], [t`T_{2r}=T_2+\varepsilon_R\,(T_3-T_2)`, 'El techo es el escape, 4, no la llama, 3.']], e: [[T4 - er * (T4 - T2), 'Esa es la temperatura con la que salen los gases.'], [T2 + er * (T3 - T2), t`Has usado $T_3$ como techo.`]] }),
          P('qa', 'Calor aportado por el combustible', 'q_a', 'kJ/kg', qa, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_{2r})`, p: 'El tramo de 2 a 2r lo pone el escape; el combustible, solo el resto.', i: 'La cámara empieza donde acaba el regenerador.', x: [[t`q_a=c_p\,(T_3-T_2)`, 'Ese es el calor sin regenerador.'], [t`q_a=c_p\,(T_3-T_4)`, 'Eso exige eficacia 1.']], e: [[c.qa, 'Ese es el calor sin regenerador.'], [cp * (T3 - T4), 'Has supuesto regeneración perfecta.']] }),
          P('eta', 'Rendimiento del ciclo regenerado', t`\eta`, '-', eta, { tol: 0.02, f: t`\eta=\frac{c_p\big[(T_3-T_4)-(T_2-T_1)\big]}{q_a}`, p: 'El trabajo neto es el mismo que sin regenerador.', i: 'Saca el neto con las temperaturas del compresor y de la turbina; el regenerador no lo toca.', x: [[t`\eta=1-\frac{T_1}{T_3}\,y`, 'Esa solo vale con todo ideal y eficacia 1.'], [t`\eta=\frac{c_p\big[(T_3-T_4)-(T_{2r}-T_1)\big]}{q_a}`, 'El compresor termina en 2. De 2 a 2r calienta el escape, no el eje.']], e: [[c.eta, 'Ese es el rendimiento sin regenerador.'], [1 - T1 / T3 * y, 'Esa fórmula es del ciclo regenerativo ideal.']] }),
        ],
        cierre: t`Sin regenerador el rendimiento sería ${n(c.eta, 3)}: el trabajo es el mismo, ${n(c.w)} kJ/kg, y se quema ${n(100 * (1 - qa / c.qa), 3)} % menos. Los gases salen a ${n(T4 - (T2r - T2))} K en vez de a ${n(T4)} K.`,
      };
    },
  },
  {
    id: 'brayton-fraccion', concepto: ['ciclo-real', 'regeneracion'], titulo: 'Cuánto se come el compresor y qué ahorra el regenerador', nivel: 2, origen: 'Te toca 2.5',
    receta: 'Receta 7A + 7B', reconoce: 'Piden la fracción de trabajo que consume el compresor y comparar con y sin regenerador.',
    gen(r) {
      const T1 = r ? entre(r, 280, 305, 5) : 290, T3 = r ? entre(r, 1250, 1500, 25) : 1300, ec = r ? entre(r, 0.82, 0.89, 0.01) : 0.85, et = r ? entre(r, 0.86, 0.92, 0.01) : 0.89, er = r ? entre(r, 0.65, 0.85, 0.05) : 0.75, cp = CP / 1000, pi = r ? entre(r, 5, 8, 0.5) : 10;
      const c = ciclo(T1, T3, pi, ec, et, cp), T2r = c.T2 + er * (c.T4 - c.T2), qr = cp * (T3 - T2r);
      return {
        enunciado: t`Una turbina de gas trabaja entre ${n(T1)} K y ${n(T3)} K con relación de compresión ${n(pi)}. Rendimientos isentrópicos: ${n(ec)} (compresor) y ${n(et)} (turbina). Halla qué fracción del trabajo de la turbina consume el compresor, el rendimiento, y el rendimiento si se añade un regenerador de eficacia ${n(er)}. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina'), d('\\varepsilon_R', er, '-', 'Eficacia del regenerador', 'placa|el costado del regenerador')],
        pasos: [
          pT2(T1, c.y, ec), pT4(T3, c.y, et),
          P('fr', 'Fracción del trabajo de la turbina que se lleva el compresor', t`\frac{w_c}{w_t}`, '-', c.wc / c.wt, { tol: 0.015, f: t`\frac{w_c}{w_t}=\frac{T_2-T_1}{T_3-T_4}`, p: t`Los dos trabajos son saltos de temperatura con el mismo $c_p$.`, i: 'Ni falta hace el calor específico.', x: [[t`\frac{w_c}{w_t}=\frac{T_2}{T_3}`, 'Son saltos, no temperaturas sueltas.'], [t`\frac{w_c}{w_t}=\frac{T_1}{T_4}`, 'Eso solo coincide en el ciclo ideal.']], e: [[c.wt / c.wc, 'Está invertida: el compresor no puede llevarse más de lo que da la turbina.'], [T1 / c.T4, t`$T_1/T_4$ vale en el ideal, no aquí.`]] }),
          P('eta', 'Rendimiento sin regenerador', t`\eta`, '-', c.eta, { tol: 0.02, f: t`\eta=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_2}`, p: 'Neto entre calor.', i: 'Lo que baja la turbina menos lo que sube el compresor.', x: [[t`\eta=1-\frac1y`, 'Ese es el ideal.'], [t`\eta=\frac{T_3-T_4}{T_3-T_2}`, 'Falta el compresor.']], e: [[1 - 1 / c.y, 'Ese es el rendimiento ideal.'], [c.wt / c.qa, 'Falta restar el compresor.']] }),
          P('T2r', 'Temperatura del aire al salir del regenerador', 'T_{2r}', 'K', T2r, { tol: 0.005, f: t`T_{2r}=T_2+\varepsilon_R\,(T_4-T_2)`, p: 'Una parte del camino entre el aire comprimido y el escape.', i: t`Cuánto hay entre $T_2$ y $T_4$, y qué parte recorres.`, x: [[t`T_{2r}=\varepsilon_RT_4`, 'La eficacia va con la diferencia.'], [t`T_{2r}=T_4-\varepsilon_R(T_4-T_2)`, 'Eso son los gases.']], e: [[er * c.T4, 'La eficacia va sobre la diferencia de temperaturas.'], [c.T4 - er * (c.T4 - c.T2), 'Esa es la salida de los gases.']] }),
          P('etar', 'Rendimiento con regenerador', t`\eta_r`, '-', c.w / qr, { tol: 0.02, f: t`\eta_r=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_{2r}}`, p: 'Mismo trabajo, menos calor.', i: 'Solo cambia el denominador.', x: [[t`\eta_r=\eta+\varepsilon_R\,(1-\eta)`, 'La eficacia no se suma al rendimiento.'], [t`\eta_r=\frac{\eta}{\varepsilon_R}`, 'La eficacia no divide al rendimiento.']], e: [[c.eta / er, 'Eso no tiene base: hay que rehacer el calor.'], [c.w / (cp * (T3 - c.T4)), 'Has supuesto eficacia 1.']] }),
        ],
        cierre: t`Trabajo neto ${n(c.w)} kJ/kg en los dos casos. El calor baja de ${n(c.qa)} a ${n(qr)} kJ/kg.`,
      };
    },
  },
  {
    id: 'eficacia-necesaria', concepto: 'regeneracion', titulo: '¿Cabe ese precalentamiento?', nivel: 2, origen: 'Cuaderno T05, problema 2',
    receta: 'Receta 7B al revés: eficacia que haría falta', reconoce: 'Dan la temperatura con la que se quiere entrar en la cámara y piden la eficacia o si es posible.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1300, 1600, 50) : 1400, pi = r ? entre(r, 5, 8, 0.5) : 8, ec = r ? entre(r, 0.8, 0.88, 0.01) : 0.82, et = r ? entre(r, 0.84, 0.9, 0.01) : 0.87, cp = CP / 1000;
      const c = ciclo(T1, T3, pi, ec, et, cp), Tq = r ? 5 * Math.round((c.T2 + entre(r, 0.45, 0.88, 0.01) * (c.T4 - c.T2)) / 5) : 750, eps = (Tq - c.T2) / (c.T4 - c.T2), qa = cp * (T3 - Tq);
      return {
        enunciado: t`Una turbina de gas aspira a ${n(T1)} K, comprime ${n(pi)} veces y llega a ${n(T3)} K en la turbina. Rendimientos isentrópicos ${n(ec)} (compresor) y ${n(et)} (turbina). Se quiere que el aire entre en la cámara a ${n(Tq)} K gracias a un regenerador. Halla la eficacia necesaria, di si es posible y calcula el rendimiento. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina'), d('T_{2r}', Tq, 'K', 'Temperatura deseada a la entrada de la cámara', 'termometro|la entrada de la cámara')],
        pasos: [
          pT2(T1, c.y, ec), pT4(T3, c.y, et),
          P('eps', 'Eficacia de regenerador necesaria', t`\varepsilon_R`, '-', eps, { tol: 0.03, f: t`\varepsilon_R=\frac{T_{2r}-T_2}{T_4-T_2}`, p: 'Lo que quieres subir entre lo máximo que podrías subir.', i: 'Si sale mayor que 1, lo que piden no existe.', x: [[t`\varepsilon_R=\frac{T_{2r}-T_2}{T_3-T_2}`, 'El foco caliente es el escape, no la llama.'], [t`\varepsilon_R=\frac{T_{2r}}{T_4}`, 'Son diferencias de temperatura.']], e: [[(Tq - c.T2) / (T3 - c.T2), t`Has usado $T_3$ como techo.`], [Tq / c.T4, 'Has dividido temperaturas en vez de diferencias.']] }),
          P('qa', 'Calor aportado', 'q_a', 'kJ/kg', qa, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_{2r})`, p: 'El combustible pone solo lo que falta desde la entrada de la cámara.', i: 'Desde la temperatura con la que entra en la cámara.', x: [[t`q_a=c_p\,(T_3-T_2)`, 'Sin contar el regenerador.'], [t`q_a=c_p\,(T_{2r}-T_2)`, 'Ese es el calor que recupera el regenerador.']], e: [[c.qa, 'Ese es el calor sin regenerador.']] }),
          P('eta', 'Rendimiento con ese regenerador', t`\eta`, '-', c.w / qa, { tol: 0.02, f: t`\eta=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_{2r}}`, p: 'El trabajo neto no se entera del regenerador.', i: 'Trabajo de siempre, calor nuevo.', x: [[t`\eta=\frac{(T_3-T_4)-(T_2-T_1)}{T_3-T_2}`, 'Ese es el rendimiento sin regenerar.'], [t`\eta=1-\frac1y`, 'Eso es el ciclo simple ideal.']], e: [[c.eta, 'Ese es el rendimiento sin regenerador.']] }),
        ],
        cierre: t`El techo es el escape, ${n(c.T4)} K. Pedir ${n(5 * Math.round((c.T4 + 45) / 5))} K exigiría una eficacia de ${n((5 * Math.round((c.T4 + 45) / 5) - c.T2) / (c.T4 - c.T2), 3)}: imposible.`,
      };
    },
  },
  {
    id: 'brayton-max-trabajo', concepto: ['porque-maximo', 'max-ideal'], titulo: 'La compresión que más trabajo da', nivel: 2, origen: 'Práctica 4 (optimización)',
    receta: 'Receta 7C: máximo de trabajo específico', reconoce: t`Piden la $\pi_c$ óptima en trabajo con $T_1$ y $T_3$ fijas.`,
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1200, 1800, 50) : 1800, ec = r ? entre(r, 0.82, 0.9, 0.01) : 0.9, et = r ? entre(r, 0.85, 0.93, 0.01) : 0.92, cp = 1.004;
      const y = Math.sqrt(ec * et * T3 / T1), pi = y ** 3.5, c = ciclo(T1, T3, pi, ec, et, cp), yi = Math.sqrt(T3 / T1);
      return {
        enunciado: t`Un motor de turbina aspira a ${n(T1)} K y no puede pasar de ${n(T3)} K a la entrada de la turbina. Rendimientos isentrópicos: ${n(ec)} (compresor) y ${n(et)} (turbina). Halla la relación de compresión que da el máximo trabajo por kilo, ese trabajo y el rendimiento en ese punto. $c_p=1{,}004$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('T_3', T3, 'K', 'Temperatura máxima en la turbina', 'placa|la raíz de los álabes'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          P('y', 'Cociente de temperaturas isentrópico en el óptimo', 'y', '-', y, { tol: 0.006, f: t`y=\sqrt{\eta_c\,\eta_t\,\frac{T_3}{T_1}}`, p: t`De $dw/dy=0$: $\eta_tT_3/y^2=T_1/\eta_c$.`, i: t`Escribe $w(y)$ y deriva. Los rendimientos no se van.`, x: [[t`y=\sqrt{\frac{T_3}{T_1}}`, 'Eso es con máquinas ideales.'], [t`y=\sqrt{\frac{T_3}{\eta_c\eta_tT_1}}`, 'Con pérdidas conviene comprimir menos, no más.']], e: [[yi, 'Has olvidado los rendimientos.'], [ec * et * T3 / T1, 'Falta la raíz.'], [Math.sqrt(T3 / T1 / ec / et), 'Los rendimientos multiplican, no dividen.']] }),
          P('pi', 'Relación de compresión óptima', t`\pi_c`, '-', pi, { tol: 0.02, f: t`\pi_c=y^{\gamma/(\gamma-1)}`, p: 'Se deshace el cambio de variable.', i: 'De temperaturas a presiones el exponente es 3,5.', x: [[t`\pi_c=y^{(\gamma-1)/\gamma}`, 'Exponente invertido.'], [t`\pi_c=y^{2}`, 'Eso solo es el cociente de temperaturas corregido.']], e: [[y ** K, 'Has invertido el exponente.'], [yi ** 3.5, 'Esa es la óptima del ciclo ideal.']] }),
          P('T2', 'Temperatura real a la salida del compresor', 'T_2', 'K', c.T2, { tol: 0.006, f: t`T_2=T_1\Big(1+\frac{y-1}{\eta_c}\Big)`, p: 'Ciclo real normal y corriente, ya con la compresión elegida.', i: 'Compresor divide.', x: [[t`T_2=\sqrt{T_1T_3}`, 'Eso es el óptimo ideal.'], [t`T_2=T_1\big[1+\eta_c(y-1)\big]`, 'Compresor divide.']], e: [[Math.sqrt(T1 * T3), 'Esa es la del óptimo ideal.'], [T1 * (1 + ec * (y - 1)), 'Has multiplicado por el rendimiento.']] }),
          P('T4', 'Temperatura real a la salida de la turbina', 'T_4', 'K', c.T4, { tol: 0.006, f: t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, p: 'Turbina real con la misma $y$.', i: 'Turbina multiplica.', x: [[t`T_4=T_2`, 'La igualdad de temperaturas es del óptimo ideal. En el real 4 queda más caliente.'], [t`T_4=\frac{T_3}{y}`, 'Esa es la ideal.']], e: [[T3 / y, 'Esa es la ideal, 4s.'], [c.T2, t`$T_2=T_4$ solo en el ciclo ideal.`]] }),
          P('w', 'Trabajo neto máximo', 'w', 'kJ/kg', c.w, { tol: 0.02, f: t`w=c_p\big[(T_3-T_4)-(T_2-T_1)\big]`, p: t`También sale de $\frac{c_pT_1}{\eta_c}(y-1)^2$: compruébalo.`, i: 'Dos saltos y una resta.', x: [[t`w=c_p\big(\sqrt{T_3}-\sqrt{T_1}\big)^2`, 'Ese es el máximo ideal.'], [t`w=c_p\,(T_3-T_4)`, 'Falta el compresor.']], e: [[cp * (Math.sqrt(T3) - Math.sqrt(T1)) ** 2, 'Ese es el trabajo máximo ideal.'], [c.wt, 'Falta restar el compresor.']] }),
          P('eta', 'Rendimiento en ese punto', t`\eta`, '-', c.eta, { tol: 0.02, f: t`\eta=\frac{w}{c_p\,(T_3-T_2)}`, p: 'No es el máximo: el rendimiento aún crecería comprimiendo más.', i: 'Calor desde la salida del compresor.', x: [[t`\eta=1-\sqrt{\frac{T_1}{T_3}}`, 'Eso es en el óptimo ideal.'], [t`\eta=1-\frac1y`, 'Eso es con máquinas ideales.']], e: [[1 - 1 / yi, 'Ese es el del óptimo ideal.'], [1 - 1 / y, 'Esa fórmula es del ciclo ideal.']] }),
        ],
        cierre: t`Con máquinas ideales la óptima sería ${n(yi ** 3.5, 3)}: las pérdidas la bajan a ${n(pi, 3)}. En este punto $T_4-T_2=${nt(c.T4 - c.T2, 3)}$ K, así que queda margen para regenerar.`,
      };
    },
  },
  {
    id: 'limite-regeneracion', concepto: ['limite-regen', 'max-ideal'], titulo: 'Hasta dónde se puede regenerar', nivel: 2, origen: 'P2 enero 2024, cuestión 1',
    receta: 'Receta 7D: límite de regeneración', reconoce: t`«¿Para qué relaciones de compresión es posible regenerar?», con $T_1$ y $T_3$ dadas.`,
    gen(r) {
      const T1 = r ? entre(r, 280, 320, 5) : 300, T3 = r ? entre(r, 1000, 1800, 50) : 1200, q = T3 / T1, y = Math.sqrt(q), pi = q ** 1.75, cp = CP / 1000;
      return {
        enunciado: t`Un Brayton con compresor y turbina ideales trabaja entre ${n(T1)} K y ${n(T3)} K. ¿Hasta qué relación de compresión es posible regenerar? Halla también la temperatura en ese límite y el trabajo neto del ciclo. $\gamma=1{,}4$, $c_p=1{,}0045$ kJ/(kg K).`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara')],
        pasos: [
          P('y', 'Cociente de temperaturas isentrópico en el límite', 'y', '-', y, { tol: 0.005, f: t`T_1y=\frac{T_3}{y}\;\Rightarrow\;y=\sqrt{\frac{T_3}{T_1}}`, p: t`En el límite el aire comprimido y el escape están a la misma temperatura, $T_2=T_4$.`, i: t`Escribe $T_2$ y $T_4$ con $y$ e iguálalas.`, x: [[t`y=\frac{T_3}{T_1}`, t`Eso es $T_2=T_3$: no cabría ni calor en la cámara.`], [t`y=\sqrt{\frac{T_1}{T_3}}`, 'Invertido: sería menor que 1.']], e: [[q, 'Falta la raíz: la $y$ aparece en las dos temperaturas.'], [1 / y, 'Está al revés.']] }),
          P('pi', 'Relación de compresión límite', t`\pi_{lim}`, '-', pi, { tol: 0.015, f: t`\pi_{lim}=y^{\gamma/(\gamma-1)}=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{2(\gamma-1)}}`, p: 'De temperaturas a presiones. Se regenera por debajo de este valor.', i: 'Exponente 3,5 sobre la $y$, o 1,75 sobre el cociente de temperaturas.', x: [[t`\pi_{lim}=y^{(\gamma-1)/\gamma}`, 'Exponente invertido.'], [t`\pi_{lim}=\Big(\frac{T_3}{T_1}\Big)^{\frac{\gamma}{\gamma-1}}`, 'Falta el 2 del denominador.']], e: [[y ** K, 'Has invertido el exponente.'], [q ** 3.5, 'Te has saltado la raíz.']] }),
          P('T24', 'Temperatura común del aire comprimido y del escape', 'T_2=T_4', 'K', y * T1, { tol: 0.005, f: t`T_2=T_4=\sqrt{T_1T_3}`, p: t`$yT_1$, o $T_3/y$: tienen que salir iguales.`, i: 'Hazlo por los dos lados y mira si coincide.', x: [[t`T_2=T_4=\frac{T_1+T_3}{2}`, 'Es la media geométrica.'], [t`T_2=T_4=T_3-T_1`, 'No sale de ninguna isentrópica.']], e: [[(T1 + T3) / 2, 'Esa es la media aritmética.']] }),
          P('w', 'Trabajo neto en ese punto', 'w', 'kJ/kg', cp * (T3 - 2 * y * T1 + T1), { tol: 0.015, f: t`w=c_p\,(T_3-T_4-T_2+T_1)`, p: t`En el ciclo ideal, este límite es también el punto de máximo trabajo.`, i: 'Turbina menos compresor, con la temperatura común en medio.', x: [[t`w=c_p\,(T_3-T_4)`, 'Falta el compresor.'], [t`w=c_p\,(T_3-T_1)`, t`Faltan las dos temperaturas intermedias.`]], e: [[cp * (T3 - y * T1), 'Falta restar el compresor.'], [cp * (T3 - T1), 'Te has dejado las temperaturas intermedias.']] }),
        ],
        cierre: t`Se puede regenerar con $\pi_c<${nt(pi, 3)}$. Prueba a los dos lados: con $\pi_c=${nt(pi / 2, 3)}$, $T_2=${nt(T1 * (pi / 2) ** K, 3)}$ y $T_4=${nt(T3 / (pi / 2) ** K, 3)}$ K; con el doble del límite se han cruzado.`,
      };
    },
  },
  {
    id: 'limite-regeneracion-real', concepto: ['limite-regen', 'porque-maximo'], titulo: 'Límite de regeneración con máquinas reales', nivel: 3, origen: 'Teoría 2.9 con los datos de la práctica 4',
    receta: 'Receta 7D con rendimientos: ecuación de segundo grado', reconoce: 'Piden el límite de regeneración y dan rendimientos isentrópicos.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1200, 1800, 50) : 1800, ec = r ? entre(r, 0.82, 0.9, 0.01) : 0.9, et = r ? entre(r, 0.85, 0.93, 0.01) : 0.92;
      const a = T1 / ec, b = T1 * (1 - 1 / ec) - T3 * (1 - et), c0 = -et * T3, y = (-b + Math.sqrt(b * b - 4 * a * c0)) / (2 * a), pi = y ** 3.5, T2 = T1 * (1 + (y - 1) / ec);
      return {
        enunciado: t`Una turbina de gas trabaja entre ${n(T1)} K y ${n(T3)} K con rendimientos isentrópicos ${n(ec)} (compresor) y ${n(et)} (turbina). Halla la relación de compresión a partir de la cual ya no tiene sentido regenerar. $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la toma de aire'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          P('a', t`Coeficiente de $y^2$`, 'a', 'K', a, { tol: 0.004, f: t`a=\frac{T_1}{\eta_c}`, p: t`De $T_2=T_4$ multiplicada por $y$: es lo que acompaña a $y$ en la salida del compresor.`, i: t`Iguala $T_2$ y $T_4$ reales, multiplica por $y$ y ordena.`, x: [[t`a=\eta_cT_1`, 'En compresor se divide.'], [t`a=T_1`, 'Eso es con compresor ideal.']], e: [[ec * T1, 'El rendimiento del compresor divide.']] }),
          P('b', t`Coeficiente de $y$, con su signo`, 'b', 'K', b, { tol: 0.03, f: t`b=T_1\Big(1-\frac{1}{\eta_c}\Big)-T_3\,(1-\eta_t)`, p: 'Es negativo: cada máquina aporta sus pérdidas. En el ideal vale cero.', i: 'Los dos sumandos salen negativos.', x: [[t`b=T_1\Big(1-\frac{1}{\eta_c}\Big)+T_3\,(1-\eta_t)`, 'La turbina está en el otro miembro: pasa restando.'], [t`b=-\eta_tT_3`, 'Ese es el término independiente.']], e: [[-b, 'Es negativo.'], [T1 * (1 - 1 / ec) + T3 * (1 - et), 'El término de la turbina pasa restando.']] }),
          P('y', t`Raíz positiva`, 'y', '-', y, { tol: 0.006, f: t`y=\frac{-b+\sqrt{b^2+4a\,\eta_tT_3}}{2a}`, p: 'El término independiente es negativo, así que solo hay una raíz positiva.', i: t`Cuidado: $-4ac$ con $c$ negativo suma.`, x: [[t`y=\frac{b+\sqrt{b^2+4a\,\eta_tT_3}}{2a}`, t`Es $-b$, y $b$ ya era negativo.`], [t`y=\sqrt{\frac{\eta_tT_3}{a}}`, 'Has tirado el término en $y$. Eso es el trabajo máximo, no el límite.']], e: [[Math.sqrt(T3 / T1), 'Esa es la del ciclo ideal.'], [Math.sqrt(ec * et * T3 / T1), 'Ese es el punto de trabajo máximo.'], [(b + Math.sqrt(b * b - 4 * a * c0)) / (2 * a), 'Revisa el signo de b.']] }),
          P('pi', 'Relación de compresión límite', t`\pi_{lim}`, '-', pi, { tol: 0.025, f: t`\pi_{lim}=y^{\gamma/(\gamma-1)}`, p: 'De temperaturas a presiones.', i: 'Exponente 3,5.', x: [[t`\pi_{lim}=y^{(\gamma-1)/\gamma}`, 'Exponente invertido.'], [t`\pi_{lim}=y^{\gamma-1}`, 'Ese exponente es para volúmenes.']], e: [[y ** K, 'Has invertido el exponente.']] }),
          P('T2', 'Temperatura común en el límite', 'T_2=T_4', 'K', T2, { tol: 0.006, f: t`T_2=T_1\Big(1+\frac{y-1}{\eta_c}\Big)`, p: 'Sirve de prueba: con la fórmula de la turbina tiene que salir lo mismo.', i: 'Calcula también la de la turbina y compara.', x: [[t`T_2=\sqrt{T_1T_3}`, 'Eso es en el ideal.'], [t`T_2=yT_1`, 'Esa es la salida ideal del compresor.']], e: [[y * T1, 'Esa es la 2s.'], [Math.sqrt(T1 * T3), 'Esa es la del ciclo ideal.']] }),
        ],
        cierre: t`El ideal daría ${n((T3 / T1) ** 1.75, 3)}. El trabajo máximo está en ${n((ec * et * T3 / T1) ** 1.75, 3)}, por debajo del límite: a máxima potencia se puede regenerar.`,
      };
    },
  },
  {
    id: 'brayton-etapas', concepto: ['etapas', 'presion-intermedia', 'regeneracion'], titulo: 'Dos etapas, recalentamiento y regenerador', nivel: 3, origen: 'Teoría 2.12 y 2.13',
    receta: 'Receta 7E: ciclo compuesto', reconoce: 'Aparecen enfriador intermedio, segunda cámara o presión intermedia por determinar.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1200, 1500, 50) : 1300, p1 = 1, p2 = r ? entre(r, 6, 16, 1) : 9, ec = r ? entre(r, 0.8, 0.88, 0.01) : 0.84, et = r ? entre(r, 0.85, 0.91, 0.01) : 0.88, er = r ? entre(r, 0.7, 0.85, 0.05) : 0.8, cp = CP / 1000;
      const pm = Math.sqrt(p1 * p2), y = (p2 / p1) ** (K / 2), T2 = T1 * (1 + (y - 1) / ec), T4 = T3 * (1 - et * (1 - 1 / y)), w = 2 * cp * (T3 - T4 - T2 + T1), T2r = T2 + er * (T4 - T2), q1 = cp * (T3 - T2r), q2 = cp * (T3 - T4), qa = q1 + q2, s = ciclo(T1, T3, p2 / p1, ec, et, cp);
      return {
        enunciado: t`Una planta comprime aire de 1 a ${n(p2)} bar en dos etapas iguales, con enfriamiento intermedio hasta los ${n(T1)} K de entrada, y lo expande en dos etapas con recalentamiento hasta los ${n(T3)} K de entrada a la turbina. Rendimientos ${n(ec)} (compresores) y ${n(et)} (turbinas). Un regenerador de eficacia ${n(er)} aprovecha el escape. Las presiones intermedias son las óptimas. Halla el trabajo neto y el rendimiento. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura de entrada a cada compresor', 'termometro|la toma de aire'), d('T_3', T3, 'K', 'Temperatura de entrada a cada turbina', 'termometro|la salida de cada cámara'), d('p_1', p1, 'bar', 'Presión baja', 'manometro|la toma de aire'), d('p_2', p2, 'bar', 'Presión alta', 'manometro|la primera cámara'), d('\\eta_c', ec, '-', 'Rendimiento de los compresores', 'placa|la carcasa de los compresores'), d('\\eta_t', et, '-', 'Rendimiento de las turbinas', 'placa|la carcasa de las turbinas'), d('\\varepsilon_R', er, '-', 'Eficacia del regenerador', 'placa|el costado del regenerador')],
        pasos: [
          P('pm', 'Presión intermedia óptima', 'p_m', 'bar', pm, { tol: 0.01, f: t`p_m=\sqrt{p_1p_2}`, p: 'Mismo rendimiento y vuelta a la temperatura inicial: cada etapa multiplica por lo mismo.', i: 'Reparte multiplicando, no sumando.', x: [[t`p_m=\frac{p_1+p_2}{2}`, 'La media aritmética sobrecarga la primera etapa.'], [t`p_m=\frac{p_2}{2}`, 'El reparto es por raíz, no por mitad.']], e: [[(p1 + p2) / 2, 'Esa es la media aritmética.'], [p2 / 2, 'No es la mitad: es la raíz del producto.']] }),
          P('y', 'Cociente de temperaturas isentrópico de una etapa', 'y', '-', y, { tol: 0.004, f: t`y=\Big(\frac{p_m}{p_1}\Big)^{(\gamma-1)/\gamma}`, p: 'Las cuatro máquinas comparten la relación de presiones, así que comparten $y$.', i: 'La relación de una etapa, no la total.', x: [[t`y=\Big(\frac{p_2}{p_1}\Big)^{(\gamma-1)/\gamma}`, 'Esa es la relación total.'], [t`y=\Big(\frac{p_m}{p_1}\Big)^{\gamma/(\gamma-1)}`, 'Exponente invertido.']], e: [[y * y, 'Has usado la relación total de presiones.']] }),
          P('T2', 'Temperatura a la salida de cada compresor', 'T_2', 'K', T2, { tol: 0.004, f: t`T_2=T_1\Big(1+\frac{y-1}{\eta_c}\Big)`, p: 'Los dos arrancan a la misma temperatura y suben lo mismo.', i: 'Con hacer uno basta.', x: [[t`T_2=T_1\big[1+\eta_c(y-1)\big]`, 'Compresor divide.'], [t`T_2=T_1\Big(1+\frac{y^2-1}{\eta_c}\Big)`, 'Esa es una sola etapa hasta arriba.']], e: [[T1 * (1 + ec * (y - 1)), 'Has multiplicado por el rendimiento.'], [s.T2, 'Esa es la de una compresión de un tirón.']] }),
          P('T4', 'Temperatura a la salida de cada turbina', 'T_4', 'K', T4, { tol: 0.004, f: t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, p: 'Las dos entran a la temperatura máxima gracias al recalentamiento.', i: 'Turbina multiplica.', x: [[t`T_4=T_3\Big[1-\eta_t\Big(1-\frac{1}{y^2}\Big)\Big]`, 'Esa es una sola turbina hasta abajo.'], [t`T_4=\frac{T_3}{y}`, 'Esa es la ideal.']], e: [[s.T4, 'Esa es la de una sola turbina.'], [T3 / y, 'Esa es la ideal.']] }),
          P('w', 'Trabajo neto de la planta', 'w', 'kJ/kg', w, { tol: 0.02, f: t`w=2c_p\big[(T_3-T_4)-(T_2-T_1)\big]`, p: 'Dos turbinas iguales menos dos compresores iguales.', i: 'Hay dos de cada.', x: [[t`w=c_p\big[(T_3-T_4)-(T_2-T_1)\big]`, 'Solo has contado una pareja.'], [t`w=c_p\big[2(T_3-T_4)-(T_2-T_1)\big]`, 'Falta un compresor.']], e: [[w / 2, 'Has contado una sola pareja de máquinas.'], [2 * cp * (T3 - T4), 'Faltan los compresores.']] }),
          P('T2r', 'Temperatura del aire al salir del regenerador', 'T_{2r}', 'K', T2r, { tol: 0.005, f: t`T_{2r}=T_2+\varepsilon_R\,(T_4-T_2)`, p: 'El escape de la segunda turbina calienta el aire del segundo compresor.', i: 'Una parte del camino hasta el escape.', x: [[t`T_{2r}=T_4-\varepsilon_R\,(T_4-T_2)`, 'Eso son los gases.'], [t`T_{2r}=T_2+\varepsilon_R\,(T_3-T_2)`, 'El techo es el escape.']], e: [[T4 - er * (T4 - T2), 'Esa es la salida de los gases.']] }),
          P('qa', 'Calor aportado en total', 'q_a', 'kJ/kg', qa, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_{2r})+c_p\,(T_3-T_4)`, p: 'Hay dos cámaras: la principal y la de recalentamiento.', i: 'Segundo calor: de la salida de la primera turbina otra vez al máximo.', x: [[t`q_a=c_p\,(T_3-T_{2r})`, 'Falta la segunda cámara.'], [t`q_a=2c_p\,(T_3-T_{2r})`, 'La segunda cámara recibe el gas a la temperatura 4, no a la 2r.']], e: [[q1, 'Falta el recalentamiento.'], [2 * q1, 'La segunda cámara parte de la salida de la turbina.']] }),
          P('eta', 'Rendimiento de la planta', t`\eta`, '-', w / qa, { tol: 0.02, f: t`\eta=\frac{w}{q_a}`, p: 'Neto total entre calor total.', i: 'Si te sale más de 0,7, te falta una cámara.', x: [[t`\eta=\frac{w}{c_p\,(T_3-T_{2r})}`, 'Falta el recalentamiento en el denominador.'], [t`\eta=1-\frac{1}{y^2}`, 'Eso es un ciclo simple ideal.']], e: [[w / q1, 'Falta el calor del recalentamiento.'], [s.eta, 'Ese es el del ciclo simple.']] }),
        ],
        cierre: t`El ciclo simple entre los mismos extremos da ${n(s.w)} kJ/kg y ${n(s.eta, 3)}. Aquí suben las dos cosas porque hay regenerador: la compresión en dos etapas deja el aire fresco y el recalentamiento deja el escape caliente.`,
      };
    },
  },
  {
    id: 'presion-intermedia-dos', concepto: ['presion-intermedia', 'etapas'], titulo: 'Comprimir de un tirón o con descanso', nivel: 2, origen: 'Teoría 2.13 y Te toca 2.7',
    receta: 'Compresión en etapas con enfriamiento', reconoce: 'Dos presiones, un enfriador intermedio y la pregunta de cuánto se ahorra.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, p1 = r ? entre(r, 0.9, 1.1, 0.05) : 1, p2 = r ? entre(r, 8, 30, 1) : 16, ec = r ? entre(r, 0.78, 0.88, 0.01) : 0.85, cp = CP / 1000, pi = p2 / p1;
      const pm = Math.sqrt(p1 * p2), T2 = T1 * (1 + (pi ** (K / 2) - 1) / ec), w2 = 2 * cp * (T2 - T1), w1 = cp * T1 * (pi ** K - 1) / ec;
      return {
        enunciado: t`Hay que llevar aire de ${n(p1)} bar y ${n(T1)} K hasta ${n(p2)} bar con compresores de rendimiento isentrópico ${n(ec)}. Compara hacerlo en una etapa con hacerlo en dos, con la presión intermedia óptima y enfriando entre medias hasta la temperatura inicial. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('p_1', p1, 'bar', 'Presión de aspiración', 'manometro|la toma de aire'), d('T_1', T1, 'K', 'Temperatura de aspiración', 'termometro|la toma de aire'), d('p_2', p2, 'bar', 'Presión final', 'manometro|el depósito'), d('\\eta_c', ec, '-', 'Rendimiento de los compresores', 'placa|la carcasa de los compresores')],
        pasos: [
          P('pm', 'Presión a la que conviene parar a enfriar', 'p_m', 'bar', pm, { tol: 0.01, f: t`p_m=\sqrt{p_1p_2}`, p: 'Iguala las relaciones de compresión y con ellas los dos trabajos.', i: 'El mismo «cuántas veces» en las dos etapas.', x: [[t`p_m=\frac{p_1+p_2}{2}`, 'Media aritmética: la primera etapa haría casi todo.'], [t`p_m=\sqrt{\frac{p_2}{p_1}}`, 'Eso es la relación de cada etapa, no la presión.']], e: [[(p1 + p2) / 2, 'Esa es la media aritmética.']] }),
          P('T2', 'Temperatura a la salida de cada etapa', 'T_{2m}', 'K', T2, { tol: 0.005, f: t`T_{2m}=T_1\Big[1+\frac{(p_m/p_1)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, p: 'Las dos etapas arrancan igual y suben igual.', i: 'Solo la relación de una etapa.', x: [[t`T_{2m}=T_1\Big[1+\frac{(p_2/p_1)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, 'Esa es la de una sola etapa.'], [t`T_{2m}=T_1\Big[1+\eta_c\Big((p_m/p_1)^{(\gamma-1)/\gamma}-1\Big)\Big]`, 'Compresor divide.']], e: [[T1 + w1 / cp, 'Esa es la salida si comprimes de un tirón.'], [T1 * (1 + ec * (pi ** (K / 2) - 1)), 'Has multiplicado por el rendimiento.']] }),
          P('w2', 'Trabajo consumido en dos etapas', '|w|_2', 'kJ/kg', w2, { tol: 0.02, f: t`|w|_2=2c_p\,(T_{2m}-T_1)`, p: 'Dos trabajos iguales. El enfriador no consume trabajo de eje.', i: 'Una etapa, por dos.', x: [[t`|w|_2=c_p\,(T_{2m}-T_1)`, 'Solo una etapa.'], [t`|w|_2=c_p\,(T_2-T_1)`, 'El enfriador ha devuelto el aire abajo: no puedes medir solo entre extremos.']], e: [[w2 / 2, 'Solo has contado una etapa.']] }),
          P('w1', 'Trabajo consumido en una sola etapa', '|w|_1', 'kJ/kg', w1, { tol: 0.02, f: t`|w|_1=\frac{c_pT_1}{\eta_c}\Big[\Big(\frac{p_2}{p_1}\Big)^{(\gamma-1)/\gamma}-1\Big]`, p: 'La referencia para saber qué se ahorra.', i: 'Toda la relación de presiones de una vez.', x: [[t`|w|_1=\eta_cc_pT_1\Big[\Big(\frac{p_2}{p_1}\Big)^{(\gamma-1)/\gamma}-1\Big]`, 'El rendimiento del compresor divide.'], [t`|w|_1=RT_1\ln\frac{p_2}{p_1}`, 'Eso es la isoterma ideal.']], e: [[w1 * ec * ec, 'Has multiplicado por el rendimiento.'], [w1 * ec, 'Falta el rendimiento.'], [R / 1000 * T1 * Math.log(pi), 'Esa es la compresión isoterma.']] }),
          P('ah', 'Ahorro respecto a una etapa', 'a', '%', 100 * (1 - w2 / w1), { tol: 0.06, f: t`a=1-\frac{|w|_2}{|w|_1}`, p: 'Lo que dejas de gastar entre lo que gastabas.', i: 'En tanto por ciento.', x: [[t`a=\frac{|w|_1}{|w|_2}-1`, 'Esa referencia es la de dos etapas: el ahorro se mide sobre lo que gastabas.'], [t`a=\frac{|w|_2}{|w|_1}`, 'Eso es lo que sigues gastando.']], e: [[100 * w2 / w1, 'Eso es lo que sigues gastando, no el ahorro.']] }),
        ],
        cierre: t`Con infinitas etapas ideales se llegaría a la isoterma, ${n(R / 1000 * T1 * Math.log(pi))} kJ/kg. Cada etapa añadida ahorra menos que la anterior.`,
      };
    },
  },
  {
    id: 'isoterma-adiabatica', concepto: 'vdp', titulo: 'Comprimir frío o comprimir forrado', nivel: 1, origen: 'Te toca 2.6',
    receta: t`Trabajo de eje con $-\int v\,dp$`, reconoce: 'Comparan una compresión isoterma con otra adiabática, las dos reversibles.',
    gen(r) {
      const T1 = r ? entre(r, 280, 320, 5) : 300, p1 = 1, p2 = r ? entre(r, 4, 15, 0.5) : 8, Rk = R / 1000, cp = CP / 1000, wi = Rk * T1 * Math.log(p2), T2 = T1 * p2 ** K, wa = cp * (T2 - T1), vw = 0.001 * (p2 - p1) * 100;
      return {
        enunciado: t`Se comprime aire de forma reversible de ${n(p1)} a ${n(p2)} bar partiendo de ${n(T1)} K. Halla el trabajo por kilo si la compresión es isoterma y si es adiabática, y el ahorro. Compáralo con bombear agua (1 L/kg) entre las mismas presiones. $R=0{,}287$ y $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura inicial', 'termometro|la toma de aire'), d('p_1', p1, 'bar', 'Presión inicial', 'manometro|la toma de aire'), d('p_2', p2, 'bar', 'Presión final', 'manometro|el calderín')],
        pasos: [
          P('wi', 'Trabajo de la compresión isoterma', '|w|_{iso}', 'kJ/kg', wi, { tol: 0.01, f: t`|w|_{iso}=RT_1\ln\frac{p_2}{p_1}`, p: t`$\int v\,dp$ con $v=RT_1/p$.`, i: 'Logaritmo neperiano.', x: [[t`|w|_{iso}=c_p\,(T_2-T_1)`, 'En una isoterma no cambia la temperatura: daría cero.'], [t`|w|_{iso}=RT_1\Big(\frac{p_2}{p_1}-1\Big)`, t`El volumen no es constante mientras comprimes.`]], e: [[Rk * T1 * Math.log10(p2), 'Has usado el logaritmo decimal.'], [cp * T1 * Math.log(p2), t`Es $R$, no $c_p$.`]] }),
          P('T2', 'Temperatura final de la compresión adiabática', 'T_2', 'K', T2, { tol: 0.004, f: t`T_2=T_1\Big(\frac{p_2}{p_1}\Big)^{(\gamma-1)/\gamma}`, p: 'Adiabática reversible.', i: 'Exponente 0,2857.', x: [[t`T_2=T_1\frac{p_2}{p_1}`, 'Eso es a volumen constante.'], [t`T_2=T_1\Big(\frac{p_2}{p_1}\Big)^{\gamma-1}`, 'Ese exponente es para volúmenes.']], e: [[T1 * p2 ** 0.4, t`Has usado $\gamma-1$ como exponente.`]] }),
          P('wa', 'Trabajo de la compresión adiabática', '|w|_{ad}', 'kJ/kg', wa, { tol: 0.015, f: t`|w|_{ad}=c_p\,(T_2-T_1)`, p: t`Sin calor, todo va a la entalpía. $\int v\,dp$ da lo mismo.`, i: 'Máquina con flujo: entalpía.', x: [[t`|w|_{ad}=c_v\,(T_2-T_1)`, 'Eso sería un cilindro cerrado.'], [t`|w|_{ad}=c_pT_1\ln\frac{p_2}{p_1}`, 'El logaritmo es de la isoterma, y con $R$.']], e: [[wa / 1.4, t`Has usado $c_v$: es una máquina con flujo.`]] }),
          P('ah', 'Ahorro de la isoterma sobre la adiabática', 'a', '%', 100 * (1 - wi / wa), { tol: 0.05, f: t`a=1-\frac{|w|_{iso}}{|w|_{ad}}`, p: 'El aire frío ocupa menos en cada escalón de presión.', i: 'Respecto a lo que gastaba la adiabática.', x: [[t`a=\frac{|w|_{ad}}{|w|_{iso}}-1`, 'La referencia es la adiabática, que es la que quieres mejorar.'], [t`a=\frac{|w|_{iso}}{|w|_{ad}}`, 'Eso es lo que sigues gastando.']], e: [[100 * wi / wa, 'Eso es lo que sigues gastando.']] }),
          P('wb', 'Trabajo de bombear un kilo de agua entre las mismas presiones', '|w|_{ag}', 'kJ/kg', vw, { tol: 0.02, f: t`|w|_{ag}=v\,(p_2-p_1)`, p: 'El agua no se comprime: el volumen sale de la integral.', i: '1 bar son 100 kPa, y un kilo de agua ocupa 0,001 m³.', x: [[t`|w|_{ag}=RT_1\ln\frac{p_2}{p_1}`, 'El agua no es un gas ideal.'], [t`|w|_{ag}=\frac{p_2-p_1}{v}`, 'Se multiplica por el volumen, no se divide.']], e: [[vw * 1000, 'Unidades: te salen J/kg, no kJ/kg.'], [vw / 100, 'Has dejado las presiones en bar.']] }),
        ],
        cierre: t`En la isoterma sale tanto calor como trabajo entra. El aire cuesta unas ${n(wa / vw, 2)} veces más que el agua: por eso en un ciclo de vapor la bomba casi no cuenta y en uno de gas el compresor manda.`,
      };
    },
  },
  {
    id: 'ericsson', concepto: 'ericsson', titulo: 'Ericsson con regenerador y sin él', nivel: 2, origen: 'Te toca 2.8',
    receta: 'Ciclo de dos isotermas y dos isóbaras', reconoce: 'Compresión y expansión isotermas, regenerador perfecto.',
    gen(r) {
      const T1 = r ? entre(r, 280, 320, 5) : 300, T3 = r ? entre(r, 1000, 1700, 50) : 1500, pi = r ? entre(r, 3, 14, 1) : 8, Rk = R / 1000, cp = CP / 1000, L = Math.log(pi), wt = Rk * T3 * L, wc = Rk * T1 * L, w = wt - wc, qs = wt + cp * (T3 - T1);
      return {
        enunciado: t`Un ciclo Ericsson reversible de aire comprime isotérmicamente a ${n(T1)} K y expande isotérmicamente a ${n(T3)} K con relación de presiones ${n(pi)}. Halla el trabajo neto y el rendimiento con regeneración perfecta y sin regenerador. $R=0{,}287$ y $c_p=1{,}0045$ kJ/(kg K).`,
        datos: [d('T_1', T1, 'K', 'Temperatura de la compresión', 'termometro|el compresor refrigerado'), d('T_3', T3, 'K', 'Temperatura de la expansión', 'termometro|la turbina calentada'), d('\\pi', pi, '-', 'Relación de presiones', 'manometro|entre las dos tuberías')],
        pasos: [
          P('wt', 'Trabajo de la expansión isoterma', 'w_t', 'kJ/kg', wt, { tol: 0.01, f: t`w_t=RT_3\ln\pi`, p: t`$-\int v\,dp$ a temperatura constante.`, i: 'La expansión se hace en caliente.', x: [[t`w_t=c_p\,(T_3-T_1)`, 'Ese es el calor que mueve el regenerador.'], [t`w_t=c_pT_3\big(1-\pi^{-(\gamma-1)/\gamma}\big)`, 'Esa es una turbina adiabática.']], e: [[cp * T3 * (1 - pi ** -K), 'Esa es la turbina de un Brayton ideal.'], [Rk * T3 * Math.log10(pi), 'Has usado el logaritmo decimal.']] }),
          P('wc', 'Trabajo de la compresión isoterma (en positivo)', '|w_c|', 'kJ/kg', wc, { tol: 0.01, f: t`|w_c|=RT_1\ln\pi`, p: 'Misma relación de presiones, a la temperatura fría.', i: 'Solo cambia la temperatura.', x: [[t`|w_c|=RT_3\ln\pi`, 'La compresión es a la temperatura baja.'], [t`|w_c|=c_pT_1\big(\pi^{(\gamma-1)/\gamma}-1\big)`, 'Ese es un compresor adiabático.']], e: [[cp * T1 * (pi ** K - 1), 'Ese es un compresor adiabático ideal.']] }),
          P('w', 'Trabajo neto', 'w', 'kJ/kg', w, { tol: 0.015, f: t`w=R\,(T_3-T_1)\ln\pi`, p: 'Resta de las dos isotermas.', i: 'Una menos otra.', x: [[t`w=RT_3\ln\pi+RT_1\ln\pi`, 'La compresión se paga: resta.'], [t`w=c_p\,(T_3-T_1)\ln\pi`, t`Es $R$: viene de $pv=RT$.`]], e: [[wt + wc, 'Has sumado la compresión.']] }),
          P('eta', 'Rendimiento con regeneración perfecta', t`\eta`, '-', 1 - T1 / T3, { tol: 0.01, f: t`\eta=\frac{w}{RT_3\ln\pi}=1-\frac{T_1}{T_3}`, p: 'De fuera solo entra el calor de la isoterma caliente, igual a su trabajo.', i: 'Tiene que salir Carnot.', x: [[t`\eta=1-\pi^{-(\gamma-1)/\gamma}`, 'Eso es un Brayton ideal.'], [t`\eta=\frac{T_3-T_1}{T_1}`, 'Se divide entre el foco caliente.']], e: [[1 - pi ** -K, 'Ese es el rendimiento de un Brayton ideal.']] }),
          P('qs', 'Calor aportado si quitas el regenerador', 'q_a', 'kJ/kg', qs, { tol: 0.015, f: t`q_a=c_p\,(T_3-T_1)+RT_3\ln\pi`, p: 'Ahora el calentamiento a presión constante también se paga.', i: 'Dos calores: subir hasta la temperatura alta y mantenerla mientras expande.', x: [[t`q_a=c_p\,(T_3-T_1)`, 'La expansión isoterma también necesita calor.'], [t`q_a=c_v\,(T_3-T_1)+RT_3\ln\pi`, t`Es a presión constante: $c_p$. Con $c_v$ sería un Stirling.`]], e: [[cp * (T3 - T1), 'Falta el calor de la expansión.'], [cp / 1.4 * (T3 - T1) + wt, t`Has usado $c_v$: eso es un Stirling.`]] }),
          P('es', 'Rendimiento sin regenerador', t`\eta'`, '-', w / qs, { tol: 0.015, f: t`\eta'=\frac{w}{q_a}`, p: 'Mismo trabajo, mucho más calor.', i: 'Divide.', x: [[t`\eta'=1-\frac{T_1}{T_3}`, 'Ese necesita el regenerador.'], [t`\eta'=\frac{w_t}{q_a}`, 'Falta descontar el compresor.']], e: [[wt / qs, 'Has usado el trabajo de la turbina.']] }),
        ],
        cierre: t`Sin regenerador pasa de ${n(1 - T1 / T3, 3)} a ${n(w / qs, 3)}. Un Brayton ideal con los mismos extremos daría ${n(cp * (T3 * (1 - pi ** -K) - T1 * (pi ** K - 1)))} kJ/kg, menos que los ${n(w)} de este.`,
      };
    },
  },
  {
    id: 'dos-ejes', concepto: ['ejes', 'etapas'], titulo: 'El eje de alta decide la presión', nivel: 3, origen: 'Propio (teoría 2.14)',
    receta: 'Receta 7E con equilibrio de eje', reconoce: 'La turbina de alta solo mueve el compresor de alta; la potencia útil sale de la otra.',
    gen(r) {
      const T1 = r ? entre(r, 285, 310, 5) : 300, T3 = r ? entre(r, 1250, 1600, 50) : 1300, p1 = 1, pm = r ? entre(r, 2.5, 4, 0.5) : 3, p2 = r ? pm * entre(r, 2.5, 4, 0.5) : 9, ec = r ? entre(r, 0.82, 0.88, 0.01) : 0.84, et = r ? entre(r, 0.86, 0.91, 0.01) : 0.88, cp = CP / 1000;
      const T2m = T1 * (1 + ((pm / p1) ** K - 1) / ec), T2 = T1 * (1 + ((p2 / pm) ** K - 1) / ec), T4m = T3 - (T2 - T1), T4ms = T3 - (T3 - T4m) / et, p4m = p2 * (T4ms / T3) ** 3.5, T4 = T4m * (1 - et * (1 - (p1 / p4m) ** K)), w = cp * (T4m - T4 - (T2m - T1));
      return {
        enunciado: t`En una planta de dos ejes, el compresor de baja lleva el aire de 1 bar y ${n(T1)} K hasta ${n(pm)} bar; un enfriador lo devuelve a ${n(T1)} K y el compresor de alta lo sube a ${n(p2)} bar. El gas entra a ${n(T3)} K en la turbina de alta, que solo mueve el compresor de alta. La turbina de baja expande hasta 1 bar sin recalentamiento, mueve el compresor de baja y da la potencia útil. Rendimientos: ${n(ec)} (compresores) y ${n(et)} (turbinas). Halla la presión entre turbinas y el trabajo neto. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura de entrada a cada compresor', 'termometro|la toma de aire'), d('p_1', p1, 'bar', 'Presión baja', 'manometro|la toma de aire'), d('p_m', pm, 'bar', 'Presión del enfriador', 'manometro|el enfriador'), d('p_2', p2, 'bar', 'Presión alta', 'manometro|la cámara'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina de alta', 'termometro|la salida de la cámara'), d('\\eta_c', ec, '-', 'Rendimiento de los compresores', 'placa|la carcasa de los compresores'), d('\\eta_t', et, '-', 'Rendimiento de las turbinas', 'placa|la carcasa de las turbinas')],
        pasos: [
          P('T2', 'Temperatura a la salida del compresor de alta', 'T_2', 'K', T2, { tol: 0.004, f: t`T_2=T_1\Big[1+\frac{(p_2/p_m)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, p: 'Arranca enfriado y solo comprime desde la presión intermedia.', i: 'Su relación de presiones, no la total.', x: [[t`T_2=T_1\Big[1+\frac{(p_2/p_1)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, 'Este compresor empieza en la intermedia.'], [t`T_2=T_1\Big[1+\eta_c\Big((p_2/p_m)^{(\gamma-1)/\gamma}-1\Big)\Big]`, 'Compresor divide.']], e: [[T1 * (1 + ((p2 / p1) ** K - 1) / ec), 'Has usado la relación total.']] }),
          P('T4m', 'Temperatura entre las dos turbinas', 'T_{4m}', 'K', T4m, { tol: 0.003, f: t`T_{4m}=T_3-(T_2-T_1)`, p: 'El eje de alta está en equilibrio: grado que sube uno, grado que baja la otra.', i: 'No necesitas ninguna presión todavía.', x: [[t`T_{4m}=T_3-\frac{T_2-T_1}{\eta_t}`, 'Ese es el salto ideal; el real es el del balance.'], [t`T_{4m}=T_3-(T_2-T_1)-(T_{2m}-T_1)`, 'El compresor de baja lo mueve el otro eje.']], e: [[T4ms, 'Esa es la ideal: el rendimiento no entra en el balance del eje.'], [T3 - (T2 - T1) - (T2m - T1), 'Has cargado también con el compresor de baja.']] }),
          P('T4ms', 'Temperatura que tendría la turbina de alta ideal', 'T_{4ms}', 'K', T4ms, { tol: 0.003, f: t`T_{4ms}=T_3-\frac{T_3-T_{4m}}{\eta_t}`, p: 'La ideal bajaría más con la misma presión de salida.', i: 'Un salto algo mayor que el real.', x: [[t`T_{4ms}=T_3-\eta_t\,(T_3-T_{4m})`, 'El salto ideal es mayor que el real.'], [t`T_{4ms}=\frac{T_{4m}}{\eta_t}`, 'El rendimiento va con el salto.']], e: [[T3 - et * (T3 - T4m), 'Has multiplicado: el salto ideal es el mayor.']] }),
          P('p4m', 'Presión entre las dos turbinas', 'p_{4m}', 'bar', p4m, { tol: 0.015, f: t`p_{4m}=p_2\Big(\frac{T_{4ms}}{T_3}\Big)^{\gamma/(\gamma-1)}`, p: 'La isentrópica une 3 con el estado ideal, que está a la misma presión que el real.', i: 'Exponente 3,5.', x: [[t`p_{4m}=\sqrt{p_1p_2}`, 'La media geométrica no la decides tú: la decide el eje.'], [t`p_{4m}=p_2\Big(\frac{T_{4m}}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'La evolución real no es isentrópica.']], e: [[Math.sqrt(p1 * p2), 'Esa es la media geométrica, y aquí manda el equilibrio del eje.'], [p2 * (T4m / T3) ** 3.5, 'Has usado la temperatura real en la isentrópica.']] }),
          P('T4', 'Temperatura a la salida de la turbina de baja', 'T_4', 'K', T4, { tol: 0.005, f: t`T_4=T_{4m}\Big\{1-\eta_t\Big[1-\Big(\frac{p_1}{p_{4m}}\Big)^{(\gamma-1)/\gamma}\Big]\Big\}`, p: 'Turbina real desde la temperatura real que deja la de alta.', i: 'Empieza donde acaba la otra.', x: [[t`T_4=T_3\Big\{1-\eta_t\Big[1-\Big(\frac{p_1}{p_{4m}}\Big)^{(\gamma-1)/\gamma}\Big]\Big\}`, 'No hay recalentamiento.'], [t`T_4=T_{4m}\Big(\frac{p_1}{p_{4m}}\Big)^{(\gamma-1)/\gamma}`, 'Esa es la ideal.']], e: [[T4m * (p1 / p4m) ** K, 'Esa es la ideal.'], [T3 * (1 - et * (1 - (p1 / p4m) ** K)), 'Has recalentado sin querer.']] }),
          P('w', 'Trabajo neto', 'w', 'kJ/kg', w, { tol: 0.025, f: t`w=c_p\big[(T_{4m}-T_4)-(T_{2m}-T_1)\big]`, p: 'El eje de alta no deja nada. Todo lo útil sale del de baja, descontando su compresor.', i: 'Te falta la salida del compresor de baja: hállala igual que la del de alta.', x: [[t`w=c_p\,(T_{4m}-T_4)`, 'Falta pagar el compresor de baja.'], [t`w=c_p\big[(T_{4m}-T_4)-(T_2-T_1)\big]`, 'Ese compresor ya lo ha pagado la turbina de alta.']], e: [[cp * (T4m - T4), 'Falta el compresor de baja.']] }),
        ],
        cierre: t`La presión entre turbinas ha salido ${n(p4m, 3)} bar, no los ${n(Math.sqrt(p1 * p2), 3)} de la media geométrica: con dos ejes solo se elige una presión intermedia.`,
      };
    },
  },
  {
    id: 'brayton-inverso', concepto: 'inverso', titulo: 'Frigorífico de aire', nivel: 2, origen: 'Teoría 2.15 y Te toca 2.9',
    receta: 'Receta 7F: Brayton inverso', reconoce: 'Aire como refrigerante, compresor y turbina, y piden frío y eficiencia.',
    gen(r) {
      const T1 = r ? entre(r, 253, 288, 5) : 263, T3 = r ? entre(r, 298, 318, 5) : 303, pi = r ? entre(r, 2.8, 5, 0.2) : 3, ec = r ? entre(r, 0.78, 0.88, 0.01) : 0.8, et = r ? entre(r, 0.83, 0.9, 0.01) : 0.85, cp = CP / 1000;
      const y = pi ** K, T2 = T1 * (1 + (y - 1) / ec), T4 = T3 * (1 - et * (1 - 1 / y)), q = cp * (T1 - T4), wc = cp * (T2 - T1), wt = cp * (T3 - T4), w = wc - wt;
      return {
        enunciado: t`Un frigorífico de aire comprime ${n(pi)} veces el aire que sale de una cámara a ${n(T1)} K. Un cambiador lo enfría hasta ${n(T3)} K y una turbina lo expande de nuevo antes de volver a la cámara. Rendimientos ${n(ec)} (compresor) y ${n(et)} (turbina). Halla el frío por kilo, el trabajo neto y la eficiencia. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire que sale de la cámara', 'termometro|la cámara fría'), d('T_3', T3, 'K', 'Temperatura a la salida del cambiador', 'termometro|el radiador exterior'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          pT2(T1, y, ec), pT4(T3, y, et),
          P('q', 'Frío por kilo de aire', 'q_{41}', 'kJ/kg', q, { tol: 0.03, f: t`q_{41}=c_p\,(T_1-T_4)`, p: 'Lo que se calienta el aire dentro de la cámara es lo que le quita.', i: 'Entra a 4 y sale a 1.', x: [[t`q_{41}=c_p\,(T_3-T_4)`, 'Ese es el trabajo de la turbina.'], [t`q_{41}=c_p\,(T_2-T_3)`, 'Ese es el calor que se tira fuera.']], e: [[wt, 'Ese es el trabajo de la turbina.'], [cp * (T2 - T3), 'Ese es el calor cedido al exterior.']] }),
          P('w', 'Trabajo neto consumido', 'w', 'kJ/kg', w, { tol: 0.03, f: t`w=c_p\big[(T_2-T_1)-(T_3-T_4)\big]`, p: 'La turbina ayuda al compresor en el mismo eje.', i: 'Lo que pide uno menos lo que devuelve la otra.', x: [[t`w=c_p\,(T_2-T_1)`, 'La turbina devuelve trabajo.'], [t`w=c_p\big[(T_2-T_1)+(T_3-T_4)\big]`, 'La turbina resta.']], e: [[wc, 'Falta descontar la turbina.']] }),
          P('eps', 'Eficiencia frigorífica', t`\varepsilon`, '-', q / w, { tol: 0.04, f: t`\varepsilon=\frac{q_{41}}{w}`, p: 'Lo que quieres entre lo que pagas.', i: 'Frío entre trabajo neto.', x: [[t`\varepsilon=\frac{w}{q_{41}}`, 'Al revés.'], [t`\varepsilon=\frac{q_{41}+w}{w}`, 'Esa es la de una bomba de calor.']], e: [[w / q, 'Está invertida.'], [q / wc, 'Has dividido solo entre el compresor.'], [q / w + 1, 'Esa es la eficiencia como bomba de calor.']] }),
          P('ei', 'Eficiencia si todo fuera ideal', t`\varepsilon_{id}`, '-', 1 / (y - 1), { tol: 0.015, f: t`\varepsilon_{id}=\frac{1}{y-1}`, p: 'Con máquinas isentrópicas las temperaturas desaparecen.', i: t`$y$ es la de siempre: $\pi_c^{0{,}2857}$.`, x: [[t`\varepsilon_{id}=1-\frac1y`, 'Eso es el rendimiento del ciclo directo.'], [t`\varepsilon_{id}=\frac{T_1}{T_3-T_1}`, 'Eso es Carnot entre la cámara y el exterior.']], e: [[1 - 1 / y, 'Ese es el rendimiento del motor.'], [T1 / (T3 - T1), 'Ese es el de Carnot.']] }),
        ],
        cierre: t`El exterior recibe ${n(cp * (T2 - T3))} kJ/kg: frío más trabajo. De ${n(1 / (y - 1), 3)} a ${n(q / w, 3)}: las pérdidas castigan mucho una resta de trabajos parecidos.`,
      };
    },
  },
  {
    id: 'brayton-inverso-cabina', concepto: ['cabina', 'inverso'], titulo: 'Aire acondicionado de un avión en tierra', nivel: 3, origen: 'Teoría 2.17 (propio con esquema de la teoría)',
    receta: 'Receta 7F: máquina de ciclo de aire', reconoce: 'Sangrado del motor, intercambiador primario y secundario, compresor y turbina en el mismo eje.',
    gen(r) {
      const m = r ? entre(r, 0.4, 1, 0.1) : 0.5, Tb = r ? entre(r, 460, 500, 5) : 480, pb = r ? entre(r, 230, 280, 10) : 250, Ta = r ? entre(r, 298, 310, 1) : 303, p5 = 100, e1 = r ? entre(r, 0.75, 0.85, 0.01) : 0.8, p3 = r ? pb + entre(r, 120, 180, 10) : 400, ec = r ? entre(r, 0.75, 0.82, 0.01) : 0.78, e2 = r ? entre(r, 0.82, 0.9, 0.01) : 0.85, et = r ? entre(r, 0.78, 0.85, 0.01) : 0.82, Tc = r ? entre(r, 294, 298, 1) : 297, cp = CP / 1000;
      const T2 = Tb - e1 * (Tb - Ta), T3 = T2 * (1 + ((p3 / pb) ** K - 1) / ec), T4 = T3 - e2 * (T3 - Ta), T5 = T4 * (1 - et * (1 - (p5 / p3) ** K)), Q = m * cp * (Tc - T5), W = m * cp * ((T4 - T5) - (T3 - T2));
      return {
        enunciado: t`En un avión parado en pista se sangran ${n(m)} kg/s de aire a ${n(pb)} kPa y ${n(Tb)} K. El intercambiador primario (eficacia ${n(e1)}) lo enfría con aire exterior a ${n(Ta)} K; el compresor de la ACM (rendimiento ${n(ec)}) lo sube a ${n(p3)} kPa; el secundario (eficacia ${n(e2)}) lo enfría otra vez con aire a ${n(Ta)} K; y la turbina (rendimiento ${n(et)}) lo expande a ${n(p5)} kPa. La cabina está a ${n(Tc)} K. Sin pérdidas de presión en los intercambiadores. Halla las temperaturas, la potencia frigorífica y la potencia sobrante en el eje. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('\\dot m', m, 'kg/s', 'Gasto sangrado', 'caudalimetro|la tubería de sangrado'), d('T_{b}', Tb, 'K', 'Temperatura del sangrado', 'termometro|la tubería de sangrado'), d('p_{b}', pb, 'kPa', 'Presión del sangrado', 'manometro|la tubería de sangrado'), d('T_a', Ta, 'K', 'Temperatura del aire exterior', 'termometro|la toma de aire dinámico'), d('\\varepsilon_1', e1, '-', 'Eficacia del primario', 'placa|el intercambiador primario'), d('p_3', p3, 'kPa', 'Presión tras el compresor', 'manometro|la salida del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa de la ACM'), d('\\varepsilon_2', e2, '-', 'Eficacia del secundario', 'placa|el intercambiador secundario'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la ACM'), d('p_5', p5, 'kPa', 'Presión de salida', 'manometro|el conducto de cabina'), d('T_c', Tc, 'K', 'Temperatura de cabina', 'termometro|el pasillo')],
        pasos: [
          P('T2', 'Temperatura a la salida del primario', 'T_2', 'K', T2, { tol: 0.005, f: t`T_2=T_b-\varepsilon_1\,(T_b-T_a)`, p: 'Baja una parte del camino hasta la temperatura exterior.', i: 'Lo máximo sería quedarse como el aire de fuera.', x: [[t`T_2=T_a-\varepsilon_1\,(T_b-T_a)`, 'Se parte del aire caliente. Así quedaría más frío que el exterior.'], [t`T_2=(1-\varepsilon_1)\,T_b`, 'La eficacia va con la diferencia.']], e: [[Ta + e1 * (Tb - Ta), 'Has restado al revés: eso es lo que no se ha enfriado.'], [(1 - e1) * Tb, 'La eficacia va sobre la diferencia de temperaturas.']] }),
          P('T3', 'Temperatura a la salida del compresor', 'T_3', 'K', T3, { tol: 0.005, f: t`T_3=T_2\Big[1+\frac{(p_3/p_b)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, p: 'Compresor real desde la presión de sangrado, que el primario no ha tocado.', i: 'Relación de presiones entre salida y sangrado.', x: [[t`T_3=T_2\Big[1+\frac{(p_3/p_5)^{(\gamma-1)/\gamma}-1}{\eta_c}\Big]`, 'El compresor recibe el aire a la presión de sangrado.'], [t`T_3=T_2\Big[1+\eta_c\Big((p_3/p_b)^{(\gamma-1)/\gamma}-1\Big)\Big]`, 'Compresor divide.']], e: [[T2 * (1 + ((p3 / p5) ** K - 1) / ec), 'Has comprimido desde 1 atmósfera.'], [T2 * (p3 / pb) ** K, 'Esa es la ideal.']] }),
          P('T4', 'Temperatura a la salida del secundario', 'T_4', 'K', T4, { tol: 0.005, f: t`T_4=T_3-\varepsilon_2\,(T_3-T_a)`, p: 'Mismo tipo de intercambiador, con el aire más caliente: cede más.', i: 'Igual que el primario.', x: [[t`T_4=T_3-\varepsilon_2\,(T_3-T_2)`, 'El foco frío es el aire exterior, no la salida del primario.'], [t`T_4=T_a`, 'Eso exige eficacia 1.']], e: [[T3 - e2 * (T3 - T2), t`El foco es $T_a$.`]] }),
          P('T5', 'Temperatura del aire que sale de la turbina', 'T_5', 'K', T5, { tol: 0.005, f: t`T_5=T_4\Big\{1-\eta_t\Big[1-\Big(\frac{p_5}{p_3}\Big)^{(\gamma-1)/\gamma}\Big]\Big\}`, p: 'La turbina saca trabajo del aire y lo deja bajo cero.', i: 'Toda la presión que ha ganado, hasta la de cabina.', x: [[t`T_5=T_4\Big\{1-\eta_t\Big[1-\Big(\frac{p_b}{p_3}\Big)^{(\gamma-1)/\gamma}\Big]\Big\}`, 'La turbina no se para en la presión de sangrado.'], [t`T_5=T_4`, 'Eso sería una válvula.']], e: [[T4 * (1 - et * (1 - (pb / p3) ** K)), 'Has expandido solo hasta la presión de sangrado.'], [T4 * (p5 / p3) ** K, 'Esa es la ideal.']] }),
          P('Q', 'Potencia frigorífica que da a la cabina', t`\dot Q_f`, 'kW', Q, { tol: 0.03, f: t`\dot Q_f=\dot m\,c_p\,(T_c-T_5)`, p: 'Lo que ese aire puede calentarse hasta llegar a la temperatura de la cabina.', i: 'Desde la salida de la turbina hasta la cabina.', x: [[t`\dot Q_f=\dot m\,c_p\,(T_4-T_5)`, 'Esa es la potencia de la turbina.'], [t`\dot Q_f=\dot m\,c_p\,(T_a-T_5)`, 'Lo que cuenta es la cabina, no la pista.']], e: [[m * cp * (T4 - T5), 'Esa es la potencia de la turbina.'], [m * cp * (Ta - T5), 'Has usado la temperatura exterior.']] }),
          P('W', 'Potencia que sobra en el eje', t`\dot W`, 'kW', W, { tol: 0.05, f: t`\dot W=\dot m\,c_p\big[(T_4-T_5)-(T_3-T_2)\big]`, p: 'La turbina mueve el compresor y aún queda para el ventilador del aire exterior y los rozamientos.', i: 'Turbina menos compresor.', x: [[t`\dot W=\dot m\,c_p\big[(T_3-T_2)-(T_4-T_5)\big]`, 'Signo: aquí la turbina da más de lo que pide el compresor.'], [t`\dot W=\dot m\,c_p\,(T_4-T_5)`, 'Falta el compresor.']], e: [[m * cp * (T4 - T5), 'Falta descontar el compresor.'], [-W, 'Signo cambiado: aquí sobra potencia.']] }),
        ],
        cierre: t`El aire sale a ${n(T5 - 273.15, 2)} °C. A eso no se sopla a la gente: se mezcla antes con aire recirculado. El frío lo ha pagado la presión del sangrado, es decir, el motor.`,
      };
    },
  },
  {
    id: 'gas-regenerativa-frio', concepto: ['gas-regenerativa', 'inverso'], titulo: 'Frío de laboratorio hecho con aire', nivel: 3, origen: 'Propio (teoría 2.16)',
    receta: 'Receta 7F con regenerador', reconoce: 'Ciclo frigorífico de gas en el que el gas frío que vuelve preenfría al comprimido.',
    gen(r) {
      const T3 = r ? entre(r, 290, 310, 5) : 300, T6 = r ? entre(r, 150, 185, 5) : 160, er = r ? entre(r, 0.86, 0.94, 0.01) : 0.9, pi = r ? entre(r, 4, 5.5, 0.5) : 4, ec = r ? entre(r, 0.78, 0.86, 0.01) : 0.8, et = r ? entre(r, 0.83, 0.89, 0.01) : 0.85, cp = CP / 1000, y = pi ** K;
      const T4 = T3 - er * (T3 - T6), T5 = T4 * (1 - et * (1 - 1 / y)), q = cp * (T6 - T5), T1 = T6 + T3 - T4, T2 = T1 * (1 + (y - 1) / ec), w = cp * (T2 - T1 - (T4 - T5));
      return {
        enunciado: t`Una instalación frigorífica de aire con regenerador comprime ${n(pi)} veces (rendimiento ${n(ec)}) y enfría el gas con el ambiente hasta ${n(T3)} K. El regenerador, de eficacia ${n(er)}, lo preenfría con el gas que sale de la cámara a ${n(T6)} K. Después una turbina de rendimiento ${n(et)} lo expande a la presión baja. Sin pérdidas de presión. Halla la temperatura mínima, el frío por kilo, el trabajo neto y la eficiencia. $c_p=1{,}0045$ kJ/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_3', T3, 'K', 'Gas comprimido tras el enfriador', 'termometro|la salida del enfriador'), d('T_6', T6, 'K', 'Gas que sale de la cámara fría', 'termometro|la salida de la cámara fría'), d('\\varepsilon_R', er, '-', 'Eficacia del regenerador', 'placa|el regenerador'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          P('T4', 'Temperatura a la entrada de la turbina', 'T_4', 'K', T4, { tol: 0.006, f: t`T_4=T_3-\varepsilon_R\,(T_3-T_6)`, p: 'Lo máximo que puede bajar es hasta la temperatura del gas que vuelve.', i: 'Parte de la caliente y baja una fracción del camino.', x: [[t`T_4=T_6-\varepsilon_R\,(T_3-T_6)`, 'Quedaría más frío que el propio gas que enfría.'], [t`T_4=\varepsilon_RT_3`, 'La eficacia va con la diferencia.']], e: [[T6 + er * (T3 - T6), 'Esa es la temperatura con la que sale el gas que vuelve.']] }),
          P('T5', 'Temperatura mínima, a la salida de la turbina', 'T_5', 'K', T5, { tol: 0.006, f: t`T_5=T_4\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, p: t`Turbina real, con $y=\pi_c^{(\gamma-1)/\gamma}$.`, i: 'Parte del gas ya preenfriado.', x: [[t`T_5=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, 'Eso es sin regenerador.'], [t`T_5=\frac{T_4}{y}`, 'Esa es la ideal.']], e: [[T3 * (1 - et * (1 - 1 / y)), 'Te has saltado el regenerador.'], [T4 / y, 'Esa es la ideal.']] }),
          P('q', 'Frío por kilo de gas', 'q_{56}', 'kJ/kg', q, { tol: 0.03, f: t`q_{56}=c_p\,(T_6-T_5)`, p: 'Lo que se calienta el gas dentro de la cámara.', i: 'Entra a 5 y sale a 6.', x: [[t`q_{56}=c_p\,(T_1-T_5)`, 'De 6 a 1 se calienta en el regenerador, no en la cámara.'], [t`q_{56}=c_p\,(T_4-T_5)`, 'Ese es el trabajo de la turbina.']], e: [[cp * (T4 - T5), 'Ese es el trabajo de la turbina.'], [cp * (T1 - T5), 'Has metido el regenerador en la cuenta del frío.']] }),
          P('T1', 'Temperatura con la que el gas entra en el compresor', 'T_1', 'K', T1, { tol: 0.004, f: t`T_1=T_6+(T_3-T_4)`, p: t`Balance del regenerador con el mismo gasto y el mismo $c_p$.`, i: 'Los grados que pierde uno los gana el otro.', x: [[t`T_1=T_3`, 'Eso exige regenerador perfecto.'], [t`T_1=T_6`, 'El gas se calienta al pasar por el regenerador.']], e: [[T6, 'Te has saltado el regenerador a la vuelta.']] }),
          P('w', 'Trabajo neto consumido', 'w', 'kJ/kg', w, { tol: 0.03, f: t`w=c_p\big[(T_2-T_1)-(T_4-T_5)\big]`, p: 'Compresor menos turbina.', i: t`Falta la salida del compresor: arranca en $T_1$ y divide por su rendimiento.`, x: [[t`w=c_p\,(T_2-T_1)`, 'La turbina devuelve algo.'], [t`w=c_p\big[(T_2-T_1)-(T_3-T_5)\big]`, 'La turbina empieza en 4.']], e: [[cp * (T2 - T1), 'Falta descontar la turbina.']] }),
          P('eps', 'Eficiencia frigorífica', t`\varepsilon`, '-', q / w, { tol: 0.05, f: t`\varepsilon=\frac{q_{56}}{w}`, p: 'Frío entre trabajo neto.', i: 'Va a salir baja: tan abajo el frío es carísimo.', x: [[t`\varepsilon=\frac{q_{56}}{w_c}`, 'Se paga el neto.'], [t`\varepsilon=\frac{w}{q_{56}}`, 'Invertida.']], e: [[w / q, 'Está invertida.'], [q / (cp * (T2 - T1)), 'Has dividido solo entre el compresor.']] }),
        ],
        cierre: t`Sin regenerador, la misma turbina se quedaría en ${n(T3 * (1 - et * (1 - 1 / y)))} K. Con él baja a ${n(T5)} K, ${n(T5 - 273.15, 3)} °C.`,
      };
    },
  },
  {
    id: 'turborreactor', concepto: 'turborreactor', titulo: 'Turborreactor en banco', nivel: 3, origen: 'Práctica 4 (turborreactor)',
    receta: 'Turborreactor: eje, presión tras la turbina y tobera', reconoce: 'La turbina solo mueve el compresor y el resto de la expansión va a una tobera.',
    gen(r) {
      const T1 = r ? entre(r, 280, 310, 5) : 300, p1 = 1, pi = r ? entre(r, 9, 20, 1) : 17, ec = r ? entre(r, 0.83, 0.9, 0.01) : 0.9, T3 = r ? entre(r, 1500, 1800, 50) : 1800, et = r ? entre(r, 0.87, 0.93, 0.01) : 0.92, cp = 1004;
      const T2 = T1 * (1 + (pi ** K - 1) / ec), T4 = T3 - (T2 - T1), T4s = T3 - (T3 - T4) / et, p4 = pi * p1 * (T4s / T3) ** 3.5, T5 = T4 * (p1 / p4) ** K, c5 = Math.sqrt(2 * cp * (T4 - T5)), a5 = Math.sqrt(1.4 * R * T5), Ts = T4 / 1.2, cs = Math.sqrt(1.4 * R * Ts);
      return {
        enunciado: t`Un turborreactor en banco aspira aire a ${n(T1)} K y 1 bar. Relación de compresión ${n(pi)}, rendimiento del compresor ${n(ec)}, entrada a la turbina a ${n(T3)} K y rendimiento de la turbina ${n(et)}. La turbina solo mueve el compresor. Una tobera ideal expande hasta 1 bar. Halla el estado tras la turbina, la velocidad del chorro y su Mach. ¿Qué velocidad daría una tobera solo convergente? $c_p=1004$ J/(kg K), $R=287$ J/(kg K), $\gamma=1{,}4$.`,
        datos: [d('T_1', T1, 'K', 'Temperatura del aire aspirado', 'termometro|la boca de entrada'), d('p_1', p1, 'bar', 'Presión ambiente', 'manometro|la pared del banco'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          pT2(T1, pi ** K, ec),
          P('T4', 'Temperatura tras la turbina', 'T_4', 'K', T4, { tol: 0.003, f: t`T_4=T_3-(T_2-T_1)`, p: 'La turbina da exactamente lo que pide el compresor.', i: 'No hace falta ninguna presión.', x: [[t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, 'Eso expande hasta la presión ambiente: no quedaría chorro.'], [t`T_4=T_3-\frac{T_2-T_1}{\eta_t}`, 'El balance es con el trabajo real.']], e: [[T3 * (1 - et * (1 - pi ** -K)), 'Esa es la turbina de una central, que expande hasta el ambiente.'], [T4s, 'Esa es la ideal.']] }),
          P('T4s', 'Temperatura que dejaría una turbina ideal con esa misma presión de salida', 'T_{4s}', 'K', T4s, { tol: 0.003, f: t`T_{4s}=T_3-\frac{T_3-T_4}{\eta_t}`, p: 'La ideal enfriaría más.', i: 'Salto ideal: el real entre el rendimiento.', x: [[t`T_{4s}=T_3-\eta_t\,(T_3-T_4)`, 'El salto ideal es mayor que el real.'], [t`T_{4s}=\eta_tT_4`, 'El rendimiento va con el salto.']], e: [[T3 - et * (T3 - T4), 'Has multiplicado: el salto ideal es el mayor.']] }),
          P('p4', 'Presión tras la turbina', 'p_4', 'bar', p4, { tol: 0.015, f: t`p_4=\pi_cp_1\Big(\frac{T_{4s}}{T_3}\Big)^{\gamma/(\gamma-1)}`, p: 'La isentrópica es la 3-4s.', i: 'Exponente 3,5 y la temperatura ideal.', x: [[t`p_4=\pi_cp_1\Big(\frac{T_4}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'Con la real sale presión de más.'], [t`p_4=\pi_cp_1\Big(\frac{T_{4s}}{T_3}\Big)^{(\gamma-1)/\gamma}`, 'Exponente invertido.']], e: [[pi * p1 * (T4 / T3) ** 3.5, 'Has usado la temperatura real en la isentrópica.'], [pi * p1 * (T4s / T3) ** K, 'Has invertido el exponente.']] }),
          P('T5', 'Temperatura del chorro', 'T_5', 'K', T5, { tol: 0.006, f: t`T_5=T_4\Big(\frac{p_1}{p_4}\Big)^{(\gamma-1)/\gamma}`, p: 'Tobera ideal hasta la presión ambiente. Entra a la temperatura real.', i: 'De la real tras la turbina hasta 1 bar.', x: [[t`T_5=T_{4s}\Big(\frac{p_1}{p_4}\Big)^{(\gamma-1)/\gamma}`, 'En la tobera entra el gas real.'], [t`T_5=\frac{T_3}{\pi_c^{(\gamma-1)/\gamma}}`, 'Eso ignora lo que ha pasado en la turbina.']], e: [[T4s * (p1 / p4) ** K, 'Has partido de la temperatura ideal.'], [T3 / pi ** K, 'Esa es la 4s de un ciclo de eje.']] }),
          P('c5', 'Velocidad del chorro', 'c_5', 'm/s', c5, { tol: 0.01, f: t`c_5=\sqrt{2c_p\,(T_4-T_5)}`, p: 'La entalpía que baja en la tobera se vuelve velocidad.', i: t`$c_p$ en julios.`, x: [[t`c_5=\sqrt{2c_p\,(T_3-T_5)}`, 'Solo cuenta lo que baja dentro de la tobera.'], [t`c_5=\sqrt{c_p\,(T_4-T_5)}`, 'Falta el 2 de la energía cinética.']], e: [[c5 / Math.SQRT2, 'Falta el 2.'], [c5 / Math.sqrt(1000), t`Has puesto $c_p$ en kJ.`]] }),
          P('M', 'Mach del chorro', 'M_5', '-', c5 / a5, { tol: 0.015, f: t`M_5=\frac{c_5}{\sqrt{\gamma RT_5}}`, p: 'La velocidad del sonido es la del gas del chorro, a su temperatura.', i: 'Temperatura estática de salida.', x: [[t`M_5=\frac{c_5}{\sqrt{\gamma RT_1}}`, 'El sonido va por el chorro, no por la sala.'], [t`M_5=\frac{c_5}{\sqrt{\gamma RT_4}}`, 'Esa es la de parada.']], e: [[c5 / Math.sqrt(1.4 * R * T1), 'Has usado la temperatura ambiente.'], [c5 / Math.sqrt(1.4 * R * T4), 'Has usado la temperatura de entrada a la tobera.']] }),
          P('cs', 'Velocidad de salida si la tobera fuera solo convergente', 'c^*', 'm/s', cs, { tol: 0.01, f: t`c^*=\sqrt{\gamma R\,\frac{T_4}{1{,}2}}`, p: t`Se bloquea: $p_4/p_1>1{,}893$, así que sale a $M=1$ con $T^*=T_4/1{,}2$.`, i: 'Una convergente no pasa de Mach 1.', x: [[t`c^*=\sqrt{2c_p\,(T_4-T_5)}`, 'Eso necesita una parte divergente.'], [t`c^*=\sqrt{\gamma RT_4}`, 'Al acelerarse hasta Mach 1 el gas se ha enfriado.']], e: [[Math.sqrt(1.4 * R * T4), 'Falta enfriar el gas hasta la condición sónica.'], [Math.sqrt(1.4 * R * T5), 'Esa es la temperatura de la expansión completa.']] }),
        ],
        cierre: t`Con $M=${nt(c5 / a5, 3)}$ hace falta una tobera convergente-divergente. La convergente saldría a ${n(p4 / 1.8929, 3)} bar, todavía por encima del ambiente. En banco el aire entra parado, así que cada kg/s da ${n(c5)} N de empuje.`,
      };
    },
  },
  {
    id: 'turborreactor-empuje', concepto: ['empuje', 'turborreactor'], titulo: 'Del chorro al empuje', nivel: 3, origen: 'Práctica 4, apartado de empuje',
    receta: 'Turborreactor + cantidad de movimiento', reconoce: 'Dan gasto y velocidad de vuelo, y piden empuje o potencia propulsiva.',
    gen(r) {
      const T1 = 300, m = r ? entre(r, 15, 80, 5) : 20, v = r ? entre(r, 700, 950, 25) : 1000, ec = r ? entre(r, 0.84, 0.9, 0.01) : 0.9, et = r ? entre(r, 0.88, 0.93, 0.01) : 0.92, T3 = r ? entre(r, 1500, 1800, 50) : 1800, pi = r ? entre(r, 10, 18, 1) : 16.53, cp = 1004;
      const c0 = v / 3.6, T2 = T1 * (1 + (pi ** K - 1) / ec), T4 = T3 - (T2 - T1), T4s = T3 - (T3 - T4) / et, p4 = pi * (T4s / T3) ** 3.5, c9 = Math.sqrt(2 * cp * T4 * (1 - p4 ** -K)), E = m * (c9 - c0), Pp = E * c0, Pk = m * (c9 * c9 - c0 * c0) / 2;
      return {
        enunciado: t`Un turborreactor mueve ${n(m)} kg/s de aire en un avión que vuela a ${n(v)} km/h. A la entrada del compresor hay ${n(T1)} K y 1 bar. Relación de compresión ${n(pi)}, rendimientos ${n(ec)} (compresor) y ${n(et)} (turbina), entrada a la turbina a ${n(T3)} K. La turbina solo mueve el compresor y la tobera, ideal, expande hasta 1 bar. Halla la velocidad del chorro, el empuje y la potencia propulsiva, y compárala con la energía cinética que gana el aire. $c_p=1004$ J/(kg K), $\gamma=1{,}4$.`,
        datos: [d('\\dot m', m, 'kg/s', 'Gasto de aire', 'caudalimetro|la toma del motor'), d('v', v, 'km/h', 'Velocidad de vuelo', 'anemometro|el morro del avión'), d('T_1', T1, 'K', 'Temperatura a la entrada del compresor', 'termometro|la entrada del compresor'), d('\\pi_c', pi, '-', 'Relación de compresión', 'placa|la carcasa del compresor'), d('\\eta_c', ec, '-', 'Rendimiento del compresor', 'placa|la carcasa del compresor'), d('T_3', T3, 'K', 'Temperatura de entrada a la turbina', 'termometro|la salida de la cámara'), d('\\eta_t', et, '-', 'Rendimiento de la turbina', 'placa|la carcasa de la turbina')],
        pasos: [
          P('T4', 'Temperatura tras la turbina', 'T_4', 'K', T4, { tol: 0.004, f: t`T_4=T_3-\frac{T_1}{\eta_c}\big(\pi_c^{(\gamma-1)/\gamma}-1\big)`, p: 'Balance del eje, con el salto real del compresor.', i: 'Halla cuánto calienta el compresor y réstaselo a la entrada de la turbina.', x: [[t`T_4=T_3-\eta_cT_1\big(\pi_c^{(\gamma-1)/\gamma}-1\big)`, 'Compresor divide.'], [t`T_4=T_3\Big[1-\eta_t\Big(1-\frac1y\Big)\Big]`, 'Esa turbina expande hasta el ambiente: no es un reactor.']], e: [[T3 - ec * T1 * (pi ** K - 1), 'En compresor se divide.']] }),
          P('p4', 'Presión tras la turbina', 'p_4', 'bar', p4, { tol: 0.015, f: t`p_4=\pi_cp_1\Big(1-\frac{T_3-T_4}{\eta_tT_3}\Big)^{\gamma/(\gamma-1)}`, p: t`Dentro del paréntesis está $T_{4s}/T_3$.`, i: t`Saca antes $T_{4s}$.`, x: [[t`p_4=\pi_cp_1\Big(\frac{T_4}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'La real no es isentrópica.'], [t`p_4=\pi_cp_1\Big(1-\frac{\eta_t(T_3-T_4)}{T_3}\Big)^{\gamma/(\gamma-1)}`, 'El salto ideal es mayor: se divide.']], e: [[pi * (T4 / T3) ** 3.5, 'Has usado la temperatura real.']] }),
          P('c9', 'Velocidad del chorro', 'c_9', 'm/s', c9, { tol: 0.01, f: t`c_9=\sqrt{2c_pT_4\Big[1-\Big(\frac{p_9}{p_4}\Big)^{(\gamma-1)/\gamma}\Big]}`, p: 'Tobera ideal desde el gas tras la turbina, casi parado, hasta la presión ambiente.', i: t`$c_p$ en julios.`, x: [[t`c_9=\sqrt{2c_pT_3\Big[1-\Big(\frac{p_9}{p_4}\Big)^{(\gamma-1)/\gamma}\Big]}`, 'La tobera recibe el gas a la temperatura 4.'], [t`c_9=\sqrt{c_pT_4\Big[1-\Big(\frac{p_9}{p_4}\Big)^{(\gamma-1)/\gamma}\Big]}`, 'Falta el 2.']], e: [[c9 / Math.SQRT2, 'Falta el 2 de la energía cinética.'], [c9 * Math.sqrt(T3 / T4), 'Has usado la temperatura de la cámara.']] }),
          P('E', 'Empuje', 'E', 'kN', E / 1000, { tol: 0.02, f: t`E=\dot m\,(c_9-c_0)`, p: 'Cambio de cantidad de movimiento del aire. La tobera está adaptada: no hay término de presión.', i: 'La velocidad de vuelo, en m/s.', x: [[t`E=\dot m\,c_9`, 'El aire ya llegaba con la velocidad del avión.'], [t`E=\frac12\dot m\,(c_9^2-c_0^2)`, 'Eso es una potencia, no una fuerza.']], e: [[m * c9 / 1000, 'Falta restar la velocidad con la que entra el aire.'], [m * (c9 - v) / 1000, 'Has dejado la velocidad en km/h.']] }),
          P('Pp', 'Potencia propulsiva', t`\dot W_p`, 'kW', Pp / 1000, { tol: 0.025, f: t`\dot W_p=E\,c_0`, p: 'Fuerza por la velocidad del avión, que es lo que se mueve.', i: 'La del avión, no la del chorro.', x: [[t`\dot W_p=E\,c_9`, 'El empuje actúa sobre el avión, que va a $c_0$.'], [t`\dot W_p=\frac12\dot m\,(c_9^2-c_0^2)`, 'Esa es la que gana el aire.']], e: [[E * c9 / 1000, 'Has usado la velocidad del chorro.'], [Pk / 1000, 'Esa es la potencia cinética que gana el aire.']] }),
          P('Pk', 'Potencia cinética que gana el aire', t`\Delta\dot E_c`, 'kW', Pk / 1000, { tol: 0.025, f: t`\Delta\dot E_c=\frac12\dot m\,(c_9^2-c_0^2)`, p: 'Lo que el motor ha metido en el chorro. Solo una parte empuja.', i: 'Diferencia de cuadrados, no cuadrado de la diferencia.', x: [[t`\Delta\dot E_c=\frac12\dot m\,(c_9-c_0)^2`, 'Eso es justo lo que se pierde en la estela.'], [t`\Delta\dot E_c=\dot m\,(c_9^2-c_0^2)`, 'Falta el ½.']], e: [[m * (c9 - c0) ** 2 / 2000, 'Eso es lo que se queda en la estela.'], [Pk / 500, 'Falta el ½.']] }),
        ],
        cierre: t`Solo ${n(100 * Pp / Pk, 3)} % de esa energía cinética empuja el avión; el resto se queda en la estela. Mover más aire más despacio aprovecha mejor: es la idea del turbofán.`,
      };
    },
  },
  {
    id: 'turboeje', concepto: 'empuje', titulo: 'Turboeje: rendimiento y consumo', nivel: 1, origen: 'Cuaderno T11.2',
    receta: 'Rendimiento y consumo específico', reconoce: 'Dan gasto de combustible, poder calorífico y potencia en el eje.',
    gen(r) {
      const mf = r ? entre(r, 0.03, 0.12, 0.005) : 0.05, H = r ? entre(r, 42500, 43500, 100) : 43000, e = r ? entre(r, 0.24, 0.36, 0.005) : 0.3, W = r ? 5 * Math.round(mf * H * e / 5) : 645, h = r ? entre(r, 1.5, 4, 0.25) : 2.5, Pf = mf * H, S = mf * 3600 / W;
      return {
        enunciado: t`El turboeje de un helicóptero consume ${n(mf)} kg/s de queroseno ($P_{ci}=${nt(H, 5)}$ kJ/kg) y su turbina de baja entrega ${n(W)} kW al rotor. Halla el rendimiento, el consumo específico en kg/(kW h) y el combustible para ${n(h)} h de vuelo.`,
        datos: [d('\\dot m_f', mf, 'kg/s', 'Gasto de combustible', 'caudalimetro|la línea de queroseno'), d('P_{ci}', H, 'kJ/kg', 'Poder calorífico', 'botella|la etiqueta del bidón'), d('\\dot W_u', W, 'kW', 'Potencia en el eje', 'vatimetro|el eje del rotor'), d('t', h, 'h', 'Tiempo de vuelo', 'placa|el plan de vuelo')],
        pasos: [
          P('Pf', 'Potencia que aporta el combustible', t`\dot Q_f`, 'kW', Pf, { tol: 0.01, f: t`\dot Q_f=\dot m_fP_{ci}`, p: 'Kilos por segundo por energía de cada kilo.', i: 'kg/s por kJ/kg da kW.', x: [[t`\dot Q_f=\frac{P_{ci}}{\dot m_f}`, 'Las unidades no dan potencia.'], [t`\dot Q_f=\dot m_ac_p\,(T_3-T_2)`, 'También serviría, pero no te han dado ni el aire ni las temperaturas.']], e: [[Pf * 3600, 'Has pasado el gasto a kg/h: eso son kJ por hora.']] }),
          P('eta', 'Rendimiento del motor', t`\eta`, '-', W / Pf, { tol: 0.015, f: t`\eta=\frac{\dot W_u}{\dot Q_f}`, p: 'La turbina de alta no cuenta: ya ha pagado el compresor.', i: 'Eje entre combustible.', x: [[t`\eta=\frac{\dot Q_f}{\dot W_u}`, 'Invertido.'], [t`\eta=\frac{\dot W_u}{\dot Q_f+\dot W_u}`, 'Se compara con lo que pagas, no con la suma.']], e: [[Pf / W, 'Invertido.'], [W / (Pf + W), 'El denominador es solo el combustible.']] }),
          P('sfc', 'Consumo específico', 'SFC', 'kg/(kW h)', S, { tol: 0.015, f: t`SFC=\frac{\dot m_f}{\dot W_u}`, p: 'Kilos de combustible por cada kilovatio hora entregado.', i: 'Pasa el gasto a kg/h.', x: [[t`SFC=\frac{\dot W_u}{\dot m_f}`, 'Invertido.'], [t`SFC=\frac{\dot m_f}{\dot Q_f}`, 'Se refiere a la potencia útil.']], e: [[mf / W, 'Falta pasar de segundos a horas.'], [3600 * mf / Pf, 'Has dividido entre la potencia del combustible.']] }),
          P('mt', 'Combustible para el vuelo', 'm_f', 'kg', S * W * h, { tol: 0.015, f: t`m_f=SFC\cdot\dot W_u\cdot t`, p: 'Así se usa el consumo específico: por la potencia y por las horas.', i: 'Kilovatios por horas.', x: [[t`m_f=\dot m_f\cdot t`, 'Vale si pasas las horas a segundos.'], [t`m_f=\frac{SFC\cdot t}{\dot W_u}`, 'Más potencia, más combustible: multiplica.']], e: [[mf * h, 'Has mezclado segundos con horas.'], [mf * h * 60, 'Una hora son 3600 segundos, no 60.']] }),
        ],
        cierre: t`Los dos números dicen lo mismo: $\eta=3600/(SFC\cdot P_{ci})$. Un buen turboeje anda entre 0,25 y 0,35 kg/(kW h).`,
      };
    },
  },
];
// Lo que se ve y se toca en cada máquina. fin: [mando, corto, largo, bien]; paso: el resultado que se mete con el mando; pasos: id → [duda, lee, idea]
const MUNDO = {
  'brayton-ideal': {
    historia: 'En un hangar hay una turbina de gas de museo que nadie ha visto girar. Antes de encenderla quieren saber cuánto podría dar, como mucho, si no tuviera ni un roce.',
    sobran: [d('L', 3.4, 'm', 'Longitud de la turbina', 'regla|la bancada'), d('\\phi', 52, '%', 'Humedad del hangar', 'higrometro|la pared del hangar')],
    fin: ['La carga del freno del eje', 'La máquina se embala y el aullido hace temblar los cristales', 'El eje no puede con el freno: tose una llamarada y se para', 'Arranca, sube de tono y se queda ronroneando'], paso: 'w',
    pasos: {
      y: ['Si aprietas el aire, ¿por cuánto se multiplica su temperatura?', 'La relación de presiones elevada a un exponente pequeño, 0,2857.', 'Es la llave de toda la máquina. Ocho veces más presión son 1,81 veces más kelvin, y te va a servir para las dos ruedas.'],
      T2: ['¿A cuánto llega el aire a la cámara?', 'La de la calle, por ese número.', 'Aún no hay fuego y el aire ya quema. Eso lo ha puesto el compresor a pulso.'],
      T4: ['¿Y cómo sale por el escape?', 'La de la llama, entre ese mismo número.', 'La turbina deshace la escalera de presión que subió el compresor. Mismo número, ahora dividiendo.'],
      w: ['¿Cuánto queda para ti?', 'Lo que baja la turbina menos lo que sube el compresor, en energía.', 'La turbina cobra y el compresor pasa factura. Lo tuyo es lo que sobra.'],
      qa: ['¿Cuánto fuego has puesto?', 'Los grados que faltaban desde el compresor hasta la llama, en energía.', 'El compresor ya ha hecho parte del camino. El combustible solo paga el resto.'],
      eta: ['¿Has aprovechado bien ese fuego?', 'Lo que te llevas entre lo que has quemado.', 'Sácalo por los dos caminos. Si no coinciden, hay un despiste antes, no aquí.'],
    },
  },
  'brayton-real': {
    historia: 'Una central pequeña quiere jubilar su turbina o repararla. Antes de decidir hay que ponerle la carga justa y ver qué da de verdad, con sus años encima.',
    sobran: [d('T_n', 31, '°C', 'Temperatura de la nave', 'termometro|la pared de la nave'), d('m_r', 640, 'kg', 'Peso del rotor', 'balanza|la grúa del taller')],
    fin: ['La palanca de carga del alternador', 'Las vueltas se disparan y la válvula de seguridad corta el gas con un portazo', 'Las luces se amarillean, el eje se arrastra y el compresor escupe aire hacia atrás', 'El alternador engancha, las luces dejan de parpadear y el suelo vibra parejo'], paso: 'w',
    pasos: {
      y: ['¿Por cuánto se multiplican los kelvin al apretar el aire?', 'La relación de presiones elevada a 0,2857.', 'Un solo número para las dos máquinas. Guárdalo con todos sus decimales: lo vas a usar cuatro veces.'],
      T2s: ['¿A cuánto saldría de un compresor sin un solo roce?', 'La del aire que entra, por ese número.', 'Nadie tiene este compresor. Sirve de regla para medir el tuyo.'],
      T2: ['¿Y del que tienes delante?', 'La de entrada, más el salto perfecto repartido entre el rendimiento.', 'Los años se notan en el termómetro. Si uno perfecto sube 90 grados, uno del 90 % sube 100.'],
      T4s: ['¿Hasta dónde bajaría una turbina sin roces?', 'La de la llama, entre el mismo número.', 'Con el gas tan caliente, la misma escalera de presión da muchos más grados. De ahí sale el negocio.'],
      T4: ['¿Y la tuya?', 'La de la llama, menos la parte del salto que sabe aprovechar.', 'Lo que no aprovecha se va más caliente por el escape. Se nota si acercas la mano.'],
      w: ['¿Cuánta carga puede llevar cada kilo de aire?', 'Los grados que baja la turbina menos los que sube el compresor, en energía.', 'Son dos números grandes y muy parecidos. La resta es pequeña y delicada: aquí es donde duelen los años.'],
      qa: ['¿Cuánto gas quema?', 'Los grados desde la salida real del compresor hasta la llama, en energía.', 'El compresor viejo calienta de más, y ese calor ahorra un poco de fuego. Es un consuelo muy caro.'],
      eta: ['¿Se repara o se jubila?', 'Lo que da entre lo que quema.', 'De cada cien de gas, cuántos llegan al alternador. Compáralo con el de una perfecta y verás qué parte es culpa de los roces.'],
    },
  },
  'brayton-regenerado': {
    historia: 'El escape de una turbina derrite la nieve del tejado de enfrente. Un vendedor de intercambiadores dice que ese calor vale dinero. Hay que cerrar la válvula de gas justo lo que toca, ni más ni menos.',
    sobran: [d('A', 420, 'm²', 'Superficie del regenerador', 'placa|el costado del regenerador'), d('p_a', 98, 'kPa', 'Presión atmosférica', 'manometro|la pared de la sala')],
    fin: ['La válvula de gas de la cámara', 'La llama se queda corta, la turbina pierde fuelle y el tono se cae', 'El gas sobra, los álabes pasan del naranja al blanco y salta la alarma', 'La llama se encoge, la máquina sigue igual de fuerte y el tejado de enfrente vuelve a helarse'], paso: 'qa',
    pasos: {
      y: ['¿Qué hace la presión con los kelvin?', 'Los multiplica por la relación de presiones elevada a 0,2857.', 'El mismo arranque de siempre. El intercambiador no cambia nada en las dos ruedas.'],
      T2: ['¿Cómo de caliente llega el aire al intercambiador?', 'La de entrada, más el salto perfecto entre el rendimiento.', 'Es el lado frío del aparato. Cuanto más caliente llegue, menos sitio hay para recuperar.'],
      T4: ['¿Y el escape?', 'La de la llama menos la parte del salto que aprovecha la turbina.', 'Es el lado caliente. Mira ahora mismo cuál de los dos está más caliente: si no es este, no compres nada.'],
      T2r: ['¿A cuánto entra el aire en el fuego?', 'La del compresor, más una parte del camino hasta la del escape.', 'Si hay 100 grados entre los dos y el aparato es del 80 %, el aire sube 80. Llegar a los 100 pediría un aparato infinito.'],
      qa: ['¿Cuánto abres el gas?', 'Los grados que faltan desde ahí hasta la llama, en energía.', 'Todo lo que ha puesto el escape ya no lo pones tú.'],
      eta: ['¿Tenía razón el vendedor?', 'El mismo trabajo de antes, entre el fuego de ahora.', 'La potencia no se ha movido: las ruedas ven las mismas temperaturas. Lo que ha encogido es la factura.'],
    },
  },
  'brayton-fraccion': {
    historia: 'El alcalde pregunta por qué una turbina «de tantos megavatios» entrega más o menos la mitad. Nadie le ha contado quién se queda con el resto.',
    sobran: [d('n', 9600, 'rpm', 'Régimen del eje', 'placa|el cuentavueltas'), d('T_n', 24, '°C', 'Temperatura de la nave', 'termometro|la pared de la nave')],
    fin: ['La aguja que marca la tajada del compresor', 'El compresor se queda sin fuerza, el aire vuelve hacia atrás y la máquina ladra', 'Al compresor le sobra fuerza y a las farolas les falta: medio pueblo a oscuras', 'El compresor coge lo suyo, el resto baja por el cable y se encienden las farolas'], paso: 'fr',
    pasos: {
      T2: ['¿Cuánto se calienta el aire en la rueda de delante?', 'La de entrada, por uno más el salto perfecto entre el rendimiento.', 'Los grados que sube el aire son lo que cuesta mover esa rueda. No hace falta otro contador.'],
      T4: ['¿Y cuánto se enfría el gas en la de atrás?', 'La de la llama, menos la parte aprovechada del salto.', 'Los grados que baja el gas son lo que cobra la turbina.'],
      fr: ['¿Qué parte se queda el compresor?', 'Los grados que sube uno entre los grados que baja la otra.', 'Mismos kilos, mismo aire: compararlos es comparar dos termómetros. Suele ser más de la mitad, y ni sale en el folleto.'],
      eta: ['¿Y qué parte del gas llega a las farolas?', 'Lo que sobra entre lo que se ha calentado el aire con fuego.', 'Ahora mira la factura entera: lo que se va al cable, dividido entre lo que se quema.'],
      T2r: ['Si pasas el escape por un intercambiador, ¿a cuánto entra el aire en la cámara?', 'La del compresor, más la parte recuperada del camino hasta el escape.', 'El escape iba a la calle. Que se entretenga un momento junto al aire que va a la llama.'],
      etar: ['¿Se nota en la factura?', 'El mismo sobrante, entre menos fuego.', 'Arriba no cambia nada. Abajo, menos grados que pagar.'],
    },
  },
  'eficacia-necesaria': {
    historia: 'El cliente ha dibujado la turbina él mismo y ha apuntado con rotulador a cuánto quiere que entre el aire en la cámara. Alguien tiene que decirle si ese intercambiador se puede comprar.',
    sobran: [d('m_i', 5200, 'kg', 'Peso del intercambiador', 'balanza|la plataforma del camión'), d('p_a', 101, 'kPa', 'Presión atmosférica', 'manometro|la pared de la sala')],
    fin: ['El selector de tamaño del intercambiador', 'Se queda pequeño: el aire entra tibio y la llama ruge para compensar', 'No cabe por la puerta y el camión se lo lleva de vuelta', 'Encaja, los tornillos entran a la primera y la llama se encoge'], paso: 'eps',
    pasos: {
      T2: ['¿Con qué temperatura llega el aire al aparato?', 'La de entrada, más el salto perfecto entre el rendimiento.', 'Este es el suelo. Por debajo de aquí no hay nada que hablar.'],
      T4: ['¿Y qué ofrece el escape?', 'La de la llama, menos lo que aprovecha la turbina.', 'Este es el techo. Nadie calienta nada por encima de lo que tiene a mano.'],
      eps: ['¿Qué parte de ese hueco te están pidiendo?', 'Lo que hay que subir entre lo que hay disponible.', 'Entre 0,7 y 0,9 se compra. Más de 0,95 es un edificio. Más de 1 es un milagro.'],
      qa: ['Si lo consigues, ¿cuánto fuego queda por poner?', 'De la temperatura del rotulador hasta la llama, en energía.', 'La parte de abajo la ha pagado el escape.'],
      eta: ['¿Y qué le prometes al cliente?', 'El trabajo de las ruedas entre el fuego que queda.', 'El trabajo es el que era antes de comprar nada. Solo cambia por cuánto divides.'],
    },
  },
  'brayton-max-trabajo': {
    historia: 'Un dron grande lleva una turbina del tamaño de una sandía y cada gramo cuenta. Los álabes tienen un tope de temperatura. Hay que elegir cuánto apretar el aire para que esa sandía dé todo lo que tiene.',
    sobran: [d('m_d', 38, 'kg', 'Peso del dron', 'balanza|la báscula del taller'), d('D', 0.29, 'm', 'Diámetro de la turbina', 'regla|la carcasa')],
    fin: ['La rueda que fija la relación de compresión', 'Silbido flojo: la turbina casi no tiene escalera que bajar y el dron no despega', 'El compresor se lo come todo, el tono se ahoga y las hélices se quedan lacias', 'El dron se despega del suelo y tira de la correa'], paso: 'pi',
    pasos: {
      y: ['¿Cuánto conviene que se caliente el aire al apretarlo?', 'La raíz de la llama entre la calle, rebajada por lo malas que son las dos ruedas.', 'Si aprietas poco no hay salto; si aprietas mucho no cabe fuego. Con ruedas perfectas y cuatro veces más llama que calle, el punto es justo el doble.'],
      pi: ['¿Y eso cuánta presión es?', 'Ese número, elevado a tres y medio.', 'La temperatura se mueve poco y la presión mucho. Doblar los kelvin pide once veces más presión.'],
      T2: ['¿A cuánto deja el aire tu compresor?', 'La de entrada, más el salto perfecto entre el rendimiento.', 'Ya está elegido el punto. Desde aquí es una turbina como cualquier otra.'],
      T4: ['¿Y a cuánto sale por detrás?', 'La de la llama, menos la parte aprovechada del salto.', 'Con ruedas perfectas saldría igual que el aire del compresor. Con las tuyas, algo más caliente.'],
      w: ['¿Cuánto da cada kilo en el mejor punto?', 'Lo que baja la turbina menos lo que sube el compresor, en energía.', 'De aquí no pasa. Mueve la rueda un pelo hacia cualquier lado y da menos.'],
      eta: ['¿Y el depósito, cuánto dura?', 'El trabajo entre el fuego.', 'Este punto da lo máximo, no gasta lo mínimo. Apretando más, el dron volaría más rato pero con menos fuerza.'],
    },
  },
  'limite-regeneracion': {
    historia: 'Un fabricante quiere vender el mismo kit de recuperación de calor para todas sus turbinas. En las que más aprietan, los clientes devuelven el kit porque el consumo sube. Hay que grabar en la caja hasta cuál vale.',
    sobran: [d('\\varepsilon_R', 0.8, '-', 'Eficacia del kit', 'placa|la caja del kit'), d('p_a', 101, 'kPa', 'Presión atmosférica', 'manometro|la pared del taller')],
    fin: ['El sello que graba la relación máxima en la caja', 'El kit se queda fuera de máquinas en las que habría funcionado: cajas muertas de risa en el almacén', 'Lo montan donde no toca: el escape sale más caliente que antes y el gas vuela', 'El sello cae, suena seco, y dejan de llegar devoluciones'], paso: 'pi',
    pasos: {
      y: ['¿Cuándo deja de haber calor que recuperar?', 'Cuando el aire apretado y el escape están igual: el cuadrado de ese número es la llama entre la calle.', 'Apretar calienta el aire y enfría el escape, los dos por el mismo factor. Van al encuentro, y se juntan a medio camino.'],
      pi: ['¿Qué número se graba en la caja?', 'Ese cociente elevado a tres y medio.', 'El cliente no sabe de temperaturas, lee la placa de su compresor. Pásalo a presiones y apunta que vale por debajo.'],
      T24: ['¿A cuánto se cruzan los dos?', 'La raíz de la fría por la caliente.', 'Por abajo multiplicas y por arriba divides. Si las dos cuentas no dan lo mismo, algo has hecho mal.'],
      w: ['¿Y qué da la máquina justo ahí?', 'La llama, menos dos veces la del cruce, más la calle, en energía.', 'Sorpresa: es el punto donde más da. Donde más potencia sacas, el kit no sirve de nada.'],
    },
  },
  'limite-regeneracion-real': {
    historia: 'La caja del kit llevaba el límite de una turbina perfecta. Un cliente protesta: en la suya, que tiene roces, el número no cuadra. Toca grabar uno a su medida.',
    sobran: [d('\\varepsilon_R', 0.85, '-', 'Eficacia del kit', 'placa|la caja del kit'), d('T_n', 26, '°C', 'Temperatura del taller', 'termometro|la pared del taller')],
    fin: ['El sello con el límite a medida', 'El kit se queda en la caja cuando aún ahorraba', 'El aire sale del aparato más frío de lo que entró y la llama ruge', 'Las dos agujas, aire y escape, se tocan y se quedan pegadas'], paso: 'pi',
    pasos: {
      a: ['¿Qué pesa lo que calienta el compresor?', 'La temperatura de la calle, entre el rendimiento del compresor.', 'Iguala el aire que sale del compresor y el gas que sale de la turbina, y ordénalo. Este es el trozo que crece más deprisa cuando aprietas.'],
      b: ['¿Y las pérdidas de las dos?', 'Lo que desperdicia el compresor y lo que desperdicia la turbina, los dos restando.', 'Con máquinas perfectas esto sería cero y la cuenta, una raíz. Todo lo que sale aquí son roces.'],
      y: ['¿Dónde se tocan las dos agujas?', 'La solución de siempre de una ecuación de segundo grado, la positiva.', 'Una de las dos soluciones es negativa, y una temperatura no se multiplica por algo negativo. Fuera.'],
      pi: ['¿Qué número se graba?', 'Ese cociente elevado a tres y medio.', 'En la placa del compresor pone presiones. Un error pequeño aquí se agranda: no redondees antes.'],
      T2: ['¿Seguro que se tocan ahí?', 'La salida real del compresor con ese número.', 'Hazlo también por el lado de la turbina. Si no salen iguales, el sello está mal.'],
    },
  },
  'brayton-etapas': {
    historia: 'Una central nueva lleva de todo: dos compresores con radiador en medio, dos quemadores y un intercambiador en el escape. El operador tiene delante una carga que no sabe a cuánto poner.',
    sobran: [d('T_w', 16, '°C', 'Agua del radiador', 'termometro|el circuito del radiador'), d('L_e', 14, 'm', 'Longitud del eje', 'regla|la bancada')],
    fin: ['La palanca de carga del alternador', 'Las cuatro ruedas se aceleran a la vez y salta el corte', 'El segundo compresor se ahoga, eructa y tira del resto', 'Los dos quemadores se ponen azules y la aguja no se mueve'], paso: 'w',
    pasos: {
      pm: ['¿Dónde paras a refrescar el aire?', 'La raíz de la presión de abajo por la de arriba.', 'Que las dos subidas multipliquen lo mismo. De 1 a 9 se para en 3: por tres y por tres.'],
      y: ['En cada escalón, ¿cuánto cambian los kelvin?', 'La relación de un solo escalón, elevada a 0,2857.', 'Hay cuatro ruedas y todas ven el mismo salto. Haces una cuenta y tienes las cuatro.'],
      T2: ['¿A cuánto sale el aire de cada compresor?', 'La de entrada, más el salto perfecto entre el rendimiento.', 'Al segundo le llega el aire tan fresco como al primero. Por eso los dos termómetros marcan lo mismo.'],
      T4: ['¿Y el gas de cada turbina?', 'La de la llama, menos la parte aprovechada del salto.', 'Las dos entran a tope gracias al segundo quemador. El escape acaba muy caliente, y eso ahora es bueno.'],
      w: ['¿Qué carga aguanta?', 'Dos veces lo que da una pareja de turbina y compresor.', 'Hay dos de cada. Si cuentas una sola pareja, el alternador se te embala.'],
      T2r: ['¿Cuánto calor le robas al escape?', 'La del compresor, más la parte recuperada del camino hasta el escape.', 'Aire fresco y escape ardiendo: nunca vas a tener un hueco mejor que aprovechar.'],
      qa: ['¿Cuánto queman los dos quemadores?', 'Lo que falta hasta la llama en el primero, más lo que se enfrió en la primera turbina.', 'El segundo devuelve al gas justo lo que le quitó la primera turbina. Son dos bocas de gas y dos contadores.'],
      eta: ['¿Ha merecido la pena tanto tubo?', 'Todo el trabajo entre todo el fuego.', 'Compáralo con el de una turbina sencilla entre los mismos extremos. Si te da por encima de 0,7, te falta un contador.'],
    },
  },
  'presion-intermedia-dos': {
    historia: 'Un club de paintball llena sus botellas con un compresor que se pone al rojo. Alguien propone usar dos con un radiador en medio. Falta decidir a qué presión se pasa de uno a otro.',
    sobran: [d('V', 90, 'L', 'Volumen del calderín', 'placa|la chapa del calderín'), d('\\phi', 58, '%', 'Humedad del local', 'higrometro|la pared del local')],
    fin: ['La válvula que tara el paso entre compresores', 'El segundo se lleva casi todo, se calienta y empieza a oler a goma', 'El primero carga con todo, tiembla y desplaza la bancada', 'Los dos marcan la misma temperatura y suenan al unísono'], paso: 'pm',
    pasos: {
      pm: ['¿A qué presión le pasas el aire al segundo?', 'La raíz de la presión del principio por la del final.', 'No es la mitad del camino en bares, sino en «veces». Entre 1 y 100 es 10, no 50.'],
      T2: ['¿Cómo de caliente sale el aire de cada uno?', 'La de entrada, más el salto perfecto de un solo escalón entre el rendimiento.', 'El radiador deja al segundo en la misma casilla de salida. Con saber uno sabes el otro.'],
      w2: ['¿Cuánto gastan entre los dos?', 'Dos veces los grados que sube uno, en energía.', 'El radiador tira calor, pero no tira del enchufe. Los compresores, sí, y son dos iguales.'],
      w1: ['¿Y cuánto gasta el que había?', 'Toda la subida de una vez, entre el rendimiento.', 'Cada bar de los últimos lo ganas empujando aire ya caliente e hinchado. Por eso se ponía rojo.'],
      ah: ['¿Compensa comprar el segundo?', 'Uno menos lo que gastas ahora entre lo que gastabas.', 'De cada cien de luz, cuántos dejas de pagar. Un tercero ahorraría algo más, pero cada vez menos.'],
    },
  },
  'isoterma-adiabatica': {
    historia: 'Dos socios discuten. Uno quiere forrar el compresor para que no pierda calor. El otro quiere meterlo en agua fría. Los dos creen que así se ahorra luz.',
    sobran: [d('V', 200, 'L', 'Volumen del calderín', 'placa|la chapa del calderín'), d('T_w', 14, '°C', 'Agua del cubo', 'termometro|el cubo de agua')],
    fin: ['La aguja de la apuesta: cuánta luz se ahorra', 'El contador corre menos de lo que has dicho y el socio del agua te reclama', 'Has prometido de más y el socio del forro no te deja olvidarlo', 'El contador se para justo en tu marca y alguien paga los cafés'], paso: 'ah',
    pasos: {
      wi: ['Si el aire no se calienta nunca, ¿cuánto cuesta?', 'La constante del aire por la temperatura, por el logaritmo de cuántas veces sube la presión.', 'Frío, el aire se queda pequeño. Pasar de 1 a 2 bar cuesta lo mismo que pasar de 4 a 8.'],
      T2: ['Y forrado, ¿a cuánto llega?', 'La de entrada, por cuántas veces sube la presión elevado a 0,2857.', 'No se escapa nada, así que todo tu esfuerzo se queda dentro. Lo vas a leer en el termómetro.'],
      wa: ['¿Cuánto ha costado así?', 'Los grados que ha subido, por lo que vale cada uno.', 'Sin fugas de calor, el termómetro es el contador de la luz.'],
      ah: ['¿Quién tenía razón?', 'Uno menos lo que gasta el del agua entre lo que gasta el del forro.', 'El forro conserva calor que nadie te ha pedido y que hincha el aire que aún tienes que empujar.'],
      wb: ['¿Y si en vez de aire fuera agua?', 'Lo que abulta un kilo por lo que sube la presión.', 'El agua no encoge ni se hincha: son unos pocos julios por escalón. Por eso subir agua a presión sale casi gratis.'],
    },
  },
  ericsson: {
    historia: 'Un inventor trae una máquina que comprime sin calentar y expande sin enfriar, con un intercambiador que asegura que es perfecto. Quiere que le firmes el rendimiento. Luego preguntas qué pasa si el intercambiador se rompe.',
    sobran: [d('p_1', 1, 'bar', 'Presión baja', 'manometro|la tubería fría'), d('m_v', 85, 'kg', 'Peso del volante', 'balanza|el volante de inercia')],
    fin: ['La rueda de gas con el intercambiador roto', 'La turbina se enfría, deja de tirar y el volante se para', 'Llamarada: el gas sobra y el tubo se pone blanco', 'El volante gira igual que antes, aunque el contador de gas vuela'], paso: 'qs',
    pasos: {
      wt: ['¿Cuánto da el gas si lo mantienes al rojo mientras se suelta?', 'La constante del aire por la temperatura de la llama, por el logaritmo de cuántas veces baja la presión.', 'No se enfría, así que no se encoge: empuja igual de gordo hasta el final. A cambio hay que calentarlo sin parar.'],
      wc: ['¿Y cuánto cuesta apretarlo si lo mantienes frío?', 'Lo mismo, con la temperatura de la calle.', 'Misma escalera, con el aire encogido. Si la llama es cinco veces la calle, cuesta la quinta parte.'],
      w: ['¿Qué queda en el volante?', 'La constante del aire, por la diferencia de temperaturas, por ese logaritmo.', 'Soltar en caliente menos apretar en frío. Ninguna otra máquina entre esas presiones saca tanto.'],
      eta: ['¿Le firmas el rendimiento?', 'Uno menos la calle entre la llama.', 'Con el intercambiador perfecto, el gas que baja calienta entero al que sube. Solo pagas la expansión. Es el tope de cualquier máquina.'],
      qs: ['Se rompe el intercambiador. ¿Cuánto gas hace falta?', 'Calentar el aire desde la calle hasta la llama, más mantenerlo caliente mientras empuja.', 'El trozo de la calle a la llama lo ponía el escape, gratis. Ahora lo pones tú, y es más de la mitad.'],
      es: ['¿Y el rendimiento?', 'El mismo trabajo entre todo ese gas.', 'El volante no nota nada. La factura sí: aquí se ve que lo mágico no eran las ruedas, era el intercambiador.'],
    },
  },
  'dos-ejes': {
    historia: 'Entre las dos turbinas de una central hay un manómetro roto. El técnico quiere tarar la válvula de seguridad de ese tramo «a ojo, por la mitad». Los de la turbina de alta sudan.',
    sobran: [d('n_b', 3000, 'rpm', 'Régimen del eje de baja', 'placa|el alternador'), d('T_n', 29, '°C', 'Temperatura de la nave', 'termometro|la pared de la nave')],
    fin: ['El tarado de la válvula entre turbinas', 'La válvula se abre en marcha, el gas silba y la turbina de baja se queda sin fuerza', 'La válvula no salta nunca, ni cuando debe: la carcasa cruje', 'La aguja nueva sube, se para rozando la marca y ahí se queda'], paso: 'p4m',
    pasos: {
      T2: ['¿Cuánto trabajo pide el compresor de alta?', 'Su entrada fresca, más el salto de su propio escalón entre el rendimiento.', 'Solo sube desde el radiador hasta la cámara. Lo de antes es cosa del otro compresor.'],
      T4m: ['¿Cómo sale el gas de la turbina que lo mueve?', 'La de la llama, menos los grados que ha subido el aire en ese compresor.', 'Están atornillados al mismo eje y ese eje no sale a ninguna parte. Lo que uno pide, el otro lo da.'],
      T4ms: ['¿Cuánto habría bajado una turbina sin roces?', 'La de la llama, menos ese salto entre el rendimiento.', 'La tuya necesita más presión para dar lo mismo. Para saber cuánta, disfrázala de una perfecta que baja más grados.'],
      p4m: ['¿Qué marcaría el manómetro roto?', 'La presión alta, por lo que baja la perfecta elevado a tres y medio.', 'Nadie ha elegido esta presión: ha salido sola de lo que pide el compresor. Por la mitad no sale.'],
      T4: ['¿A cuánto llega al escape?', 'La de entre turbinas, menos la parte aprovechada del segundo salto.', 'La segunda turbina empieza donde la primera la deja, ya sin otro quemador que ayude.'],
      w: ['¿Qué llega al alternador?', 'Lo que baja la segunda turbina menos lo que pide el primer compresor, en energía.', 'El eje de alta está en paz consigo mismo. Mira solo el otro.'],
    },
  },
  'brayton-inverso': {
    historia: 'Un camión de helados lleva un frigorífico que funciona solo con aire. El conductor dice que tira más del motor que el propio camión. Hay que ajustar la toma de fuerza antes de que se derrita el género.',
    sobran: [d('V', 18, 'm³', 'Volumen de la cámara', 'regla|la caja del camión'), d('\\phi', 35, '%', 'Humedad de la cámara', 'higrometro|la cámara fría')],
    fin: ['La rueda de la toma de fuerza', 'La rueda se para, el aire sale tibio y empieza a gotear por la puerta', 'Se embala, las tuberías se cubren de hielo y la turbina se agarrota', 'Sale un soplo blanco, la escarcha crece despacio y nada gotea'], paso: 'w',
    pasos: {
      T2: ['¿Cuánto se calienta el aire al apretarlo?', 'La de la cámara, más el salto perfecto entre el rendimiento.', 'Para sacar frío empiezas calentando. Tiene que quedar más caliente que la calle, o la calle no se llevaría nada.'],
      T4: ['¿Y cómo de frío lo suelta la rueda?', 'La de salida del radiador, menos la parte aprovechada del salto.', 'Aire templado que tiene que empujar una rueda: paga con lo que lleva encima y sale helado.'],
      q: ['¿Cuánto calor se lleva de los helados?', 'Los grados que se calienta el aire dentro de la cámara, en energía.', 'Entra helado y sale como la cámara. Lo que ha subido es lo que les ha quitado.'],
      w: ['¿Cuánto tira del motor?', 'Lo que gasta el compresor menos lo que devuelve la rueda.', 'Las dos van en el mismo eje. Lo que la rueda empuja, no lo pone el camión.'],
      eps: ['¿Exagera el conductor?', 'El frío que saca entre lo que tira.', 'Una nevera normal saca tres por cada uno que gasta. Si aquí sale menos de uno, el conductor tiene razón.'],
      ei: ['¿Y si no tuviera roces?', 'Uno, entre lo que pasa de uno el factor de temperaturas.', 'Mira cuánto se hunde la de verdad. Restas dos trabajos parecidos y cada roce cuenta doble.'],
    },
  },
  'brayton-inverso-cabina': {
    historia: 'Avión lleno, parado al sol, con retraso. El aire que viene del motor quema y en la fila 23 ya se abanican con las instrucciones. Hay que abrir la rejilla con el frío justo.',
    sobran: [d('N', 174, '-', 'Pasajeros a bordo', 'placa|la lista de embarque'), d('\\phi', 44, '%', 'Humedad de la cabina', 'higrometro|el pasillo')],
    fin: ['El mando de frío de la cabina', 'El aire sale templado y suben los murmullos por el pasillo', 'Cae niebla de las rejillas y la fila 23 pide mantas', 'La niebla asoma un segundo, desaparece y dejan de abanicarse'], paso: 'Q',
    pasos: {
      T2: ['¿Cómo queda el aire del motor tras el primer radiador?', 'La del motor, menos una parte del camino hasta la de la pista.', 'Viene a más de 200 grados. El aire de la calle, aunque sea agosto, le parece fresco.'],
      T3: ['¿Para qué apretarlo otra vez? ¿A cuánto sale?', 'La de antes, más el salto perfecto entre el rendimiento.', 'Parece ir al revés. Pero más caliente, el segundo radiador le saca más calor; y más apretado, la rueda tendrá más que soltar.'],
      T4: ['¿Y tras el segundo radiador?', 'La de salida del compresor, menos una parte del camino hasta la de la pista.', 'Vuelve casi a la temperatura de la pista, y con mucha más presión que al principio. Ahí está la trampa buena.'],
      T5: ['¿A cuánto sale de la rueda?', 'La de antes, menos la parte aprovechada del salto hasta la presión de cabina.', 'Toda esa presión se gasta empujando la rueda. El aire lo paga y baja de cero.'],
      Q: ['¿Cuánto frío llega a la gente?', 'Los kilos por segundo, por lo que vale un grado, por lo que falta hasta la temperatura de cabina.', 'Un aire a 40 bajo cero que tiene que acabar a 24 puede tragarse mucho calor por el camino.'],
      W: ['¿Hay que enchufar algo para mover el compresor?', 'Lo que da la rueda menos lo que pide el compresor.', 'La rueda se basta y aún le sobra para mover el ventilador de los radiadores. Lo que paga la fiesta es la presión que viene del motor.'],
    },
  },
  'gas-regenerativa-frio': {
    historia: 'Un laboratorio guarda muestras que se estropean por encima de −80 °C. Su frigorífico solo mueve aire y tiene un tubo dentro de otro que nadie entiende. Hoy se ha soltado el sensor del punto más frío.',
    sobran: [d('T_w', 15, '°C', 'Agua del enfriador', 'termometro|el tubo de agua'), d('L_r', 6.5, 'm', 'Longitud del regenerador', 'regla|el tubo doble')],
    fin: ['El dial del punto de escarcha', 'La alarma se cree que hay fuga y descongela la cámara', 'La alarma no salta aunque las muestras se ablanden', 'Una nube blanca resbala por el borde y el dial se queda inmóvil'], paso: 'T5',
    pasos: {
      T4: ['¿Para qué sirve ese tubo dentro de otro?', 'El gas que va a la turbina baja una parte del camino hasta la temperatura del gas que vuelve.', 'El que ya ha enfriado las muestras sale todavía muy frío. Antes de dejarlo ir, que enfríe al siguiente.'],
      T5: ['¿Hasta dónde llega entonces la rueda?', 'La de entrada a la turbina, menos la parte aprovechada del salto.', 'La rueda baja siempre la misma proporción. Si empieza a 170 en vez de a 300, acaba muchísimo más abajo.'],
      q: ['¿Cuánto calor les quita a las muestras?', 'Los grados que se calienta el gas dentro de la cámara, en energía.', 'Solo cuenta lo que pasa dentro. Lo que se calienta después, en el tubo doble, ya no es de las muestras.'],
      T1: ['¿Y cómo vuelve el gas al compresor?', 'La de salida de la cámara, más los grados que perdió el otro.', 'Lo que uno suelta el otro lo coge. Llega casi templado: el compresor ni sabe que hay frío ahí dentro.'],
      w: ['¿Cuánto cuesta mantener esto en marcha?', 'Lo que pide el compresor menos lo que devuelve la rueda.', 'El compresor trabaja con aire templado y gordo; la rueda, con aire helado y pequeño. La ayuda es escasa.'],
      eps: ['¿Sale caro?', 'El frío entre lo que gastas.', 'Carísimo. Cuanto más abajo quieres sacar calor, más pagas por cada pizca.'],
    },
  },
  turborreactor: {
    historia: 'Reactor atornillado al banco, cascos puestos. La tobera del jefe es un simple cono que se estrecha; la tuya se estrecha y luego se abre. Hay que ajustar el sensor del chorro antes de dar gas a fondo.',
    sobran: [d('m_m', 415, 'kg', 'Peso del motor', 'balanza|el anclaje del banco'), d('L', 2.6, 'm', 'Longitud del motor', 'regla|la bancada')],
    fin: ['El fondo de escala del sensor de velocidad', 'La aguja se estrella contra el tope y se dobla', 'La aguja casi no se separa del cero y no se entera de nada', 'El chorro se llena de rombos de luz y la aguja se clava en su sitio'], paso: 'c5',
    pasos: {
      T2: ['¿A cuánto llega el aire apretado?', 'La de entrada, más el salto perfecto entre el rendimiento.', 'Fíjate en cuántos grados ha subido. Esa cifra manda en la turbina.'],
      T4: ['¿Qué le quita la turbina al gas?', 'Los mismos grados que ha subido el aire en el compresor.', 'La turbina no trabaja para el avión, trabaja para la rueda de delante. Cobra lo justo y deja pasar el resto.'],
      T4s: ['¿Y si la turbina fuera perfecta?', 'La de la llama, menos ese salto entre el rendimiento.', 'Tu turbina gasta la misma presión que una perfecta que bajara algún grado más. Busca esa.'],
      p4: ['¿Cuánta presión queda para el chorro?', 'La de la cámara, por lo que baja la perfecta elevado a tres y medio.', 'Todo lo que pase de un bar es combustible para correr. Una turbina peor te deja menos.'],
      T5: ['¿Cómo de frío sale el chorro?', 'La de tras la turbina, por lo que cae la presión elevado a 0,2857.', 'Sale a cientos de grados, y aun así es la parte fría del motor. Lo que ha bajado se ha ido en correr.'],
      c5: ['¿A qué velocidad sale?', 'La raíz del doble de lo que ha bajado en la tobera, en energía.', 'Quinientos grados cambiados por un kilómetro por segundo. Nadie corre tanto sin enfriarse.'],
      M: ['¿Rompe la barrera del sonido?', 'Esa velocidad entre la del sonido dentro del propio chorro.', 'El sonido va más deprisa en gas caliente. Mídelo con la temperatura del chorro, no con la de la calle.'],
      cs: ['¿Y qué habría hecho el cono del jefe?', 'Quedarse en la velocidad del sonido del gas justo en la boca.', 'Un tubo que solo se estrecha no pasa del sonido. Se atasca, y el gas revienta fuera con la presión que le sobraba.'],
    },
  },
  'turborreactor-empuje': {
    historia: 'El piloto se queja de que el avión «no empuja». El motor quema lo que debe y el chorro sale que asusta. Hay que tarar la balanza que mide cuánto tira de verdad.',
    sobran: [d('m_a', 7400, 'kg', 'Peso del avión', 'balanza|la rampa'), d('b', 11.2, 'm', 'Envergadura', 'regla|las alas')],
    fin: ['El contrapeso de la balanza de empuje', 'El motor arranca la balanza de un tirón y suenan los pernos', 'La balanza no se levanta y el piloto vuelve a quejarse', 'La balanza flota, tiembla un segundo y se queda a nivel'], paso: 'E',
    pasos: {
      T4: ['¿Qué deja la turbina después de pagar al compresor?', 'La de la llama, menos lo que calienta el aire el compresor de verdad.', 'Primero se paga la rueda de delante. Sin ella no hay motor.'],
      p4: ['¿Con cuánta presión entra el gas en la tobera?', 'La de la cámara, por lo que habría bajado una turbina perfecta elevado a tres y medio.', 'La turbina de verdad gasta más presión que la perfecta para dar lo mismo. Hay que pasar por la perfecta para saber cuánta.'],
      c9: ['¿A cuánto sale el chorro?', 'La raíz del doble de lo que baja la temperatura en la tobera, en energía.', 'La presión que queda se cambia por prisa hasta igualar la calle.'],
      E: ['¿Cuánto tira del avión?', 'Los kilos por segundo, por lo que ha subido la velocidad de cada uno.', 'El aire ya venía corriendo hacia el motor. Solo cuenta lo que tú le añades, como quien empuja un columpio en marcha.'],
      Pp: ['¿Qué potencia le llega al avión?', 'Lo que tira, por lo rápido que va el avión.', 'Con el avión frenado en pista, tirar tira igual, pero no hace nada útil. La potencia necesita que se mueva.'],
      Pk: ['¿Y cuánta ha metido el motor en el aire?', 'La mitad de los kilos por segundo, por la diferencia de los cuadrados.', 'Detrás queda una estela corriendo sola por el cielo. Eso también lo ha pagado el queroseno.'],
    },
  },
  turboeje: {
    historia: 'Helicóptero de rescate, aviso en la montaña. El piloto pregunta cuánto combustible carga: si se queda corto no vuelve, y si se pasa no puede subir a los heridos.',
    sobran: [d('D', 10.2, 'm', 'Diámetro del rotor', 'regla|las palas'), d('T_a', 9, '°C', 'Temperatura de la plataforma', 'termometro|el poste de la plataforma')],
    fin: ['El corte de la manguera de repostaje', 'La luz de reserva se enciende sobre el valle, a mitad de vuelta', 'El rotor gira a tope y los patines no se despegan', 'Se levanta polvo, los patines se separan del suelo y se va'],
    pasos: {
      Pf: ['¿Cuánto fuego hay ahí dentro?', 'Los kilos por segundo, por lo que da cada kilo al arder.', 'Un vasito de queroseno por segundo, ardiendo sin parar. Es el fuego de cientos de estufas a la vez.'],
      eta: ['¿Qué parte llega a las palas?', 'Lo que recibe el eje entre lo que arde.', 'El resto sale por el escape, y lo que pide el compresor ni lo ves. Tres de cada diez es lo habitual.'],
      sfc: ['¿Cuánto bebe por cada kilovatio en una hora?', 'Los kilos de una hora entre los kilovatios del eje.', 'Es el consumo a los cien de los motores que no tienen ruedas. Cuanto más bajo, mejor.'],
      mt: ['¿Cuánto cargas?', 'Lo que bebe por kilovatio y hora, por los kilovatios, por las horas.', 'Con esa cifra ya no necesitas saber nada del motor. Potencia y reloj.'],
    },
  },
};
/** Añade a un problema lo que se ve, se toca y se entiende en la máquina. */
const viste = p => ({ ...p, gen: r => {
  const g = p.gen(r), m = MUNDO[p.id];
  return { ...g, historia: m.historia, sobran: m.sobran, desenlace: { mando: m.fin[0], corto: m.fin[1], largo: m.fin[2], bien: m.fin[3], paso: m.paso || g.pasos.at(-1).id },
    pasos: g.pasos.map(s => ({ ...s, duda: m.pasos[s.id][0], lee: m.pasos[s.id][1], idea: m.pasos[s.id][2] })) };
} });
// Se juntan la física y lo que se ve.
export default {
  id: 'brayton', titulo: 'Ciclos en sistemas con flujo: Brayton', corto: 'Brayton', preguntas, derivaciones,
  conceptos: conceptos.map(c => ({ ...c, intuicion: INTUICION[c.id] })), problemas: problemas.map(viste),
};
