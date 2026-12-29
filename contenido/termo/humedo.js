// Aire húmedo y carta psicrométrica (tema 10 del 2.º parcial).
import { satT } from '../../nucleo/fluidos.js';
import { nt, n, entre, elige, redondea } from '../../nucleo/util.js';

const L = String.raw;
const ln = Math.log, K0 = 273.15, ATM = 1.01325, RA = 287.05, RV = 461.5;
const Q = (id, concepto, nivel, enunciado, opciones, porque) => ({ id, concepto, nivel, enunciado, opciones, correcta: 0, porque }); // la buena va la primera: el juego baraja
const mal = l => l.map(([tex, error]) => ({ tex, error }));
const tip = l => l.map(([valor, msg]) => ({ valor, msg }));
const D = (objetivo, tex, porque, falsos) => ({ objetivo, tex, porque, falsos: mal(falsos) });
const f = (tex, nombre, modo, cuando) => ({ tex, nombre, modo, cuando });

/* Propiedades: tabla de saturación del agua redondeada a 4 cifras, como en un enunciado. */
const ps = t => redondea(satT('Agua', t + K0).p / 1e5, 4);        // bar, t en °C (≥ 0,01)
const w = (pv, p) => 0.622 * pv / (p - pv);                        // kg/kg
const pvDe = (om, p) => om * p / (0.622 + om);
const ent = (t, om) => 1.005 * t + om * (2501 + 1.86 * t);         // kJ/kg a.s.
const tDe = (h, om) => (h - 2501 * om) / (1.005 + 1.86 * om);
/** Dos filas de tabla que encierran pv y su interpolación lineal. */
function rocio(pv, filas) {
  if (!filas) { let t = 0; while (ps(t + 1 || 1) <= pv) t++; const a = Math.max(t, 0.01); filas = [[a, ps(a)], [t + 1, ps(t + 1)]]; }
  const [[ta, pa], [tb, pb]] = filas;
  return { filas, t: ta + (tb - ta) * (pv - pa) / (pb - pa), txt: L`$p^*(${nt(ta)})=${nt(pa)}$ y $p^*(${nt(tb)})=${nt(pb)}$ bar`, datos: filas.map(([t, q]) => ({ s: `p^*(${nt(t)})`, v: q, u: 'bar', n: `Saturación a ${n(t)} °C` })) };
}
const pasoRocio = (R, extra = []) => ({
  id: 'Td', pide: 'Temperatura de rocío', s: 'T_D', u: '°C', valor: R.t, tolAbs: 0.25, formula: L`p^*(T_D)=p_v`, porque: L`Al enfriar a presión constante $p_v$ no cambia; el rocío es donde la saturación baja hasta $p_v$.`, pista: 'Interpola entre las dos filas de la tabla.',
  falsos: mal([[L`p^*(T_D)=\phi\,p_v`, L`$\phi$ ya está dentro de $p_v$.`], [L`p^*(T_D)=p`, 'Eso es la temperatura de ebullición a la presión total.'], [L`T_D=\phi\,T`, 'El rocío no es proporcional a la temperatura.']]), errores: tip(extra),
});

/* ───────────────────────────── CONCEPTOS ───────────────────────────── */
const conceptos = [
  {
    id: 'regla-fases', titulo: 'Regla de las fases de Gibbs',
    idea: 'Cuenta cuántas variables intensivas puedes elegir libremente. Cada fase de más te quita una.',
    teoria: [
      L`Con $c$ componentes y $\varphi$ fases en equilibrio quedan $l=c+2-\varphi$ grados de libertad. Aquí $\varphi$ es el número de fases, no la humedad relativa $\phi$. Solo cuenta variables intensivas: cuánta cantidad hay de cada fase no entra.`,
      L`Sale de restar ecuaciones a incógnitas. Incógnitas: $T$, $p$ y las $c$ fracciones de cada fase. Ecuaciones: en cada fase las fracciones suman 1, y cada componente tiene el mismo potencial químico en todas las fases.`,
      L`Agua pura: en una fase $l=2$; hirviendo $l=1$ (la $T$ fija la $p$); en el punto triple $l=0$. Con cuatro fases saldría $l=-1$: imposible en una sustancia pura.`,
      L`Aire húmedo sin gotas: dos componentes (el aire seco cuenta como uno porque su composición no cambia) y una fase, $l=3$. Hacen falta $p$, $T$ y una humedad. Con $p$ fijada, quedan dos datos, y tienen que ser independientes.`,
      L`Aire en equilibrio con agua líquida: $\varphi=2$ y $l=2$. Con $p$ y $T$ todo queda fijado, porque el aire está saturado.`,
    ],
    formulas: [f(L`l+\varphi=c+2`, 'Regla de las fases', 'deduce', 'Contar cuántos datos fijan un estado')],
    trampa: L`Dar dos datos que son el mismo: $\omega$ y $T_D$ a presión fijada dependen solo de $p_v$. Tener dos números no es tener dos datos.`,
  },
  {
    id: 'dos-gases', titulo: 'Aire húmedo: dos gases en el mismo volumen',
    idea: 'Aire seco y vapor llenan el mismo volumen a la misma temperatura, cada uno a su presión. El barómetro marca la suma.',
    teoria: [
      L`El aire seco se trata como un solo gas, $M_a=28{,}964$ kg/kmol. El agua es el otro, $M_v=18{,}015$.`,
      L`El vapor está muy diluido y a presión muy baja (unas centésimas de bar), así que se porta como gas ideal aunque esté a punto de condensar.`,
      L`Modelo de Dalton: $p_aV=m_aR_aT$ y $p_vV=m_vR_vT$, con $R_a=287{,}05$ y $R_v=461{,}5$ J/(kg K). La presión total es $p=p_a+p_v$.`,
      L`Orden de magnitud: a 20 °C y 50 % de humedad, $p_v=0{,}0117$ bar, el 1,2 % del total. En una sala de 50 m³ son unos 58 kg de aire y menos de 1 kg de vapor.`,
      L`Para no equivocarte: con presión parcial va el volumen total. La masa de vapor de una sala sale de $p_v$ y todo $V$, no de $p$.`,
    ],
    formulas: [
      f(L`p=p_a+p_v`, 'Presión total', 'memoriza', 'Siempre'),
      f(L`p_aV=m_aR_aT,\qquad p_vV=m_vR_vT`, 'Gas ideal para cada uno', 'deduce', 'Pasar de volumen a masas'),
    ],
    trampa: L`Usar $R_a$ para el vapor o la presión total para el aire seco. Lo primero falla un 60 %; lo segundo, poco, pero falla.`,
  },
  {
    id: 'humedad-absoluta', titulo: 'Humedad absoluta y humedad molar',
    idea: L`$\omega$ son los kilos de vapor por kilo de aire seco. $\tilde\omega$ es lo mismo en moles.`,
    teoria: [
      L`La humedad absoluta (o específica) es $\omega=m_v/m_a$. El denominador es el aire seco, no la mezcla: en un climatizador el agua entra y sale, pero el aire seco no cambia. Es la base fija para los balances.`,
      L`Con gas ideal, mismo $V$ y misma $T$: $\omega=\frac{R_a}{R_v}\frac{p_v}{p_a}=\frac{M_v}{M_a}\frac{p_v}{p-p_v}=0{,}622\,\frac{p_v}{p-p_v}$.`,
      L`La humedad molar es $\tilde\omega=n_v/n_a=p_v/(p-p_v)$. Por tanto $\omega=0{,}622\,\tilde\omega$: como el agua pesa menos, el número en kilos es menor que en moles.`,
      L`No la confundas con la fracción molar de vapor, que divide por el total: $x_v=p_v/p=\tilde\omega/(1+\tilde\omega)$.`,
      L`Al revés, muy usada: $p_v=\frac{\omega\,p}{0{,}622+\omega}$. Y para pasar de masa de aire húmedo a aire seco, $m_a=\frac{m}{1+\omega}$.`,
    ],
    formulas: [
      f(L`\omega=0{,}622\,\frac{p_v}{p-p_v}`, 'Humedad absoluta', 'memoriza', 'Siempre'),
      f(L`\tilde\omega=\frac{p_v}{p-p_v}=\frac{\omega}{0{,}622}`, 'Humedad molar', 'deduce', 'Cuestiones de 2021 y 2024'),
      f(L`p_v=\frac{\omega\,p}{0{,}622+\omega}`, 'Presión de vapor desde ω', 'deduce', 'Volver de ω a humedad relativa o rocío'),
    ],
    trampa: L`Dividir por la presión total: $0{,}622\,p_v/p$. Se parece (falla un 1-4 %), pero en un test hay una opción esperándote con ese valor.`,
    ejemplo: L`$p_v=0{,}02526$ bar y $p=1{,}013$ bar: $\omega=0{,}622\cdot0{,}02526/0{,}98774=0{,}0159$ kg/kg.`,
  },
  {
    id: 'humedad-relativa', titulo: 'Humedad relativa',
    idea: L`Dice a qué fracción del tope de vapor estás a tu temperatura.`,
    teoria: [
      L`$\phi=p_v/p^*(T)$, entre 0 y 1. El tope $p^*(T)$ es la presión de saturación del agua, y crece muy deprisa con $T$.`,
      L`Al calentar sin añadir agua, $\omega$ y $p_v$ no cambian, pero el tope sube y $\phi$ se hunde. Por eso la calefacción reseca el ambiente sin quitar ni un gramo de agua.`,
      L`Con $p_v=\phi p^*$ en la humedad molar: $\tilde\omega=\frac{\phi p^*}{p-\phi p^*}=\frac{\phi}{p/p^*-\phi}$ (P2 de 2024 y opción correcta del test de 2021).`,
      L`Y desde la absoluta: $\phi=\frac{\omega}{\omega+0{,}622}\,\frac{p}{p^*(T)}$ (problema 73 del anexo). Para usarla necesitas además $p$, $T$ y la curva de saturación: tres datos, como dice la regla de las fases.`,
      L`Una $\phi$ alta no significa mucha agua: aire a 0 °C y 100 % tiene menos vapor que aire a 25 °C y 30 %.`,
    ],
    formulas: [
      f(L`\phi=\frac{p_v}{p^*(T)}`, 'Humedad relativa', 'memoriza', 'Siempre'),
      f(L`\tilde\omega=\frac{\phi}{p/p^*-\phi}`, 'Humedad molar desde φ', 'deduce', 'P2 de 2024'),
      f(L`\phi=\frac{\omega}{\omega+0{,}622}\,\frac p{p^*(T)}`, 'Relativa desde absoluta', 'deduce', 'Problema 73 del anexo'),
    ],
    trampa: L`Meter $\phi=80$ en vez de 0,80. O creer que $\phi=70\,\%$ significa 700 g de vapor por kilo de aire.`,
    ejemplo: L`Aire de 0 °C y 80 % calentado a 20 °C: $p_v=0{,}8\cdot0{,}00611=0{,}00489$ bar, constante. $\phi=0{,}00489/0{,}02339=21\,\%$.`,
  },
  {
    id: 'curva-saturacion', titulo: 'La curva de saturación que te dan',
    idea: 'August o Antoine: antes de sustituir mira el logaritmo, la unidad de T y la unidad de p.',
    teoria: [
      L`La ecuación de August sale de Clapeyron con tres hipótesis: el líquido apenas ocupa, el vapor es gas ideal y el calor latente es constante. Queda $\ln p^*=A-B/T$ con $B=l/R_v$.`,
      L`La de las diapositivas es $\ln p^*=13{,}765-\frac{5121}{T}$, con $p$ en bar y $T$ en kelvin. Ojo: están impresas con «5.121»; el punto es separador de millares. Da presiones un 4 % altas hacia 25 °C.`,
      L`La de Antoine de P2 de 2025 es $p^*=\frac1{750{,}1}\,10^{\,8{,}07131-\frac{1730{,}63}{T+233{,}426}}$: logaritmo decimal, $T$ en °C y mmHg pasados a bar con el 750,1.`,
      L`En el test de 2023 dieron $\ln p^*=23{,}64-\frac{4169{,}8}{T-28{,}15}$ en unidades SI: $T$ en kelvin y $p$ en pascales.`,
      L`Prueba de cordura con cualquiera de ellas: a 100 °C debe salir alrededor de 1 bar. Si no, has cambiado una unidad o un logaritmo.`,
    ],
    formulas: [
      f(L`\ln p^*=13{,}765-\frac{5121}{T}\quad(\text{bar},\text K)`, 'August (diapositivas)', 'deduce', 'La dan en el enunciado; hay que saber de dónde sale'),
      f(L`p^*=\frac{1}{750{,}1}\,10^{\,8{,}07131-\frac{1730{,}63}{T+233{,}426}}\quad(\text{bar},{}^\circ\text C)`, 'Antoine (P2 2025)', 'deduce', 'La dan en el enunciado'),
    ],
    trampa: L`Usar $e$ en lugar de 10 con Antoine, o kelvin donde van °C.`,
    ejemplo: L`August a 100 °C: $\ln p^*=13{,}765-5121/373{,}15=0{,}041$ y $p^*=1{,}04$ bar. Correcto: cerca de 1.`,
  },
  {
    id: 'rocio', titulo: 'Punto de rocío',
    idea: L`Enfrías sin quitar agua y, cuando el tope baja hasta tu $p_v$, aparece la primera gota.`,
    teoria: [
      L`Al enfriar a presión constante, $p_v$ no cambia (mismos moles, misma $p$). La temperatura de rocío cumple $p^*(T_D)=p_v=\phi\,p^*(T)$.`,
      L`Por debajo de $T_D$ el sobrante condensa y el aire queda saturado. Un cristal se empaña si su temperatura es menor que el rocío del aire de la habitación.`,
      L`$T_D$ depende solo de $p_v$; o sea, de $\omega$ y de $p$. Por eso, a presión fijada, $\omega$ y $T_D$ son el mismo dato y no bastan para definir el estado. Cayó en 2019 y 2020.`,
      L`Con August se despeja a mano: $T_D=\frac{T}{1-\frac{T\ln\phi}{B}}$ con $T$ en kelvin y $B=5121$ K. Como $\ln\phi<0$, el denominador es mayor que 1 y $T_D<T$.`,
      L`En un depósito rígido la presión baja al enfriar, y $p_v$ también (proporcional a $T$). La condensación empieza algo más abajo: con 25 °C y 60 %, 16,7 °C a presión constante y 16,2 °C a volumen constante.`,
    ],
    formulas: [
      f(L`p^*(T_D)=p_v=\phi\,p^*(T)`, 'Condición de rocío', 'memoriza', 'Enfriamiento a presión constante'),
      f(L`T_D=\frac{T}{1-\dfrac{T\ln\phi}{5121}}`, 'Rocío con August', 'deduce', L`Solo con $\ln p^*=A-5121/T$ y $T$ en K`),
    ],
    trampa: L`Buscar la temperatura a la que $p^*=p$ total: eso es hervir, no condensar vapor del aire.`,
    ejemplo: L`20 °C y 50 %, cristal a 8 °C: $p_v=0{,}0117>p^*(8)=0{,}01073$ bar. Se empaña. Para evitarlo hay que bajar a $\phi<46\,\%$.`,
  },
  {
    id: 'densidad', titulo: 'Densidad del aire húmedo',
    idea: 'El aire húmedo pesa menos que el seco: cada molécula de agua (18) sustituye a una de aire (29).',
    teoria: [
      L`A la misma $T$ y $p$, un volumen contiene siempre los mismos moles de gas ideal. Si metes agua, tiene que salir aire. Cambias masa 29 por masa 18.`,
      L`En fórmulas: masa $m=m_a(1+\omega)$, moles $n=n_a(1+\tilde\omega)$ y $V=n\tilde RT/p$. Dividiendo, $\rho=\rho_a\,\frac{1+\omega}{1+\tilde\omega}$, con $\rho_a$ la densidad del aire seco a la misma $T$ y a la misma $p$ total.`,
      L`Como $\tilde\omega=\omega/0{,}622>\omega$, el cociente es menor que 1.`,
      L`El efecto es pequeño, cerca del 1 %, pero va en contra del avión: menos densidad es menos sustentación y menos empuje, así que un día cálido y húmedo hace falta más pista.`,
      L`No confundas esta $\rho$ (kilos de mezcla por m³) con la inversa del volumen específico de la carta, que es por kilo de aire seco: $v=\frac{R_aT}{p-p_v}$ y $\rho=\frac{1+\omega}{v}$.`,
    ],
    formulas: [
      f(L`\rho=\rho_a\,\frac{1+\omega}{1+\tilde\omega}`, 'Densidad del aire húmedo', 'deduce', 'Test de 2020, 2021 y 2022'),
      f(L`v=\frac{R_aT}{p-p_v}`, 'Volumen por kilo de aire seco', 'deduce', 'Pasar un caudal en m³/s a kg/s de aire seco'),
    ],
    trampa: L`Pensar «lleva agua, luego pesa más». El vapor no se añade encima del aire: lo desplaza.`,
    ejemplo: L`25 °C, 1,013 bar y $\omega=0{,}0159$: $\rho_a=1{,}184$ y $\rho=1{,}184\cdot1{,}0159/1{,}0256=1{,}172$ kg/m³.`,
  },
  {
    id: 'entalpia', titulo: 'Entalpía y entropía por kilo de aire seco',
    idea: 'La del aire seco más la del vapor que lo acompaña, todo por kilo de aire seco.',
    teoria: [
      L`$h=h_a+\omega h_v$. Con el origen habitual (aire seco y agua líquida a 0 °C): $h=1{,}005\,t+\omega(2501+1{,}86\,t)$ en kJ por kg de aire seco y $t$ en °C.`,
      L`El 2501 kJ/kg es el calor latente a 0 °C: el vapor ya trae pagada la evaporación. Por eso un 1,6 % de vapor puede llevar más de la mitad de la entalpía.`,
      L`Como gas ideal, $h_v$ solo depende de $T$: vale la del vapor saturado a esa temperatura, aunque la presión sea otra.`,
      L`La entropía sí depende de la presión: $s_v(T,p_v)=s_v^{sat}(T)-R_v\ln\frac{p_v}{p^*}=s_v^{sat}(T)-R_v\ln\phi$. Al estar por debajo de saturación, $\ln\phi<0$ y la entropía es mayor. Por kilo de aire seco: $s=s_a(T,p_a)+\omega\,s_v(T,p_v)$.`,
      L`Para despejar la temperatura desde $h$ y $\omega$: $t=\frac{h-2501\,\omega}{1{,}005+1{,}86\,\omega}$. La usarás al mezclar corrientes.`,
    ],
    formulas: [
      f(L`h=1{,}005\,t+\omega(2501+1{,}86\,t)`, 'Entalpía del aire húmedo', 'deduce', 'Balances sin carta (kJ/kg a.s., t en °C)'),
      f(L`s_v(T,p_v)=s_v^{sat}(T)-R_v\ln\phi`, 'Entropía del vapor no saturado', 'deduce', 'Pocas veces; es la regla del gas ideal'),
    ],
    trampa: L`Poner $t$ en kelvin: el 2501 y el origen son a 0 °C. O multiplicar por la masa de aire húmedo en lugar de la de aire seco.`,
    ejemplo: L`25 °C y $\omega=0{,}0159$: $25{,}1+0{,}0159\cdot2547{,}5=65{,}6$ kJ/kg a.s.; el vapor pone 40,5.`,
  },
  {
    id: 'poynting', titulo: L`Por qué vale la $p^*$ del agua pura`,
    idea: 'El aire comprime el agua líquida y sube un poco el tope del vapor. A 1 atm, siete partes en diez mil: se desprecia.',
    teoria: [
      L`En una nube o en un charco, el agua líquida está a la presión total $p$, no a $p_v$. Con agua sola, líquido y vapor estarían los dos a $p^*$. ¿Cambia el tope?`,
      L`En equilibrio el agua tiene la misma $\mu$ en las dos fases. Si comprimes el líquido a $T$ constante, su $\mu$ sube en $v_l\,dp$, y el vapor tiene que subir la suya: $v_l\,dp=v_v\,dp_v$.`,
      L`Con vapor ideal e integrando desde agua sola: $\frac{p_v}{p^*}=\exp\!\left[\frac{v_l(p-p^*)}{R_vT}\right]$, el factor de Poynting.`,
      L`A 25 °C y 1 atm el exponente es $10^{-3}\cdot10^5/(461{,}5\cdot298)=7\cdot10^{-4}$. Se usa $p^*$ del agua pura sin remordimientos. A cientos de bar ya no: a 300 bar el tope sube un 24 %.`,
    ],
    formulas: [f(L`\frac{p_v}{p^*}=\exp\!\left[\frac{v_l\,(p-p^*)}{R_vT}\right]`, 'Factor de Poynting', 'deduce', L`Justificar que se use $p^*$ del agua pura`)],
    trampa: L`Creer que la presión del aire «aplasta» el vapor y baja el tope. Es al revés, y minúsculo: comprimir el líquido lo hace evaporarse un poco más.`,
  },
  {
    id: 'saturacion-adiabatica', titulo: 'Corrección de Poynting',
    idea: 'Aire que recorre un túnel aislado con agua sale saturado y más frío. Con las dos temperaturas se calcula la humedad.',
    teoria: [
      L`El aire entra a $T$ con humedad $\omega$ desconocida y evapora agua hasta salir saturado a $T_{sa}$, con $\omega'=0{,}622\,\frac{p^*(T_{sa})}{p-p^*(T_{sa})}$. La evaporación se paga con energía del propio aire: se enfría.`,
      L`El agua se repone líquida a $T_{sa}$. Por kilo de aire seco entran $\omega'-\omega$ kilos de agua.`,
      L`Balance de energía sin calor ni trabajo: $h_a(T)+\omega h_v(T)+(\omega'-\omega)h_l(T_{sa})=h_a(T_{sa})+\omega'h_v(T_{sa})$.`,
      L`Despejando: $\omega=\frac{c_{p,a}(T_{sa}-T)+\omega'\,l_v(T_{sa})}{h_v(T)-h_l(T_{sa})}$. Fíjate: arriba, el calor latente a $T_{sa}$; abajo, vapor a la $T$ de entrada menos líquido a la de salida.`,
      L`Orden que debe salir siempre: $T_D<T_{sa}<T$. Coinciden solo si el aire ya entra saturado. No es el rocío: aquí se añade agua, así que se satura antes, a más temperatura.`,
    ],
    formulas: [
      f(L`\omega=\frac{c_{p,a}(T_{sa}-T)+\omega'\,l_v(T_{sa})}{h_v(T)-h_l(T_{sa})}`, 'Humedad por saturación adiabática', 'deduce', 'Datos: temperatura seca y de bulbo húmedo'),
    ],
    trampa: L`Escribir $T-T_{sa}$ en vez de $T_{sa}-T$: el término sensible debe salir negativo. Si no, te da una humedad mayor que la de saturación.`,
  },
  {
    id: 'bulbo-humedo', titulo: 'Bulbo húmedo',
    idea: 'Un termómetro con una mecha mojada: cuanto más seco el aire, más se evapora y más baja.',
    teoria: [
      L`El psicrómetro lleva dos termómetros, uno normal y otro envuelto en una mecha mojada. Al pasar el aire, la evaporación enfría la mecha hasta $T_h$.`,
      L`No es la misma magnitud que la saturación adiabática. $T_{sa}$ sale de un balance de masa y energía; $T_h$, de un equilibrio entre el calor que llega a la mecha y el que se lleva el agua al evaporarse.`,
      L`En aire con agua, a condiciones normales, los dos valores coinciden casi por casualidad, y se usa $T_h\approx T_{sa}$. En otras parejas gas-líquido no se puede.`,
      L`Lectura rápida: si los dos marcan igual, $\phi=100\,\%$. Una diferencia grande indica aire seco.`,
      L`Procedimiento: $\omega'$ a la temperatura húmeda, balance de energía para $\omega$, después $p_v$ y por último $\phi$ y $T_D$.`,
    ],
    formulas: [f(L`T_D\le T_h\approx T_{sa}\le T`, 'Orden de los tres termómetros', 'deduce', 'Comprobar cualquier resultado')],
    trampa: L`Tomar $T_h$ como punto de rocío. A 30 °C y 40 %, el rocío es 14,9 °C y el bulbo húmedo 20,1 °C.`,
  },
  {
    id: 'carta', titulo: 'La carta psicrométrica: anatomía',
    idea: 'Un mapa del aire húmedo a presión fija. Con dos datos independientes lees todos los demás.',
    teoria: [
      L`Eje horizontal: temperatura seca. Eje vertical, a la derecha: $\omega$. El borde curvo de la izquierda es la saturación, $\phi=100\,\%$: más allá habría gotas.`,
      L`Las curvas que suben hacia la derecha son de $\phi$ constante. Las horizontales son de $\omega$ constante y, a la vez, de $T_D$ constante.`,
      L`Las rectas inclinadas que bajan hacia la derecha son de bulbo húmedo constante, casi iguales a las de entalpía constante. Las muy empinadas son de volumen específico, en m³ por kg de aire seco.`,
      L`¿Por qué bulbo húmedo y entalpía casi coinciden? En la saturación adiabática la entalpía del aire solo cambia en lo que trae el agua líquida, $(\omega'-\omega)h_l$: décimas de kJ/kg frente a decenas.`,
      L`La carta está calculada para una presión, casi siempre 1 atm. En altitud, las líneas de $\phi$ se desplazan y hay que usar fórmulas.`,
    ],
    formulas: [f(L`\omega=0{,}622\,\frac{\phi\,p^*(T)}{p-\phi\,p^*(T)}`, 'Ecuación de las curvas de φ constante', 'deduce', 'Dibujar o comprobar un punto de la carta')],
    trampa: L`Leer $\omega$ como kilo de vapor por kilo de mezcla, o el volumen como m³ por kilo de aire húmedo. En la carta todo es por kilo de aire seco.`,
  },
  {
    id: 'leer-carta', titulo: 'Leer un punto en cinco movimientos',
    idea: L`Coloca el punto y muévete siempre igual: derecha para $\omega$, izquierda para el rocío, diagonal para bulbo húmedo y entalpía.`,
    teoria: [
      L`1) En horizontal a la derecha: $\omega$. 2) En horizontal a la izquierda hasta la saturación y baja: $T_D$.`,
      L`3) Por la diagonal hacia arriba a la izquierda hasta la saturación y baja: $T_h$. 4) Sigue la diagonal hasta la escala oblicua: $h$. 5) Entre las líneas empinadas, estima $v$.`,
      L`Ejemplo a 1 atm: 30 °C y 40 % da $\omega=0{,}0106$, $T_D=14{,}9$ °C, $T_h=20{,}1$ °C, $h\approx57$ kJ/kg y $v\approx0{,}873$ m³/kg.`,
      L`Comprueba una lectura con fórmulas: $p_v=0{,}4\cdot0{,}04246=0{,}0170$ bar y $\omega=0{,}622\cdot0{,}0170/0{,}9963=0{,}0106$. Si te difiere más de un 3 %, has seguido la línea equivocada.`,
      L`Una lectura de carta no tiene cinco cifras significativas. No las escribas.`,
    ],
    formulas: [f(L`T_D<T_h<T`, 'Orden de lectura', 'deduce', 'Detectar que has cruzado dos lecturas')],
    trampa: L`Buscar el rocío por la diagonal y el bulbo húmedo por la horizontal. Horizontal = no cambia el agua = rocío.`,
  },
  {
    id: 'procesos', titulo: 'Cada proceso tiene su dirección',
    idea: 'Horizontal si no toca el agua, por la curva si condensa, en diagonal si evapora, en vertical si inyecta vapor.',
    teoria: [
      L`Calentar o enfriar sin mojar: horizontal. $\omega$, $p_v$ y $T_D$ no cambian; $\phi$ baja al calentar y sube al enfriar.`,
      L`Enfriar por debajo del rocío: horizontal hasta la saturación y luego por la curva hacia abajo. Se pierde agua. Así seca un aire acondicionado.`,
      L`Rociar agua líquida: diagonal hacia arriba a la izquierda, a $T_h$ casi constante. Se enfría y se humedece: el botijo y el climatizador evaporativo. El límite es $T_h$.`,
      L`Inyectar vapor: casi vertical hacia arriba. El vapor ya trae su calor latente, así que $T$ apenas cambia.`,
      L`Secar de verdad con refrigeración: enfriar hasta el rocío del punto que quieres y luego recalentar en horizontal. Fija primero el punto final, lee su $T_D$ y esa es la temperatura a la que debe salir el serpentín frío.`,
    ],
    formulas: [f(L`T_2=T_D(3)`, 'Temperatura del serpentín frío', 'deduce', 'Diseñar un aire acondicionado: 2 es la salida del serpentín y 3 la consigna'), f(L`\omega_2=\omega_3`, 'Recalentar no toca el agua', 'deduce', 'Del serpentín a la consigna')],
    trampa: L`Dibujar el enfriamiento por debajo del rocío como una recta hasta el punto final. El camino toca la curva y baja por ella.`,
  },
  {
    id: 'balances', titulo: 'Balances en instalaciones',
    idea: 'Tres balances (aire seco, agua y energía), siempre por kilo de aire seco.',
    teoria: [
      L`El caudal de aire seco se conserva; el de aire húmedo no, si hay condensación o evaporación. Agua: lo que falta de $\omega$ sale por el desagüe, $\dot m_l=\dot m_a(\omega_1-\omega_2)$.`,
      L`El dato suele ser un caudal en volumen: $\dot m_a=\dot V/v$, con $v$ de la carta o $v=R_aT/(p-p_v)$.`,
      L`Mezcla adiabática: $\omega_3$ y $h_3$ son medias ponderadas con los caudales de aire seco. La temperatura se despeja de $h_3$ y $\omega_3$. El punto 3 cae en la recta 1-2, más cerca de la corriente mayor (regla de la palanca).`,
      L`Si esa recta pasa por encima de la curva de saturación, la mezcla da niebla aunque ninguna de las dos corrientes la tuviera: tu aliento en invierno o la estela de un avión.`,
      L`Serpentín frío con condensación: $\dot Q=\dot m_a\left[h_2-h_1+(\omega_1-\omega_2)h_l\right]$. Sale negativo. El término del líquido es pequeño, pero va sumando: es energía que se va con el agua.`,
    ],
    formulas: [
      f(L`\dot m_a=\frac{\dot V}{v}`, 'Caudal de aire seco', 'deduce', 'Primer paso de cualquier instalación'),
      f(L`\omega_3=\frac{\dot m_{a1}\omega_1+\dot m_{a2}\omega_2}{\dot m_{a1}+\dot m_{a2}}`, 'Humedad de la mezcla', 'deduce', 'Mezcla adiabática sin condensación'),
      f(L`h_3=\frac{\dot m_{a1}h_1+\dot m_{a2}h_2}{\dot m_{a1}+\dot m_{a2}}`, 'Entalpía de la mezcla', 'deduce', 'Mezcla adiabática'),
    ],
    trampa: L`Promediar con m³/s o con masa de aire húmedo, y olvidar dividir por $1+\omega$ cuando el dato es «1 kg de aire húmedo».`,
  },
  {
    id: 'presion', titulo: 'Efecto de la presión: aviones y montañas',
    idea: L`El tope $p^*$ solo depende de $T$. Pero con menos presión hay menos aire seco, y $\omega$ sube.`,
    teoria: [
      L`$p^*(T)$ es una propiedad del agua: no sabe nada de la presión total. A igual $T$ y $\phi$, $p_v$ es la misma en la playa que en una cabina a 0,75 bar, y el rocío también.`,
      L`Lo que cambia es $\omega=0{,}622\,\frac{\phi p^*}{p-\phi p^*}$: el denominador baja y $\omega$ crece. A 20 °C y 60 %, de 0,0087 a 1 atm pasa a 0,0119 a 0,75 bar.`,
      L`Distinto es expandir el mismo aire: si baja $p$ sin añadir ni quitar agua, se conserva $\omega$, luego $p_v$ baja en proporción a $p$ y el rocío baja.`,
      L`Consecuencia: la carta de 1 atm no sirve en Quito ni en vuelo. Las fórmulas valen siempre.`,
      L`Y lo que decide si el vapor condensa es su presión parcial. A 99 °C y 2 bar el agua pura sería líquida, pero el vapor de un aire húmedo a 0,2 bar de presión parcial no condensa.`,
    ],
    formulas: [f(L`\omega=0{,}622\,\frac{\phi\,p^*(T)}{p-\phi\,p^*(T)}`, 'Humedad a cualquier presión', 'deduce', 'Cabinas, altitud, depósitos presurizados')],
    trampa: L`Comparar $p$ total con $p^*$ para decidir si hay condensación. Se compara $p_v$.`,
    ejemplo: L`$\phi=0{,}6$ a 20 °C: $p_v=0{,}01403$ bar en los dos sitios. $\omega$: 0,00874 a 1,013 bar y 0,01186 a 0,75 bar, un 36 % más.`,
  },
];

/* ───────────────────────────── PREGUNTAS ───────────────────────────── */
const preguntas = [
  Q('fases-1', 'regla-fases', 1, 'Aire húmedo en equilibrio con un charco de agua. ¿Cuántas variables intensivas puedes elegir?',
    ['2', '3', '1', '0'], L`$c=2$ y $\varphi=2$: $l=2+2-2=2$. Fijadas $p$ y $T$, el aire está saturado y no queda nada por elegir. Sin charco serían 3.`),
  Q('fases-2', 'regla-fases', 2, L`Una muestra de aire húmedo a 1 atm no queda definida con una de estas parejas. ¿Cuál?`,
    [L`$\omega$ y $T_D$`, L`$\phi$ y $T$`, L`$\omega$ y $T$`, L`$\phi$ y $T_D$`], L`A $p$ fija, $\omega$ y $T_D$ dependen los dos solo de $p_v$: son el mismo dato. Con $\phi$ y $T_D$ sí puedes: $T_D$ da $p_v$, $p^*(T)=p_v/\phi$ y de ahí $T$. Test de 2020.`),
  Q('fases-3', 'regla-fases', 2, 'Un compañero dice que ha visto hielo, agua, vapor y otra variedad de hielo en equilibrio. ¿Es posible con agua pura?',
    ['No: saldrían −1 grados de libertad', 'Sí, en el punto triple', 'Sí, a presión muy alta', L`No: el máximo es de 2 fases`], L`$l=1+2-4=-1$: más ecuaciones que incógnitas. El máximo de una sustancia pura es 3 fases a la vez, con $l=0$. Hay varios puntos triples con distintos hielos, pero nunca cuatro fases juntas.`),
  Q('fases-4', 'regla-fases', 3, L`Al deducir la regla con $c$ componentes y $\varphi$ fases, ¿cuántas ecuaciones da la igualdad de potenciales químicos?`,
    [L`$c(\varphi-1)$`, L`$c\,\varphi$`, L`$\varphi(c-1)$`, L`$c+\varphi$`], L`Igualar $\varphi$ cantidades son $\varphi-1$ signos igual, y eso para cada uno de los $c$ componentes. $\varphi(c-1)$ es el número de fracciones molares independientes, otra cosa.`),

  Q('gases-1', 'dos-gases', 1, 'Una sala de 40 m³ tiene aire a 25 °C con p = 1,013 bar y vapor a 0,019 bar. ¿Con qué datos calculas la masa de vapor?',
    ['0,019 bar y 40 m³', '1,013 bar y 40 m³', '0,019 bar y el 1,9 % de 40 m³', '1,013 bar y la constante del aire'], L`Dalton: el vapor llena toda la sala a su presión parcial. Usar además una fracción del volumen contaría la dilución dos veces.`),
  Q('gases-2', 'dos-gases', 2, '¿Por qué se puede tratar el vapor del aire como gas ideal si está a punto de condensar?',
    ['Su presión parcial es muy baja', 'Porque el aire seco impide que condense', 'Porque su temperatura supera la crítica', L`Porque a saturación $Z=1$ siempre`], L`Unas centésimas de bar: $Z\approx1$ aun en saturación. A 10 bar de vapor saturado no valdría. La temperatura crítica del agua es 374 °C.`),
  Q('gases-3', 'dos-gases', 2, 'Abres una botella de agua en una sala cerrada, rígida y a T constante. Se evapora un poco. ¿Qué pasa con las presiones?',
    [L`Suben $p_v$ y $p$; $p_a$ no cambia`, L`Sube $p_v$, baja $p_a$ y $p$ no cambia`, L`Suben $p_v$ y $p_a$`, L`Solo cambia $p_a$`], L`Mismo aire seco en el mismo volumen a la misma $T$: $p_a$ igual. La segunda opción describiría un proceso a presión total constante.`),

  Q('w-1', 'humedad-absoluta', 1, L`¿Qué mide $\omega$?`,
    ['kg de vapor por kg de aire seco', 'kg de vapor por kg de aire húmedo', 'kg de vapor por m³ de aire', 'moles de vapor por mol de aire seco'], L`El aire seco es la base que no cambia. En moles sería $\tilde\omega$, y por m³ la concentración de vapor.`),
  Q('w-2', 'humedad-absoluta', 2, L`Tienes 1 kg de aire húmedo con $\omega=0{,}025$. ¿Cuánto vapor lleva?`,
    ['24,4 g', '25,0 g', '25,6 g', '15,6 g'], L`$m_a=1/1{,}025=0{,}9756$ kg y $m_v=0{,}025\cdot0{,}9756=24{,}4$ g. Los 25 g corresponden a 1 kg de aire seco.`),
  Q('w-3', 'humedad-absoluta', 2, L`Un alumno escribe $\omega=0{,}622\,p_v/p$. ¿Qué tipo de error comete?`,
    ['Sale algo por debajo del valor real', 'Sale algo por encima del valor real', 'Le sale la humedad molar', 'Ninguno, es la definición'], L`Divide por $p$ en vez de $p-p_v$, que es menor: su resultado se queda corto en un factor $1-p_v/p$. Con poco vapor es pequeño; en aire caliente y saturado, enorme.`),
  Q('w-4', 'humedad-absoluta', 3, L`La fracción molar de vapor es $x_v=0{,}04$. ¿Cuánto vale $\tilde\omega$?`,
    ['0,0417', '0,0385', '0,0400', '0,0249'], L`$\tilde\omega=x_v/(1-x_v)=0{,}04/0{,}96$. El 0,0385 invierte la relación ($0{,}04/1{,}04$) y el 0,0249 le aplica el 0,622 sin que nadie lo pida.`),

  Q('phi-1', 'humedad-relativa', 1, 'Enciendes la calefacción (no añades ni quitas agua). ¿Qué ocurre?',
    [L`$\phi$ baja y $\omega$ no cambia`, L`$\phi$ y $\omega$ bajan`, L`$\phi$ no cambia y $\omega$ baja`, L`$\phi$ baja y $T_D$ también`], L`El vapor es el mismo; lo que crece es el tope $p^*(T)$. Como $p_v$ no cambia, el rocío tampoco.`),
  Q('phi-2', 'humedad-relativa', 2, L`¿Qué aire contiene más agua por kilo de aire seco, a 1 atm? ($p^*$: 0,0061 bar a 0 °C y 0,0317 bar a 25 °C)`,
    ['25 °C y 30 %', '0 °C y 100 %', 'Tienen la misma', 'Falta saber el rocío'], L`$p_v$: 0,0095 frente a 0,0061 bar. Una $\phi$ alta solo dice que estás cerca del tope, y a 0 °C el tope es muy bajo.`),
  Q('phi-3', 'humedad-relativa', 2, L`¿Cuál es la humedad molar en función de $\phi$, $p$ y $p^*$?`,
    [L`$\dfrac{\phi}{p/p^*-\phi}$`, L`$\dfrac{\phi}{p^*/p-\phi}$`, L`$\dfrac{0{,}622\,\phi}{p/p^*-\phi}$`, L`$\dfrac{\phi}{p/p^*+\phi}$`], L`$\tilde\omega=\phi p^*/(p-\phi p^*)$ y divide por $p^*$. La que lleva 0,622 es la absoluta en masa. Comprobación: con $p\to\infty$ debe tender a 0, y la segunda no lo hace. P2 de 2024 y test de 2021.`),
  Q('phi-4', 'humedad-relativa', 3, L`Conoces $\omega$ y quieres $\phi$. ¿Qué más hace falta?`,
    [L`$p$, $T$ y la curva $p^*(T)$`, L`Solo $T$ y la curva $p^*(T)$`, L`Solo la presión total`, L`$T_D$ y la curva $p^*(T)$`], L`$\phi=\frac{\omega}{\omega+0{,}622}\frac p{p^*(T)}$. Con $T_D$ solo obtienes $p_v$, que ya sale de $\omega$ y $p$: seguirías sin saber $T$.`),

  Q('sat-1', 'curva-saturacion', 1, L`Te dan $p^*(\text{bar})=\frac{1}{750{,}1}10^{\,8{,}07131-1730{,}63/(T+233{,}426)}$. ¿Qué $T$ metes para aire a 25 °C?`,
    ['25', '298,15', '−248,15', '77'], L`La constante 233,426 delata °C: es casi el paso a kelvin. Prueba con 100 °C: sale 1,01 bar.`),
  Q('sat-2', 'curva-saturacion', 2, L`Con $\ln p^*=13{,}765-5{,}121/T$ (bar, K) un alumno obtiene $p^*\approx9\cdot10^5$ bar a 25 °C. ¿Qué ha pasado?`,
    ['La constante es 5121, no 5,121', 'Tenía que usar °C', 'El logaritmo es decimal', 'Está bien: es agua líquida'], L`El punto de «5.121» en las diapositivas es separador de millares. Con 5121 sale 0,033 bar. Prueba siempre a 100 °C.`),
  Q('sat-3', 'curva-saturacion', 3, L`¿Qué hipótesis no hace falta para llegar de Clapeyron a $\ln p^*=A-B/T$?`,
    ['Aire seco presente como gas ideal', 'Calor latente constante', 'Vapor como gas ideal', 'Volumen del líquido despreciable'], L`La curva es del agua pura: el aire no interviene. $dp/dT=l/(T\,\Delta v)$, $\Delta v\approx v_v=R_vT/p$ y $l$ constante bastan. Resulta $B=l/R_v$.`),

  Q('rocio-1', 'rocio', 1, 'La pared de un vaso está a 10 °C y el aire de la cocina tiene un rocío de 13 °C. ¿Qué ves?',
    ['Gotas en la pared', 'Nada: 10 °C es menos que 13 °C', 'Niebla en toda la cocina', 'Gotas, pero solo si φ = 100 %'], L`La pared está por debajo del rocío: el aire que la toca se satura y suelta agua. El resto de la cocina sigue sin saturar.`),
  Q('rocio-2', 'rocio', 2, 'Aire a 25 °C y 60 % en un depósito rígido y cerrado. Se enfría. ¿Dónde empieza a condensar respecto a hacerlo a presión constante?',
    ['Un poco más abajo', 'Un poco más arriba', 'A la misma temperatura', 'No condensa: es cerrado'], L`A volumen constante $p_v\propto T$ baja al enfriar, así que tarda más en encontrarse con $p^*$: 16,2 °C en lugar de 16,7 °C.`),
  Q('rocio-3', 'rocio', 2, L`En $T_D=\frac{T}{1-T\ln\phi/5121}$, ¿qué pasa si $\phi=1$?`,
    [L`$T_D=T$: ya está saturado`, L`$T_D\to0$ K`, L`$T_D=T/2$`, L`Se hace infinito`], L`$\ln1=0$. Y con $\phi<1$ el logaritmo es negativo, el denominador pasa de 1 y $T_D<T$. Recuerda: $T$ en kelvin.`),
  Q('rocio-4', 'rocio', 3, L`Dos masas de aire, una a 35 °C y otra a 20 °C, tienen el mismo rocío y la misma presión. ¿Qué comparten?`,
    [L`$\omega$`, L`$\phi$`, L`$h$`, L`$T_h$`], L`Mismo $T_D$ es mismo $p_v$ y, a igual $p$, misma $\omega$. La de 35 °C tiene menor $\phi$, más entalpía y mayor bulbo húmedo.`),

  Q('dens-1', 'densidad', 1, 'A igual T y p, el aire húmedo comparado con el seco es…',
    ['más ligero', 'más pesado', 'igual', 'más pesado solo si φ > 50 %'], L`Mismos moles por m³, pero parte son de masa 18 en lugar de 29.`),
  Q('dens-2', 'densidad', 2, L`¿Qué expresión da la densidad del aire húmedo?`,
    [L`$\rho_a\dfrac{1+\omega}{1+\tilde\omega}$`, L`$\rho_a\dfrac{1-\omega}{1-\tilde\omega}$`, L`$\rho_a\dfrac{1+\tilde\omega}{1+\omega}$`, L`$\rho_a(1+\omega)$`], L`Masa arriba, $1+\omega$; moles abajo, $1+\tilde\omega$. La última olvida que el vapor desplaza aire, y las otras darían más densidad. Test de 2020, 2021 y 2022.`),

  Q('ent-1', 'entalpia', 2, L`En $h=1{,}005\,t+\omega(2501+1{,}86\,t)$, ¿de dónde sale el 2501?`,
    ['Calor latente del agua a 0 °C', 'Entalpía del vapor a 100 °C', 'Energía para calentar agua de 0 a 100 °C', 'Entalpía del aire seco a 0 °C'], L`Origen: aire seco y agua líquida a 0 °C. El vapor a 0 °C ya vale 2501 kJ/kg porque se ha evaporado.`),
  Q('ent-2', 'entalpia', 2, L`¿Por qué se toma $h_v$ de la tabla de vapor saturado a $T$ si el vapor del aire no está saturado?`,
    [L`Como gas ideal, $h_v$ solo depende de $T$`, L`Porque siempre se supone $\phi=1$`, L`Porque la presión total es la de saturación`, L`Porque el error se compensa con el del aire`], L`La presión no afecta a la entalpía de un gas ideal. A la entropía sí: por eso ahí aparece $-R_v\ln\phi$.`),
  Q('ent-3', 'entalpia', 3, L`Comparada con la del vapor saturado a la misma $T$, la entropía específica del vapor de un aire con $\phi=0{,}5$ es…`,
    [L`mayor en $R_v\ln2$`, L`menor en $R_v\ln2$`, 'igual', L`mayor en $R_a\ln2$`], L`$s_v=s_v^{sat}-R_v\ln0{,}5=s_v^{sat}+R_v\ln2$: menos presión, más entropía. La constante es la del agua.`),

  Q('poy-1', 'poynting', 2, 'Inyectas aire sobre agua líquida a T constante y sube la presión total. ¿Qué hace la presión de vapor de equilibrio?',
    ['Sube muy poco', 'Baja muy poco', 'No cambia en absoluto', 'Sube igual que la presión total'], L`Comprimir el líquido sube su $\mu$ en $v_l\,dp$ y el vapor la iguala subiendo $p_v$. Como $v_l\ll v_v$, el efecto a 1 atm es de 0,07 %.`),
  Q('poy-2', 'poynting', 3, L`¿Por qué el factor de Poynting es tan cercano a 1 a presión atmosférica?`,
    [L`$v_l$ es mucho menor que el volumen del vapor`, L`$p^*$ es mayor que la presión atmosférica`, 'El calor latente del agua es muy grande', 'El aire seco no se disuelve en el agua'], L`El exponente es $v_l(p-p^*)/(R_vT)$: compara el trabajo de comprimir líquido, unos 100 J/kg, con $R_vT\approx1{,}4\cdot10^5$ J/kg.`),

  Q('sa-1', 'saturacion-adiabatica', 1, 'Aire no saturado atraviesa un túnel aislado con agua. ¿Por qué se enfría si no pierde calor?',
    ['Pone la energía para evaporar agua', 'Porque el agua entra más fría que él', 'Porque se expande dentro del túnel', 'Porque pierde vapor por el camino'], L`El agua se repone a la propia $T_{sa}$ y no hay calor ni trabajo: el calor latente sale del aire. Gana vapor, no lo pierde.`),
  Q('sa-2', 'saturacion-adiabatica', 2, L`Aire a 28 °C con rocío de 12 °C. ¿Qué temperatura de saturación adiabática es posible?`,
    ['18 °C', '10 °C', '12 °C', '30 °C'], L`Siempre $T_D<T_{sa}<T$ si no está saturado. Al ir añadiendo agua se satura antes que en un enfriamiento sin agua.`),
  Q('sa-3', 'saturacion-adiabatica', 3, L`En $\omega=\frac{c_{p,a}(T_{sa}-T)+\omega'l_v}{h_v(T)-h_l(T_{sa})}$ alguien pone $c_{p,a}(T-T_{sa})$. ¿Qué síntoma delata el error?`,
    [L`Sale $\omega>\omega'$`, L`Sale $\omega$ negativa`, L`Sale $\omega=0$`, L`No se nota: el término es despreciable`], L`Con 30/20 °C daría $(10{,}05+36{,}08)/2472=0{,}0187$, por encima de los 0,0147 de saturación: el aire habría perdido agua en el túnel. El término pesa casi un 30 %.`),

  Q('bh-1', 'bulbo-humedo', 1, 'Los dos termómetros del psicrómetro marcan lo mismo. ¿Humedad relativa?',
    ['100 %', '0 %', '50 %', 'No se puede saber'], L`No se evapora nada: el aire no admite más vapor. Con aire seco, la diferencia sería máxima.`),
  Q('bh-2', 'bulbo-humedo', 2, '¿Es lo mismo la temperatura de bulbo húmedo que la de saturación adiabática?',
    ['No, pero en aire con agua casi coinciden', 'Sí, son dos nombres de la misma magnitud', 'No, y en aire con agua difieren mucho', 'Sí, si el aire está en calma'], L`Una es un equilibrio de transferencia de calor y materia en la mecha; la otra, un balance global de un túnel. En agua-aire se parecen; con otros líquidos no. El psicrómetro necesita corriente de aire.`),
  Q('bh-3', 'bulbo-humedo', 2, L`Dos salas a 26 °C. En la A el bulbo húmedo marca 24 °C y en la B, 15 °C. ¿Dónde se seca antes la ropa?`,
    ['En la B', 'En la A', 'Igual: misma temperatura', 'Falta la presión para decidir'], L`Diferencia grande entre termómetros es aire seco y evaporación rápida. En la A el aire está casi saturado.`),

  Q('carta-1', 'carta', 1, 'En la carta te mueves por una línea horizontal hacia la izquierda, sin llegar a la saturación. ¿Qué permanece constante?',
    [L`$\omega$ y $T_D$`, L`$\phi$ y $\omega$`, L`$h$ y $T_h$`, L`$T_h$ y $T_D$`], L`Enfriar sin condensar no toca el agua. Aumenta $\phi$ y bajan $h$ y $T_h$.`),
  Q('carta-2', 'carta', 2, 'En la carta, las líneas de bulbo húmedo y de entalpía constante casi se superponen. ¿Por qué?',
    ['El agua líquida evaporada aporta muy poca entalpía', 'La entalpía depende solo de la temperatura húmeda', 'El aire seco no cambia de entalpía al enfriarse', 'Se dibujan juntas por comodidad, sin base física'], L`En la saturación adiabática $h'-h=(\omega'-\omega)h_l$: décimas de kJ/kg frente a unas decenas. Casi iguales, no idénticas.`),
  Q('carta-3', 'carta', 2, L`Dos estados están en la misma vertical de la carta. El de arriba tiene…`,
    [L`más $\phi$, más $T_D$ y más $h$`, L`más $\phi$ y el mismo $T_D$`, L`más $T$ y la misma $\omega$`, L`menos $\phi$ y más $h$`], L`Misma temperatura seca y más $\omega$. Con más vapor suben $p_v$, el rocío, la humedad relativa y la entalpía.`),

  Q('leer-1', 'leer-carta', 1, 'Tienes el punto marcado en la carta y quieres el rocío. ¿Qué haces?',
    ['Horizontal a la izquierda hasta la curva y bajo', 'Diagonal hacia la izquierda hasta la curva y bajo', 'Vertical hacia arriba hasta la curva', 'Horizontal a la derecha hasta el eje'], L`Horizontal porque el agua no cambia. La diagonal da el bulbo húmedo, la vertical la $\omega$ de saturación a esa $T$, y a la derecha lees tu $\omega$.`),
  Q('leer-2', 'leer-carta', 2, L`Un alumno lee para 30 °C y 40 %: $\omega=0{,}0106$, $T_D=20{,}1$ °C, $T_h=14{,}9$ °C. ¿Qué ha hecho mal?`,
    ['Ha cambiado el rocío por el bulbo húmedo', L`Ha leído mal $\omega$`, 'Ha seguido una curva de φ constante', 'Nada: las lecturas son coherentes'], L`Debe ser $T_D<T_h<T$. El rocío es el de la horizontal (14,9 °C) y el bulbo húmedo el de la diagonal (20,1 °C).`),
  Q('leer-3', 'leer-carta', 3, L`Un punto está sobre la curva del 50 % y a la altura $\omega=0{,}0093$ del eje derecho (1 atm). Si $p^*$ vale 0,0234 bar a 20 °C, 0,0299 a 24 °C y 0,0378 a 28 °C, ¿qué temperatura seca tiene?`,
    ['24 °C', '20 °C', '28 °C', '13 °C'], L`$p_v=\frac{0{,}0093\cdot1{,}013}{0{,}6313}=0{,}0149$ bar y $p^*=p_v/0{,}5=0{,}0299$ bar: 24 °C. Los 13 °C son su rocío, donde $p^*=0{,}0149$.`),

  Q('proc-1', 'procesos', 1, 'Quieres refrescar un patio en Sevilla (38 °C, 20 %) rociando agua. ¿Cómo se mueve el aire en la carta?',
    ['En diagonal hacia arriba y a la izquierda', 'En horizontal hacia la izquierda', 'En vertical hacia arriba', 'En diagonal hacia abajo y a la izquierda'], L`Gana agua y se enfría a $T_h$ casi constante. El límite es el bulbo húmedo, unos 20 °C. En un clima ya húmedo apenas funcionaría.`),
  Q('proc-2', 'procesos', 2, 'Quieres aire a 22 °C y 50 % partiendo de aire de 30 °C y 60 %. ¿Hasta qué temperatura sale el aire del serpentín frío?',
    ['Hasta el rocío del punto final', 'Hasta 22 °C', 'Hasta el rocío del punto inicial', 'Hasta el bulbo húmedo del punto final'], L`Para quedarte con $\omega$ final tienes que condensar hasta esa $\omega$, y saturado eso ocurre en el rocío de 22 °C y 50 %, unos 11 °C. Después recalientas en horizontal.`),
  Q('proc-3', 'procesos', 2, 'Humidificas aire inyectando vapor a baja presión en vez de rociar agua. ¿Diferencia principal?',
    ['La temperatura apenas cambia', 'La temperatura baja más', 'La temperatura baja lo mismo', 'No aumenta la humedad relativa'], L`El vapor ya trae el calor latente: el aire no tiene que ponerlo. En la carta es casi vertical.`),
  Q('proc-4', 'procesos', 3, 'Aire a 20 °C y 35 % se enfría a 5 °C a presión constante. Un alumno calcula una masa de agua condensada negativa. ¿Qué significa?',
    ['No llega al rocío: condensa cero', 'Se evapora esa cantidad de agua', 'Tiene un error de unidades en la presión', 'El aire final está sobresaturado'], L`$p_v=0{,}35\cdot0{,}0234=0{,}0082<p^*(5)=0{,}0087$ bar. Usar $\omega_{sat}(5)$ como final es suponer agua que no existe. Regla: $\omega_f=\min\{\omega_1,\omega_{sat}\}$.`),

  Q('bal-2', 'balances', 2, 'Aire frío (0 °C, saturado) se mezcla con aire a 35 °C casi saturado. La recta que los une queda por encima de la curva de saturación. ¿Qué sale?',
    ['Niebla: hay agua líquida', 'Aire no saturado a temperatura media', 'Aire con φ mayor que 1 y estable', 'Nada: esa mezcla es imposible'], L`La curva de saturación es convexa: la cuerda queda del lado de las gotas. El sobrante condensa y calienta algo la mezcla. Es el aliento en invierno.`),
  Q('bal-3', 'balances', 3, L`En un serpentín que condensa agua, ¿cuál es el balance de energía correcto?`,
    [L`$\dot Q=\dot m_a[h_2-h_1+(\omega_1-\omega_2)h_l]$`, L`$\dot Q=\dot m_a[h_2-h_1-(\omega_1-\omega_2)h_l]$`, L`$\dot Q=\dot m_a\,c_{p,a}(T_2-T_1)$`, L`$\dot Q=\dot m_a(\omega_2-\omega_1)\,l_v$`], L`Salidas menos entradas: el agua líquida sale y suma. La tercera solo cuenta lo sensible del aire seco, y la última solo la condensación.`),

  Q('pres-1', 'presion', 1, L`Una cabina está a 0,75 bar y a la misma $T$ y $\phi$ que el aeropuerto. ¿Qué cambia?`,
    [L`Solo $\omega$, que es mayor`, L`Solo $\omega$, que es menor`, L`$\omega$ y el rocío, que suben`, L`Solo el rocío, que baja`], L`$p_v=\phi p^*(T)$ es la misma, luego $T_D$ también. Hay menos aire seco por cada kilo de vapor.`),
  Q('pres-2', 'presion', 2, L`Aire a 99 °C y 2 bar con $\phi=20\,\%$. «A 99 °C el agua a 2 bar es líquida, así que habrá condensado». ¿Qué falla?`,
    ['Cuenta la presión parcial, unos 0,2 bar', 'A 99 °C el agua nunca es líquida', 'Con φ = 20 % el gas ya no es ideal', 'Nada: el 80 % habrá condensado'], L`El vapor está a $0{,}2\,p^*(99)\approx0{,}2$ bar, muy por debajo del tope de 1 bar. Su rocío es de unos 59 °C. Test de 2023.`),
  Q('pres-3', 'presion', 3, 'Una masa de aire no saturado asciende y se expande a menor presión sin condensar. ¿Qué se conserva?',
    [L`$\omega$`, L`$p_v$`, L`$T_D$`, L`$\phi$`], L`No entra ni sale agua: $\omega$ fija. Pero $p_v=\omega p/(0{,}622+\omega)$ baja con $p$ y arrastra al rocío. No lo confundas con comparar dos aires de igual $\phi$ a distinta presión.`),
];

/* ──────────────────────────── DERIVACIONES ──────────────────────────── */
const derivaciones = [
  {
    id: 'der-fases', concepto: 'regla-fases', titulo: 'Regla de las fases de Gibbs', nivel: 2, origen: null,
    pide: L`Demuestra que un sistema de $c$ componentes con $\varphi$ fases en equilibrio tiene $l=c+2-\varphi$ grados de libertad.`,
    pasos: [
      D('Cuenta las variables intensivas.', L`2+c\,\varphi`, L`$T$ y $p$ comunes, y las $c$ fracciones molares en cada una de las $\varphi$ fases.`,
        [[L`2+c`, 'Cada fase tiene su propia composición.'], [L`2\varphi+c\,\varphi`, L`En equilibrio $T$ y $p$ son las mismas en todas las fases.`]]),
      D('Cuenta las ecuaciones de las fracciones.', L`\sum_{i=1}^{c}x_i^{(k)}=1,\ k=1\dots\varphi\ \Rightarrow\ \varphi\ \text{ecuaciones}`, 'Una por fase.',
        [[L`\sum_{k=1}^{\varphi}x_i^{(k)}=1,\ i=1\dots c\ \Rightarrow\ c\ \text{ecuaciones}`, 'Las fracciones suman 1 dentro de cada fase, no entre fases.'], [L`\sum_{i,k}x_i^{(k)}=1\ \Rightarrow\ 1\ \text{ecuación}`, 'Hay una suma por fase.']]),
      D('Cuenta las ecuaciones de equilibrio.', L`\mu_i^{(1)}=\mu_i^{(2)}=\dots=\mu_i^{(\varphi)}\ \Rightarrow\ c(\varphi-1)\ \text{ecuaciones}`, L`Igualar $\varphi$ valores son $\varphi-1$ igualdades, para cada componente.`,
        [[L`\mu_i^{(1)}=\dots=\mu_i^{(\varphi)}\ \Rightarrow\ c\,\varphi\ \text{ecuaciones}`, L`Entre $\varphi$ valores hay $\varphi-1$ signos igual.`], [L`\mu_1^{(k)}=\dots=\mu_c^{(k)}\ \Rightarrow\ \varphi(c-1)\ \text{ecuaciones}`, 'Se iguala el mismo componente entre fases, no componentes distintos.']]),
      D('Resta.', L`l=2+c\varphi-\varphi-c(\varphi-1)=c+2-\varphi`, L`Los términos $c\varphi$ se cancelan.`,
        [[L`l=2+c\varphi-\varphi-c(\varphi-1)=2-c-\varphi`, L`$-c(\varphi-1)=-c\varphi+c$: queda $+c$.`], [L`l=2+c\varphi-c(\varphi-1)=c+2`, L`Faltan las $\varphi$ ecuaciones de las fracciones.`]]),
    ],
    cierre: L`Pruebas: agua pura en una fase, 2; hirviendo, 1; punto triple, 0. Aire húmedo sin gotas ($c=2$, $\varphi=1$), 3: $p$, $T$ y una humedad.`,
  },
  {
    id: 'der-omega', concepto: 'humedad-absoluta', titulo: 'Humedad absoluta con presiones', nivel: 1, origen: 'P2 enero 2025, cuestión 5 (base del cálculo)',
    pide: L`Demuestra que $\omega=0{,}622\,\frac{p_v}{p-p_v}$, relaciónala con la humedad molar y despeja $p_v$.`,
    pasos: [
      D('Escribe cada masa con la ecuación de gas ideal.', L`m_v=\frac{p_vV}{R_vT},\qquad m_a=\frac{p_aV}{R_aT}`, L`Dalton: mismo volumen y misma temperatura, cada uno a su presión parcial.`,
        [[L`m_v=\frac{p_vV_v}{R_vT},\qquad m_a=\frac{p_aV_a}{R_aT}`, 'Los dos ocupan todo el volumen.'], [L`m_v=\frac{p_vV}{R_aT},\qquad m_a=\frac{p_aV}{R_aT}`, L`Cada gas lleva su constante: $R_v\neq R_a$.`]]),
      D('Divide.', L`\omega=\frac{m_v}{m_a}=\frac{R_a}{R_v}\frac{p_v}{p_a}`, L`$V$ y $T$ se cancelan y las constantes quedan invertidas.`,
        [[L`\omega=\frac{m_v}{m_a}=\frac{R_v}{R_a}\frac{p_v}{p_a}`, L`$R_v$ divide a $m_v$: queda abajo.`], [L`\omega=\frac{m_v}{m_v+m_a}=\frac{p_v}{p}`, 'Es por kilo de aire seco, no de mezcla.']]),
      D('Pasa a masas molares.', L`\frac{R_a}{R_v}=\frac{M_v}{M_a}=\frac{18{,}015}{28{,}964}=0{,}622`, L`$R=\tilde R/M$: el cociente se da la vuelta.`,
        [[L`\frac{R_a}{R_v}=\frac{M_a}{M_v}=1{,}608`, L`$R$ es inversamente proporcional a $M$.`], [L`\frac{R_a}{R_v}=\frac{M_v}{M_a+M_v}=0{,}383`, 'El cociente es entre los dos gases, no con la suma.']]),
      D(L`Pon $p_a$ en función de la presión total.`, L`\omega=0{,}622\,\frac{p_v}{p-p_v}`, L`$p=p_a+p_v$.`,
        [[L`\omega=0{,}622\,\frac{p_v}{p}`, 'Abajo va la presión del aire seco.'], [L`\omega=0{,}622\,\frac{p_v}{p+p_v}`, L`$p_a=p-p_v$.`]]),
      D('Relaciónala con la humedad molar.', L`\tilde\omega=\frac{n_v}{n_a}=\frac{p_v}{p-p_v}\ \Rightarrow\ \omega=0{,}622\,\tilde\omega`, L`Los moles van como las presiones parciales.`,
        [[L`\tilde\omega=\frac{n_v}{n}=\frac{p_v}{p}\ \Rightarrow\ \omega=0{,}622\,\tilde\omega`, L`$n_v/n$ es la fracción molar $x_v$, no $\tilde\omega$.`], [L`\tilde\omega=\frac{p_v}{p-p_v}\ \Rightarrow\ \tilde\omega=0{,}622\,\omega`, L`Al revés: el agua pesa menos, luego $\omega<\tilde\omega$.`]]),
      D(L`Despeja $p_v$.`, L`p_v=\frac{\omega\,p}{0{,}622+\omega}`, L`$\omega(p-p_v)=0{,}622\,p_v$ y agrupo $p_v$.`,
        [[L`p_v=\frac{\omega\,p}{0{,}622-\omega}`, L`El término $-\omega p_v$ pasa sumando.`], [L`p_v=\frac{\omega\,p}{0{,}622}`, L`Has olvidado el $p_v$ del denominador.`]]),
    ],
    cierre: L`Límites: $p_v\to0$ da $\omega\to0$; $p_v\to p$ da $\omega\to\infty$ (ya no queda aire seco). Coherente con la definición.`,
  },
  {
    id: 'der-molar-2024', concepto: 'humedad-relativa', titulo: L`Humedad molar en función de $\phi$`, nivel: 1, origen: 'P2 enero 2024, cuestión 4',
    pide: L`Calcula la humedad molar $\tilde\omega$ de una muestra de aire húmedo a partir de su humedad relativa $\phi$, su presión $p$ y la presión de saturación $p^*$ a su temperatura.`,
    pasos: [
      D('Escribe las dos definiciones.', L`\tilde\omega=\frac{n_v}{n_a},\qquad\phi=\frac{p_v}{p^*(T)}`, 'Son lo único que hay que saber de memoria.',
        [[L`\tilde\omega=\frac{n_v}{n_v+n_a},\qquad\phi=\frac{p_v}{p^*(T)}`, 'La humedad molar es por mol de aire seco.'], [L`\tilde\omega=\frac{n_v}{n_a},\qquad\phi=\frac{p_v}{p}`, L`$p_v/p$ es la fracción molar; $\phi$ compara con la saturación.`]]),
      D('Pasa de moles a presiones.', L`\tilde\omega=\frac{p_v}{p_a}=\frac{p_v}{p-p_v}`, L`Gas ideal con el mismo $V$ y $T$: $n_i=p_iV/(\tilde RT)$.`,
        [[L`\tilde\omega=0{,}622\,\frac{p_v}{p-p_v}`, 'El 0,622 es para masas.'], [L`\tilde\omega=\frac{p_v}{p}`, 'El denominador es la presión del aire seco.']]),
      D(L`Introduce $\phi$.`, L`\tilde\omega=\frac{\phi\,p^*}{p-\phi\,p^*}`, L`$p_v=\phi p^*$ arriba y abajo.`,
        [[L`\tilde\omega=\frac{\phi\,p^*}{p-p^*}`, L`$\phi$ también va en el denominador.`], [L`\tilde\omega=\frac{p^*}{\phi\,p-p^*}`, L`$p_v=\phi p^*$, no $p^*/\phi$.`]]),
      D(L`Simplifica dividiendo por $p^*$.`, L`\tilde\omega=\frac{\phi}{p/p^*-\phi}`, 'Es la forma que piden.',
        [[L`\tilde\omega=\frac{\phi}{p^*/p-\phi}`, L`$p$ dividida por $p^*$, no al revés.`], [L`\tilde\omega=\frac{1}{p/p^*-\phi}`, L`En el numerador sigue estando $\phi$.`]]),
    ],
    cierre: L`Límites: $\phi=0$ da 0; con $\phi=1$ y $p\to p^*$ se dispara, porque el agua hierve y no queda aire. A 30 °C, 60 % y 1,013 bar: $0{,}6/(23{,}86-0{,}6)=0{,}0258$.`,
  },
  {
    id: 'der-phi-omega', concepto: 'humedad-relativa', titulo: L`$\phi$ a partir de $\omega$`, nivel: 1, origen: 'Anexo 2019-2020, problema 73',
    pide: L`Define humedad absoluta y relativa. Halla $\phi$ si se conoce $\omega$ e indica qué más información hace falta.`,
    pasos: [
      D('Definiciones.', L`\omega=\frac{m_v}{m_a}=0{,}622\,\frac{p_v}{p-p_v},\qquad\phi=\frac{p_v}{p^*(T)}`, 'Masa de vapor por masa de aire seco, y presión del vapor frente a la de saturación.',
        [[L`\omega=\frac{m_v}{m}=0{,}622\,\frac{p_v}p,\qquad\phi=\frac{p_v}{p^*(T)}`, 'La base es el aire seco.'], [L`\omega=0{,}622\,\frac{p_v}{p-p_v},\qquad\phi=\frac{\omega}{100}`, L`$\phi$ no es $\omega$ en porcentaje.`]]),
      D(L`Despeja $p_v$.`, L`\omega(p-p_v)=0{,}622\,p_v\ \Rightarrow\ p_v=\frac{\omega}{\omega+0{,}622}\,p`, L`Es el eslabón común de las dos humedades.`,
        [[L`p_v=\frac{\omega}{0{,}622}\,p`, L`Falta el $\omega$ del denominador.`], [L`p_v=\frac{\omega+0{,}622}{\omega}\,p`, L`Invertida: daría $p_v>p$.`]]),
      D('Divide por la saturación.', L`\phi=\frac{\omega}{\omega+0{,}622}\,\frac{p}{p^*(T)}`, L`Definición de $\phi$.`,
        [[L`\phi=\frac{\omega}{\omega+0{,}622}\,\frac{p^*(T)}{p}`, 'Cociente de presiones invertido.'], [L`\phi=\frac{\omega}{\omega_{sat}(T)}`, L`Es una aproximación: exacto sería $p_v/p^*$, y $\omega$ no es proporcional a $p_v$.`]]),
      D('Indica qué falta.', L`l=c+2-\varphi=2+2-1=3:\quad\omega,\ p,\ T`, L`Además de $\omega$ hacen falta $p$, $T$ y la curva $p^*(T)$ del agua.`,
        [[L`l=2:\quad\omega,\ T`, L`La presión total también cuenta: $p_v$ depende de ella.`], [L`l=3:\quad\omega,\ p,\ T_D`, L`$T_D$ es redundante: sale de $\omega$ y $p$.`]]),
    ],
    cierre: L`Comprobación: con $\omega=0{,}0159$, $p=1{,}013$ y $p^*(25)=0{,}0316$ bar sale $\phi=0{,}80$, el dato del examen de 2025.`,
  },
  {
    id: 'der-august', concepto: 'curva-saturacion', titulo: 'De Clapeyron a August', nivel: 2, origen: null,
    pide: L`Obtén $\ln p^*=A-B/T$ para el agua a partir de la ecuación de Clapeyron e identifica $B$.`,
    pasos: [
      D('Ecuación de Clapeyron para líquido-vapor.', L`\frac{dp^*}{dT}=\frac{l}{T(v_v-v_l)}`, L`Sale de $dg_l=dg_v$ a lo largo de la curva, con $\Delta s=l/T$.`,
        [[L`\frac{dp^*}{dT}=\frac{T(v_v-v_l)}{l}`, 'Está invertida.'], [L`\frac{dp^*}{dT}=\frac{l}{v_v-v_l}`, L`Falta $T$: $\Delta s=l/T$.`]]),
      D('Aplica las dos simplificaciones de volumen.', L`v_l\ll v_v,\quad v_v=\frac{R_vT}{p^*}\ \Rightarrow\ \frac{dp^*}{dT}=\frac{l\,p^*}{R_vT^2}`, 'Líquido casi sin volumen y vapor como gas ideal.',
        [[L`\frac{dp^*}{dT}=\frac{l\,p^*}{R_vT}`, L`Una $T$ viene de Clapeyron y otra del gas ideal.`], [L`\frac{dp^*}{dT}=\frac{l\,p^*}{R_aT^2}`, 'La constante es la del agua, no la del aire.']]),
      D('Separa variables.', L`\frac{dp^*}{p^*}=\frac{l}{R_v}\frac{dT}{T^2}`, 'Presiones a un lado y temperaturas al otro.',
        [[L`p^*\,dp^*=\frac{l}{R_v}\frac{dT}{T^2}`, L`$p^*$ pasa dividiendo.`], [L`\frac{dp^*}{p^*}=\frac{l}{R_v}T^2\,dT`, L`$T^2$ se queda en el denominador.`]]),
      D(L`Integra con $l$ constante.`, L`\ln p^*=A-\frac{l}{R_v}\frac1T,\qquad B=\frac l{R_v}`, L`$\int dT/T^2=-1/T$ y $A$ es la constante de integración.`,
        [[L`\ln p^*=A+\frac{l}{R_v}\frac1T`, L`Signo de la primitiva: $p^*$ bajaría al calentar.`], [L`\ln p^*=A+\frac{l}{R_v}\ln T`, L`Es $1/T^2$, no $1/T$.`]]),
    ],
    cierre: L`Con $B=5121$ K sale $l=5121\cdot0{,}4615=2363$ kJ/kg: un valor medio creíble (2501 a 0 °C, 2257 a 100 °C). Por ser constante, la fórmula se desvía algo lejos de su zona de ajuste.`,
  },
  {
    id: 'der-rocio', concepto: 'rocio', titulo: 'Temperatura de rocío con August', nivel: 2, origen: null,
    pide: L`Con $\ln p^*=A-B/T$, obtén la temperatura de rocío de un aire a temperatura $T$ y humedad relativa $\phi$ que se enfría a presión constante.`,
    pasos: [
      D('Plantea la condición de rocío.', L`p^*(T_D)=p_v=\phi\,p^*(T)`, L`A $p$ constante y sin perder agua, $p_v$ no cambia mientras se enfría.`,
        [[L`p^*(T_D)=p`, 'La que satura es la presión del vapor, no la total.'], [L`p^*(T_D)=\frac{p^*(T)}{\phi}`, L`$p_v=\phi p^*$: saldría un rocío mayor que $T$.`]]),
      D('Toma logaritmos y mete August.', L`A-\frac B{T_D}=\ln\phi+A-\frac BT`, 'El logaritmo de un producto es una suma.',
        [[L`A-\frac B{T_D}=\phi\left(A-\frac BT\right)`, L`$\ln(\phi p^*)=\ln\phi+\ln p^*$.`], [L`A-\frac B{T_D}=A-\frac BT-\ln\phi`, L`$\ln\phi$ entra sumando (y es negativo).`]]),
      D(L`Despeja $1/T_D$.`, L`\frac1{T_D}=\frac1T-\frac{\ln\phi}{B}`, L`$A$ se cancela y divido por $-B$.`,
        [[L`\frac1{T_D}=\frac1T+\frac{\ln\phi}{B}`, L`Al dividir por $-B$ cambia el signo: con $\ln\phi<0$ debe salir $1/T_D>1/T$.`], [L`T_D=T-\frac{B}{\ln\phi}`, 'La inversa de una suma no es la suma de las inversas.']]),
      D('Invierte.', L`T_D=\frac{T}{1-\dfrac{T\ln\phi}{B}}`, L`Multiplico y divido por $T$.`,
        [[L`T_D=\frac{T}{1+\dfrac{T\ln\phi}{B}}`, L`Daría $T_D>T$.`], [L`T_D=\frac{T}{1-\dfrac{\ln\phi}{B}}`, L`Al sacar $1/T$ factor común aparece $T$ junto al logaritmo.`]]),
    ],
    cierre: L`$\phi=1$ da $T_D=T$; $\phi<1$ da $T_D<T$. $T$ en kelvin. A 30 °C y 40 %, $T_D=287{,}6$ K, unos 14,4 °C (con tablas, 14,9).`,
  },
  {
    id: 'der-densidad', concepto: 'densidad', titulo: 'Densidad del aire húmedo', nivel: 2, origen: 'P2 enero 2022, test, pregunta 5 (también 2020 y 2021)',
    pide: L`Deduce la densidad del aire húmedo en función de $\omega$, $\tilde\omega$ y la densidad $\rho_a$ del aire seco a la misma $T$ y $p$. Demuestra que es menor que $\rho_a$.`,
    pasos: [
      D('Masa de la mezcla con el aire seco como base.', L`m=m_a+m_v=m_a(1+\omega)`, L`$m_v=\omega m_a$.`,
        [[L`m=m_a(1-\omega)`, 'El vapor suma masa a la mezcla.'], [L`m=m_a\,\omega`, 'Eso es solo el vapor.']]),
      D('Moles de la mezcla.', L`n=n_a+n_v=n_a(1+\tilde\omega)`, L`$n_v=\tilde\omega n_a$.`,
        [[L`n=n_a(1+\omega)`, L`En moles va la humedad molar.`], [L`n=n_a(1+0{,}622\,\omega)`, L`$\tilde\omega=\omega/0{,}622$, no $0{,}622\,\omega$.`]]),
      D('Volumen por la ecuación de gas ideal de la mezcla.', L`V=\frac{n\tilde RT}{p}=\frac{n_a(1+\tilde\omega)\tilde RT}{p}`, L`Moles totales a la presión total.`,
        [[L`V=\frac{n_a\tilde RT}{p}`, 'Faltan los moles de vapor (o bien usa la presión parcial).'], [L`V=\frac{n_a(1+\tilde\omega)\tilde RT}{p-p_v}`, 'Con los moles totales va la presión total.']]),
      D('Divide masa entre volumen.', L`\rho=\frac mV=\frac{m_a}{n_a}\frac{p}{\tilde RT}\,\frac{1+\omega}{1+\tilde\omega}`, 'Agrupo lo que no depende de la humedad.',
        [[L`\rho=\frac{m_a}{n_a}\frac{p}{\tilde RT}\,\frac{1+\tilde\omega}{1+\omega}`, 'La masa va arriba y los moles abajo.'], [L`\rho=\frac{m_a}{n_a}\frac{p}{\tilde RT}(1+\omega)(1+\tilde\omega)`, L`$1+\tilde\omega$ está en el volumen: divide.`]]),
      D(L`Reconoce $\rho_a$.`, L`\frac{m_a}{n_a}=M_a,\quad\rho_a=\frac{pM_a}{\tilde RT}\ \Rightarrow\ \rho=\rho_a\,\frac{1+\omega}{1+\tilde\omega}`, L`$\rho_a$: aire seco a la misma $T$ y a la presión total $p$.`,
        [[L`\rho_a=\frac{p_aM_a}{\tilde RT}\ \Rightarrow\ \rho=\rho_a\,\frac{1+\omega}{1+\tilde\omega}`, L`Con $p_a$ la fórmula correcta sería $\rho=\rho_a(1+\omega)$.`], [L`\rho=\rho_a\,\frac{1-\omega}{1-\tilde\omega}`, L`Signos cambiados: daría $\rho>\rho_a$. Era la opción trampa del test.`]]),
      D('Compara con el aire seco.', L`\tilde\omega=\frac{\omega}{0{,}622}>\omega\ \Rightarrow\ \rho<\rho_a`, 'El denominador es mayor que el numerador.',
        [[L`\omega>0\ \Rightarrow\ 1+\omega>1\ \Rightarrow\ \rho>\rho_a`, L`Olvidas que $1+\tilde\omega$ crece más.`], [L`\tilde\omega=0{,}622\,\omega<\omega\ \Rightarrow\ \rho>\rho_a`, L`$\omega=0{,}622\,\tilde\omega$, no al revés.`]]),
    ],
    cierre: L`A 25 °C, 1,013 bar y $\omega=0{,}0159$: de 1,184 baja a 1,172 kg/m³, un 1 %. Menos sustentación en un día cálido y húmedo.`,
  },
  {
    id: 'der-volumen', concepto: 'densidad', titulo: 'Volumen por kilo de aire seco', nivel: 1, origen: null,
    pide: L`Obtén el volumen específico que se lee en la carta, en m³ por kg de aire seco, y su relación con la densidad de la mezcla.`,
    pasos: [
      D('Gas ideal para el aire seco.', L`p_aV=m_aR_aT`, 'Dalton: el aire seco llena todo el volumen a su presión parcial.',
        [[L`pV=m_aR_aT`, 'La presión total corresponde a los dos gases.'], [L`p_aV=mR_aT`, 'Con la presión del aire seco va la masa de aire seco.']]),
      D('Despeja el volumen por kilo de aire seco.', L`v=\frac V{m_a}=\frac{R_aT}{p-p_v}`, L`$p_a=p-p_v$.`,
        [[L`v=\frac{R_aT}{p}`, 'Eso es aire seco puro a la presión total.'], [L`v=\frac{(R_a+R_v)T}{p}`, 'Las constantes no se suman sin ponderar.']]),
      D('Relaciónalo con la densidad de la mezcla.', L`\rho=\frac mV=\frac{m_a(1+\omega)}{V}=\frac{1+\omega}{v}`, 'La densidad cuenta también el vapor.',
        [[L`\rho=\frac1v`, L`$v$ es por kilo de aire seco: falta el $1+\omega$.`], [L`\rho=\frac{1}{v(1+\omega)}`, 'La mezcla tiene más masa que el aire seco en ese volumen.']]),
    ],
    cierre: L`Uso: $\dot m_a=\dot V/v$. A 30 °C y 40 % sale $v=0{,}873$ m³/kg y $\rho=1{,}157$ kg/m³.`,
  },
  {
    id: 'der-entalpia', concepto: 'entalpia', titulo: 'Entalpía y entropía por kilo de aire seco', nivel: 2, origen: null,
    pide: L`Obtén la entalpía del aire húmedo por kilo de aire seco con origen en aire seco y agua líquida a 0 °C, y la entropía específica del vapor en función de $\phi$.`,
    pasos: [
      D('Reparte la entalpía de la mezcla.', L`h=\frac{m_ah_a+m_vh_v}{m_a}=h_a+\omega h_v`, L`En mezcla ideal las entalpías se suman; la base es $m_a$.`,
        [[L`h=\frac{m_ah_a+m_vh_v}{m_a+m_v}=h_a+\omega h_v`, 'Por kilo de mezcla no sale esa expresión: la base es el aire seco.'], [L`h=\omega h_a+h_v`, L`$\omega$ acompaña al vapor.`]]),
      D('Escribe la del aire seco.', L`h_a=c_{p,a}\,t=1{,}005\,t`, L`Gas perfecto con origen a 0 °C, $t$ en °C.`,
        [[L`h_a=1{,}005\,T\ (T\ \text{en K})`, 'El origen elegido es 0 °C.'], [L`h_a=0{,}718\,t`, L`Ese es $c_v$: da energía interna.`]]),
      D('Escribe la del vapor.', L`h_v=l_0+c_{p,v}\,t=2501+1{,}86\,t`, L`Desde agua líquida a 0 °C: evaporar a 0 °C y calentar el vapor. Como gas ideal, no depende de $p_v$.`,
        [[L`h_v=1{,}86\,t`, 'Falta evaporar: el origen es agua líquida.'], [L`h_v=2501+4{,}18\,t`, 'Ese calor específico es el del líquido; aquí se calienta vapor.']]),
      D('Reúne.', L`h=1{,}005\,t+\omega\,(2501+1{,}86\,t)`, L`kJ por kg de aire seco.`,
        [[L`h=1{,}005\,t+2501+1{,}86\,\omega t`, L`$\omega$ multiplica a toda la entalpía del vapor.`], [L`h=(1+\omega)\,1{,}005\,t+2501\,\omega`, L`El vapor tiene su propio $c_p$.`]]),
      D('Entropía del vapor no saturado.', L`s_v(T,p_v)=s_v^{sat}(T)-R_v\ln\frac{p_v}{p^*}=s_v^{sat}(T)-R_v\ln\phi`, L`Isoterma de gas ideal desde $p^*$ hasta $p_v=\phi p^*$.`,
        [[L`s_v(T,p_v)=s_v^{sat}(T)+R_v\ln\phi`, 'A menos presión, más entropía: el signo es menos.'], [L`s_v(T,p_v)=s_v^{sat}(T)`, 'La entalpía no depende de la presión; la entropía sí.']]),
    ],
    cierre: L`25 °C y $\omega=0{,}0159$: $25{,}1+40{,}5=65{,}6$ kJ/kg a.s. El 1,6 % de vapor lleva más de la mitad.`,
  },
  {
    id: 'der-poynting', concepto: 'poynting', titulo: 'Factor de Poynting', nivel: 3, origen: null,
    pide: L`Demuestra que la presión del aire apenas cambia la presión de saturación del vapor y calcula el efecto a 25 °C y 1 atm.`,
    pasos: [
      D('Impón equilibrio del agua a T constante.', L`\mu_l=\mu_v\ \Rightarrow\ d\mu_l=d\mu_v\ \Rightarrow\ v_l\,dp=v_v\,dp_v`, L`Al variar la presión total el equilibrio se mantiene. El líquido está a $p$ y el vapor a $p_v$; $d\mu=v\,dp$ a $T$ fija.`,
        [[L`v_l\,dp_v=v_v\,dp`, 'Está cruzado: el líquido soporta la presión total y el vapor solo la suya.'], [L`v_l\,dp=v_v\,dp`, L`El vapor no está a la presión total: $dp_v\neq dp$.`]]),
      D('Mete el vapor como gas ideal.', L`v_l\,dp=R_vT\,\frac{dp_v}{p_v}`, L`$v_v=R_vT/p_v$.`,
        [[L`v_l\,dp=R_vT\,\frac{dp_v}{p}`, L`El volumen del vapor se calcula con su presión parcial.`], [L`v_l\,dp=R_aT\,\frac{dp_v}{p_v}`, 'La constante es la del agua.']]),
      D('Integra desde agua sola.', L`v_l\,(p-p^*)=R_vT\ln\frac{p_v}{p^*}`, L`Sin aire, $p=p_v=p^*$. El líquido es casi incompresible: $v_l$ constante.`,
        [[L`v_l\,p=R_vT\ln p_v`, 'Falta el estado inicial, y el logaritmo no puede llevar unidades.'], [L`v_l\,(p-p^*)=R_vT\,(p_v-p^*)`, L`La integral de $dp_v/p_v$ es un logaritmo.`]]),
      D('Despeja el cociente.', L`\frac{p_v}{p^*}=\exp\!\left[\frac{v_l(p-p^*)}{R_vT}\right]`, 'Exponencial de los dos lados.',
        [[L`\frac{p_v}{p^*}=\exp\!\left[-\frac{v_l(p-p^*)}{R_vT}\right]`, 'Comprimir el líquido aumenta su tendencia a escapar: signo más.'], [L`\frac{p_v}{p^*}=1+\frac{R_vT}{v_l(p-p^*)}`, 'El cociente del exponente está invertido.']]),
      D('Evalúa a 25 °C y 1 atm.', L`\frac{10^{-3}\cdot10^5}{461{,}5\cdot298}=7{,}3\cdot10^{-4}\ \Rightarrow\ \frac{p_v}{p^*}\approx1{,}0007`, L`$v_l=10^{-3}$ m³/kg y $p-p^*\approx10^5$ Pa.`,
        [[L`\frac{10^{-3}\cdot1}{461{,}5\cdot298}=7{,}3\cdot10^{-9}\ \Rightarrow\ \frac{p_v}{p^*}\approx1`, 'La presión va en pascales, no en bar.'], [L`\frac{10^{-3}\cdot10^5}{0{,}4615\cdot298}=0{,}73\ \Rightarrow\ \frac{p_v}{p^*}\approx2{,}1`, L`$R_v$ en J/(kg K): has mezclado kJ con Pa·m³.`]]),
    ],
    cierre: L`Un 0,07 %: se usa la $p^*$ del agua pura. A 300 bar el exponente sería 0,22 y ya no se podría despreciar.`,
  },
  {
    id: 'der-saturacion-adiabatica', concepto: 'saturacion-adiabatica', titulo: 'Humedad con dos termómetros', nivel: 3, origen: null,
    pide: L`Aire a $T$ con humedad $\omega$ desconocida atraviesa un túnel aislado con agua y sale saturado a $T_{sa}$, temperatura a la que se repone el agua. Halla $\omega$.`,
    pasos: [
      D('Balance de agua por kilo de aire seco.', L`\frac{\dot m_l}{\dot m_a}=\omega'-\omega`, L`El aire seco no cambia; el agua que gana el aire es la que se repone.`,
        [[L`\frac{\dot m_l}{\dot m_a}=\omega-\omega'`, L`El aire sale con más agua: $\omega'>\omega$.`], [L`\frac{\dot m_l}{\dot m_a}=\omega'`, 'El aire ya traía algo de vapor.']]),
      D('Humedad a la salida.', L`\omega'=0{,}622\,\frac{p^*(T_{sa})}{p-p^*(T_{sa})}`, L`Sale saturado: $p_v=p^*(T_{sa})$.`,
        [[L`\omega'=0{,}622\,\frac{p^*(T)}{p-p^*(T)}`, L`Se satura a la temperatura de salida, no a la de entrada.`], [L`\omega'=0{,}622\,\frac{p^*(T_{sa})}{p}`, 'Falta restar la presión del vapor.']]),
      D('Primer principio.', L`h_a(T)+\omega h_v(T)+(\omega'-\omega)h_l(T_{sa})=h_a(T_{sa})+\omega'h_v(T_{sa})`, 'Abierto, estacionario, sin calor ni trabajo: entradas igual a salidas, por kilo de aire seco.',
        [[L`h_a(T)+\omega h_v(T)=h_a(T_{sa})+\omega'h_v(T_{sa})`, 'Falta el agua líquida que entra.'], [L`h_a(T)+\omega h_v(T)+(\omega'-\omega)h_v(T_{sa})=h_a(T_{sa})+\omega'h_v(T_{sa})`, 'El agua entra líquida, no vapor: ahí está todo el efecto.']]),
      D(L`Agrupa los términos con $\omega$.`, L`\omega\left[h_v(T)-h_l(T_{sa})\right]=h_a(T_{sa})-h_a(T)+\omega'\left[h_v(T_{sa})-h_l(T_{sa})\right]`, L`$-\omega h_l$ se queda a la izquierda y $\omega'h_l$ pasa a la derecha restando.`,
        [[L`\omega\left[h_v(T)+h_l(T_{sa})\right]=h_a(T_{sa})-h_a(T)+\omega'\left[h_v(T_{sa})-h_l(T_{sa})\right]`, L`El término es $-\omega h_l$.`], [L`\omega\left[h_v(T)-h_l(T_{sa})\right]=h_a(T)-h_a(T_{sa})+\omega'\left[h_v(T_{sa})-h_l(T_{sa})\right]`, L`$h_a(T)$ pasa restando a la derecha.`]]),
      D('Introduce el calor latente y divide.', L`\omega=\frac{c_{p,a}(T_{sa}-T)+\omega'\,l_v(T_{sa})}{h_v(T)-h_l(T_{sa})}`, L`$h_v-h_l=l_v$ solo cuando los dos están a la misma temperatura: arriba sí, abajo no.`,
        [[L`\omega=\frac{c_{p,a}(T-T_{sa})+\omega'\,l_v(T_{sa})}{h_v(T)-h_l(T_{sa})}`, L`Signo del término sensible: saldría $\omega>\omega'$.`], [L`\omega=\omega'+\frac{c_{p,a}(T_{sa}-T)}{c_{p,a}T_{sa}}`, 'Ha desaparecido el calor latente.']]),
    ],
    cierre: L`Si $T=T_{sa}$ el aire ya estaba saturado y queda $\omega=\omega'$. Con 30 y 20 °C sale $\omega=0{,}0105$ y $\phi\approx40\,\%$.`,
  },
  {
    id: 'der-mezcla-corrientes', concepto: 'balances', titulo: 'La mezcla cae en la recta que une los puntos', nivel: 2, origen: 'Colección, problema 26 (justificación)',
    pide: L`Dos corrientes de aire húmedo se mezclan adiabáticamente a presión constante, sin condensación. Halla $\omega_3$, $h_3$ y $t_3$, y demuestra que el punto 3 está en la recta 1-2 del plano $h$-$\omega$.`,
    pasos: [
      D('Balance de aire seco y de agua.', L`\dot m_{a3}=\dot m_{a1}+\dot m_{a2},\qquad\omega_3=\frac{\dot m_{a1}\omega_1+\dot m_{a2}\omega_2}{\dot m_{a1}+\dot m_{a2}}`, L`El vapor de cada corriente es $\dot m_a\omega$.`,
        [[L`\omega_3=\omega_1+\omega_2`, 'Las humedades son cocientes: no se suman, se ponderan.'], [L`\omega_3=\frac{\dot V_1\omega_1+\dot V_2\omega_2}{\dot V_1+\dot V_2}`, 'El volumen no se conserva ni es proporcional a la masa de aire seco.']]),
      D('Balance de energía.', L`h_3=\frac{\dot m_{a1}h_1+\dot m_{a2}h_2}{\dot m_{a1}+\dot m_{a2}}`, L`Sin calor ni trabajo; $h$ por kilo de aire seco.`,
        [[L`t_3=\frac{\dot m_{a1}t_1+\dot m_{a2}t_2}{\dot m_{a1}+\dot m_{a2}}`, 'Es solo aproximado: lo que se conserva es la entalpía.'], [L`h_3=h_1+h_2`, 'Son entalpías específicas: hay que ponderar.']]),
      D('Despeja la temperatura.', L`t_3=\frac{h_3-2501\,\omega_3}{1{,}005+1{,}86\,\omega_3}`, L`Se invierte $h=1{,}005t+\omega(2501+1{,}86t)$.`,
        [[L`t_3=\frac{h_3}{1{,}005+1{,}86\,\omega_3}`, 'Falta quitar el calor latente que lleva el vapor.'], [L`t_3=\frac{h_3+2501\,\omega_3}{1{,}005+1{,}86\,\omega_3}`, 'El término latente se resta.']]),
      D('Comprueba que los tres puntos están alineados.', L`\frac{h_3-h_1}{\omega_3-\omega_1}=\frac{h_2-h_1}{\omega_2-\omega_1}`, L`$h_3-h_1$ y $\omega_3-\omega_1$ llevan el mismo factor $\frac{\dot m_{a2}}{\dot m_{a1}+\dot m_{a2}}$, que se cancela.`,
        [[L`\frac{h_3-h_1}{\omega_3-\omega_1}=\frac{\dot m_{a2}}{\dot m_{a1}}\,\frac{h_2-h_1}{\omega_2-\omega_1}`, 'El factor de caudales aparece arriba y abajo y se va.'], [L`(h_3-h_1)(\omega_3-\omega_1)=(h_2-h_1)(\omega_2-\omega_1)`, 'Alineados significa igual pendiente, no igual producto.']]),
      D('Sitúa el punto en el segmento.', L`\frac{\overline{13}}{\overline{12}}=\frac{\dot m_{a2}}{\dot m_{a1}+\dot m_{a2}}`, 'Regla de la palanca: cuanto más caudal tiene 2, más cerca queda de 2.',
        [[L`\frac{\overline{13}}{\overline{12}}=\frac{\dot m_{a1}}{\dot m_{a1}+\dot m_{a2}}`, 'Al revés: si 2 domina, la distancia a 1 debe ser grande.'], [L`\frac{\overline{13}}{\overline{12}}=\frac12`, 'Solo con caudales de aire seco iguales.']]),
    ],
    cierre: L`En la carta, con ejes casi rectos en $h$ y $\omega$, también se ve como una recta. Si ese segmento cruza la saturación, aparece niebla y hay que añadir el agua líquida a los balances.`,
  },
  {
    id: 'der-condensada', concepto: 'balances', titulo: 'Agua condensada de una masa de aire húmedo', nivel: 2, origen: 'Colección, problema 25 (caso general)',
    pide: L`Una masa $m$ de aire húmedo a $T_1$, $\phi_1$ se enfría a presión constante hasta $T_2$. Halla una expresión de la masa de agua condensada que valga tanto si llega al rocío como si no.`,
    pasos: [
      D('Separa el aire seco.', L`m=m_a(1+\omega_1)\ \Rightarrow\ m_a=\frac{m}{1+\omega_1}`, L`$m$ incluye el vapor inicial.`,
        [[L`m_a=m`, 'Un kilo de mezcla no es un kilo de aire seco.'], [L`m_a=m(1-\omega_1)`, L`$\omega$ es por kilo de aire seco, así que se divide por $1+\omega_1$.`]]),
      D('Escribe el criterio de condensación.', L`T_2<T_D\ \Leftrightarrow\ \phi_1p^*(T_1)>p^*(T_2)`, L`$p_v$ se conserva hasta el rocío y $p^*$ es creciente.`,
        [[L`T_2<T_D\ \Leftrightarrow\ p>p^*(T_2)`, 'Se compara la presión del vapor, no la total.'], [L`T_2<T_D\ \Leftrightarrow\ \phi_1p^*(T_1)<p^*(T_2)`, 'Desigualdad al revés: hay gotas si el vapor supera el tope.']]),
      D('Da la humedad final en los dos casos.', L`\omega_2=\min\left\{\omega_1,\ 0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}\right\}`, 'Si condensa, queda saturado; si no, no cambia.',
        [[L`\omega_2=0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}`, 'Vale solo si condensa. Si no llega al rocío te daría agua de la nada.'], [L`\omega_2=\max\left\{\omega_1,\ 0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}\right\}`, 'Es el menor: no puede tener más agua que al principio ni más que el tope.']]),
      D('Balance de agua.', L`m_w=m_a(\omega_1-\omega_2)=\frac{m\,(\omega_1-\omega_2)}{1+\omega_1}\ge0`, 'El aire seco no cambia; lo que falta de vapor es líquido.',
        [[L`m_w=m\,(\omega_1-\omega_2)`, 'Has tomado la mezcla como aire seco.'], [L`m_w=\frac{m\,\omega_1}{1+\omega_1}-\frac{m\,\omega_2}{1+\omega_2}`, L`La masa de aire húmedo final ya no es $m$: se ha ido agua. La que se conserva es $m_a$.`]]),
    ],
    cierre: L`Con 1 kg a 21 °C y 70 % enfriado a 4,5 °C salen 5,6 g; con 35 %, solo 0,17 g; con 30 %, nada: el umbral es $\phi_1=p^*(4{,}5)/p^*(21)=33{,}9\,\%$.`,
  },
  {
    id: 'der-presion', concepto: 'presion', titulo: 'Más humedad absoluta con menos presión', nivel: 2, origen: null,
    pide: L`Demuestra que, a igual $T$ y $\phi$, la humedad absoluta aumenta al bajar la presión total, y que la temperatura de rocío no cambia.`,
    pasos: [
      D(L`Escribe $\omega$ con $\phi$.`, L`\omega=0{,}622\,\frac{\phi p^*(T)}{p-\phi p^*(T)}`, L`$p_v=\phi p^*(T)$, y $p^*$ solo depende de $T$.`,
        [[L`\omega=0{,}622\,\frac{\phi p^*(T,p)}{p-\phi p^*(T,p)}`, L`$p^*$ es una propiedad del agua: no depende de la presión total.`], [L`\omega=0{,}622\,\phi\,\frac{p^*(T)}{p-p^*(T)}`, L`$\phi$ también afecta al denominador.`]]),
      D(L`Deriva respecto de $p$ con $T$ y $\phi$ fijas.`, L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}=-0{,}622\,\frac{\phi p^*}{(p-\phi p^*)^2}`, L`Solo depende de $p$ el denominador.`,
        [[L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}=0{,}622\,\frac{\phi p^*}{(p-\phi p^*)^2}`, L`La derivada de $1/x$ es $-1/x^2$.`], [L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}=0`, L`$p_v$ no cambia, pero $p_a$ sí.`]]),
      D('Interpreta el signo.', L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}<0\ \Rightarrow\ p\downarrow\ \Rightarrow\ \omega\uparrow`, 'Mismo vapor y menos aire seco con quien repartirlo.',
        [[L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}<0\ \Rightarrow\ p\downarrow\ \Rightarrow\ \omega\downarrow`, L`Derivada negativa significa que van en sentidos opuestos.`], [L`\left(\frac{\partial\omega}{\partial p}\right)_{T,\phi}<0\ \Rightarrow\ \omega<0`, L`El signo es de la derivada, no de $\omega$.`]]),
      D('Comprueba el rocío.', L`p^*(T_D)=\phi p^*(T)\ \Rightarrow\ T_D=T_D(T,\phi)`, L`La presión total no aparece.`,
        [[L`p^*(T_D)=\frac{\omega p}{0{,}622}\ \Rightarrow\ T_D\uparrow\ \text{al bajar}\ p`, L`Además de faltar $\omega$ en el denominador, $\omega p$ no sube: $p_v$ es constante.`], [L`p^*(T_D)=\phi p\ \Rightarrow\ T_D\downarrow\ \text{al bajar}\ p`, L`$\phi$ multiplica a $p^*$, no a $p$.`]]),
    ],
    cierre: L`20 °C y 60 %: de 0,00874 (1,013 bar) a 0,01186 (0,75 bar). Si lo que se conserva es el mismo aire al expandirse, la constante es $\omega$, y entonces baja el rocío.`,
  },
];

/* ───────────────────────────── PROBLEMAS ───────────────────────────── */
const fPv = L`p_v=\phi\,p^*(T)`, fW = L`\omega=0{,}622\,\frac{p_v}{p-p_v}`;
const falsosPv = mal([[L`p_v=\phi\,p`, 'La humedad relativa se aplica al tope, no a la presión total.'], [L`p_v=\frac{p^*(T)}{\phi}`, 'El vapor no puede superar el tope: se multiplica.']]);
const falsosW = mal([[L`\omega=0{,}622\,\frac{p_v}{p}`, 'Abajo va la presión del aire seco.'], [L`\omega=\frac{p_v}{p-p_v}`, 'Eso es la humedad molar: falta 0,622.'], [L`\omega=1{,}608\,\frac{p_v}{p-p_v}`, L`El cociente es $M_v/M_a$, no al revés.`]]);
const dT = (s, v, nom) => ({ s, v, u: '°C', n: nom }), dP = (s, v, nom) => ({ s, v, u: 'bar', n: nom });
const errPhi = phi => [phi * 100, 'Ha entrado como tanto por ciento: usa tanto por uno.'];

const problemas = [
  {
    id: 'humedad-rocio', concepto: ['curva-saturacion', 'humedad-absoluta', 'rocio'], titulo: 'Humedad y rocío con Antoine', nivel: 2, origen: 'P2 enero 2025, cuestión 5 (8 %)', receta: 'De T y φ a todo lo demás', reconoce: 'Dan temperatura, humedad relativa y una fórmula de la curva de saturación.',
    gen(r) {
      const t = r ? entre(r, 14, 42, 1) : 25, phi = r ? entre(r, 0.35, 0.9, 0.05) : 0.8, p = r ? entre(r, 0.85, 1.03, 0.01) : 1.013;
      const e = 8.07131 - 1730.63 / (t + 233.426), P = 10 ** e / 750.1, pv = phi * P, om = w(pv, p), Td = 1730.63 / (8.07131 - Math.log10(pv * 750.1)) - 233.426;
      return {
        enunciado: L`Para la presión de saturación del agua se puede usar la ecuación de Antoine, $p^*(\text{bar})=\frac{1}{750{,}1}\,10^{\,8{,}07131-\frac{1730{,}63}{T(^\circ\text C)+233{,}426}}$. Se tiene aire húmedo a ${n(t)} °C, ${n(p)} bar y una humedad relativa del ${n(100 * phi)} %. Halla su humedad absoluta y su temperatura de rocío.`,
        datos: [dT('T', t, 'Temperatura del aire'), dP('p', p, 'Presión total'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }],
        pasos: [
          { id: 'psat', pide: `Presión de saturación a ${n(t)} °C`, s: 'p^*(T)', u: 'bar', valor: P, tol: 0.012, formula: L`p^*=\frac{1}{750{,}1}\,10^{\,8{,}07131-\frac{1730{,}63}{T+233{,}426}}`, porque: 'Es el tope de vapor a tu temperatura. T en °C y potencia de 10.', pista: 'Calcula primero el exponente y guarda cinco decimales.',
            falsos: mal([[L`p^*=\frac{1}{750{,}1}\,e^{\,8{,}07131-\frac{1730{,}63}{T+233{,}426}}`, 'La ecuación de Antoine va con logaritmo decimal.'], [L`p^*=\frac{1}{750{,}1}\,10^{\,8{,}07131-\frac{1730{,}63}{T+273{,}15+233{,}426}}`, 'T en °C: el 233,426 ya hace casi el paso a kelvin.'], [L`p^*=10^{\,8{,}07131-\frac{1730{,}63}{T+233{,}426}}`, 'Eso está en mmHg: falta dividir por 750,1.']]),
            errores: tip([[Math.exp(e) / 750.1, 'Has usado el número e: es potencia de 10.'], [10 ** e, 'Está en mmHg: divide por 750,1.'], [10 ** (8.07131 - 1730.63 / (t + K0 + 233.426)) / 750.1, 'Has metido la temperatura en kelvin.']]) },
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.012, formula: fPv, porque: L`Definición de humedad relativa.`, pista: L`$\phi$ en tanto por uno.`, falsos: falsosPv,
            errores: tip([[phi * p, 'Has aplicado φ a la presión total.'], [pv * 100, 'φ en tanto por uno.']]) },
          { id: 'w', pide: 'Humedad absoluta', s: L`\omega`, u: 'kg/kg', valor: om, tol: Math.max(0.005, Math.min(0.012, 0.6 * pv / p)), formula: fW, porque: L`Vapor entre aire seco, con $p_a=p-p_v$.`, pista: 'Resta el vapor en el denominador.', falsos: falsosW,
            errores: tip([[0.622 * pv / p, 'Has dividido por la presión total: abajo va la del aire seco.'], [pv / (p - pv), 'Esa es la humedad molar.'], [w(P, p), 'Has usado la saturación: olvidas φ.']]) },
          { id: 'Td', pide: 'Temperatura de rocío', s: 'T_D', u: '°C', valor: Td, tolAbs: 0.25, formula: L`T_D=\frac{1730{,}63}{8{,}07131-\log_{10}(750{,}1\,p_v)}-233{,}426`, porque: L`$p^*(T_D)=p_v$ y se despeja la temperatura de Antoine.`, pista: 'Pasa la presión de vapor a mmHg antes del logaritmo.',
            falsos: mal([[L`T_D=\frac{1730{,}63}{8{,}07131-\ln(750{,}1\,p_v)}-233{,}426`, 'Es logaritmo decimal.'], [L`T_D=\frac{1730{,}63}{8{,}07131-\log_{10}p_v}-233{,}426`, 'Falta pasar de bar a mmHg.'], [L`T_D=\frac{1730{,}63}{8{,}07131-\log_{10}(750{,}1\,p)}-233{,}426`, 'Con la presión total obtienes la temperatura de ebullición.']]),
            errores: tip([[Td + K0, 'Está en kelvin: se pide en °C.'], [1730.63 / (8.07131 - Math.log10(pv)) - 233.426, 'Te falta pasar p_v a mmHg.'], [1730.63 / (8.07131 - Math.log10(750.1 * p)) - 233.426, 'Has usado la presión total: eso es la ebullición.']]) },
        ],
        cierre: L`El rocío queda por debajo de ${n(t)} °C, como debe.${r ? '' : ' La solución oficial escribe 0,01575, un 1 % menos de lo que da su propia operación: el valor correcto es 0,0159.'} Si $\phi$ subiera a 1, el rocío sería la propia temperatura.`,
      };
    },
  },
  {
    id: 'enfriar-condensar', concepto: ['rocio', 'balances', 'procesos'], titulo: 'Enfriar aire y recoger agua', nivel: 2, origen: 'Colección, problema 25', receta: 'Enfriar y condensar', reconoce: 'Baja la temperatura a presión constante y preguntan cuánta agua sale.',
    gen(r) {
      const p = r ? elige(r, [ATM, ATM, 0.95, 0.9]) : ATM, m = r ? entre(r, 1, 20, 1) : 1, t1 = r ? entre(r, 20, 34, 1) : 21, phi = r ? entre(r, 0.5, 0.9, 0.05) : 0.7, P1 = r ? ps(t1) : 0.02487, pv = phi * P1, R = rocio(pv, r ? null : [[15, 0.01705], [16, 0.01818]]);
      const t2 = r ? entre(r, 2, Math.max(3, Math.floor(R.t) - 4), 1) : 4.5, P2 = r ? ps(t2) : 0.00843, w1 = w(pv, p), w2 = w(P2, p), ma = m / (1 + w1), ag = 1000 * ma * (w1 - w2);
      return {
        enunciado: L`${m === 1 ? 'Un kilogramo' : n(m) + ' kg'} de aire húmedo, inicialmente a ${n(t1)} °C, ${n(p, 6)} bar y una humedad relativa del ${n(100 * phi)} %, se enfría hasta ${n(t2)} °C a presión constante. Determina la humedad absoluta inicial, la temperatura de rocío y la masa de agua condensada. Tabla: $p^*(${nt(t1)}\ ^\circ\text C)=${nt(P1)}$ bar, ${R.txt}, $p^*(${nt(t2)}\ ^\circ\text C)=${nt(P2)}$ bar.`,
        datos: [{ s: 'm', v: m, u: 'kg', n: 'Masa de aire húmedo' }, dT('T_1', t1, 'Temperatura inicial'), { s: L`\phi_1`, v: phi, u: '-', n: 'Humedad relativa inicial' }, dP('p', p, 'Presión'), dT('T_2', t2, 'Temperatura final'), dP('p^*(T_1)', P1, 'Saturación inicial'), dP('p^*(T_2)', P2, 'Saturación final'), ...R.datos],
        pasos: [
          { id: 'pv1', pide: 'Presión inicial del vapor', s: 'p_{v1}', u: 'bar', valor: pv, tol: 0.01, formula: L`p_{v1}=\phi_1\,p^*(T_1)`, porque: 'Definición de humedad relativa.', pista: 'Fracción del tope.', falsos: falsosPv, errores: tip([[phi * p, 'Has aplicado φ a la presión total.']]) },
          { id: 'w1', pide: 'Humedad absoluta inicial', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{p_{v1}}{p-p_{v1}}`, porque: 'Por kilo de aire seco.', pista: 'Aire seco abajo.', falsos: falsosW, errores: tip([[0.622 * pv / p, 'Has dividido por la presión total.'], [pv / (p - pv), 'Esa es la humedad molar.'], [w(P1, p), 'Olvidas φ.']]) },
          pasoRocio({ ...R }, [[t1 * phi, 'El rocío no es φ por T.']]),
          { id: 'w2', pide: 'Humedad absoluta final', s: L`\omega_2`, u: 'kg/kg', valor: w2, tol: 0.012, formula: L`\omega_2=0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}`, porque: L`$T_2<T_D$: ha condensado y el aire queda saturado.`, pista: L`Compara antes $T_2$ con el rocío.`,
            falsos: mal([[L`\omega_2=\omega_1`, 'Solo si no llega al rocío, y aquí lo pasa.'], [L`\omega_2=0{,}622\,\frac{\phi_1p^*(T_2)}{p-\phi_1p^*(T_2)}`, 'La humedad relativa no se conserva: al final es del 100 %.']]), errores: tip([[w(phi * P2, p), 'Al final está saturado: φ = 1, no la inicial.'], [w1, 'Ha pasado del rocío: tiene que perder agua.']]) },
          { id: 'ma', pide: 'Masa de aire seco', s: 'm_a', u: 'kg', valor: ma, tol: 0.003, formula: L`m_a=\frac{m}{1+\omega_1}`, porque: 'La masa del enunciado es de mezcla. Esta es la trampa.', pista: 'El dato incluye el vapor.',
            falsos: mal([[L`m_a=m`, 'Eso sería si te dieran kilos de aire seco.'], [L`m_a=m(1+\omega_1)`, 'El aire seco pesa menos que la mezcla.']]), errores: tip([[m, 'Los kilos del enunciado son de aire húmedo.'], [m * (1 + w1), 'Se divide por 1 + ω.']]) },
          { id: 'agua', pide: 'Masa de agua condensada', s: 'm_w', u: 'g', valor: ag, tol: 0.025, formula: L`m_w=m_a(\omega_1-\omega_2)`, porque: 'El aire seco no cambia; el vapor que falta es líquido.', pista: 'Sale en kg: pásalo a gramos.',
            falsos: mal([[L`m_w=m\,\omega_1`, 'No condensa todo el vapor.'], [L`m_w=m_a\,\omega_2`, 'Eso es el vapor que queda.'], [L`m_w=V\rho_l(\omega_1-\omega_2)`, 'El volumen no pinta nada aquí: balance de masa.']]), errores: tip([[1000 * ma * w1, 'Eso es todo el vapor inicial, no lo que condensa.'], [1000 * ma * w2, 'Eso es el vapor que queda.']]) },
        ],
        cierre: L`Balance: vapor inicial ${n(1000 * ma * w1, 4)} g = vapor final ${n(1000 * ma * w2, 4)} g + agua ${n(ag, 3)} g. En la carta: horizontal hasta la saturación y después por la curva.${r ? '' : ' La clase da 5,67 g porque usa lecturas redondeadas (equivale a tomar p ≈ 1 bar).'}`,
      };
    },
  },
  {
    id: 'sin-gotas', concepto: ['rocio', 'balances'], titulo: '¿Condensa o no condensa?', nivel: 2, origen: 'Colección, ficha T09 (prueba final: el 25 con φ = 30 %)', receta: 'Enfriar y condensar', reconoce: 'Aire poco húmedo que se enfría: hay que comprobar el rocío antes de calcular agua.',
    gen(r) {
      const p = 101.325, t1 = r ? entre(r, 18, 32, 1) : 21, t2 = r ? entre(r, 3, 12, 1) : 4.5, P1 = r ? redondea(100 * ps(t1), 4) : 2.487, P2 = r ? redondea(100 * ps(t2), 4) : 0.8425, um = P2 / P1, phi = r ? +Math.min(0.95, Math.max(0.1, um + entre(r, -0.12, 0.12, 0.02))).toFixed(2) : 0.3, m = r ? entre(r, 1, 10, 1) : 1;
      const pv = phi * P1, w1 = w(pv, p), ws = w(P2, p), wf = Math.min(w1, ws), cond = pv > P2, f2 = 100 * Math.min(1, pv / P2), ma = m / (1 + w1), ag = cond ? 1000 * ma * (w1 - ws) : 0;
      return {
        enunciado: L`${n(m)} kg de aire húmedo a ${n(t1)} °C, 101,325 kPa y humedad relativa del ${n(100 * phi)} % se enfrían a presión constante hasta ${n(t2)} °C. Halla la humedad absoluta y relativa finales y el agua condensada. Datos: $p^*(${nt(t1)}\ ^\circ\text C)=${nt(P1)}$ kPa y $p^*(${nt(t2)}\ ^\circ\text C)=${nt(P2)}$ kPa.`,
        datos: [{ s: 'm', v: m, u: 'kg', n: 'Masa de aire húmedo' }, dT('T_1', t1, 'Temperatura inicial'), { s: L`\phi_1`, v: phi, u: '-', n: 'Humedad relativa inicial' }, dT('T_2', t2, 'Temperatura final'), { s: 'p', v: p, u: 'kPa', n: 'Presión' }, { s: 'p^*(T_1)', v: P1, u: 'kPa', n: 'Saturación inicial' }, { s: 'p^*(T_2)', v: P2, u: 'kPa', n: 'Saturación final' }],
        pasos: [
          { id: 'pv1', pide: 'Presión inicial del vapor', s: 'p_{v1}', u: 'kPa', valor: pv, tol: 0.008, formula: L`p_{v1}=\phi_1p^*(T_1)`, porque: 'Es lo que hay que comparar con el tope final.', pista: 'Fracción del tope inicial.', falsos: falsosPv, errores: tip([[phi * p, 'Has aplicado φ a la presión total.']]) },
          { id: 'umbral', pide: 'Humedad relativa inicial a partir de la cual condensaría', s: L`\phi_{lim}`, u: '%', valor: 100 * um, tol: 0.012, formula: L`\phi_{lim}=\frac{p^*(T_2)}{p^*(T_1)}`, porque: L`Condensa si $\phi_1p^*(T_1)>p^*(T_2)$.`, pista: 'Iguala la presión de vapor al tope final.',
            falsos: mal([[L`\phi_{lim}=\frac{T_2}{T_1}`, 'La saturación no es proporcional a la temperatura.'], [L`\phi_{lim}=\frac{p^*(T_1)}{p^*(T_2)}`, 'Cociente invertido: sale mayor que 1.']]), errores: tip([[100 * t2 / t1, 'Has dividido temperaturas.'], [100 / um, 'Cociente invertido.']]) },
          { id: 'wf', pide: 'Humedad absoluta final', s: L`\omega_f`, u: 'kg/kg', valor: wf, tol: 0.012, formula: L`\omega_f=\min\{\omega_1,\ \omega_{sat}(T_2)\}`, porque: cond ? 'La presión del vapor supera el tope final: condensa y queda saturado.' : 'La presión del vapor no llega al tope final: no hay gotas y ω no cambia.', pista: 'Mira a qué lado del umbral estás.',
            falsos: mal([[L`\omega_f=0{,}622\,\frac{\phi_1p^*(T_2)}{p-\phi_1p^*(T_2)}`, 'Eso conserva φ, y lo que se conserva hasta el rocío es ω.'], [L`\omega_f=\max\{\omega_1,\ \omega_{sat}(T_2)\}`, 'No puede ganar agua al enfriarse.']]), errores: tip([[Math.max(w1, ws), cond ? 'Ese es el valor inicial: supera el tope y tiene que condensar.' : 'Ese es el valor saturado: no hay tanta agua en el aire.'], [w(phi * P2, p), 'Has conservado la humedad relativa.']]) },
          { id: 'phi2', pide: 'Humedad relativa final', s: L`\phi_2`, u: '%', valor: f2, tol: 0.012, formula: L`\phi_2=\min\left\{1,\ \frac{p_{v1}}{p^*(T_2)}\right\}`, porque: L`El vapor se compara ahora con el tope a $T_2$.`, pista: 'Al enfriar siempre sube, y como mucho llega a 100.',
            falsos: mal([[L`\phi_2=\phi_1`, 'El tope ha bajado: la relativa sube.'], [L`\phi_2=\phi_1\,\frac{p^*(T_2)}{p^*(T_1)}`, 'Al revés: así bajaría al enfriar.']]), errores: tip([[100 * phi, 'La humedad relativa no se conserva al enfriar.'], [100 * phi * um, 'Cociente de saturaciones invertido.'], ...(cond ? [[100 * pv / P2, 'No puede pasar del 100 %: el sobrante ha condensado.']] : [])]) },
          { id: 'agua', pide: 'Agua condensada', s: 'm_w', u: 'g', valor: ag, tolAbs: Math.max(0.04 * ag, 0.02 * m), formula: L`m_w=\frac{m}{1+\omega_1}\,(\omega_1-\omega_f)`, porque: L`Con $\omega_f=\min\{\cdot\}$ nunca sale negativa.`, pista: 'Si no hay gotas, la respuesta es un número muy redondo.',
            falsos: mal([[L`m_w=\frac{m}{1+\omega_1}\left(\omega_1-\omega_{sat}(T_2)\right)`, 'Si no llega al rocío, da una masa negativa sin sentido.'], [L`m_w=m\,\omega_1`, 'No condensa todo el vapor.']]), errores: tip(cond ? [[1000 * m * w1, 'Eso es todo el vapor.']] : [[1000 * ma * (w1 - ws), 'Masa negativa: señal de que no ha condensado nada.'], [1000 * ma * (ws - w1), 'No ha condensado nada: el aire no llega a saturarse.']]) },
        ],
        cierre: cond ? L`Está por encima del umbral del ${n(100 * um, 3)} %: condensa. Cerca del umbral no redondees pronto o perderás el efecto entero.` : L`Está por debajo del umbral del ${n(100 * um, 3)} %: ni una gota, y sale al ${n(f2, 3)} %.${r ? '' : ' Con φ = 35 % ya condensaría, pero solo 0,17 g.'} Aplicar la fórmula de saturación sin comprobar da agua negativa.`,
      };
    },
  },
  {
    id: 'mezclar-corrientes', concepto: ['balances', 'leer-carta', 'entalpia'], titulo: 'Mezclar dos corrientes', nivel: 2, origen: 'Colección, problema 26', receta: 'Mezclar dos corrientes', reconoce: 'Dos caudales de aire húmedo que se juntan sin calor.',
    gen(r) {
      let t1 = 5, t2 = 24, f2 = 0.5, V1 = 142, V2 = 425, v1 = 0.79, h1 = 10, w1 = 0.002, v2 = 0.855, h2 = 48.5, w2 = 0.0094;
      if (r) {
        t1 = entre(r, 4, 14, 1); t2 = entre(r, 24, 36, 1); f2 = entre(r, 0.3, 0.55, 0.05); V1 = entre(r, 80, 400, 10); V2 = entre(r, 80, 500, 10);
        const a = entre(r, 0.35, 0.6, 0.05) * ps(t1), b = f2 * ps(t2); w1 = +w(a, ATM).toFixed(4); w2 = +w(b, ATM).toFixed(4);
        v1 = +(RA * (t1 + K0) / ((ATM - a) * 1e5)).toFixed(3); v2 = +(RA * (t2 + K0) / ((ATM - b) * 1e5)).toFixed(3); h1 = +ent(t1, w1).toFixed(1); h2 = +ent(t2, w2).toFixed(1);
      }
      const a1 = V1 / 60 / v1, a2 = V2 / 60 / v2, a3 = a1 + a2, w3 = (a1 * w1 + a2 * w2) / a3, h3 = (a1 * h1 + a2 * h2) / a3, t3 = tDe(h3, w3), pv3 = pvDe(w3, ATM), fi3 = pv3 / (satT('Agua', t3 + K0).p / 1e5);
      return {
        enunciado: L`Una corriente de ${n(V1)} m³/min de aire húmedo a ${n(t1)} °C con humedad absoluta ${n(w1)} kg/kg se mezcla adiabáticamente, a presión constante de 1 atm, con otra de ${n(V2)} m³/min a ${n(t2)} °C y ${n(100 * f2)} % de humedad relativa. Lecturas de la carta, por kg de aire seco: $v_1=${nt(v1)}$ m³/kg, $h_1=${nt(h1)}$ kJ/kg; $v_2=${nt(v2)}$ m³/kg, $h_2=${nt(h2)}$ kJ/kg y $\omega_2=${nt(w2)}$. Halla la humedad y la temperatura de la mezcla.`,
        datos: [{ s: L`\dot V_1`, v: V1, u: 'm³/min', n: 'Caudal frío' }, dT('T_1', t1, 'Temperatura de 1'), { s: L`\omega_1`, v: w1, u: 'kg/kg', n: 'Humedad de 1' }, { s: 'v_1', v: v1, u: 'm³/kg', n: 'Volumen específico de 1' }, { s: 'h_1', v: h1, u: 'kJ/kg', n: 'Entalpía de 1' }, { s: L`\dot V_2`, v: V2, u: 'm³/min', n: 'Caudal cálido' }, dT('T_2', t2, 'Temperatura de 2'), { s: L`\omega_2`, v: w2, u: 'kg/kg', n: 'Humedad de 2' }, { s: 'v_2', v: v2, u: 'm³/kg', n: 'Volumen específico de 2' }, { s: 'h_2', v: h2, u: 'kJ/kg', n: 'Entalpía de 2' }],
        pasos: [
          { id: 'ma1', pide: 'Caudal de aire seco de la corriente 1', s: L`\dot m_{a1}`, u: 'kg/s', valor: a1, tol: 0.01, formula: L`\dot m_{a1}=\frac{\dot V_1}{60\,v_1}`, porque: 'El volumen de la carta es por kilo de aire seco.', pista: 'Minutos a segundos.',
            falsos: mal([[L`\dot m_{a1}=\frac{\dot V_1v_1}{60}`, 'm³ entre m³/kg da kg: se divide.'], [L`\dot m_{a1}=\frac{\dot V_1}{60\,v_1(1+\omega_1)}`, 'El volumen específico ya es por kilo de aire seco.']]), errores: tip([[V1 / v1, 'Está en kg/min.'], [V1 / 60 * v1, 'Has multiplicado por el volumen específico.']]) },
          { id: 'ma2', pide: 'Caudal de aire seco de la corriente 2', s: L`\dot m_{a2}`, u: 'kg/s', valor: a2, tol: 0.01, formula: L`\dot m_{a2}=\frac{\dot V_2}{60\,v_2}`, porque: 'Igual, con su propio volumen específico.', pista: 'No uses el de la otra corriente.',
            falsos: mal([[L`\dot m_{a2}=\frac{\dot V_2}{60\,v_1}`, 'Cada corriente tiene su volumen específico.'], [L`\dot m_{a2}=\dot m_{a1}\frac{\dot V_2}{\dot V_1}`, 'Solo si tuvieran el mismo volumen específico.']]), errores: tip([[V2 / v2, 'Está en kg/min.'], [V2 / 60 / v1, 'Has usado el volumen específico de la otra corriente.']]) },
          { id: 'w3', pide: 'Humedad absoluta de la mezcla', s: L`\omega_3`, u: 'kg/kg', valor: w3, tol: 0.008, formula: L`\omega_3=\frac{\dot m_{a1}\omega_1+\dot m_{a2}\omega_2}{\dot m_{a1}+\dot m_{a2}}`, porque: 'Balance de agua, sin líquido que entre ni salga.', pista: 'Media ponderada con aire seco.',
            falsos: mal([[L`\omega_3=\frac{\omega_1+\omega_2}2`, 'Solo con caudales iguales.'], [L`\omega_3=\omega_1+\omega_2`, 'Son cocientes: se ponderan.'], [L`\omega_3=\frac{\dot V_1\omega_1+\dot V_2\omega_2}{\dot V_1+\dot V_2}`, 'Se pondera con kilos de aire seco, no con m³.']]), errores: tip([[(w1 + w2) / 2, 'Media simple: falta ponderar con los caudales.'], [(V1 * w1 + V2 * w2) / (V1 + V2), 'Has ponderado con los volúmenes. Se parece, pero no es correcto.']]) },
          { id: 'h3', pide: 'Entalpía de la mezcla', s: 'h_3', u: 'kJ/kg', valor: h3, tol: 0.012, formula: L`h_3=\frac{\dot m_{a1}h_1+\dot m_{a2}h_2}{\dot m_{a1}+\dot m_{a2}}`, porque: 'Primer principio: adiabático y sin trabajo.', pista: 'La misma ponderación.',
            falsos: mal([[L`h_3=\frac{h_1+h_2}2`, 'Falta ponderar.'], [L`h_3=\dot m_{a1}h_1+\dot m_{a2}h_2`, 'Eso es potencia (kW), no entalpía específica.']]), errores: tip([[(h1 + h2) / 2, 'Media simple.'], [a1 * h1 + a2 * h2, 'Falta dividir por el caudal total.']]) },
          { id: 't3', pide: 'Temperatura de la mezcla', s: 'T_3', u: '°C', valor: t3, tolAbs: 0.45, formula: L`t_3=\frac{h_3-2501\,\omega_3}{1{,}005+1{,}86\,\omega_3}`, porque: L`Se despeja de $h=1{,}005t+\omega(2501+1{,}86t)$.`, pista: 'Quita primero el calor latente del vapor. No redondees ω₃ demasiado.',
            falsos: mal([[L`t_3=\frac{h_3}{1{,}005}`, 'Eso atribuye toda la entalpía al aire seco.'], [L`t_3=\frac{t_1+t_2}2`, 'Ni ponderada ni basada en la energía.']]), errores: tip([[h3 / 1.005, 'Has olvidado la entalpía del vapor.'], [(t1 + t2) / 2, 'Media simple de temperaturas.'], [t3 + K0, 'Está en kelvin.']]) },
        ],
        cierre: L`El punto 3 está en la recta 1-2, al ${n(100 * a2 / a3, 3)} % del camino hacia 2, igual que $\dot m_{a2}/\dot m_a$. Humedad relativa: ${n(100 * fi3, 2)} %, por debajo de 100, así que no hay niebla y la hipótesis es buena.${r ? '' : ' En la carta de clase se leen 19,4 °C y 0,0074.'}`,
      };
    },
  },
  {
    id: 'bulbo-humedo', concepto: ['bulbo-humedo', 'saturacion-adiabatica', 'humedad-relativa'], titulo: 'Del bulbo húmedo a la humedad', nivel: 3, origen: 'Propio (resuelto de los apuntes y «Te toca» 2.7)', receta: 'Humedad con bulbo seco y húmedo', reconoce: 'Dan dos temperaturas y piden ω y φ.',
    gen(r) {
      let t = 30, th = 20, Ph = 0.02339, P = 0.04246, hvh = 2538.1, hlh = 83.96, hv = 2556.3, w2, om, pv, phi;
      const calc = () => { w2 = w(Ph, ATM); om = (1.005 * (th - t) + w2 * (hvh - hlh)) / (hv - hlh); pv = pvDe(om, ATM); phi = pv / P; };
      if (r) { t = entre(r, 20, 38, 1); let d = entre(r, 3, 12, 1); for (;;) { th = t - d; const a = satT('Agua', th + K0), b = satT('Agua', t + K0); Ph = ps(th); P = ps(t); hvh = +a.hv.toFixed(1); hlh = +a.hl.toFixed(1); hv = +b.hv.toFixed(1); calc(); if (phi > 0.28 || d <= 2) break; d--; } } else calc();
      const R = rocio(pv, r ? null : [[14, 0.01598], [15, 0.01705]]), om2 = (1.005 * (t - th) + w2 * (hvh - hlh)) / (hv - hlh);
      return {
        enunciado: L`En un aula se miden ${n(t)} °C con un termómetro normal y ${n(th)} °C con uno de mecha mojada, a 1,01325 bar. Calcula la humedad absoluta, la relativa y el punto de rocío, suponiendo que el bulbo húmedo coincide con la saturación adiabática. Datos: $p^*(${nt(th)})=${nt(Ph)}$ y $p^*(${nt(t)})=${nt(P)}$ bar; $h_v(${nt(th)})=${nt(hvh, 5)}$, $h_l(${nt(th)})=${nt(hlh)}$ y $h_v(${nt(t)})=${nt(hv, 5)}$ kJ/kg; $c_{p,a}=1{,}005$ kJ/(kg K); ${R.txt}.`,
        datos: [dT('T', t, 'Bulbo seco'), dT('T_h', th, 'Bulbo húmedo'), dP('p', ATM, 'Presión'), dP('p^*(T_h)', Ph, 'Saturación a la húmeda'), dP('p^*(T)', P, 'Saturación a la seca'), { s: 'h_v(T_h)', v: hvh, u: 'kJ/kg', n: 'Vapor saturado a la húmeda' }, { s: 'h_l(T_h)', v: hlh, u: 'kJ/kg', n: 'Líquido a la húmeda' }, { s: 'h_v(T)', v: hv, u: 'kJ/kg', n: 'Vapor a la seca' }, ...R.datos],
        pasos: [
          { id: 'wsat', pide: 'Humedad del aire saturado a la temperatura húmeda', s: L`\omega'`, u: 'kg/kg', valor: w2, tol: 0.01, formula: L`\omega'=0{,}622\,\frac{p^*(T_h)}{p-p^*(T_h)}`, porque: L`A la salida del túnel el aire está saturado a $T_{sa}\approx T_h$.`, pista: 'Saturación de la temperatura baja.',
            falsos: mal([[L`\omega'=0{,}622\,\frac{p^*(T)}{p-p^*(T)}`, 'Se satura a la temperatura húmeda, no a la seca.'], [L`\omega'=0{,}622\,\frac{p^*(T_h)}{p}`, 'Falta restar el vapor.']]), errores: tip([[w(P, ATM), 'Has usado la saturación a la temperatura seca.']]) },
          { id: 'w', pide: 'Humedad absoluta del aula', s: L`\omega`, u: 'kg/kg', valor: om, tol: 0.025, formula: L`\omega=\frac{c_{p,a}(T_h-T)+\omega'\,l_v(T_h)}{h_v(T)-h_l(T_h)}`, porque: L`Balance de energía del túnel adiabático por kilo de aire seco, con $l_v(T_h)=h_v(T_h)-h_l(T_h)$.`, pista: 'El término del aire debe salir negativo.',
            falsos: mal([[L`\omega=\frac{c_{p,a}(T-T_h)+\omega'\,l_v(T_h)}{h_v(T)-h_l(T_h)}`, L`Signo: saldría más humedad que en saturación.`], [L`\omega=\frac{c_{p,a}(T_h-T)+\omega'\,h_v(T_h)}{h_v(T)}`, 'Falta el agua líquida que se repone.'], [L`\omega=\omega'`, 'Solo si los dos termómetros marcan igual.']]), errores: tip([[om2, 'Signo del término de temperatura cambiado: te da más que la saturación.'], [w2, 'Esa es la de salida del túnel.']]) },
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.025, formula: L`p_v=\frac{\omega\,p}{0{,}622+\omega}`, porque: L`Se despeja de la definición de $\omega$.`, pista: 'La suma va abajo.',
            falsos: mal([[L`p_v=\frac{\omega\,p}{0{,}622}`, L`Falta $\omega$ en el denominador.`], [L`p_v=p^*(T_h)`, 'Eso solo ocurre dentro de la mecha.']]), errores: tip([[Ph, 'Esa es la presión en la mecha, no en el aula.']]) },
          { id: 'phi', pide: 'Humedad relativa', s: L`\phi`, u: '%', valor: 100 * phi, tol: 0.03, formula: L`\phi=\frac{p_v}{p^*(T)}`, porque: 'Con el tope a la temperatura seca, la del aula.', pista: 'El aula está a la temperatura seca.',
            falsos: mal([[L`\phi=\frac{p_v}{p^*(T_h)}`, 'El aire del aula está a la seca.'], [L`\phi=\frac{\omega}{\omega'}`, L`$\omega'$ es a otra temperatura.`], [L`\phi=\frac{T_h}{T}`, 'No hay ninguna proporcionalidad.']]), errores: tip([[100 * pv / Ph, 'Has comparado con la saturación a la temperatura húmeda.'], [100 * om / w2, 'Has dividido por la humedad del túnel, que es a otra temperatura.']]) },
          { ...pasoRocio(R, [[th, 'Ese es el bulbo húmedo, no el rocío.']]), tolAbs: 0.45 },
        ],
        cierre: L`Orden correcto: $T_D=${nt(R.t, 3)}<T_h=${nt(th)}<T=${nt(t)}$ °C. Si te sale otro orden, hay un signo mal.`,
      };
    },
  },
  {
    id: 'humedad-molar', concepto: ['humedad-relativa', 'humedad-absoluta'], titulo: 'Humedad en moles', nivel: 1, origen: 'P2 enero 2024, cuestión 4 (con los números de los apuntes)', receta: 'De T y φ a todo lo demás', reconoce: L`Piden $\tilde\omega$ con $\phi$, $p$ y $p^*$.`,
    gen(r) {
      const t = r ? entre(r, 10, 60, 1) : 30, phi = r ? entre(r, 0.2, 0.95, 0.05) : 0.6, p = r ? entre(r, 0.7, 1.05, 0.05) : 1.013, P = r ? ps(t) : 0.04246, pv = phi * P, wm = pv / (p - pv), om = 0.622 * wm, xv = pv / p;
      return {
        enunciado: L`Calcula la humedad molar de una muestra de aire húmedo a ${n(t)} °C, ${n(p)} bar y ${n(100 * phi)} % de humedad relativa, sabiendo que $p^*=${nt(P)}$ bar a esa temperatura. Halla también su humedad absoluta y la fracción molar de vapor.`,
        datos: [dT('T', t, 'Temperatura'), dP('p', p, 'Presión total'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }, dP('p^*', P, 'Presión de saturación')],
        pasos: [
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.01, formula: fPv, porque: 'Definición de humedad relativa.', pista: 'Tanto por uno.', falsos: falsosPv, errores: tip([[phi * p, 'Has aplicado φ a la presión total.']]) },
          { id: 'wm', pide: 'Humedad molar', s: L`\tilde\omega`, u: '-', valor: wm, tol: Math.max(0.005, Math.min(0.012, 0.6 * pv / p)), formula: L`\tilde\omega=\frac{\phi}{p/p^*-\phi}=\frac{p_v}{p-p_v}`, porque: 'Moles de vapor por mol de aire seco: van como las presiones parciales.', pista: 'Divide por la presión del aire seco.',
            falsos: mal([[L`\tilde\omega=\frac{\phi}{p^*/p-\phi}`, 'Cociente de presiones invertido.'], [L`\tilde\omega=\frac{p_v}p`, 'Eso es la fracción molar, por mol total.'], [L`\tilde\omega=0{,}622\,\frac{p_v}{p-p_v}`, 'El 0,622 es para masas.']]), errores: tip([[om, 'Esa es en kilos: en moles no va el 0,622.'], [xv, 'Has dividido por la presión total: es la fracción molar.']]) },
          { id: 'w', pide: 'Humedad absoluta', s: L`\omega`, u: 'kg/kg', valor: om, tol: 0.012, formula: L`\omega=0{,}622\,\tilde\omega`, porque: L`$M_v/M_a=0{,}622$.`, pista: 'El agua pesa menos: el número baja.',
            falsos: mal([[L`\omega=\frac{\tilde\omega}{0{,}622}`, 'Al revés: en kilos el valor es menor.'], [L`\omega=\frac{\tilde\omega}{1+\tilde\omega}`, 'Eso es la fracción molar.']]), errores: tip([[wm / 0.622, 'Has dividido por 0,622 en vez de multiplicar.']]) },
          { id: 'xv', pide: 'Fracción molar de vapor', s: 'x_v', u: '-', valor: xv, tol: 0.008, formula: L`x_v=\frac{\tilde\omega}{1+\tilde\omega}=\frac{p_v}p`, porque: 'Ahora sí, por mol de mezcla.', pista: 'Moles totales: los del aire seco más los del vapor.',
            falsos: mal([[L`x_v=\tilde\omega`, 'Una divide por el aire seco y la otra por el total.'], [L`x_v=\frac{\tilde\omega}{1-\tilde\omega}`, L`Los moles totales son $1+\tilde\omega$.`]]), errores: tip([[wm / (1 - wm), 'Signo del denominador.']]) },
        ],
        cierre: L`Siempre $x_v<\tilde\omega$ y $\omega<\tilde\omega$. Límites: $\phi=0$ da 0 y, si $p$ se acerca a $\phi p^*$, $\tilde\omega$ se dispara porque ya no queda aire.`,
      };
    },
  },
  {
    id: 'cabina-avion', concepto: ['presion', 'rocio'], titulo: 'El aire de la cabina', nivel: 2, origen: 'Apuntes, tema 10 (ejemplo de la cabina a 0,75 bar)', receta: 'De T y φ a todo lo demás', reconoce: 'Misma T y φ a otra presión: altitud, cabina o depósito.',
    gen(r) {
      const t = r ? entre(r, 18, 28, 1) : 20, phi = r ? entre(r, 0.3, 0.75, 0.05) : 0.6, p0 = 1.013, p = r ? entre(r, 0.55, 0.85, 0.01) : 0.75, P = r ? ps(t) : 0.02339, pv = phi * P, w0 = w(pv, p0), wc = w(pv, p), R = rocio(pv, r ? null : [[12, 0.01403], [13, 0.01498]]), pvE = pvDe(w0, p);
      return {
        enunciado: L`Aire a ${n(t)} °C y ${n(100 * phi)} % de humedad relativa ($p^*=${nt(P)}$ bar). Compara su humedad absoluta en tierra, a 1,013 bar, y en una cabina a ${n(p)} bar con la misma temperatura y la misma humedad relativa. Halla también el rocío en cabina y la presión de vapor que tendría el aire de tierra si se expandiera hasta la presión de cabina sin perder agua. Tabla: ${R.txt}.`,
        datos: [dT('T', t, 'Temperatura'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }, dP('p_0', p0, 'Presión en tierra'), dP('p_c', p, 'Presión en cabina'), dP('p^*(T)', P, 'Saturación'), ...R.datos],
        pasos: [
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.01, formula: fPv, porque: L`Es la misma en los dos sitios: $p^*$ solo depende de $T$.`, pista: 'La presión total no entra.', falsos: falsosPv, errores: tip([[phi * p, 'Has aplicado φ a la presión total.'], [pv * p / p0, 'No la escales con la presión: φ y T son iguales en los dos sitios.']]) },
          { id: 'w0', pide: 'Humedad absoluta en tierra', s: L`\omega_0`, u: 'kg/kg', valor: w0, tol: Math.max(0.005, Math.min(0.012, 0.6 * pv / p0)), formula: L`\omega_0=0{,}622\,\frac{p_v}{p_0-p_v}`, porque: 'Definición, con la presión de tierra.', pista: 'Aire seco abajo.', falsos: falsosW, errores: tip([[pv / (p0 - pv), 'Esa es la molar.'], [0.622 * pv / p0, 'Has dividido por la presión total.']]) },
          { id: 'wc', pide: 'Humedad absoluta en cabina', s: L`\omega_c`, u: 'kg/kg', valor: wc, tol: Math.max(0.005, Math.min(0.012, 0.6 * pv / p)), formula: L`\omega_c=0{,}622\,\frac{p_v}{p_c-p_v}`, porque: 'Mismo vapor, menos aire seco.', pista: 'Debe salir mayor que en tierra.',
            falsos: mal([[L`\omega_c=\omega_0`, 'Se conserva al expandir el mismo aire, no a φ fija.'], [L`\omega_c=\omega_0\,\frac{p_c}{p_0}`, 'Va al revés: con menos presión hay más vapor por kilo de aire.']]), errores: tip([[w0, 'Eso sería si expandieras el mismo aire; aquí se mantiene φ.'], [w0 * p / p0, 'Factor invertido.'], [0.622 * pv / p, 'Has dividido por la presión total.']]) },
          { ...pasoRocio(R, [[t, 'Solo si el aire estuviera saturado.']]) },
          { id: 'pvE', pide: 'Presión de vapor del aire de tierra expandido hasta la cabina', s: L`p_v'`, u: 'bar', valor: pvE, tol: 0.012, formula: L`p_v'=\frac{\omega_0\,p_c}{0{,}622+\omega_0}=p_v\,\frac{p_c}{p_0}`, porque: L`Es el mismo aire: se conserva $\omega$, y todas las presiones parciales bajan en proporción.`, pista: L`Lo que se conserva ahora es $\omega_0$.`,
            falsos: mal([[L`p_v'=p_v`, L`Eso es a $\phi$ y $T$ iguales. Aquí es el mismo aire a menos presión.`], [L`p_v'=\frac{\omega_c\,p_c}{0{,}622+\omega_c}`, L`Has usado la humedad de cabina: te devuelve $p_v$.`]]), errores: tip([[pv, 'Al expandir el mismo aire las presiones parciales bajan con la total.'], [pv * p0 / p, 'Factor invertido.']]) },
        ],
        cierre: L`En cabina $\omega$ es un ${n(100 * (wc / w0 - 1), 3)} % mayor con el mismo rocío. En cambio, el mismo aire expandido tendría una humedad relativa de solo el ${n(100 * pvE / P, 3)} % a ${n(t)} °C. Son dos preguntas distintas: fíjate en qué se mantiene.`,
      };
    },
  },
  {
    id: 'secar-y-recalentar', concepto: ['procesos', 'balances', 'rocio', 'entalpia'], titulo: 'Secar y recalentar el aire de una sala', nivel: 3, origen: 'Propio', receta: 'Instalación: enfriar, condensar y recalentar', reconoce: 'Dan el aire de entrada y la T y φ que se quieren al final.',
    gen(r) {
      const V = r ? entre(r, 0.5, 3, 0.1) : 1, t1 = r ? entre(r, 28, 36, 1) : 30, f1 = r ? entre(r, 0.5, 0.75, 0.05) : 0.6, t3 = r ? entre(r, 20, 24, 1) : 22, f3 = r ? entre(r, 0.4, 0.6, 0.05) : 0.5, P1 = r ? ps(t1) : 0.04246, P3 = r ? ps(t3) : 0.02645;
      const pv1 = f1 * P1, w1 = w(pv1, ATM), ma = V * (ATM - pv1) * 1e5 / (RA * (t1 + K0)), pv3 = f3 * P3, w3 = w(pv3, ATM), R = rocio(pv3), t2 = R.t, ag = ma * (w1 - w3) * 3600, hl = 4.19 * t2;
      const h1 = ent(t1, w1), h2 = ent(t2, w3), h3 = ent(t3, w3), Qf = ma * (h2 - h1 + (w1 - w3) * hl), Qc = ma * (h3 - h2), Rs = rocio(pv1);
      return {
        enunciado: L`Una sala debe recibir aire a ${n(t3)} °C y ${n(100 * f3)} % de humedad relativa. Se toman ${n(V)} m³/s de aire exterior a ${n(t1)} °C y ${n(100 * f1)} %, se enfrían en un serpentín hasta condensar lo necesario (salen saturados) y se recalientan hasta la consigna. Presión 1,01325 bar. Halla la temperatura del serpentín, el agua recogida por hora y los dos calores. Datos: $p^*(${nt(t1)})=${nt(P1)}$, $p^*(${nt(t3)})=${nt(P3)}$ bar, ${R.txt}; $R_a=287{,}05$ J/(kg K); $h=1{,}005t+\omega(2501+1{,}86t)$ y $h_l=4{,}19t$ kJ/kg; el agua sale a la temperatura del serpentín.`,
        datos: [{ s: L`\dot V`, v: V, u: 'm³/s', n: 'Caudal de entrada' }, dT('T_1', t1, 'Temperatura exterior'), { s: L`\phi_1`, v: f1, u: '-', n: 'Humedad exterior' }, dT('T_3', t3, 'Temperatura de consigna'), { s: L`\phi_3`, v: f3, u: '-', n: 'Humedad de consigna' }, dP('p', ATM, 'Presión'), dP('p^*(T_1)', P1, 'Saturación exterior'), dP('p^*(T_3)', P3, 'Saturación a la consigna'), ...R.datos],
        pasos: [
          { id: 'w1', pide: 'Humedad absoluta del aire exterior', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{\phi_1p^*(T_1)}{p-\phi_1p^*(T_1)}`, porque: 'Punto de partida del balance de agua.', pista: 'Primero la presión de vapor.', falsos: mal([[L`\omega_1=0{,}622\,\frac{\phi_1p^*(T_1)}{p}`, 'Falta restar el vapor.'], [L`\omega_1=0{,}622\,\frac{p^*(T_1)}{p-p^*(T_1)}`, 'El aire exterior no está saturado.']]), errores: tip([[w(P1, ATM), 'Has supuesto saturado el aire exterior.'], [0.622 * pv1 / ATM, 'Has dividido por la presión total.']]) },
          { id: 'ma', pide: 'Caudal de aire seco', s: L`\dot m_a`, u: 'kg/s', valor: ma, tol: 0.01, formula: L`\dot m_a=\frac{(p-p_{v1})\dot V}{R_aT_1}`, porque: 'El aire seco llena el volumen a su presión parcial, y es lo que se conserva.', pista: 'Pascales y kelvin.',
            falsos: mal([[L`\dot m_a=\frac{p\,\dot V}{R_aT_1}`, 'Con la presión total cuentas también el vapor.'], [L`\dot m_a=\rho_l\dot V`, 'Esa es la densidad del agua líquida.']]), errores: tip([[ATM * 1e5 * V / (RA * (t1 + K0)), 'Has usado la presión total.'], [(ATM - pv1) * 1e5 * V / (RA * t1), 'Temperatura en °C: usa kelvin.']]) },
          { id: 'w3', pide: 'Humedad absoluta de la consigna', s: L`\omega_3`, u: 'kg/kg', valor: w3, tol: 0.012, formula: L`\omega_3=0{,}622\,\frac{\phi_3p^*(T_3)}{p-\phi_3p^*(T_3)}`, porque: L`Se diseña desde el final: recalentar no cambia $\omega$, así que el serpentín debe dejar $\omega_2=\omega_3$.`, pista: 'Empieza por lo que quieres conseguir.',
            falsos: mal([[L`\omega_3=\omega_1`, 'Entonces no haría falta condensar.'], [L`\omega_3=\phi_3\,\omega_1`, 'La humedad relativa no reparte la absoluta de otro estado.']]), errores: tip([[w(P3, ATM), 'Eso es saturado a la temperatura de consigna: falta φ₃.']]) },
          { id: 'T2', pide: 'Temperatura de salida del serpentín frío', s: 'T_2', u: '°C', valor: t2, tolAbs: 0.3, formula: L`p^*(T_2)=\phi_3\,p^*(T_3)`, porque: 'Sale saturado con la humedad de la consigna: es el rocío del punto final.', pista: 'Interpola en la tabla.',
            falsos: mal([[L`p^*(T_2)=\phi_1\,p^*(T_1)`, 'Ese es el rocío del aire de entrada: ahí apenas empieza a condensar.'], [L`T_2=T_3`, 'A la temperatura de consigna el aire saldría saturado y con demasiada agua.']]), errores: tip([[Rs.t, 'Ese es el rocío de entrada: ahí empieza a condensar, no acaba.'], [t3, 'Así saldría al 100 %: hay que enfriar de más.']]) },
          { id: 'agua', pide: 'Agua recogida por hora', s: L`\dot m_w`, u: 'kg/h', valor: ag, tol: 0.03, formula: L`\dot m_w=3600\,\dot m_a(\omega_1-\omega_3)`, porque: 'Balance de agua con el aire seco constante.', pista: 'De segundos a horas.',
            falsos: mal([[L`\dot m_w=3600\,\dot V(\omega_1-\omega_3)`, 'Se multiplica por kilos de aire seco, no por m³.'], [L`\dot m_w=3600\,\dot m_a\,\omega_1`, 'No se condensa todo.']]), errores: tip([[ma * (w1 - w3) * 60, 'Eso es por minuto.'], [3600 * ma * w1, 'Eso es todo el vapor que entra.']]) },
          { id: 'Qf', pide: 'Calor en el serpentín frío (con signo)', s: L`\dot Q_f`, u: 'kW', valor: Qf, tol: 0.025, formula: L`\dot Q_f=\dot m_a\left[h_2-h_1+(\omega_1-\omega_3)h_l(T_2)\right]`, porque: 'Primer principio: salidas (aire frío y agua) menos entrada. Sale calor: negativo.', pista: 'Calcula las dos entalpías con la fórmula.',
            falsos: mal([[L`\dot Q_f=\dot m_a\,c_{p,a}(T_2-T_1)`, 'Te dejas la condensación, que es casi la mitad.'], [L`\dot Q_f=\dot m_a\left[h_1-h_2-(\omega_1-\omega_3)h_l(T_2)\right]`, 'Ese signo es el del calor que absorbe el refrigerante, no el del aire.'], [L`\dot Q_f=\dot m_a(h_3-h_1)`, 'Eso junta el serpentín con el recalentamiento.']]), errores: tip([[ma * 1.005 * (t2 - t1), 'Has olvidado el calor latente.'], [ma * (h3 - h1), 'Eso es el balance de toda la máquina.']]) },
          { id: 'Qc', pide: 'Calor de recalentamiento', s: L`\dot Q_c`, u: 'kW', valor: Qc, tol: 0.03, formula: L`\dot Q_c=\dot m_a(h_3-h_2)`, porque: L`Calentamiento a $\omega$ constante.`, pista: 'Las dos entalpías con la misma humedad.',
            falsos: mal([[L`\dot Q_c=\dot m_a(h_3-h_1)`, 'El recalentamiento parte del serpentín, no de la calle.'], [L`\dot Q_c=-\dot Q_f`, 'Se quita mucho más calor del que se devuelve.']]), errores: tip([[-Qc, 'Ahora el aire recibe calor: positivo.']]) },
        ],
        cierre: L`Se enfría de más para secar y se recalienta para no pasar frío: por eso un aire acondicionado con control de humedad gasta tanto. En la carta: horizontal, bajar por la saturación hasta ${n(t2, 3)} °C y horizontal a la derecha hasta ${n(t3)} °C.`,
      };
    },
  },
  {
    id: 'aire-acondicionado', concepto: ['balances', 'procesos', 'entalpia'], titulo: 'Aire acondicionado con serpentín fijo', nivel: 3, origen: 'Propio («Te toca» 2.5)', receta: 'Instalación: enfriar, condensar y recalentar', reconoce: 'Dan la temperatura del serpentín y piden agua, calores y la humedad final.',
    gen(r) {
      const V = r ? entre(r, 0.5, 4, 0.1) : 1, t1 = r ? entre(r, 28, 36, 1) : 30, f1 = r ? entre(r, 0.5, 0.75, 0.05) : 0.6, t2 = r ? entre(r, 9, 15, 1) : 15, t3 = r ? entre(r, 19, 25, 1) : 22, P1 = r ? ps(t1) : 0.04246, P2 = r ? ps(t2) : 0.01705, P3 = r ? ps(t3) : 0.02645, hl = r ? +(4.19 * t2).toFixed(1) : 63;
      const pv1 = f1 * P1, w1 = w(pv1, ATM), w2 = w(P2, ATM), ma = V * (ATM - pv1) * 1e5 / (RA * (t1 + K0)), ag = 3600 * ma * (w1 - w2), h1 = ent(t1, w1), h2 = ent(t2, w2), h3 = ent(t3, w2), Qf = ma * (h2 - h1 + (w1 - w2) * hl), Qc = ma * (h3 - h2), f3 = 100 * P2 / P3;
      return {
        enunciado: L`Un aire acondicionado toma ${n(V)} m³/s de aire a ${n(t1)} °C y ${n(100 * f1)} %, lo enfría hasta ${n(t2)} °C saturado y lo recalienta a ${n(t3)} °C. Presión 1,01325 bar; $p^*(${nt(t1)})=${nt(P1)}$, $p^*(${nt(t2)})=${nt(P2)}$ y $p^*(${nt(t3)})=${nt(P3)}$ bar. El agua sale líquida a ${n(t2)} °C con $h_l=${nt(hl)}$ kJ/kg. $R_a=287{,}05$ J/(kg K), $h=1{,}005t+\omega(2501+1{,}86t)$. Halla el agua recogida por hora, los dos calores y la humedad relativa final.`,
        datos: [{ s: L`\dot V`, v: V, u: 'm³/s', n: 'Caudal de entrada' }, dT('T_1', t1, 'Entrada'), { s: L`\phi_1`, v: f1, u: '-', n: 'Humedad de entrada' }, dT('T_2', t2, 'Salida del serpentín'), dT('T_3', t3, 'Tras recalentar'), dP('p^*(T_1)', P1, 'Saturación a la entrada'), dP('p^*(T_2)', P2, 'Saturación en el serpentín'), dP('p^*(T_3)', P3, 'Saturación al final'), { s: 'h_l', v: hl, u: 'kJ/kg', n: 'Entalpía del agua condensada' }],
        pasos: [
          { id: 'ma', pide: 'Caudal de aire seco', s: L`\dot m_a`, u: 'kg/s', valor: ma, tol: 0.01, formula: L`\dot m_a=\frac{(p-\phi_1p^*(T_1))\dot V}{R_aT_1}`, porque: 'Aire seco a su presión parcial.', pista: 'Pa y K.', falsos: mal([[L`\dot m_a=\frac{p\,\dot V}{R_aT_1}`, 'Con la presión total cuentas también el vapor.'], [L`\dot m_a=\frac{\phi_1p^*(T_1)\dot V}{R_aT_1}`, 'Esa es la presión del vapor.']]), errores: tip([[ATM * 1e5 * V / (RA * (t1 + K0)), 'Has usado la presión total.']]) },
          { id: 'w1', pide: 'Humedad absoluta a la entrada', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{\phi_1p^*(T_1)}{p-\phi_1p^*(T_1)}`, porque: 'Definición.', pista: 'Presión de vapor primero.', falsos: falsosW, errores: tip([[w(P1, ATM), 'Olvidas φ₁.'], [0.622 * pv1 / ATM, 'Has dividido por la presión total.']]) },
          { id: 'w2', pide: 'Humedad absoluta tras el serpentín', s: L`\omega_2`, u: 'kg/kg', valor: w2, tol: 0.012, formula: L`\omega_2=0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}`, porque: 'Sale saturado.', pista: 'φ = 1.', falsos: mal([[L`\omega_2=0{,}622\,\frac{\phi_1p^*(T_2)}{p-\phi_1p^*(T_2)}`, 'φ ha subido a 1 al condensar.'], [L`\omega_2=\omega_1`, 'Ha perdido agua.']]), errores: tip([[w(f1 * P2, ATM), 'Sale saturado, no con la φ de entrada.']]) },
          { id: 'agua', pide: 'Agua recogida por hora', s: L`\dot m_w`, u: 'kg/h', valor: ag, tol: 0.03, formula: L`\dot m_w=3600\,\dot m_a(\omega_1-\omega_2)`, porque: 'Balance de agua.', pista: 'Una hora, 3600 s.', falsos: mal([[L`\dot m_w=3600\,\dot m_a(\omega_1+\omega_2)`, 'Es la diferencia lo que se queda en la bandeja.'], [L`\dot m_w=3600\,\dot V(\omega_1-\omega_2)`, 'ω es por kilo de aire seco, no por m³.']]), errores: tip([[ag / 60, 'Eso es por minuto.'], [3600 * V * (w1 - w2), 'Has multiplicado por m³/s en vez de kg/s de aire seco.']]) },
          { id: 'Qf', pide: 'Calor en el serpentín frío (con signo)', s: L`\dot Q_f`, u: 'kW', valor: Qf, tol: 0.02, formula: L`\dot Q_f=\dot m_a\left[h_2-h_1+(\omega_1-\omega_2)h_l\right]`, porque: 'Salidas menos entradas; el agua líquida también sale.', pista: 'Negativo: el aire cede calor.', falsos: mal([[L`\dot Q_f=\dot m_a\,1{,}005\,(T_2-T_1)`, 'Falta el calor latente.'], [L`\dot Q_f=\dot m_a(\omega_2-\omega_1)\,l_v`, 'Falta el calor sensible.']]), errores: tip([[ma * 1.005 * (t2 - t1), 'Has olvidado la condensación.']]) },
          { id: 'Qc', pide: 'Calor de recalentamiento', s: L`\dot Q_c`, u: 'kW', valor: Qc, tol: 0.025, formula: L`\dot Q_c=\dot m_a(h_3-h_2)`, porque: L`A $\omega=\omega_2$ constante.`, pista: 'Casi es solo aire seco calentándose.', falsos: mal([[L`\dot Q_c=\dot m_a(h_3-h_1)`, 'Parte del estado 2.'], [L`\dot Q_c=\dot m_a\,\omega_2(h_3-h_2)`, L`$h$ ya incluye $\omega$.`]]) },
          { id: 'phi3', pide: 'Humedad relativa final', s: L`\phi_3`, u: '%', valor: f3, tol: 0.012, formula: L`\phi_3=\frac{p^*(T_2)}{p^*(T_3)}`, porque: L`Recalentar no cambia $p_v$, que era la de saturación a $T_2$.`, pista: 'El vapor de antes frente al tope de ahora.', falsos: mal([[L`\phi_3=\frac{T_2}{T_3}`, 'Las temperaturas no miden el tope.'], [L`\phi_3=1`, 'Deja de estar saturado en cuanto se calienta.'], [L`\phi_3=\frac{p^*(T_3)}{p^*(T_2)}`, 'Invertido: sale más del 100 %.']]), errores: tip([[100 * t2 / t3, 'Has dividido temperaturas.'], [10000 / f3, 'Cociente invertido.']]) },
        ],
        cierre: L`De ${n(100 * f1)} % a ${n(f3, 3)} % con ${n(ag, 3)} kg/h de agua en la bandeja. El calor latente se lleva $${nt(ma * (w1 - w2) * (2501 + 1.86 * t1 - hl), 3)}$ kW de los ${n(-Qf, 3)} kW: secar cuesta casi tanto como enfriar.`,
      };
    },
  },
  {
    id: 'sala-cerrada', concepto: ['dos-gases', 'rocio'], titulo: 'Sala cerrada que se enfría', nivel: 3, origen: 'Propio («Te toca» 2.6)', receta: 'Depósito rígido con aire húmedo', reconoce: 'Volumen y cierre hermético: la presión no se mantiene.',
    gen(r) {
      const V = r ? entre(r, 20, 200, 10) : 50, t1 = r ? entre(r, 22, 32, 1) : 25, phi = r ? entre(r, 0.5, 0.85, 0.05) : 0.6, p = 1.013, P1 = r ? ps(t1) : 0.03169, Ra = 287, pv = phi * P1;
      let t2 = r ? entre(r, 5, 15, 1) : 15, P2 = r ? ps(t2) : 0.01705; while (r && pv * (t2 + K0) / (t1 + K0) < 1.12 * P2) { t2--; P2 = ps(t2); }
      const T1 = t1 + K0, T2 = t2 + K0, ma = (p - pv) * 1e5 * V / (Ra * T1), mv = pv * 1e5 * V / (RV * T1), pvs = pv * T2 / T1, mv2 = P2 * 1e5 * V / (RV * T2), ag = 1000 * (mv - mv2), agP = 1000 * ma * (w(pv, p) - w(P2, p));
      let a = 0.01 + K0, b = T1; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; satT('Agua', c).p / 1e5 > pv * c / T1 ? b = c : a = c; } const TdV = a - K0; a = 0.01 + K0; b = T1; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; satT('Agua', c).p / 1e5 > pv ? b = c : a = c; } const TdP = a - K0;
      return {
        enunciado: L`Una sala de ${n(V)} m³ tiene aire a ${n(t1)} °C, ${n(100 * phi)} % y ${n(p)} bar. Se cierra herméticamente y baja a ${n(t2)} °C. Halla las masas de aire seco y de vapor y cuánta agua condensa. Datos: $p^*(${nt(t1)})=${nt(P1)}$ y $p^*(${nt(t2)})=${nt(P2)}$ bar, $R_a=287$ y $R_v=461{,}5$ J/(kg K).`,
        datos: [{ s: 'V', v: V, u: 'm³', n: 'Volumen de la sala' }, dT('T_1', t1, 'Temperatura inicial'), { s: L`\phi_1`, v: phi, u: '-', n: 'Humedad relativa inicial' }, dP('p_1', p, 'Presión inicial'), dT('T_2', t2, 'Temperatura final'), dP('p^*(T_1)', P1, 'Saturación inicial'), dP('p^*(T_2)', P2, 'Saturación final')],
        pasos: [
          { id: 'pv', pide: 'Presión inicial del vapor', s: 'p_{v1}', u: 'bar', valor: pv, tol: 0.01, formula: L`p_{v1}=\phi_1p^*(T_1)`, porque: 'Definición.', pista: 'Fracción del tope.', falsos: falsosPv, errores: tip([[phi * p, 'φ no va con la presión total.']]) },
          { id: 'ma', pide: 'Masa de aire seco', s: 'm_a', u: 'kg', valor: ma, tol: 0.01, formula: L`m_a=\frac{(p_1-p_{v1})V}{R_aT_1}`, porque: 'Dalton: su presión parcial y todo el volumen.', pista: 'Pascales y kelvin.', falsos: mal([[L`m_a=\frac{p_1V}{R_aT_1}`, 'Con la presión total cuentas el vapor como aire.'], [L`m_a=\frac{(p_1-p_{v1})V}{R_vT_1}`, 'Constante del agua en vez de la del aire.']]), errores: tip([[p * 1e5 * V / (Ra * T1), 'Has usado la presión total.'], [(p - pv) * 1e5 * V / (Ra * t1), 'Temperatura en °C.']]) },
          { id: 'mv', pide: 'Masa inicial de vapor', s: 'm_{v1}', u: 'kg', valor: mv, tol: 0.01, formula: L`m_{v1}=\frac{p_{v1}V}{R_vT_1}`, porque: 'Lo mismo para el vapor, con su constante.', pista: 'Todo el volumen.', falsos: mal([[L`m_{v1}=\frac{p_{v1}V}{R_aT_1}`, 'Constante del aire: sobra un 60 %.'], [L`m_{v1}=\phi_1m_a`, 'φ no es una fracción de masa.']]), errores: tip([[pv * 1e5 * V / (Ra * T1), 'Has usado la constante del aire.']]) },
          { id: 'pvs', pide: L`Presión que tendría el vapor a $T_2$ si no condensara`, s: 'p_{v,sin}', u: 'bar', valor: pvs, tol: 0.01, formula: L`p_{v,sin}=p_{v1}\,\frac{T_2}{T_1}`, porque: 'Volumen y masa constantes: la presión baja con T. Se compara con el tope final.', pista: 'No es a presión constante.', falsos: mal([[L`p_{v,sin}=p_{v1}`, 'Eso es a presión total constante; aquí el volumen es fijo.'], [L`p_{v,sin}=p_{v1}\,\frac{T_1}{T_2}`, 'Al enfriar a V constante la presión baja.']]), errores: tip([[pv * T1 / T2, 'Cociente invertido: al enfriar baja.']]) },
          { id: 'mv2', pide: 'Masa final de vapor', s: 'm_{v2}', u: 'kg', valor: mv2, tol: 0.01, formula: L`m_{v2}=\frac{p^*(T_2)V}{R_vT_2}`, porque: L`La presión sin condensar supera $p^*(T_2)$: condensa y el vapor queda saturado.`, pista: 'Temperatura y tope finales.', falsos: mal([[L`m_{v2}=\frac{p_{v,sin}V}{R_vT_2}`, 'Eso devuelve la masa inicial: no habría condensado nada.'], [L`m_{v2}=\frac{\phi_1p^*(T_2)V}{R_vT_2}`, 'Al final está saturado.']]), errores: tip([[phi * mv2, 'Al final φ = 1.'], [mv, 'Esa es la inicial: el tope no la admite.']]) },
          { id: 'agua', pide: 'Agua condensada', s: 'm_w', u: 'g', valor: ag, tolAbs: Math.max(0.05 * ag, 0.08 * V), formula: L`m_w=m_{v1}-m_{v2}`, porque: 'La sala está cerrada: el agua total se conserva.', pista: 'Es una resta de números parecidos: guarda decimales.', falsos: mal([[L`m_w=m_a\left[\omega_1-\omega_{sat}(T_2,p_1)\right]`, 'Ahí supones presión total constante, y ha bajado.'], [L`m_w=m_{v1}`, 'Queda vapor en el aire.']]), errores: tip([[1000 * mv, 'No condensa todo.']]) },
        ],
        cierre: L`La presión final es ${n((ma * Ra * T2 / V + P2 * 1e5) / 1e5, 4)} bar. A volumen constante la primera gota aparece a ${n(TdV, 3)} °C; a presión constante habría sido a ${n(TdP, 3)} °C. Con la fórmula de presión constante saldrían ${n(agP, 3)} g.`,
      };
    },
  },
  {
    id: 'aire-caliente-presion', concepto: ['presion', 'curva-saturacion', 'rocio'], titulo: 'Vapor a 99 °C y 2 bar', nivel: 2, origen: 'P2 enero 2023, test, pregunta 5', receta: 'De T y φ a todo lo demás', reconoce: 'Temperatura cercana a 100 °C y presión mayor que la atmosférica, para que dudes de si hay vapor.',
    gen(r) {
      const t = r ? entre(r, 80, 110, 1) : 99, p = r ? entre(r, 1.6, 4, 0.2) : 2, phi = r ? entre(r, 0.1, 0.5, 0.05) : 0.2, T = t + K0, P = Math.exp(23.64 - 4169.8 / (T - 28.15)) / 1e5, pv = phi * P, om = w(pv, p), Td = 4169.8 / (23.64 - ln(pv * 1e5)) + 28.15 - K0, Teb = 4169.8 / (23.64 - ln(p * 1e5)) + 28.15 - K0;
      return {
        enunciado: L`Una cantidad de aire húmedo está a ${n(t)} °C y ${n(p)} bar con una humedad relativa del ${n(100 * phi)} %. La curva de saturación del agua es $\ln p^*=23{,}64-\frac{4169{,}8}{T-28{,}15}$ en unidades SI. Halla su humedad absoluta y su temperatura de rocío, y decide si el agua habrá condensado.`,
        datos: [dT('T', t, 'Temperatura'), dP('p', p, 'Presión total'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }],
        pasos: [
          { id: 'psat', pide: 'Presión de saturación', s: 'p^*(T)', u: 'bar', valor: P, tol: 0.012, formula: L`p^*=\exp\!\left(23{,}64-\frac{4169{,}8}{T-28{,}15}\right)`, porque: 'SI: kelvin dentro y pascales fuera.', pista: 'Pasa a kelvin antes y a bar después.', falsos: mal([[L`p^*=\exp\!\left(23{,}64-\frac{4169{,}8}{t(^\circ\text C)-28{,}15}\right)`, 'En SI la temperatura va en kelvin.'], [L`p^*=10^{\,23{,}64-\frac{4169{,}8}{T-28{,}15}}`, 'Es logaritmo neperiano.']]), errores: tip([[P * 1e5, 'Está en pascales: pásalo a bar.'], [Math.exp(23.64 - 4169.8 / T) / 1e5, 'Te has dejado el −28,15.']]) },
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.012, formula: fPv, porque: 'Es esta, y no la total, la que decide si condensa.', pista: 'Fracción del tope.', falsos: falsosPv, errores: tip([[phi * p, 'Has aplicado φ a la presión total.']]) },
          { id: 'w', pide: 'Humedad absoluta', s: L`\omega`, u: 'kg/kg', valor: om, tol: 0.015, formula: fW, porque: 'Aquí el vapor ya no es despreciable: restar importa.', pista: 'Presión del aire seco abajo.', falsos: falsosW, errores: tip([[0.622 * pv / p, 'Has dividido por la presión total: aquí el error ya es grande.'], [pv / (p - pv), 'Esa es la molar.']]) },
          { id: 'Td', pide: 'Temperatura de rocío', s: 'T_D', u: '°C', valor: Td, tolAbs: 0.5, formula: L`T_D=28{,}15+\frac{4169{,}8}{23{,}64-\ln p_v}`, porque: L`$p^*(T_D)=p_v$, con $p_v$ en Pa; después se pasa a °C.`, pista: 'Logaritmo de la presión en pascales.', falsos: mal([[L`T_D=28{,}15+\frac{4169{,}8}{23{,}64-\ln p}`, 'Con la presión total obtienes la ebullición del agua pura.'], [L`T_D=\frac{4169{,}8}{23{,}64-\ln p_v}-28{,}15`, 'El 28,15 pasa sumando.']]), errores: tip([[Td + K0, 'Está en kelvin.'], [Teb, 'Has usado la presión total: eso es la ebullición.']]) },
        ],
        cierre: L`No condensa: el aire está a ${n(t)} °C, muy por encima de su rocío. El agua pura a ${n(p)} bar hierve a ${n(Teb, 4)} °C y sería líquida, pero aquí el vapor solo está a ${n(pv, 3)} bar.${r ? '' : ' La opción oficial es 0,0691 por redondeo; con los datos salen 0,0695.'}`,
      };
    },
  },
  {
    id: 'densidad-pista', concepto: ['densidad', 'humedad-absoluta'], titulo: 'Aire húmedo en la pista', nivel: 1, origen: 'P2 enero 2022, test, pregunta 5 (con números propios, «Te toca» 2.2)', receta: 'Densidad del aire húmedo', reconoce: L`Piden $\rho$ con $\omega$ y la densidad del aire seco.`,
    gen(r) {
      const t = r ? entre(r, 20, 42, 1) : 25, p = r ? entre(r, 0.8, 1.02, 0.01) : 1.013, om = r ? entre(r, 0.006, 0.6 * w(ps(t), p) + 0.006, 0.0005) : 0.0159, V = 100;
      const ra = p * 1e5 / (RA * (t + K0)), wm = om / 0.622, rho = ra * (1 + om) / (1 + wm), dm = V * (ra - rho);
      return {
        enunciado: L`En la pista de un aeropuerto hay aire a ${n(t)} °C y ${n(p)} bar con humedad absoluta $\omega=${nt(om)}$. Calcula la densidad del aire seco a esa $T$ y $p$, la humedad molar, la densidad real del aire húmedo y cuánta masa de menos hay en 100 m³. $R_a=287{,}05$ J/(kg K).`,
        datos: [dT('T', t, 'Temperatura'), dP('p', p, 'Presión total'), { s: L`\omega`, v: om, u: 'kg/kg', n: 'Humedad absoluta' }],
        pasos: [
          { id: 'ra', pide: 'Densidad del aire seco a la misma T y p', s: L`\rho_a`, u: 'kg/m³', valor: ra, tol: 0.004, formula: L`\rho_a=\frac{p}{R_aT}`, porque: 'Referencia: aire seco puro a la presión total.', pista: 'Pascales y kelvin.', falsos: mal([[L`\rho_a=\frac{p}{R_vT}`, 'Constante del vapor.'], [L`\rho_a=\frac{R_aT}p`, 'Eso es el volumen específico.']]), errores: tip([[p * 1e5 / (RA * t), 'Temperatura en °C.'], [1 / ra, 'Eso es el volumen específico.']]) },
          { id: 'wm', pide: 'Humedad molar', s: L`\tilde\omega`, u: '-', valor: wm, tol: 0.01, formula: L`\tilde\omega=\frac{\omega}{0{,}622}`, porque: 'De kilos a moles: el agua pesa menos, hay más moles.', pista: 'Debe salir mayor que ω.', falsos: mal([[L`\tilde\omega=0{,}622\,\omega`, 'Al revés.'], [L`\tilde\omega=\frac{\omega}{1+\omega}`, 'Eso es la fracción másica de vapor.']]), errores: tip([[0.622 * om, 'Has multiplicado: se divide por 0,622.']]) },
          { id: 'rho', pide: 'Densidad del aire húmedo', s: L`\rho`, u: 'kg/m³', valor: rho, tol: 0.002, formula: L`\rho=\rho_a\,\frac{1+\omega}{1+\tilde\omega}`, porque: 'Masa arriba y moles abajo.', pista: 'Tiene que salir menor que la del seco. Cuatro cifras.', falsos: mal([[L`\rho=\rho_a(1+\omega)`, 'El vapor no se añade: desplaza aire.'], [L`\rho=\rho_a\,\frac{1+\tilde\omega}{1+\omega}`, 'Invertida: el aire húmedo pesaría más.'], [L`\rho=\rho_a\,\frac{1-\omega}{1-\tilde\omega}`, 'La opción trampa del test: signos cambiados.']]), errores: tip([[ra * (1 + om), 'El vapor desplaza aire, no se suma encima.'], [ra * (1 + wm) / (1 + om), 'Cociente invertido.'], [ra * (1 - om) / (1 - wm), 'Signos cambiados.']]) },
          { id: 'dm', pide: 'Masa que falta en 100 m³ respecto al aire seco', s: L`\Delta m`, u: 'kg', valor: dm, tolAbs: Math.max(0.05 * dm, 0.11), formula: L`\Delta m=V(\rho_a-\rho)`, porque: 'La sustentación es proporcional a esa densidad.', pista: 'Resta de números muy parecidos: guarda decimales.', falsos: mal([[L`\Delta m=V\rho_a\,\omega`, 'Eso es la masa del vapor, no la que falta.'], [L`\Delta m=V(\rho-\rho_a)`, 'Pide lo que falta: positivo.']]), errores: tip([[V * ra * om, 'Eso es masa de vapor, aproximadamente.']]) },
        ],
        cierre: L`Un ${n(100 * (1 - rho / ra), 2)} % menos denso. Pequeño, pero siempre en contra: menos sustentación y menos empuje, así que más pista.`,
      };
    },
  },
  {
    id: 'calefaccion', concepto: ['humedad-relativa', 'procesos'], titulo: 'Humedad relativa con calefacción', nivel: 1, origen: 'Apuntes, tema 10 (ejemplo de la calefacción), ampliado', receta: 'Calentar y humidificar', reconoce: 'Aire frío de la calle que se calienta sin añadir agua.',
    gen(r) {
      const t1 = r ? entre(r, 1, 5, 1) : 0, f1 = r ? entre(r, 0.6, 0.95, 0.05) : 0.8, t2 = r ? entre(r, 19, 24, 1) : 20, fo = r ? entre(r, 0.45, 0.6, 0.05) : 0.45, md = r ? entre(r, 50, 500, 25) : 100, P1 = r ? ps(t1) : 0.00611, P2 = r ? ps(t2) : 0.02339;
      const pv = f1 * P1, f2 = 100 * pv / P2, w1 = w(pv, ATM), w3 = w(fo * P2, ATM), ag = md * (w3 - w1);
      return {
        enunciado: L`Se calienta aire de la calle, a ${n(t1)} °C y ${n(100 * f1)} %, hasta ${n(t2)} °C a presión constante de 1,01325 bar. ¿Qué humedad relativa queda? ¿Cuánta agua hay que evaporar por hora para subirla al ${n(100 * fo)} % a ${n(t2)} °C, si pasan ${n(md)} kg/h de aire seco? Datos: $p^*(${nt(t1)})=${nt(P1)}$ y $p^*(${nt(t2)})=${nt(P2)}$ bar.`,
        datos: [dT('T_1', t1, 'Temperatura exterior'), { s: L`\phi_1`, v: f1, u: '-', n: 'Humedad exterior' }, dT('T_2', t2, 'Temperatura interior'), { s: L`\phi_3`, v: fo, u: '-', n: 'Humedad deseada' }, { s: L`\dot m_a`, v: md, u: 'kg/h', n: 'Caudal de aire seco' }, dP('p^*(T_1)', P1, 'Saturación exterior'), dP('p^*(T_2)', P2, 'Saturación interior')],
        pasos: [
          { id: 'pv', pide: 'Presión del vapor en la calle', s: 'p_v', u: 'bar', valor: pv, tol: 0.01, formula: L`p_v=\phi_1p^*(T_1)`, porque: 'Al calentar no cambia: no entra ni sale agua y la presión total es la misma.', pista: 'Con el tope de la calle.', falsos: falsosPv, errores: tip([[f1 * P2, 'Has usado el tope de dentro.']]) },
          { id: 'phi2', pide: 'Humedad relativa tras calentar', s: L`\phi_2`, u: '%', valor: f2, tol: 0.015, formula: L`\phi_2=\frac{p_v}{p^*(T_2)}`, porque: 'Mismo vapor y un tope mucho más alto.', pista: 'Solo cambia el denominador.', falsos: mal([[L`\phi_2=\phi_1`, 'Lo que se conserva es ω, no φ.'], [L`\phi_2=\phi_1\,\frac{T_1}{T_2}`, 'El tope no es proporcional a la temperatura.']]), errores: tip([[100 * f1, 'φ no se conserva.'], [100 * f1 * (t1 + K0) / (t2 + K0), 'El tope no crece como T: crece casi exponencialmente.']]) },
          { id: 'w1', pide: 'Humedad absoluta del aire de la calle', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{p_v}{p-p_v}`, porque: 'La misma antes y después de calentar.', pista: 'Aire seco abajo.', falsos: falsosW, errores: tip([[pv / (ATM - pv), 'Esa es la molar.']]) },
          { id: 'w3', pide: 'Humedad absoluta deseada', s: L`\omega_3`, u: 'kg/kg', valor: w3, tol: 0.012, formula: L`\omega_3=0{,}622\,\frac{\phi_3p^*(T_2)}{p-\phi_3p^*(T_2)}`, porque: 'El tope es ahora el de la temperatura interior.', pista: 'Presión de vapor deseada primero.', falsos: mal([[L`\omega_3=0{,}622\,\frac{\phi_3p^*(T_1)}{p-\phi_3p^*(T_1)}`, 'El aire está ya a la temperatura interior.'], [L`\omega_3=\omega_1\,\frac{\phi_3}{\phi_1}`, 'φ₁ era con otro tope.']]), errores: tip([[w(fo * P1, ATM), 'Has usado el tope de la calle.']]) },
          { id: 'agua', pide: 'Agua que hay que evaporar', s: L`\dot m_w`, u: 'kg/h', valor: ag, tol: 0.03, formula: L`\dot m_w=\dot m_a(\omega_3-\omega_1)`, porque: 'Balance de agua por kilo de aire seco.', pista: 'Solo la diferencia.', falsos: mal([[L`\dot m_w=\dot m_a\,\omega_3`, 'El aire ya trae algo de agua.'], [L`\dot m_w=\dot m_a(\phi_3-\phi_2)`, 'La diferencia de humedades relativas no son kilos de agua.']]), errores: tip([[md * w3, 'El aire de la calle ya traía parte.'], [md * (fo - f2 / 100), 'Las humedades relativas no se restan para obtener agua.']]) },
        ],
        cierre: L`Pasa del ${n(100 * f1)} % al ${n(f2, 3)} % sin perder un gramo de agua: en la carta es una horizontal hacia la derecha. El rocío tampoco cambia.`,
      };
    },
  },
  {
    id: 'cristal-empanado', concepto: ['rocio'], titulo: '¿Se empaña el cristal?', nivel: 1, origen: 'Apuntes, tema 10 (ejemplo del cristal)', receta: 'De T y φ a todo lo demás', reconoce: 'Superficie fría en contacto con aire húmedo.',
    gen(r) {
      const t = r ? entre(r, 18, 26, 1) : 20, tc = r ? entre(r, 4, 14, 1) : 8, P = r ? ps(t) : 0.02339, Pc = r ? ps(tc) : 0.01073, phi = r ? entre(r, 0.35, 0.75, 0.05) : 0.5, pv = phi * P, R = rocio(pv, r ? null : [[9, 0.01148], [10, 0.01228]]), lim = 100 * Pc / P, si = pv > Pc;
      return {
        enunciado: L`Una habitación está a ${n(t)} °C y ${n(100 * phi)} % de humedad relativa. El cristal de la ventana está a ${n(tc)} °C. ¿Se empaña? ¿Cuál es la humedad relativa máxima para que no lo haga? Datos: $p^*(${nt(t)})=${nt(P)}$, $p^*(${nt(tc)})=${nt(Pc)}$ bar, ${R.txt}.`,
        datos: [dT('T', t, 'Temperatura de la habitación'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }, dT('T_c', tc, 'Temperatura del cristal'), dP('p^*(T)', P, 'Saturación en la habitación'), dP('p^*(T_c)', Pc, 'Saturación en el cristal'), ...R.datos],
        pasos: [
          { id: 'pv', pide: 'Presión del vapor en la habitación', s: 'p_v', u: 'bar', valor: pv, tol: 0.01, formula: fPv, porque: 'Es la que se enfrenta al tope del cristal.', pista: 'Tope de la habitación.', falsos: falsosPv, errores: tip([[phi * Pc, 'Has usado el tope del cristal.']]) },
          pasoRocio(R, [[phi * t, 'El rocío no es φ por T.']]),
          { id: 'lim', pide: 'Humedad relativa máxima sin empañarse', s: L`\phi_{\max}`, u: '%', valor: lim, tol: 0.012, formula: L`\phi_{\max}=\frac{p^*(T_c)}{p^*(T)}`, porque: L`En el límite, el rocío coincide con la temperatura del cristal: $p_v=p^*(T_c)$.`, pista: 'Iguala la presión de vapor al tope del cristal.', falsos: mal([[L`\phi_{\max}=\frac{T_c}{T}`, 'El tope no es proporcional a la temperatura.'], [L`\phi_{\max}=\frac{p_v}{p^*(T_c)}`, 'Eso es cuánto te pasas del tope del cristal, no el límite.']]), errores: tip([[100 * tc / t, 'Has dividido temperaturas.'], [100 * pv / Pc, 'Eso compara tu vapor con el tope del cristal: no es el límite.']]) },
        ],
        cierre: si ? L`Se empaña: el rocío (${n(R.t, 3)} °C) está por encima de los ${n(tc)} °C del cristal. Soluciones: ventilar para bajar del ${n(lim, 3)} % o un doble vidrio que suba la temperatura de la cara interior.` : L`No se empaña: el rocío (${n(R.t, 3)} °C) está por debajo de los ${n(tc)} °C del cristal. Aguanta hasta el ${n(lim, 3)} % de humedad.`,
      };
    },
  },
  {
    id: 'rocio-august', concepto: ['rocio', 'curva-saturacion'], titulo: 'Punto de rocío con August', nivel: 2, origen: 'Propio, con la ecuación de las diapositivas', receta: 'De T y φ a todo lo demás', reconoce: L`Dan $\ln p^*=A-B/T$ y piden el rocío.`,
    gen(r) {
      const t = r ? entre(r, 10, 40, 1) : 30, phi = r ? entre(r, 0.35, 0.9, 0.05) : 0.4, T = t + K0, P = Math.exp(13.765 - 5121 / T), pv = phi * P, Td = T / (1 - T * ln(phi) / 5121), l = 5121 * 0.4615;
      return {
        enunciado: L`La curva de saturación del agua se aproxima por $\ln p^*=13{,}765-\frac{5121}{T}$, con $p^*$ en bar y $T$ en K. Halla la presión del vapor y la temperatura de rocío de un aire a ${n(t)} °C y ${n(100 * phi)} % de humedad relativa, y el calor latente que lleva implícito la fórmula ($R_v=0{,}4615$ kJ/(kg K)).`,
        datos: [dT('T', t, 'Temperatura'), { s: L`\phi`, v: phi, u: '-', n: 'Humedad relativa' }, { s: 'A', v: 13.765, u: '-', n: 'Constante de August' }, { s: 'B', v: 5121, u: 'K', n: 'Constante de August' }],
        pasos: [
          { id: 'psat', pide: 'Presión de saturación', s: 'p^*(T)', u: 'bar', valor: P, tol: 0.012, formula: L`p^*=\exp\!\left(13{,}765-\frac{5121}T\right)`, porque: 'Neperiano, kelvin y bar.', pista: 'A 100 °C debería dar cerca de 1 bar: pruébalo.', falsos: mal([[L`p^*=10^{\,13{,}765-\frac{5121}T}`, 'Es logaritmo neperiano.'], [L`p^*=\exp\!\left(13{,}765-\frac{5121}{t(^\circ\text C)}\right)`, 'La temperatura va en kelvin.']]), errores: tip([[10 ** (13.765 - 5121 / T), 'Has usado potencia de 10.'], [Math.exp(13.765 - 5.121 / T), 'La constante es 5121: el punto de las diapositivas es de millares.']]) },
          { id: 'pv', pide: 'Presión parcial del vapor', s: 'p_v', u: 'bar', valor: pv, tol: 0.012, formula: fPv, porque: 'Se conserva al enfriar a presión constante.', pista: 'Fracción del tope.', falsos: falsosPv },
          { id: 'Td', pide: 'Temperatura de rocío', s: 'T_D', u: 'K', valor: Td, tolAbs: 0.35, formula: L`T_D=\frac{T}{1-\dfrac{T\ln\phi}{5121}}`, porque: L`Sale de $p^*(T_D)=\phi p^*(T)$; la constante $A$ se cancela.`, pista: L`$\ln\phi$ es negativo: el denominador pasa de 1.`, falsos: mal([[L`T_D=\frac{T}{1+\dfrac{T\ln\phi}{5121}}`, 'Daría un rocío por encima de la temperatura del aire.'], [L`T_D=\phi\,T`, 'No es proporcional a φ.'], [L`T_D=\frac{T}{1-\dfrac{T\ln p_v}{5121}}`, 'Dentro del logaritmo va φ.']]), errores: tip([[T / (1 + T * ln(phi) / 5121), 'Signo: te sale por encima de T.'], [T / (1 - T * Math.log10(phi) / 5121), 'Logaritmo decimal en vez de neperiano.'], [Td - K0, 'Está en °C: se pide en K.']]) },
          { id: 'l', pide: 'Calor latente implícito', s: 'l', u: 'kJ/kg', valor: l, tol: 0.01, formula: L`l=B\,R_v`, porque: L`Al integrar Clapeyron con $l$ constante sale $B=l/R_v$.`, pista: 'Clapeyron integrada.', falsos: mal([[L`l=\frac B{R_v}`, L`$B=l/R_v$: se multiplica.`], [L`l=B\,R_a`, 'La constante es la del agua.']]), errores: tip([[5121 * 0.28705, 'Has usado la constante del aire.']]) },
        ],
        cierre: L`$T_D=${nt(Td - K0, 3)}$ °C, por debajo de ${n(t)} °C. La fórmula da presiones algo altas (un 4 % a 25 °C), pero el rocío apenas se resiente porque el error se cancela casi entero al dividir. Un calor latente de 2363 kJ/kg está entre los 2501 de 0 °C y los 2257 de 100 °C.`,
      };
    },
  },
  {
    id: 'poynting', concepto: ['poynting'], titulo: '¿Cuánto aprieta el aire?', nivel: 2, origen: 'Apuntes, tema 10 (ejemplo a 25 °C), ampliado', receta: 'Corrección de Poynting', reconoce: 'Agua líquida bajo un gas a presión alta.',
    gen(r) {
      const t = r ? entre(r, 15, 50, 1) : 25, P = r ? ps(t) : 0.03169, hp = r ? entre(r, 100, 400, 10) : 300, vl = 1e-3, T = t + K0, e1 = vl * (ATM - P) * 1e5 / (RV * T), e2 = vl * (hp - P) * 1e5 / (RV * T), F2 = Math.exp(e2), pv2 = P * F2;
      return {
        enunciado: L`Una botella contiene agua líquida y aire a ${n(t)} °C ($p^*=${nt(P)}$ bar). Calcula cuánto cambia la presión de equilibrio del vapor a 1,01325 bar y a ${n(hp)} bar de presión total. $v_l=10^{-3}$ m³/kg y $R_v=461{,}5$ J/(kg K). Trata el vapor como gas ideal.`,
        datos: [dT('T', t, 'Temperatura'), dP('p^*', P, 'Saturación del agua pura'), dP('p_1', ATM, 'Presión atmosférica'), dP('p_2', hp, 'Presión alta'), { s: 'v_l', v: vl, u: 'm³/kg', n: 'Volumen específico del líquido' }],
        pasos: [
          { id: 'e1', pide: 'Exponente de Poynting a presión atmosférica', s: L`\ln\frac{p_v}{p^*}`, u: '-', valor: e1, tol: 0.04, formula: L`\ln\frac{p_v}{p^*}=\frac{v_l(p_1-p^*)}{R_vT}`, porque: 'El líquido se ha comprimido desde su saturación hasta la presión total.', pista: 'Presión en Pa. Sale del orden de 7·10⁻⁴.', falsos: mal([[L`\ln\frac{p_v}{p^*}=\frac{v_v(p_1-p^*)}{R_vT}`, 'Quien soporta la presión total es el líquido.'], [L`\ln\frac{p_v}{p^*}=\frac{v_l(p_1-p^*)}{R_aT}`, 'La constante es la del agua.']]), errores: tip([[e1 / 1e5, 'Has dejado la presión en bar.'], [vl * (ATM - P) * 1e5 / (RV * t), 'Temperatura en °C.']]) },
          { id: 'F2', pide: `Factor de Poynting a ${n(hp)} bar`, s: L`\frac{p_v}{p^*}`, u: '-', valor: F2, tol: 0.01, formula: L`\frac{p_v}{p^*}=\exp\!\left[\frac{v_l(p_2-p^*)}{R_vT}\right]`, porque: 'Misma expresión; ahora el exponente ya no es despreciable.', pista: 'Exponencial de un número de orden 0,1-0,3.', falsos: mal([[L`\frac{p_v}{p^*}=\exp\!\left[-\frac{v_l(p_2-p^*)}{R_vT}\right]`, 'Comprimir el líquido lo empuja a evaporarse, no al revés.'], [L`\frac{p_v}{p^*}=\frac{p_2}{p_1}`, 'El vapor no sube con la presión total.']]), errores: tip([[1 / F2, 'Signo del exponente.'], [e2, 'Eso es el exponente: falta la exponencial.']]) },
          { id: 'pv2', pide: `Presión de equilibrio del vapor a ${n(hp)} bar`, s: 'p_v', u: 'bar', valor: pv2, tol: 0.012, formula: L`p_v=p^*\cdot\frac{p_v}{p^*}`, porque: 'El factor corrige el tope del agua pura.', pista: 'Multiplica.', falsos: mal([[L`p_v=x_v\,p_2=p_2`, 'El vapor es solo una parte mínima de la presión.'], [L`p_v=p^*`, 'A cientos de bar la corrección ya no se puede despreciar.']]), errores: tip([[P, 'Sin corregir: a esta presión ya importa.']]) },
        ],
        cierre: L`A 1 atm, un ${n(100 * (Math.exp(e1) - 1), 2)} %: se desprecia. A ${n(hp)} bar, un ${n(100 * (F2 - 1), 3)} % más de vapor (y a esa presión el aire tampoco sería ideal, así que es una estimación).`,
      };
    },
  },
  {
    id: 'enfriador-evaporativo', concepto: ['procesos', 'entalpia', 'balances'], titulo: 'Enfriador evaporativo', nivel: 3, origen: 'Propio', receta: 'Humidificación adiabática', reconoce: 'Se rocía agua líquida en aire cálido y seco, sin calor.',
    gen(r) {
      const t1 = r ? entre(r, 32, 42, 1) : 38, f1 = r ? entre(r, 0.1, 0.3, 0.05) : 0.2, ma = r ? entre(r, 0.5, 6, 0.5) : 2, P1 = ps(t1), w1 = w(f1 * P1, ATM), h1 = ent(t1, w1);
      let t2 = r ? t1 - entre(r, 7, 14, 1) : 26, w2, P2, f2; for (;;) { w2 = (h1 - 1.005 * t2) / (2501 + 1.86 * t2); P2 = ps(t2); f2 = pvDe(w2, ATM) / P2; if (f2 < 0.92) break; t2++; }
      const pv2 = pvDe(w2, ATM), ag = 3600 * ma * (w2 - w1);
      return {
        enunciado: L`Un climatizador evaporativo rocía agua sobre aire a ${n(t1)} °C y ${n(100 * f1)} % de humedad relativa, y lo entrega a ${n(t2)} °C. Pasan ${n(ma)} kg/s de aire seco a 1,01325 bar. Desprecia la entalpía del agua líquida añadida (entalpía del aire constante). Halla la humedad de salida, absoluta y relativa, y el agua consumida por hora. Datos: $p^*(${nt(t1)})=${nt(P1)}$ y $p^*(${nt(t2)})=${nt(P2)}$ bar; $h=1{,}005t+\omega(2501+1{,}86t)$.`,
        datos: [dT('T_1', t1, 'Entrada'), { s: L`\phi_1`, v: f1, u: '-', n: 'Humedad de entrada' }, dT('T_2', t2, 'Salida'), { s: L`\dot m_a`, v: ma, u: 'kg/s', n: 'Caudal de aire seco' }, dP('p^*(T_1)', P1, 'Saturación a la entrada'), dP('p^*(T_2)', P2, 'Saturación a la salida')],
        pasos: [
          { id: 'w1', pide: 'Humedad absoluta a la entrada', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{\phi_1p^*(T_1)}{p-\phi_1p^*(T_1)}`, porque: 'Punto de partida.', pista: 'Presión de vapor primero.', falsos: falsosW, errores: tip([[w(P1, ATM), 'Olvidas φ₁.']]) },
          { id: 'h1', pide: 'Entalpía a la entrada', s: 'h_1', u: 'kJ/kg', valor: h1, tol: 0.01, formula: L`h_1=1{,}005\,t_1+\omega_1(2501+1{,}86\,t_1)`, porque: 'Se conserva: adiabático y sin trabajo.', pista: 't en °C.', falsos: mal([[L`h_1=1{,}005\,t_1`, 'Falta el vapor, que lleva el calor latente.'], [L`h_1=1{,}005\,T_1(\text K)+\omega_1(2501+1{,}86\,T_1(\text K))`, 'El origen es 0 °C.']]), errores: tip([[1.005 * t1, 'Has olvidado la entalpía del vapor.']]) },
          { id: 'w2', pide: 'Humedad absoluta a la salida', s: L`\omega_2`, u: 'kg/kg', valor: w2, tol: 0.025, formula: L`\omega_2=\frac{h_1-1{,}005\,t_2}{2501+1{,}86\,t_2}`, porque: L`Se despeja de $h_2=h_1$.`, pista: 'Lo que pierde el aire al enfriarse lo gana en vapor.', falsos: mal([[L`\omega_2=\omega_1`, 'Eso es enfriar sin mojar.'], [L`\omega_2=0{,}622\,\frac{p^*(T_2)}{p-p^*(T_2)}`, 'No te han dicho que salga saturado.']]), errores: tip([[w(P2, ATM), 'Has supuesto que sale saturado.'], [w1, 'Se añade agua: ω sube.']]) },
          { id: 'phi2', pide: 'Humedad relativa a la salida', s: L`\phi_2`, u: '%', valor: 100 * f2, tol: 0.03, formula: L`\phi_2=\frac{\omega_2}{\omega_2+0{,}622}\,\frac{p}{p^*(T_2)}`, porque: 'De la absoluta a la relativa con el tope de salida.', pista: L`Pasa por $p_v$.`, falsos: mal([[L`\phi_2=\frac{\omega_2}{\omega_2+0{,}622}\,\frac{p}{p^*(T_1)}`, 'Tope de la temperatura equivocada.'], [L`\phi_2=\phi_1\,\frac{\omega_2}{\omega_1}`, 'También ha cambiado la temperatura, y con ella el tope.']]), errores: tip([[100 * pv2 / P1, 'Has usado el tope de la entrada.'], [100 * f1 * w2 / w1, 'Falta tener en cuenta que el tope ha bajado.']]) },
          { id: 'agua', pide: 'Agua consumida por hora', s: L`\dot m_w`, u: 'kg/h', valor: ag, tol: 0.04, formula: L`\dot m_w=3600\,\dot m_a(\omega_2-\omega_1)`, porque: 'Balance de agua.', pista: 'De segundos a horas.', falsos: mal([[L`\dot m_w=3600\,\dot m_a\,\omega_2`, 'Parte del vapor ya venía de la calle.'], [L`\dot m_w=3600\,\dot m_a(\phi_2-\phi_1)`, 'Las humedades relativas no son masas.']]), errores: tip([[ag / 60, 'Eso es por minuto.'], [3600 * ma * w2, 'Cuentas el vapor que ya traía el aire.']]) },
        ],
        cierre: L`Baja ${n(t1 - t2)} °C sin compresor, a costa de subir la humedad del ${n(100 * f1)} al ${n(100 * f2, 3)} %. En la carta es la diagonal hacia arriba a la izquierda. El límite es el bulbo húmedo: en un clima ya húmedo no serviría.`,
      };
    },
  },
  {
    id: 'aliento-niebla', concepto: ['balances', 'carta'], titulo: 'Niebla en el aliento', nivel: 3, origen: 'Propio', receta: 'Mezclar dos corrientes', reconoce: 'Aire cálido y muy húmedo que se mezcla con aire frío: hay que comprobar la saturación.',
    gen(r) {
      const t1 = r ? entre(r, 32, 36, 1) : 34, f1 = 0.95, t2 = r ? entre(r, 1, 4, 1) : 0, f2 = r ? entre(r, 0.75, 0.9, 0.05) : 0.8, k = r ? entre(r, 3, 5, 1) : 4, P1 = ps(t1), P2 = r ? ps(t2) : 0.00611, w1 = w(f1 * P1, ATM), w2 = w(f2 * P2, ATM);
      const w3 = (w1 + k * w2) / (1 + k), h3 = (ent(t1, w1) + k * ent(t2, w2)) / (1 + k), t3 = tDe(h3, w3), a = Math.floor(t3), Pa = ps(Math.max(a, 0.01)), Pb = ps(a + 1), P3 = Pa + (Pb - Pa) * (t3 - a), ws = w(P3, ATM), ex = 1000 * (w3 - ws);
      return {
        enunciado: L`Al respirar en invierno, 1 parte de aliento a ${n(t1)} °C y 95 % se mezcla con ${n(k)} partes (en masa de aire seco) de aire a ${n(t2)} °C y ${n(100 * f2)} %, a 1,01325 bar y sin calor. ¿Se forma niebla? Datos: $p^*(${nt(t1)})=${nt(P1)}$, $p^*(${nt(t2)})=${nt(P2)}$, $p^*(${nt(a)})=${nt(Pa)}$ y $p^*(${nt(a + 1)})=${nt(Pb)}$ bar; $h=1{,}005t+\omega(2501+1{,}86t)$.`,
        datos: [dT('T_1', t1, 'Aliento'), { s: L`\phi_1`, v: f1, u: '-', n: 'Humedad del aliento' }, dT('T_2', t2, 'Aire de la calle'), { s: L`\phi_2`, v: f2, u: '-', n: 'Humedad de la calle' }, { s: L`\dot m_{a2}/\dot m_{a1}`, v: k, u: '-', n: 'Partes de aire de la calle' }, dP('p^*(T_1)', P1, 'Saturación del aliento'), dP('p^*(T_2)', P2, 'Saturación en la calle'), dP(`p^*(${nt(a)})`, Pa, 'Fila de tabla'), dP(`p^*(${nt(a + 1)})`, Pb, 'Fila de tabla')],
        pasos: [
          { id: 'w1', pide: 'Humedad absoluta del aliento', s: L`\omega_1`, u: 'kg/kg', valor: w1, tol: 0.012, formula: L`\omega_1=0{,}622\,\frac{\phi_1p^*(T_1)}{p-\phi_1p^*(T_1)}`, porque: 'Muy húmedo y caliente.', pista: 'Aquí restar el vapor ya cambia un 5 %.', falsos: falsosW, errores: tip([[0.622 * f1 * P1 / ATM, 'Has dividido por la presión total.']]) },
          { id: 'w3', pide: 'Agua total por kilo de aire seco en la mezcla', s: L`\omega_3`, u: 'kg/kg', valor: w3, tol: 0.015, formula: L`\omega_3=\frac{\dot m_{a1}\omega_1+\dot m_{a2}\omega_2}{\dot m_{a1}+\dot m_{a2}}`, porque: 'Balance de agua (vapor más posibles gotas).', pista: L`Calcula antes $\omega_2$ de la calle.`, falsos: mal([[L`\omega_3=\frac{\omega_1+\omega_2}2`, 'Las partes no son iguales.'], [L`\omega_3=\frac{\omega_1}{\dot m_{a1}+\dot m_{a2}}`, 'El aire de la calle también trae algo de vapor.']]), errores: tip([[(w1 + w2) / 2, 'Media simple: falta ponderar.'], [w1 / (1 + k), 'Has olvidado el vapor de la calle.']]) },
          { id: 't3', pide: 'Temperatura de la mezcla suponiendo que no condensa', s: 'T_3', u: '°C', valor: t3, tolAbs: 0.4, formula: L`t_3=\frac{h_3-2501\,\omega_3}{1{,}005+1{,}86\,\omega_3}`, porque: L`Balance de energía: $h_3$ es la media de $h_1$ y $h_2$ con los mismos pesos que $\omega_3$. La hipótesis se comprueba después.`, pista: 'Primero las entalpías de los dos aires.', falsos: mal([[L`t_3=\frac{t_1+t_2}2`, 'Sin ponderar.'], [L`t_3=\frac{h_3}{1{,}005}`, 'Falta quitar el calor latente.']]), errores: tip([[(t1 + t2) / 2, 'Media simple.'], [h3 / 1.005, 'Falta restar la entalpía del vapor.']]) },
          { id: 'ws', pide: 'Humedad de saturación a esa temperatura', s: L`\omega_{sat}(T_3)`, u: 'kg/kg', valor: ws, tol: 0.03, formula: L`\omega_{sat}=0{,}622\,\frac{p^*(T_3)}{p-p^*(T_3)}`, porque: 'Es el máximo que puede ir en forma de vapor.', pista: 'Interpola la presión de saturación.', falsos: mal([[L`\omega_{sat}=0{,}622\,\frac{\phi_1p^*(T_3)}{p-\phi_1p^*(T_3)}`, 'Saturación es φ = 1.'], [L`\omega_{sat}=\frac{\phi_1\omega_1+\phi_2\omega_2}{2}`, 'El tope lo fija la temperatura, no la media de los dos aires.']]) },
          { id: 'ex', pide: 'Exceso de agua sobre la saturación', s: L`\omega_3-\omega_{sat}`, u: 'g/kg', valor: ex, tolAbs: Math.max(0.08 * Math.abs(ex), 0.2), formula: L`\omega_3-\omega_{sat}(T_3)`, porque: 'Si es positivo, hay niebla.', pista: 'Pásalo a gramos por kilo de aire seco.', falsos: mal([[L`\omega_1-\omega_2`, 'Eso compara los dos aires, no la mezcla con su tope.'], [L`\omega_1-\omega_{sat}(T_3)`, 'Es la mezcla la que está a esa temperatura.']]), errores: tip([[1000 * (w1 - ws), 'La mezcla no tiene la humedad del aliento.']]) },
        ],
        cierre: L`$\omega_3>\omega_{sat}$: hay niebla aunque ninguno de los dos aires la tuviera. Al condensar se libera calor y la mezcla acaba algo más caliente, así que las gotas reales son menos que esos ${n(ex, 2)} g/kg. En la carta, la recta 1-2 pasa por encima de la curva de saturación. Es también el mecanismo de las estelas de los aviones.`,
      };
    },
  },
];

/* ───────────── LO QUE SE VE ANTES DE LA FÓRMULA (gancho, apuesta y ejemplo de cada concepto) ───────────── */
const intuicion = {
  'regla-fases': {
    gancho: 'Los macarrones hierven. Subes el fuego al máximo, el agua borbotea como loca y el termómetro sigue clavado en 100.',
    apuesta: '¿En qué se va ese fuego de más?',
    opciones: ['En fabricar vapor más deprisa', 'En calentar la olla, que sí pasa de 100', 'En nada: el termómetro ha llegado a su tope'],
    revela: 'Mientras haya agua y vapor juntos, la temperatura no la eliges tú: la pone la presión de la cocina. Tener las dos fases a la vez te quita un mando. Si se acaba el agua, lo recuperas, y entonces los macarrones se queman.',
    ejemplo: 'Vapor solo: eliges temperatura y presión, dos mandos. Agua hirviendo: uno. Hielo, agua y vapor a la vez: ninguno, solo pasa a 0,01 °C y 0,006 bar.',
    puente: 'Mandos que te quedan: sustancias distintas, más dos, menos las fases que conviven.',
    simbolos: [{ s: 'l', es: 'los mandos que puedes mover a tu gusto' }, { s: 'c', es: 'cuántas sustancias hay; el aire seco cuenta como una' }, { s: L`\varphi`, es: 'cuántas fases conviven' }],
  },
  'dos-gases': {
    gancho: 'Metes un trapo mojado en un tarro con manómetro y cierras la tapa. Al rato, sin haber calentado nada, la aguja ha subido un poco.',
    apuesta: '¿Quién empuja?',
    opciones: ['El agua que se ha hecho gas, sumada al aire de antes', 'El aire, que se ha apretado al humedecerse', 'Nadie: con la tapa cerrada es un fallo de la aguja'],
    revela: 'El aire del tarro sigue golpeando las paredes igual que antes. Lo nuevo son las moléculas que han saltado del trapo, y sus golpes se suman. Cada gas va a lo suyo, llenando el tarro entero, y la aguja solo sabe marcar el total.',
    ejemplo: 'A 20 °C el aire empujaba 1,000 bar. El agua del trapo llega a poner 0,023 y ahí se planta. La aguja: 1,023.',
    puente: 'Lo que marca la aguja es el empujón del aire más el del vapor.',
    simbolos: [{ s: 'p_a', es: 'lo que marcaría la aguja si sacaras el agua' }, { s: 'p_v', es: 'lo que marcaría si sacaras el aire' }],
  },
  'humedad-absoluta': {
    gancho: 'En el aire de un aula vacía flotan unos dos litros de agua. No se ven, no mojan y nadie los ha invitado.',
    apuesta: 'Enfrías el aula y parte de esa agua acaba en el suelo. ¿Qué es lo que seguro que sigue igual?',
    opciones: ['Los kilos de aire, sin contar el agua', 'Los litros que ocupa el aire', 'Los kilos de todo lo que flota'],
    revela: 'El aire encoge al enfriarse, así que los litros no valen. Y lo que flota ha perdido agua. Lo único que ni entra ni sale es el aire seco. Por eso toda la gente que trabaja con esto cuenta el agua por cada kilo de aire seco.',
    ejemplo: '240 kg de aire seco y 1,9 kg de agua: 8 gramos por kilo. Si caen 0,7 kg al suelo quedan 5 gramos por kilo, y los 240 siguen siendo 240.',
    puente: 'Agua partida por aire seco. Como los gases empujan según cuántas moléculas hay, basta con dividir los dos empujones y corregir porque el agua pesa menos.',
    simbolos: [{ s: L`\omega`, es: 'kilos de vapor por cada kilo de aire seco' }, { s: '0{,}622', es: 'lo que pesa una molécula de agua frente a una de aire: 18 entre 29' }, { s: 'p-p_v', es: 'el empujón que queda para el aire seco' }],
  },
  'humedad-relativa': {
    gancho: 'Enero, radiador a tope. Labios agrietados y chispazo al tocar el pomo. Y del cuarto no ha salido ni una gota de agua.',
    apuesta: '¿Por qué ahora el aire está seco?',
    opciones: ['Porque en caliente cabría mucha más agua, y hay la misma', 'Porque el radiador quema el vapor', 'Porque la humedad sube con el calor y se queda en el techo'],
    revela: 'El radiador no destruye agua. Lo que ha cambiado es el tope: el agua de tus labios se escapa mucho más deprisa a 20 grados que a 0, y en el aire hay muy poca para devolvértela. A tu piel no le importa cuánta agua hay, sino lo lejos que está del máximo.',
    ejemplo: 'Vaso de 6 lleno hasta 5: al 83 %. Pasas esos 5 a un vaso de 23: al 22 %. Ese es el salto del tope de 0 a 20 grados, en milésimas de bar.',
    puente: 'El vapor que hay, partido por el máximo que admite tu temperatura.',
    simbolos: [{ s: L`\phi`, es: 'cómo de lleno está el vaso, de 0 a 1' }, { s: 'p^*(T)', es: 'el tamaño del vaso, que crece deprisa con la temperatura' }],
  },
  'curva-saturacion': {
    gancho: 'Refugio a 4000 metros. Las lentejas llevan dos horas hirviendo a borbotones y siguen como perdigones.',
    apuesta: '¿Qué les pasa?',
    opciones: ['Que allí el agua hierve a bastante menos de 100 grados', 'Que con poco oxígeno el fuego calienta menos el agua', 'Que hierve demasiado fuerte y no les da tiempo a ablandarse'],
    revela: 'Hervir es que el vapor empuje tanto como el aire de fuera. Arriba el aire empuja poco, así que a 87 grados ya está. Por mucho fuego que pongas no pasa de ahí, y a 87 las lentejas tardan una eternidad.',
    ejemplo: 'El empujón del agua casi se dobla cada diez grados: 0,023 bar a 20 °C, 0,042 a 30 °C, 0,074 a 40 °C. A 100 llega a 1.',
    puente: 'Una curva que dice, para cada temperatura, hasta dónde puede empujar el vapor de agua. Crece así de deprisa porque lleva una exponencial dentro.',
    simbolos: [{ s: 'p^*', es: 'el máximo empujón del vapor a esa temperatura' }, { s: 'B', es: 'lo que cuesta evaporar un kilo, medido en grados' }],
  },
  rocio: {
    gancho: 'Sacas una lata de la nevera y la dejas en la mesa. A los tres minutos está chorreando por fuera. La lata está cerrada.',
    apuesta: '¿De dónde sale esa agua?',
    opciones: ['Del aire de la cocina', 'Del refresco, que rezuma por el aluminio', 'De la nevera: la traía en forma de escarcha'],
    revela: 'Pésala: pesa más que antes. El aire que roza la lata se enfría, su tope de agua baja y lo que sobra se queda pegado. En invierno, con el aire seco, la misma lata casi no suda.',
    ejemplo: 'Cocina a 25 °C con el vapor a medias: empuja 0,016 bar. El tope vale eso a 14 °C. Una lata a 5 suda; una botella a 16, no.',
    puente: 'Baja la temperatura hasta que el tope sea justo el vapor que ya tenías. Ahí sale la primera gota.',
    simbolos: [{ s: 'T_D', es: 'la temperatura de la primera gota' }, { s: 'p_v', es: 'el vapor que hay, que no cambia mientras enfrías' }],
  },
  densidad: {
    gancho: 'Un día de bochorno el aire parece una manta mojada. El piloto mira el parte y pide más pista de lo normal.',
    apuesta: 'Puesto en una báscula, ¿cómo es ese aire húmedo?',
    opciones: ['Más ligero que el seco', 'Más pesado: lleva agua dentro', 'Igual: el vapor no llega a pesar'],
    revela: 'En un metro cúbico, a igual temperatura y presión, caben siempre las mismas moléculas. Cada una de agua ha echado a una de aire, y la de agua pesa bastante menos. La sensación de manta es tu sudor, que no se evapora.',
    ejemplo: 'Cien moléculas de aire seco pesan 2900. Cambia tres por agua: 97 × 29 + 3 × 18 = 2867. Un 1 % menos.',
    puente: 'Lo que pesa el conjunto arriba, las moléculas que hay abajo. Al echar agua, lo de abajo crece más.',
    simbolos: [{ s: L`\rho_a`, es: 'lo que pesaría ese metro cúbico si fuera todo aire seco' }, { s: L`\tilde\omega`, es: 'moléculas de agua por cada una de aire' }],
  },
  entalpia: {
    gancho: 'En la sauna seca aguantas un rato a 90 grados. En el baño turco, a 45 y lleno de vapor, a los diez minutos pides la puerta.',
    apuesta: '¿Qué trae ese vapor que el termómetro no enseña?',
    opciones: ['La energía que costó evaporarlo, y te la suelta en la piel', 'Más temperatura de la que marca la sala', 'Moléculas más pesadas que golpean más fuerte'],
    revela: 'Para hacer vapor hubo que meterle muchísima energía al agua, y la lleva guardada. Cuando toca tu piel, más fría, vuelve a ser agua y la devuelve entera. El termómetro solo cuenta lo caliente, no lo guardado.',
    ejemplo: 'Por kilo de aire: sauna a 90 con 10 g de agua, unos 117 kJ. Baño turco a 45 saturado, 65 g de agua: unos 214.',
    puente: 'Lo que lleva el aire por estar caliente, más lo que lleva el agua por ser vapor.',
    simbolos: [{ s: '2501', es: 'kJ que cuesta evaporar un kilo de agua a 0 °C' }, { s: '1{,}005\\,t', es: 'lo que cuesta calentar el aire seco hasta t grados' }],
  },
  poynting: {
    gancho: 'Una botella de buceo a 300 bar con un dedo de agua en el fondo. Cada centímetro cuadrado de esa agua aguanta 300 kilos encima.',
    apuesta: 'Con ese peso, ¿qué le pasa a su vapor?',
    opciones: ['Que hay algo más que sin aire', 'Que hay muchísimo menos: el aire lo aplasta', 'Que desaparece: así no se puede evaporar nada'],
    revela: 'El aire aprieta al líquido, no al vapor, que va por libre entre las moléculas de aire. Y un líquido apretado tiene más ganas de soltar moléculas, como un bote de kétchup. El efecto es pequeñísimo hasta que hablas de cientos de bares.',
    ejemplo: 'A 25 °C el vapor se planta en 0,0317 bar. Con 1 bar de aire encima, en 0,0317 y pico: siete partes en diez mil. Con 300, en unos 0,039.',
    puente: 'Lo que cuesta apretar el líquido, comparado con la energía térmica del vapor, y todo dentro de una exponencial.',
    simbolos: [{ s: 'v_l', es: 'lo que ocupa un kilo de agua líquida: un litro' }, { s: 'R_vT', es: 'la energía térmica de un kilo de vapor' }],
  },
  'saturacion-adiabatica': {
    gancho: 'En el desierto cuelgan una tela mojada delante de la tienda. Por un lado entra aire a 40 grados y por el otro sale a 22. No hay hielo ni enchufe.',
    apuesta: '¿Quién ha pagado el frío?',
    opciones: ['El propio aire, evaporando el agua de la tela', 'El agua, que estaba más fría', 'El viento, que al frenarse en la tela se enfría'],
    revela: 'Con agua a la misma temperatura que sale el aire también funciona, así que no es eso. Evaporar cuesta energía y el único que la tiene a mano es el aire. Se enfría hasta que ya no admite más agua. Lo que baja delata lo seco que venía.',
    ejemplo: 'Evaporar 4 gramos cuesta unos 10 kJ. Enfriar un kilo de aire un grado da 1 kJ. Pues baja 10 grados.',
    puente: 'Los grados que pierde el aire pagan los gramos que gana. Si mides los grados, despejas los gramos que traía.',
    simbolos: [{ s: 'T_{sa}', es: 'la temperatura a la que sale, ya lleno de agua' }, { s: L`\omega'`, es: 'el agua con la que sale' }, { s: L`\omega`, es: 'la que traía, que es lo que quieres saber' }],
  },
  'bulbo-humedo': {
    gancho: 'Sales del mar a pleno sol, 30 grados y algo de brisa. Tiritas. Te secas con la toalla y se acabó.',
    apuesta: '¿Qué te estaba enfriando?',
    opciones: ['El agua, que se llevaba tu calor al evaporarse', 'El mar, que te había enfriado por dentro', 'La brisa, que viene más fría que el aire'],
    revela: 'Si fuera el mar, seguirías tiritando seco. Y la brisa está a 30, como todo. Un termómetro con un calcetín mojado hace lo mismo que tú: baja. Baja mucho si el aire es seco y nada si está lleno de agua. Tienes un medidor de humedad por el precio de un calcetín.',
    ejemplo: 'Seco 30, mojado 30: aire al 100 %. Mojado 20: al 40 %. Mojado 15: al 17 %.',
    puente: 'La temperatura del calcetín cae siempre entre la de la primera gota y la del aire.',
    simbolos: [{ s: 'T_h', es: 'lo que marca el termómetro del calcetín' }, { s: 'T_D', es: 'la de la primera gota' }],
  },
  carta: {
    gancho: 'Una técnica abre un plano lleno de rayas cruzadas, apoya un dedo y te recita ocho datos del aire de tu salón.',
    apuesta: '¿Cuántas cosas ha tenido que medir antes?',
    opciones: ['Dos', 'Las ocho', 'Una'],
    revela: 'A una presión dada, el aire húmedo solo tiene dos mandos. Con dos medidas que no digan lo mismo queda un único punto en el plano, y todo lo demás son rayas que pasan por él. Es un mapa: dos coordenadas y sabes en qué calle estás.',
    ejemplo: '30 grados y al 40 %. El dedo cae en un punto: 10,6 gramos de agua por kilo, primera gota a 14,9 y termómetro mojado a 20,1.',
    puente: 'Cada curva del mapa es la fórmula de la humedad dibujada para un nivel de lleno fijo.',
    simbolos: [{ s: 'T', es: 'hacia la derecha, más caliente' }, { s: L`\omega`, es: 'hacia arriba, más agua' }, { s: L`\phi=1`, es: 'el borde curvo de la izquierda: pasado ese borde, gotas' }],
  },
  'leer-carta': {
    gancho: 'Entras de la calle en una cafetería en enero y las gafas se te quedan blancas. A quien lleva lentillas no le pasa nada.',
    apuesta: '¿Qué dos cosas predicen si se te van a empañar?',
    opciones: ['Lo frías que están las gafas y a qué temperatura gotea ese aire', 'La humedad de la calle y la de la cafetería', 'La temperatura de la calle y la de la cafetería'],
    revela: 'La calle solo importa porque ha enfriado el cristal. Las lentillas están a la temperatura del ojo, muy por encima de la primera gota. En el mapa se ve de un vistazo: desde el punto de la cafetería, en horizontal hasta el borde curvo.',
    ejemplo: 'Cafetería a 22 grados y al 50 %: la primera gota sale a 11. Gafas a 5, blancas. Ojo a 34, tan tranquilo.',
    puente: 'En horizontal no cambia el agua. En diagonal, la evaporas tú. Son dos temperaturas distintas y salen siempre en el mismo orden.',
    simbolos: [{ s: 'T_D', es: 'borde curvo yendo en horizontal' }, { s: 'T_h', es: 'borde curvo yendo en diagonal' }],
  },
  procesos: {
    gancho: 'Parabrisas empañado en enero. Pones la calefacción y además el aire acondicionado. Se limpia en segundos.',
    apuesta: '¿Qué pinta el frío ahí dentro?',
    opciones: ['Le saca el agua al aire antes de calentarlo', 'Enfría el cristal para que no se empañe', 'Nada: limpia el ventilador, que va más fuerte'],
    revela: 'Un cristal más frío se empañaría más. Lo que pasa es que el aire roza primero un tubo helado, allí suelta el agua (el charquito de debajo del coche) y después se calienta. Al parabrisas le llega aire caliente y sediento.',
    ejemplo: 'Aire con 9 gramos de agua por kilo. Roza un tubo a 5 grados y sale con 5,4. Lo calientas a 30 y queda al 20 %.',
    puente: 'Para acabar con cierta agua, enfría hasta la temperatura a la que esa agua gotea. Luego calienta.',
    simbolos: [{ s: 'T_2', es: 'la temperatura del aire al salir del tubo frío' }, { s: L`\omega_3`, es: 'el agua con la que quieres acabar' }],
  },
  balances: {
    gancho: 'En enero tu aliento echa humo. En julio soplas igual y no sale nada.',
    apuesta: 'Ni tu boca ni la calle tenían una nube. ¿De dónde sale?',
    opciones: ['De juntarlos: la mezcla no puede con tanta agua', 'De tu boca: sale ya hecha gotitas', 'De la calle: el aire frío trae niebla que no se ve'],
    revela: 'Al mezclarse, la temperatura cae a medio camino y el agua también, pero el tope cae mucho más que a la mitad. Sobra agua. En julio la calle está caliente, el tope apenas baja y no sobra nada. Las estelas de los aviones son el mismo truco.',
    ejemplo: 'Una parte a 34 °C con 33 gramos y cuatro a 0 °C con 3: quedan 9 gramos a unos 7 grados. Ahí solo caben 6. Tres hacen nube.',
    puente: 'Cada corriente pesa según los kilos de aire seco que trae. Con ese peso haces la media del agua y la de la energía.',
    simbolos: [{ s: L`\dot m_a`, es: 'los kilos de aire seco que pasan cada segundo' }, { s: 'v', es: 'los metros cúbicos que ocupa cada uno de esos kilos' }],
  },
  presion: {
    gancho: 'El compresor de un taller traga aire normal y corriente. Por la tarde abren la llave de abajo del depósito y sale un chorro de agua.',
    apuesta: '¿De dónde ha salido?',
    opciones: ['Del aire: al apretarlo ha sobrado agua', 'De una fuga del agua que enfría el motor', 'De la lluvia que entró por la toma'],
    revela: 'Apretar ocho veces el aire multiplica por ocho el empujón de su vapor. Pero el tope no se entera de la presión, solo de la temperatura, y sigue donde estaba. Lo que se pasa del tope cae. Al revés también: con menos presión hay sitio de sobra.',
    ejemplo: 'El vapor empuja 0,014 bar. A 8 bar querría empujar 0,11. A 25 °C el tope es 0,032. Casi tres cuartas partes acaban en el fondo.',
    puente: 'El tope lo pone la temperatura; la presión decide con cuánto aire se reparte ese vapor.',
    simbolos: [{ s: 'p', es: 'la presión de todo junto: la del sitio donde estás' }, { s: 'p^*(T)', es: 'el tope, que solo mira el termómetro' }],
  },
};

const enVozAlta = {
  'regla-fases': ['Mandos más fases es igual a sustancias más dos.'],
  'dos-gases': ['La aguja marca lo del aire más lo del agua.', 'Cada gas llena todo el sitio con su propio empujón y su propia constante.'],
  'humedad-absoluta': ['El empujón del agua entre el del aire seco, rebajado porque el agua pesa menos.', 'Lo mismo contando moléculas: sin rebaja.', 'Si sabes los gramos de agua por kilo, sabes cuánto empuja el vapor.'],
  'humedad-relativa': ['El vapor que hay, partido por el que cabría.', 'Lo lleno que está, entre cuántas veces cabe el tope en la presión menos ese mismo lleno.', 'Pasas de gramos a empujón y lo comparas con el tope.'],
  'curva-saturacion': ['El tope crece como una exponencial: con kelvin y logaritmo natural sale en bar.', 'El mismo tope ajustado mejor: grados normales, potencia de diez y paso de milímetros de mercurio a bar.'],
  rocio: ['La primera gota sale donde el tope iguala al vapor que tienes.', 'La temperatura del aire, dividida por algo mayor que uno que crece cuanto más seco está.'],
  densidad: ['Lo del aire seco, por el peso que añade el agua, entre el sitio que ocupa.', 'Los metros cúbicos que necesita un kilo de aire seco con su propio empujón.'],
  entalpia: ['Lo que cuesta calentar el aire, más el agua por lo que costó evaporarla y calentarla.', 'La del vapor lleno, más un extra por estar más suelto.'],
  poynting: ['El tope sube según lo que cuesta apretar el líquido.'],
  'saturacion-adiabatica': ['El agua que se lleva a la salida, menos la que ha pagado el aire con sus grados, repartido entre lo que cuesta evaporar.'],
  'bulbo-humedo': ['Primera gota, calcetín mojado, aire: siempre en ese orden.'],
  carta: ['Para un lleno fijo, cuánta agua hay a cada temperatura.'],
  'leer-carta': ['Primero la gota, después el calcetín y luego el aire. Si no, has leído al revés.'],
  procesos: ['El tubo frío va a la temperatura a la que gotea el aire que quieres conseguir.', 'Al calentar después, el agua no cambia.'],
  balances: ['Los metros cúbicos que pasan, entre los que ocupa cada kilo.', 'El agua de la mezcla es la media, y pesa más quien trae más aire seco.', 'La energía, con la misma media.'],
  presion: ['El vapor es el mismo; lo que cambia es el aire seco con el que lo comparas.'],
};

/* ───────────── POR QUÉ TOCA CADA PASO DE LAS DEMOSTRACIONES ───────────── */
const ideas = {
  'der-fases': ['Apunta todos los mandos que tendría un sistema sin ninguna atadura: temperatura, presión y la receta de cada fase.', 'Si el vapor es 30 % alcohol, el agua es el 70 sin preguntarle a nadie. Una atadura por fase.', 'Una sustancia deja de mudarse cuando está igual de a gusto en todas partes. Tres sitios iguales son dos signos igual.', 'Mandos menos ataduras. Lo que quede es lo que puedes elegir.'],
  'der-omega': ['Pesar un gas es fácil si sabes cuánto empuja, qué sitio tiene y a qué temperatura está. Aquí hay dos y comparten sitio.', 'Uno entre otro y se cae todo lo que comparten.', 'Una molécula de agua pesa 18 y una de aire 29. El 0,622 no hay que creérselo: es una división.', 'Nadie mide el empujón del aire seco. Mides el total y descuentas el del agua.', 'En moléculas no hace falta corregir el peso. Por eso esta es más limpia.', 'La vas a necesitar al revés: te dirán los gramos y querrás el empujón.'],
  'der-molar-2024': ['Dos palabras y dos cocientes. Todo lo demás es cambiar una cosa por otra.', 'Mismo sitio y misma temperatura: doble de moléculas, doble de golpes.', 'El vapor es una parte del tope. Donde pone vapor escribes esa parte, y sale en dos sitios.', 'Divides arriba y abajo por lo mismo y queda la versión que se escribe en una línea.'],
  'der-phi-omega': ['Una habla de gramos y la otra de lo lleno que está. Hay que buscar qué tienen en común.', 'Lo común es el empujón del vapor. Se saca de la primera.', 'Y se mete en la segunda.', 'Que en el aire haya 9 gramos no dice si está seco: a 13 grados gotea y a 35 raspa. Falta saber dónde está.'],
  'der-august': ['Agua y vapor empatados. Si calientas un pelo, la presión tiene que subir lo justo para que sigan empatados.', 'Un litro de agua hace más de mil de vapor: el litro ni se nota.', 'Cada cosa a su lado de la mesa para poder sumar.', 'Se suma suponiendo que evaporar cuesta siempre lo mismo. No es exacto, pero casi.'],
  'der-rocio': ['Mientras enfrías, el vapor no se mueve. Lo que baja es el tope, hasta tocarlo.', 'Los logaritmos convierten un producto en una suma, y así se deja despejar.', 'La constante grande está en los dos lados y se va. Queda poca cosa.', 'Le das la vuelta. Con el aire lleno, el logaritmo es cero y la gota sale ya.'],
  'der-densidad': ['Coge un kilo de aire seco y súmale su agua. Eso pesa.', 'Ahora cuenta moléculas en vez de kilos.', 'El sitio que ocupa un gas depende de cuántas moléculas hay, no de cuánto pesan.', 'Peso entre sitio, y separas lo que ya sabías del aire seco.', 'El trozo de la izquierda es aire seco a la presión de todos. Ya tiene nombre.', 'Con un 1 % de agua en peso, en moléculas es un 1,6 %. Lo de abajo gana.'],
  'der-volumen': ['Mira solo el aire seco, que es quien no cambia, con su propio empujón.', 'Repartes el sitio entre sus kilos. Es lo que pone en las rayas empinadas del mapa.', 'Si preguntas por lo que pesa el conjunto, hay que añadir el agua que viaja con ese kilo.'],
  'der-entalpia': ['Dos mochilas: la del aire y la del agua que lo acompaña.', 'Desde cero grados, un kJ por cada grado. Fácil de recordar.', 'El agua pagó primero la entrada, evaporarse, y después los grados.', 'Se juntan las dos mochilas, la del agua según cuánta haya.', 'El vapor suelto tiene más sitio para él que el apretado, y eso es más desorden.'],
  'der-poynting': ['Aprietas un poco más con aire. El líquido lo nota entero; el vapor, solo si cambia su propia parte.', 'El vapor va tan suelto que la regla sencilla le va perfecta.', 'Se empieza donde no hay aire, que es donde sabes el tope.', 'Le quitas el logaritmo.', 'Antes de despreciar algo hay que mirar cuánto vale. Siete partes en diez mil: fuera.'],
  'der-saturacion-adiabatica': ['El aire sale con más agua de la que traía. La diferencia es lo que hay que reponer en la bandeja.', 'Sale lleno. De esa parte lo sabes todo con un termómetro.', 'Nadie calienta ni empuja: lo que entra es lo que sale. Entran tres cosas, sale una.', 'La incógnita está en dos sitios. Se junta.', 'Lo que trae cada kilo al evaporarse, menos lo que el aire ha pagado en grados.'],
  'der-mezcla-corrientes': ['El agua de una y la de la otra acaban en el mismo tubo. Repartidas entre todo el aire.', 'Con la energía, igual. La temperatura no se promedia; la energía sí.', 'Ya sabes la energía y el agua. A la energía le quitas lo guardado en el vapor y lo que queda son grados.', 'Una media siempre cae en la línea que une las dos cosas que promedias.', 'Como en un balancín: el punto se va hacia quien pesa más.'],
  'der-condensada': ['Te dan kilos de aire con su agua dentro. Separa.', 'Antes de contar gotas, mira si las hay. El vapor contra el tope del final.', 'O se queda con lo que tenía, o con lo que cabe: lo que sea menos.', 'Lo que tenía menos lo que le queda. Con el paso anterior bien hecho, jamás sale negativo.'],
  'der-presion': ['El tope no sabe a qué altura estás. Solo mira el termómetro.', 'Aprietas un poco y miras qué hace el agua por kilo.', 'El mismo vapor repartido entre menos aire toca a más.', 'Buscas la presión en la condición de la gota y no está. Pues no influye.'],
};

/* ───────────── LA MÁQUINA DE CADA PROBLEMA ───────────── */
const S = (s, v, u, nn, con, en) => ({ s, v, u, n: nn, mide: { con, en } });
const fin = (mando, corto, largo, bien) => ({ mando, corto, largo, bien });
const maquinas = {
  'humedad-rocio': {
    sit: { T: ['termometro', 'la entrada del túnel'], p: ['manometro', 'la pared del túnel'], [L`\phi`]: ['higrometro', 'la entrada del túnel'] },
    vivo: () => ({ historia: 'Un túnel de viento con un espejo refrigerado al fondo y una cámara apuntándole. La cámara tiene que pillar el instante en que aparece el primer velo.',
      sobran: [S('c', 14, 'm/s', 'Velocidad del aire', 'anemometro', 'el centro del túnel'), S('d', 60, 'mm', 'Diámetro del espejo', 'regla', 'el marco del espejo')],
      desenlace: fin('la rueda de frío del espejo', 'El espejo se queda opaco de golpe y empieza a chorrear. La cámara solo ve blanco.', 'El espejo sigue limpio y la cámara se graba a sí misma.', 'Un velo gris crece desde el centro, tan fino que se borra al respirar.') }),
    pasos: {
      psat: ['¿Cuánta agua cabría como mucho en este aire?', 'El tope a tu temperatura, sacado de la curva que viene en la chapa.', 'Todo se compara con el tope, así que se empieza por él. A 20 grados son 0,023 bar; si te sale 20 o 0,00002, has cambiado una unidad.'],
      pv: ['¿Y cuánta hay?', 'Lo lleno que está, por el tope.', 'Un vaso de 30 al 80 % lleva 24. El higrómetro te da el porcentaje; el vaso ya lo tienes.'],
      w: ['¿Cuántos kilos de agua son por cada kilo de aire?', 'El empujón del agua entre el del aire seco, por 0,622.', 'Los empujones cuentan moléculas y tú quieres kilos. La de agua pesa 18 y la de aire 29.'],
      Td: ['¿A cuántos grados se empaña?', 'La temperatura a la que el tope vale justo el vapor que hay.', 'Recorres la curva al revés: antes ibas de grados a tope y ahora del vapor a los grados.'],
    },
  },
  'enfriar-condensar': {
    sit: { m: ['balanza', 'la cámara, con el aire dentro'], T_1: ['termometro', 'la cámara antes de enfriar'], [L`\phi_1`]: ['higrometro', 'la cámara antes de enfriar'], p: ['manometro', 'la tapa flotante'], T_2: ['termometro', 'el serpentín'] },
    vivo: () => ({ historia: 'Una cámara de fruta que gotea sobre las cajas cada vez que enfría. Hay que ponerle debajo una bandeja a medida, y el hueco es ridículo.',
      sobran: [S('L', 2.4, 'm', 'Longitud del serpentín', 'regla', 'el techo de la cámara'), S('P', 350, 'W', 'Potencia del ventilador', 'vatimetro', 'el cable del ventilador')],
      desenlace: fin('el borde de la bandeja', 'Rebosa. Ploc, ploc, y las fresas flotando.', 'La bandeja es tan honda que roza el ventilador y suena como una carraca.', 'La última gota deja el agua curvada justo en el borde. No cae.') }),
    pasos: {
      pv1: ['¿Cuánto vapor hay antes de enfriar?', 'Lo lleno que está, por el tope de esa temperatura.', 'Ese vapor va a seguir ahí hasta la primera gota. Es lo que vas a perseguir.'],
      w1: ['¿Cuánta agua carga cada kilo de aire?', 'El empujón del agua entre el del aire seco, por 0,622.', 'La bandeja va a recoger la diferencia entre lo que carga ahora y lo que cargue luego.'],
      Td: ['¿A partir de cuándo gotea?', 'Donde el tope baja hasta el vapor que hay.', 'Si el serpentín no llega a esa temperatura, no hay bandeja que valga. Se mira antes de seguir.'],
      w2: ['¿Cuánta le queda cuando ya está frío?', 'Aire lleno a la temperatura final.', 'Ha estado soltando gotas, así que lleva justo lo que cabe. Ni más ni menos.'],
      ma: ['De lo que marca la báscula, ¿cuánto es solo aire?', 'Lo pesado entre uno más el agua que carga.', 'Si cada kilo de aire lleva 11 gramos, lo que pesas es 1,011 por kilo. Hay que quitárselos.'],
      agua: ['¿Cuánto cae en la bandeja?', 'Los kilos de aire por lo que ha perdido cada uno.', 'Tenía 11 gramos y le quedan 5: han caído 6. Es un sorbo, no un cubo.'],
    },
  },
  'sin-gotas': {
    sit: { m: ['balanza', 'el cilindro'], T_1: ['termometro', 'el cilindro templado'], [L`\phi_1`]: ['higrometro', 'el cilindro templado'], T_2: ['termometro', 'el baño frío'], p: ['manometro', 'el pistón'] },
    vivo: () => ({ historia: 'Una tubería de aire para instrumentos va a cruzar una cámara fría. Hay quien quiere ponerle una purga y quien dice que no va a soltar ni una gota. Hay una purga con contador y una apuesta encima de la mesa.',
      sobran: [S('D', 25, 'mm', 'Diámetro de la tubería', 'regla', 'la boca de la tubería'), S('P', 90, 'W', 'Consumo de la cámara', 'vatimetro', 'el cable de la cámara')],
      desenlace: fin('los gramos de la purga', 'Queda agua dentro: la aguja del instrumento tirita y se atasca.', 'La purga se abre sin agua que echar. Silba y se te va el aire.', 'La purga hace lo suyo, el cristal del tubo está seco y alguien paga la apuesta.') }),
    pasos: {
      pv1: ['¿Cuánto vapor lleva el aire?', 'Lo lleno que está, por el tope de esa temperatura.', 'Es lo que hay que enfrentar al tope de la cámara fría.'],
      umbral: ['¿Lo lleno que tendría que venir para que gotease?', 'El tope del frío entre el tope de antes.', 'Pasas el agua de un vaso grande a uno pequeño. Si el pequeño es la tercera parte, rebosa si el grande venía a más de un tercio.'],
      wf: ['¿Con cuánta agua sale?', 'Con la que traía o con la que cabe: la menor de las dos.', 'Si no llega a gotear, sale con toda la que traía. Dar por hecho que sale lleno es inventarse agua.'],
      phi2: ['¿Cómo de lleno sale?', 'El vapor que hay entre el tope del frío, y como mucho uno.', 'El vaso ha encogido con la misma agua dentro: el nivel sube seguro.'],
      agua: ['Entonces, ¿cuántos gramos se purgan?', 'Lo que ha perdido cada kilo de aire por los kilos que hay.', 'A veces la respuesta es un número muy aburrido y es la buena.'],
    },
  },
  'mezclar-corrientes': {
    sit: { [L`\dot V_1`]: ['caudalimetro', 'el conducto de la calle'], T_1: ['termometro', 'el conducto de la calle'], [L`\omega_1`]: ['higrometro', 'el conducto de la calle'], v_1: ['placa', 'el mapa de la sala de máquinas, punto de la calle'], h_1: ['placa', 'el mapa de la sala de máquinas, punto de la calle'], [L`\dot V_2`]: ['caudalimetro', 'el retorno de la sala'], T_2: ['termometro', 'el retorno de la sala'], [L`\omega_2`]: ['higrometro', 'el retorno de la sala'], v_2: ['placa', 'el mapa de la sala de máquinas, punto del retorno'], h_2: ['placa', 'el mapa de la sala de máquinas, punto del retorno'] },
    vivo: () => ({ historia: 'Un teatro mezcla aire helado de la calle con el que vuelve del patio de butacas. La caldera y la enfriadora se pelean porque nadie ha puesto bien la temperatura a la que sale la mezcla.',
      sobran: [S('S', 0.8, 'm²', 'Sección del conducto', 'regla', 'la caja de mezcla'), S('P', 5.5, 'kW', 'Potencia del ventilador', 'vatimetro', 'el cuadro eléctrico')],
      desenlace: fin('la rueda del termostato de la caja', 'Arranca la enfriadora y en la fila cinco se ponen el abrigo.', 'Salta la caldera y el tenor empieza a sudar.', 'No arranca ninguna de las dos. Se oye el telón.') }),
    pasos: {
      ma1: ['De la calle, ¿cuántos kilos de aire entran por segundo?', 'Los metros cúbicos que pasan entre los que ocupa cada kilo.', 'Los metros cúbicos engañan: el aire frío va más apretado. Se cuenta en kilos o no cuadra nada.'],
      ma2: ['¿Y de la sala?', 'Lo mismo, con lo que ocupa allí cada kilo.', 'Está más caliente, ocupa más. El mismo metro cúbico trae menos aire.'],
      w3: ['Juntas, ¿cuánta agua llevan por kilo?', 'La media, pesando más quien trae más aire.', 'Un kilo con 2 gramos y tres con 9 hacen cuatro kilos con 29: siete y pico cada uno.'],
      h3: ['¿Y cuánta energía?', 'La misma media con la energía.', 'La caja no calienta ni enfría. Lo que traen es lo que sale.'],
      t3: ['¿Qué marca el termómetro al salir?', 'La energía menos lo guardado en el vapor, entre lo que cuesta un grado.', 'Parte de esa energía va escondida en el agua y no calienta. Se aparta y con el resto salen los grados.'],
    },
  },
  'bulbo-humedo': {
    sit: { T: ['termometro', 'el aula'], T_h: ['termometro', 'el calcetín mojado'], p: ['manometro', 'la pared del aula'] },
    vivo: () => ({ historia: 'Van a pasar una tubería de agua fría por el techo de un aula, justo encima de los exámenes. Para saber si goteará hay dos termómetros y un calcetín.',
      sobran: [S('V', 210, 'm³', 'Volumen del aula', 'regla', 'el suelo y la pared'), S('c', 3, 'm/s', 'Aire del ventilador', 'anemometro', 'delante del calcetín')],
      desenlace: fin('la válvula de mezcla del agua fría', 'La tubería se perla y cae la primera gota sobre un examen de Termodinámica.', 'La tubería no gotea, pero tampoco enfría. Treinta personas abanicándose.', 'La tubería se queda mate, sin una gota, tan fría como puede estar.') }),
    pasos: {
      wsat: ['Pegado al calcetín, ¿cuánta agua lleva el aire?', 'Aire lleno a la temperatura del calcetín.', 'Ahí al lado el aire está saturado. Es el único sitio donde lo sabes todo.'],
      w: ['¿Y el del aula?', 'La del calcetín menos la que el aire ha pagado enfriándose.', 'Cada diez grados que baja son 10 kJ, y cada gramo cuesta 2,5. O sea, por cada diez grados, unos 4 gramos menos que en el calcetín.'],
      pv: ['¿Cuánto empuja ese vapor?', 'La fórmula de los gramos leída al revés.', 'Para comparar con el tope necesitas empujones, no gramos.'],
      phi: ['¿Cómo de lleno está el aula?', 'El vapor entre el tope a la temperatura del aula.', 'Cuidado con qué termómetro miras: el aula está a la del seco.'],
      Td: ['¿A qué temperatura gotea la tubería?', 'Donde el tope vale ese vapor.', 'Tiene que salir por debajo del calcetín. Si no, da marcha atrás.'],
    },
  },
  'humedad-molar': {
    sit: { T: ['termometro', 'la toma de muestra'], p: ['manometro', 'la toma de muestra'], [L`\phi`]: ['higrometro', 'la toma de muestra'] },
    vivo: () => ({ historia: 'Un analizador que cuenta moléculas una a una y pita si hay más agua de la cuenta. Acaba de llegar de fábrica sin ajustar y no se calla.',
      sobran: [S(L`\dot V`, 0.5, 'L/min', 'Caudal de muestra', 'caudalimetro', 'el tubito de entrada'), S('P', 45, 'W', 'Consumo', 'vatimetro', 'el enchufe del analizador')],
      desenlace: fin('la aguja de referencia del analizador', 'Pita sin parar. Alguien le tira una chaqueta encima.', 'No pita ni metiendo un trapo mojado en la toma.', 'Se calla. Le echas el aliento y da un pitido corto.') }),
    pasos: {
      pv: ['¿Cuánto empuja el agua en la muestra?', 'Lo lleno que está, por el tope.', 'El higrómetro da un porcentaje y el analizador cuenta golpes. Hay que pasar a golpes.'],
      wm: ['¿Cuántas de agua por cada una de aire?', 'El empujón del agua entre el del aire seco.', 'Tantas moléculas, tantos golpes. Si de 100 golpes 2 son de agua, son 2 por cada 98.'],
      w: ['¿Y si alguien lo quiere en kilos?', 'Lo mismo por 0,622.', 'Cambias moléculas por kilos y las de agua pesan menos: baja.'],
      xv: ['¿Y de cada cien que cuenta el aparato?', 'Las de agua entre todas.', 'El aparato no separa: cuenta todo lo que pasa. 2 de cada 100 no es lo mismo que 2 por cada 98.'],
    },
  },
  'cabina-avion': {
    sit: { T: ['termometro', 'el pasillo'], [L`\phi`]: ['higrometro', 'el pasillo'], p_0: ['manometro', 'la puerta, en tierra'], p_c: ['manometro', 'la cabina, en crucero'] },
    vivo: () => ({ historia: 'El humidificador de un avión arranca cuando el vapor de la cabina baja de cierto punto. En tierra iba bien. En crucero, o gotea sobre la fila 12 o todo el mundo tiene la garganta de lija.',
      sobran: [S('z', 10600, 'm', 'Altitud de vuelo', 'placa', 'la pantalla del asiento'), S('N', 186, '-', 'Asientos', 'placa', 'la puerta delantera')],
      desenlace: fin('el umbral del humidificador', 'No arranca nunca. Se oyen toses desde la cabina de mando.', 'No para nunca. La ventanilla se llena de escarcha por dentro.', 'Un soplido corto cada tanto. Nadie pide agua.') }),
    pasos: {
      pv: ['¿Cuánto empuja el vapor?', 'Lo lleno que está, por el tope de esa temperatura.', 'El tope solo mira el termómetro. Da igual que estés en la playa o a diez mil metros.'],
      w0: ['En tierra, ¿cuánta agua carga cada kilo de aire?', 'El empujón del agua entre el del aire seco, por 0,622.', 'Es la foto antes de despegar.'],
      wc: ['¿Y arriba, igual de lleno?', 'El mismo vapor entre menos aire.', 'Los mismos dos litros de agua repartidos entre menos kilos de aire: toca a más.'],
      Td: ['¿A qué temperatura gotea el fuselaje?', 'Donde el tope vale ese vapor.', 'Mismo vapor, misma gota. La presión no aparece por ningún lado.'],
      pvE: ['¿Y si solo hubieras dejado escapar aire desde tierra?', 'El vapor de antes, rebajado como la presión.', 'Ahora no eliges lo lleno que está: es el mismo aire, más suelto. Todo empuja menos, el agua también.'],
    },
  },
  'secar-y-recalentar': {
    sit: { [L`\dot V`]: ['caudalimetro', 'la toma de la azotea'], T_1: ['termometro', 'la azotea'], [L`\phi_1`]: ['higrometro', 'la azotea'], T_3: ['placa', 'el cartel de la sala: temperatura pedida'], [L`\phi_3`]: ['placa', 'el cartel de la sala: humedad pedida'], p: ['manometro', 'la azotea'] },
    vivo: () => ({ historia: 'Un museo tiene un violín que se abre si el aire se seca y cría moho si se humedece. Le llega aire de la azotea en pleno agosto. Hay un tubo frío, una resistencia y muy poco margen.',
      sobran: [S('H', 4.2, 'm', 'Altura de la sala', 'regla', 'la pared de la sala'), S(L`\rho_l`, 998, 'kg/m³', 'Densidad del agua de la bandeja', 'botella', 'la bandeja')],
      desenlace: fin('el mando de la resistencia', 'El aire sale fresco y casi lleno de agua. A la semana, una pelusa verde en el mástil.', 'Sale caliente y seco. Crac: una raja en la tapa.', 'Las dos agujas se quedan en su raya y el violín sigue afinado.') }),
    pasos: {
      w1: ['¿Cuánta agua trae el aire de la azotea?', 'El empujón del vapor entre el del aire seco, por 0,622.', 'Es lo que hay que recortar. Agosto trae el doble de lo que quiere el violín.'],
      ma: ['¿Cuántos kilos de aire seco pasan cada segundo?', 'Lo que empuja solo el aire, por los metros cúbicos, entre su constante y su temperatura.', 'Todo lo demás va por kilo. Un metro cúbico es poco más de un kilo.'],
      w3: ['¿Con cuánta agua hay que dejarlo?', 'La que hay en el aire que pide el cartel.', 'Se empieza por el final. La resistencia no quita agua, así que el tubo frío la tiene que dejar ya en su punto.'],
      T2: ['¿A cuánto hay que poner el tubo?', 'A la temperatura a la que gotea el aire que quieres.', 'Si gotea a 11, al salir de un tubo a 11 lleva exactamente esa agua.'],
      agua: ['¿Cada cuánto hay que vaciar el cubo?', 'Kilos de aire por lo que pierde cada uno, y por una hora.', 'Unos gramos por kilo parecen nada. En una hora pasan toneladas de aire.'],
      Qf: ['¿Cuánto tiene que tragar la máquina de frío?', 'La energía con la que sale, contando el agua, menos con la que entró.', 'Enfría aire y además convierte vapor en agua, que cuesta casi lo mismo. El menos avisa de que el calor sale del aire.'],
      Qc: ['¿Y cuánto devuelve la resistencia?', 'Kilos de aire por lo que sube la energía de cada uno.', 'Sale helado del tubo y hay que templarlo. Ya no cambia el agua: son solo grados.'],
    },
  },
  'aire-acondicionado': {
    sit: { [L`\dot V`]: ['caudalimetro', 'la rejilla de entrada'], T_1: ['termometro', 'la rejilla de entrada'], [L`\phi_1`]: ['higrometro', 'la rejilla de entrada'], T_2: ['termometro', 'la salida del tubo frío'], T_3: ['termometro', 'la rejilla de la sala'], h_l: ['placa', 'la tabla del desagüe'] },
    vivo: () => ({ historia: 'La máquina de una sala de servidores no se apaga nunca o no arranca nunca, según quién toque el aparato que vigila la humedad. Hay que ponerlo donde el aire sale de verdad.',
      sobran: [S('N', 1450, 'rpm', 'Giro del ventilador', 'placa', 'el motor del ventilador'), S('e', 25, 'mm', 'Grosor del aislante', 'regla', 'el conducto')],
      desenlace: fin('la raya del vigilante de humedad', 'Cree que siempre sobra agua: el compresor no descansa y acaba oliendo a cable.', 'No se entera de nada. Aparece una gota encima de un servidor.', 'Arranca, trabaja un rato y se para solo. Las luces azules ni parpadean.') }),
    pasos: {
      ma: ['¿Cuántos kilos de aire seco traga?', 'Lo que empuja solo el aire, por los metros cúbicos, entre su constante y su temperatura.', 'La factura entera va por kilo de aire seco: es lo único que entra y sale igual.'],
      w1: ['¿Con cuánta agua entra cada kilo?', 'El empujón del vapor entre el del aire seco, por 0,622.', 'La foto de antes.'],
      w2: ['¿Y con cuánta sale del tubo frío?', 'Aire lleno a la temperatura del tubo.', 'Viene goteando, así que lleva justo lo que cabe.'],
      agua: ['¿Cuánta agua va al desagüe cada hora?', 'Los kilos de aire por lo que pierde cada uno, durante una hora.', 'Es el tubito que gotea en las fachadas. Una garrafa larga por hora no es raro.'],
      Qf: ['¿Cuánto calor se lleva el frío?', 'Lo que sale, contando el agua, menos lo que entró.', 'Más o menos la mitad se va en enfriar y la otra mitad en convertir vapor en agua.'],
      Qc: ['¿Cuánto hay que devolver para templarlo?', 'Los kilos de aire por lo que sube la energía de cada uno.', 'Sin tocar el agua, un grado cuesta 1 kJ por kilo. Siete grados, siete.'],
      phi3: ['¿Cómo de lleno llega a la sala?', 'El tope del tubo frío entre el tope de la sala.', 'Salió del tubo con el vaso a rebosar. Al calentarlo, el vaso crece y el agua es la misma.'],
    },
  },
  'sala-cerrada': {
    sit: { V: ['regla', 'la sala'], T_1: ['termometro', 'la sala al cerrar'], [L`\phi_1`]: ['higrometro', 'la sala al cerrar'], p_1: ['manometro', 'la puerta estanca'], T_2: ['termometro', 'la sala por la noche'] },
    vivo: () => ({ historia: 'Un archivo de películas antiguas se cierra a cal y canto el viernes y por la noche se enfría. El lunes hay agua en el suelo. En la pared fría va un canalón con un flotador que hay que calzar.',
      sobran: [S('N', 1240, '-', 'Latas archivadas', 'placa', 'el inventario de la puerta'), S('e', 200, 'mm', 'Grosor de la puerta', 'regla', 'el canto de la puerta')],
      desenlace: fin('la altura del flotador', 'El canalón rebosa y una cinta de 1927 aparece pegada al suelo.', 'El flotador espera más agua de la que hay, cree que hay una fuga y despierta a todo el mundo.', 'El lunes el flotador está justo arriba. Suelo seco.') }),
    pasos: {
      pv: ['¿Cuánto empuja el vapor al cerrar?', 'Lo lleno que está, por el tope.', 'La puerta es estanca: esa agua ya no sale.'],
      ma: ['¿Cuánto aire seco hay dentro?', 'Su empujón por el volumen, entre su constante y su temperatura.', 'Para hacerse una idea: un metro cúbico, poco más de un kilo. Una habitación mediana pesa como una persona.'],
      mv: ['¿Y cuánta agua flotando?', 'Lo mismo con el empujón del vapor y la constante del agua.', 'Comparten la sala entera. Cambian el empujón y la constante, no el sitio.'],
      pvs: ['Si no gotease, ¿cuánto empujaría el vapor de madrugada?', 'Lo de antes, rebajado como la temperatura en kelvin.', 'En una caja cerrada, al enfriar todo empuja menos, el agua también. Esto es lo que se enfrenta al tope.'],
      mv2: ['¿Cuánta puede seguir flotando?', 'La que cabe en la sala con el tope de la noche.', 'Se pasa del tope: cae el sobrante y lo que queda en el aire es exactamente lo que cabe.'],
      agua: ['¿Cuánta hay en el canalón?', 'La de antes menos la que sigue flotando.', 'No ha salido nadie. Lo que falta en el aire está en el suelo.'],
    },
  },
  'aire-caliente-presion': {
    sit: { T: ['termometro', 'el tubo de aire'], p: ['manometro', 'el tubo de aire'], [L`\phi`]: ['higrometro', 'el tubo de aire'] },
    vivo: () => ({ historia: 'Un tubo lleva aire comprimido y caliente a una turbina pequeña. Alguien jura que a esa presión el agua es líquida y que las gotas se van a comer los álabes. El tubo tiene una camisa que lo mantiene templado y gasta un dineral.',
      sobran: [S('L', 18, 'm', 'Longitud del tubo', 'regla', 'el tubo'), S('N', 32000, 'rpm', 'Giro de la turbina', 'placa', 'la turbina')],
      desenlace: fin('la temperatura de la camisa', 'Tac, tac, tac: gotas contra los álabes. Un borde ya está mordido.', 'La camisa se pone al rojo y el contador de la luz no da abasto.', 'La turbina canta en una sola nota y el visor del tubo está seco.') }),
    pasos: {
      psat: ['¿Cuánto podría empujar el vapor como mucho?', 'El tope de esa temperatura, con la curva de la chapa.', 'Cerca de 100 grados tiene que dar alrededor de 1 bar. Si no, has cambiado una unidad.'],
      pv: ['¿Y cuánto empuja?', 'Lo lleno que está, por el tope.', 'Aquí se decide la discusión: el agua no nota la presión del aire, solo la suya.'],
      w: ['¿Cuánta agua lleva cada kilo de aire?', 'El empujón del agua entre el del aire seco, por 0,622.', 'Con tanto calor el vapor ya no es calderilla: aquí restar su empujón se nota de verdad.'],
      Td: ['¿Hasta dónde podría enfriarse el tubo sin una gota?', 'La temperatura en la que el tope baja hasta ese vapor.', 'Es el mínimo al que puedes dejar la camisa. Todo lo que pongas de más es factura.'],
    },
  },
  'densidad-pista': {
    sit: { T: ['termometro', 'el hangar'], p: ['manometro', 'el hangar'], [L`\omega`]: ['higrometro', 'la bolsa de aire de la pista'] },
    vivo: () => ({ historia: 'Dos bolsas de cien metros cúbicos colgadas de una balanza en un hangar: una con aire seco y otra con el bochorno de la pista. Hay una apuesta sobre cuál baja. Hay que nivelarla con pesas.',
      sobran: [S('L', 6.2, 'm', 'Brazo de la balanza', 'regla', 'la viga'), S('m_b', 9.5, 'kg', 'Masa de cada bolsa vacía', 'balanza', 'la etiqueta de la bolsa')],
      desenlace: fin('las pesas del lado del bochorno', 'La bolsa del bochorno sube. Media plantilla pierde la apuesta.', 'Se hunde con tanta pesa y golpea el suelo.', 'La viga oscila dos veces y se queda horizontal.') }),
    pasos: {
      ra: ['¿Cuánto pesa un metro cúbico de aire seco aquí?', 'La presión entre la constante del aire y la temperatura.', 'Es la bolsa de referencia. Tiene que salir algo más de un kilo.'],
      wm: ['En la otra bolsa, ¿cuántas moléculas de agua por cada una de aire?', 'Los kilos de agua por kilo de aire, entre 0,622.', 'Lo que ocupa sitio son las moléculas, no los kilos. En un kilo de agua hay bastantes más que en uno de aire.'],
      rho: ['¿Y cuánto pesa un metro cúbico de bochorno?', 'Lo del aire seco, por el peso que añade el agua, entre el sitio que ocupa.', 'El agua suma peso, pero echa fuera más aire del que ella pesa.'],
      dm: ['¿Cuántas pesas hay que poner?', 'La diferencia por metro cúbico, por los cien.', 'Un 1 % de unos cien kilos. Un cartón de leche, por algo que parecía más pesado.'],
    },
  },
  calefaccion: {
    sit: { T_1: ['termometro', 'la calle'], [L`\phi_1`]: ['higrometro', 'la calle'], T_2: ['termometro', 'el estudio'], [L`\phi_3`]: ['placa', 'la nota pegada al piano'], [L`\dot m_a`]: ['caudalimetro', 'el conducto de ventilación'] },
    vivo: () => ({ historia: 'Un estudio de grabación mete aire de la calle, lo calienta y listo. El piano se desafina cada dos días y la gente se da calambres con el micrófono. Hay un humidificador con un grifo.',
      sobran: [S('S', 35, 'm²', 'Superficie del estudio', 'regla', 'el suelo'), S('P', 1500, 'W', 'Consumo del calefactor', 'vatimetro', 'el enchufe')],
      desenlace: fin('el grifo del humidificador', 'Chasquido azul al tocar el micrófono. El piano, medio tono abajo.', 'Los cristales chorrean y las teclas se hinchan y se atascan.', 'La aguja sube despacio hasta la marca. El la suena a la.') }),
    pasos: {
      pv: ['¿Cuánto vapor trae el aire de la calle?', 'Lo lleno que está fuera, por el tope de fuera.', 'Al calentarlo no va a cambiar: nadie echa ni quita agua.'],
      phi2: ['Ya caliente, ¿cómo de lleno queda?', 'El mismo vapor entre el tope de dentro.', 'La misma agua en un vaso mucho más grande. De ahí los calambres.'],
      w1: ['¿Cuánta agua carga cada kilo?', 'El empujón del vapor entre el del aire seco, por 0,622.', 'Para saber cuánta hay que añadir, primero cuánta hay.'],
      w3: ['¿Y cuánta quiere el piano?', 'La misma cuenta con lo que pone la nota.', 'Ahora con el tope de dentro, que es donde está el piano.'],
      agua: ['¿Cuánto se abre el grifo?', 'Kilos de aire por lo que le falta a cada uno.', 'Solo la diferencia. Lo que ya venía de la calle no hay que ponerlo.'],
    },
  },
  'cristal-empanado': {
    sit: { T: ['termometro', 'el dormitorio'], [L`\phi`]: ['higrometro', 'el dormitorio'], T_c: ['termometro', 'la cara de dentro del cristal'] },
    vivo: () => ({ historia: 'Cada mañana hay un charco en el alféizar y una mancha negra que crece. Hay un extractor que arranca solo a partir de cierta humedad, y está puesto a ojo.',
      sobran: [S('S', 1.4, 'm²', 'Superficie del cristal', 'regla', 'la ventana'), S('T_{ext}', 1, '°C', 'Temperatura de la calle', 'termometro', 'el balcón')],
      desenlace: fin('la rueda del extractor', 'El extractor no calla en toda la noche y duermes con gorro.', 'Amanece con el cristal blanco y las gotas haciendo carreras.', 'El extractor da un par de soplidos y el cristal amanece limpio.') }),
    pasos: {
      pv: ['¿Cuánto vapor hay en el cuarto?', 'Lo lleno que está, por el tope del cuarto.', 'Es el mismo vapor que va a rozar el cristal.'],
      Td: ['¿A qué temperatura empieza a sudar algo aquí dentro?', 'Donde el tope vale ese vapor.', 'Compáralo con el cristal: si el cristal está más frío, ya sabes de quién es el charco.'],
      lim: ['¿Hasta dónde puede subir la humedad sin charco?', 'El tope en el cristal entre el tope en el cuarto.', 'Es el vaso pequeño del cristal frente al grande del cuarto. Si el pequeño es la mitad, el cuarto no puede pasar de la mitad.'],
    },
  },
  'rocio-august': {
    sit: { T: ['termometro', 'el invernadero'], [L`\phi`]: ['higrometro', 'el invernadero'], A: ['placa', 'la chapa del destilador, primer número'], B: ['placa', 'la chapa del destilador, segundo número'] },
    vivo: () => ({ historia: 'Un destilador que saca agua del aire de un invernadero y luego la hierve para dejarla limpia. En la chapa solo hay dos números y nadie recuerda qué son. Con ellos se ajusta todo.',
      sobran: [S('S', 120, 'm²', 'Superficie del invernadero', 'regla', 'el suelo'), S('p', 1.01, 'bar', 'Presión', 'manometro', 'la puerta')],
      desenlace: fin('la energía de la placa por kilo de agua', 'Queda un charco en el fondo y el vaso de arriba, a medias.', 'El fondo se seca, chisporrotea y se pone marrón.', 'La última gota salta del fondo justo cuando se apaga la placa.') }),
    pasos: {
      psat: ['¿Qué tope da la chapa a esta temperatura?', 'La exponencial del primer número menos el segundo entre los kelvin.', 'Es la receta de la curva. Pruébala a 373 K: tiene que dar cerca de 1 bar.'],
      pv: ['¿Cuánto vapor hay en el invernadero?', 'Lo lleno que está, por el tope.', 'Lo que se puede cazar con un tubo frío.'],
      Td: ['¿A cuánto se pone el tubo para que empiece a gotear?', 'La temperatura del aire entre algo que pasa de uno cuanto más seco está.', 'El primer número de la chapa se cancela: para esto ni hace falta. Con el aire lleno, gotea ya.'],
      l: ['¿Y qué demonios es el segundo número?', 'Lo que cuesta evaporar un kilo, entre la constante del agua.', 'Cuanto más cuesta evaporar, más empinada es la curva. Los dos números de la chapa esconden el precio de hervir.'],
    },
  },
  poynting: {
    sit: { T: ['termometro', 'la botella'], p_1: ['manometro', 'la calle'], p_2: ['manometro', 'el grifo de la botella'], v_l: ['botella', 'la etiqueta del agua'] },
    vivo: () => ({ historia: 'Una botella de aire a muchísima presión con un dedo de agua dentro. Un sensor mira el vapor y arranca el secador si pasa de lo esperable. Está ajustado con la tabla de siempre y no deja de saltar.',
      sobran: [S('V', 12, 'L', 'Capacidad de la botella', 'placa', 'el hombro de la botella'), S('m', 14.8, 'kg', 'Masa de la botella', 'balanza', 'el soporte')],
      desenlace: fin('la referencia del sensor', 'El secador arranca, para, arranca, para. La batería, a cero.', 'No salta nunca. Entra agua en la válvula y se congela al abrir.', 'El sensor se queda en verde. Sueltas aire y sigue en verde.') }),
    pasos: {
      e1: ['Con el aire de la calle encima, ¿cuánto se nota?', 'Lo que cuesta apretar el agua entre la energía térmica del vapor.', 'Apretar un líquido casi no cuesta: no encoge. Cien julios contra más de cien mil.'],
      F2: ['¿Y con la botella llena?', 'La exponencial de la misma cuenta con la presión nueva.', 'Cientos de veces más presión, cientos de veces más efecto. Lo despreciable deja de serlo.'],
      pv2: ['¿Cuánto vapor es normal ahí dentro?', 'El tope de la tabla por lo que lo sube el apretón.', 'La tabla es para agua sola. Aquí se corrige y el sensor deja de quejarse.'],
    },
  },
  'enfriador-evaporativo': {
    sit: { T_1: ['termometro', 'la calle'], [L`\phi_1`]: ['higrometro', 'la calle'], T_2: ['termometro', 'la salida de las boquillas'], [L`\dot m_a`]: ['caudalimetro', 'el ventilador'] },
    vivo: () => ({ historia: 'Terraza de verano, asfalto que se pega a la suela y un ventilador con boquillas de agua. Sin compresor. Si las boquillas echan de más, la gente cena mojada.',
      sobran: [S('p_b', 60, 'bar', 'Presión de las boquillas', 'manometro', 'la bomba'), S('D', 0.7, 'm', 'Diámetro del ventilador', 'regla', 'la rejilla')],
      desenlace: fin('el grifo de las boquillas', 'Sale casi tan caliente como entra. Los hielos no duran.', 'Llovizna sobre las patatas bravas.', 'Un soplo fresco y seco al tacto. Nadie mira hacia arriba.') }),
    pasos: {
      w1: ['¿Cuánta agua trae ya la calle?', 'El empujón del vapor entre el del aire seco, por 0,622.', 'El truco funciona si trae poca. Con el aire lleno no hay nada que hacer.'],
      h1: ['¿Cuánta energía trae cada kilo de aire?', 'La de estar caliente más la guardada en su vapor.', 'Nadie va a poner ni quitar energía. Este número es el mismo a la salida.'],
      w2: ['¿Cuánta agua lleva al salir más frío?', 'La energía que ya no está en grados, entre lo que cuesta un kilo de vapor.', 'Los grados que faltan no se han perdido: están guardados en el agua evaporada.'],
      phi2: ['¿Cómo de lleno sale?', 'De gramos a empujón, y contra el tope de la salida.', 'Doble castigo: más agua y un vaso más pequeño. Vigila que no llegue a cien.'],
      agua: ['¿Cuánto se abren las boquillas?', 'Kilos de aire por lo que ha ganado cada uno, en una hora.', 'Solo lo que ha añadido la máquina.'],
    },
  },
  'aliento-niebla': {
    sit: { T_1: ['termometro', 'la boca'], [L`\phi_1`]: ['higrometro', 'la boca'], T_2: ['termometro', 'la calle nevada'], [L`\phi_2`]: ['higrometro', 'la calle nevada'], [L`\dot m_{a2}/\dot m_{a1}`]: ['caudalimetro', 'la nube, a un palmo de la boca'] },
    vivo: () => ({ historia: 'Un rodaje en agosto finge enero. Al actor no le sale humo al hablar y hay que fabricárselo con una máquina que imite un aliento de verdad en la nieve.',
      sobran: [S('c', 2, 'm/s', 'Velocidad del aliento', 'anemometro', 'delante de la boca'), S('h', 1.72, 'm', 'Altura del actor', 'regla', 'la marca del suelo')],
      desenlace: fin('la rueda de la máquina de niebla', 'Sale un hilillo. El actor parece hablar en agosto, que es lo que pasa.', 'La nube se traga la cara del actor, el micro y media farola.', 'Una nubecita que nace, se abre y se deshace antes de la siguiente palabra.') }),
    pasos: {
      w1: ['¿Cuánta agua sale por la boca?', 'El empujón del vapor entre el del aire seco, por 0,622.', 'El aliento sale caliente y casi lleno: 30 y pico gramos por kilo, cinco o diez veces más que la calle.'],
      w3: ['Ya revuelto con la calle, ¿cuánta toca por kilo?', 'La media, pesando más quien pone más aire.', 'Una parte muy mojada y varias casi secas.'],
      t3: ['¿A cuántos grados se queda la nube?', 'La energía mezclada, menos lo guardado en el vapor, entre lo que cuesta un grado.', 'Se supone que no hay gotas y después se comprueba. Si hay trampa, saltará en el paso siguiente.'],
      ws: ['A esos grados, ¿cuánta agua cabe?', 'Aire lleno a esa temperatura.', 'El tope cae mucho más deprisa que la media. Ahí está todo el truco.'],
      ex: ['¿Cuánta sobra?', 'La que hay menos la que cabe.', 'Lo que sobra es lo que se ve. Si saliera negativo, no habría humo: julio.'],
    },
  },
};

/** Junta el contenido con su capa de juego: intuición, lectura en voz alta, máquina y desenlace. */
function viste(M) {
  const gira = (it, k) => { const j = k % it.opciones.length, o = it.opciones; return { ...it, opciones: [...o.slice(j), ...o.slice(0, j)], correcta: (o.length - j) % o.length }; };
  M.conceptos.forEach((c, k) => { c.intuicion = gira(intuicion[c.id], k); c.formulas.forEach((q, i) => { q.lee = enVozAlta[c.id][i]; }); });
  M.derivaciones.forEach(x => x.pasos.forEach((p, i) => { p.idea = ideas[x.id][i]; }));
  M.problemas.forEach(x => {
    const g0 = x.gen, m = maquinas[x.id];
    x.gen = r => {
      const g = g0(r), d = Object.fromEntries(g.datos.map(o => [o.s, o.v]));
      g.datos.forEach(o => { const q = m.sit[o.s] || (/^(p\^\*|h_[lv])/.test(o.s) ? ['placa', 'la tabla atornillada a la pared'] : null); if (q) o.mide = { con: q[0], en: q[1] }; });
      g.pasos.forEach(p => { [p.duda, p.lee, p.idea] = m.pasos[p.id] || []; });
      return Object.assign(g, m.vivo(d, g));
    };
  });
  return M;
}

export default viste({ id: 'humedo', titulo: 'Aire húmedo y carta psicrométrica', corto: 'Aire húmedo', conceptos, preguntas, derivaciones, problemas });
