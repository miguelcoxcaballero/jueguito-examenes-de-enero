// Mezclas: propiedades molares parciales, potencial químico y fugacidad (tema 9 del 2.º parcial).
import { n, nt, entre, elige, redondea } from '../../nucleo/util.js';

const L = String.raw;
const ln = Math.log, RU = 8.314; // kJ/(kmol K) = J/(mol K)
const Q = (id, concepto, nivel, enunciado, opciones, porque) => ({ id, concepto, nivel, enunciado, opciones, correcta: 0, porque }); // la buena va la primera: el juego baraja
const mal = l => l.map(([tex, error]) => ({ tex, error }));
const tip = l => l.map(([valor, msg]) => ({ valor, msg }));
const D = (objetivo, tex, porque, falsos) => ({ objetivo, tex, porque, falsos: mal(falsos) });
const f = (tex, nombre, modo, cuando) => ({ tex, nombre, modo, cuando });

/* ───────────────────────────── CONCEPTOS ───────────────────────────── */
const conceptos = [
  {
    id: 'composicion', titulo: 'Describir la composición: masa, moles y fracciones',
    idea: 'Una mezcla se describe con $T$, $p$ y sus fracciones. En termodinámica de mezclas mandan los moles, no los kilos.',
    teoria: [
      L`Con $k$ componentes necesitas $T$, $p$ y $k-1$ fracciones: la última no es un dato nuevo, porque $\sum_i x_i=1$. En una mezcla binaria basta con $x_B$, y $x_A=1-x_B$.`,
      L`Hay dos formas de repartir. La fracción másica es $y_i=m_i/m$ y la molar $x_i=n_i/n$. El puente entre ambas es la masa molar: $n_i=m_i/M_i$.`,
      L`La masa molar de la mezcla es masa total entre moles totales, y por eso se promedia con fracciones molares: $M=\sum_i x_iM_i$. Entonces $y_i=x_iM_i/M$: un componente más pesado que la media gana peso al pasar de moles a masa.`,
      L`Trabaja en moles porque la presión, la entropía de mezcla y el potencial químico cuentan moléculas. La constante es la universal: $\tilde R=8{,}314\ \text{kJ/(kmol K)}=8314\ \text{J/(kmol K)}=8{,}314\ \text{J/(mol K)}$. La barra $\bar z_i$ significa «dentro de la mezcla»; la tilde $\tilde z_i$, «molar del puro a la misma $T$ y $p$».`,
    ],
    formulas: [
      f(L`x_i=\frac{n_i}{\sum_j n_j},\qquad n_i=\frac{m_i}{M_i}`, 'Fracción molar', 'memoriza', 'Siempre que haya más de un componente'),
      f(L`M=\sum_i x_iM_i,\qquad y_i=\frac{x_iM_i}{M}`, 'Masa molar media y fracción másica', 'deduce', 'Para pasar de moles a kilos'),
    ],
    trampa: L`Mezclar escalas de $\tilde R$: con kmol va 8314 J o 8,314 kJ; con mol, 8,314 J. Si tu entropía de mezcla sale mil veces pequeña, es esto.`,
    ejemplo: L`Aire con 21 % de O₂ y 79 % de N₂ en moles: $M=0{,}21\cdot32+0{,}79\cdot28=28{,}84$ kg/kmol. Fracción másica de O₂: $0{,}21\cdot32/28{,}84=0{,}233$.`,
  },
  {
    id: 'parcial', titulo: 'Propiedad molar parcial',
    idea: 'Es lo que sube la propiedad total de la mezcla cuando añades un mol más de un componente sin tocar nada más.',
    teoria: [
      L`Si juntas 50 mL de agua con 50 mL de etanol obtienes unos 96 mL. Las moléculas se acomodan según quién tengan al lado, así que el volumen de los puros por separado ya no sirve para sumar.`,
      L`La pregunta útil es otra: con $T$, $p$ y los demás moles congelados, ¿cuánto crece $V$ por cada mol de $i$ añadido? Eso es $\bar v_i=(\partial V/\partial n_i)_{T,p,n_j}$.`,
      L`La definición vale para cualquier propiedad extensiva: $V,U,H,S,F,G$. El resultado es intensivo y depende de $T$, $p$ y la composición. No existe la «temperatura molar parcial»: $T$ y $p$ ya son intensivas.`,
      L`Las variables que se congelan forman parte de la definición: $T$ y $p$. Una derivada respecto de $n_i$ con $S$ y $V$ fijos, por ejemplo, no es una propiedad molar parcial.`,
      L`Es una variación, no el volumen «propio» de las moléculas. Puede ser negativa: algunas sales, al disolverse, contraen el agua más de lo que ocupan. Y si no hay mezcla (componente puro), $\bar z_i=\tilde z_i$.`,
      L`Receta: escribe la propiedad total en función de $n_A$ y $n_B$, sin fracciones; deriva respecto de uno dejando fijo el otro; pasa a fracciones al final; halla los puros haciendo 1 cada fracción y comprueba con Euler.`,
    ],
    formulas: [f(L`\bar z_i=\left(\frac{\partial Z}{\partial n_i}\right)_{T,p,n_{j\neq i}}`, 'Definición de propiedad molar parcial', 'memoriza', L`Te dan $V$, $U$ o $H$ en función de los moles`)],
    trampa: L`Derivar una propiedad molar respecto de $x_B$ y llamarlo parcial. Primero pasa a la propiedad total, $V=n\tilde v_m$, y deriva respecto de moles.`,
    ejemplo: L`$V=20n_A+30n_B+5\,\frac{n_An_B}{n_A+n_B}$ (cm³). Entonces $\bar v_A=20+5x_B^2$: en la mezcla al 50 % vale 21,25 cm³/mol, no 20.`,
  },
  {
    id: 'euler', titulo: 'Teorema de Euler',
    idea: 'Con las propiedades parciales la suma siempre funciona, sea ideal la mezcla o no.',
    teoria: [
      L`Duplica todos los moles a $T$ y $p$ fijas y se duplica $Z$. Eso es ser homogénea de grado 1 en los moles: $Z(T,p,\lambda n_1,\lambda n_2,\dots)=\lambda Z(T,p,n_1,n_2,\dots)$.`,
      L`Al derivar respecto de $\lambda$ y poner $\lambda=1$ sale $Z=\sum_i n_i\bar z_i$. No hay ninguna hipótesis de idealidad por el camino: solo que $Z$ es extensiva y que $T$ y $p$ no cambian.`,
      L`Dividiendo por $n$: $\tilde z_m=\sum_i x_i\bar z_i$. En cambio $\tilde z_m=\sum_i x_i\tilde z_i$ (con los puros) solo vale en propiedades que no cambian al mezclar.`,
      L`En el examen tiene dos usos. Como comprobación: multiplica tus parciales por sus fracciones y debes recuperar el enunciado. Y como atajo: si ya tienes una parcial, la otra sale despejando, $\bar z_1=(Z-n_2\bar z_2)/n_1$. En P2 de 2022 era imprescindible, porque la fórmula solo mostraba $n_2$.`,
    ],
    formulas: [f(L`Z=\sum_i n_i\bar z_i\quad\Longleftrightarrow\quad\tilde z_m=\sum_i x_i\bar z_i`, 'Teorema de Euler', 'deduce', 'Siempre: para comprobar o para despejar la parcial que falta')],
    trampa: L`Escribir $V=\sum n_i\tilde v_i$ con los volúmenes de los puros en una mezcla cualquiera. Eso exige volumen de mezcla nulo.`,
    ejemplo: L`$\bar v_A=21$, $\bar v_B=27$ cm³/mol y $x_B=0{,}5$: $\tilde v_m=0{,}5\cdot21+0{,}5\cdot27=24$ cm³/mol.`,
  },
  {
    id: 'tangente', titulo: 'Método de la tangente',
    idea: 'La recta tangente a la curva molar corta los dos bordes de la gráfica justo en las dos propiedades parciales.',
    teoria: [
      L`Cuando te dan la propiedad por mol de mezcla $\tilde v_m(x_B)$ no hace falta reescribir todo en moles. Traza la tangente en tu composición: en el borde $x_B=0$ corta en $\bar v_A$ y en el borde $x_B=1$ corta en $\bar v_B$.`,
      L`En fórmulas, $\bar v_A=\tilde v_m-x_B\,\tilde v_m'$ y $\bar v_B=\tilde v_m+(1-x_B)\,\tilde v_m'$. Es la ecuación de la recta tangente evaluada en 0 y en 1.`,
      L`No confundas dos lecturas: los extremos de la curva son los volúmenes de los puros; los cortes de la tangente son las parciales a tu composición. Solo coinciden si la curva es una recta (volumen de mezcla nulo) o en el límite puro.`,
      L`El origen está en cómo cambia la fracción al añadir: si añades A, $x_B$ baja ($\partial x_B/\partial n_A=-x_B/n$); si añades B, sube ($\partial x_B/\partial n_B=(1-x_B)/n$).`,
      L`Restando las dos expresiones, $\bar v_B-\bar v_A=\tilde v_m'$: en un máximo o un mínimo de la curva las dos parciales son iguales.`,
    ],
    formulas: [f(L`\bar v_A=\tilde v_m-x_B\frac{d\tilde v_m}{dx_B},\qquad\bar v_B=\tilde v_m+(1-x_B)\frac{d\tilde v_m}{dx_B}`, 'Regla de la tangente', 'deduce', L`Mezcla binaria dada como función molar de $x_B$`)],
    trampa: L`Leer los extremos de la curva como parciales, o cambiar $x_B$ por $1-x_B$. Prueba rápida: en $x_B\to0$, $\bar v_A$ debe dar el puro A.`,
    ejemplo: L`$\tilde v_m=20+10x-4x^2$ en $x=0{,}5$: vale 24 y la pendiente es 6. Cortes: $24-3=21$ y $24+3=27$ cm³/mol.`,
  },
  {
    id: 'potencial-quimico', titulo: 'Potencial químico: cuatro definiciones',
    idea: L`$\mu_i$ es lo que cuesta en energía meter un mol más de $i$. Coincide con la función de Gibbs molar parcial, y solo con ella.`,
    teoria: [
      L`Si la composición puede cambiar, $U$ depende también de los moles y aparece un término por componente: $dU=T\,dS-p\,dV+\sum\mu_i\,dn_i$. El coeficiente $\mu_i$ es el potencial químico.`,
      L`Sumando $d(pV)$ y restando $d(TS)$ se llega a $H$, $F$ y $G$. El término $\sum\mu_i\,dn_i$ pasa intacto por las tres transformaciones; lo que cambia es qué variables quedan fijas en cada derivada.`,
      L`Por eso hay cuatro definiciones equivalentes: $(\partial U/\partial n_i)_{S,V}$, $(\partial H/\partial n_i)_{S,p}$, $(\partial F/\partial n_i)_{T,V}$ y $(\partial G/\partial n_i)_{T,p}$. Solo la última se hace a $T$ y $p$ constantes, que es lo que exige una propiedad molar parcial. Luego $\mu_i=\bar g_i$, y no $\bar u_i$, $\bar h_i$ ni $\bar f_i$.`,
      L`La relación con las otras es $\mu_i=\bar h_i-T\bar s_i=\bar u_i-T\bar s_i+p\bar v_i$. Para una sustancia pura, $\mu=\tilde g$.`,
      L`Sentido físico: la materia va de donde $\mu$ es alto a donde es bajo, igual que el calor va de $T$ alta a $T$ baja.`,
    ],
    formulas: [
      f(L`dG=-S\,dT+V\,dp+\sum_i\mu_i\,dn_i`, 'Gibbs con composición variable', 'memoriza', L`De ella salen $\bar s_i$, $\bar v_i$, $\bar h_i$ y Gibbs-Duhem`),
      f(L`\mu_i=\left(\frac{\partial G}{\partial n_i}\right)_{T,p}=\bar g_i`, 'Potencial químico', 'memoriza', L`Es la única de las cuatro que además es una molar parcial`),
      f(L`\mu_i=\left(\frac{\partial U}{\partial n_i}\right)_{S,V}`, 'El mismo μ con la energía interna', 'deduce', L`Justificar con qué parcial se identifica $\mu_i$`),
      f(L`\mu_i=\left(\frac{\partial H}{\partial n_i}\right)_{S,p}`, 'El mismo μ con la entalpía', 'deduce', L`Justificar con qué parcial se identifica $\mu_i$`),
      f(L`\mu_i=\left(\frac{\partial F}{\partial n_i}\right)_{T,V}`, 'El mismo μ con la Helmholtz', 'deduce', L`Justificar con qué parcial se identifica $\mu_i$`),
    ],
    trampa: L`Decir que $\mu_i=\bar u_i$ porque «$\mu_i$ es la derivada de $U$». Lo es, pero con $S$ y $V$ fijos.`,
  },
  {
    id: 'gibbs-duhem', titulo: 'Ecuación de Euler y relación de Gibbs-Duhem',
    idea: 'Los potenciales químicos no pueden cambiar cada uno por su lado: si uno sube, el otro tiene que compensar.',
    teoria: [
      L`Aplica Euler a $G$ con $\bar g_i=\mu_i$: $G=\sum n_i\mu_i$. Como $G=U-TS+pV$, sale la energía interna completa: $U=TS-pV+\sum n_i\mu_i$.`,
      L`Diferencia $G=\sum n_i\mu_i$ como producto y compárala con $dG=-S\,dT+V\,dp+\sum\mu_i\,dn_i$. Los términos $\mu_i\,dn_i$ se van y queda $\sum n_i\,d\mu_i=-S\,dT+V\,dp$.`,
      L`A $T$ y $p$ constantes, en una binaria: $x_A\,d\mu_A+x_B\,d\mu_B=0$. Si sabes cómo cambia $\mu_A$ con la composición, integrando tienes $\mu_B$.`,
      L`La misma relación vale para cualquier parcial a $T$ y $p$ fijas: $\sum x_i\,d\bar z_i=0$. Es una comprobación más fina que Euler, porque mira cómo cambian las parciales y no solo cuánto valen.`,
      L`Consecuencia gráfica: si $\bar v_A$ sube con la composición, $\bar v_B$ tiene que bajar, con pendientes en proporción inversa a las fracciones.`,
    ],
    formulas: [
      f(L`U=TS-pV+\sum_i n_i\mu_i`, 'Ecuación de Euler', 'deduce', L`Escribir $U$ sin constantes arbitrarias`),
      f(L`\sum_i n_i\,d\mu_i=-S\,dT+V\,dp`, 'Gibbs-Duhem', 'deduce', 'Relacionar potenciales entre sí o comprobar parciales'),
    ],
    trampa: L`Escribir $\sum\mu_i\,dn_i=0$. Lo que se anula a $T$ y $p$ fijas es $\sum n_i\,d\mu_i$: se diferencian los potenciales, no los moles.`,
    ejemplo: L`$\bar v_A=a+cx_B^2$ y $\bar v_B=a+b+c(x_B^2-2x_B)$. Entonces $x_A\cdot2cx_B+x_B\cdot c(2x_B-2)=2cx_B(x_A+x_B-1)=0$. Correcto.`,
  },
  {
    id: 'todo-desde-mu', titulo: 'Todas las parciales salen del potencial químico',
    idea: L`Si conoces $\mu_i(T,p,x)$, derivando tienes $\bar s_i$, $\bar v_i$, $\bar h_i$, $\bar u_i$ y $\bar f_i$.`,
    teoria: [
      L`La clave es que en las derivadas segundas de $G$ da igual el orden. Derivar $\mu_i=\partial G/\partial n_i$ respecto de $T$ es lo mismo que derivar $\partial G/\partial T=-S$ respecto de $n_i$: sale $-\bar s_i$.`,
      L`Con $p$ pasa igual: $(\partial\mu_i/\partial p)_{T,x}=\bar v_i$. Son las mismas relaciones que conoces de $g$ en una sustancia pura, con barras.`,
      L`Las demás salen por combinación. $\bar h_i=\mu_i+T\bar s_i=\mu_i-T\,\partial\mu_i/\partial T$; $\bar u_i=\bar h_i-p\bar v_i$; $\bar f_i=\mu_i-p\bar v_i$ (aquí $\bar f_i$ es Helmholtz; en los apartados de fugacidad la misma letra es la fugacidad).`,
      L`Con Euler obtienes las totales. Por ejemplo $U=\sum n_i\left(\mu_i-T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}\right)$ y $F=\sum n_i\left(\mu_i-p\frac{\partial\mu_i}{\partial p}\right)$. Es lo que piden los problemas 67 y 78 del anexo.`,
      L`Atajo para la entalpía: $\left(\partial(\mu_i/T)/\partial T\right)_p=-\bar h_i/T^2$. Al dividir por $T$, el término $\tilde R\ln x_i$ deja de depender de $T$ y desaparece al derivar.`,
    ],
    formulas: [
      f(L`\bar s_i=-\left(\frac{\partial\mu_i}{\partial T}\right)_{p,x},\qquad\bar v_i=\left(\frac{\partial\mu_i}{\partial p}\right)_{T,x}`, 'Entropía y volumen parciales', 'deduce', L`Te dan $\mu_i(T,p,x)$`),
      f(L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=-\frac{\bar h_i}{T^2}`, 'Gibbs-Helmholtz para un componente', 'deduce', L`Sacar $\bar h_i$ con una sola derivada`),
    ],
    trampa: L`Olvidar el signo menos de la entropía. Compruébalo con un puro: al calentar, $g$ baja, y $s$ es positiva.`,
  },
  {
    id: 'fugacidad', titulo: 'Fugacidad de un gas puro',
    idea: L`Es una presión corregida: la que hay que poner en la fórmula del gas ideal para que dé el $\mu$ verdadero del gas real.`,
    teoria: [
      L`A $T$ constante, $d\mu=\tilde v\,dp$. En un gas ideal eso es $\tilde RT\,d\ln p$, comodísimo. En un gas real $\tilde v\neq\tilde RT/p$ y la fórmula se rompe.`,
      L`Lewis conservó la forma y cambió la variable: $d\mu=\tilde RT\,d\ln f$. La fugacidad $f$ se mide en unidades de presión.`,
      L`Con eso solo quedaría una constante libre. Se fija exigiendo que a baja presión todo gas sea ideal: $f/p\to1$ cuando $p\to0$.`,
      L`El coeficiente de fugacidad $\nu=f/p$ mide el desvío. Vale 1 en un gas ideal. A presiones moderadas dominan las atracciones, $Z<1$ y $\nu<1$: el gas tiene menos tendencia a escapar. A presiones muy altas dominan las repulsiones y puede ocurrir $f>p$.`,
      L`Un líquido puro en equilibrio con su vapor tiene la misma $\mu$ que él, luego la misma fugacidad: aproximadamente $p^*(T)$ si el vapor es casi ideal.`,
    ],
    formulas: [f(L`\mu=\mu^0(T)+\tilde RT\ln\frac{f}{f^0},\qquad\lim_{p\to0}\frac fp=1`, 'Definición de fugacidad', 'memoriza', L`Cualquier gas real, a $T$ constante`)],
    trampa: L`Definirla solo con $d\mu=\tilde RT\,d\ln f$. Sin el límite $f/p\to1$ la definición está incompleta y en una cuestión teórica resta.`,
    ejemplo: L`CO₂ a 300 K y 40 bar tiene $\nu\approx0{,}81$: se comporta como un gas ideal que estuviera a unos 32 bar.`,
  },
  {
    id: 'fugacidad-z', titulo: 'Fugacidad a partir del factor de compresibilidad',
    idea: L`El desvío $Z-1$, acumulado desde presión cero, es el logaritmo de $f/p$.`,
    teoria: [
      L`Compara el gas real con el ideal a la misma $T$: $\tilde RT\,d\ln f=\tilde v\,dp$ y $\tilde RT\,d\ln p=(\tilde RT/p)\,dp$. Restando y usando $Z=p\tilde v/\tilde RT$ queda $d\ln(f/p)=\frac{Z-1}{p}dp$.`,
      L`La integral empieza en $p=0$ porque ahí $f/p=1$ y el logaritmo vale 0. El integrando no se dispara: cuando $p\to0$, $Z-1$ también tiende a 0 y el cociente es finito.`,
      L`Con el virial en presión, $Z=1+\frac{B'p}{\tilde RT}$, la integral es inmediata: $\ln\frac fp=\frac{B'p}{\tilde RT}$. Es decir, $\ln(f/p)=Z-1$ mientras baste ese término. Con $Z=1+Kp$, $f=p\,e^{Kp}$.`,
      L`Si solo conoces $T_c$ y $p_c$, lees $\nu(T_r,p_r)$ en una gráfica generalizada, igual que se lee $Z$.`,
      L`El signo de $B'$ manda: por debajo de la temperatura de Boyle es negativo y $f<p$; por encima es positivo y $f>p$; en $T_B$, a baja presión, $f\approx p$.`,
    ],
    formulas: [
      f(L`\ln\frac fp=\int_0^p\frac{Z-1}{p}\,dp`, 'Fugacidad desde Z', 'deduce', L`Gas real a $T$ constante con $Z(T,p)$ conocida`),
      f(L`Z=1+\frac{B'p}{\tilde RT}\ \Rightarrow\ f=p\,\exp\!\left(\frac{B'p}{\tilde RT}\right)`, 'Caso virial', 'deduce', L`Te dan el segundo coeficiente`),
    ],
    trampa: L`Integrar $Z$ en vez de $Z-1$, o dejar $B'$ en cm³/mol con $p$ en Pa. El exponente debe quedar sin unidades y ser pequeño.`,
    ejemplo: L`CO₂ a 300 K y 20 bar, $B'=-122$ cm³/mol: $-1{,}22\cdot10^{-4}\cdot2\cdot10^6/2494=-0{,}0978$ y $f=20\,e^{-0{,}0978}=18{,}1$ bar.`,
  },
  {
    id: 'mezcla-ideal', titulo: 'Fugacidad de un componente y mezcla ideal',
    idea: L`Mezcla ideal significa $\bar f_i=x_i\tilde f_i$: cada molécula no nota si su vecina es de otra especie.`,
    teoria: [
      L`Dentro de la mezcla cada componente tiene su fugacidad $\bar f_i$, definida igual que la del puro pero con otro límite: $\bar f_i/(x_ip)\to1$ cuando $p\to0$. A baja presión manda la presión parcial.`,
      L`Una mezcla es ideal si cumple la regla de Lewis-Randall: la fugacidad de cada componente es su fracción molar por la que tendría puro a la misma $T$ y $p$ de la mezcla. Equivale a $\mu_i=\mu_i^*(T,p)+\tilde RT\ln x_i$.`,
      L`«Mezcla ideal» no quiere decir «mezcla de gases ideales». El benceno con tolueno, líquidos, casi lo cumple. Tres niveles: gas ideal, $\bar f_i=x_ip$; mezcla ideal, $\bar f_i=x_i\tilde f_i$; mezcla real, $\bar f_i=\hat\phi_i\,x_ip$ con su coeficiente medido o calculado.`,
      L`Toda mezcla de gases ideales es ideal (ahí $\tilde f_i=p$), pero el recíproco es falso. En el test de 2020 y de 2021 la trampa era justo esa, junto con «todas las parciales son iguales a las molares»: también falsa, porque $\bar s_i\neq\tilde s_i$.`,
      L`Gráficamente, $\bar f_i$ frente a $x_i$ es la recta que une el origen con la fugacidad del puro.`,
    ],
    formulas: [
      f(L`\bar f_i=x_i\tilde f_i\quad\Longleftrightarrow\quad\mu_i=\mu_i^*(T,p)+\tilde RT\ln x_i`, 'Mezcla ideal (Lewis-Randall)', 'memoriza', 'Definición; punto de partida de casi todo el tema'),
    ],
    trampa: L`Evaluar la fugacidad del puro a la presión parcial. $\tilde f_i$ va a la presión total de la mezcla; la dilución ya está en $x_i$.`,
    ejemplo: L`CO₂ con $x=0{,}3$ en una mezcla ideal a 300 K y 20 bar: $\bar f=0{,}3\cdot18{,}1=5{,}4$ bar, algo menos que su presión parcial, 6 bar.`,
  },
  {
    id: 'consecuencias-ideal', titulo: 'Qué cambia y qué no al mezclar idealmente',
    idea: L`En una mezcla ideal $v$, $u$ y $h$ no se enteran; solo cambian $s$, $g$ y $f$, y siempre por el término $\ln x_i$.`,
    teoria: [
      L`Parte de $\mu_i=\mu_i^*+\tilde RT\ln x_i$ y deriva. Respecto de $p$, el logaritmo es constante: $\bar v_i=\tilde v_i$. No hay cambio de volumen al mezclar.`,
      L`Respecto de $T$ aparece $\tilde R\ln x_i$: $\bar s_i=\tilde s_i-\tilde R\ln x_i$. Como $\ln x_i<0$, la entropía parcial es mayor que la del puro.`,
      L`En $\bar h_i=\mu_i+T\bar s_i$ los logaritmos se cancelan: $\bar h_i=\tilde h_i$ y no hay calor de mezcla. Con $\bar u_i=\bar h_i-p\bar v_i$, tampoco cambia la energía interna.`,
      L`En $g$ y $f$ el término se queda: $\bar g_i=\tilde g_i+\tilde RT\ln x_i$, y lo mismo en $\bar f_i$ de Helmholtz.`,
      L`Al diluir, $\mu_i$ cae sin límite: $\ln x_i\to-\infty$. Por eso las sustancias tienden a mezclarse y por eso la pureza del 100 % es inalcanzable.`,
    ],
    formulas: [
      f(L`\bar v_i=\tilde v_i,\quad\bar u_i=\tilde u_i,\quad\bar h_i=\tilde h_i`, 'Lo que no cambia', 'deduce', 'Mezcla ideal'),
      f(L`\bar s_i=\tilde s_i-\tilde R\ln x_i,\qquad\bar g_i=\tilde g_i+\tilde RT\ln x_i`, 'Lo que sí cambia', 'deduce', 'Mezcla ideal'),
    ],
    trampa: L`Decir que en la mezcla ideal «todas las parciales coinciden con las molares». Fallan $s$, $g$ y $f$. La pregunta de 2019 era cuál no se conserva: la entropía.`,
  },
  {
    id: 'entropia-mezcla', titulo: 'Entropía y Gibbs de mezcla',
    idea: 'Mezclar especies distintas a igual T y p sube la entropía y baja el Gibbs. Es la cuestión que más ha caído.',
    teoria: [
      L`Compara antes (cada uno puro a $T$ y $p$) con después (mezclados a la misma $T$ y $p$). El final es $\sum n_i\bar s_i$ por Euler y el inicial $\sum n_i\tilde s_i$. La resta da $\Delta S_m=-\tilde R\sum n_i\ln x_i$.`,
      L`Es siempre positiva: cada $\ln x_i$ es negativo y lleva un menos delante. Para el Gibbs, $\Delta G_m=\Delta H_m-T\Delta S_m$ con $\Delta H_m=0$: $\Delta G_m=\tilde RT\sum n_i\ln x_i<0$. La mezcla es espontánea.`,
      L`La presión no aparece. Te la dan para que dudes: solo importa que sea la misma al principio y al final. Escríbelo en el examen.`,
      L`Con dos componentes, por mol de mezcla, $\Delta\tilde s=-\tilde R[x\ln x+(1-x)\ln(1-x)]$. Es una curva simétrica y cóncava, con máximo en $x=1/2$ de valor $\tilde R\ln2=5{,}76$ kJ/(kmol K). Con $k$ componentes el máximo está en $x_i=1/k$ y vale $\tilde R\ln k$.`,
      L`En P2 de 2026 pedían demostrar ese máximo. La derivada nula solo prueba que hay un extremo: hace falta $-\tilde R/[x(1-x)]<0$ para decir que es máximo. Y es máximo por mol total, con $n$ fijo.`,
      L`Paradoja de Gibbs: si a los dos lados del tabique hay el mismo gas a la misma $T$ y $p$, no hay especies que distinguir y $\Delta S=0$. La fórmula solo vale entre especies diferentes.`,
    ],
    formulas: [
      f(L`\Delta S_m=-\tilde R\sum_i n_i\ln x_i>0`, 'Entropía de mezcla', 'deduce', L`Mezcla ideal, misma $T$ y $p$ antes y después`),
      f(L`\Delta G_m=\tilde RT\sum_i n_i\ln x_i=-T\,\Delta S_m<0`, 'Gibbs de mezcla', 'deduce', 'Lo mismo'),
    ],
    trampa: L`Usar los moles totales con un solo logaritmo, olvidar un componente o poner $T$ en °C en $\Delta G$. Y dejar la demostración del máximo en la primera derivada.`,
    ejemplo: L`1 kmol de He y 3 de Ne a 300 K: $\Delta S=8{,}314(1{,}3863+3\cdot0{,}2877)=18{,}70$ kJ/K y $\Delta G=-5610$ kJ.`,
  },
  {
    id: 'dalton-amagat', titulo: 'Mezclas de gases ideales: Dalton y Amagat',
    idea: L`Dalton reparte la presión y Amagat reparte el volumen. En gases ideales los dos reparten con $x_i$.`,
    teoria: [
      L`Dalton: cada gas llena todo el volumen como si estuviera solo, a su presión parcial $p_i=x_ip$. Las presiones parciales suman la total.`,
      L`Amagat: cada gas ocupa un trozo $V_i=x_iV$ a la presión total. Los volúmenes parciales suman el total.`,
      L`Con gases ideales los dos modelos dan el mismo resultado. Con gases reales no: en uno evalúas $Z_i$ a la presión parcial y en el otro a la total.`,
      L`La regla que resuelve los problemas: la entropía parcial de un gas ideal es la del puro a su presión parcial, $\bar s_i(T,p)=\tilde s_i(T,p_i)$. La energía interna y la entalpía solo dependen de $T$, así que ahí la presión parcial da igual.`,
      L`Con ella, la entropía de mezcla se entiende sin fórmulas: cada gas pasa de $p$ a $x_ip$, como en una expansión libre isoterma.`,
    ],
    formulas: [
      f(L`p_i=x_ip\ \text{(Dalton)},\qquad V_i=x_iV\ \text{(Amagat)}`, 'Presión y volumen parciales', 'deduce', 'Mezcla de gases ideales'),
      f(L`\bar s_i(T,p)=\tilde s_i(T,p_i)`, 'Entropía a la presión parcial', 'deduce', 'Cualquier cambio de estado con mezcla'),
    ],
    trampa: L`Combinar presión parcial y volumen parcial en la misma ecuación, $p_iV_i=n_i\tilde RT$. Con $p_i$ va todo $V$; con $V_i$ va toda $p$.`,
    ejemplo: L`Aire a 1 bar: el O₂ tiene $p=0{,}21$ bar ocupando todo el volumen, o 1 bar ocupando el 21 % del volumen.`,
  },
  {
    id: 'cambio-estado', titulo: 'Cambios de estado de una mezcla de gases perfectos',
    idea: L`Lleva cada gas por separado desde su estado puro inicial hasta $T$ final y su presión parcial, y suma.`,
    teoria: [
      L`Si la composición no cambia durante el proceso (aire que se comprime), la mezcla es un gas perfecto más, con $\tilde c_{p,m}=\sum x_i\tilde c_{p,i}$. La entropía de mezcla ya estaba antes y no se suma.`,
      L`Si los gases entran separados y salen mezclados, trabaja por componente: $\Delta S_i=n_i\left[\tilde c_{p,i}\ln\frac{T_2}{T_{1,i}}-\tilde R\ln\frac{x_ip_2}{p_{1,i}}\right]$.`,
      L`La energía va aparte y es más fácil: en mezcla ideal no hay calor de mezcla. En un compresor adiabático, $|\dot W|=\dot n\,\tilde c_{p,m}(T_2-T_1)$. En un depósito rígido y aislado, $\Delta U=0$ da la temperatura final con los $\tilde c_v$.`,
      L`Orden de trabajo: primer principio para $T_2$ (o el trabajo), gas ideal para $p_2$, presiones parciales, entropías y suma.`,
      L`Comprobación: en un sistema adiabático la entropía total debe crecer. Puedes separarla en «calentar y comprimir» más «mezclar» y ver que cada parte cuadra.`,
    ],
    formulas: [
      f(L`\Delta S=\sum_i n_i\left[\tilde c_{p,i}\ln\frac{T_2}{T_{1,i}}-\tilde R\ln\frac{x_ip_2}{p_{1,i}}\right]`, 'Entropía con mezcla y cambio de T y p', 'deduce', 'Compresores y depósitos donde entran gases distintos'),
      f(L`\sum_i n_i\tilde c_{v,i}(T-T_{1,i})=0`, 'Temperatura final en depósito rígido y aislado', 'deduce', 'Gases a distinta temperatura que se mezclan'),
    ],
    trampa: L`Usar la presión total de salida para cada gas: te comes el término de mezcla. O sumarlo dos veces, con presiones parciales y además $-\tilde R\sum n_i\ln x_i$.`,
    ejemplo: L`1 mol de A a 50 °C y 1 mol de B a 25 °C con el mismo $\tilde c_v$, en depósito aislado: $T=37{,}5$ °C, la media, porque pesan igual.`,
  },
  {
    id: 'excesos', titulo: 'Propiedades de exceso y mezcla regular',
    idea: 'El exceso es lo que se aparta la mezcla real de la ideal: el hueco entre la curva y la recta.',
    teoria: [
      L`Propiedad de exceso = mezcla real menos mezcla ideal, a las mismas $T$, $p$ y composición. En volumen es la distancia vertical entre la curva $\tilde v_m(x_B)$ y la recta que une los dos puros.`,
      L`Para $\tilde v_m=a+bx_B-cx_B^2$: los puros son $a$ y $a+b-c$, la recta ideal $a+(b-c)x_B$ y el exceso $\tilde v^E=c\,x_B(1-x_B)$. Es nulo en los puros y máximo en valor absoluto en $x_B=1/2$, donde vale $c/4$.`,
      L`Exceso positivo: al mezclar se dilata. Negativo: se contrae, como el agua con etanol.`,
      L`La mezcla regular tiene entropía de mezcla ideal pero entalpía de mezcla no nula: $\Delta H_m=n\,\Omega\,x_ax_b$. Si $\Omega>0$ las especies se llevan mal y mezclar absorbe calor; si $\Omega<0$, se atraen y se desprende.`,
      L`Derivando $\Delta G_m$ respecto de $n_a$ con $n_b$ fijo sale $\mu_a=\mu_a^*+\Omega(1-x_a)^2+\tilde RT\ln x_a$. Prueba de cordura: con $x_a\to1$ debe quedar $\mu_a^*$, y con $\Omega=0$, la mezcla ideal.`,
    ],
    formulas: [
      f(L`\tilde z^E=\tilde z_m-\tilde z_m^{\,id}`, 'Propiedad de exceso', 'memoriza', 'Comparar con la mezcla ideal'),
      f(L`\mu_a=\mu_a^*+\Omega(1-x_a)^2+\tilde RT\ln x_a`, 'Mezcla regular', 'deduce', L`Te dan $\Delta H_m=n\Omega x_ax_b$`),
    ],
    trampa: L`Derivar $\Delta\tilde g$ respecto de $x_a$ en lugar de $\Delta G$ respecto de $n_a$. Así sale $\ln\frac{x_a}{1-x_a}$, que era la clave oficial del test de 2021 y no cumple el límite del puro.`,
  },
  {
    id: 'kay', titulo: 'Mezclas de gases reales: factor Z y regla de Kay',
    idea: L`Si la mezcla es ideal, $Z$ de la mezcla es la media de los $Z_i$. Kay es el atajo: un solo gas con $T_c$ y $p_c$ promediadas.`,
    teoria: [
      L`Los gases pueden ser reales y la mezcla ideal. Entonces los volúmenes se suman a la misma $T$ y $p$: $V=\sum n_i\tilde v_i(T,p)$, que es el modelo de Amagat.`,
      L`Con $p\tilde v_i=Z_i\tilde RT$ resulta $pV=n\tilde RT\,Z_m$ con $Z_m=\sum x_iZ_i$. Cada $Z_i$ se evalúa a la presión total. Con la presión parcial estarías usando Dalton, que para gases reales da otra cosa.`,
      L`Ejemplo del anexo (problema 68): con van der Waals truncado, $Z_i=1+\frac{p_{r}}{8T_{r}}\left(1-\frac{27}{8T_{r}}\right)$, cada componente tiene sus propias coordenadas reducidas $T/T_{c,i}$ y $p/p_{c,i}$.`,
      L`Regla de Kay: inventa un gas único con $T_c'=\sum x_iT_{c,i}$ y $p_c'=\sum x_ip_{c,i}$, calcula $T_r$ y $p_r$ con ellas y lee $Z$ una sola vez en el diagrama generalizado.`,
      L`Kay es una aproximación razonable cuando los componentes se parecen. No promedia factores $Z$: promedia coordenadas críticas.`,
    ],
    formulas: [
      f(L`pV=n\tilde RT\,Z_m,\qquad Z_m=\sum_i x_iZ_i(T,p)`, 'Compresibilidad de la mezcla ideal', 'deduce', 'Mezcla ideal de gases reales'),
      f(L`T_c'=\sum_i x_iT_{c,i},\qquad p_c'=\sum_i x_ip_{c,i}`, 'Regla de Kay', 'memoriza', L`Leer $Z$ una sola vez en el diagrama`),
    ],
    trampa: L`Promediar con fracciones másicas, o dividir $p$ por $p_{c,i}$ de un solo componente al entrar en el diagrama.`,
    ejemplo: L`Metano y etano al 50 %: $T_c'=248$ K, $p_c'=47{,}4$ bar. A 300 K y 47 bar: $T_r=1{,}21$ y $p_r=0{,}99$.`,
  },
  {
    id: 'equilibrio-fases', titulo: 'Equilibrio de fases con varios componentes',
    idea: L`Cada especie se reparte hasta que su $\mu$ es el mismo en todas las fases.`,
    teoria: [
      L`Pasa $dn_i$ moles del componente $i$ de la fase 1 a la 2, a $T$ y $p$ fijas. El cambio de Gibbs es $dG=(\mu_i^{(2)}-\mu_i^{(1)})\,dn_i$.`,
      L`Si $\mu_i^{(1)}>\mu_i^{(2)}$, el traspaso baja $G$ y ocurre solo. En el equilibrio ningún traspaso puede bajar $G$, así que $\mu_i^{(1)}=\mu_i^{(2)}$ para cada componente que pueda pasar.`,
      L`Es la generalización de $g_1=g_2$ de una sustancia pura. Se iguala componente a componente: no se igualan $\mu_A$ con $\mu_B$, ni las composiciones de las fases.`,
      L`A la misma $T$ y con la misma referencia, igualar potenciales es igualar fugacidades: $\bar f_i^{(1)}=\bar f_i^{(2)}$.`,
      L`Aplicación directa: en una nube, el agua líquida y el vapor del aire tienen la misma $\mu$. De ahí salen la saturación y la regla de las fases.`,
    ],
    formulas: [f(L`\mu_i^{(1)}=\mu_i^{(2)}=\dots\quad\Longleftrightarrow\quad\bar f_i^{(1)}=\bar f_i^{(2)}`, 'Equilibrio de fases', 'memoriza', 'Un componente presente en varias fases')],
    trampa: L`Pensar que en el equilibrio las concentraciones se igualan. Se iguala $\mu_i$; en el aire saturado hay un 3 % de vapor y en el charco, un 100 % de agua.`,
  },
];

/* ───────────────────────────── PREGUNTAS ───────────────────────────── */
const preguntas = [
  Q('comp-1', 'composicion', 1, L`Una mezcla tiene la mitad de los moles de H₂ ($M=2$) y la mitad de O₂ ($M=32$). ¿Qué fracción másica tiene el H₂?`,
    ['0,059', '0,50', '0,94', '0,063'], L`$M=17$ kg/kmol y $y=0{,}5\cdot2/17=0{,}059$. El 0,063 es $2/32$: compara masas entre sí, no con el total.`),
  Q('comp-2', 'composicion', 1, L`Tienes las fracciones másicas $y_i$ y quieres la masa molar de la mezcla. ¿Qué expresión vale?`,
    [L`$1/M=\sum y_i/M_i$`, L`$M=\sum y_iM_i$`, L`$M=\sum M_i/k$`, L`$1/M=\sum M_i/y_i$`], L`$n/m=\sum (m_i/M_i)/m=\sum y_i/M_i$. La media $\sum(\cdot)M_i$ solo vale con fracciones molares.`),

  Q('parcial-1', 'parcial', 1, L`¿Qué se mantiene constante al calcular $\bar h_A$ en una mezcla de A y B?`,
    [L`$T$, $p$ y $n_B$`, L`$T$, $p$ y $x_B$`, L`$S$, $p$ y $n_B$`, L`$T$, $V$ y $n_B$`], L`Propiedad molar parcial es derivar a $T$, $p$ y demás moles fijos. Con $x_B$ fijo no podrías añadir A sin añadir B. A $S$ y $p$ fijas la derivada de $H$ es $\mu_A$, no $\bar h_A$.`),
  Q('parcial-2', 'parcial', 2, 'Un alumno calcula un volumen molar parcial y le sale negativo. ¿Qué le dices?',
    ['Puede ser: la mezcla se contrae al añadirlo', 'Imposible: ningún volumen es negativo', 'Solo ocurre si ha usado fracciones másicas', L`Imposible, porque violaría el teorema de Euler`], L`$\bar v_i$ es una variación de $V$, no el tamaño de las moléculas. Euler solo exige que la suma ponderada dé el volumen total, que sí es positivo.`),
  Q('parcial-3', 'parcial', 2, L`Dan $\tilde v_m(x_B)$ y un compañero afirma que $\bar v_B=d\tilde v_m/dx_B$. ¿Dónde está el fallo?`,
    [L`Hay que derivar $n\tilde v_m$ respecto de $n_B$ con $n_A$ fijo`, L`Falta multiplicar la derivada por la fracción $x_B$`, L`Tendría que derivar respecto de $x_A$, no de $x_B$`, L`Ninguno: es la definición de volumen molar parcial`], L`La derivada $d\tilde v_m/dx_B$ es $\bar v_B-\bar v_A$, la diferencia entre las dos parciales. La definición usa la propiedad total y los moles.`),
  Q('parcial-5', 'parcial', 2, L`$V=a(n_A+n_B)+b\,n_B-c\,\frac{n_B^2}{n_A+n_B}$. ¿Cuánto vale $\bar v_A$?`,
    [L`$a+c\,x_B^2$`, L`$a-c\,x_B^2$`, L`$a$`, L`$a+c\,x_B$`], L`Al derivar $-c\,n_B^2/(n_A+n_B)$ respecto de $n_A$ salen dos menos: el de delante y el del cociente. Queda $+c\,n_B^2/n^2=c\,x_B^2$. Con $x_B=0$ da $a$, el puro. Era P2 de 2018.`),

  Q('euler-1', 'euler', 1, L`¿Cuándo es cierto $V=\sum n_i\bar v_i$?`,
    ['En cualquier mezcla', 'Solo en mezclas ideales', 'Solo en mezclas de gases ideales', 'Solo si el volumen de mezcla es nulo'], L`Euler solo pide que $V$ sea extensiva a $T$ y $p$ fijas. Lo que exige mezcla ideal (o volumen de mezcla nulo) es la suma con los volúmenes de los puros.`),
  Q('euler-3', 'euler', 2, L`En una binaria mides $\tilde v_m=25$, $x_A=0{,}4$ y $\bar v_A=19$ cm³/mol. ¿Cuánto vale $\bar v_B$?`,
    ['29 cm³/mol', '31 cm³/mol', '34 cm³/mol', '22 cm³/mol'], L`$25=0{,}4\cdot19+0{,}6\,\bar v_B$, luego $\bar v_B=17{,}4/0{,}6=29$. El 34 sale de intercambiar las fracciones, y el 31 de suponer que la media es aritmética.`),
  Q('euler-4', 'euler', 3, L`Te dan $U=A+Bn_2+Cn_2^{3/2}+Dn_2^2$ para una cantidad fija de componente 1. ¿Por qué no vale decir $\bar u_1=(\partial U/\partial n_1)=0$?`,
    [L`Porque $A$, $B$, $C$ y $D$ dependen de $n_1$, aunque no se vea`, L`Porque $U$ no es una propiedad extensiva de la mezcla`, L`Porque a $T$ y $p$ fijas no se puede variar $n_1$`, L`Sí vale: el disolvente no aporta energía interna`], L`La fórmula está ajustada para un $n_1$ concreto. Con $n_2=0$ queda $U=A$, la energía del disolvente puro, que claramente depende de $n_1$. La salida es Euler: $\bar u_1=(U-n_2\bar u_2)/n_1$ (P2 de 2022).`),

  Q('tangente-1', 'tangente', 1, L`Tienes la curva $\tilde v_m$ frente a $x_B$ y trazas la tangente en $x_B=0{,}3$. ¿Qué lees donde corta el eje $x_B=1$?`,
    [L`$\bar v_B$ en la mezcla de $x_B=0{,}3$`, L`El volumen molar de B puro`, L`$\bar v_A$ en la mezcla de $x_B=0{,}3$`, L`El volumen de exceso de la mezcla`], L`Los cortes de la tangente son las parciales a la composición del punto. El volumen de B puro es el extremo de la curva.`),
  Q('tangente-2', 'tangente', 2, L`En cierta composición la curva $\tilde v_m(x_B)$ tiene un máximo. ¿Qué cumplen ahí las parciales?`,
    [L`$\bar v_A=\bar v_B=\tilde v_m$`, L`$\bar v_A=\bar v_B=0$`, L`$\bar v_A=\tilde v_A$ y $\bar v_B=\tilde v_B$`, L`$\bar v_A=-\bar v_B$`], L`Tangente horizontal: corta los dos bordes a la misma altura. En fórmulas, $\bar v_B-\bar v_A=\tilde v_m'=0$.`),
  Q('tangente-3', 'tangente', 2, L`$\tilde v_m=18+8x-2x^2$ (cm³/mol, $x=x_B$). ¿Cuánto vale $\bar v_A$ en $x=0{,}5$?`,
    ['18,5', '18', '21,5', '17,5'], L`$\tilde v_m=21{,}5$ y $\tilde v_m'=8-2=6$: $21{,}5-0{,}5\cdot6=18{,}5$. También $a+cx^2=18+2\cdot0{,}25$. El 18 es el puro y el 21,5 la mezcla.`),

  Q('mu-1', 'potencial-quimico', 1, L`¿Con qué propiedad molar parcial se identifica $\mu_i$?`,
    ['Con la de Gibbs', 'Con la energía interna', 'Con la de Helmholtz', 'Con las cuatro'], L`Las cuatro derivadas valen $\mu_i$, pero solo la de $G$ se hace a $T$ y $p$ fijas, que es la definición de parcial. Las otras parciales son distintas de $\mu_i$.`),
  Q('mu-2', 'potencial-quimico', 2, L`¿Cuál de estas igualdades es falsa?`,
    [L`$\mu_i=(\partial H/\partial n_i)_{T,p}$`, L`$\mu_i=(\partial U/\partial n_i)_{S,V}$`, L`$\mu_i=(\partial F/\partial n_i)_{T,V}$`, L`$\mu_i=(\partial G/\partial n_i)_{T,p}$`], L`Las variables naturales de $H$ son $S$ y $p$. A $T$ y $p$ fijas la derivada de $H$ es $\bar h_i=\mu_i+T\bar s_i$.`),
  Q('mu-4', 'potencial-quimico', 3, L`¿Qué relación une $\mu_i$ con la energía interna molar parcial?`,
    [L`$\bar u_i=\mu_i+T\bar s_i-p\bar v_i$`, L`$\bar u_i=\mu_i-T\bar s_i+p\bar v_i$`, L`$\bar u_i=\mu_i+T\bar s_i+p\bar v_i$`, L`$\bar u_i=\mu_i$`], L`De $G=U-TS+pV$ se deriva a $T,p$ fijas: $\mu_i=\bar u_i-T\bar s_i+p\bar v_i$. Despeja.`),

  Q('gd-1', 'gibbs-duhem', 1, L`A $T$ y $p$ constantes, en una binaria con $x_A=0{,}25$, $\mu_A$ sube 300 J/mol. ¿Qué hace $\mu_B$?`,
    ['Baja 100 J/mol', 'Baja 300 J/mol', 'Baja 900 J/mol', 'Sube 100 J/mol'], L`$x_A\,d\mu_A+x_B\,d\mu_B=0$ da $d\mu_B=-\frac{0{,}25}{0{,}75}300=-100$ (para cambios pequeños). El abundante apenas se mueve; el escaso, mucho.`),
  Q('gd-2', 'gibbs-duhem', 2, L`¿Qué compruebas con Gibbs-Duhem que Euler no detecta?`,
    ['Que las parciales varían de forma compatible', 'Que la suma ponderada recupera la mezcla', 'Que la mezcla cumple Lewis-Randall', 'Que las unidades de las parciales cuadran'], L`Euler mira el valor en una composición; Gibbs-Duhem mira cómo cambian las dos parciales al variarla: $x_Ad\bar z_A+x_Bd\bar z_B=0$.`),

  Q('desde-mu-1', 'todo-desde-mu', 1, L`Conoces $\mu_i(T,p,x)$. ¿Cómo sacas el volumen molar parcial?`,
    [L`$(\partial\mu_i/\partial p)_{T,x}$`, L`$-(\partial\mu_i/\partial p)_{T,x}$`, L`$-(\partial\mu_i/\partial T)_{p,x}$`, L`$(\partial\mu_i/\partial x_i)_{T,p}$`], L`Derivadas cruzadas de $G$: $\partial V/\partial n_i=\partial\mu_i/\partial p$. La de $T$ con signo menos es la entropía.`),
  Q('desde-mu-2', 'todo-desde-mu', 2, L`¿Qué expresión da $F$ de una mezcla usando solo los $\mu_i$ y sus derivadas?`,
    [L`$\sum n_i(\mu_i-p\,\partial\mu_i/\partial p)$`, L`$\sum n_i(\mu_i-T\,\partial\mu_i/\partial T)$`, L`$\sum n_i(\mu_i+p\,\partial\mu_i/\partial p)$`, L`$\sum n_i\mu_i$`], L`$F=G-pV$, con $\bar v_i=\partial\mu_i/\partial p$ y Euler. La que resta el término de $T$ es la entalpía, y la suma sin más es $G$.`),

  Q('fug-1', 'fugacidad', 1, 'La fugacidad de un gas puro…',
    ['tiene unidades de presión y tiende a p a baja presión', 'es adimensional y tiende a 1 a baja presión', 'tiene unidades de presión y siempre es menor que p', 'es la presión parcial del gas dentro de una mezcla'], L`Lo adimensional que tiende a 1 es el coeficiente $\nu=f/p$. Y $f$ puede superar a $p$ a presiones muy altas, donde mandan las repulsiones.`),
  Q('fug-2', 'fugacidad', 2, L`¿Por qué no basta $d\mu=\tilde RT\,d\ln f$ para definir la fugacidad?`,
    ['Deja libre un factor constante en f', 'Solo vale para gases ideales', 'Falta decir que la presión es constante', 'No fija las unidades de μ'], L`Multiplicar $f$ por cualquier constante (a $T$ fija) no cambia $d\ln f$. El límite $f/p\to1$ con $p\to0$ es lo que fija la escala.`),
  Q('fug-3', 'fugacidad', 2, 'Un gas real a presión moderada, por debajo de su temperatura de Boyle, tiene f < p. ¿Qué lo explica?',
    ['Dominan las atracciones entre moléculas', 'Dominan las repulsiones entre moléculas', 'Hay menos moles que en el gas ideal', 'El gas está empezando a condensar'], L`Las atracciones hacen $Z<1$, el integrando $(Z-1)/p$ es negativo y $\ln(f/p)<0$. No hace falta estar cerca de condensar.`),
  Q('fug-4', 'fugacidad', 3, L`Agua líquida y su vapor están en equilibrio a 25 °C. ¿Cuánto vale aproximadamente la fugacidad del líquido?`,
    [L`$p^*(25\ ^\circ\text C)$`, 'La presión atmosférica', 'Cero, porque no es un gas', L`$\rho\tilde RT/M$ del líquido`], L`En equilibrio las $\mu$ son iguales, luego las fugacidades también. La del vapor saturado, casi ideal a esa presión, es $p^*$.`),

  Q('fugz-1', 'fugacidad-z', 2, L`¿Qué integras para obtener $\ln(f/p)$?`,
    [L`$(Z-1)/p$ desde $0$ hasta $p$`, L`$Z/p$ desde $0$ hasta $p$`, L`$Z-1$ desde $0$ hasta $p$`, L`$(Z-1)/p$ desde $p^0=1$ bar hasta $p$`], L`Integrar $Z/p$ diverge en 0. Y empezar en 1 bar supone que $f=p$ a 1 bar, que es solo aproximado: lo exacto es $f/p=1$ en $p\to0$.`),
  Q('fugz-2', 'fugacidad-z', 2, L`Un gas cumple $Z=1+Kp$ con $K=-0{,}004$ bar⁻¹. ¿Fugacidad a 50 bar?`,
    ['40,9 bar', '40,0 bar', '61,1 bar', '10,0 bar'], L`$\ln(f/p)=Kp=-0{,}2$ y $f=50e^{-0{,}2}=40{,}9$. El 40,0 es $Zp$: se parece porque $e^y\approx1+y$, pero no es la fugacidad. El 61,1 tiene el signo cambiado.`),
  Q('fugz-3', 'fugacidad-z', 3, 'Un gas está a su temperatura de Boyle y a baja presión. ¿Qué puedes decir de su fugacidad?',
    [L`$f\approx p$`, L`$f$ es nula`, L`$f<p$ con claridad`, L`$f$ es máxima`], L`En $T_B$ se anula el segundo coeficiente del virial: $Z\approx1$ a baja presión y la integral de $(Z-1)/p$ apenas aporta.`),

  Q('ideal-1', 'mezcla-ideal', 1, 'En un test preguntan qué es una mezcla ideal. ¿Qué marcas?',
    [L`La que cumple $\bar f_i=x_i\tilde f_i$`, 'La formada por gases ideales', 'La que tiene todas las parciales iguales a las molares', L`La que cumple $Z_m=1$`], L`Es la regla de Lewis-Randall. Las otras tres fallan: hay líquidos que forman mezclas ideales, la entropía parcial no coincide con la del puro, y $Z_m=1$ describe un gas ideal. Cayó en 2020 y 2021.`),
  Q('ideal-2', 'mezcla-ideal', 2, L`En Lewis-Randall, ¿a qué presión se evalúa la fugacidad del puro $\tilde f_i$?`,
    ['A la presión total de la mezcla', 'A la presión parcial del componente', 'A la presión de saturación', 'A 1 bar, el estado de referencia'], L`$\mu_i^*$ y $\tilde f_i$ son del puro a la misma $T$ y $p$ que la mezcla. La dilución ya la cuenta $x_i$; usar $p_i$ la contaría dos veces.`),
  Q('ideal-4', 'mezcla-ideal', 2, L`¿Hacia qué valor tiende $\bar f_i/(x_ip)$ cuando $p\to0$?`,
    ['A 1, en cualquier mezcla gaseosa', 'A 1, pero solo si la mezcla es ideal', L`A $x_i$`, 'A 0'], L`A baja presión toda mezcla gaseosa es de gases ideales y $\bar f_i=p_i$. Es parte de la definición de $\bar f_i$, no una hipótesis de idealidad.`),

  Q('cons-1', 'consecuencias-ideal', 1, 'Al formar una mezcla ideal a T y p constantes, ¿qué propiedad NO se conserva?',
    ['La entropía', 'La entalpía', 'El volumen', 'La energía interna'], L`$\bar s_i=\tilde s_i-\tilde R\ln x_i>\tilde s_i$. Las otras tres parciales son iguales a las del puro. Pregunta del test de 2019.`),
  Q('cons-4', 'consecuencias-ideal', 3, L`Mezclas idealmente dos líquidos a $T$ y $p$ constantes. Sobre la energía de Helmholtz total…`,
    [L`baja en $T\,\Delta S_m$`, 'no cambia, como la energía interna', L`sube en $T\,\Delta S_m$`, 'no se puede saber sin el volumen'], L`$\Delta F=\Delta U-T\Delta S=0-T\Delta S_m<0$. Como $\Delta V=0$, $\Delta F=\Delta G$.`),

  Q('smez-1', 'entropia-mezcla', 1, 'Se mezclan 1 kmol de He y 1 kmol de Ar a 300 K. Repites el ensayo a 10 bar en vez de a 1 bar. ¿Qué pasa con ΔS de mezcla?',
    ['Es la misma', 'Es diez veces menor', 'Baja en R ln 10 por kmol', 'Sube en R ln 10 por kmol'], L`Cada gas pasa de $p$ a $x_ip$: el cociente no depende de $p$. La presión es un dato señuelo siempre que sea la misma antes y después.`),
  Q('smez-2', 'entropia-mezcla', 2, 'Un alumno calcula ΔS = −3,2 kJ/K al mezclar dos gases aislados. ¿Diagnóstico?',
    ['Le falta el signo menos de la fórmula', 'La mezcla no es espontánea', 'Los gases son reales, no ideales', 'Ha usado T en °C'], L`$\sum n_i\ln x_i$ es negativo y la fórmula lleva un menos. En un sistema aislado $\Delta S<0$ es imposible. La temperatura ni siquiera aparece en $\Delta S_m$.`),
  Q('smez-3', 'entropia-mezcla', 2, 'Un tabique separa dos volúmenes iguales de N₂, a la misma T y p. Lo quitas. ¿ΔS?',
    ['Cero', L`$2n\tilde R\ln2$`, L`$n\tilde R\ln2$`, 'Negativa'], L`Paradoja de Gibbs: no hay especies distintas. El estado macroscópico final es el mismo que el inicial. $2n\tilde R\ln2$ sería con gases diferentes.`),
  Q('smez-4', 'entropia-mezcla', 2, L`Has demostrado que $d\Delta\tilde s/dx=0$ solo en $x=1/2$. ¿Qué falta para probar que es un máximo?`,
    [L`Ver que $-\tilde R/[x(1-x)]<0$`, L`Ver que $\Delta\tilde s(1/2)>0$`, 'Nada: el extremo único es máximo', 'Repetirlo para la fracción de B'], L`Un punto estacionario puede ser mínimo o inflexión. La segunda derivada negativa en todo $(0,1)$ prueba máximo global. La solución oficial de 2026 se paró antes.`),
  Q('smez-5', 'entropia-mezcla', 3, 'Tienes 2 kmol de A fijos y puedes añadir los de B que quieras. ¿Cuándo es máxima la entropía total de mezcla?',
    ['No hay máximo: crece siempre al añadir B', 'Con 2 kmol de B', 'Con 1 kmol de B', 'Cuando B es mucho menor que A'], L`El máximo en $x=1/2$ es por mol de mezcla, con $n$ fijo. Con $n_A$ fijo, $\partial\Delta S_m/\partial n_B=-\tilde R\ln x_B>0$ siempre. Matiz que da la nota máxima.`),
  Q('smez-6', 'entropia-mezcla', 3, 'Cuatro gases distintos, 1 kmol de cada uno, se mezclan a igual T y p. ¿ΔS total?',
    [L`$4\tilde R\ln4$`, L`$\tilde R\ln4$`, L`$4\tilde R\ln2$`, L`$\tilde R\ln\frac14$`], L`Cada $x_i=1/4$ y hay 4 kmol: $-\tilde R\cdot4\cdot\ln\frac14=4\tilde R\ln4$. Por kmol de mezcla es $\tilde R\ln4$, que es el máximo posible con cuatro especies.`),

  Q('dalton-1', 'dalton-amagat', 1, L`¿Cuál de estas ecuaciones de gas ideal es incorrecta para un componente de la mezcla?`,
    [L`$p_iV_i=n_i\tilde RT$`, L`$p_iV=n_i\tilde RT$`, L`$pV_i=n_i\tilde RT$`, L`$pV=n\tilde RT$`], L`Mezcla Dalton (presión parcial, volumen total) con Amagat (presión total, volumen parcial). Daría $x_i$ veces menos moles.`),
  Q('dalton-2', 'dalton-amagat', 2, L`Para hallar la entropía del N₂ en aire a $T$ y $p$, ¿a qué presión lo evalúas como puro?`,
    ['A su presión parcial', 'A la presión total', 'A 1 bar', 'Da igual: s solo depende de T'], L`$\bar s_i(T,p)=\tilde s_i(T,p_i)$. Lo que solo depende de $T$ en un gas ideal son $u$ y $h$.`),

  Q('cambio-1', 'cambio-estado', 2, L`En un compresor con dos entradas puras calculas $\Delta\dot S$ y te falta justo $-\dot n\tilde R\sum x_i\ln x_i$. ¿Qué has hecho?`,
    ['Usar la presión total de salida para cada gas', 'Usar la presión parcial de salida para cada gas', L`Olvidar el término $\tilde c_p\ln(T_2/T_1)$`, L`Usar $\tilde c_v$ en lugar de $\tilde c_p$`], L`Con $x_ip_2$ el término de mezcla ya va dentro. Con $p_2$ lo pierdes: en el problema 24 saldrían 3,79 en lugar de 9,56 W/K.`),
  Q('cambio-2', 'cambio-estado', 2, 'Aire (ya mezclado) se comprime de 1 a 8 bar. ¿Hay que añadir la entropía de mezcla de N₂ y O₂?',
    ['No: ya estaba en el estado inicial', 'Sí, porque son especies distintas', 'Sí, si la compresión es adiabática', 'Solo si cambia la temperatura'], L`La composición no cambia, así que el término $\ln x_i$ está igual antes y después y se va al restar. Trátalo como un gas único.`),
  Q('cambio-3', 'cambio-estado', 2, 'Dos gases a distinta temperatura se mezclan en un depósito rígido y aislado. ¿Con qué hallas T final?',
    [L`$\sum n_i\tilde c_{v,i}(T-T_i)=0$`, L`$\sum n_i\tilde c_{p,i}(T-T_i)=0$`, L`$\sum n_i\tilde c_{v,i}\ln(T/T_i)=0$`, L`$T=\sum x_iT_i$, siempre`], L`Rígido y aislado: $\Delta U=0$. La de logaritmos impondría $\Delta S=0$, que aquí es falso, y la media simple exige que todos los $\tilde c_v$ sean iguales.`),
  Q('cambio-4', 'cambio-estado', 3, L`En el compresor del problema 24 ($\tilde c_p$: 28,97 para O₂ y 37,19 para N₂), ¿qué conviene para gastar menos entre las mismas temperaturas?`,
    ['Más O₂', 'Más N₂', 'Mitad y mitad', 'Es indiferente'], L`$|\dot W|=\dot n(37{,}19-8{,}22x)\Delta T$ baja con $x_{O_2}$: 24,7 W por punto porcentual. La mitad y mitad maximiza la entropía de mezcla, no reduce el trabajo.`),

  Q('exc-2', 'excesos', 2, L`$\tilde v_m=a+bx_B-cx_B^2$ con $c>0$. ¿Dónde y cuánto vale el exceso máximo?`,
    [L`En $x_B=1/2$, vale $c/4$`, L`En $x_B=b/2c$, vale $b^2/4c$`, L`En $x_B=1/2$, vale $c/2$`, L`En $x_B=1$, vale $c$`], L`$\tilde v^E=c\,x_B(1-x_B)$. El punto $b/2c$ es el máximo de $\tilde v_m$, no del exceso.`),
  Q('exc-3', 'excesos', 3, L`Una solución da $\mu_a=\mu_a^*+\Omega(1-2x_a)+\tilde RT\ln\frac{x_a}{1-x_a}$. ¿Qué límite la descarta?`,
    [L`$x_a\to1$: debería quedar $\mu_a^*$ y diverge`, L`$x_a\to0$: debería quedar $\mu_a^*$ y diverge`, L`$T\to0$: debería anularse todo`, L`$\Omega\to0$: debería quedar $\mu_a^*$`], L`Con a puro no puede haber corrección. Es el resultado de derivar respecto de $x_a$ con $n$ fijo. Cuando $x_a\to0$ divergir a $-\infty$ sí es correcto.`),
  Q('exc-4', 'excesos', 2, L`Una mezcla regular tiene $\Omega>0$. Al mezclar a $T$ y $p$ constantes…`,
    ['absorbe calor del entorno', 'cede calor al entorno', 'no intercambia calor', 'reduce su entropía'], L`$\Delta H_m=n\Omega x_ax_b>0$ y a $p$ constante $Q=\Delta H$. La entropía de mezcla sigue siendo la ideal, positiva.`),

  Q('kay-2', 'kay', 2, L`En $Z_m=\sum x_iZ_i$ para una mezcla ideal de gases reales, cada $Z_i$ va a…`,
    [L`$T$ y presión total`, L`$T$ y presión parcial`, L`$T_c'$ y $p_c'$ de Kay`, L`$T$ y 1 bar`], L`Mezcla ideal: volúmenes de los puros a la misma $T$ y $p$ que la mezcla (Amagat). Con $p_i$ sería Dalton.`),
  Q('kay-3', 'kay', 2, L`Metano ($T_c=190{,}6$ K) y etano ($T_c=305{,}4$ K) al 50 % en moles, a 300 K. ¿Qué $T_r$ usas con Kay?`,
    ['1,21', '1,28', '1,57', '0,98'], L`$T_c'=248$ K y $T_r=300/248=1{,}21$. El 1,28 es la media de las dos $T_r$ (1,57 y 0,98): no es lo mismo promediar inversos.`),

  Q('eqf-1', 'equilibrio-fases', 1, 'Aire saturado sobre un charco de agua, en equilibrio. ¿Qué es igual en las dos fases, además de T y p?',
    ['El potencial químico del agua', 'La fracción molar de agua', 'La entropía molar del agua', 'El potencial del agua y el del aire'], L`Se iguala $\mu$ de cada especie entre fases. La fracción es ~0,03 en el aire y ~1 en el líquido, y la entropía del vapor es mucho mayor.`),
  Q('eqf-3', 'equilibrio-fases', 3, L`¿Cuándo $\mu_i^{(1)}=\mu_i^{(2)}$ equivale a $\bar f_i^{(1)}=\bar f_i^{(2)}$?`,
    ['A igual T y con la misma referencia', 'Solo si las dos fases son mezclas ideales', 'Solo si una de las fases es gaseosa', L`Solo si $x_i$ es igual en ambas`], L`$\mu_i=\mu_i^0(T)+\tilde RT\ln(\bar f_i/f^0)$ en las dos fases: con el mismo $\mu_i^0$ y $T$, a igual $\mu$ igual $\bar f$. No depende de la idealidad.`),
];

/* ──────────────────────────── DERIVACIONES ──────────────────────────── */
const derivaciones = [
  {
    id: 'der-euler', concepto: 'euler', titulo: 'Teorema de Euler', nivel: 2, origen: null,
    pide: L`Demuestra que para cualquier propiedad extensiva $Z(T,p,n_1,n_2,\dots)$ se cumple $\tilde z_m=\sum_i x_i\bar z_i$.`,
    pasos: [
      D('Expresa matemáticamente que Z es extensiva.', L`Z(T,p,\lambda n_1,\lambda n_2,\dots)=\lambda\,Z(T,p,n_1,n_2,\dots)`, L`Si multiplico todos los moles por $\lambda$ sin tocar $T$ ni $p$, $Z$ se multiplica por $\lambda$: homogénea de grado 1.`,
        [[L`Z(\lambda T,\lambda p,\lambda n_1,\dots)=\lambda\,Z(T,p,n_1,\dots)`, L`$T$ y $p$ son intensivas: no se escalan al hacer el sistema mayor.`], [L`Z(T,p,\lambda n_1,\lambda n_2,\dots)=Z(T,p,n_1,n_2,\dots)`, 'Eso es ser intensiva (grado 0).']]),
      D(L`Deriva los dos lados respecto de $\lambda$.`, L`\sum_i\left(\frac{\partial Z}{\partial(\lambda n_i)}\right)_{T,p,n_j}n_i=Z`, L`Regla de la cadena: la derivada interna de $\lambda n_i$ respecto de $\lambda$ es $n_i$. A la derecha queda $Z$.`,
        [[L`\sum_i\left(\frac{\partial Z}{\partial(\lambda n_i)}\right)_{T,p,n_j}\lambda=Z`, L`La derivada de $\lambda n_i$ respecto de $\lambda$ es $n_i$, no $\lambda$.`], [L`\sum_i\left(\frac{\partial Z}{\partial(\lambda n_i)}\right)_{T,p,n_j}n_i=0`, L`El lado derecho es $\lambda Z$; su derivada es $Z$, no 0.`]]),
      D(L`Particulariza $\lambda$ para reconocer las propiedades molares parciales.`, L`Z=\sum_i n_i\left(\frac{\partial Z}{\partial n_i}\right)_{T,p,n_j}=\sum_i n_i\bar z_i`, L`Vale para todo $\lambda$; con $\lambda=1$ las derivadas son la definición de $\bar z_i$.`,
        [[L`Z=\sum_i n_i\left(\frac{\partial Z}{\partial n_i}\right)_{T,V,n_j}=\sum_i n_i\bar z_i`, L`Una parcial se toma a $T$ y $p$ constantes, no a $V$.`], [L`Z=\sum_i n_i\tilde z_i`, L`Con las molares de los puros solo vale si la propiedad no cambia al mezclar.`]]),
      D('Pasa a la propiedad por mol de mezcla.', L`\tilde z_m=\frac Zn=\sum_i x_i\bar z_i`, L`Divido por $n=\sum n_i$ y $x_i=n_i/n$.`,
        [[L`\tilde z_m=\frac Zn=\sum_i\bar z_i`, 'Falta ponderar cada parcial con su fracción molar.'], [L`\tilde z_m=\frac Zn=\sum_i\frac{\bar z_i}{x_i}`, L`Al dividir $n_i$ por $n$ aparece $x_i$ multiplicando, no dividiendo.`]]),
    ],
    cierre: L`No se ha usado ninguna hipótesis de idealidad. Por eso sirve para comprobar cualquier pareja de parciales: su suma ponderada debe devolver el enunciado.`,
  },
  {
    id: 'der-tangente', concepto: 'tangente', titulo: 'Las parciales con la tangente', nivel: 2, origen: 'Colección, problema 23 (ampliación)',
    pide: L`Una mezcla binaria tiene volumen molar $\tilde v_m(x_B)$. Demuestra que los cortes de la tangente con $x_B=0$ y $x_B=1$ son $\bar v_A$ y $\bar v_B$.`,
    pasos: [
      D(L`Escribe el volumen total y aplica la definición de $\bar v_A$.`, L`\bar v_A=\left(\frac{\partial(n\tilde v_m)}{\partial n_A}\right)_{n_B}=\tilde v_m+n\,\frac{d\tilde v_m}{dx_B}\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}`, L`$V=n\tilde v_m$ con $n=n_A+n_B$: derivo el producto, y $\partial n/\partial n_A=1$.`,
        [[L`\bar v_A=\left(\frac{\partial\tilde v_m}{\partial n_A}\right)_{n_B}=\frac{d\tilde v_m}{dx_B}\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}`, 'Se deriva la propiedad total, no la molar.'], [L`\bar v_A=n\,\frac{d\tilde v_m}{dx_B}\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}`, L`Falta el término de derivar $n$, que da $\tilde v_m$.`]]),
      D(L`Calcula cómo cambia $x_B$ al añadir A.`, L`\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}=-\frac{n_B}{n^2}=-\frac{x_B}{n}`, L`$x_B=n_B/(n_A+n_B)$ con $n_B$ fijo: al añadir A, la fracción de B baja.`,
        [[L`\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}=\frac{x_B}{n}`, 'Signo: al añadir A, B se diluye.'], [L`\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}=0`, L`$n_B$ es fijo, pero $n$ no: la fracción cambia.`], [L`\left(\frac{\partial x_B}{\partial n_A}\right)_{n_B}=-\frac1n`, L`Falta el factor $x_B$: el numerador es $n_B$, no $n$.`]]),
      D(L`Sustituye y obtén $\bar v_A$.`, L`\bar v_A=\tilde v_m-x_B\frac{d\tilde v_m}{dx_B}`, L`La $n$ se cancela: la parcial es intensiva.`,
        [[L`\bar v_A=\tilde v_m+x_B\frac{d\tilde v_m}{dx_B}`, L`El signo menos viene de $\partial x_B/\partial n_A<0$.`], [L`\bar v_A=\tilde v_m-(1-x_B)\frac{d\tilde v_m}{dx_B}`, L`Fracción cambiada: con $x_B\to0$ no daría el puro A.`]]),
      D(L`Repite para B.`, L`\left(\frac{\partial x_B}{\partial n_B}\right)_{n_A}=\frac{1-x_B}{n}\ \Rightarrow\ \bar v_B=\tilde v_m+(1-x_B)\frac{d\tilde v_m}{dx_B}`, L`Ahora varían numerador y denominador: $\frac{n-n_B}{n^2}=\frac{1-x_B}{n}$.`,
        [[L`\left(\frac{\partial x_B}{\partial n_B}\right)_{n_A}=\frac1n\ \Rightarrow\ \bar v_B=\tilde v_m+\frac{d\tilde v_m}{dx_B}`, L`Has derivado solo el numerador; $n$ también depende de $n_B$.`], [L`\left(\frac{\partial x_B}{\partial n_B}\right)_{n_A}=\frac{x_B}{n}\ \Rightarrow\ \bar v_B=\tilde v_m+x_B\frac{d\tilde v_m}{dx_B}`, L`La derivada del cociente deja $n-n_B=n_A$ arriba, es decir $1-x_B$.`]]),
      D('Conéctalo con la recta tangente.', L`y(t)=\tilde v_m+(t-x_B)\frac{d\tilde v_m}{dx_B}\ \Rightarrow\ y(0)=\bar v_A,\quad y(1)=\bar v_B`, L`La tangente en $x_B$, evaluada en los bordes, da exactamente las dos expresiones.`,
        [[L`y(t)=\tilde v_m+(t-x_B)\frac{d\tilde v_m}{dx_B}\ \Rightarrow\ y(0)=\bar v_B,\quad y(1)=\bar v_A`, L`Cruzado: en $x_B=0$ solo hay A.`], [L`y(t)=\tilde v_m+(t-x_B)\frac{d\tilde v_m}{dx_B}\ \Rightarrow\ y(0)=\tilde v_A,\quad y(1)=\tilde v_B`, 'Los puros son los extremos de la curva, no los cortes de la tangente.']]),
    ],
    cierre: L`Comprobación con Euler: $(1-x_B)\bar v_A+x_B\bar v_B=\tilde v_m$, porque los dos términos $x_B(1-x_B)\tilde v_m'$ se cancelan.`,
  },
  {
    id: 'der-cuatro-mu', concepto: 'potencial-quimico', titulo: L`Las cuatro definiciones de $\mu_i$`, nivel: 2, origen: 'Anexo 2019-2020, problemas 67 y 78 (primera parte)',
    pide: L`Partiendo de $dU=T\,dS-p\,dV+\sum\mu_i\,dn_i$, obtén $dG$ y justifica con qué propiedad molar parcial se identifica $\mu_i$.`,
    pasos: [
      D(L`Pasa de $U$ a $H$.`, L`dH=dU+d(pV)=T\,dS+V\,dp+\sum_i\mu_i\,dn_i`, L`$H=U+pV$. El $-p\,dV$ se cancela con el $+p\,dV$ de $d(pV)$.`,
        [[L`dH=T\,dS-V\,dp+\sum_i\mu_i\,dn_i`, L`$d(pV)=p\,dV+V\,dp$: el término $V\,dp$ entra sumando.`], [L`dH=T\,dS+p\,dV+\sum_i\mu_i\,dn_i`, L`$p\,dV$ se cancela; la nueva variable natural es $p$.`]]),
      D(L`Pasa de $H$ a $G$.`, L`dG=dH-d(TS)=-S\,dT+V\,dp+\sum_i\mu_i\,dn_i`, L`$G=H-TS$. Se cancela $T\,dS$ y queda $-S\,dT$.`,
        [[L`dG=S\,dT+V\,dp+\sum_i\mu_i\,dn_i`, L`Restas $d(TS)=T\,dS+S\,dT$: $S\,dT$ queda con signo menos.`], [L`dG=-S\,dT+V\,dp-\sum_i\mu_i\,dn_i`, L`El término de composición no cambia de signo en ninguna transformación.`]]),
      D(L`Lee $\mu_i$ en esa diferencial.`, L`\mu_i=\left(\frac{\partial G}{\partial n_i}\right)_{T,p,n_{j\neq i}}`, L`Hago $dT=dp=dn_j=0$ y solo queda $\mu_i\,dn_i$.`,
        [[L`\mu_i=\left(\frac{\partial G}{\partial n_i}\right)_{S,V,n_{j\neq i}}`, L`$S$ y $V$ son las variables de $U$, no las de $G$.`], [L`\mu_i=\left(\frac{\partial G}{\partial x_i}\right)_{T,p}`, 'Se deriva respecto de moles, no de fracciones.']]),
      D('Compara con la definición de propiedad molar parcial.', L`\bar z_i=\left(\frac{\partial Z}{\partial n_i}\right)_{T,p,n_{j\neq i}}\ \Rightarrow\ \mu_i=\bar g_i`, L`Una parcial exige $T$ y $p$ fijas. De las cuatro definiciones de $\mu_i$, solo la de $G$ lo cumple.`,
        [[L`\bar z_i=\left(\frac{\partial Z}{\partial n_i}\right)_{T,p,n_{j\neq i}}\ \Rightarrow\ \mu_i=\bar u_i`, L`$\mu_i=(\partial U/\partial n_i)_{S,V}$: otras variables fijas.`], [L`\bar z_i=\left(\frac{\partial Z}{\partial n_i}\right)_{T,p,n_{j\neq i}}\ \Rightarrow\ \mu_i=\bar u_i=\bar h_i=\bar f_i=\bar g_i`, L`Si fuera así, $\bar s_i$ y $\bar v_i$ tendrían que ser nulas.`]]),
    ],
    cierre: L`Con $U$ y $F$ se procede igual: $\mu_i=(\partial U/\partial n_i)_{S,V}=(\partial F/\partial n_i)_{T,V}$. Son verdaderas, pero no son propiedades molares parciales.`,
  },
  {
    id: 'der-gibbs-duhem', concepto: 'gibbs-duhem', titulo: 'Ecuación de Euler y Gibbs-Duhem', nivel: 2, origen: null,
    pide: L`Obtén $U$ de un sistema multicomponente sin constantes y la relación de Gibbs-Duhem. Particularízala a una mezcla binaria a $T$ y $p$ constantes.`,
    pasos: [
      D(L`Aplica el teorema de Euler a $G$.`, L`G=\sum_i n_i\bar g_i=\sum_i n_i\mu_i`, L`$G$ es extensiva y su parcial es $\mu_i$.`,
        [[L`G=\sum_i x_i\mu_i`, L`Eso es la $G$ molar; la total lleva los moles.`], [L`G=-ST+Vp+\sum_i n_i\mu_i`, L`$T$ y $p$ no se escalan con el tamaño: Euler solo suma sobre los moles.`]]),
      D(L`Despeja $U$ de la definición de $G$.`, L`U=TS-pV+\sum_i n_i\mu_i`, L`$G=U-TS+pV$, luego $U=G+TS-pV$.`,
        [[L`U=-TS+pV+\sum_i n_i\mu_i`, 'Signos al revés al despejar.'], [L`U=TS+pV+\sum_i n_i\mu_i`, L`$pV$ se resta: comprueba con $dU=T\,dS-p\,dV+\dots$`]]),
      D(L`Diferencia $G=\sum n_i\mu_i$ con todo variable.`, L`dG=\sum_i n_i\,d\mu_i+\sum_i\mu_i\,dn_i`, 'Diferencial de un producto.',
        [[L`dG=\sum_i\mu_i\,dn_i`, L`También cambian los $\mu_i$.`], [L`dG=\sum_i d\mu_i\,dn_i`, 'La diferencial de un producto no es el producto de diferenciales.']]),
      D(L`Iguala con $dG=-S\,dT+V\,dp+\sum\mu_i\,dn_i$.`, L`\sum_i n_i\,d\mu_i=-S\,dT+V\,dp`, L`Los $\mu_i\,dn_i$ aparecen en los dos lados y se van.`,
        [[L`\sum_i\mu_i\,dn_i=-S\,dT+V\,dp`, L`Se cancela justo ese término; el que queda es $n_i\,d\mu_i$.`], [L`\sum_i n_i\,d\mu_i=S\,dT-V\,dp`, L`Al pasar de lado no hay cambio de signo: ya están despejados.`]]),
      D(L`Particulariza a binaria con $T$ y $p$ constantes.`, L`x_A\,d\mu_A+x_B\,d\mu_B=0`, L`$dT=dp=0$ y divido por $n$.`,
        [[L`d\mu_A+d\mu_B=0`, 'Falta ponderar con las fracciones molares.'], [L`x_A\,d\mu_B+x_B\,d\mu_A=0`, 'Cada potencial va con su propia fracción.']]),
    ],
    cierre: L`Comprobación en mezcla ideal: $d\mu_i=\tilde RT\,dx_i/x_i$, luego $x_Ad\mu_A+x_Bd\mu_B=\tilde RT(dx_A+dx_B)=0$, porque las fracciones suman 1.`,
  },
  {
    id: 'der-desde-mu', concepto: 'todo-desde-mu', titulo: L`$U$ y $F$ solo con los potenciales químicos`, nivel: 3, origen: 'Anexo 2019-2020, problemas 67 y 78',
    pide: L`Expresa la energía interna y el potencial de Helmholtz de un sistema multicomponente en función de $T$, $p$, los $n_i$, los $\mu_i$ y sus derivadas parciales.`,
    pasos: [
      D(L`Relaciona la derivada de $\mu_i$ respecto de $T$ con una propiedad parcial.`, L`\left(\frac{\partial\mu_i}{\partial T}\right)_{p,n}=\frac{\partial^2G}{\partial T\,\partial n_i}=-\left(\frac{\partial S}{\partial n_i}\right)_{T,p}=-\bar s_i`, L`El orden de derivación da igual y $\partial G/\partial T=-S$.`,
        [[L`\left(\frac{\partial\mu_i}{\partial T}\right)_{p,n}=\bar s_i`, L`$\partial G/\partial T=-S$: falta el signo.`], [L`\left(\frac{\partial\mu_i}{\partial T}\right)_{p,n}=-\frac{\bar h_i}{T^2}`, L`Eso es la derivada de $\mu_i/T$, no la de $\mu_i$.`]]),
      D(L`Haz lo mismo con $p$.`, L`\left(\frac{\partial\mu_i}{\partial p}\right)_{T,n}=\left(\frac{\partial V}{\partial n_i}\right)_{T,p}=\bar v_i`, L`$\partial G/\partial p=V$.`,
        [[L`\left(\frac{\partial\mu_i}{\partial p}\right)_{T,n}=-\bar v_i`, L`En $dG$ el término es $+V\,dp$.`], [L`\left(\frac{\partial\mu_i}{\partial p}\right)_{T,n}=\frac{\tilde RT}{p}`, 'Solo es cierto en una mezcla de gases ideales.']]),
      D(L`Obtén la energía interna parcial.`, L`\bar u_i=\mu_i+T\bar s_i-p\bar v_i=\mu_i-T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}`, L`Derivo $U=G+TS-pV$ respecto de $n_i$ a $T$ y $p$ fijas y sustituyo.`,
        [[L`\bar u_i=\mu_i+T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}`, L`$T\bar s_i=-T\,\partial\mu_i/\partial T$.`], [L`\bar u_i=\mu_i-T\frac{\partial\mu_i}{\partial T}`, L`Eso es $\bar h_i$: falta restar $p\bar v_i$.`]]),
      D('Suma sobre los componentes.', L`U=\sum_i n_i\left(\mu_i-T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}\right)`, 'Teorema de Euler.',
        [[L`U=\sum_i\left(\mu_i-T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}\right)`, 'Faltan los moles de cada componente.'], [L`U=\sum_i n_i\mu_i-T\frac{\partial\mu_i}{\partial T}-p\frac{\partial\mu_i}{\partial p}`, L`El factor $n_i$ multiplica a los tres términos.`]]),
      D('Repite para Helmholtz.', L`F=G-pV=\sum_i n_i\left(\mu_i-p\frac{\partial\mu_i}{\partial p}\right)`, L`$F=G-pV$: aquí no interviene la entropía.`,
        [[L`F=\sum_i n_i\left(\mu_i-T\frac{\partial\mu_i}{\partial T}\right)`, L`Eso es $H=G+TS$.`], [L`F=\sum_i n_i\left(\mu_i+p\frac{\partial\mu_i}{\partial p}\right)`, L`$G=F+pV$, luego $pV$ se resta.`]]),
    ],
    cierre: L`Prueba con gas ideal puro, $\mu=\mu^0(T)+\tilde RT\ln(p/p^0)$: $p\,\partial\mu/\partial p=\tilde RT$ y $\tilde f=\mu-\tilde RT=\tilde g-p\tilde v$. Correcto.`,
  },
  {
    id: 'der-gibbs-helmholtz', concepto: 'todo-desde-mu', titulo: L`La entalpía parcial desde $\mu_i/T$`, nivel: 2, origen: null,
    pide: L`Demuestra que $\left(\partial(\mu_i/T)/\partial T\right)_{p,x}=-\bar h_i/T^2$ y úsalo para probar que en una mezcla ideal no hay calor de mezcla.`,
    pasos: [
      D('Deriva el cociente.', L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=\frac1T\left(\frac{\partial\mu_i}{\partial T}\right)_{p,x}-\frac{\mu_i}{T^2}`, 'Regla del cociente.',
        [[L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=\frac1T\left(\frac{\partial\mu_i}{\partial T}\right)_{p,x}`, L`$1/T$ también depende de $T$.`], [L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=\frac1T\left(\frac{\partial\mu_i}{\partial T}\right)_{p,x}+\frac{\mu_i}{T^2}`, L`La derivada de $1/T$ es $-1/T^2$.`]]),
      D('Mete la entropía parcial.', L`=-\frac{\bar s_i}{T}-\frac{\mu_i}{T^2}=-\frac{\mu_i+T\bar s_i}{T^2}`, L`$(\partial\mu_i/\partial T)_p=-\bar s_i$ y común denominador.`,
        [[L`=\frac{\bar s_i}{T}-\frac{\mu_i}{T^2}=-\frac{\mu_i-T\bar s_i}{T^2}`, L`Falta el signo de $\partial\mu_i/\partial T=-\bar s_i$.`], [L`=-\frac{\bar s_i}{T}-\frac{\mu_i}{T^2}=-\frac{\mu_i+\bar s_i}{T^2}`, L`Al poner $T^2$ de denominador, $\bar s_i$ se multiplica por $T$.`]]),
      D('Reconoce la entalpía.', L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=-\frac{\bar h_i}{T^2}`, L`$\bar h_i=\mu_i+T\bar s_i$, de $H=G+TS$.`,
        [[L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=-\frac{\bar u_i}{T^2}`, L`$G+TS$ es $H$, no $U$.`], [L`\left(\frac{\partial(\mu_i/T)}{\partial T}\right)_{p,x}=\frac{\bar h_i}{T^2}`, 'Se ha perdido el signo menos.']]),
      D('Aplícalo a la mezcla ideal.', L`\frac{\mu_i}{T}=\frac{\mu_i^*}{T}+\tilde R\ln x_i\ \Rightarrow\ \bar h_i=\tilde h_i`, L`El término $\tilde R\ln x_i$ no depende de $T$ y desaparece al derivar: queda la entalpía del puro.`,
        [[L`\frac{\mu_i}{T}=\frac{\mu_i^*}{T}+\tilde R\ln x_i\ \Rightarrow\ \bar h_i=\tilde h_i-\tilde R\ln x_i`, L`Ese término es de la entropía; al derivar respecto de $T$ aquí se anula.`], [L`\frac{\mu_i}{T}=\frac{\mu_i^*}{T}+\tilde RT\ln x_i\ \Rightarrow\ \bar h_i=\tilde h_i-\tilde RT^2\ln x_i`, L`Al dividir $\tilde RT\ln x_i$ por $T$ queda $\tilde R\ln x_i$.`]]),
    ],
    cierre: L`Luego $\Delta H_m=\sum n_i(\bar h_i-\tilde h_i)=0$: mezclar idealmente ni calienta ni enfría.`,
  },
  {
    id: 'der-fugacidad', concepto: 'fugacidad-z', titulo: 'Fugacidad desde el factor de compresibilidad', nivel: 2, origen: null,
    pide: L`Demuestra que a $T$ constante $\ln\frac fp=\int_0^p\frac{Z-1}{p}\,dp$ y aplícalo a un gas con $Z=1+\frac{B'p}{\tilde RT}$.`,
    pasos: [
      D('Escribe dμ a T constante para el gas real con la definición de fugacidad.', L`d\mu=\tilde v\,dp=\tilde RT\,d\ln f`, L`$d\mu=-\tilde s\,dT+\tilde v\,dp$ con $dT=0$, y la fugacidad se define para que la forma sea la del gas ideal.`,
        [[L`d\mu=\tilde v\,dp=\tilde RT\,df`, L`Es $d\ln f$: en el gas ideal $\tilde v\,dp=\tilde RT\,dp/p$.`], [L`d\mu=p\,d\tilde v=\tilde RT\,d\ln f`, L`La variable natural de $\mu$ es $p$: $\tilde v\,dp$.`]]),
      D('Resta el comportamiento ideal.', L`\tilde RT\,d\ln\frac fp=\left(\tilde v-\frac{\tilde RT}{p}\right)dp`, L`En el gas ideal $\tilde RT\,d\ln p=\frac{\tilde RT}{p}dp$.`,
        [[L`\tilde RT\,d\ln\frac fp=\left(\frac{\tilde RT}{p}-\tilde v\right)dp`, 'Resta en orden inverso: signo cambiado.'], [L`\tilde RT\,d\ln(fp)=\left(\tilde v-\frac{\tilde RT}{p}\right)dp`, L`Diferencia de logaritmos es logaritmo del cociente.`]]),
      D(L`Introduce $Z$.`, L`d\ln\frac fp=\frac{Z-1}{p}\,dp`, L`Divido por $\tilde RT$ y uso $\tilde v=Z\tilde RT/p$.`,
        [[L`d\ln\frac fp=(Z-1)\,dp`, L`$\tilde v/(\tilde RT)=Z/p$: falta el $1/p$.`], [L`d\ln\frac fp=\frac{Z}{p}\,dp`, L`Falta restar el término ideal, $1/p$.`]]),
      D('Integra con el límite correcto.', L`\ln\frac fp=\int_0^p\frac{Z-1}{p}\,dp`, L`Desde $p=0$, donde $f/p\to1$ y el logaritmo vale 0.`,
        [[L`\ln f=\int_0^p\frac{Z-1}{p}\,dp`, L`Lo que se integra es $d\ln(f/p)$, no $d\ln f$.`], [L`\ln\frac fp=1+\int_0^p\frac{Z-1}{p}\,dp`, L`En $p\to0$ lo que vale 1 es $f/p$; su logaritmo es 0.`]]),
      D(L`Aplica $Z=1+\frac{B'p}{\tilde RT}$.`, L`\ln\frac fp=\frac{B'p}{\tilde RT}\ \Rightarrow\ f=p\,e^{B'p/\tilde RT}`, L`El integrando es la constante $B'/\tilde RT$.`,
        [[L`\ln\frac fp=\frac{B'p^2}{2\tilde RT}\ \Rightarrow\ f=p\,e^{B'p^2/2\tilde RT}`, L`Se ha olvidado dividir $Z-1$ por $p$ antes de integrar.`], [L`\ln\frac fp=\frac{B'}{\tilde RT}\ln p\ \Rightarrow\ f=p^{\,1+B'/\tilde RT}`, L`$(Z-1)/p$ es constante, no va como $1/p$.`]]),
    ],
    cierre: L`Si $B'<0$ (atracciones), $f<p$. Con $B'=0$ se recupera $f=p$. El exponente $B'p/\tilde RT$ no tiene dimensiones.`,
  },
  {
    id: 'der-lewis-randall', concepto: 'mezcla-ideal', titulo: 'De Lewis-Randall al potencial químico', nivel: 1, origen: null,
    pide: L`Demuestra que la condición $\bar f_i=x_i\tilde f_i$ equivale a $\mu_i=\mu_i^*(T,p)+\tilde RT\ln x_i$.`,
    pasos: [
      D('Escribe μ del componente en la mezcla y en el puro, a la misma T y p.', L`\mu_i=\mu_i^0+\tilde RT\ln\frac{\bar f_i}{f_i^0},\qquad\mu_i^*=\mu_i^0+\tilde RT\ln\frac{\tilde f_i}{f_i^0}`, L`Misma definición de fugacidad y misma referencia, que solo depende de $T$.`,
        [[L`\mu_i=\mu_i^0+\tilde RT\ln\frac{\bar f_i}{f_i^0},\qquad\mu_i^*=\mu_i^0`, L`El puro a $T$ y $p$ no está en el estado de referencia.`], [L`\mu_i=\mu_i^0+\tilde R\ln\frac{\bar f_i}{f_i^0},\qquad\mu_i^*=\mu_i^0+\tilde R\ln\frac{\tilde f_i}{f_i^0}`, L`Falta $T$: $\tilde R\ln$ tiene unidades de entropía.`]]),
      D('Resta para eliminar la referencia.', L`\mu_i-\mu_i^*=\tilde RT\ln\frac{\bar f_i}{\tilde f_i}`, L`Se van $\mu_i^0$ y $f_i^0$.`,
        [[L`\mu_i-\mu_i^*=\tilde RT\ln\frac{\tilde f_i}{\bar f_i}`, 'Cociente invertido.'], [L`\mu_i-\mu_i^*=\tilde RT\ln(\bar f_i-\tilde f_i)`, 'Resta de logaritmos es logaritmo del cociente.']]),
      D('Introduce la regla de Lewis-Randall.', L`\mu_i-\mu_i^*=\tilde RT\ln x_i`, L`$\bar f_i/\tilde f_i=x_i$. El camino inverso es el mismo leído al revés, luego es una equivalencia.`,
        [[L`\mu_i-\mu_i^*=\tilde RT\ln\frac{x_ip}{p^0}`, L`Eso mezcla la expresión de gases ideales; aquí la presión ya está en $\mu_i^*(T,p)$.`], [L`\mu_i-\mu_i^*=-\tilde RT\ln x_i`, L`Diluir debe bajar $\mu_i$, no subirlo.`]]),
    ],
    cierre: L`Como $\ln x_i\le0$, un componente siempre tiene menos $\mu$ en la mezcla ideal que puro. En ningún momento se ha supuesto que sean gases ideales.`,
  },
  {
    id: 'der-consecuencias', concepto: 'consecuencias-ideal', titulo: 'Volumen, entropía, entalpía y energía parciales en mezcla ideal', nivel: 2, origen: 'Test P2 2019, 2020 y 2021 (justificación)',
    pide: L`A partir de $\mu_i=\mu_i^*(T,p)+\tilde RT\ln x_i$, obtén $\bar v_i$, $\bar s_i$, $\bar h_i$ y $\bar u_i$ en función de las propiedades del puro.`,
    pasos: [
      D('Volumen molar parcial.', L`\bar v_i=\left(\frac{\partial\mu_i}{\partial p}\right)_{T,x}=\left(\frac{\partial\mu_i^*}{\partial p}\right)_T=\tilde v_i`, L`$\tilde RT\ln x_i$ no depende de $p$.`,
        [[L`\bar v_i=\tilde v_i+\tilde RT\ln x_i`, L`El logaritmo es constante al derivar respecto de $p$.`], [L`\bar v_i=\tilde v_i+\frac{\tilde RT}{p}`, L`Eso trataría $x_i$ como si fuera $p_i$; $x_i$ es constante.`]]),
      D('Entropía molar parcial.', L`\bar s_i=-\left(\frac{\partial\mu_i}{\partial T}\right)_{p,x}=\tilde s_i-\tilde R\ln x_i`, L`$-\partial\mu_i^*/\partial T=\tilde s_i$ y $-\partial(\tilde RT\ln x_i)/\partial T=-\tilde R\ln x_i$.`,
        [[L`\bar s_i=\tilde s_i+\tilde R\ln x_i`, L`Falta el menos: la entropía parcial debe ser mayor que la del puro.`], [L`\bar s_i=\tilde s_i`, L`El término $\tilde RT\ln x_i$ sí depende de $T$.`], [L`\bar s_i=\tilde s_i-\tilde RT\ln x_i`, L`Al derivar respecto de $T$ desaparece la $T$.`]]),
      D('Entalpía molar parcial.', L`\bar h_i=\mu_i+T\bar s_i=\mu_i^*+\tilde RT\ln x_i+T\tilde s_i-\tilde RT\ln x_i=\tilde h_i`, L`Los logaritmos se cancelan: no hay calor de mezcla.`,
        [[L`\bar h_i=\mu_i-T\bar s_i=\tilde h_i+2\tilde RT\ln x_i`, L`$H=G+TS$, con signo más.`], [L`\bar h_i=\mu_i+T\bar s_i=\tilde h_i+\tilde RT\ln x_i`, L`Falta el término $-\tilde RT\ln x_i$ que trae $T\bar s_i$.`]]),
      D('Energía interna molar parcial.', L`\bar u_i=\bar h_i-p\bar v_i=\tilde h_i-p\tilde v_i=\tilde u_i`, L`$U=H-pV$ y ya sé que ni $h$ ni $v$ cambian.`,
        [[L`\bar u_i=\bar h_i+p\bar v_i=\tilde h_i+p\tilde v_i`, L`$H=U+pV$, así que $pV$ se resta.`], [L`\bar u_i=\mu_i=\tilde u_i+\tilde RT\ln x_i`, L`$\mu_i$ es la parcial de $G$, no la de $U$.`]]),
    ],
    cierre: L`Resumen: $\Delta V_m=\Delta H_m=\Delta U_m=0$ y $\Delta S_m>0$. En $\bar g_i$ y $\bar f_i$ queda el término $\tilde RT\ln x_i$.`,
  },
  {
    id: 'der-entropia-mezcla', concepto: 'entropia-mezcla', titulo: 'Entropía y Gibbs de mezcla', nivel: 1, origen: 'P2 enero 2024 y enero 2025, justificación previa al cálculo',
    pide: L`Demuestra que al mezclar idealmente $n_i$ moles de cada componente, todos a la misma $T$ y $p$, $\Delta S_m=-\tilde R\sum n_i\ln x_i$, y obtén $\Delta G_m$.`,
    pasos: [
      D('Escribe la diferencia entre final e inicial.', L`\Delta S_m=\sum_i n_i\bar s_i-\sum_i n_i\tilde s_i=\sum_i n_i(\bar s_i-\tilde s_i)`, L`Final: teorema de Euler. Inicial: los puros separados a la misma $T$ y $p$.`,
        [[L`\Delta S_m=\sum_i x_i\bar s_i-\sum_i n_i\tilde s_i`, 'Mezcla una propiedad molar con otra total.'], [L`\Delta S_m=\sum_i n_i\tilde s_i-\sum_i n_i\bar s_i`, 'Es final menos inicial.']]),
      D('Sustituye la entropía parcial ideal.', L`\Delta S_m=-\tilde R\sum_i n_i\ln x_i`, L`$\bar s_i-\tilde s_i=-\tilde R\ln x_i$.`,
        [[L`\Delta S_m=-n\tilde R\sum_i\ln x_i`, L`Cada logaritmo va multiplicado por sus moles.`], [L`\Delta S_m=\tilde R\sum_i n_i\ln x_i`, L`Saldría negativa en un proceso espontáneo de un sistema aislado.`]]),
      D('Razona el signo.', L`0<x_i<1\ \Rightarrow\ \ln x_i<0\ \Rightarrow\ \Delta S_m>0`, 'Todos los sumandos son positivos.',
        [[L`0<x_i<1\ \Rightarrow\ \ln x_i>0\ \Rightarrow\ \Delta S_m<0`, 'El logaritmo de un número menor que 1 es negativo.'], [L`\sum_i x_i=1\ \Rightarrow\ \sum_i n_i\ln x_i=0\ \Rightarrow\ \Delta S_m=0`, 'Que las fracciones sumen 1 no anula la suma de logaritmos.']]),
      D('Obtén el Gibbs de mezcla.', L`\Delta G_m=\Delta H_m-T\Delta S_m=\tilde RT\sum_i n_i\ln x_i<0`, L`En mezcla ideal $\bar h_i=\tilde h_i$, así que $\Delta H_m=0$, y $T$ no cambia.`,
        [[L`\Delta G_m=\Delta H_m+T\Delta S_m=-\tilde RT\sum_i n_i\ln x_i>0`, L`$G=H-TS$.`], [L`\Delta G_m=0`, L`A $T$ y $p$ constantes $\Delta G=0$ solo en procesos reversibles entre fases en equilibrio, no en la mezcla.`]]),
    ],
    cierre: L`La presión no aparece: solo importa que sea la misma antes y después. Si las especies fueran iguales no habría mezcla y $\Delta S=0$ (paradoja de Gibbs).`,
  },
  {
    id: 'der-maximo-entropia', concepto: 'entropia-mezcla', titulo: 'La entropía de mezcla es máxima con x = 1/2', nivel: 2, origen: 'P2 enero 2026, cuestión 5 (8 %)',
    pide: L`Un recipiente rígido y adiabático tiene $n_A$ moles de A y $n_B$ de B, separados y a la misma $T$ y $p$. Se abre la compuerta. Demuestra que, si la mezcla es ideal, el incremento de entropía (por mol total) es máximo cuando $x_A=x_B=0{,}5$.`,
    pasos: [
      D('Justifica que T no cambia al mezclar.', L`\Delta U=0\ \Rightarrow\ T_2=T_1\ \Rightarrow\ p_2=\frac{(n_A+n_B)\tilde RT_1}{V_A+V_B}=p_1`, L`Aislado y rígido: $Q=W=0$. La energía de los gases ideales solo depende de $T$, y con los mismos moles, volumen y $T$, la presión es la misma.`,
        [[L`\Delta S=0\ \Rightarrow\ T_2=T_1\ \Rightarrow\ p_2=p_1`, 'Adiabático no es isentrópico: la mezcla es irreversible.'], [L`\Delta U=0\ \Rightarrow\ T_2=T_1\ \Rightarrow\ p_2=2p_1`, 'Las presiones no se suman: cada gas también se expande al volumen total.']]),
      D('Escribe la entropía por mol de mezcla con una sola variable.', L`\Delta\tilde s=-\tilde R\left[x\ln x+(1-x)\ln(1-x)\right]`, L`Divido $\Delta S_m=-\tilde R(n_A\ln x_A+n_B\ln x_B)$ por $n$ y llamo $x=x_A$.`,
        [[L`\Delta\tilde s=-\tilde R\left[\ln x+\ln(1-x)\right]`, 'Faltan los pesos x y 1 − x. (Su extremo está en 1/2, pero es un mínimo.)'], [L`\Delta\tilde s=-\tilde R\left[x\ln x-(1-x)\ln(1-x)\right]`, 'Los dos componentes suman.']]),
      D('Deriva respecto de x.', L`\frac{d\Delta\tilde s}{dx}=-\tilde R\left[\ln x+1-\ln(1-x)-1\right]=-\tilde R\ln\frac{x}{1-x}`, L`Derivada de $x\ln x$: $\ln x+1$. La del otro término lleva la derivada interna $-1$.`,
        [[L`\frac{d\Delta\tilde s}{dx}=-\tilde R\left[\ln x+1+\ln(1-x)+1\right]`, L`Falta la derivada interna de $1-x$, que es $-1$.`], [L`\frac{d\Delta\tilde s}{dx}=-\tilde R\left[\frac1x-\frac1{1-x}\right]`, L`Has derivado los logaritmos sin el factor que los multiplica.`]]),
      D('Halla el extremo.', L`\ln\frac{x}{1-x}=0\ \Rightarrow\ x=1-x\ \Rightarrow\ x=\tfrac12`, L`El logaritmo solo se anula en 1, así que el extremo es único.`,
        [[L`\ln\frac{x}{1-x}=0\ \Rightarrow\ x=0`, L`$\ln1=0$: el cociente vale 1, no 0.`], [L`\ln\frac{x}{1-x}=0\ \Rightarrow\ \frac{x}{1-x}=e\ \Rightarrow\ x=\frac{e}{1+e}`, L`$e^0=1$, no $e$.`]]),
      D('Demuestra que es un máximo.', L`\frac{d^2\Delta\tilde s}{dx^2}=-\tilde R\left(\frac1x+\frac1{1-x}\right)=-\frac{\tilde R}{x(1-x)}<0`, L`Negativa en todo $0<x<1$: la función es cóncava y el extremo es máximo global.`,
        [[L`\frac{d^2\Delta\tilde s}{dx^2}=-\tilde R\left(\frac1x-\frac1{1-x}\right)=0\ \text{en}\ x=\tfrac12`, L`La derivada de $-\ln(1-x)$ es $+1/(1-x)$. Con cero no podrías concluir nada.`], [L`\Delta\tilde s\left(\tfrac12\right)>0\ \Rightarrow\ \text{máximo}`, 'Que la función sea positiva no dice si es máximo o mínimo.']]),
      D('Da el valor máximo.', L`\Delta\tilde s_{\max}=\tilde R\ln2=5{,}76\ \text{kJ/(kmol K)}`, L`$-\tilde R\left[\tfrac12\ln\tfrac12+\tfrac12\ln\tfrac12\right]=\tilde R\ln2$.`,
        [[L`\Delta\tilde s_{\max}=2\tilde R\ln2`, 'Por mol de mezcla los pesos son 1/2 cada uno.'], [L`\Delta\tilde s_{\max}=\tilde R\ln\tfrac12`, 'Saldría negativa.']]),
    ],
    cierre: L`En los bordes $\Delta\tilde s\to0$, coherente con un máximo interior. Es máximo por mol total ($n$ fijo). La solución oficial acaba en la primera derivada; tú no.`,
  },
  {
    id: 'der-volumenes-2018', concepto: 'parcial', titulo: 'Volúmenes molares parciales y puros', nivel: 2, origen: 'P2 enero 2018, cuestión 4 (y problema 63 del anexo)',
    pide: L`$V=a(n_A+n_B)+b\,n_B-c\,\frac{n_B^2}{n_A+n_B}$, con $a$, $b$, $c$ constantes. Halla, para cada componente, la diferencia entre su volumen molar parcial y su volumen molar puro.`,
    pasos: [
      D(L`Obtén $\bar v_A$.`, L`\bar v_A=\left(\frac{\partial V}{\partial n_A}\right)_{n_B}=a+c\,\frac{n_B^2}{(n_A+n_B)^2}=a+c\,x_B^2`, L`$n_B$ fijo; la derivada de $1/(n_A+n_B)$ es $-1/(n_A+n_B)^2$ y los dos menos dan más.`,
        [[L`\bar v_A=a-c\,x_B^2`, 'Falta uno de los dos signos menos.'], [L`\bar v_A=a+c\,x_B`, L`El denominador queda al cuadrado: $n_B^2/n^2=x_B^2$.`], [L`\bar v_A=a+b+c\,x_B^2`, L`El término $b\,n_B$ no depende de $n_A$.`]]),
      D(L`Obtén $\bar v_B$.`, L`\bar v_B=a+b-c\,\frac{2n_B(n_A+n_B)-n_B^2}{(n_A+n_B)^2}=a+b-c(2x_B-x_B^2)`, L`Derivada de un cociente: ahora varían numerador y denominador.`,
        [[L`\bar v_B=a+b-2c\,x_B`, L`Has derivado solo $n_B^2$; el denominador también depende de $n_B$.`], [L`\bar v_B=a+b-c(2x_B+x_B^2)`, 'En la derivada del cociente, el segundo término resta.'], [L`\bar v_B=a+b+c\,x_B^2`, L`Falta el término $2x_B$ del numerador.`]]),
      D('Halla los volúmenes molares puros.', L`\tilde v_A=\bar v_A|_{x_B=0}=a,\qquad\tilde v_B=\bar v_B|_{x_B=1}=a+b-c`, L`Puro A es la mezcla sin B y puro B la mezcla sin A.`,
        [[L`\tilde v_A=a,\qquad\tilde v_B=a+b`, L`Con $x_B=1$ el término en $c$ no se anula: vale $-c$.`], [L`\tilde v_A=a+c,\qquad\tilde v_B=a+b`, L`Has puesto $x_B=1$ para A y $x_B=0$ para B: al revés.`]]),
      D('Diferencia para A.', L`\bar v_A-\tilde v_A=c\,x_B^2`, 'Resta directa.',
        [[L`\bar v_A-\tilde v_A=c\,x_A^2`, L`Debe anularse con A puro ($x_B=0$), y $c\,x_A^2$ no lo hace.`], [L`\bar v_A-\tilde v_A=c\,x_Ax_B`, 'Eso es el exceso de la mezcla, no el de A.']]),
      D('Diferencia para B, reconociendo un cuadrado.', L`\bar v_B-\tilde v_B=c(1-2x_B+x_B^2)=c(1-x_B)^2=c\,x_A^2`, L`$-c(2x_B-x_B^2)+c$ es un cuadrado perfecto.`,
        [[L`\bar v_B-\tilde v_B=-c(2x_B-x_B^2)`, L`Falta restar el $-c$ del puro.`], [L`\bar v_B-\tilde v_B=c(1-x_B^2)`, L`$(1-x_B)^2\neq1-x_B^2$.`]]),
    ],
    cierre: L`Simétrico y con el límite correcto: cada diferencia se anula cuando su componente está puro. Euler: $x_A(a+cx_B^2)+x_B(a+b-2cx_B+cx_B^2)=a+bx_B-cx_B^2=V/n$.`,
  },
  {
    id: 'der-u-parcial-2022', concepto: 'euler', titulo: 'Energías internas molares parciales', nivel: 3, origen: 'P2 enero 2022, test, pregunta 4 (20 % del test)',
    pide: L`Con una cantidad fija de componente 1, $U=A+Bn_2+Cn_2^{3/2}+Dn_2^2$, y $n$ es el número total de moles. Halla las energías internas molares parciales de 1 y de 2.`,
    pasos: [
      D(L`Obtén $\bar u_2$ por definición.`, L`\bar u_2=\left(\frac{\partial U}{\partial n_2}\right)_{T,p,n_1}=B+\tfrac32C\,n_2^{1/2}+2D\,n_2`, L`Con $n_1$ fijo los coeficientes son constantes.`,
        [[L`\bar u_2=\frac{U}{n_2}=\frac A{n_2}+B+C\,n_2^{1/2}+D\,n_2`, 'Dividir no es derivar: eso reparte toda la energía entre los moles de 2.'], [L`\bar u_2=B+\tfrac32C\,n_2^{3/2}+2D\,n_2`, 'Al derivar, el exponente 3/2 baja a 1/2.']]),
      D(L`Plantea cómo hallar $\bar u_1$ sin derivar respecto de $n_1$.`, L`U=n_1\bar u_1+n_2\bar u_2\ \Rightarrow\ \bar u_1=\frac{U-n_2\bar u_2}{n_1}`, L`Los coeficientes dependen de $n_1$ de forma desconocida, así que no se puede derivar. Euler sí vale siempre.`,
        [[L`\bar u_1=\left(\frac{\partial U}{\partial n_1}\right)_{n_2}=0`, L`$A$, $B$, $C$ y $D$ dependen de $n_1$ aunque no se escriba.`], [L`U=\bar u_1+\bar u_2\ \Rightarrow\ \bar u_1=U-\bar u_2`, 'Faltan los moles: cada parcial es por mol.']]),
      D(L`Calcula $U-n_2\bar u_2$.`, L`U-n_2\bar u_2=A-\tfrac12C\,n_2^{3/2}-D\,n_2^2`, L`$n_2\bar u_2=Bn_2+\tfrac32Cn_2^{3/2}+2Dn_2^2$. El término en $B$ se va.`,
        [[L`U-n_2\bar u_2=A+\tfrac12C\,n_2^{3/2}+D\,n_2^2`, L`$1-\tfrac32=-\tfrac12$ y $1-2=-1$.`], [L`U-n_2\bar u_2=A-Bn_2-\tfrac12C\,n_2^{3/2}-D\,n_2^2`, L`El término $Bn_2$ aparece igual en los dos y se cancela.`]]),
      D(L`Escribe $\bar u_1$ con el total $n$.`, L`\bar u_1=\frac{1}{n-n_2}\left(A-\tfrac12C\,n_2^{3/2}-D\,n_2^2\right)`, L`$n_1=n-n_2$.`,
        [[L`\bar u_1=\frac1n\left(A-\tfrac12C\,n_2^{3/2}-D\,n_2^2\right)`, L`Se divide por los moles de 1, no por los totales.`], [L`\bar u_1=\frac1{n_2}\left(A-\tfrac12C\,n_2^{3/2}-D\,n_2^2\right)`, L`El divisor es $n_1$.`]]),
    ],
    cierre: L`Si $n_2\to0$, $\bar u_1\to A/n_1$, la energía molar del disolvente puro. Es la estrategia para toda fórmula que solo enseña los moles del soluto.`,
  },
  {
    id: 'der-entalpia-2019', concepto: 'parcial', titulo: '¿Es ideal esta mezcla?', nivel: 2, origen: 'P2 enero 2019, test, pregunta 5',
    pide: L`$H=a(n_A+n_B)+n_B(b-c\,x_B)$ con $a,b,c>0$. Halla las entalpías molares parciales y decide si la mezcla es ideal.`,
    pasos: [
      D('Escribe H solo con moles antes de derivar.', L`H=a(n_A+n_B)+b\,n_B-c\,\frac{n_B^2}{n_A+n_B}`, L`$x_B$ esconde $n_A$ y $n_B$. Si no lo abres, derivarás mal.`,
        [[L`H=a(n_A+n_B)+b\,n_B-c\,n_B`, L`$n_Bx_B=n_B^2/n$, no $n_B$.`], [L`H=a(n_A+n_B)+b\,n_B-c\,\frac{n_B}{n_A+n_B}`, L`Se ha perdido el $n_B$ que multiplicaba al paréntesis.`]]),
      D(L`Obtén $\bar h_A$.`, L`\bar h_A=a+c\,x_B^2`, L`Solo dependen de $n_A$ el primer término y el denominador del último.`,
        [[L`\bar h_A=a`, L`$x_B$ también cambia al añadir A.`], [L`\bar h_A=a-c\,x_B^2`, 'Dos signos menos dan más.']]),
      D(L`Obtén $\bar h_B$.`, L`\bar h_B=a+b-c(2x_B-x_B^2)`, 'Derivada del cociente completa.',
        [[L`\bar h_B=a+b-c\,x_B`, L`Has tratado $x_B$ como constante.`], [L`\bar h_B=a+b-2c\,x_B`, L`Falta la derivada del denominador, $+c\,x_B^2$.`]]),
      D('Compara con los puros y calcula la entalpía de mezcla.', L`\Delta\tilde h_m=x_A\,c\,x_B^2+x_B\,c\,x_A^2=c\,x_Ax_B>0`, L`$\bar h_A-\tilde h_A=cx_B^2$ y $\bar h_B-\tilde h_B=cx_A^2$; saco factor común $c\,x_Ax_B(x_A+x_B)$.`,
        [[L`\Delta\tilde h_m=c(x_A^2+x_B^2)`, 'Falta ponderar cada diferencia con su fracción molar.'], [L`\Delta\tilde h_m=0`, L`Solo sería 0 con $c=0$.`]]),
      D('Concluye.', L`\bar h_i\neq\tilde h_i\ \Rightarrow\ \text{no es mezcla ideal}`, L`En una mezcla ideal las entalpías parciales son las de los puros y $\Delta H_m=0$. Aquí se absorbe calor.`,
        [[L`H=\sum_i n_i\bar h_i\ \Rightarrow\ \text{es mezcla ideal}`, 'Euler se cumple siempre: no distingue ideales de reales.'], [L`\Delta\tilde h_m>0\ \Rightarrow\ \text{la mezcla no puede ocurrir}`, L`El signo de $\Delta H$ no decide; decide el de $\Delta G$.`]]),
    ],
    cierre: L`Es la misma forma algebraica que el volumen de 2018. Reconocerla te ahorra media cuestión.`,
  },
  {
    id: 'der-exceso', concepto: 'excesos', titulo: 'Volumen de exceso', nivel: 1, origen: 'Colección, problema 23',
    pide: L`El volumen molar de una mezcla de dos gases es $\tilde v_m=a+b\,x_B-c\,x_B^2$. Halla los volúmenes molares de los puros, la diferencia con la mezcla ideal y la composición donde es mayor.`,
    pasos: [
      D('Volúmenes molares de los puros.', L`\tilde v_A=\tilde v_m(0)=a,\qquad\tilde v_B=\tilde v_m(1)=a+b-c`, 'Son los extremos de la curva.',
        [[L`\tilde v_A=a,\qquad\tilde v_B=a+b`, L`Con $x_B=1$ el término cuadrático vale $-c$.`], [L`\tilde v_A=a,\qquad\tilde v_B=b`, L`El término $a$ no desaparece en $x_B=1$.`]]),
      D('Volumen que tendría la mezcla ideal.', L`\tilde v^{id}=(1-x_B)\,a+x_B(a+b-c)=a+(b-c)\,x_B`, L`En mezcla ideal $\bar v_i=\tilde v_i$: la recta que une los puros.`,
        [[L`\tilde v^{id}=a+b\,x_B`, L`Esa recta es la tangente en $x_B=0$, no la que une los dos puros.`], [L`\tilde v^{id}=\frac{a+(a+b-c)}{2}`, 'La media aritmética solo vale para la mezcla al 50 %.']]),
      D('Volumen de exceso.', L`\tilde v^E=\tilde v_m-\tilde v^{id}=c\,x_B-c\,x_B^2=c\,x_B(1-x_B)`, 'Real menos ideal.',
        [[L`\tilde v^E=-c\,x_B^2`, L`Has restado $a+bx_B$ en lugar de la recta de los puros.`], [L`\tilde v^E=-c\,x_B(1-x_B)`, 'Es real menos ideal, no al revés.']]),
      D('Composición del exceso máximo.', L`\frac{d\tilde v^E}{dx_B}=c(1-2x_B)=0\ \Rightarrow\ x_B=\tfrac12,\quad\tilde v^E=\frac c4`, L`La segunda derivada es $-2c$: máximo si $c>0$, mínimo si $c<0$.`,
        [[L`\frac{d\tilde v_m}{dx_B}=b-2c\,x_B=0\ \Rightarrow\ x_B=\frac b{2c}`, 'Ese es el extremo del volumen de la mezcla, no del exceso.'], [L`\frac{d\tilde v^E}{dx_B}=c(1-2x_B)=0\ \Rightarrow\ x_B=\tfrac12,\quad\tilde v^E=\frac c2`, L`$\tfrac12\cdot\tfrac12=\tfrac14$.`]]),
    ],
    cierre: L`El exceso se anula en los dos puros, como debe. Con $c>0$ la mezcla se dilata respecto a la ideal; con $c<0$ se contrae.`,
  },
  {
    id: 'der-regular', concepto: 'excesos', titulo: 'Potencial químico en una mezcla regular', nivel: 3, origen: 'P2 enero 2021, test, pregunta 4',
    pide: L`Dos sustancias a igual $T$ y $p$ se mezclan con $\Delta H_m=n\,\Omega\,x_ax_b$ y $\Delta S_m=-n\tilde R(x_a\ln x_a+x_b\ln x_b)$. Como $\mu_a=\mu_a^*+(\partial\Delta G_m/\partial n_a)_{T,p,n_b}$, halla $\mu_a$ en función de $x_a$.`,
    pasos: [
      D(L`Escribe $\Delta G_m$ en función de los moles.`, L`\Delta G_m=\Omega\,\frac{n_an_b}{n}+\tilde RT\left(n_a\ln\frac{n_a}n+n_b\ln\frac{n_b}n\right),\quad n=n_a+n_b`, L`$\Delta G=\Delta H-T\Delta S$ y se abren las fracciones, porque hay que derivar respecto de $n_a$.`,
        [[L`\Delta G_m=\Omega\,\frac{n_an_b}{n}-\tilde RT\left(n_a\ln\frac{n_a}n+n_b\ln\frac{n_b}n\right)`, L`$\Delta S_m$ ya lleva un menos delante: al restar $T\Delta S_m$ queda signo más.`], [L`\Delta G_m=\Omega\,n_an_b+\tilde RT\left(n_a\ln\frac{n_a}n+n_b\ln\frac{n_b}n\right)`, L`$n\,x_ax_b=n_an_b/n$: falta dividir por $n$.`]]),
      D('Deriva el término de entalpía.', L`\frac{\partial}{\partial n_a}\left(\Omega\frac{n_an_b}{n}\right)_{n_b}=\Omega\,n_b\frac{n-n_a}{n^2}=\Omega\frac{n_b^2}{n^2}=\Omega(1-x_a)^2`, L`Cociente con $\partial n/\partial n_a=1$ y $n_b/n=1-x_a$.`,
        [[L`\frac{\partial}{\partial n_a}\left(\Omega\frac{n_an_b}{n}\right)_{n_b}=\Omega(1-x_a)`, L`Has dejado $n$ constante al derivar.`], [L`\frac{\partial}{\partial n_a}\left(\Omega\frac{n_an_b}{n}\right)_{n_b}=\Omega(1-2x_a)`, L`Esa es la derivada de $x_a(1-x_a)$ respecto de $x_a$: el error de la clave oficial.`]]),
      D('Deriva el término de entropía.', L`\tilde RT\left[\ln\frac{n_a}n+n_a\left(\frac1{n_a}-\frac1n\right)-\frac{n_b}n\right]=\tilde RT\ln x_a`, L`$1-\frac{n_a}n-\frac{n_b}n=0$: todo lo que no es logaritmo se cancela.`,
        [[L`\tilde RT\left[\ln\frac{n_a}n+1\right]=\tilde RT(\ln x_a+1)`, L`Falta derivar la $n$ de los denominadores, que aporta $-1$.`], [L`\tilde RT\left[\ln x_a-\ln(1-x_a)\right]=\tilde RT\ln\frac{x_a}{1-x_a}`, L`Eso es derivar respecto de $x_a$ con $n$ fijo, no respecto de $n_a$ con $n_b$ fijo.`]]),
      D('Reúne el resultado.', L`\mu_a=\mu_a^*+\Omega(1-x_a)^2+\tilde RT\ln x_a`, 'Suma de los dos términos.',
        [[L`\mu_a=\mu_a^*+\Omega(1-2x_a)+\tilde RT\ln\frac{x_a}{1-x_a}`, L`Con $x_a\to1$ diverge y debería dar $\mu_a^*$.`], [L`\mu_a=\mu_a^*+\Omega\,x_a^2+\tilde RT\ln x_a`, L`Con a puro quedaría $\mu_a^*+\Omega$: el término va con $(1-x_a)^2$.`]]),
      D('Comprueba con dos límites.', L`x_a\to1:\ \mu_a\to\mu_a^*;\qquad\Omega=0:\ \mu_a=\mu_a^*+\tilde RT\ln x_a`, 'Componente puro y mezcla ideal.',
        [[L`x_a\to0:\ \mu_a\to\mu_a^*;\qquad\Omega=0:\ \mu_a=\mu_a^*`, L`Con $x_a\to0$ el componente está infinitamente diluido y $\mu_a\to-\infty$.`], [L`x_a\to1:\ \mu_a\to\mu_a^*+\Omega;\qquad\Omega=0:\ \mu_a=\mu_a^*+\tilde RT\ln x_a`, L`$(1-x_a)^2\to0$: no queda $\Omega$.`]]),
    ],
    cierre: L`La clave oficial de aquel test marcaba la opción con $\ln\frac{x_a}{1-x_a}$, que no pasa la prueba del puro (y el enunciado olvidaba el signo menos de $\Delta S_m$). Si te pasa algo así, razónalo por escrito con el límite.`,
  },
  {
    id: 'der-dalton', concepto: 'dalton-amagat', titulo: 'Presión parcial y entropía a la presión parcial', nivel: 1, origen: null,
    pide: L`Para una mezcla de gases ideales, demuestra que $p_i=x_ip$ y que $\bar s_i(T,p)=\tilde s_i(T,p_i)$.`,
    pasos: [
      D('Aplica el modelo de Dalton al componente y a la mezcla.', L`p_iV=n_i\tilde RT,\qquad pV=n\tilde RT`, 'Cada gas llena todo el volumen a la temperatura común.',
        [[L`p_iV_i=n_i\tilde RT,\qquad pV=n\tilde RT`, L`En Dalton el volumen de cada gas es el total $V$.`], [L`p_iV=n_iR_iT,\qquad pV=n\tilde RT`, L`Con moles va $\tilde R$; $R_i$ es por kilo.`]]),
      D('Divide las dos ecuaciones.', L`\frac{p_i}p=\frac{n_i}n=x_i\ \Rightarrow\ p_i=x_ip`, L`$V$ y $T$ son comunes. Y como $\sum x_i=1$, las $p_i$ suman $p$.`,
        [[L`\frac{p_i}p=\frac{m_i}m=y_i\ \Rightarrow\ p_i=y_ip`, 'La presión cuenta moléculas: fracción molar, no másica.'], [L`\frac{p}{p_i}=x_i\ \Rightarrow\ p_i=\frac p{x_i}`, 'Cociente invertido: ninguna parcial puede superar a la total.']]),
      D(L`Lleva el gas puro de $p$ a $p_i$ a $T$ constante.`, L`\tilde s_i(T,p_i)=\tilde s_i(T,p)-\tilde R\ln\frac{p_i}p`, L`Gas ideal: $d\tilde s=\tilde c_p\frac{dT}T-\tilde R\frac{dp}p$ con $dT=0$.`,
        [[L`\tilde s_i(T,p_i)=\tilde s_i(T,p)+\tilde R\ln\frac{p_i}p`, 'Al bajar la presión la entropía sube: falta el menos.'], [L`\tilde s_i(T,p_i)=\tilde s_i(T,p)`, 'La entropía de un gas ideal sí depende de la presión.']]),
      D('Reconoce la entropía parcial.', L`\tilde s_i(T,p_i)=\tilde s_i(T,p)-\tilde R\ln x_i=\bar s_i(T,p)`, L`$p_i/p=x_i$, y es la expresión de la mezcla ideal.`,
        [[L`\tilde s_i(T,p_i)=\tilde s_i(T,p)-\tilde R\ln p_i=\bar s_i(T,p)`, 'Un logaritmo no puede llevar dentro una magnitud con unidades.'], [L`\tilde s_i(T,p_i)=x_i\,\tilde s_i(T,p)=\bar s_i(T,p)`, 'La entropía no se reparte multiplicando por la fracción.']]),
    ],
    cierre: L`Es la regla práctica para compresores y depósitos: evalúa cada gas como puro a su presión parcial y el término de mezcla ya va incluido.`,
  },
  {
    id: 'der-zm', concepto: 'kay', titulo: 'Compresibilidad de una mezcla ideal de gases reales', nivel: 3, origen: 'Anexo 2019-2020, problema 68',
    pide: L`Halla la ecuación térmica de estado de una mezcla ideal de gases reales con los $Z_i$ de sus componentes. Aplícala a $Z_i=1+\frac{p_r^{(i)}}{8T_r^{(i)}}\left(1-\frac{27}{8T_r^{(i)}}\right)$.`,
    pasos: [
      D('Usa que la mezcla es ideal.', L`V=\sum_i n_i\bar v_i=\sum_i n_i\tilde v_i(T,p)`, L`Euler, y en mezcla ideal $\bar v_i=\tilde v_i$ a la misma $T$ y $p$.`,
        [[L`V=\sum_i n_i\tilde v_i(T,p_i)`, L`A la presión parcial cada gas ocuparía todo $V$: eso es Dalton.`], [L`V=\sum_i x_i\tilde v_i(T,p)`, L`Falta $n$: eso es el volumen molar.`]]),
      D('Mete la ecuación de cada gas real.', L`\tilde v_i=\frac{Z_i\tilde RT}p\ \Rightarrow\ V=\frac{\tilde RT}p\sum_i n_iZ_i`, L`Definición de factor de compresibilidad, a la presión total.`,
        [[L`\tilde v_i=\frac{\tilde RT}{Z_ip}\ \Rightarrow\ V=\frac{\tilde RT}p\sum_i\frac{n_i}{Z_i}`, L`$Z=p\tilde v/\tilde RT$: $Z$ multiplica.`], [L`\tilde v_i=\frac{\tilde RT}p\ \Rightarrow\ V=\frac{n\tilde RT}p`, 'Mezcla ideal no significa gases ideales.']]),
      D('Define el factor de la mezcla.', L`pV=n\tilde RT\,Z_m,\qquad Z_m=\sum_i x_iZ_i(T,p)`, L`Saco $n$ y uso $x_i=n_i/n$.`,
        [[L`pV=n\tilde RT\,Z_m,\qquad Z_m=\sum_i Z_i`, 'Falta ponderar: con gases ideales daría el número de componentes.'], [L`pV=n\tilde RT\,Z_m,\qquad Z_m=\prod_i Z_i^{x_i}`, 'Los volúmenes se suman, así que la media es aritmética.']]),
      D('Escribe las coordenadas reducidas de cada componente.', L`Z_i=1+\frac{p\,T_c^{(i)}}{8T\,p_c^{(i)}}\left(1-\frac{27\,T_c^{(i)}}{8T}\right)`, L`$p_r=p/p_c$ y $T_r=T/T_c$, cada uno con su punto crítico.`,
        [[L`Z_i=1+\frac{p\,p_c^{(i)}}{8T\,T_c^{(i)}}\left(1-\frac{27}{8T\,T_c^{(i)}}\right)`, 'Las reducidas son cocientes entre el valor y el crítico.'], [L`Z_i=1+\frac{x_ip\,T_c^{(i)}}{8T\,p_c^{(i)}}\left(1-\frac{27\,T_c^{(i)}}{8T}\right)`, 'Se usa la presión total, no la parcial.']]),
      D('Suma.', L`Z_m=1+\frac p{8T}\sum_i x_i\frac{T_c^{(i)}}{p_c^{(i)}}\left(1-\frac{27\,T_c^{(i)}}{8T}\right)`, L`$\sum x_i=1$ deja el 1 suelto.`,
        [[L`Z_m=k+\frac p{8T}\sum_i x_i\frac{T_c^{(i)}}{p_c^{(i)}}\left(1-\frac{27\,T_c^{(i)}}{8T}\right)`, L`$\sum_i x_i\cdot1=1$, no el número de componentes $k$.`], [L`Z_m=1+\frac p{8T}\frac{\sum x_iT_c^{(i)}}{\sum x_ip_c^{(i)}}\left(1-\frac{27\sum x_iT_c^{(i)}}{8T}\right)`, 'Eso es la regla de Kay, otra aproximación distinta.']]),
    ],
    cierre: L`Con $p\to0$, $Z_m\to1$. Si todos los gases fueran iguales se recupera el $Z$ del puro.`,
  },
  {
    id: 'der-covolumen', concepto: 'cambio-estado', titulo: 'De Helmholtz a la ecuación de estado y la entropía', nivel: 3, origen: 'Anexo 2019-2020, problema 79, apartados a) y b)',
    pide: L`$\tilde f=\tilde f_0-AT\ln\frac{\tilde v-b}{\tilde v_0-b}+CT\left(1-\ln\frac T{T_0}\right)-DT$ con $A,b,C,D$ constantes. Obtén $p(T,\tilde v)$, $\tilde s$ y $\tilde u$, e interpreta $A$ y $C$.`,
    pasos: [
      D('Obtén la presión.', L`p=-\left(\frac{\partial\tilde f}{\partial\tilde v}\right)_T=\frac{AT}{\tilde v-b}`, L`$d\tilde f=-\tilde s\,dT-p\,d\tilde v$. Solo el primer logaritmo depende de $\tilde v$.`,
        [[L`p=\left(\frac{\partial\tilde f}{\partial\tilde v}\right)_T=-\frac{AT}{\tilde v-b}`, 'Falta el signo: daría una presión negativa.'], [L`p=-\left(\frac{\partial\tilde f}{\partial T}\right)_{\tilde v}`, L`Esa derivada es la entropía.`]]),
      D(L`Interpreta $A$.`, L`\tilde v\to\infty:\ p\tilde v\to AT=\tilde RT\ \Rightarrow\ A=\tilde R`, 'A baja densidad todo gas debe comportarse como ideal.',
        [[L`\tilde v\to\infty:\ p\tilde v\to AT\ \Rightarrow\ A=\tilde c_v`, L`$\tilde c_v$ sale de $T\,\partial\tilde s/\partial T$, no de la presión.`], [L`\tilde v\to b:\ p\tilde v\to AT\ \Rightarrow\ A=\tilde R`, L`Con $\tilde v\to b$ la presión se dispara; el límite ideal es $\tilde v$ grande.`]]),
      D('Obtén la entropía.', L`\tilde s=-\left(\frac{\partial\tilde f}{\partial T}\right)_{\tilde v}=\tilde R\ln\frac{\tilde v-b}{\tilde v_0-b}+C\ln\frac T{T_0}+D`, L`La derivada de $T(1-\ln\frac T{T_0})$ es $1-\ln\frac T{T_0}-1=-\ln\frac T{T_0}$.`,
        [[L`\tilde s=\tilde R\ln\frac{\tilde v-b}{\tilde v_0-b}-C\left(1-\ln\frac T{T_0}\right)+D`, L`Falta derivar el logaritmo: ese $-1$ cancela el 1.`], [L`\tilde s=-\tilde R\ln\frac{\tilde v-b}{\tilde v_0-b}-C\ln\frac T{T_0}-D`, L`Signo global: $\tilde s=-\partial\tilde f/\partial T$.`]]),
      D(L`Interpreta $C$.`, L`\tilde c_v=T\left(\frac{\partial\tilde s}{\partial T}\right)_{\tilde v}=C`, L`Capacidad calorífica a volumen constante, y resulta constante.`,
        [[L`\tilde c_p=T\left(\frac{\partial\tilde s}{\partial T}\right)_{\tilde v}=C`, L`A volumen constante es $\tilde c_v$; $\tilde c_p=C+\tilde R$ para este gas.`], [L`\tilde c_v=\left(\frac{\partial\tilde s}{\partial T}\right)_{\tilde v}=\frac CT`, L`Falta el factor $T$.`]]),
      D('Obtén la energía interna.', L`\tilde u=\tilde f+T\tilde s=\tilde f_0+CT`, L`Se cancelan los logaritmos y $DT$: depende solo de $T$ aunque haya covolumen.`,
        [[L`\tilde u=\tilde f-T\tilde s`, L`$\tilde f=\tilde u-T\tilde s$, luego se suma.`], [L`\tilde u=\tilde f_0+CT+\tilde RT\ln\frac{\tilde v-b}{\tilde v_0-b}`, L`Ese término aparece con signos opuestos en $\tilde f$ y en $T\tilde s$ y se cancela.`]]),
    ],
    cierre: L`Como $\tilde u$ solo depende de $T$, al mezclar dos de estos gases en un depósito aislado la temperatura final sale de $\sum n_iC_i(T-T_i)=0$, igual que con gases perfectos.`,
  },
  {
    id: 'der-equilibrio-fases', concepto: 'equilibrio-fases', titulo: 'Condición de equilibrio entre fases', nivel: 1, origen: null,
    pide: L`Demuestra que en el equilibrio entre dos fases a $T$ y $p$ dadas el potencial químico de cada componente es el mismo en ambas.`,
    pasos: [
      D(L`Escribe $dG$ del conjunto al traspasar componente $i$ de la fase 1 a la 2.`, L`dG=\mu_i^{(1)}dn_i^{(1)}+\mu_i^{(2)}dn_i^{(2)}`, L`$T$ y $p$ constantes anulan $-S\,dT+V\,dp$ en cada fase; $G$ es la suma de las dos.`,
        [[L`dG=\mu_i^{(1)}dn_i^{(1)}-\mu_i^{(2)}dn_i^{(2)}`, L`$G$ total es la suma: el signo ya lo pondrá la conservación de la especie.`], [L`dG=n_i^{(1)}d\mu_i^{(1)}+n_i^{(2)}d\mu_i^{(2)}`, L`Eso es Gibbs-Duhem y vale 0 en cada fase; aquí cambian los moles.`]]),
      D('Impón que la especie se conserva.', L`dn_i^{(1)}=-dn_i^{(2)}\ \Rightarrow\ dG=\left(\mu_i^{(2)}-\mu_i^{(1)}\right)dn_i^{(2)}`, 'Lo que sale de una fase entra en la otra.',
        [[L`dn_i^{(1)}=dn_i^{(2)}\ \Rightarrow\ dG=\left(\mu_i^{(2)}+\mu_i^{(1)}\right)dn_i^{(2)}`, 'Eso crearía materia en las dos fases a la vez.'], [L`dn_i^{(1)}=-dn_i^{(2)}\ \Rightarrow\ dG=\left(\mu_i^{(1)}-\mu_i^{(2)}\right)dn_i^{(2)}`, 'Signo cambiado: la fase que recibe suma su μ.']]),
      D('Aplica la condición de equilibrio.', L`dG=0\ \ \forall\,dn_i^{(2)}\ \Rightarrow\ \mu_i^{(1)}=\mu_i^{(2)}`, L`A $T$ y $p$ constantes $G$ es mínima en el equilibrio, y el traspaso es arbitrario.`,
        [[L`dG=0\ \ \forall\,dn_i^{(2)}\ \Rightarrow\ x_i^{(1)}=x_i^{(2)}`, 'Las composiciones de las fases pueden ser muy distintas.'], [L`dS=0\ \ \forall\,dn_i^{(2)}\ \Rightarrow\ \bar s_i^{(1)}=\bar s_i^{(2)}`, L`A $T$ y $p$ fijas el criterio es $G$ mínima, no $S$; hay salto de entropía al cambiar de fase.`]]),
    ],
    cierre: L`Repitiéndolo con cada componente salen $c$ igualdades por pareja de fases, que es lo que cuenta la regla de las fases. Para una sustancia pura se reduce a $g_1=g_2$.`,
  },
];

/* ───────────────────────────── PROBLEMAS ───────────────────────────── */
/** Tres gases distintos a igual T y p: ΔS y ΔG. */
function tresGases(gases, ns, T, p) {
  const nt3 = ns[0] + ns[1] + ns[2], x = ns.map(q => q / nt3), S = -RU * ns.reduce((a, q, i) => a + q * ln(x[i]), 0), c = -RU * ns[2] * ln(x[2]);
  const G = -T * S, xs = [x[0], x[1], x[2]];
  return {
    enunciado: L`Un depósito rígido y aislado tiene tres compartimentos con ${n(ns[0])} kmol de ${gases[0]}, ${n(ns[1])} kmol de ${gases[1]} y ${n(ns[2])} kmol de ${gases[2]}, todos a ${n(T)} K y ${n(p)} bar. Se retiran las separaciones y se mezclan de forma ideal. Con $\tilde R=8314$ J/(kmol K), calcula las variaciones de entropía y de Gibbs.`,
    datos: [{ s: 'n_1', v: ns[0], u: 'kmol', n: 'Moles de ' + gases[0] }, { s: 'n_2', v: ns[1], u: 'kmol', n: 'Moles de ' + gases[1] }, { s: 'n_3', v: ns[2], u: 'kmol', n: 'Moles de ' + gases[2] }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión' }],
    pasos: [
      { id: 'x3', pide: `Fracción molar de ${gases[2]}`, s: 'x_3', u: '-', valor: x[2], tol: 0.01, formula: L`x_3=\frac{n_3}{n_1+n_2+n_3}`, porque: 'La fracción se toma sobre los moles totales de la mezcla.', pista: 'Suma primero los tres.',
        falsos: mal([[L`x_3=\frac{n_3}{n_1+n_2}`, 'El denominador es el total, incluido el propio componente.'], [L`x_3=\frac{n_3M_3}{\sum n_iM_i}`, 'Eso es la fracción másica.']]), errores: tip([[ns[2] / (ns[0] + ns[1]), 'Has dividido por los otros dos gases, no por el total.']]) },
      { id: 'S3', pide: `Lo que aporta ${gases[2]} a la entropía de mezcla`, s: L`\Delta S_3`, u: 'kJ/K', valor: c, tol: 0.015, formula: L`\Delta S_3=-\tilde R\,n_3\ln x_3`, porque: L`Cada gas pasa de $p$ a su presión parcial $x_3p$ a $T$ constante.`, pista: 'Logaritmo neperiano de un número menor que 1: ojo al signo.',
        falsos: mal([[L`\Delta S_3=-\tilde R\,n\ln x_3`, L`Multiplican sus propios moles $n_3$, no los totales.`], [L`\Delta S_3=-\tilde R\,n_3\ln(x_3p)`, 'La presión total se cancela: antes y después es la misma.'], [L`\Delta S_3=-\tilde R\,x_3\ln x_3`, 'Eso es por mol de mezcla; aquí se pide el total.']]),
        errores: tip([[-RU * ns[2] * Math.log10(x[2]), 'Has usado logaritmo decimal: es neperiano.'], [-RU * nt3 * ln(x[2]), 'Has multiplicado por los moles totales.'], [-RU * x[2] * ln(x[2]), 'Has usado la fracción en lugar de los kmol.']]) },
      { id: 'S', pide: 'Variación total de entropía', s: L`\Delta S_m`, u: 'kJ/K', valor: S, tol: 0.012, formula: L`\Delta S_m=-\tilde R\sum_i n_i\ln x_i`, porque: L`En mezcla ideal $\bar s_i-\tilde s_i=-\tilde R\ln x_i$; se suma por los moles.`, pista: 'Tres sumandos, los tres positivos.',
        falsos: mal([[L`\Delta S_m=-\tilde R\,n\sum_i\ln x_i`, 'Cada logaritmo va con sus moles.'], [L`\Delta S_m=\tilde R\sum_i n_i\ln x_i`, 'Saldría negativa en un sistema aislado.'], [L`\Delta S_m=-\tilde R\sum_i n_i\ln(x_ip)`, 'La presión es la misma antes y después y no interviene.']]),
        errores: tip([[S / nt3, 'Es el valor por kmol de mezcla: piden el total.'], [S / Math.LN10, 'Has usado logaritmo decimal.'], [S - c, `Te has dejado el ${gases[2]}: pesa poco en moles, pero no en entropía.`]]) },
      { id: 'G', pide: 'Variación total de Gibbs', s: L`\Delta G_m`, u: 'kJ', valor: G, tol: 0.012, formula: L`\Delta G_m=-T\,\Delta S_m`, porque: L`$\Delta H_m=0$ en mezcla ideal y $T$ no cambia.`, pista: 'Mezclar es espontáneo: decide el signo antes de calcular.',
        falsos: mal([[L`\Delta G_m=T\,\Delta S_m`, L`$G=H-TS$ con $\Delta H=0$.`], [L`\Delta G_m=\Delta H_m-\Delta(TS)=0`, L`$\Delta H=0$, pero $T\Delta S$ no lo es.`]]), errores: tip([[-(T - 273.15) * S, 'Has puesto la temperatura en °C.']]) },
    ],
    cierre: L`$\Delta S>0$ y $\Delta G<0$: mezcla espontánea. El ${gases[2]} es el ${n(100 * x[2], 3)} % de los moles y aporta el ${n(100 * c / S, 3)} % de la entropía. La presión no se usa: escribe por qué. Límite para esta cantidad: $n\tilde R\ln3=${nt(nt3 * RU * ln(3))}$ kJ/K, que solo se alcanza con tres partes iguales.`,
  };
}
const TRIOS = [['N₂', 'O₂', 'CO₂'], ['helio', 'neón', 'argón'], ['CH₄', 'C₂H₆', 'N₂'], ['N₂', 'O₂', 'argón'], ['H₂', 'N₂', 'CO₂']];

const GAS = { // Tc (K), pc (bar), M
  metano: [190.6, 46.0, 16.04], etano: [305.4, 48.8, 30.07], nitrógeno: [126.2, 33.9, 28.01], 'dióxido de carbono': [304.1, 73.8, 44.01],
};

const problemas = [
  {
    id: 'entropia-mezcla', concepto: ['entropia-mezcla'], titulo: 'Helio con neón', nivel: 1, origen: 'P2 enero 2025, cuestión 4 (8 %)', receta: 'Entropía y Gibbs de mezcla', reconoce: 'Dos gases a la misma T y p que se juntan sin más.',
    gen(r) {
      const [A, B] = r ? elige(r, [['helio', 'neón'], ['argón', 'nitrógeno'], ['metano', 'oxígeno'], ['hidrógeno', 'dióxido de carbono']]) : ['helio', 'neón'];
      const a = r ? entre(r, 1, 5, 0.5) : 1, b = r ? entre(r, 1, 8, 0.5) : 3, T = r ? entre(r, 280, 420, 5) : 300, p = r ? entre(r, 1, 8, 0.5) : 2;
      const N = a + b, xa = a / N, xb = b / N, s = -RU * (xa * ln(xa) + xb * ln(xb)), S = N * s, G = -T * S;
      return {
        enunciado: L`Se mezclan ${n(a)} kmol de ${A} y ${n(b)} kmol de ${B}, que se encuentran a ${n(T)} K y ${n(p)} bar. Suponiendo comportamiento ideal, y con $\tilde R=8314$ J/(kmol K), calcula las variaciones de entropía y del potencial de Gibbs total.`,
        datos: [{ s: 'n_A', v: a, u: 'kmol', n: 'Moles de ' + A }, { s: 'n_B', v: b, u: 'kmol', n: 'Moles de ' + B }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión' }],
        pasos: [
          { id: 'xA', pide: `Fracción molar de ${A}`, s: 'x_A', u: '-', valor: xa, tol: 0.01, formula: L`x_A=\frac{n_A}{n_A+n_B}`, porque: 'Moles del componente entre moles totales.', pista: 'El denominador es la suma.',
            falsos: mal([[L`x_A=\frac{n_A}{n_B}`, 'Eso es una razón molar, no una fracción.'], [L`x_A=\frac{n_A}{p(n_A+n_B)}`, 'La presión no interviene en la composición.']]), errores: tip([[a / b, 'Has dividido por los moles del otro gas.']]) },
          { id: 's', pide: 'Entropía de mezcla por kmol de mezcla', s: L`\Delta\tilde s_m`, u: 'kJ/(kmol K)', valor: s, tol: 0.015, formula: L`\Delta\tilde s_m=-\tilde R(x_A\ln x_A+x_B\ln x_B)`, porque: L`$\bar s_i-\tilde s_i=-\tilde R\ln x_i$ ponderado con las fracciones molares.`, pista: L`Con $\tilde R=8{,}314$ kJ/(kmol K) sale directamente en kJ.`,
            falsos: mal([[L`\Delta\tilde s_m=-\tilde R(\ln x_A+\ln x_B)`, 'Falta el peso de cada logaritmo.'], [L`\Delta\tilde s_m=\tilde R(x_A\ln x_A+x_B\ln x_B)`, 'Sería negativa.'], [L`\Delta\tilde s_m=-\tilde R\ln(p/p_0)`, 'La presión total no cambia: no hay término de presión.']]),
            errores: tip([[s / Math.LN10, 'Logaritmo decimal en vez de neperiano.'], [-RU * (ln(xa) + ln(xb)), 'Has sumado los logaritmos sin ponderar.']]) },
          { id: 'S', pide: 'Variación total de entropía', s: L`\Delta S_m`, u: 'kJ/K', valor: S, tol: 0.012, formula: L`\Delta S_m=n\,\Delta\tilde s_m=-\tilde R\sum_i n_i\ln x_i`, porque: 'La entropía es extensiva: multiplica por los kmol totales.', pista: 'Comprueba que es positiva.',
            falsos: mal([[L`\Delta S_m=\Delta\tilde s_m/n`, 'Se multiplica por los moles, no se divide.'], [L`\Delta S_m=(n_A-n_B)\,\Delta\tilde s_m`, 'Cuentan todos los moles de la mezcla.']]), errores: tip([[S / 1000, 'Has usado 8,314 J con kilomoles: te falta un factor 1000.']]) },
          { id: 'G', pide: 'Variación total de Gibbs', s: L`\Delta G_m`, u: 'kJ', valor: G, tol: 0.012, formula: L`\Delta G_m=\Delta H_m-T\Delta S_m=-T\,\Delta S_m`, porque: L`En mezcla ideal $\Delta H_m=0$.`, pista: 'T en kelvin y signo negativo.',
            falsos: mal([[L`\Delta G_m=T\,\Delta S_m`, 'El Gibbs baja en un proceso espontáneo.'], [L`\Delta G_m=-n\,T\,\Delta S_m`, 'Los moles ya están dentro de la entropía total.']]), errores: tip([[-(T - 273.15) * S, 'Has puesto T en °C.']]) },
        ],
        cierre: L`Entropía sube, Gibbs baja: espontáneo. Los ${n(p)} bar no se usan. Cota: $n\tilde R\ln2=${nt(N * RU * Math.LN2)}$ kJ/K, el máximo con dos gases; tu resultado no puede pasarla.`,
      };
    },
  },
  {
    id: 'gibbs-mezcla', concepto: ['entropia-mezcla'], titulo: 'Tres compartimentos', nivel: 1, origen: 'P2 enero 2024, cuestión 3', receta: 'Entropía y Gibbs de mezcla', reconoce: 'Tabiques que se quitan con gases a la misma T y p.',
    gen(r) { return r ? tresGases(elige(r, TRIOS), [entre(r, 2, 8, 0.5), entre(r, 0.5, 3, 0.5), entre(r, 0.05, 0.6, 0.05)], entre(r, 280, 400, 5), entre(r, 1, 6, 0.5)) : tresGases(TRIOS[0], [5, 1, 0.1], 300, 1); },
  },
  {
    id: 'tres-nobles', concepto: ['entropia-mezcla'], titulo: 'Helio, neón y argón', nivel: 1, origen: 'P2 enero 2020, test, pregunta 4', receta: 'Entropía y Gibbs de mezcla', reconoce: 'Recinto dividido en partes; se quitan los tabiques.',
    gen(r) {
      const g = r ? tresGases(TRIOS[1], [entre(r, 1, 4, 0.5), entre(r, 1, 4, 0.5), entre(r, 1, 5, 0.5)], entre(r, 280, 380, 5), entre(r, 1, 5, 0.5)) : tresGases(TRIOS[1], [1, 2, 3], 300, 2);
      if (!r) g.cierre += L` En el test la opción buena decía 50,62 kJ/K y −15,186 MJ: arrastra un redondeo de las fracciones. El valor exacto es 50,45 kJ/K y −15,14 MJ, y los signos ya señalan la opción.`;
      return g;
    },
  },
  {
    id: 'separar-aire', concepto: ['entropia-mezcla', 'composicion'], titulo: 'Lo que cuesta separar', nivel: 2, origen: 'Propio («Te toca» 1.8)', receta: 'Entropía y Gibbs de mezcla', reconoce: 'Trabajo mínimo de separación a T y p constantes: es el proceso inverso de mezclar.',
    gen(r) {
      const [A, Ma, B, Mb, lo, hi, que] = r ? elige(r, [['O₂', 32, 'N₂', 28, 0.15, 0.45, 'aire enriquecido o empobrecido'], ['CO₂', 44, 'N₂', 28, 0.04, 0.2, 'gases de escape secos'], ['He', 4, 'CH₄', 16, 0.02, 0.1, 'gas natural con helio']]) : ['O₂', 32, 'N₂', 28, 0.21, 0.21, 'aire'];
      const x = r ? entre(r, lo, hi, 0.01) : 0.21, T = r ? entre(r, 280, 320, 5) : 300;
      const s = -RU * (x * ln(x) + (1 - x) * ln(1 - x)), W = T * s, M = x * Ma + (1 - x) * Mb, wm = W / M;
      return {
        enunciado: L`¿Qué trabajo mínimo hace falta para separar 1 kmol de ${que} (${n(100 * x)} % de ${A} y ${n(100 * (1 - x))} % de ${B} en moles) en sus componentes puros, a ${n(T)} K y 1 bar constantes? Mezcla ideal, $\tilde R=8{,}314$ kJ/(kmol K), $M=${nt(Ma)}$ y $${nt(Mb)}$ kg/kmol.`,
        datos: [{ s: 'x_A', v: x, u: '-', n: 'Fracción molar de ' + A }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'M_A', v: Ma, u: 'kg/kmol', n: 'Masa molar de ' + A }, { s: 'M_B', v: Mb, u: 'kg/kmol', n: 'Masa molar de ' + B }],
        pasos: [
          { id: 's', pide: 'Entropía que tuvo la mezcla al formarse, por kmol', s: L`\Delta\tilde s_m`, u: 'kJ/(kmol K)', valor: s, tol: 0.015, formula: L`\Delta\tilde s_m=-\tilde R\sum_i x_i\ln x_i`, porque: 'Separar es deshacer la mezcla: hay que rebajar justo esa entropía.', pista: 'Es la fórmula de siempre, por kmol.',
            falsos: mal([[L`\Delta\tilde s_m=-\tilde R\ln x_A`, 'Falta el otro componente y los pesos.'], [L`\Delta\tilde s_m=-\tilde R\sum_i y_i\ln y_i`, 'Se usan fracciones molares, no másicas.']]), errores: tip([[-RU * ln(x), 'Solo has contado un logaritmo sin ponderar.'], [s / Math.LN10, 'Logaritmo decimal.']]) },
          { id: 'W', pide: 'Trabajo mínimo de separación por kmol', s: L`\tilde w_{\min}`, u: 'kJ/kmol', valor: W, tol: 0.015, formula: L`\tilde w_{\min}=\Delta\tilde g_{sep}=+T\,\Delta\tilde s_m`, porque: L`A $T$ y $p$ constantes el trabajo útil mínimo es $\Delta G$, y al separar cambia de signo respecto a mezclar.`, pista: 'Positivo: hay que aportarlo.',
            falsos: mal([[L`\tilde w_{\min}=\Delta\tilde h_{sep}=0`, L`$\Delta H=0$, pero el trabajo mínimo a $T$ y $p$ fijas es $\Delta G$.`], [L`\tilde w_{\min}=\tilde c_pT\,\Delta\tilde s_m`, 'No hay ningún calentamiento: solo T por la entropía.']]), errores: tip([[(T - 273.15) * s, 'T en °C: hay que usar kelvin.']]) },
          { id: 'M', pide: 'Masa molar de la mezcla', s: 'M', u: 'kg/kmol', valor: M, tol: 0.005, formula: L`M=\sum_i x_iM_i`, porque: 'Media con fracciones molares.', pista: 'Pondera cada masa molar con su fracción.',
            falsos: mal([[L`M=\frac{M_A+M_B}2`, 'Solo valdría al 50 %.'], [L`\frac1M=\sum_i\frac{x_i}{M_i}`, 'La media armónica es para fracciones másicas.']]), errores: tip([[(Ma + Mb) / 2, 'Has hecho la media simple.']]) },
          { id: 'wm', pide: 'Trabajo mínimo por kilogramo de mezcla', s: 'w_{\\min}', u: 'kJ/kg', valor: wm, tol: 0.02, formula: L`w_{\min}=\frac{\tilde w_{\min}}M`, porque: 'De kmol a kg se divide por la masa molar.', pista: 'Un kmol son M kilos.',
            falsos: mal([[L`w_{\min}=\tilde w_{\min}\,M`, 'kJ/kmol entre kg/kmol da kJ/kg: se divide.'], [L`w_{\min}=\frac{\tilde w_{\min}}{M_A}`, 'Es por kilo de mezcla, no de A.']]) },
        ],
        cierre: L`No hay reacción química: no se rompen enlaces, se paga por rebajar la entropía. Es un mínimo reversible; una planta real gasta varias veces más. Por kmol obtenido de ${A} salen $${nt(W / x)}$ kJ: cuanto más diluido, más caro.`,
      };
    },
  },
  {
    id: 'compresor-dos-entradas', concepto: ['cambio-estado', 'dalton-amagat'], titulo: 'Compresor con dos entradas', nivel: 3, origen: 'Colección, problema 24', receta: 'Mezcla con cambio de T y p', reconoce: 'Entran gases puros por separado y sale una mezcla a otra T y p.',
    gen(r) {
      const [A, cA, B, cB] = r ? elige(r, [['O₂', 28.97, 'N₂', 37.19], ['argón', 20.79, 'N₂', 29.3], ['He', 20.79, 'CO₂', 41.5], ['O₂', 30.4, 'CO₂', 41.5], ['N₂', 29.3, 'CH₄', 40.8]]) : ['O₂', 28.97, 'N₂', 37.19];
      const R = 8.31, x = r ? entre(r, 0.2, 0.8, 0.05) : 0.5, nd = r ? entre(r, 1, 10, 0.5) : 1, T1 = r ? entre(r, 280, 310, 5) : 300, p1 = 1, p2 = r ? entre(r, 4, 12, 1) : 10;
      const cm = x * cA + (1 - x) * cB, T2 = r ? Math.ceil((T1 + (T1 * Math.pow(p2 / p1, R / cm) - T1) / entre(r, 0.72, 0.9, 0.01)) / 10) * 10 : 600, dT = T2 - T1;
      const pend = nd * (cA - cB) * dT, W = nd * cm * dT, pA = x * p2, pB = (1 - x) * p2, SA = nd * x * (cA * ln(T2 / T1) - R * ln(pA / p1)), SB = nd * (1 - x) * (cB * ln(T2 / T1) - R * ln(pB / p1)), S = SA + SB, SA2 = nd * x * (cA * ln(T2 / T1) - R * ln(p2 / p1)), Smal = nd * (cm * ln(T2 / T1) - R * ln(p2 / p1)), mez = S - Smal;
      return {
        enunciado: L`Un compresor adiabático tiene dos entradas y una salida. Por una entra ${A} y por la otra ${B}, ambos a ${n(T1)} K y ${n(p1)} bar. A la salida hay una mezcla ideal a ${n(T2)} K y ${n(p2)} bar. En total trasiega ${n(nd)} mol/s y la fracción molar de ${A} es ${n(x)}. Datos: $\tilde c_p=${nt(cA)}$ (${A}) y $${nt(cB)}$ (${B}) J/(mol K), $\tilde R=8{,}31$ J/(mol K). Evalúa el efecto de la composición en la potencia, la potencia y el incremento de entropía.`,
        datos: [{ s: 'T_1', v: T1, u: 'K', n: 'Temperatura de entrada' }, { s: 'p_1', v: p1, u: 'bar', n: 'Presión de entrada' }, { s: 'T_2', v: T2, u: 'K', n: 'Temperatura de salida' }, { s: 'p_2', v: p2, u: 'bar', n: 'Presión de salida' }, { s: 'x_A', v: x, u: '-', n: 'Fracción molar de ' + A }, { s: L`\dot n`, v: nd, u: 'mol/s', n: 'Caudal total' }, { s: L`\tilde c_{p,A}`, v: cA, u: 'J/(mol K)', n: 'Calor molar de ' + A }, { s: L`\tilde c_{p,B}`, v: cB, u: 'J/(mol K)', n: 'Calor molar de ' + B }],
        pasos: [
          { id: 'cpm', pide: 'Calor específico molar de la mezcla', s: L`\tilde c_{p,m}`, u: 'J/(mol K)', valor: cm, tol: 0.005, formula: L`\tilde c_{p,m}=x_A\tilde c_{p,A}+(1-x_A)\tilde c_{p,B}`, porque: L`En mezcla ideal $\bar h_i=\tilde h_i$: las entalpías se suman con las fracciones molares.`, pista: 'Media ponderada con las fracciones.',
            falsos: mal([[L`\tilde c_{p,m}=\tilde c_{p,A}+\tilde c_{p,B}`, 'Falta ponderar.'], [L`\tilde c_{p,m}=(1-x_A)\tilde c_{p,A}+x_A\tilde c_{p,B}`, 'Las fracciones están cruzadas.']]), errores: tip(x === 0.5 ? [] : [[(1 - x) * cA + x * cB, 'Has cruzado las fracciones.']]) },
          { id: 'W', pide: 'Potencia que consume (valor absoluto)', s: L`|\dot W|`, u: 'W', valor: W, tol: 0.01, formula: L`|\dot W|=\dot n\,\tilde c_{p,m}(T_2-T_1)`, porque: 'Sistema abierto adiabático: el trabajo es el salto de entalpía. Mezclar no aporta nada a la entalpía.', pista: 'Primer principio en régimen estacionario.',
            falsos: mal([[L`|\dot W|=\dot n(\tilde c_{p,m}-\tilde R)(T_2-T_1)`, L`Eso usa $\tilde c_v$: en sistema abierto va la entalpía.`], [L`|\dot W|=\dot n\,\tilde RT_1\ln\frac{p_2}{p_1}`, 'Eso es una compresión isoterma, y aquí la temperatura sube.']]), errores: tip([[nd * (cm - R) * dT, L`Has usado $\tilde c_v$: en un compresor manda la entalpía.`]]) },
          { id: 'pend', pide: `Cuánto cambia la potencia por unidad de fracción molar de ${A}`, s: L`\frac{d|\dot W|}{dx_A}`, u: 'W', valor: pend, tol: 0.01, formula: L`\frac{d|\dot W|}{dx_A}=\dot n(\tilde c_{p,A}-\tilde c_{p,B})(T_2-T_1)`, porque: L`$\tilde c_{p,m}$ es lineal en $x_A$.`, pista: 'Deriva el calor específico respecto de la fracción.',
            falsos: mal([[L`\frac{d|\dot W|}{dx_A}=\dot n\,\tilde c_{p,A}(T_2-T_1)`, L`Al subir $x_A$ baja $x_B$: también cambia el otro término.`], [L`\frac{d|\dot W|}{dx_A}=\dot n(\tilde c_{p,A}+\tilde c_{p,B})(T_2-T_1)`, L`La derivada de $(1-x_A)$ es $-1$.`]]), errores: tip([[nd * cA * dT, `Has olvidado que al meter más ${A} hay menos ${B}.`]]) },
          { id: 'pA', pide: `Presión parcial de ${A} a la salida`, s: 'p_{A,2}', u: 'bar', valor: pA, tol: 0.01, formula: L`p_{A,2}=x_Ap_2`, porque: 'Ley de Dalton en la mezcla de salida.', pista: 'Fracción molar por presión total.',
            falsos: mal([[L`p_{A,2}=p_2`, 'Esa es la presión total: cada gas solo tiene su parte.'], [L`p_{A,2}=y_Ap_2`, 'Con fracción molar, no másica.']]), errores: tip([[p2, 'Es la total, no la parcial.']]) },
          { id: 'SA', pide: `Variación de entropía de ${A}`, s: L`\Delta\dot S_A`, u: 'W/K', valor: SA, tolAbs: Math.max(0.015 * Math.abs(SA), 0.02 * nd), formula: L`\Delta\dot S_A=\dot n_A\left(\tilde c_{p,A}\ln\frac{T_2}{T_1}-\tilde R\ln\frac{x_Ap_2}{p_1}\right)`, porque: L`Va de puro a $(T_1,p_1)$ a estar a $T_2$ y su presión parcial.`, pista: L`$\dot n_A=x_A\dot n$ y presión parcial en el logaritmo.`,
            falsos: mal([[L`\Delta\dot S_A=\dot n_A\left(\tilde c_{p,A}\ln\frac{T_2}{T_1}-\tilde R\ln\frac{p_2}{p_1}\right)`, 'Presión total: pierdes la entropía de mezcla.'], [L`\Delta\dot S_A=\dot n_A\left(\tilde c_{p,A}\ln\frac{T_2}{T_1}+\tilde R\ln\frac{x_Ap_2}{p_1}\right)`, 'Comprimir baja la entropía: el término de presión resta.'], [L`\Delta\dot S_A=\dot n\left(\tilde c_{p,A}\ln\frac{T_2}{T_1}-\tilde R\ln\frac{x_Ap_2}{p_1}\right)`, 'El caudal es el de A, no el total.']]),
            errores: tip([[SA2, 'Has usado la presión total de salida: falta la mezcla.'], [SA / x, 'Has usado el caudal total en vez del de este gas.']]) },
          { id: 'SB', pide: `Variación de entropía de ${B}`, s: L`\Delta\dot S_B`, u: 'W/K', valor: SB, tolAbs: Math.max(0.015 * Math.abs(SB), 0.02 * nd), formula: L`\Delta\dot S_B=\dot n_B\left(\tilde c_{p,B}\ln\frac{T_2}{T_1}-\tilde R\ln\frac{(1-x_A)p_2}{p_1}\right)`, porque: 'Igual que el otro, con sus datos.', pista: L`$x_B=1-x_A$.`,
            falsos: mal([[L`\Delta\dot S_B=\dot n_B\left(\tilde c_{p,B}\ln\frac{T_2}{T_1}-\tilde R\ln\frac{p_2}{p_1}\right)`, 'Otra vez la presión total.'], [L`\Delta\dot S_B=\dot n_B\left(\tilde c_{p,B}\frac{T_2-T_1}{T_1}-\tilde R\ln\frac{(1-x_A)p_2}{p_1}\right)`, 'La temperatura cambia mucho: hay que integrar, sale logaritmo.']]), errores: tip([[SB / (1 - x), 'Has usado el caudal total.']]) },
          { id: 'S', pide: 'Incremento total de entropía', s: L`\Delta\dot S`, u: 'W/K', valor: S, tolAbs: Math.max(0.015 * S, 0.03 * nd), formula: L`\Delta\dot S=\Delta\dot S_A+\Delta\dot S_B`, porque: 'La entropía es aditiva y el término de mezcla ya va en las presiones parciales.', pista: 'Solo hay que sumar.',
            falsos: mal([[L`\Delta\dot S=\Delta\dot S_A+\Delta\dot S_B-\dot n\tilde R\sum x_i\ln x_i`, 'Contarías la mezcla dos veces.'], [L`\Delta\dot S=x_A\Delta\dot S_A+x_B\Delta\dot S_B`, 'Los caudales ya están ponderados en cada término.']]),
            errores: tip([[Smal, 'Te falta la entropía de mezcla.'], [S + mez, 'Has sumado la entropía de mezcla dos veces.']]) },
        ],
        cierre: L`Es adiabático, así que $\Delta\dot S$ es la generación y debe ser positiva. Se parte en dos: calentar y comprimir, $${nt(Smal)}$ W/K, y mezclar, $-\dot n\tilde R\sum x_i\ln x_i=${nt(mez)}$ W/K.${r ? '' : ' La diapositiva da −2468,3 W para la pendiente; con los datos impresos salen −2466 W.'}`,
      };
    },
  },
  {
    id: 'volumenes-parciales', concepto: ['parcial', 'tangente', 'excesos', 'euler'], titulo: 'Parciales con la tangente', nivel: 2, origen: 'Colección, problema 23 (prueba final de la ficha)', receta: 'Propiedades molares parciales desde una fórmula', reconoce: L`Dan $\tilde v_m$ como polinomio en $x_B$.`,
    gen(r) {
      const a = r ? entre(r, 15, 60, 1) : 18, b = r ? entre(r, 4, 25, 1) : 8, c = r ? entre(r, 2, 6, 0.5) * (r() < 0.35 ? -1 : 1) : 2, x = r ? entre(r, 0.2, 0.8, 0.05) : 0.25, N = r ? entre(r, 2, 12, 1) : 4;
      const v = a + b * x - c * x * x, d = b - 2 * c * x, vA = v - x * d, vB = v + (1 - x) * d, vid = a + (b - c) * x, vE = c * x * (1 - x), V = N * v, sg = c > 0 ? '-' : '+', cc = nt(Math.abs(c));
      return {
        enunciado: L`El volumen molar de una mezcla binaria es $\tilde v_m=${nt(a)}+${nt(b)}\,x_B${sg}${cc === '1' ? '' : cc + '\\,'}x_B^2$ en cm³/mol. Para $x_B=${nt(x)}$ halla los volúmenes molares parciales de A y de B, el volumen de exceso y el volumen de ${n(N)} mol de mezcla.`,
        datos: [{ s: 'a', v: a, u: 'cm³/mol', n: 'Término independiente' }, { s: 'b', v: b, u: 'cm³/mol', n: 'Coeficiente lineal' }, { s: 'c', v: c, u: 'cm³/mol', n: 'Coeficiente c: el término cuadrático es −c·x²' }, { s: 'x_B', v: x, u: '-', n: 'Fracción molar de B' }, { s: 'n', v: N, u: 'mol', n: 'Moles de mezcla' }],
        pasos: [
          { id: 'v', pide: 'Volumen molar de la mezcla', s: L`\tilde v_m`, u: 'cm³/mol', valor: v, tolAbs: Math.min(0.003 * v, 0.4 * Math.abs(vE)), formula: L`\tilde v_m=a+b\,x_B-c\,x_B^2`, porque: 'Evaluar la función en tu composición.', pista: 'Sustituye sin más.',
            falsos: mal([[L`\tilde v_m=(1-x_B)a+x_B(a+b-c)`, 'Eso es la mezcla ideal.'], [L`\tilde v_m=a+b-2c\,x_B`, 'Has derivado la mitad: esto no es la función.']]), errores: tip([[vid, 'Es el volumen de la mezcla ideal, no el de la real.']]) },
          { id: 'vA', pide: 'Volumen molar parcial de A', s: L`\bar v_A`, u: 'cm³/mol', valor: vA, tolAbs: Math.min(0.003 * vA, 0.4 * Math.abs(c) * x * x), formula: L`\bar v_A=\tilde v_m-x_B\frac{d\tilde v_m}{dx_B}`, porque: L`Es el corte de la tangente con el eje $x_B=0$.`, pista: L`La pendiente es $b-2cx_B$.`,
            falsos: mal([[L`\bar v_A=\tilde v_m(0)=a`, 'Eso es A puro: el extremo de la curva, no el corte de la tangente.'], [L`\bar v_A=\tilde v_m-(1-x_B)\frac{d\tilde v_m}{dx_B}`, L`Fracción cruzada: en $x_B\to0$ no daría el puro.`], [L`\bar v_A=\tilde v_m+x_B\frac{d\tilde v_m}{dx_B}`, 'Signo: al añadir A baja la fracción de B.']]),
            errores: tip([[v - (1 - x) * d, 'Has cruzado las fracciones.'], [v + x * d, 'Signo cambiado en el término de la pendiente.'], [a, 'Eso es A puro, no el volumen parcial.']]) },
          { id: 'vB', pide: 'Volumen molar parcial de B', s: L`\bar v_B`, u: 'cm³/mol', valor: vB, tolAbs: Math.min(0.003 * vB, 0.4 * Math.abs(c) * (1 - x) ** 2), formula: L`\bar v_B=\tilde v_m+(1-x_B)\frac{d\tilde v_m}{dx_B}`, porque: L`Corte de la misma tangente con $x_B=1$.`, pista: 'Misma pendiente, el otro borde.',
            falsos: mal([[L`\bar v_B=\frac{d\tilde v_m}{dx_B}`, L`La pendiente es $\bar v_B-\bar v_A$, no $\bar v_B$.`], [L`\bar v_B=\tilde v_m(1)=a+b-c`, 'Eso es B puro.']]), errores: tip([[d, L`La pendiente es la diferencia entre parciales.`], [a + b - c, 'Eso es B puro.']]) },
          { id: 'vE', pide: 'Volumen molar de exceso', s: L`\tilde v^E`, u: 'cm³/mol', valor: vE, tolAbs: Math.max(0.02 * Math.abs(vE), 0.006), formula: L`\tilde v^E=\tilde v_m-\left[(1-x_B)\tilde v_A+x_B\tilde v_B\right]=c\,x_B(1-x_B)`, porque: L`Real menos ideal, con los puros $\tilde v_A=a$ y $\tilde v_B=a+b-c$.`, pista: 'La ideal es la recta que une los puros.',
            falsos: mal([[L`\tilde v^E=\tilde v_m-\left[(1-x_B)\bar v_A+x_B\bar v_B\right]`, 'Con las parciales da cero siempre: es el teorema de Euler.'], [L`\tilde v^E=c\,x_B^2`, L`Eso es $\bar v_A-\tilde v_A$, solo la parte de A.`]]), errores: tip([[c * x * x, 'Eso es la diferencia de A con su puro, no el exceso de la mezcla.'], [-vE, 'Exceso es real menos ideal.']]) },
          { id: 'V', pide: `Volumen de ${n(N)} mol de mezcla`, s: 'V', u: 'cm³', valor: V, tol: 0.005, formula: L`V=n\,\tilde v_m=n_A\bar v_A+n_B\bar v_B`, porque: 'Volumen total: moles por volumen molar. Por Euler, también con las parciales.', pista: 'Usa el camino que no hayas usado para comprobar.',
            falsos: mal([[L`V=n(\bar v_A+\bar v_B)`, 'Falta ponderar con las fracciones.'], [L`V=n_A\tilde v_A+n_B\tilde v_B`, 'Con los puros obtienes la mezcla ideal.']]), errores: tip([[N * vid, 'Has sumado los puros: eso es la mezcla ideal.'], [N * (vA + vB), 'Has sumado las parciales sin ponderar.']]) },
        ],
        cierre: L`Prueba de Euler: $${nt(1 - x)}\cdot${nt(vA, 5)}+${nt(x)}\cdot${nt(vB, 5)}=${nt(v, 5)}$. ${c > 0 ? 'El exceso es positivo: la mezcla se dilata respecto a la ideal.' : 'El exceso es negativo: la mezcla se contrae respecto a la ideal.'} Además $\bar v_A-\tilde v_A=c\,x_B^2$ y $\bar v_B-\tilde v_B=c\,x_A^2$, el resultado de P2 de 2018.`,
      };
    },
  },
  {
    id: 'entalpias-parciales', concepto: ['parcial', 'excesos', 'consecuencias-ideal'], titulo: 'Calor al mezclar', nivel: 2, origen: 'P2 enero 2019, test, pregunta 5 (con números propios)', receta: 'Propiedades molares parciales desde una fórmula', reconoce: L`Dan $H$ con moles y una fracción escondida dentro.`,
    gen(r) {
      const a = r ? entre(r, 3, 12, 0.5) : 5, b = r ? entre(r, 4, 14, 0.5) : 8, c = r ? entre(r, 1, 4, 0.25) : 3, nA = r ? entre(r, 2, 5, 1) : 2, nB = r ? entre(r, 2, 5, 1) : 3;
      const N = nA + nB, x = nB / N, hA = a + c * x * x, hB = a + b - c * (2 * x - x * x), H = a * N + nB * (b - c * x), dH = N * c * x * (1 - x);
      return {
        enunciado: L`La entalpía de una mezcla de A y B es $H=a(n_A+n_B)+n_B(b-c\,x_B)$, con $a=${nt(a)}$, $b=${nt(b)}$ y $c=${nt(c)}$ kJ/mol. Se tienen ${n(nA)} mol de A y ${n(nB)} mol de B. Halla las entalpías molares parciales y el calor intercambiado al formar la mezcla a $T$ y $p$ constantes a partir de los puros.`,
        datos: [{ s: 'a', v: a, u: 'kJ/mol', n: 'Constante' }, { s: 'b', v: b, u: 'kJ/mol', n: 'Constante' }, { s: 'c', v: c, u: 'kJ/mol', n: 'Constante' }, { s: 'n_A', v: nA, u: 'mol', n: 'Moles de A' }, { s: 'n_B', v: nB, u: 'mol', n: 'Moles de B' }],
        pasos: [
          { id: 'hA', pide: 'Entalpía molar parcial de A', s: L`\bar h_A`, u: 'kJ/mol', valor: hA, tolAbs: Math.min(0.005 * hA, 0.4 * c * x * x), formula: L`\bar h_A=\left(\frac{\partial H}{\partial n_A}\right)_{n_B}=a+c\,x_B^2`, porque: L`$x_B$ depende de $n_A$: escribe $n_Bx_B=n_B^2/(n_A+n_B)$ antes de derivar.`, pista: 'Dos signos menos se compensan.',
            falsos: mal([[L`\bar h_A=a`, L`Has tratado $x_B$ como constante.`], [L`\bar h_A=a-c\,x_B^2`, 'La derivada de 1/n también es negativa: queda más.']]), errores: tip([[a - c * x * x, 'Signo del término en c.'], [a, L`Has olvidado que $x_B$ depende de $n_A$.`], [a + c * x, L`Es $x_B^2$, no $x_B$.`]]) },
          { id: 'hB', pide: 'Entalpía molar parcial de B', s: L`\bar h_B`, u: 'kJ/mol', valor: hB, tolAbs: Math.min(0.005 * hB, 0.4 * c * x * x), formula: L`\bar h_B=\left(\frac{\partial H}{\partial n_B}\right)_{n_A}=a+b-c(2x_B-x_B^2)`, porque: 'Derivada del cociente: numerador y denominador cambian.', pista: L`Derivada de $n_B^2/n$: $(2n_Bn-n_B^2)/n^2$.`,
            falsos: mal([[L`\bar h_B=a+b-2c\,x_B`, 'Falta derivar el denominador.'], [L`\bar h_B=a+b-c\,x_B`, L`Has dejado $x_B$ fijo.`]]), errores: tip([[a + b - 2 * c * x, 'Te falta la derivada del denominador.'], [a + b - c * x, L`Has dejado $x_B$ constante al derivar.`]]) },
          { id: 'H', pide: 'Entalpía total de la mezcla', s: 'H', u: 'kJ', valor: H, tol: 0.005, formula: L`H=n_A\bar h_A+n_B\bar h_B`, porque: 'Euler. Debe coincidir con sustituir en el enunciado.', pista: 'Haz los dos caminos: es tu comprobación.',
            falsos: mal([[L`H=\bar h_A+\bar h_B`, 'Cada parcial va por mol: faltan los moles.'], [L`H=x_A\bar h_A+x_B\bar h_B`, 'Eso es por mol de mezcla.']]), errores: tip([[H / N, 'Es la molar, no la total.']]) },
          { id: 'Q', pide: 'Calor intercambiado al mezclar', s: 'Q_p', u: 'kJ', valor: dH, tol: 0.02, formula: L`Q_p=\Delta H_m=H-n_A\tilde h_A-n_B\tilde h_B=n\,c\,x_Ax_B`, porque: L`A $p$ constante $Q=\Delta H$. Los puros son $\tilde h_A=a$ y $\tilde h_B=a+b-c$.`, pista: 'Resta la entalpía de los puros separados.',
            falsos: mal([[L`Q_p=H`, 'H absoluta no es calor: hace falta la variación.'], [L`Q_p=n\,c(x_A^2+x_B^2)`, 'Falta ponderar cada diferencia con su fracción.'], [L`Q_p=H-n_Aa-n_B(a+b)`, L`B puro vale $a+b-c$.`]]), errores: tip([[H - nA * a - nB * (a + b), L`La entalpía de B puro es $a+b-c$, no $a+b$.`], [dH / N, 'Es por mol de mezcla.']]) },
        ],
        cierre: L`$Q>0$: la mezcla absorbe calor, luego no es ideal. Si $c$ fuera 0 las parciales serían constantes y $Q=0$.`,
      };
    },
  },
  {
    id: 'u-parcial', concepto: ['euler', 'parcial'], titulo: 'La fórmula que solo enseña el soluto', nivel: 3, origen: 'P2 enero 2022, test, pregunta 4 (con números propios)', receta: 'Propiedades molares parciales desde una fórmula', reconoce: L`$U$ aparece solo en función de $n_2$ y hablan del total de moles.`,
    gen(r) {
      const A = r ? entre(r, 100, 300, 10) : 120, B = r ? entre(r, 3, 12, 1) : 6, C = r ? entre(r, 0.5, 3, 0.5) : 2, Dc = r ? entre(r, 0.1, 0.8, 0.1) : 0.5, n2 = r ? elige(r, [1, 2, 3, 4, 5, 6]) : 4, n1 = r ? entre(r, 8, 20, 1) : 10, N = n1 + n2;
      const u2 = B + 1.5 * C * Math.sqrt(n2) + 2 * Dc * n2, U = A + B * n2 + C * n2 ** 1.5 + Dc * n2 * n2, u1 = (U - n2 * u2) / n1, up = A / n1;
      return {
        enunciado: L`Para una cantidad fija del componente 1, la energía interna de una mezcla es $U=A+Bn_2+Cn_2^{3/2}+Dn_2^2$ (kJ, con $n_2$ en mol), donde $A=${nt(A)}$, $B=${nt(B)}$, $C=${nt(C)}$ y $D=${nt(Dc)}$. En total hay ${n(N)} mol, de los que ${n(n2)} son del componente 2. Halla las energías internas molares parciales.`,
        datos: [{ s: 'A', v: A, u: 'kJ', n: 'Coeficiente' }, { s: 'B', v: B, u: 'kJ/mol', n: 'Coeficiente' }, { s: 'C', v: C, u: 'kJ/mol^1,5', n: 'Coeficiente' }, { s: 'D', v: Dc, u: 'kJ/mol²', n: 'Coeficiente' }, { s: 'n', v: N, u: 'mol', n: 'Moles totales' }, { s: 'n_2', v: n2, u: 'mol', n: 'Moles del componente 2' }],
        pasos: [
          { id: 'u2', pide: 'Energía interna molar parcial del componente 2', s: L`\bar u_2`, u: 'kJ/mol', valor: u2, tol: 0.01, formula: L`\bar u_2=B+\tfrac32C\,n_2^{1/2}+2D\,n_2`, porque: L`Derivar respecto de $n_2$ con $n_1$ fijo, que es justo como está ajustada la fórmula.`, pista: 'Derivada de potencias.',
            falsos: mal([[L`\bar u_2=\frac U{n_2}`, 'Dividir no es derivar.'], [L`\bar u_2=B+C\,n_2^{1/2}+D\,n_2`, 'Faltan los exponentes que bajan: 3/2 y 2.']]), errores: tip([[U / n2, 'Has dividido U entre los moles de 2.'], [B + C * Math.sqrt(n2) + Dc * n2, 'No has bajado los exponentes al derivar.']]) },
          { id: 'U', pide: 'Energía interna total', s: 'U', u: 'kJ', valor: U, tol: 0.01, formula: L`U=A+Bn_2+Cn_2^{3/2}+Dn_2^2`, porque: 'Hace falta para despejar la otra parcial con Euler.', pista: 'Sustituye.',
            falsos: mal([[L`U=n\left(A+Bn_2+Cn_2^{3/2}+Dn_2^2\right)`, L`$U$ ya es la total.`], [L`U=n_2\bar u_2`, 'Falta la parte del componente 1.']]) },
          { id: 'u1', pide: 'Energía interna molar parcial del componente 1', s: L`\bar u_1`, u: 'kJ/mol', valor: u1, tol: 0.015, formula: L`\bar u_1=\frac{U-n_2\bar u_2}{n-n_2}`, porque: L`Los coeficientes dependen de $n_1$ sin decirlo, así que no puedes derivar respecto de $n_1$. Euler vale siempre.`, pista: L`$U=n_1\bar u_1+n_2\bar u_2$.`,
            falsos: mal([[L`\bar u_1=\left(\frac{\partial U}{\partial n_1}\right)_{n_2}=0`, L`$A$, $B$, $C$ y $D$ cambian con $n_1$.`], [L`\bar u_1=\frac{U-n_2\bar u_2}n`, L`Se divide por $n_1=n-n_2$.`], [L`\bar u_1=\frac{U}{n}-\bar u_2`, 'Falta ponderar: Euler lleva los moles de cada uno.']]), errores: tip([[(U - n2 * u2) / N, 'Has dividido por los moles totales.'], [U / N - u2, 'Euler lleva los moles de cada componente.']]) },
          { id: 'up', pide: 'Energía interna molar del componente 1 puro', s: L`\tilde u_1`, u: 'kJ/mol', valor: up, tol: 0.01, formula: L`\tilde u_1=\frac A{n_1}`, porque: L`Con $n_2=0$ solo queda $A$, la energía de los $n_1$ moles puros.`, pista: L`Haz $n_2=0$ en la fórmula.`,
            falsos: mal([[L`\tilde u_1=A`, L`$A$ es la energía de los $n_1$ moles, no de uno.`], [L`\tilde u_1=\frac An`, L`Con $n_2=0$ los moles son $n_1$.`]]), errores: tip([[A / N, 'Has dividido por los moles totales.'], [A, 'Es la energía de todos los moles de 1.']]) },
        ],
        cierre: L`$\bar u_1<\tilde u_1$: el soluto rebaja la energía parcial del disolvente en $${nt(up - u1)}$ kJ/mol, así que la mezcla no es ideal. Comprueba: $n_1\bar u_1+n_2\bar u_2=${nt(n1 * u1 + n2 * u2)}$ kJ.`,
      };
    },
  },
  {
    id: 'fugacidad-z', concepto: ['fugacidad-z', 'fugacidad'], titulo: 'La presión que de verdad empuja', nivel: 2, origen: 'Apuntes, tema 9 (ejemplo del CO₂)', receta: 'Fugacidad de un gas puro', reconoce: L`Dan $Z$ o el segundo coeficiente del virial y preguntan por $f$.`,
    gen(r) {
      const [g, B] = r ? elige(r, [['CO₂', -122], ['etano', -182], ['metano', -42], ['amoniaco', -260], ['xenón', -130]]) : ['CO₂', -122];
      const T = 300, p = r ? (g === 'amoniaco' ? entre(r, 2, 8, 0.5) : g === 'metano' ? entre(r, 20, 60, 2) : entre(r, 8, 30, 1)) : 20;
      const R = 8.314, k = B * 1e-6 * p * 1e5 / (R * T), Z = 1 + k, fu = p * Math.exp(k), dmu = R * T * k;
      return {
        enunciado: L`Un gas (${g}) está a ${T} K y ${n(p)} bar. Su factor de compresibilidad sigue $Z=1+\frac{B'p}{\tilde RT}$ con $B'=${nt(B)}$ cm³/mol a esa temperatura. Halla su fugacidad y cuánto se aparta su potencial químico del que tendría como gas ideal. $\tilde R=8{,}314$ J/(mol K).`,
        datos: [{ s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión' }, { s: "B'", v: B, u: 'cm³/mol', n: 'Segundo coeficiente del virial' }],
        pasos: [
          { id: 'Z', pide: 'Factor de compresibilidad', s: 'Z', u: '-', valor: Z, tol: 0.004, formula: L`Z=1+\frac{B'p}{\tilde RT}`, porque: 'Mide el desvío del gas ideal a tu presión.', pista: '1 cm³ = 10⁻⁶ m³ y 1 bar = 10⁵ Pa.',
            falsos: mal([[L`Z=\frac{B'p}{\tilde RT}`, 'Falta el 1 del gas ideal.'], [L`Z=1+\frac{B'\tilde RT}{p}`, L`El segundo término es adimensional: $B'p/\tilde RT$.`]]), errores: tip([[1 - k, 'Has perdido el signo negativo del coeficiente.'], [1 + k / 10, 'Revisa los cambios de unidades: cm³ a m³ y bar a Pa.']]) },
          { id: 'lnnu', pide: 'Logaritmo del coeficiente de fugacidad', s: L`\ln\frac fp`, u: '-', valor: k, tol: 0.02, formula: L`\ln\frac fp=\int_0^p\frac{Z-1}p\,dp=\frac{B'p}{\tilde RT}`, porque: L`El integrando es la constante $B'/\tilde RT$: la integral es inmediata y vale $Z-1$.`, pista: L`$(Z-1)/p$ no depende de $p$.`,
            falsos: mal([[L`\ln\frac fp=\int_0^p(Z-1)\,dp=\frac{B'p^2}{2\tilde RT}`, L`Falta dividir por $p$ dentro de la integral.`], [L`\ln\frac fp=\ln Z`, L`$f/p$ no es $Z$, aunque se parezcan a baja presión.`]]), errores: tip([[ln(Z), L`Has tomado $f/p=Z$.`], [k / 2, 'Te sobra el factor 1/2 de una integral mal planteada.']]) },
          { id: 'f', pide: 'Fugacidad', s: 'f', u: 'bar', valor: fu, tol: 0.01, formula: L`f=p\,e^{\ln(f/p)}`, porque: 'Se deshace el logaritmo. Tiene unidades de presión.', pista: 'Debe salir algo menor que p.',
            falsos: mal([[L`f=p+\ln\frac fp`, 'Se multiplica por la exponencial, no se suma.'], [L`f=\frac{p}{e^{\ln(f/p)}}`, 'Al revés: saldría mayor que p.']]), errores: tip([[p * Math.exp(-k), 'Signo del exponente: las atracciones hacen f < p.']]) },
          { id: 'dmu', pide: L`Diferencia entre $\mu$ real y el del gas ideal a la misma $T$ y $p$`, s: L`\mu-\mu^{gi}`, u: 'J/mol', valor: dmu, tol: 0.02, formula: L`\mu-\mu^{gi}=\tilde RT\ln\frac fp`, porque: L`El gas ideal tiene $f=p$ y la misma referencia, que se cancela.`, pista: 'Ya tienes el logaritmo.',
            falsos: mal([[L`\mu-\mu^{gi}=\tilde R\ln\frac fp`, L`Falta $T$: eso tendría unidades de entropía.`], [L`\mu-\mu^{gi}=\tilde RT\ln f`, 'Hay que comparar con p, y un logaritmo no admite unidades.']]) },
        ],
        cierre: L`$\nu=f/p=${nt(fu / p, 3)}$: el gas «empuja» como uno ideal a ${n(fu, 3)} bar porque dominan las atracciones. Fíjate en que $Zp=${nt(Z * p, 3)}$ bar se parece, pero no es la fugacidad: solo coinciden a primer orden.`,
      };
    },
  },
  {
    id: 'fugacidad-componente', concepto: ['mezcla-ideal', 'fugacidad-z'], titulo: 'Fugacidad dentro de la mezcla', nivel: 2, origen: 'Propio', receta: 'Lewis-Randall con un gas real', reconoce: L`Piden $\bar f_i$ en una mezcla ideal de gases que no son ideales.`,
    gen(r) {
      const R = 8.314, T = 300, [g, B] = r ? elige(r, [['CO₂', -122], ['etano', -182], ['xenón', -130]]) : ['CO₂', -122], x = r ? entre(r, 0.1, 0.8, 0.05) : 0.3, p = r ? entre(r, 10, 30, 1) : 20;
      const k = B * 1e-6 * p * 1e5 / (R * T), fp = p * Math.exp(k), pi = x * p, fi = x * fp, dmu = R * T * ln(x), mala = pi * Math.exp(k * x);
      return {
        enunciado: L`En una mezcla gaseosa ideal a ${T} K y ${n(p)} bar, el ${g} tiene fracción molar ${n(x)}. Puro, a ${T} K, sigue $Z=1+\frac{B'p}{\tilde RT}$ con $B'=${nt(B)}$ cm³/mol. Halla su fugacidad en la mezcla y cuánto baja su potencial químico al mezclarse. $\tilde R=8{,}314$ J/(mol K).`,
        datos: [{ s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión total' }, { s: 'x_i', v: x, u: '-', n: 'Fracción molar de ' + g }, { s: "B'", v: B, u: 'cm³/mol', n: 'Segundo coeficiente del virial' }],
        pasos: [
          { id: 'fp', pide: 'Fugacidad del gas puro a la T y p de la mezcla', s: L`\tilde f_i`, u: 'bar', valor: fp, tol: 0.01, formula: L`\tilde f_i=p\,\exp\!\left(\frac{B'p}{\tilde RT}\right)`, porque: 'Lewis-Randall pide el puro a la presión total.', pista: 'Olvida la mezcla por un momento: solo el gas puro a p.',
            falsos: mal([[L`\tilde f_i=x_ip\,\exp\!\left(\frac{B'x_ip}{\tilde RT}\right)`, 'Has usado la presión parcial: el puro va a la presión total.'], [L`\tilde f_i=p`, 'Mezcla ideal no significa gas ideal.']]), errores: tip([[p, 'Has supuesto gas ideal.'], [p * Math.exp(-k), 'Signo del exponente.']]) },
          { id: 'pi', pide: 'Presión parcial', s: 'p_i', u: 'bar', valor: pi, tol: 0.01, formula: L`p_i=x_ip`, porque: 'Sirve para comparar: es la fugacidad que tendría si todo fuera gas ideal.', pista: 'Dalton.',
            falsos: mal([[L`p_i=x_i\tilde f_i`, 'Eso ya es la fugacidad en la mezcla.'], [L`p_i=\frac p{x_i}`, 'La parcial nunca supera a la total.']]) },
          { id: 'fi', pide: 'Fugacidad en la mezcla', s: L`\bar f_i`, u: 'bar', valor: fi, tol: 0.01, formula: L`\bar f_i=x_i\tilde f_i`, porque: 'Es la definición de mezcla ideal.', pista: 'Fracción molar por la del puro.',
            falsos: mal([[L`\bar f_i=x_ip`, 'Solo si además los gases son ideales.'], [L`\bar f_i=\tilde f_i+\ln x_i`, L`El logaritmo aparece en $\mu$, no en $f$.`]]), errores: tip([[pi, 'Esa es la presión parcial: el gas no es ideal.'], [mala, 'Has evaluado el puro a la presión parcial.']]) },
          { id: 'dmu', pide: 'Cambio de potencial químico respecto al puro', s: L`\mu_i-\mu_i^*`, u: 'J/mol', valor: dmu, tol: 0.015, formula: L`\mu_i-\mu_i^*=\tilde RT\ln x_i`, porque: L`$\tilde RT\ln(\bar f_i/\tilde f_i)$ y el cociente es $x_i$: el virial no influye.`, pista: 'Diluir baja μ.',
            falsos: mal([[L`\mu_i-\mu_i^*=\tilde RT\ln\frac{\bar f_i}p`, 'Hay que comparar con el puro a la misma p, no con p.'], [L`\mu_i-\mu_i^*=\tilde R\ln x_i`, L`Falta $T$.`]]), errores: tip([[-dmu, 'Diluir baja el potencial, no lo sube.'], [R * T * ln(fi / p), 'Has comparado con la presión en vez de con la fugacidad del puro.']]) },
        ],
        cierre: L`$\bar f_i<p_i$ por las atracciones del gas real, y el cociente $\bar f_i/p_i$ es el mismo coeficiente de fugacidad del puro. La bajada de $\mu$ solo depende de la composición.`,
      };
    },
  },
  {
    id: 'mezcla-distinta-temperatura', concepto: ['cambio-estado', 'dalton-amagat'], titulo: 'Dos gases a distinta temperatura', nivel: 3, origen: 'Anexo 2019-2020, problema 79, apartados c) y d)', receta: 'Mezcla con cambio de T y p', reconoce: 'Depósito rígido y aislado con dos gases separados a temperaturas distintas.',
    gen(r) {
      const R = 8.31, cA = r ? elige(r, [20.8, 12.5, 28.5]) : 20.8, cB = r ? elige(r, [20.8, 12.5, 24.9]) : 20.8, nA = r ? entre(r, 1, 4, 0.5) : 1, nB = r ? entre(r, 1, 4, 0.5) : 1, tA = r ? entre(r, 50, 200, 5) : 50, tB = r ? entre(r, 0, 30, 5) : 25, p1 = r ? entre(r, 1, 3, 0.5) : 1, bB = r ? entre(r, 2, 40, 2) : 4;
      const TA = tA + 273.15, TB = tB + 273.15, T = (nA * cA * TA + nB * cB * TB) / (nA * cA + nB * cB), dUA = nA * cA * (T - TA), p2 = p1 * (nA + nB) * T / (nA * TA + nB * TB), xA = nA / (nA + nB), xB = 1 - xA;
      const SA = nA * ((cA + R) * ln(T / TA) - R * ln(xA * p2 / p1)), SB = nB * ((cB + R) * ln(T / TB) - R * ln(xB * p2 / p1)), S = SA + SB, mez = -R * (nA * ln(xA) + nB * ln(xB)), Tcp = (nA * (cA + R) * TA + nB * (cB + R) * TB) / (nA * (cA + R) + nB * (cB + R));
      return {
        enunciado: L`Un depósito rígido y aislado contiene ${n(nA)} mol de A a ${n(tA)} °C y ${n(nB)} mol de B a ${n(tB)} °C, separados por una barrera y ambos a ${n(p1)} bar. Los dos cumplen $p(\tilde v-b)=\tilde RT$ con $\tilde c_v$ constante: $b_A=0$, $b_B=${nt(bB)}\cdot10^{-6}$ m³/mol, $\tilde c_{v,A}=${nt(cA)}$ y $\tilde c_{v,B}=${nt(cB)}$ J/(mol K). Se retira la barrera y forman una mezcla ideal. $\tilde R=8{,}31$ J/(mol K). Halla el estado final y las variaciones de energía y entropía.`,
        datos: [{ s: 'n_A', v: nA, u: 'mol', n: 'Moles de A' }, { s: 'n_B', v: nB, u: 'mol', n: 'Moles de B' }, { s: 'T_A', v: TA, u: 'K', n: 'Temperatura inicial de A' }, { s: 'T_B', v: TB, u: 'K', n: 'Temperatura inicial de B' }, { s: 'p_1', v: p1, u: 'bar', n: 'Presión inicial' }, { s: L`\tilde c_{v,A}`, v: cA, u: 'J/(mol K)', n: 'Calor molar de A' }, { s: L`\tilde c_{v,B}`, v: cB, u: 'J/(mol K)', n: 'Calor molar de B' }, { s: 'b_B', v: bB * 1e-6, u: 'm³/mol', n: 'Covolumen de B' }],
        pasos: [
          { id: 'T', pide: 'Temperatura final', s: 'T', u: 'K', valor: T, tolAbs: 0.4, formula: L`n_A\tilde c_{v,A}(T-T_A)+n_B\tilde c_{v,B}(T-T_B)=0`, porque: L`Rígido y aislado: $\Delta U=0$. Con esta ecuación de estado $\tilde u$ solo depende de $T$.`, pista: 'Media de temperaturas ponderada con capacidades caloríficas.',
            falsos: mal([[L`n_A\tilde c_{p,A}(T-T_A)+n_B\tilde c_{p,B}(T-T_B)=0`, L`Volumen total constante: se conserva $U$, no $H$.`], [L`n_A\tilde c_{v,A}\ln\frac T{T_A}+n_B\tilde c_{v,B}\ln\frac T{T_B}=0`, L`Eso impone $\Delta S=0$ y el proceso es irreversible.`]]), errores: tip([[T - 273.15, 'Está en °C; se pide en K.'], ...(Math.abs(Tcp - T) > 0.5 ? [[Tcp, L`Has usado $\tilde c_p$: aquí se conserva $U$.`]] : [])]) },
          { id: 'dUA', pide: 'Variación de energía interna de A', s: L`\Delta U_A`, u: 'J', valor: dUA, tolAbs: Math.max(0.02 * Math.abs(dUA), nA * cA * 0.4), formula: L`\Delta U_A=n_A\tilde c_{v,A}(T-T_A)`, porque: 'A cede energía; B recibe exactamente la misma.', pista: 'A es el caliente: signo negativo.',
            falsos: mal([[L`\Delta U_A=n_A\tilde c_{p,A}(T-T_A)`, L`La energía interna va con $\tilde c_v$.`], [L`\Delta U_A=0`, 'Cero es la del conjunto, no la de cada gas.']]), errores: tip([[-dUA, 'A se enfría: su energía baja.'], [nA * (cA + R) * (T - TA), L`Has usado $\tilde c_p$.`]]) },
          { id: 'p2', pide: 'Presión final', s: 'p_2', u: 'bar', valor: p2, tol: 0.01, formula: L`p_2=\frac{(n_A+n_B)\tilde RT}{V-n_Bb_B}`, porque: L`Mezcla ideal: los volúmenes se suman a $p$ y $T$, y los covolúmenes también. Con $V-n_Bb_B=\tilde R(n_AT_A+n_BT_B)/p_1$, el covolumen se cancela.`, pista: L`Volúmenes iniciales: $V_A=n_A\tilde RT_A/p_1$ y $V_B=n_B(\tilde RT_B/p_1+b_B)$.`,
            falsos: mal([[L`p_2=p_{1,A}+p_{1,B}`, 'Las presiones iniciales no se suman: cada gas se expande al volumen total.'], [L`p_2=\frac{\tilde RT}{V-n_Bb_B}`, 'Faltan los moles totales.']]), errores: tip([[2 * p1, 'Has sumado las presiones iniciales.']]) },
          { id: 'SA', pide: 'Variación de entropía de A', s: L`\Delta S_A`, u: 'J/K', valor: SA, tolAbs: Math.max(0.02 * Math.abs(SA), 0.05 * nA), formula: L`\Delta S_A=n_A\left[(\tilde c_{v,A}+\tilde R)\ln\frac T{T_A}-\tilde R\ln\frac{x_Ap_2}{p_1}\right]`, porque: L`De puro a $(T_A,p_1)$ hasta $T$ y su presión parcial. Para $p(\tilde v-b)=\tilde RT$ se cumple $\tilde c_p=\tilde c_v+\tilde R$.`, pista: 'Un término baja (se enfría) y otro sube (se expande).',
            falsos: mal([[L`\Delta S_A=n_A\left[(\tilde c_{v,A}+\tilde R)\ln\frac T{T_A}-\tilde R\ln\frac{p_2}{p_1}\right]`, 'Falta la presión parcial: has perdido la mezcla.'], [L`\Delta S_A=n_A\left[\tilde c_{v,A}\ln\frac T{T_A}-\tilde R\ln\frac{x_Ap_2}{p_1}\right]`, L`Con $T$ y $p$ como variables va $\tilde c_p$; $\tilde c_v$ iría con volúmenes.`], [L`\Delta S_A=\frac{\Delta U_A}{T}`, 'Eso valdría para calor reversible a T constante.']]),
            errores: tip([[nA * ((cA + R) * ln(T / TA) - R * ln(p2 / p1)), 'Has usado la presión total final.'], [nA * (cA * ln(T / TA) - R * ln(xA * p2 / p1)), L`Con presiones va $\tilde c_p$, no $\tilde c_v$.`]]) },
          { id: 'SB', pide: 'Variación de entropía de B', s: L`\Delta S_B`, u: 'J/K', valor: SB, tolAbs: Math.max(0.02 * Math.abs(SB), 0.05 * nB), formula: L`\Delta S_B=n_B\left[(\tilde c_{v,B}+\tilde R)\ln\frac T{T_B}-\tilde R\ln\frac{x_Bp_2}{p_1}\right]`, porque: 'Mismo camino. El covolumen no aparece usando T y p.', pista: 'Aquí suben los dos términos.',
            falsos: mal([[L`\Delta S_B=n_B\left[(\tilde c_{v,B}+\tilde R)\ln\frac T{T_B}+\tilde R\ln\frac{x_Bp_2}{p_1}\right]`, 'El término de presión resta.'], [L`\Delta S_B=-\Delta S_A`, 'La entropía no se conserva: la energía sí.']]), errores: tip([[nB * ((cB + R) * ln(T / TB) - R * ln(p2 / p1)), 'Has usado la presión total final.']]) },
          { id: 'S', pide: 'Variación total de entropía', s: L`\Delta S`, u: 'J/K', valor: S, tol: 0.015, formula: L`\Delta S=\Delta S_A+\Delta S_B`, porque: 'Sistema aislado: es toda generación y debe ser positiva.', pista: 'Suma.',
            falsos: mal([[L`\Delta S=\Delta S_A+\Delta S_B-\tilde R\sum n_i\ln x_i`, 'La mezcla ya está en las presiones parciales.'], [L`\Delta S=\frac{\Delta U}T=0`, 'Aislado no significa isentrópico.']]), errores: tip([[S + mez, 'Has contado la mezcla dos veces.'], [S - mez, 'Te falta la entropía de mezcla.']]) },
        ],
        cierre: L`Reparto: la mezcla aporta $${nt(mez)}$ J/K y el igualar temperaturas solo $${nt(S - mez, 3)}$ J/K. El covolumen no influye en el resultado porque al principio los dos gases están a la misma presión.${r ? '' : ' El anexo no publica el apartado de entropía; este valor sale por dos caminos (con T y p, y con T y v).'}`,
      };
    },
  },
  {
    id: 'presiones-distintas', concepto: ['dalton-amagat', 'entropia-mezcla'], titulo: 'Tabique entre dos presiones', nivel: 3, origen: 'Propio', receta: 'Mezcla con cambio de T y p', reconoce: 'Compartimentos a la misma T pero a distinta presión: la fórmula directa de mezcla ya no vale.',
    gen(r) {
      const T = r ? entre(r, 280, 350, 5) : 300, pA = r ? entre(r, 2, 6, 0.5) : 2, pB = r ? entre(r, 0.5, 1.5, 0.25) : 1, VA = r ? entre(r, 0.5, 2, 0.25) : 1, VB = r ? entre(r, 1, 4, 0.5) : 3;
      const V = VA + VB, nA = pA * 100 * VA / (RU * T), nB = pB * 100 * VB / (RU * T), p2 = (pA * VA + pB * VB) / V, ppA = pA * VA / V, SA = nA * RU * ln(V / VA), SB = nB * RU * ln(V / VB), S = SA + SB, xA = nA / (nA + nB), Sm = -RU * (nA * ln(xA) + nB * ln(1 - xA));
      return {
        enunciado: L`Un depósito rígido y aislado está dividido en dos: ${n(VA)} m³ de N₂ a ${n(pA)} bar y ${n(VB)} m³ de O₂ a ${n(pB)} bar, los dos a ${n(T)} K. Se rompe el tabique. Gases ideales, $\tilde R=8{,}314$ kJ/(kmol K). Halla la presión final y la variación de entropía.`,
        datos: [{ s: 'V_A', v: VA, u: 'm³', n: 'Volumen del N₂' }, { s: 'p_A', v: pA, u: 'bar', n: 'Presión del N₂' }, { s: 'V_B', v: VB, u: 'm³', n: 'Volumen del O₂' }, { s: 'p_B', v: pB, u: 'bar', n: 'Presión del O₂' }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }],
        pasos: [
          { id: 'nA', pide: 'Kilomoles de N₂', s: 'n_A', u: 'kmol', valor: nA, tol: 0.01, formula: L`n_A=\frac{p_AV_A}{\tilde RT}`, porque: 'Gas ideal en su compartimento.', pista: 'Presión en kPa para que cuadre con kJ.',
            falsos: mal([[L`n_A=\frac{p_AV}{\tilde RT}`, 'Al principio solo ocupa su compartimento.'], [L`n_A=\frac{\tilde RT}{p_AV_A}`, 'Está invertida.']]), errores: tip([[nA / 100, 'Has dejado la presión en bar.']]) },
          { id: 'p2', pide: 'Presión final', s: 'p_2', u: 'bar', valor: p2, tol: 0.01, formula: L`p_2=\frac{p_AV_A+p_BV_B}{V_A+V_B}`, porque: L`$\Delta U=0$ deja $T$ igual; los moles y el volumen se suman.`, pista: 'Media de presiones ponderada con volúmenes.',
            falsos: mal([[L`p_2=\frac{p_A+p_B}2`, 'Solo si los volúmenes son iguales.'], [L`p_2=p_A+p_B`, 'Dalton suma presiones parciales finales, no las iniciales.']]), errores: tip([[(pA + pB) / 2, 'Has hecho la media sin ponderar con los volúmenes.'], [pA + pB, 'Las presiones iniciales no se suman.']]) },
          { id: 'ppA', pide: 'Presión parcial final del N₂', s: L`p_{A,2}`, u: 'bar', valor: ppA, tol: 0.01, formula: L`p_{A,2}=x_Ap_2=p_A\frac{V_A}{V_A+V_B}`, porque: 'El N₂ se expande a T constante hasta todo el volumen.', pista: 'Boyle para el N₂ solo.',
            falsos: mal([[L`p_{A,2}=\frac{V_A}{V}p_2`, L`La fracción es la molar: aquí $x_A\neq V_A/V$, porque las presiones iniciales eran distintas.`], [L`p_{A,2}=p_2`, 'Esa es la total.']]), errores: tip([[VA / V * p2, 'La fracción de volumen inicial no es la fracción molar: las presiones eran distintas.'], [p2, 'Esa es la total.']]) },
          { id: 'SA', pide: 'Variación de entropía del N₂', s: L`\Delta S_A`, u: 'kJ/K', valor: SA, tol: 0.015, formula: L`\Delta S_A=-n_A\tilde R\ln\frac{p_{A,2}}{p_A}=n_A\tilde R\ln\frac V{V_A}`, porque: 'Isoterma de gas ideal desde su estado inicial propio.', pista: L`La presión inicial es $p_A$, no $p_2$.`,
            falsos: mal([[L`\Delta S_A=-n_A\tilde R\ln x_A`, 'Esa fórmula supone que A ya estaba a la presión final antes de mezclar.'], [L`\Delta S_A=n_A\tilde R\ln\frac{p_{A,2}}{p_A}`, 'Se expande: la entropía sube.']]), errores: tip([[-RU * nA * ln(xA), 'La fórmula de mezcla exige igual presión antes y después. Aquí no.']]) },
          { id: 'S', pide: 'Variación total de entropía', s: L`\Delta S`, u: 'kJ/K', valor: S, tol: 0.015, formula: L`\Delta S=n_A\tilde R\ln\frac V{V_A}+n_B\tilde R\ln\frac V{V_B}`, porque: 'Cada gas se expande por su cuenta en todo el volumen.', pista: 'Haz lo mismo con el O₂ y suma.',
            falsos: mal([[L`\Delta S=-\tilde R(n_A\ln x_A+n_B\ln x_B)`, 'Le falta la parte de igualar presiones.'], [L`\Delta S=(n_A+n_B)\tilde R\ln\frac V{V_A+V_B}`, 'Eso vale 0: cada gas parte de su propio volumen.']]), errores: tip([[Sm, 'Eso es solo la mezcla a presión constante: falta igualar presiones.']]) },
        ],
        cierre: L`La fórmula $-\tilde R\sum n_i\ln x_i$ daría $${nt(Sm)}$ kJ/K, menos que $${nt(S)}$. La diferencia es la entropía de igualar presiones. Moraleja: comprueba que $p$ es la misma antes de usarla.`,
      };
    },
  },
  {
    id: 'mezcla-regular', concepto: ['excesos', 'potencial-quimico'], titulo: 'Especies que se llevan mal', nivel: 3, origen: 'P2 enero 2021, test, pregunta 4 (con números propios)', receta: 'Mezcla regular', reconoce: L`Dan $\Delta H_m=n\,\Omega\,x_ax_b$ y la entropía ideal.`,
    gen(r) {
      const N = r ? entre(r, 2, 6, 1) : 2, O = r ? entre(r, 1000, 4000, 250) * (r() < 0.3 ? -1 : 1) : 3000, T = r ? entre(r, 290, 360, 5) : 300, x = r ? entre(r, 0.15, 0.85, 0.05) : 0.4;
      const H = N * O * x * (1 - x), S = -N * RU * (x * ln(x) + (1 - x) * ln(1 - x)), G = H - T * S, mu = O * (1 - x) ** 2 + RU * T * ln(x), mal2 = O * (1 - 2 * x) + RU * T * ln(x / (1 - x));
      return {
        enunciado: L`${n(N)} mol de una mezcla de a y b se forman a ${n(T)} K y presión constante, con $x_a=${nt(x)}$. La entalpía de mezcla es $\Delta H_m=n\,\Omega\,x_ax_b$ con $\Omega=${nt(O)}$ J/mol y la entropía de mezcla es la ideal. $\tilde R=8{,}314$ J/(mol K). Halla $\Delta H_m$, $\Delta S_m$, $\Delta G_m$ y cuánto cambia el potencial químico de a.`,
        datos: [{ s: 'n', v: N, u: 'mol', n: 'Moles totales' }, { s: L`\Omega`, v: O, u: 'J/mol', n: 'Parámetro de interacción' }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'x_a', v: x, u: '-', n: 'Fracción molar de a' }],
        pasos: [
          { id: 'H', pide: 'Entalpía de mezcla', s: L`\Delta H_m`, u: 'J', valor: H, tol: 0.01, formula: L`\Delta H_m=n\,\Omega\,x_ax_b`, porque: 'Es el calor intercambiado a presión constante.', pista: L`$x_b=1-x_a$.`,
            falsos: mal([[L`\Delta H_m=\Omega\,x_ax_b`, 'Es por mol: faltan los moles.'], [L`\Delta H_m=0`, 'Solo en mezcla ideal; aquí hay interacción.']]), errores: tip([[H / N, 'Es por mol: multiplica por n.']]) },
          { id: 'S', pide: 'Entropía de mezcla', s: L`\Delta S_m`, u: 'J/K', valor: S, tol: 0.015, formula: L`\Delta S_m=-n\tilde R(x_a\ln x_a+x_b\ln x_b)`, porque: 'Regular: entropía como la ideal.', pista: 'Positiva.',
            falsos: mal([[L`\Delta S_m=n\tilde R(x_a\ln x_a+x_b\ln x_b)`, 'Es la errata del enunciado de 2021: saldría negativa.'], [L`\Delta S_m=\frac{\Delta H_m}T`, 'Eso es para un proceso reversible, y mezclar no lo es.']]), errores: tip([[H / T, 'Mezclar no es reversible: ΔS no es Q/T.'], [S / Math.LN10, 'Logaritmo decimal.']]) },
          { id: 'G', pide: 'Gibbs de mezcla', s: L`\Delta G_m`, u: 'J', valor: G, tol: 0.02, formula: L`\Delta G_m=\Delta H_m-T\,\Delta S_m`, porque: 'T constante.', pista: 'Aquí la entalpía ya no es cero.',
            falsos: mal([[L`\Delta G_m=-T\,\Delta S_m`, L`Falta $\Delta H_m$: la mezcla no es ideal.`], [L`\Delta G_m=\Delta H_m+T\,\Delta S_m`, 'Signo del término de entropía.']]), errores: tip([[-T * S, 'Has olvidado la entalpía de mezcla.'], [H + T * S, L`$G=H-TS$.`]]) },
          { id: 'mu', pide: 'Cambio del potencial químico de a', s: L`\mu_a-\mu_a^*`, u: 'J/mol', valor: mu, tolAbs: Math.max(0.015 * Math.abs(mu), 15), formula: L`\mu_a-\mu_a^*=\left(\frac{\partial\Delta G_m}{\partial n_a}\right)_{n_b}=\Omega(1-x_a)^2+\tilde RT\ln x_a`, porque: L`Se deriva respecto de los moles de a con los de b fijos.`, pista: L`Comprueba tu fórmula con $x_a=1$: debe dar 0.`,
            falsos: mal([[L`\mu_a-\mu_a^*=\Omega(1-2x_a)+\tilde RT\ln\frac{x_a}{1-x_a}`, L`Derivada respecto de $x_a$: no cumple el límite del puro.`], [L`\mu_a-\mu_a^*=\Omega\,x_a^2+\tilde RT\ln x_a`, L`El término de interacción va con $(1-x_a)^2$.`], [L`\mu_a-\mu_a^*=\frac{\Delta G_m}n`, 'Eso es la media de los dos componentes (Euler).']]),
            errores: tip([[mal2, L`Has derivado respecto de $x_a$ en vez de $n_a$ (la clave oficial tenía ese fallo).`], [O * x * x + RU * T * ln(x), L`El término va con $(1-x_a)^2$.`], [G / N, 'Eso es el Gibbs de mezcla por mol.']]) },
        ],
        cierre: L`${G < 0 ? 'ΔG < 0: se mezclan solos' : 'ΔG > 0: no se mezclan en esta proporción'}${O > 0 ? ', aunque absorban calor: gana la entropía.' : ', y además desprenden calor.'} Euler: $x_a(\mu_a-\mu_a^*)+x_b(\mu_b-\mu_b^*)=\Delta G_m/n=${nt(G / N)}$ J/mol.`,
      };
    },
  },
  {
    id: 'kay', concepto: ['kay'], titulo: 'Un gas ficticio con la regla de Kay', nivel: 2, origen: 'Apuntes, tema 9 (metano y etano)', receta: 'Volumen de una mezcla de gases reales', reconoce: 'Mezcla de gases a presión alta con datos críticos de cada uno.',
    gen(r) {
      const [A, B] = r ? elige(r, [['metano', 'etano'], ['nitrógeno', 'metano'], ['metano', 'dióxido de carbono'], ['nitrógeno', 'dióxido de carbono']]) : ['metano', 'etano'], [Ta, pa] = GAS[A], [Tb, pb] = GAS[B];
      const x = r ? entre(r, 0.2, 0.8, 0.05) : 0.5, Tc = x * Ta + (1 - x) * Tb, pc = x * pa + (1 - x) * pb, T = r ? Math.round(Tc * entre(r, 1.2, 1.6, 0.01) / 5) * 5 : 300, p = r ? Math.round(pc * entre(r, 0.4, 1, 0.01)) : 47, Tr = T / Tc, pr = p / pc;
      const Z = redondea(1 + pr / Tr * (0.083 - 0.422 / Tr ** 1.6), 2), v = Z * RU * T / (p * 100), ideal = RU * T / (p * 100);
      return {
        enunciado: L`Una mezcla tiene un ${n(100 * x)} % en moles de ${A} ($T_c=${nt(Ta)}$ K, $p_c=${nt(pa)}$ bar) y el resto de ${B} ($T_c=${nt(Tb)}$ K, $p_c=${nt(pb)}$ bar). Está a ${n(T)} K y ${n(p)} bar. Con la regla de Kay, halla sus coordenadas reducidas y su volumen molar. En el diagrama generalizado, para esas coordenadas, se lee $Z\approx${nt(Z)}$. $\tilde R=8{,}314$ kJ/(kmol K).`,
        datos: [{ s: 'x_A', v: x, u: '-', n: 'Fracción molar de ' + A }, { s: 'T_{c,A}', v: Ta, u: 'K', n: 'Temperatura crítica de ' + A }, { s: 'p_{c,A}', v: pa, u: 'bar', n: 'Presión crítica de ' + A }, { s: 'T_{c,B}', v: Tb, u: 'K', n: 'Temperatura crítica de ' + B }, { s: 'p_{c,B}', v: pb, u: 'bar', n: 'Presión crítica de ' + B }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión' }, { s: 'Z', v: Z, u: '-', n: 'Lectura del diagrama' }],
        pasos: [
          { id: 'Tc', pide: 'Temperatura crítica ficticia', s: "T_c'", u: 'K', valor: Tc, tol: 0.005, formula: L`T_c'=x_AT_{c,A}+x_BT_{c,B}`, porque: 'Kay promedia las críticas con fracciones molares.', pista: 'Media ponderada.',
            falsos: mal([[L`T_c'=y_AT_{c,A}+y_BT_{c,B}`, 'Con fracciones molares, no másicas.'], [L`\frac1{T_c'}=\frac{x_A}{T_{c,A}}+\frac{x_B}{T_{c,B}}`, 'La media es aritmética.']]), errores: tip([[1 / (x / Ta + (1 - x) / Tb), 'Has hecho la media de inversos.'], ...(x === 0.5 ? [] : [[(1 - x) * Ta + x * Tb, 'Has cruzado las fracciones.']])]) },
          { id: 'pc', pide: 'Presión crítica ficticia', s: "p_c'", u: 'bar', valor: pc, tol: 0.005, formula: L`p_c'=x_Ap_{c,A}+x_Bp_{c,B}`, porque: 'La misma media con las presiones.', pista: 'Igual que antes.',
            falsos: mal([[L`p_c'=p_{c,A}+p_{c,B}`, 'No es una ley de Dalton: es un promedio.'], [L`p_c'=\frac{\tilde RT_c'}{\tilde v_c'}`, 'Eso supone gas ideal en el punto crítico.']]) },
          { id: 'Tr', pide: 'Temperatura reducida', s: 'T_r', u: '-', valor: Tr, tol: 0.01, formula: L`T_r=\frac T{T_c'}`, porque: 'Con la crítica ficticia de la mezcla.', pista: 'Kelvin entre kelvin.',
            falsos: mal([[L`T_r=x_A\frac T{T_{c,A}}+x_B\frac T{T_{c,B}}`, 'Promediar las reducidas no es la regla de Kay.'], [L`T_r=\frac{T_c'}T`, 'Está invertida.']]), errores: tip([[x * T / Ta + (1 - x) * T / Tb, 'Has promediado las reducidas de cada gas.'], [Tc / T, 'Cociente invertido.']]) },
          { id: 'pr', pide: 'Presión reducida', s: 'p_r', u: '-', valor: pr, tol: 0.01, formula: L`p_r=\frac p{p_c'}`, porque: 'Se usa la presión total de la mezcla.', pista: 'Presión total entre crítica ficticia.',
            falsos: mal([[L`p_r=\frac{x_Ap}{p_{c,A}}`, 'Ni la parcial ni la crítica de un solo gas: la mezcla es un gas único.'], [L`p_r=\frac{p_c'}p`, 'Está invertida.']]) },
          { id: 'v', pide: 'Volumen molar de la mezcla', s: L`\tilde v`, u: 'm³/kmol', valor: v, tol: 0.015, formula: L`\tilde v=\frac{Z\tilde RT}p`, porque: L`Definición de factor de compresibilidad con el $Z$ leído.`, pista: '1 bar = 100 kPa.',
            falsos: mal([[L`\tilde v=\frac{\tilde RT}{Zp}`, L`$Z=p\tilde v/\tilde RT$: multiplica.`], [L`\tilde v=\frac{Z\tilde RT_c'}{p_c'}`, 'La mezcla está a su T y p reales, no a las críticas.']]), errores: tip([[ideal, 'Eso es gas ideal: falta Z.'], [ideal / Z, 'Has dividido por Z.']]) },
        ],
        cierre: L`Como gas ideal saldrían ${n(ideal, 3)} m³/kmol: a esta presión el error sería del ${n(100 * (1 / Z - 1), 2)} %. $Z<1$ porque dominan las atracciones. Kay es una aproximación: vale mejor cuanto más se parecen los gases.`,
      };
    },
  },
  {
    id: 'zm-amagat', concepto: ['kay', 'dalton-amagat'], titulo: 'Mezcla ideal de gases reales', nivel: 3, origen: 'Anexo 2019-2020, problema 68 (con números propios)', receta: 'Volumen de una mezcla de gases reales', reconoce: L`Dan $Z_i(T_r,p_r)$ de cada componente y dicen que la mezcla es ideal.`,
    gen(r) {
      const [A, B] = r ? elige(r, [['metano', 'etano'], ['nitrógeno', 'dióxido de carbono'], ['metano', 'dióxido de carbono'], ['nitrógeno', 'etano']]) : ['metano', 'etano'], [Ta, pa] = GAS[A], [Tb, pb] = GAS[B];
      const x = r ? entre(r, 0.3, 0.8, 0.05) : 0.7, T = r ? entre(r, 300, 400, 10) : 300, p = r ? entre(r, 10, 25, 1) : 20, z = (P, Tc, pc) => 1 + (P / pc) / (8 * T / Tc) * (1 - 27 / (8 * T / Tc));
      const ZA = z(p, Ta, pa), ZB = z(p, Tb, pb), Zm = x * ZA + (1 - x) * ZB, v = Zm * RU * T / (p * 100), ZAp = z(x * p, Ta, pa), ZBp = z((1 - x) * p, Tb, pb), Zd = x * ZAp + (1 - x) * ZBp;
      return {
        enunciado: L`Mezcla ideal con un ${n(100 * x)} % en moles de ${A} ($T_c=${nt(Ta)}$ K, $p_c=${nt(pa)}$ bar) y el resto de ${B} ($T_c=${nt(Tb)}$ K, $p_c=${nt(pb)}$ bar), a ${n(T)} K y ${n(p)} bar. Cada gas cumple $Z_i=1+\frac{p_r}{8T_r}\left(1-\frac{27}{8T_r}\right)$ con sus propias coordenadas reducidas. Halla el factor de compresibilidad de la mezcla y su volumen molar. $\tilde R=8{,}314$ kJ/(kmol K).`,
        datos: [{ s: 'x_A', v: x, u: '-', n: 'Fracción molar de ' + A }, { s: 'T', v: T, u: 'K', n: 'Temperatura' }, { s: 'p', v: p, u: 'bar', n: 'Presión total' }, { s: 'T_{c,A}', v: Ta, u: 'K', n: 'Temperatura crítica de ' + A }, { s: 'p_{c,A}', v: pa, u: 'bar', n: 'Presión crítica de ' + A }, { s: 'T_{c,B}', v: Tb, u: 'K', n: 'Temperatura crítica de ' + B }, { s: 'p_{c,B}', v: pb, u: 'bar', n: 'Presión crítica de ' + B }],
        pasos: [
          { id: 'ZA', pide: `Factor Z de ${A} puro a la T y p de la mezcla`, s: 'Z_A', u: '-', valor: ZA, tolAbs: Math.max(0.0015, Math.min(0.004, 0.35 * (1 - ZA))), formula: L`Z_A=1+\frac{p\,T_{c,A}}{8T\,p_{c,A}}\left(1-\frac{27\,T_{c,A}}{8T}\right)`, porque: L`Mezcla ideal: volumen del puro a la presión total.`, pista: L`Calcula antes $T_r=T/T_{c,A}$ y $p_r=p/p_{c,A}$.`,
            falsos: mal([[L`Z_A=1+\frac{x_Ap\,T_{c,A}}{8T\,p_{c,A}}\left(1-\frac{27\,T_{c,A}}{8T}\right)`, 'Presión parcial: eso sería el modelo de Dalton.'], [L`Z_A=1+\frac{p_r}{8T_r}\left(1+\frac{27}{8T_r}\right)`, 'El término de atracciones resta.']]), errores: tip([[ZAp, 'Has usado la presión parcial.']]) },
          { id: 'ZB', pide: `Factor Z de ${B} puro a la T y p de la mezcla`, s: 'Z_B', u: '-', valor: ZB, tolAbs: Math.max(0.0015, Math.min(0.005, 0.35 * (1 - ZB))), formula: L`Z_B=1+\frac{p\,T_{c,B}}{8T\,p_{c,B}}\left(1-\frac{27\,T_{c,B}}{8T}\right)`, porque: 'Cada gas con su propio punto crítico.', pista: 'Mismas cuentas, otro gas.',
            falsos: mal([[L`Z_B=1+\frac{p\,T_c'}{8T\,p_c'}\left(1-\frac{27\,T_c'}{8T}\right)`, 'Esas son las críticas de Kay: otro método.'], [L`Z_B=1-Z_A`, 'Los factores Z no suman 1: eso son las fracciones.']]), errores: tip([[ZBp, 'Has usado la presión parcial.']]) },
          { id: 'Zm', pide: 'Factor de compresibilidad de la mezcla', s: 'Z_m', u: '-', valor: Zm, tol: 0.004, formula: L`Z_m=x_AZ_A+x_BZ_B`, porque: L`$V=\sum n_i\tilde v_i(T,p)$ y $\tilde v_i=Z_i\tilde RT/p$.`, pista: 'Media con fracciones molares.',
            falsos: mal([[L`Z_m=Z_A+Z_B`, 'Falta ponderar.'], [L`Z_m=Z_A^{x_A}Z_B^{x_B}`, 'Los volúmenes se suman: media aritmética.']]), errores: tip([[Zd, 'Has evaluado los Z a presión parcial.']]) },
          { id: 'v', pide: 'Volumen molar de la mezcla', s: L`\tilde v_m`, u: 'm³/kmol', valor: v, tol: 0.01, formula: L`\tilde v_m=\frac{Z_m\tilde RT}p`, porque: 'Ecuación térmica de estado de la mezcla.', pista: 'p en kPa.',
            falsos: mal([[L`\tilde v_m=\frac{\tilde RT}{Z_mp}`, L`$Z$ multiplica.`], [L`\tilde v_m=\frac{\tilde RT}p`, 'La mezcla es ideal, pero los gases no.']]), errores: tip([[RU * T / (p * 100), 'Has usado gas ideal.']]) },
        ],
        cierre: L`$Z_m$ queda entre $${nt(Math.min(ZA, ZB), 3)}$ y $${nt(Math.max(ZA, ZB), 3)}$, como toda media. El que más se aparta del gas ideal es el de $T_c$ más alta: está más cerca de condensar. Con $p\to0$ todo vuelve a 1.`,
      };
    },
  },
  {
    id: 'composicion-masica', concepto: ['composicion'], titulo: 'De moles a kilos', nivel: 1, origen: 'Apuntes, tema 9 (aire)', receta: 'Cambiar de fracción molar a másica', reconoce: 'Dan la composición en volumen o moles y piden masas.',
    gen(r) {
      const [A, Ma, B, Mb] = r ? elige(r, [['O₂', 32, 'N₂', 28], ['CO₂', 44, 'N₂', 28], ['H₂', 2, 'N₂', 28], ['He', 4, 'O₂', 32], ['CH₄', 16, 'CO₂', 44]]) : ['O₂', 32, 'N₂', 28], x = r ? entre(r, 0.1, 0.9, 0.05) : 0.21, m = r ? entre(r, 5, 100, 5) : 10;
      const M = x * Ma + (1 - x) * Mb, y = x * Ma / M, N = m / M, Rm = RU / M;
      return {
        enunciado: L`Una mezcla de gases ideales tiene un ${n(100 * x)} % de ${A} ($M=${Ma}$) y el resto de ${B} ($M=${Mb}$ kg/kmol), en moles. Halla su masa molar, la fracción másica de ${A}, su constante específica y los kilomoles que hay en ${n(m)} kg. $\tilde R=8{,}314$ kJ/(kmol K).`,
        datos: [{ s: 'x_A', v: x, u: '-', n: 'Fracción molar de ' + A }, { s: 'M_A', v: Ma, u: 'kg/kmol', n: 'Masa molar de ' + A }, { s: 'M_B', v: Mb, u: 'kg/kmol', n: 'Masa molar de ' + B }, { s: 'm', v: m, u: 'kg', n: 'Masa de mezcla' }],
        pasos: [
          { id: 'M', pide: 'Masa molar de la mezcla', s: 'M', u: 'kg/kmol', valor: M, tol: 0.002, formula: L`M=x_AM_A+x_BM_B`, porque: 'Masa total entre moles totales.', pista: 'Imagina 1 kmol de mezcla y pésalo.',
            falsos: mal([[L`\frac1M=\frac{x_A}{M_A}+\frac{x_B}{M_B}`, 'Eso es con fracciones másicas.'], [L`M=\frac{M_A+M_B}2`, 'Solo al 50 %.']]), errores: tip([[1 / (x / Ma + (1 - x) / Mb), 'Media armónica: esa va con fracciones másicas.']]) },
          { id: 'y', pide: `Fracción másica de ${A}`, s: 'y_A', u: '-', valor: y, tol: 0.01, formula: L`y_A=\frac{x_AM_A}M`, porque: 'Kilos de A en 1 kmol entre kilos totales.', pista: 'El componente pesado gana al pasar a masa.',
            falsos: mal([[L`y_A=\frac{x_AM}{M_A}`, 'Cociente invertido.'], [L`y_A=x_A`, 'Solo si las masas molares son iguales.']]), errores: tip([[x * M / Ma, 'Has invertido el cociente de masas molares.']]) },
          { id: 'R', pide: 'Constante específica de la mezcla', s: 'R', u: 'kJ/(kg K)', valor: Rm, tol: 0.002, formula: L`R=\frac{\tilde R}M`, porque: 'Con la masa molar media.', pista: 'De kmol a kg se divide por M.',
            falsos: mal([[L`R=\tilde RM`, 'Se divide.'], [L`R=x_AR_A+x_BR_B`, 'Las constantes específicas se promedian con fracciones másicas.']]), errores: tip([[x * RU / Ma + (1 - x) * RU / Mb, 'Has promediado las R específicas con fracciones molares: va con las másicas.']]) },
          { id: 'n', pide: 'Kilomoles de mezcla', s: 'n', u: 'kmol', valor: N, tol: 0.01, formula: L`n=\frac mM`, porque: 'Definición de masa molar.', pista: 'Kilos entre kilos por kmol.',
            falsos: mal([[L`n=mM`, 'Se divide.'], [L`n=\frac m{M_A+M_B}`, 'La masa molar es la media, no la suma.']]) },
        ],
        cierre: L`Pasa de $x=${nt(x)}$ a $y=${nt(y, 3)}$: ${Ma > Mb ? A + ' es el pesado y gana peso' : A + ' es el ligero y pierde peso'}. En presión y entropía de mezcla sigue mandando $x$.`,
      };
    },
  },
];

/* ───────────── LO QUE SE VE ANTES DE LA FÓRMULA (gancho, apuesta y ejemplo de cada concepto) ───────────── */
const intuicion = {
  composicion: {
    gancho: 'Un globo mal inflado: nueve de cada diez partículas son de helio y una es de aire. Lo pesas y casi la mitad del peso es aire.',
    apuesta: '¿Cómo puede pesar tanto lo que casi no está?',
    opciones: ['Cada partícula de aire pesa siete veces más', 'El helio flota y descuenta su peso en la balanza', 'El aire entra comprimido y ocupa menos'],
    revela: 'Contar y pesar son dos repartos distintos. El helio gana por número y el aire empata a base de partículas gordas. Que el globo flote no cambia lo que pesa cada gas por dentro: la balanza engaña por el aire de fuera, no por el de dentro.',
    ejemplo: 'Nueve de helio a 4 cada una son 36. Una de aire, 29. Total 65: el aire es una partícula de cada diez y 29 partes de 65, el 45 % del peso.',
    puente: 'Primero cuentas partículas; después multiplicas cada grupo por lo que pesa una.',
    simbolos: [{ s: 'x_i', es: 'de cada partícula que cojas a ciegas, la probabilidad de que sea de ese tipo' }, { s: 'n_i', es: 'cuántas hay de ese tipo, contadas en moles (docenas enormes)' }, { s: 'M', es: 'lo que pesa un puñado de un kmol de mezcla' }],
  },
  parcial: {
    gancho: 'Viertes 50 ml de agua y 50 ml de alcohol en una probeta. Marca 96. No se ha derramado una gota.',
    apuesta: '¿Dónde están los 4 que faltan?',
    opciones: ['En ningún sitio: las moléculas se han arrimado más', 'Se han evaporado mientras vertías de una probeta a otra', 'Se han pegado al vidrio de la otra probeta'],
    revela: 'Pésalo: están los mismos gramos. Agua y alcohol encajan mejor entre ellos que cada uno con los suyos, y el conjunto encoge. O sea que preguntar «¿cuánto ocupa el alcohol?» no tiene respuesta fija: depende de con quién esté.',
    ejemplo: 'Un mol de alcohol en su botella ocupa 58 ml. El mismo mol echado a una piscina sube el nivel como si ocupara unos 55. Es el mismo alcohol con otros vecinos.',
    puente: 'Deja de preguntar cuánto ocupa. Echa una pizca más, con todo lo demás quieto, y mira cuánto sube el nivel por cada mol echado.',
    simbolos: [{ s: L`\bar v_A`, es: 'lo que sube el nivel por cada mol de A que añades a esta mezcla en concreto' }, { s: L`\partial V/\partial n_A`, es: 'cambio del volumen total dividido por la pizca echada' }, { s: 'T,\\,p,\\,n_j', es: 'lo que no se toca mientras echas: temperatura, presión y los demás ingredientes' }],
  },
  euler: {
    gancho: 'Tienes dos cubos con la misma mezcla de agua y alcohol, de 96 litros cada uno. Los juntas en un bidón y salen 192 clavados.',
    apuesta: 'Antes faltaba volumen y ahora no. ¿Qué ha cambiado?',
    opciones: ['Nada para las moléculas: siguen con los mismos vecinos', 'Con más litros el hueco que falta se reparte y se nota menos', 'El alcohol ya había perdido lo que tenía que perder al evaporarse'],
    revela: 'Encogía al cambiar de compañía. Aquí las dos partes ya eran la misma mezcla, así que nadie nota nada y todo se dobla. Y si todo se dobla, a cada ingrediente le puedes asignar su parte exacta del total, encoja o no la mezcla.',
    ejemplo: 'En cierta mezcla, cada mol de A sube el nivel 21 y cada mol de B, 27. Con 2 de cada: 42 + 54 = 96. Con 4 de cada, 192.',
    puente: 'El total es la suma de lo que aporta cada mol en esa mezcla, no de lo que ocupaba en su botella.',
    simbolos: [{ s: 'Z', es: 'cualquier cosa que se doble al doblar la cantidad: volumen, energía, entropía' }, { s: L`\bar z_i`, es: 'lo que pone cada mol de i estando dentro de la mezcla' }],
  },
  tangente: {
    gancho: 'Un perfumista ha dibujado cuánto ocupa un mol de mezcla según la receta: le sale una curva. Apoya una regla que roza la curva justo en su receta y la prolonga hasta los dos bordes del papel.',
    apuesta: '¿Qué acaba de leer en los bordes?',
    opciones: ['Lo que aporta cada ingrediente en esa receta', 'Lo que ocupa cada ingrediente en su bote', 'La receta que menos ocupa y la que más'],
    revela: 'Los ingredientes solos están donde la curva toca los bordes. La regla cae en otro sitio: dice cuánto pondría cada uno si toda la mezcla se comportase como en ese punto. Cambias la receta, gira la regla y cambian los dos números.',
    ejemplo: 'A mitad y mitad la curva marca 24 y sube 6 por cada unidad de camino. Medio camino a la izquierda, 21; medio a la derecha, 27. Su media vuelve a ser 24.',
    puente: 'Lo que marca la curva, menos el camino hasta el borde por la cuesta que llevas.',
    simbolos: [{ s: 'x_B', es: 'en qué punto de la receta estás, de 0 (solo A) a 1 (solo B)' }, { s: L`d\tilde v_m/dx_B`, es: 'la cuesta de la curva ahí' }],
  },
  'potencial-quimico': {
    gancho: 'Abres un frasco de perfume en una esquina del salón. Sin corriente, con la misma presión y la misma temperatura en todas partes, al rato huele junto a la otra pared.',
    apuesta: '¿Qué lo ha llevado hasta allí?',
    opciones: ['Estaba amontonado, y lo amontonado se reparte solo', 'Sus moléculas se repelen y huyen unas de otras', 'El perfume pesa menos que el aire y lo va empujando'],
    revela: 'Nadie empuja. Cada molécula da tumbos al azar, pero en la esquina hay muchas que pueden irse y pocas que puedan volver. Igual que la temperatura te dice hacia dónde va el calor, hay un nivel que te dice hacia dónde va cada sustancia: alto donde está apiñada, bajo donde está sola. (Y el perfume pesa bastante más que el aire.)',
    ejemplo: 'A 300 K, un vapor diez veces más diluido tiene ese nivel 5,7 kJ por mol más abajo. Cien veces más diluido, 11,4. Cada cero que añades baja el mismo escalón.',
    puente: 'Para medir ese nivel echas una pizca de la sustancia, sin tocar temperatura ni presión, y miras cuánto crece la energía que el conjunto podría dar en trabajo. Eso es G, y lo que crece por mol es μ.',
    simbolos: [{ s: L`\mu_i`, es: 'el nivel de la sustancia i: la materia rueda de donde es alto a donde es bajo' }, { s: 'G', es: 'el trabajo que guarda el sistema a temperatura y presión fijas; todo lo que pasa solo lo gasta' }, { s: L`dn_i`, es: 'la pizca que entra' }],
  },
  'gibbs-duhem': {
    gancho: 'Bajo una campana de cristal dejas un vaso de agua y otro de almíbar, sin tocarse. Vuelves en unas semanas: el de agua está vacío y el almíbar ha rebosado.',
    apuesta: '¿Qué le hace el azúcar al agua sin acercarse a ella?',
    opciones: ['Rebaja las ganas de escaparse del agua que tiene al lado', 'Tira a distancia del vapor, como un imán', 'Impide del todo que el almíbar se evapore'],
    revela: 'De los dos vasos sale vapor, pero del almíbar sale menos, así que recibe más de lo que da. Dentro de una mezcla los niveles van atados: si echas azúcar, el nivel del azúcar sube y el del agua baja. No puedes mover uno y dejar el otro quieto.',
    ejemplo: 'En un almíbar con 9 moles de agua por 1 de azúcar, subir 900 J el nivel del azúcar baja el del agua 100. Nueve por cien contra uno por novecientos: empate.',
    puente: 'Cada nivel, pesado por cuánto hay de esa sustancia: lo que uno sube lo bajan los demás.',
    simbolos: [{ s: L`d\mu_i`, es: 'lo que se mueve el nivel de cada sustancia' }, { s: 'n_i', es: 'cuánto hay: el abundante apenas se mueve y el escaso mucho' }],
  },
  'todo-desde-mu': {
    gancho: 'Un montañero mira diez segundos un mapa que solo trae alturas y ya sabe por dónde baja el agua, dónde se va a cansar y dónde acampar.',
    apuesta: '¿De dónde saca todo eso?',
    opciones: ['De cómo cambian las alturas al moverse', 'De los puntos más bajos: ahí está todo', 'De la altura media de la zona'],
    revela: 'La altura de un punto suelto dice poco. Lo jugoso es la cuesta en cada dirección. Con μ pasa igual: si sabes cómo cambia al calentar un poco y al apretar un poco, sabes la entropía, el volumen y las energías. Una sola tabla y dos cuestas.',
    ejemplo: 'Aprietas aire a 300 K de 1,00 a 1,01 bar (1000 Pa) y μ sube 25 J por mol. 25 entre 1000 da 0,025 m³: los 25 litros que ocupa un mol. No has medido ningún volumen.',
    puente: 'La cuesta al apretar es el volumen. La cuesta al calentar, cambiada de signo, es la entropía.',
    simbolos: [{ s: L`\bar v_i`, es: 'lo que sube μ por cada pascal que aprietas' }, { s: L`\bar s_i`, es: 'lo que baja μ por cada grado que calientas' }],
  },
  fugacidad: {
    gancho: 'Una máquina de soda aprieta CO₂ a 40 bar contra el agua. El agua solo coge el gas que le tocaría con 32.',
    apuesta: '¿Quién miente?',
    opciones: ['Nadie: a esa presión las moléculas se sujetan entre ellas', 'El manómetro, que a presiones altas marca de más', 'El agua, que está llena y ya no admite más'],
    revela: 'El manómetro está bien: empuja a 40. Pero para irse al agua cada molécula tiene que soltarse de sus vecinas, y a 40 bar están bastante cerca y se atraen. Se escapan como si fueran un gas suelto a 32. Ese 32 tiene nombre raro, fugacidad, y es literalmente la tendencia a fugarse.',
    ejemplo: 'A 40 bar el CO₂ templado vale por 0,8: 40 × 0,8 = 32. A 1 bar vale por 0,995 y nadie notaría la diferencia.',
    puente: 'Se guarda la fórmula cómoda del gas ideal y se cambia la presión del manómetro por la que de verdad cuenta.',
    simbolos: [{ s: 'f', es: 'la presión a la que un gas ideal tendría las mismas ganas de irse' }, { s: 'f/p', es: 'por cuánto vale cada bar; con el gas muy suelto, por 1' }],
  },
  'fugacidad-z': {
    gancho: 'Un compresor llena una botella de buceo desde vacía. Los primeros bares entran como dice la regla de los gases. Los últimos, ya no.',
    apuesta: 'Para saber cuánto se ha torcido el gas en total, ¿dónde miras?',
    opciones: ['En todo el camino, desde vacía', 'Solo al final, con la botella ya llena', 'A media carga, y multiplicas por dos'],
    revela: 'Cada bar que entra encuentra a los demás un poco más juntos y se tuerce lo suyo. El resultado es la suma de todos esos pellizcos. Mirar solo el final da el desvío del último bar, no el acumulado.',
    ejemplo: 'Si cada bar tuerce un 0,5 % a la baja, tras 20 bares llevas un 10 %. En vez de por 20, el gas cuenta por unos 18.',
    puente: 'Coges el desvío que hay en cada presión, lo divides por esa presión y lo vas sumando desde cero.',
    simbolos: [{ s: 'Z', es: 'lo que ocupa el gas de verdad partido por lo que ocuparía si fuera ideal' }, { s: 'Z-1', es: 'el desvío: negativo si se atraen, positivo si se estorban' }],
  },
  'mezcla-ideal': {
    gancho: 'Echas alcohol en agua y el vaso se calienta y encoge. Mezclas gasolina de dos surtidores y no pasa nada de nada.',
    apuesta: '¿Qué tienen las que no protestan?',
    opciones: ['Cada molécula trata a las otras como a las suyas', 'Sus moléculas no se atraen entre sí', 'En el fondo son gases disueltos unos en otros'],
    revela: 'Las de la gasolina se atraen, y bastante: si no, sería un gas. Lo que ocurre es que les da igual quién esté al lado. Eso es una mezcla ideal. En una así, cada sustancia se comporta como cuando estaba sola, solo que rebajada por la parte que le toca.',
    ejemplo: 'El CO₂ solo tiraría a escaparse como 18 bar. Si es 3 de cada 10 moléculas y nadie nota la diferencia, tira como 5,4.',
    puente: 'Ganas de escapar en la mezcla = ganas de escapar estando solo × la parte que ocupas.',
    simbolos: [{ s: L`\tilde f_i`, es: 'las ganas de fugarse del gas solo, a la misma presión que la mezcla' }, { s: L`\bar f_i`, es: 'las que le quedan dentro de la mezcla' }, { s: L`\tilde RT\ln x_i`, es: 'lo que baja su nivel por estar diluido' }],
  },
  'consecuencias-ideal': {
    gancho: 'Un buzo mezcla helio y oxígeno en una botella. Ni se calienta, ni se hincha, ni cambia la aguja. Parece que no ha pasado nada.',
    apuesta: 'Entonces, ¿separarlos otra vez sale gratis?',
    opciones: ['No: ha cambiado algo que no se ve', 'Sí: con dejar la botella de pie, el helio sube', 'Sí: si no gastó energía al mezclar, tampoco al separar'],
    revela: 'La botella puede estar un año de pie y seguirá mezclada. No ha cambiado la energía ni el sitio que ocupan; ha cambiado el orden. Rehacerlo cuesta trabajo aunque al deshacerlo no lo cobrara nadie.',
    ejemplo: 'Un mol mitad y mitad a 300 K: energía de mezclar, cero; volumen de más, cero; trabajo mínimo para separarlo, 1,7 kJ.',
    puente: 'Volumen, energía interna y entalpía se quedan igual. Entropía sube y Gibbs baja, y todo el cambio cabe en un logaritmo.',
    simbolos: [{ s: L`\ln x_i`, es: 'siempre negativo, porque eres solo una parte: por eso el signo menos delante da algo positivo' }],
  },
  'entropia-mezcla': {
    gancho: 'Una gota de tinta en un vaso quieto. Se abre, se deshilacha y tiñe todo. Nadie ha visto jamás un vaso recoger su tinta.',
    apuesta: '¿Qué se lo impide?',
    opciones: ['Nada: solo que casi todas las maneras de estar son estar mezclado', 'Una fuerza que separa a la tinta de sí misma', 'La gravedad: la tinta cae y luego no puede subir'],
    revela: 'Las moléculas no saben que están mezcladas. Van a lo loco, y por cada manera de tener la tinta junta hay una barbaridad de maneras de tenerla repartida. Donde más maneras hay es a partes iguales. La entropía es eso, contar maneras, pasado por un logaritmo para que el número quepa.',
    ejemplo: 'Dos bolas rojas y dos azules, en dos cajones de dos huecos cada uno: 6 colocaciones y solo una con las rojas a la izquierda. Con 100 y 100 ya es una entre 10⁵⁹.',
    puente: 'Cada gas pone sus moles por el logaritmo de lo diluido que ha quedado. Se suman todos.',
    simbolos: [{ s: L`\Delta S_m`, es: 'cuánto ha crecido el número de maneras, en logaritmo' }, { s: L`\Delta G_m`, es: 'lo mismo contado en energía: el trabajo que has dejado escapar al mezclar' }, { s: L`\tilde R`, es: 'el cambio de moneda entre contar maneras y J/K' }],
  },
  'dalton-amagat': {
    gancho: 'A 4000 metros el aire lleva el mismo 21 % de oxígeno que en la playa. Y aun así subes un piso y te ahogas.',
    apuesta: '¿Qué falta allí arriba?',
    opciones: ['Empuje: el oxígeno golpea con mucha menos presión', 'Porcentaje: el oxígeno pesa más y se queda abajo', 'Nada: es el frío, que cierra los bronquios'],
    revela: 'El reparto es el mismo porque el viento lo remueve todo. Lo que ha bajado es la presión total, y con ella la parte que pone el oxígeno. A tu sangre le da igual el porcentaje: nota los golpes de oxígeno.',
    ejemplo: 'Playa: 21 % de 1 bar, 0,21. A 4000 m la presión es 0,62, y el 21 % de eso es 0,13. Es como respirar en la playa un aire con un 13 % de oxígeno.',
    puente: 'La presión de cada gas es su parte del total, como si estuviera solo en todo el sitio.',
    simbolos: [{ s: 'p_i', es: 'la presión que marcaría un manómetro si quitaras los demás gases' }, { s: 'V_i', es: 'el sitio que ocuparía si lo apartaras en un rincón a la presión de todos' }],
  },
  'cambio-estado': {
    gancho: 'En la cubierta de un barco conectan una botella de helio que ha estado al sol, a 50 grados, con una de oxígeno a la sombra, a 25. Al rato todo está a la misma temperatura y revuelto.',
    apuesta: 'Si hubiera que devolverlo a como estaba, ¿qué costaría más?',
    opciones: ['Separar los gases, con muchísima diferencia', 'Volver a poner uno caliente y otro frío', 'Las dos cosas parecido'],
    revela: 'Parece que 25 grados son mucho, pero en desorden es calderilla. Mezclar los dos gases pesa unas doscientas veces más. Por eso en estas cuentas hay que seguir a cada gas por separado: de dónde salió y a qué se ha quedado reducido.',
    ejemplo: 'Un mol de cada: igualar temperaturas crea 0,05 J/K. Mezclarlos, 11,5.',
    puente: 'Sigue a cada gas desde su botella hasta la temperatura final y su trozo de la presión final. Luego suma.',
    simbolos: [{ s: L`T_{1,i},\,p_{1,i}`, es: 'cómo estaba ese gas en su botella' }, { s: 'x_ip_2', es: 'la presión con la que se queda al final, solo la suya' }, { s: L`\tilde c_{p,i}`, es: 'lo que cuesta calentar un grado un mol de ese gas dejándolo dilatarse' }],
  },
  excesos: {
    gancho: 'Mezclas alcohol y hexano en un matraz tapado. Los dos estaban a temperatura ambiente. El matraz se queda frío en la mano.',
    apuesta: '¿En qué se ha ido ese calor?',
    opciones: ['En separar moléculas que estaban a gusto con las suyas', 'En el vapor que se escapa del matraz', 'En nada: el alcohol siempre está más frío que lo demás'],
    revela: 'Está tapado, así que no se escapa vapor. Las de alcohol se agarran fuerte entre ellas y para mezclarlas hay que soltarlas; esa energía la ponen ellas mismas enfriándose. ¿Y por qué se mezclan si les cuesta? Porque revueltas tienen muchísimas más maneras de estar.',
    ejemplo: 'Si el «no nos llevamos» vale 3000 J, a mitad y mitad cuesta un cuarto: 750 J por mol. El revoltijo devuelve 1729 a 300 K. Compensa: se mezclan.',
    puente: 'Apunta lo que haría una mezcla a la que todo le da igual, mide la de verdad y resta.',
    simbolos: [{ s: L`\tilde z^E`, es: 'la diferencia entre la mezcla real y una sin manías' }, { s: L`\Omega`, es: 'lo mal que se llevan: positivo si se rehúyen, negativo si se gustan' }],
  },
  kay: {
    gancho: 'Por el gasoducto baja metano con algo de etano. No existe tabla para esa receta, y mañana vendrá con otra.',
    apuesta: '¿Qué harías para saber cuánto gas cabe en el tubo?',
    opciones: ['Inventarte un gas intermedio y mirar su ficha', 'Tratarlo como metano, que para eso es casi todo', 'Usar la regla del gas ideal: es gas'],
    revela: 'Los gases se parecen mucho entre sí si mides su temperatura y su presión comparadas con las de su punto crítico. Así que basta con un punto crítico promedio para usar la gráfica que vale para todos. A 47 bar, tratarlo como ideal se equivoca en un 20 %.',
    ejemplo: 'Metano: crítico a 191 K. Etano, a 305. Mitad y mitad: 248. A 300 K vas un 21 % por encima, y con eso se entra en la gráfica.',
    puente: 'Promedias los puntos críticos según cuántas moléculas hay de cada uno y miras una sola vez.',
    simbolos: [{ s: "T_c',\\,p_c'", es: 'el punto crítico del gas inventado' }, { s: 'Z_m', es: 'lo que ocupa la mezcla frente a un gas ideal: menor que 1, ocupa menos' }],
  },
  'equilibrio-fases': {
    gancho: 'Abres una botella de vino y lo primero que sube es alcohol. El vapor de encima lleva mucho más alcohol por cada parte de agua que el propio vino.',
    apuesta: 'Si la tapas y esperas un mes, ¿se igualará la proporción arriba y abajo?',
    opciones: ['No: ya están en paz siendo distintos', 'Sí, es solo cuestión de darle tiempo', 'Sí, pero solo si la agitas'],
    revela: 'Suben y bajan moléculas sin parar, y cuando suben tantas como bajan ya no cambia nada, aunque arriba y abajo haya proporciones distintas. De eso viven las destilerías. Lo que se iguala no es la cantidad, son las ganas de irse de cada sustancia.',
    ejemplo: 'Cada segundo saltan al vapor 100 de alcohol y vuelven 100. Y de agua, 40 y 40. Empate en cada una por separado, con cantidades que no se parecen.',
    puente: 'Una sustancia deja de mudarse cuando su nivel es el mismo en los dos sitios. Se compara cada una consigo misma.',
    simbolos: [{ s: L`\mu_i^{(1)}`, es: 'el nivel de la sustancia i abajo, en el líquido' }, { s: L`\mu_i^{(2)}`, es: 'el de la misma sustancia arriba, en el vapor' }],
  },
};

const enVozAlta = {
  composicion: ['La parte que es de este tipo, contando partículas. Y para contar, divides lo que pesa entre lo que pesa cada una.', 'Lo que pesa un puñado medio, y qué trozo de ese peso pone cada gas.'],
  parcial: ['Lo que crece el total por cada mol que echas de este, con temperatura, presión y los demás quietos.'],
  euler: ['El total es la suma de lo que pone cada mol de cada cosa dentro de esta mezcla.'],
  tangente: ['Desde tu punto de la curva, sigue la cuesta hasta el borde: a la izquierda lees A y a la derecha, B.'],
  'potencial-quimico': ['El Gibbs baja al calentar, sube al apretar y sube μ por cada mol que metes.', 'El nivel de una sustancia es lo que sube G al echar una pizca, sin tocar ni temperatura ni presión.', 'También es lo que sube U, pero congelando el desorden y el volumen.', 'O lo que sube H, congelando el desorden y la presión.', 'O lo que sube F, congelando la temperatura y el volumen.'],
  'gibbs-duhem': ['Toda la energía de un sistema: la del desorden, menos la de haberse hecho sitio, más la de cada sustancia a su nivel.', 'Los niveles no se mueven por libre: sumados con sus cantidades, solo cambian si calientas o aprietas.'],
  'todo-desde-mu': ['La entropía es lo que baja el nivel al calentar un grado; el volumen, lo que sube al apretar un pascal.', 'Divide el nivel por la temperatura antes de mirar cómo cambia y lo que asoma es la entalpía.'],
  fugacidad: ['El nivel del gas es el logaritmo de lo que de verdad empuja, y con el gas muy suelto eso es la presión de siempre.'],
  'fugacidad-z': ['Suma desde vacío el desvío de cada bar partido por la presión que llevabas.', 'Con un gas poco torcido, la presión que cuenta es la del manómetro rebajada por una exponencial pequeña.'],
  'mezcla-ideal': ['Tus ganas de escapar son las que tenías solo, por la parte que ocupas.'],
  'consecuencias-ideal': ['Cada uno sigue ocupando y guardando lo mismo que cuando estaba solo.', 'Lo que gana en desorden por estar diluido lo pierde en nivel, multiplicado por la temperatura.'],
  'entropia-mezcla': ['Suma, gas a gas, sus moles por el logaritmo de su parte, y dale la vuelta al signo.', 'El trabajo que se deja escapar: la temperatura por el desorden creado, en negativo.'],
  'dalton-amagat': ['Cada gas pone su parte de la presión, o si lo apartas en un rincón, su parte del sitio.', 'El desorden de un gas en la mezcla es el que tendría solo a la presión que le ha quedado.'],
  'cambio-estado': ['Para cada gas: lo que gana por calentarse menos lo que pierde por apretarse, contando solo su trozo de presión. Y se suman.', 'Lo que suelta el caliente es lo que coge el frío.'],
  excesos: ['Lo que mide la mezcla de verdad menos lo que mediría una sin manías.', 'El nivel de siempre, más el roce con los otros, más lo que baja por diluirse.'],
  kay: ['La mezcla se tuerce como la media de lo que se tuerce cada gas.', 'El punto crítico inventado es la media de los de verdad, según cuántas moléculas hay.'],
  'equilibrio-fases': ['Una sustancia deja de cruzar cuando su nivel es igual en los dos lados.'],
};

/* ───────────── POR QUÉ TOCA CADA PASO DE LAS DEMOSTRACIONES ───────────── */
const ideas = {
  'der-euler': ['Dos cubos iguales de la misma mezcla ocupan el doble. Pones eso en símbolos con un número cualquiera: el doble, el triple, 1,37 veces.', 'Agranda el cubo poquito a poco y pregunta cuánto crece el total. Crece porque entra un poco de cada cosa.', 'Valía para cualquier tamaño, así que vale para el tuyo. Al ponerlo a escala 1 reaparece la pizca echada y el nivel que sube.', 'Si 4 moles ocupan 96, un mol ocupa 24. Repartir entre todos los moles y ya está.'],
  'der-tangente': ['La curva habla de un mol de mezcla, pero el nivel que sube es el del bidón entero. Primero hay que volver al bidón.', 'Echas agua al vino y el vino no se va, pero ahora es menos parte. Con 1 de B entre 4, si añades uno de A pasa a 1 entre 5.', 'Aparece lo que ocupa el mol que entra, corregido porque ha estropeado un poco la receta de todos.', 'Ahora echas B: la receta se mueve hacia el otro lado. Mismo truco, distinta distancia al borde.', 'Las dos cuentas eran una recta disfrazada. Por eso con una regla y un lápiz se ahorra media página.'],
  'der-cuatro-mu': ['Un sistema en el campo tiene la atmósfera encima. H le suma lo que costó hacerse sitio.', 'A temperatura fija el entorno te presta calor. G descuenta ese préstamo y deja solo lo que puedes gastar.', 'Congelas temperatura, presión y los demás ingredientes. Lo único que se mueve es la pizca, y lo que la acompaña es μ.', 'Hay cuatro maneras de medir la misma altura. Solo una usa las reglas del juego de las parciales: temperatura y presión quietas.'],
  'der-gibbs-duhem': ['G es de las cosas que se doblan con el tamaño, así que vale la suma por partes.', 'Si sabes G y sabes de qué está hecho, U es lo que queda al deshacer la cuenta.', 'Una factura cambia porque cambian los precios o porque cambia lo que compras. Aquí los precios son los niveles.', 'La misma factura escrita dos veces. Tachas lo que se repite y lo que sobra es noticia.', 'Sin calentar ni apretar queda un balancín: lo que uno sube lo baja el otro, según el peso de cada uno.'],
  'der-desde-mu': ['Subir una cuesta hacia el norte y luego al este te deja a la misma altura que al revés. Con ese intercambio, la derivada difícil se vuelve la fácil.', 'El mismo intercambio, ahora apretando en vez de calentando.', 'Ya tienes entropía y volumen de cada componente. Con eso se reconstruye la energía desde G, pieza a pieza.', 'Cada mol pone su parte; se multiplica y se suma, como en el bidón.', 'Es la misma jugada con una pieza menos: a F solo le estorba el término de presión.'],
  'der-gibbs-helmholtz': ['Se divide por T a propósito, y T también cambia: hay dos cosas moviéndose a la vez.', 'Sabes cuánto baja μ al calentar: es la entropía. Sustituyes y pones todo sobre el mismo suelo.', 'Lo de arriba es la receta de siempre de la entalpía. Solo hay que verla.', 'Al dividir por T, la parte de estar diluido se queda sin temperatura. Al calentar ni se inmuta, y desaparece.'],
  'der-fugacidad': ['Con la temperatura quieta, el nivel solo sube si aprietas. Y se le impone la forma cómoda, aunque haya que inventar otra presión.', 'Pones al lado un gas perfecto y miras solo en qué se diferencian. Lo común se va.', 'El desvío se entiende mejor como porcentaje: si Z es 0,9, ocupa un 10 % menos.', 'Se suma desde la botella vacía, porque ahí el gas y el perfecto son el mismo.', 'Si cada bar tuerce lo mismo, sumar es multiplicar por el número de bares.'],
  'der-lewis-randall': ['Mides dos alturas desde el mismo nivel del mar: el gas solo y el gas en compañía.', 'Al restar da igual dónde estuviera el mar.', 'La mezcla sin manías te da el cociente hecho: es la parte que te toca.'],
  'der-consecuencias': ['Aprietas la mezcla y miras cuánto sube el nivel. La receta no cambia por apretar.', 'Ahora calientas. El trozo de estar diluido lleva la temperatura delante, así que aquí sí asoma.', 'Vuelves a montar la entalpía y el logaritmo aparece dos veces, con signos opuestos.', 'Si no cambia el calor ni cambia el sitio que ocupa, la energía de dentro tampoco.'],
  'der-entropia-mezcla': ['Después menos antes. Después están mezclados; antes, cada uno en su compartimento, igual de caliente y apretado.', 'De cada gas solo queda lo que le ha hecho diluirse.', 'Siempre eres solo una parte del total. El logaritmo de una parte es negativo y el menos lo endereza.', 'Nadie ha puesto calor. Todo el cambio de G es el precio del desorden a esa temperatura.'],
  'der-maximo-entropia': ['Antes de usar la fórmula hay que comprobar que las agujas no se mueven. Sin calor ni trabajo, la energía no cambia, y en estos gases la energía es la temperatura.', 'Dos cantidades atadas son en realidad una: si A es 0,3, B es 0,7.', 'En la cima de una colina el suelo es horizontal. Para encontrarla hace falta la cuesta en cada punto.', 'Horizontal quiere decir cuesta cero. Solo hay un sitio.', 'También el fondo de un valle es horizontal. Hay que mirar si alrededor se baja o se sube.', 'Ya que estás en la cima, lee la altura.'],
  'der-volumenes-2018': ['Echas una pizca de A y dejas B quieto. En la parte de arriba no pasa nada; el reparto de abajo sí cambia.', 'Ahora la pizca es de B, y B sale en dos sitios de la fracción.', 'Un líquido solo es la mezcla cuando el otro no está. Ni siquiera hace falta otra fórmula.', 'Lo que aporta aquí menos lo que ocupaba en su botella: el precio de cambiar de vecinos.', 'Lo mismo con B, y sale su espejo. Cuando dos resultados son simétricos, respira.'],
  'der-u-parcial-2022': ['La fórmula se hizo echando soluto en un vaso fijo de disolvente. Esa pizca se puede derivar tal cual.', 'El vaso tenía una cantidad de disolvente que nadie menciona. No puedes cambiarla en una fórmula que no la enseña, pero el total sí sabes repartirlo.', 'Al total le quitas lo que ha puesto el soluto. Lo que queda es del disolvente.', 'Queda repartir entre los moles de disolvente, que son todos menos los de soluto.'],
  'der-entalpia-2019': ['Esa fracción lleva dentro los dos ingredientes. Si no la abres, echas A y crees que no cambia.', 'Pizca de A: cambia el total y también lo diluido que está B.', 'Pizca de B: aparece arriba y abajo de la fracción.', 'Compara con cada líquido en su bote y reparte la diferencia. Eso es lo que nota la mano en el matraz.', 'Una mezcla sin manías ni calienta ni enfría. Esta enfría.'],
  'der-exceso': ['La curva ya trae los dos líquidos solos: están en sus puntas.', 'Si nadie encogiese ni estorbase, el volumen iría en línea recta de una punta a la otra.', 'El hueco entre la curva y la recta es lo que ha inventado la mezcla.', 'El hueco es cero en las puntas. En medio tiene que haber un sitio donde sea mayor.'],
  'der-regular': ['Junta lo que cuesta el roce y lo que regala el revoltijo, y escríbelo con lo que de verdad echas al bote: moles.', 'La pizca de a aumenta los roces, pero también agranda el bote.', 'Parece feo y se limpia solo: el mol que entra trae un 1 y el bote más grande se lo lleva.', 'Dos efectos: cuánto roza con los otros y cuánto se ha diluido.', 'Con el bote lleno de a no hay nadie con quien rozar ni nada que diluir. Si tu fórmula dice otra cosa, está mal.'],
  'der-dalton': ['Cada gas ni se entera de los demás: llena el sitio entero y pone su presión.', 'Mismo sitio, misma temperatura: si pones tres de cada diez moléculas, das tres de cada diez golpes.', 'Pasar de la presión de todos a la tuya es como dejar que te expandas.', 'Dos caminos distintos y el mismo sitio. Por eso puedes tratar cada gas como si estuviera solo.'],
  'der-zm': ['Mezcla sin manías: cada gas ocupa lo mismo que ocupaba solo, igual de caliente y apretado.', 'Lo que ocupa cada uno sale de su propio factor. Todos soportan la misma presión.', 'Al repartir entre todos los moles aparece una media.', 'Cada gas se mide con su propia vara: su punto crítico, no el del vecino.', 'Los unos ponderados suman uno. Lo demás se junta en un solo paquete.'],
  'der-covolumen': ['F baja cuando el gas se hace sitio. Cuánto baja por cada litro ganado es justo la presión.', 'Con muchísimo sitio cualquier gas se porta bien. Ahí tienes que reencontrar la constante de siempre.', 'La otra cuesta de F, la de calentar, es la entropía.', 'Lo que pide de calor por cada grado, con las paredes quietas.', 'F era la energía menos el peaje del desorden. Le devuelves el peaje.'],
  'der-equilibrio-fases': ['Una molécula cambia de casa. La cuenta total nota lo que pierde una y lo que gana la otra.', 'Lo que sale de una entra en la otra: no hay más moléculas, solo mudanza.', 'Si mudarse en un sentido abaratara el total, pasaría. Está quieto cuando da igual ir que volver.'],
};

/* ───────────── LA MÁQUINA DE CADA PROBLEMA ───────────── */
const S = (s, v, u, nn, con, en) => ({ s, v, u, n: nn, mide: { con, en } });
const fin = (mando, corto, largo, bien) => ({ mando, corto, largo, bien });
const maquinas = {
  'entropia-mezcla': {
    sit: { n_A: ['balanza', 'el depósito de la izquierda'], n_B: ['balanza', 'el depósito de la derecha'], T: ['termometro', 'el baño que rodea la membrana'], p: ['manometro', 'el tubo común'] },
    vivo: d => ({ historia: 'Un montacargas sin enchufe, movido solo por dos gases que se juntan a través de una membrana. Hay que cargarlo con lo máximo que puede subir y ni un kilo más.',
      sobran: [S('H', 3.2, 'm', 'Altura del hueco', 'regla', 'la guía del montacargas'), S('d', 0.24, 'm', 'Diámetro de la membrana', 'regla', 'la brida de la membrana')],
      desenlace: fin('las pesas del montacargas', 'Llega arriba con la membrana todavía empujando. Se oye silbar lo que podrías haber subido.', 'Sube dos palmos, se para y vuelve a bajar arrastrando la cadena.', 'Toca el tope despacio, justo cuando los dos gases acaban de igualarse. Clac.') }),
    pasos: {
      xA: ['¿Qué parte de las moléculas es del primer gas?', 'Los suyos entre todos.', 'Todo lo que viene después depende de lo diluido que queda cada uno. 1 entre 4 es quedarse en una cuarta parte.'],
      s: ['¿Cuánto se desordena cada kmol de mezcla?', 'Cada parte por su propio logaritmo, sumadas y con el signo cambiado.', 'Dos gases a medias es lo más revuelto posible y da 5,76. Si uno manda mucho, sale menos: casi no hay mezcla.'],
      S: ['¿Y en todo el depósito?', 'Lo de un kmol por los kmol que hay.', 'Doble de gas, doble de desorden. Aquí se ve si has confundido moles con kilomoles: serían mil veces menos.'],
      G: ['¿Cuánto trabajo se puede sacar de que se mezclen?', 'La temperatura por el desorden creado, en negativo porque el sistema lo pierde.', 'El entorno está a esta temperatura y cada unidad de desorden vale ese número en julios. Es lo que puede levantar el montacargas si nada se desperdicia.'],
    },
  },
  'gibbs-mezcla': {
    sit: { n_1: ['balanza', 'la primera cámara'], n_2: ['balanza', 'la segunda cámara'], n_3: ['balanza', 'la cámara pequeña'], T: ['termometro', 'la pared del depósito'], p: ['manometro', 'cualquiera de las tres cámaras'] },
    vivo: () => ({ historia: 'Tres cámaras y dos compuertas que se abren a la vez. Un muelle recoge el trabajo que suelta la mezcla, y tiene un tope que hay que fijar antes de tirar de la palanca.',
      sobran: [S('e', 12, 'mm', 'Grosor de la pared', 'regla', 'la boca de hombre'), S('T_{ext}', 291, 'K', 'Temperatura del taller', 'termometro', 'la pared del taller')],
      desenlace: fin('el tope del muelle', 'El muelle hace tope a medio recorrido y la válvula de alivio suelta un pitido largo.', 'El muelle se queda flojo: el trinquete no engancha y se descarga de golpe.', 'El trinquete engancha en el último diente. Silencio.') }),
    pasos: {
      x3: ['¿Qué pinta el gas del que casi no hay?', 'Los suyos entre los de las tres cámaras.', 'Parece que se puede tirar a la basura. Espera un poco antes de hacerlo.'],
      S3: ['¿Cuánto desorden mete él solo?', 'Sus moles por el logaritmo de lo diluido que ha quedado, cambiado de signo.', 'Pasa de tener su cuarto a estar perdido en todo el edificio. Poca cantidad, muchísima dilución.'],
      S: ['¿Y los tres juntos?', 'Se suman los tres logaritmos, cada uno con sus moles.', 'Cada gas se extiende por su cuenta y no le importan los otros. Por eso basta con sumar.'],
      G: ['¿Qué se puede cobrar por abrir las compuertas?', 'Menos la temperatura por el desorden total.', 'No ha entrado calor ni ha cambiado el volumen. Lo único que se ha gastado es orden, y a esta temperatura cada unidad tiene un precio fijo.'],
    },
  },
  'tres-nobles': {
    sit: { n_1: ['balanza', 'la botella marrón'], n_2: ['balanza', 'la botella naranja'], n_3: ['balanza', 'la botella verde'], T: ['termometro', 'el banco del taller'], p: ['manometro', 'el colector'] },
    vivo: () => ({ historia: 'En un taller de rótulos alguien ha dejado abiertas tres llaves y los gases de los letreros se han revuelto. Hay que devolverlos a sus botellas gastando lo justo.',
      sobran: [S('U', 7.5, 'kV', 'Tensión del transformador', 'placa', 'el transformador de los tubos'), S('L', 1.8, 'm', 'Longitud del tubo', 'regla', 'el letrero')],
      desenlace: fin('la palanca de energía del separador', 'El separador se para a medias: el tubo que debía brillar rojo sale morado.', 'Los gases salen limpios, pero el separador ruge, se calienta y salta el automático.', 'Tres botellas limpias y tres letreros con su color. El rojo zumba.') }),
    pasos: {
      x3: ['De todo lo que hay en el colector, ¿qué parte es del último gas?', 'Sus kmol entre la suma.', 'Aquí ninguno es calderilla: los tres pesan en la cuenta.'],
      S3: ['¿Cuánto se ha desparramado el más abundante?', 'Sus kmol por el logaritmo de su parte, con el signo del revés.', 'Si es media mezcla, solo se ha estirado al doble de sitio. Se desordena menos por molécula que los escasos.'],
      S: ['¿Cuánto desorden hay que deshacer en total?', 'La suma de los tres, cada uno con lo suyo.', 'El tope con tres gases sería a partes iguales. Con otro reparto siempre te quedas por debajo.'],
      G: ['¿Qué energía ha volado al juntarse?', 'La temperatura por ese desorden, en negativo.', 'Lo que se fue solo al mezclar es lo mínimo que tendrás que pagar para volver atrás.'],
    },
  },
  'separar-aire': {
    sit: { x_A: ['botella', 'la etiqueta del tanque de entrada'], T: ['termometro', 'la torre'], M_A: ['botella', 'la etiqueta de la primera salida'], M_B: ['botella', 'la etiqueta de la segunda salida'] },
    vivo: () => ({ historia: 'Una planta que parte una mezcla en dos gases limpios. El dueño jura que se puede hacer sin gastar nada, porque no hay ninguna reacción. Hay que ponerle potencia al compresor.',
      sobran: [S('H', 41, 'm', 'Altura de la torre', 'regla', 'la escalera de la torre'), S('p', 1, 'bar', 'Presión de entrada', 'manometro', 'la toma de aire')],
      desenlace: fin('el mando de energía por kilo', 'Por las dos salidas sale lo mismo que entró. La torre tiembla y no separa.', 'Separa, pero el contador de la luz gira como una sierra.', 'Dos chorros limpios, cada uno por su tubo, y la aguja del consumo en el mínimo que permite la física.') }),
    pasos: {
      s: ['¿Cuánto orden perdió esto cuando se mezcló?', 'Cada parte por su logaritmo, sumadas y con el signo cambiado.', 'Alguien lo mezcló gratis hace mucho. La factura de separarlo es justo ese desorden, así que hay que medirlo primero.'],
      W: ['¿Cuánto cuesta un kmol, como mínimo?', 'La temperatura por el desorden que hay que quitar.', 'El desorden no se destruye: se saca en forma de calor al ambiente, y a esta temperatura cada unidad cuesta ese número.'],
      M: ['¿Cuántos kilos son un kmol de esto?', 'Lo que pesa cada gas, por su parte, sumado.', 'La factura viene por kilos y tú la tienes por kmol.'],
      wm: ['¿Y por kilo?', 'Lo de un kmol, repartido entre los kilos que pesa.', 'Unas decenas de kJ por kilo: subir ese kilo a más de cuatro mil metros. Nada barato para algo que parecía gratis.'],
    },
  },
  'compresor-dos-entradas': {
    sit: { T_1: ['termometro', 'las dos bocas de entrada'], p_1: ['manometro', 'las bocas de entrada'], T_2: ['termometro', 'la boca de salida'], p_2: ['manometro', 'la boca de salida'], x_A: ['caudalimetro', 'la primera boca, frente al total'], [L`\dot n`]: ['caudalimetro', 'el tubo de salida'], [L`\tilde c_{p,A}`]: ['botella', 'la etiqueta del primer gas'], [L`\tilde c_{p,B}`]: ['botella', 'la etiqueta del segundo gas'] },
    vivo: d => ({ historia: 'Un compresor con dos bocas: por cada una traga un gas distinto y por la salida escupe la mezcla, ardiendo. Falta elegirle motor, y el encargado sospecha que la receta importa.',
      sobran: [S('N', 2900, 'rpm', 'Giro del eje', 'placa', 'la chapa del compresor'), S('T_0', 291, 'K', 'Temperatura de la nave', 'termometro', 'la pared de la nave')],
      desenlace: fin('el selector de potencia del motor', 'El eje se arrastra, la aguja de salida no llega y la mezcla vuelve atrás por la válvula con un resoplido.', 'La salida se pone roja y la junta empieza a oler.', 'El tono del motor se estabiliza y la aguja de salida se clava.') }),
    pasos: {
      cpm: ['¿Cuánto cuesta calentar un grado esta mezcla?', 'Lo que cuesta cada gas, por su parte.', 'Si no se llevan ni bien ni mal, la mezcla cuesta la media. A partes iguales, justo en medio de los dos.'],
      W: ['¿Cuánto motor hace falta?', 'Lo que pasa cada segundo, por lo que cuesta un grado, por los grados que sube.', 'No se le escapa calor, así que todo lo que pone el motor sale en forma de gas más caliente. El gas además se empuja a sí mismo al entrar y salir; por eso va el calor específico a presión.'],
      pend: ['¿Se ahorra algo cambiando la receta?', 'La diferencia entre lo que cuestan los dos gases, por caudal y por grados.', 'Meter más de uno es meter menos del otro. Solo cuenta la diferencia entre ambos.'],
      pA: ['Dentro del tubo de salida, ¿cuánto empuja el primer gas él solo?', 'Su parte de la presión total.', 'Entró solo y sale acompañado. A la salida ya no tiene toda la presión para él.'],
      SA: ['¿Cuánto se ha desordenado el primer gas?', 'Lo que gana por calentarse menos lo que pierde por apretarse, hasta su trozo de presión.', 'Síguelo a él solo. Calentar desordena, apretar ordena. Como acaba con menos presión que la total, se ordena menos de lo que parece, y ahí se esconde la mezcla.'],
      SB: ['¿Y el segundo?', 'La misma cuenta, con sus números y su trozo de presión.', 'Ninguno sabe que existe el otro. Se le sigue igual, de su boca a la salida.'],
      S: ['¿Cuánto desorden fabrica la máquina cada segundo?', 'Lo de uno más lo del otro.', 'No sale calor, así que todo este desorden lo ha fabricado la máquina. Si saliera negativo, habrías inventado el móvil perpetuo.'],
    },
  },
  'volumenes-parciales': {
    sit: { a: ['placa', 'la chapa del mezclador: el volumen con todo A'], b: ['placa', 'la chapa del mezclador, segunda línea'], c: ['placa', 'la chapa del mezclador, tercera línea'], x_B: ['caudalimetro', 'la línea de B, frente al total'], n: ['balanza', 'el depósito de mezcla'] },
    vivo: () => ({ historia: 'Una embotelladora ajustó sus botes sumando lo que ocupaba cada líquido por separado. No cuadra ni uno. Hay que averiguar qué pone cada líquido en esta receta y fijar el nivel del bote.',
      sobran: [S('T', 298, 'K', 'Temperatura del tanque', 'termometro', 'el tanque de mezcla'), S('D', 0.4, 'm', 'Diámetro del tanque', 'regla', 'la boca del tanque')],
      desenlace: fin('el tope de llenado', 'El líquido pasa del tope y chorrea por la cinta.', 'Queda un dedo de aire bajo el tapón y el bote suena a hueco.', 'El menisco toca la marca justo cuando cae el tapón.') }),
    pasos: {
      v: ['¿Cuánto ocupa un mol de esta mezcla?', 'La curva del mezclador leída en tu receta.', 'Es el punto de partida: el sitio donde vas a apoyar la regla.'],
      vA: ['Si caen unas gotas de A en el tanque, ¿cuánto sube el nivel por mol?', 'Lo que marca la curva, menos la cuesta por el camino hasta el borde de A.', 'Entra un mol y ocupa lo suyo, pero además descoloca a los demás. Con la curva en 24 y cuesta 6, medio camino son 3: quedan 21.'],
      vB: ['¿Y si las gotas son de B?', 'La misma regla prolongada hacia el otro borde.', 'No hay cuesta nueva que buscar. Es la misma recta, leída en la otra punta.'],
      vE: ['¿Cuánto se ha inventado la mezcla?', 'Lo que ocupa de verdad menos lo que ocuparían los dos en línea recta.', 'Si nadie encogiera ni estorbara, irías por la recta entre los dos líquidos solos. El hueco hasta la curva es cosa de los vecinos.'],
      V: ['¿Dónde se pone la marca del bote?', 'Los moles que hay por lo que ocupa cada uno.', 'Tienes dos caminos para el mismo número: la curva, o lo que pone A más lo que pone B. Si no coinciden, algo has leído mal.'],
    },
  },
  'entalpias-parciales': {
    sit: { a: ['placa', 'la chapa del reactor, primera línea'], b: ['placa', 'la chapa del reactor, segunda línea'], c: ['placa', 'la chapa del reactor, tercera línea'], n_A: ['balanza', 'la tolva de A'], n_B: ['balanza', 'la tolva de B'] },
    vivo: () => ({ historia: 'Un reactor de vidrio en el que dos líquidos templados se juntan y se quedan fríos. Si se enfría demasiado, la mezcla se corta. Lleva una resistencia alrededor para reponer justo lo que roba.',
      sobran: [S('p', 1, 'bar', 'Presión', 'manometro', 'la tapa del reactor'), S('N', 120, 'rpm', 'Giro del agitador', 'placa', 'el motor del agitador')],
      desenlace: fin('los julios de la resistencia', 'La pared se llena de escarcha y el líquido se pone lechoso.', 'Empieza a humear y el termómetro se va hacia arriba.', 'El agitador gira y la aguja de temperatura ni pestañea.') }),
    pasos: {
      hA: ['¿Cuánta energía trae cada mol de A estando aquí dentro?', 'Lo suyo, más un recargo que crece con la parte de B al cuadrado.', 'A no se entera de A. Se entera de B: cuanta más B haya alrededor, más cambia lo que aporta.'],
      hB: ['¿Y cada mol de B?', 'Lo de los dos juntos menos un descuento que depende de cuánta B hay.', 'Echar B cambia dos cosas a la vez: hay más B, y además la receta se mueve.'],
      H: ['¿Cuánta energía hay en todo el bote?', 'Lo que pone cada mol de A más lo que pone cada mol de B.', 'Sirve para pillarse los fallos: la chapa del reactor da el total directamente. Tienen que coincidir.'],
      Q: ['¿Qué tiene que poner la resistencia?', 'La energía del bote menos la que traían los dos líquidos en sus tolvas.', 'Antes tenían tanta; ahora, más. La diferencia no sale de la nada: o la pone la resistencia, o la pone el líquido enfriándose.'],
    },
  },
  'u-parcial': {
    sit: { A: ['placa', 'la hoja de calibración, primera línea'], B: ['placa', 'la hoja de calibración, segunda línea'], C: ['placa', 'la hoja de calibración, tercera línea'], D: ['placa', 'la hoja de calibración, cuarta línea'], n: ['balanza', 'el vaso entero'], n_2: ['balanza', 'el cuentagotas'] },
    vivo: () => ({ historia: 'Un calorímetro viejo que solo entiende de lo que cae por el cuentagotas. Dentro hay otro líquido que nadie menciona en la hoja, y precisamente quieren saber cuánto pone ese.',
      sobran: [S('T', 293, 'K', 'Temperatura del vaso', 'termometro', 'el vaso'), S('m_v', 0.31, 'kg', 'Masa del vaso vacío', 'balanza', 'el soporte')],
      desenlace: fin('el dial de referencia del calorímetro', 'La plumilla deriva hacia abajo y raya el papel.', 'La plumilla se dispara al borde y salta el fusible.', 'La plumilla dibuja una línea recta y se oye el rodillo, nada más.') }),
    pasos: {
      u2: ['Cada mol que cae del cuentagotas, ¿cuánta energía mete?', 'Lo que crece el total por cada mol echado, a esta altura del experimento.', 'La primera gota y la número cien no hacen lo mismo: hay más compañeras dentro. Por eso no vale dividir el total entre las gotas.'],
      U: ['¿Cuánta hay en el vaso?', 'La hoja de calibración leída con lo que has echado.', 'Hace falta el total para saber cuánto queda sin dueño.'],
      u1: ['¿Y el líquido del que nadie habla?', 'Lo que queda del total al quitar lo de las gotas, repartido entre sus moles.', 'No puedes echar una pizca de él, porque la hoja se hizo con el vaso fijo. Pero si en un vaso de 168 las gotas ponen 64, el resto es suyo.'],
      up: ['¿Cuánto tenía antes de caer la primera gota?', 'La primera línea de la hoja, repartida entre sus moles.', 'Sin gotas solo queda la primera línea. Comparado con lo de ahora, se ve qué le han hecho las gotas.'],
    },
  },
  'fugacidad-z': {
    sit: { T: ['termometro', 'la botella'], p: ['manometro', 'el lado del gas'], "B'": ['botella', 'la etiqueta del gas'] },
    vivo: () => ({ historia: 'Una membrana deja pasar el gas hacia un cilindro de referencia calibrado como gas ideal. El manómetro dice una cosa y el gas empuja otra. Hay que ponerle al cilindro el contrapeso que lo deje quieto.',
      sobran: [S('A', 12, 'cm²', 'Superficie de la membrana', 'regla', 'el marco de la membrana'), S('m_b', 14.6, 'kg', 'Masa de la botella', 'balanza', 'la base')],
      desenlace: fin('el contrapeso del cilindro', 'El gas se cuela por la membrana y levanta el émbolo hasta que golpea arriba.', 'El émbolo baja y mete gas de vuelta en la botella.', 'El émbolo flota. Lo tocas, sube un pelo y vuelve a su sitio.') }),
    pasos: {
      Z: ['¿Este gas ocupa lo que debería?', 'Uno, más un pellizco proporcional a la presión.', 'Uno sería portarse perfecto. El número de la etiqueta es negativo: las moléculas se atraen y se encoge un poco.'],
      lnnu: ['¿Cuánto se ha torcido por el camino, desde vacío?', 'La suma de lo que se tuerce cada bar desde cero.', 'Cada bar tuerce lo mismo, así que sumar es multiplicar por el número de bares.'],
      f: ['¿Con cuánto empuja de verdad?', 'La presión del manómetro, rebajada por ese desvío.', 'Un gas que se atrae empuja menos de lo que marca. Menos un 10 % en 20 bar son unos 18.'],
      dmu: ['¿Cuánto más bajo está su nivel que el de un gas perfecto?', 'La energía térmica de un mol por ese mismo desvío.', 'Tiene menos ganas de irse, así que su nivel es más bajo. La cuenta gorda ya está hecha.'],
    },
  },
  'fugacidad-componente': {
    sit: { T: ['termometro', 'la columna'], p: ['manometro', 'la cabeza de la columna'], x_i: ['botella', 'la etiqueta de la mezcla'], "B'": ['botella', 'la etiqueta del gas que interesa'] },
    vivo: () => ({ historia: 'Una columna donde el agua cae y atrapa un gas de los varios que suben. Lo que atrapa depende de las ganas que tenga ese gas de irse, y el manómetro no las mide.',
      sobran: [S('H', 6, 'm', 'Altura de la columna', 'regla', 'la escala lateral'), S('T_a', 288, 'K', 'Temperatura del agua de red', 'termometro', 'el grifo')],
      desenlace: fin('la válvula del agua', 'Llega poca agua: por arriba se escapa el gas que querías atrapar y salta el detector.', 'Cae tanta agua que la columna se inunda y gorgotea.', 'Por arriba sale limpio y abajo el agua corre llena de burbujas finas.') }),
    pasos: {
      fp: ['Si este gas estuviera solo a esa presión, ¿con cuánto empujaría?', 'La presión total, rebajada por lo que se atraen entre ellos.', 'Primero sin compañía. Ojo: solo, pero igual de apretado que la mezcla.'],
      pi: ['¿Y si fuera un gas perfecto dentro de la mezcla?', 'Su parte de la presión.', 'Es la vara de medir. Todo lo que se aparte de aquí es culpa de que no es perfecto.'],
      fi: ['¿Qué ganas de irse le quedan de verdad?', 'Las que tendría solo, por la parte que ocupa.', 'Los vecinos le dan igual, así que solo cuenta que es una parte. 3 de cada 10 moléculas, 3 décimas partes de las ganas.'],
      dmu: ['¿Cuánto ha bajado su nivel por estar mezclado?', 'La energía térmica de un mol por el logaritmo de su parte.', 'Aquí da igual que se atraigan: estaban igual de apretados antes y después. Solo cuenta estar diluido.'],
    },
  },
  'mezcla-distinta-temperatura': {
    sit: { n_A: ['balanza', 'el lado caliente'], n_B: ['balanza', 'el lado frío'], T_A: ['termometro', 'el lado caliente'], T_B: ['termometro', 'el lado frío'], p_1: ['manometro', 'los dos lados: marcan lo mismo'], [L`\tilde c_{v,A}`]: ['botella', 'la etiqueta del gas caliente'], [L`\tilde c_{v,B}`]: ['botella', 'la etiqueta del gas frío'], b_B: ['botella', 'la letra pequeña del gas frío'] },
    vivo: () => ({ historia: 'Un depósito envuelto en espuma con una pared en medio: a un lado gas caliente, al otro gas frío y distinto. Se quita la pared. La alarma tiene que sonar cuando todo se quede quieto, ni antes ni después.',
      sobran: [S('e', 80, 'mm', 'Grosor de la espuma', 'regla', 'el aislante'), S('T_{ext}', 287, 'K', 'Temperatura del almacén', 'termometro', 'la columna del almacén')],
      desenlace: fin('la aguja de la alarma', 'La alarma salta nada más abrir y no hay quien la calle.', 'La aguja se queda esperando una temperatura que no llega nunca.', 'Las agujas bailan, se acercan, se paran. Suena una campanada.') }),
    pasos: {
      T: ['¿A qué temperatura se quedan?', 'Lo que pierde el caliente es lo que gana el frío.', 'No entra ni sale nada: la energía cambia de manos y punto. Si los dos pesan igual, la media; si uno pesa más, tira hacia él.'],
      dUA: ['¿Cuánta energía suelta el caliente?', 'Sus moles, por lo que cuesta un grado, por los grados que baja.', 'Las paredes no se mueven, nadie hace trabajo: todo es calentar y enfriar. El otro coge exactamente lo mismo.'],
      p2: ['¿Dónde se queda el manómetro?', 'Los moles de los dos a la temperatura nueva, en el sitio que tenían entre ambos.', 'Uno se enfría y encoge, el otro se calienta y empuja. Se compensa casi todo. Lo que ocupan las propias moléculas de B estaba antes y sigue después.'],
      SA: ['¿Cuánto se ha desordenado el caliente?', 'Lo que pierde por enfriarse, más lo que gana por quedarse con solo un trozo de la presión.', 'Le pasan dos cosas opuestas: se enfría (orden) y se desparrama por todo el depósito (desorden). Gana lo segundo casi siempre.'],
      SB: ['¿Y el frío?', 'Lo mismo, pero a él las dos cosas le suman.', 'Se calienta y además se desparrama.'],
      S: ['¿Cuánto desorden se ha creado de la nada?', 'Lo de uno más lo del otro.', 'Aislado del todo, este número es irreversible en estado puro. Mira qué poco pone la temperatura y cuánto la mezcla.'],
    },
  },
  'presiones-distintas': {
    sit: { V_A: ['regla', 'la cámara apretada'], p_A: ['manometro', 'la cámara apretada'], V_B: ['regla', 'la cámara floja'], p_B: ['manometro', 'la cámara floja'], T: ['termometro', 'la carcasa'] },
    vivo: () => ({ historia: 'Dos cámaras con un tabique de vidrio, y el gas de un lado mucho más apretado que el del otro. Antes de romperlo hay que poner un disco de seguridad que aguante lo que venga, pero no más.',
      sobran: [S('e', 6, 'mm', 'Grosor del vidrio', 'regla', 'el tabique'), S('m_t', 210, 'kg', 'Masa del conjunto', 'balanza', 'los apoyos')],
      desenlace: fin('el disco de seguridad', 'Rompes el vidrio y el disco revienta con un estampido. Todo el gas al techo.', 'El disco aguantaría un tanque. El visor, no: aparece una grieta.', 'El vidrio cae, la aguja da un latigazo y se posa. El disco se abomba un milímetro.') }),
    pasos: {
      nA: ['¿Cuánto gas hay en el lado apretado?', 'Lo apretado que está por el sitio que ocupa, entre la energía térmica de un mol.', 'La cantidad no cambia al romper el vidrio. Es a lo que te agarras.'],
      p2: ['¿Dónde se parará la aguja?', 'La media de las dos presiones, pesada por el tamaño de cada cámara.', 'Una cámara de un litro a 2 no puede contra una de tres litros a 1: queda más cerca de la grande.'],
      ppA: ['De esa presión, ¿cuánta pone el gas del lado apretado?', 'La suya de antes, repartida ahora en todo el sitio.', 'Él se estira hasta llenarlo todo sin mirar al otro. Un gas a 2 bar que pasa a ocupar cuatro veces más se queda en medio bar.'],
      SA: ['¿Cuánto se desordena al estirarse?', 'Sus moles por el logaritmo de cuántas veces más sitio tiene.', 'La fórmula rápida de mezclar da por hecho que los dos estaban igual de apretados. Aquí no, así que se mira cuánto se estira cada uno.'],
      S: ['¿Y los dos?', 'Cada gas con su estirón, sumados.', 'Una parte es mezclarse y otra igualar presiones. Las dos irreversibles, las dos ruidosas.'],
    },
  },
  'mezcla-regular': {
    sit: { n: ['balanza', 'el vaso'], [L`\Omega`]: ['botella', 'la ficha de la pareja de líquidos'], T: ['termometro', 'la camisa de agua'], x_a: ['caudalimetro', 'la línea de a, frente al total'] },
    vivo: () => ({ historia: 'Dos líquidos con sus manías, un vaso y una camisa de agua alrededor para que la temperatura no se mueva. Hay que saber si se van a mezclar solos y cuánto calor va a pedir o soltar la camisa.',
      sobran: [S('p', 1, 'bar', 'Presión', 'manometro', 'la tapa'), S(L`\rho`, 812, 'kg/m³', 'Densidad del líquido a', 'botella', 'la etiqueta de a')],
      desenlace: fin('la rueda del agua de la camisa', 'La camisa no da abasto: el termómetro se escapa y el vaso se enturbia.', 'La camisa se pasa de frenada y la temperatura rebota.', 'Las dos capas se deshacen en hilos y el líquido queda transparente.') }),
    pasos: {
      H: ['¿Cuánto calor pide juntarlos?', 'Los moles, por lo mal que se llevan, por la probabilidad de que se toquen.', 'El roce solo existe entre distintos. Si casi todo es de uno, casi no hay encuentros; a medias es cuando más hay.'],
      S: ['¿Cuánto se revuelven?', 'Cada parte por su logaritmo, sumadas, por los moles y cambiado el signo.', 'Se lleven como se lleven, al mezclarse ganan maneras de estar. Eso se cuenta igual que siempre.'],
      G: ['¿Se mezclan solos?', 'Lo que cuesta el roce menos lo que regala el revoltijo.', 'Dos fuerzas tirando. Si sale negativo, gana el revoltijo y se mezclan, aunque se enfríen por el camino.'],
      mu: ['¿Cuánto ha bajado el nivel de a?', 'El roce con los que no son a, más lo que baja por diluirse.', 'Prueba con el vaso lleno solo de a: ni roce ni dilución, tiene que dar cero. Si no da cero, no te fíes.'],
    },
  },
  kay: {
    sit: { x_A: ['botella', 'el analizador de la tubería'], 'T_{c,A}': ['botella', 'la ficha del primer gas'], 'p_{c,A}': ['botella', 'la ficha del primer gas'], 'T_{c,B}': ['botella', 'la ficha del segundo gas'], 'p_{c,B}': ['botella', 'la ficha del segundo gas'], T: ['termometro', 'la tubería'], p: ['manometro', 'la tubería'], Z: ['placa', 'la gráfica pegada en la caseta'] },
    vivo: () => ({ historia: 'Una estación de gas que factura por moles pero solo sabe contar metros cúbicos. La mezcla cambia cada día y el contador lleva una semana regalando gas.',
      sobran: [S('D', 0.5, 'm', 'Diámetro de la tubería', 'regla', 'la brida'), S('T_{suelo}', 285, 'K', 'Temperatura del suelo', 'termometro', 'la zanja')],
      desenlace: fin('la rueda del contador', 'El contador corre de más: el cliente llama antes de comer.', 'Cuenta de menos y la caldera del final se queda sin llama.', 'Los números de la caseta y los del otro extremo giran a la vez.') }),
    pasos: {
      Tc: ['Si la mezcla fuera un solo gas, ¿cuál sería su temperatura crítica?', 'La de cada uno, por su parte, sumadas.', 'Te inventas un gas a medio camino. No existe, pero se comporta bastante parecido.'],
      pc: ['¿Y su presión crítica?', 'La misma media, con las presiones.', 'Con los dos números tienes el carné de identidad del gas inventado.'],
      Tr: ['¿Cuánto de caliente está para lo que es él?', 'La temperatura del tubo entre su crítica.', '300 K es mucho para el metano y nada para el agua. Los gases se parecen cuando los mides con su propia vara.'],
      pr: ['¿Y de apretado?', 'La presión del tubo entre su crítica.', 'La misma idea. Cerca de 1 ya no hay manera de tratarlo como ideal.'],
      v: ['¿Cuánto ocupa entonces cada kmol?', 'Lo que ocuparía un gas perfecto, corregido por lo que dice la gráfica.', 'La gráfica dice cuánto encoge. Si marca 0,8, ocupa cuatro quintas partes de lo que dice la regla sencilla.'],
    },
  },
  'zm-amagat': {
    sit: { x_A: ['botella', 'la etiqueta de la bombona'], T: ['termometro', 'el cilindro'], p: ['manometro', 'el cilindro'], 'T_{c,A}': ['botella', 'la ficha del primer gas'], 'p_{c,A}': ['botella', 'la ficha del primer gas'], 'T_{c,B}': ['botella', 'la ficha del segundo gas'], 'p_{c,B}': ['botella', 'la ficha del segundo gas'] },
    vivo: () => ({ historia: 'Un cilindro con un kmol de dos gases que no se molestan entre ellos, pero que tampoco son perfectos. Hay que dejar el pistón donde quepan exactamente a esa presión.',
      sobran: [S('D', 0.6, 'm', 'Diámetro del cilindro', 'regla', 'la culata'), S('m_p', 48, 'kg', 'Masa del pistón', 'balanza', 'el banco')],
      desenlace: fin('la altura del pistón', 'Demasiado abajo: la aguja se sale de la escala y la válvula escupe.', 'Demasiado arriba: la aguja se desinfla y el pistón traquetea.', 'Sueltas el freno y el pistón no se mueve ni un milímetro.') }),
    pasos: {
      ZA: ['El primer gas, solo y a esa presión, ¿ocupa lo que debería?', 'Uno, con una corrección que depende de lo cerca que está de su punto crítico.', 'Olvida al otro. Mídelo con su vara: qué parte de su temperatura y de su presión críticas tiene.'],
      ZB: ['¿Y el segundo?', 'La misma cuenta con su propia ficha.', 'A la misma temperatura, uno puede ir sobrado y el otro estar a punto de hacerse líquido. Ese se encoge más.'],
      Zm: ['¿Cuánto encogen juntos?', 'La media, según cuántas moléculas hay de cada uno.', 'Cada uno ocupa su sitio y los sitios se suman. Si la mitad encoge un 10 % y la otra mitad nada, el conjunto un 5 %.'],
      v: ['¿Dónde se queda el pistón?', 'El sitio de un gas perfecto por lo que encoge la mezcla.', 'La regla sencilla da un volumen; la mezcla de verdad pide un poco menos.'],
    },
  },
  'composicion-masica': {
    sit: { x_A: ['botella', 'el analizador de la entrada'], M_A: ['botella', 'la etiqueta del primer gas'], M_B: ['botella', 'la etiqueta del segundo gas'], m: ['balanza', 'el tanque'] },
    vivo: () => ({ historia: 'Un dosificador cuenta moléculas, el camión que trae el gas cobra por kilos y el albarán no cuadra. Hay que traducir de uno a otro antes de firmar.',
      sobran: [S('p', 6, 'bar', 'Presión del tanque', 'manometro', 'el tanque'), S('T', 290, 'K', 'Temperatura del tanque', 'termometro', 'la chapa del tanque')],
      desenlace: fin('el contador del dosificador', 'Se para antes de tiempo y el tanque queda a medias.', 'Sigue contando con el tanque ya vacío: chupa aire y tose.', 'El contador llega a cero con la última bocanada.') }),
    pasos: {
      M: ['¿Cuánto pesa un kmol de esta mezcla?', 'Lo que pesa cada gas, por su parte.', 'Coge un puñado de cien moléculas, pésalas y mira cuánto toca de media.'],
      y: ['¿Qué parte del peso pone el primero?', 'Lo suyo en ese puñado, entre lo que pesa el puñado.', 'Si es más pesado que la media, sube al pasar a kilos. Si es ligero, se hunde.'],
      R: ['¿Qué constante de gas lleva un kilo de esto?', 'La universal, repartida entre los kilos de un kmol.', 'Un kilo de gas ligero tiene más moléculas que uno pesado, y empuja más.'],
      n: ['¿Cuántos kmol hay en el tanque?', 'Los kilos entre lo que pesa un kmol.', 'Si un kmol son 29 kilos, 10 kilos son un tercio. Cuadra a ojo antes de firmar.'],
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

export default viste({ id: 'mezclas', titulo: 'Mezclas: propiedades molares parciales y fugacidad', corto: 'Mezclas', conceptos, preguntas, derivaciones, problemas });
