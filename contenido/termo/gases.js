// Gases reales: ecuaciones de estado, punto crítico, virial, Boyle, inversión y Joule-Kelvin.
import { n, nt, entre, elige } from '../../nucleo/util.js';

const T = String.raw;
const d = (y, x, z) => T`\left(\frac{\partial ${y}}{\partial ${x}}\right)_{${z}}`;
const d2 = (y, x, z) => T`\left(\frac{\partial^2 ${y}}{\partial ${x}^2}\right)_{${z}}`;
const vT = d('v', 'T', 'p'), pT = d('p', 'T', 'v'), pv = d('p', 'v', 'T'), vp = d('v', 'p', 'T'), ZT = d('Z', 'T', 'p'), pvv = d2('p', 'v', 'T');
const F = (tex, nombre, modo, cuando) => ({ tex, nombre, modo, cuando });
const Q = (id, concepto, nivel, enunciado, opciones, porque) => ({ id, concepto, nivel, enunciado, opciones, correcta: 0, porque });
const P = (idea, objetivo, tex, porque, ...f) => ({ idea, objetivo, tex, porque, falsos: f.map(([tex, error]) => ({ tex, error })) });
const D = (id, concepto, nivel, titulo, origen, pide, cierre, ...pasos) => ({ id, concepto, titulo, nivel, pide, origen, pasos, cierre });

const conceptos = [
  {
    id: 'idealidad', titulo: 'Dónde vale el gas ideal y dónde no',
    idea: 'El gas ideal supone moléculas sin tamaño y sin fuerzas entre ellas. Al comprimir o enfriar fallan las dos cosas, y tiran en sentidos opuestos.',
    teoria: [
      T`Una sustancia pura en una sola fase queda fijada con dos variables independientes. Por eso basta **una** relación $f(p,v,T)=0$, la ecuación térmica de estado, para conocer $p$, $v$ y $T$. No basta para la energía: hace falta además un calor específico.`,
      T`En el diagrama $p$-$v$ hay una campana. Dentro conviven líquido y vapor y las isotermas son horizontales, porque durante el cambio de fase $p$ y $T$ no son independientes. La cima de la campana es el **punto crítico** $(T_c,p_c,v_c)$. Por encima de $T_c$ ninguna compresión licua el gas: la isoterma ya no corta la campana.`,
      T`La **atracción** entre moléculas las frena antes de golpear la pared: baja la presión a $T$ y $v$ dados o, a $T$ y $p$ dados, encoge el volumen. El **tamaño** les quita sitio para moverse y hace lo contrario.`,
      T`Las dos correcciones se apagan cuando las moléculas están muy lejos, es decir, cuando $v\to\infty$ o, a $T$ fija, cuando $p\to0$. A presión alta el gas ideal falla; también falla cerca de la saturación y, sobre todo, cerca del punto crítico. Calentar a presión fija acerca al ideal.`,
      T`Todo el tema mide la misma desviación con herramientas distintas: el factor $Z$, los coeficientes del virial, la temperatura de Boyle y el efecto Joule-Kelvin.`,
    ],
    formulas: [F(T`f(p,v,T)=0`, 'Ecuación térmica de estado', 'memoriza', 'Sustancia pura en una fase: dos variables fijan la tercera'), F(T`\lim_{v\to\infty}\frac{pv}{RT}=1`, 'Límite de gas ideal', 'memoriza', 'Comprobación de cinco segundos de cualquier ecuación de estado')],
    trampa: 'Decir que un gas falla a alta temperatura. Es al revés: con p fija, calentar separa las moléculas y además hace que la atracción pese menos frente a la agitación.',
  },
  {
    id: 'ecuaciones', titulo: 'Ecuaciones de estado: tamaño y atracción',
    idea: 'Todas se leen en dos trozos: un RT/(v−b) que sube la presión por el tamaño y un término con a que la baja por la atracción.',
    teoria: [
      T`En $\frac{RT}{v-b}$ el **covolumen** $b$ es el sitio que las moléculas no dejan usar. El volumen libre es $v-b$, así que siempre $v>b$.`,
      T`El término con $a$ y signo menos es la atracción. En **van der Waals** vale $a/v^2$: una densidad por las moléculas que llegan a la pared y otra por las que tiran de ellas hacia dentro. En **Berthelot** es $\frac{a}{Tv^2}$ y en **Clausius** $\frac{a}{T(v+c)^2}$: la atracción pesa menos en caliente. En **Redlich-Kwong** es $\frac{a}{\sqrt T\,v(v+b)}$.`,
      T`La versión simplificada de **Soave** es $p=\frac{RT}{v-b}-\frac{a}{v(v-b)}$. La de **Dieterici** no resta: multiplica, $p=\frac{RT}{v-b}\,e^{-a/(RTv)}$. Al desarrollar la exponencial aparece la misma resta.`,
      T`Otras formas que han salido: **Barsuk**, un Redlich-Kwong con $a(T)=c+d\left(\frac{T_c}{T}-1\right)$; **Beattie-Bridgeman**, que ya es un polinomio en $1/v$; y **Callendar**, $p(v-b)=RT-\frac{ap}{T^\lambda}$, lineal en $p$.`,
      T`No hace falta saberlas de memoria: el enunciado las da. La única que se ha pedido solo por su nombre es van der Waals. Lo que se repite es la receta: derivar dos veces, desarrollar en serie, anular $B$, estudiar el signo de $\mu_{JK}$.`,
    ],
    formulas: [F(T`p=\frac{RT}{v-b}-\frac{a}{v^2}`, 'Van der Waals', 'memoriza', 'Puede aparecer solo por el nombre, como en enero de 2026'), F(T`p=\frac{RT}{v-b}-\frac{a}{Tv^2}`, 'Berthelot', 'deduce', 'El enunciado la da; es van der Waals con a/T'), F(T`p=\frac{RT}{v-b}-\frac{a}{\sqrt T\,v(v+b)}`, 'Redlich-Kwong', 'deduce', 'El enunciado la da'), F(T`p=\frac{RT}{v-b}\,e^{-a/(RTv)}`, 'Dieterici', 'deduce', 'El enunciado la da')],
    trampa: 'Copiar las unidades de a de una ecuación en otra. En van der Waals a va en Pa·m⁶/kg² (o J·m³/kg²); en Berthelot lleva un K más y en Redlich-Kwong un K elevado a 1/2.',
    ejemplo: T`Unidades en van der Waals: $a=pv^2$ da $\mathrm{Pa\cdot m^6/kg^2}$ y $b$ es un volumen específico, $\mathrm{m^3/kg}$. Entonces $a/(Rb)$ sale en kelvin, como debe ser una temperatura de Boyle.`,
  },
  {
    id: 'maxwell', titulo: 'Isotermas onduladas y regla de Maxwell',
    idea: 'Bajo la temperatura crítica la ecuación cúbica ondula. La isoterma real es un segmento horizontal que corta dos áreas iguales.',
    teoria: [
      T`Con $T<T_c$, una isoterma de van der Waals tiene un mínimo y un máximo. Entre los dos, $p$ **sube** al subir $v$: $\left(\partial p/\partial v\right)_T>0$ y por tanto $\chi_T<0$. Un material así se hincharía al apretarlo; es inestable y no existe.`,
      T`En la realidad la sustancia se separa en líquido y vapor a presión constante. La altura del segmento la fija el equilibrio de fases: a la misma $T$ y $p$, los dos potenciales de Gibbs específicos coinciden, $g_L=g_V$.`,
      T`Con $T$ constante $dg=v\,dp$. Integrar entre líquido y vapor a lo largo de la isoterma da la **regla de Maxwell**: el área del rectángulo $p_{sat}(v_V-v_L)$ es igual a $\int_L^V p\,dv$. El lóbulo que sobresale por encima del segmento compensa al que queda por debajo.`,
      T`Los tramos con $\chi_T>0$ que quedan fuera del equilibrio son **metaestables**: líquido sobrecalentado y vapor subenfriado. Pueden durar un rato si no hay núcleos donde empezar el cambio de fase.`,
      T`Con la entropía de van der Waals el calor latente sale directo: $l=T(s_V-s_L)=RT\ln\frac{v_V-b}{v_L-b}$, y se hace cero en el punto crítico, donde las dos fases se confunden.`,
    ],
    formulas: [F(T`p_{sat}(v_V-v_L)=\int_{v_L}^{v_V}p\,dv`, 'Regla de las áreas de Maxwell', 'deduce', 'Isoterma con T menor que la crítica: presión de cambio de fase')],
    trampa: 'Poner el segmento a media altura entre el mínimo y el máximo. No son iguales las alturas, son iguales las áreas, y los lóbulos no tienen la misma forma.',
    ejemplo: T`Van der Waals a $T=0{,}9\,T_c$: igualando áreas numéricamente sale $p_{sat}=0{,}647\,p_c$, con $v_L=0{,}60\,v_c$ y $v_V=2{,}35\,v_c$.`,
  },
  {
    id: 'critico', titulo: 'Punto crítico: dos derivadas nulas',
    idea: 'La isoterma crítica tiene en C una inflexión con tangente horizontal. Son dos ecuaciones; con la de estado, tres.',
    teoria: [
      T`Al subir $T$ el mínimo y el máximo de la isoterma se acercan, y a $T_c$ se funden en un punto. Ahí se anulan a la vez la primera y la segunda derivada de $p$ respecto de $v$ **a temperatura constante**.`,
      T`Orden de trabajo: despeja $p$; deriva dos veces; pasa los términos con $a$ al otro lado para tener igualdades entre positivos; divide la primera entre la segunda. Se van $R$, $T_c$ y $a$, y queda una ecuación solo para $v_c$. Luego vuelves a la primera para $T_c$ y a la de estado para $p_c$.`,
      T`En van der Waals sale $v_c=3b$, $T_c=\frac{8a}{27Rb}$, $p_c=\frac{a}{27b^2}$. En Berthelot $v_c$ es igual, pero la $T$ que acompaña a $a$ se evalúa también en $T_c$ y aparece una raíz: $T_c=\sqrt{\frac{8a}{27Rb}}$. En Dieterici $v_c=2b$, y en Clausius $v_c=3b+2c$.`,
      T`Como en C $\left(\partial p/\partial v\right)_T=0$ con valores negativos alrededor, la compresibilidad isoterma $\chi_T=-\frac1v\left(\partial v/\partial p\right)_T$ tiende a $+\infty$. También divergen $\alpha$ y $c_p$. En cambio $\beta=\frac1p\left(\partial p/\partial T\right)_v$ sigue finita.`,
      T`Sobre la compresibilidad adiabática reversible, $\chi_s=\chi_T/\gamma$: la respuesta de la hoja oficial de 2025 es infinito, y vale si $\gamma$ se mantiene finita. Pero $\gamma=c_p/c_v$ crece igual que $\chi_T$; si $c_v$ es finito, el cociente queda finito, $\chi_s=\frac{c_v}{Tv\left(\partial p/\partial T\right)_v^2}$. Escribe $\chi_T\to\infty$ y añade la hipótesis.`,
    ],
    formulas: [F(T`${pv}\Big|_c=0,\qquad ${pvv}\Big|_c=0`, 'Condiciones del punto crítico', 'memoriza', 'Piden constantes críticas, a y b en función del crítico, o ecuación reducida'), F(T`v_c=3b,\quad T_c=\frac{8a}{27Rb},\quad p_c=\frac{a}{27b^2}`, 'Críticas de van der Waals', 'deduce', 'Guárdalas como comprobación')],
    trampa: 'En Berthelot, derivar bien y luego olvidar que la atracción lleva 1/T_c. Si no te sale una raíz cuadrada en T_c, falta esa T.',
    ejemplo: T`CO₂ con $T_c=304{,}2$ K, $p_c=73{,}8$ bar y $R=188{,}9$ J/(kg K): $b=\frac{RT_c}{8p_c}=9{,}73\cdot10^{-4}$ m³/kg y $a=\frac{27R^2T_c^2}{64p_c}=188{,}8$ J m³/kg².`,
  },
  {
    id: 'inverso', titulo: 'Al revés: a, b y R en función del punto crítico',
    idea: 'El modelo tiene dos constantes propias y el punto crítico da tres datos. Sobra uno, y por eso Z_c sale fijo.',
    teoria: [
      T`De $v_c=3b$ sale $b=\frac{v_c}{3}$. De $p_c=\frac{a}{27b^2}$ sale $a=3p_cv_c^2$. Y de $T_c$ sale $R=\frac{8}{3}\frac{p_cv_c}{T_c}$: si tratas $p_c$, $v_c$ y $T_c$ como datos, hasta $R$ queda expresada con ellos.`,
      T`En Berthelot no hay que repetir la cuenta. Sus isotermas son las de van der Waals con $a/T$ en lugar de $a$; en la crítica, $\frac{a}{T_c}=3p_cv_c^2$ y $a=3p_cT_cv_c^2$.`,
      T`Consecuencia: $Z_c=\frac{p_cv_c}{RT_c}=\frac38=0{,}375$ para cualquier gas de van der Waals o Berthelot. Dieterici da $2e^{-2}=0{,}271$ y Redlich-Kwong $\frac13$. Los gases reales están entre $0{,}23$ (agua) y $0{,}31$.`,
      T`Por eso **no** puedes meter a la vez $R$ y $v_c$ medidos en las fórmulas: son incompatibles con el modelo. Si te dan $R$, $T_c$ y $p_c$, calcula el $v_c$ del modelo con $v_c=\frac{3RT_c}{8p_c}$, como en el problema del agua de 2021. Entonces $b=\frac{RT_c}{8p_c}$ y $a=\frac{27R^2T_c^2}{64p_c}$ (van der Waals).`,
    ],
    formulas: [F(T`b=\frac{v_c}{3},\quad a=3p_cv_c^2,\quad R=\frac{8p_cv_c}{3T_c}`, 'Constantes de van der Waals con el punto crítico', 'deduce', '«Halla a, b y R en función del punto crítico»'), F(T`b=\frac{RT_c}{8p_c},\quad a=\frac{27R^2T_c^2}{64p_c}`, 'Las mismas sin v_c', 'deduce', 'Te dan R, T_c y p_c de una sustancia real')],
    trampa: 'Usar el v_c medido junto con R. Para el agua el v_c real es 3,1·10⁻³ m³/kg y el del modelo 5,1·10⁻³: a saldría casi tres veces menor.',
    ejemplo: T`Agua como gas de Berthelot, $T_c=647$ K, $p_c=220{,}9$ bar, $R=461$: $v_c=5{,}063\cdot10^{-3}$, $b=1{,}688\cdot10^{-3}$ m³/kg y $a=\frac98RT_c^2v_c=1{,}10\cdot10^6$ J K m³/kg².`,
  },
  {
    id: 'reducidas', titulo: 'Variables reducidas y estados correspondientes',
    idea: 'Mide p, v y T en unidades de sus valores críticos: desaparecen a, b y R y todos los gases del mismo modelo comparten una sola ecuación.',
    teoria: [
      T`Define $p_r=\frac{p}{p_c}$, $v_r=\frac{v}{v_c}$, $T_r=\frac{T}{T_c}$, sin unidades. Sustituye $p=p_rp_c$, etc., pon $a$, $b$ y $R$ en función del punto crítico y divide todo entre $p_cv_c$.`,
      T`Van der Waals queda $\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83T_r$. Berthelot es igual con $\frac{3}{T_rv_r^2}$. Dieterici: $p_r\left(v_r-\frac12\right)=\frac12T_r\exp\left[2\left(1-\frac{1}{T_rv_r}\right)\right]$.`,
      T`**Ley de los estados correspondientes**: si dos sustancias obedecen la misma ecuación reducida y tienen iguales dos variables reducidas, también tienen igual la tercera. Es una hipótesis, no un teorema para sustancias reales: hay que enunciarla.`,
      T`Sirve para llevar datos de un gas a otro. Reduce la presión de tu gas con **sus** críticas, multiplica por la $p_c$ del otro, lee la tabla del otro, reduce esa temperatura con su $T_c$ y multiplica por la $T_c$ del tuyo.`,
      T`Comprobación gratis de cualquier ecuación reducida: debe cumplirse con $p_r=v_r=T_r=1$. La segunda, con $v_r\to\infty$: $\frac{p_rv_r}{T_r}\to\frac1{Z_c}$.`,
    ],
    formulas: [F(T`\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83T_r`, 'Van der Waals reducida', 'deduce', '«Ecuación en variables reducidas»'), F(T`T^{(1)}=T_c^{(1)}\,\frac{T^{(2)}}{T_c^{(2)}}\quad\text{a igual }p_r`, 'Traslado entre sustancias', 'deduce', 'Dos sustancias, sus puntos críticos y una tabla de solo una')],
    trampa: 'Entrar en la tabla del otro gas con la presión sin reducir. Estados correspondientes son los que tienen el mismo p_r, no la misma p.',
    ejemplo: T`N₂ (33,5 atm; 126,2 K) a 1,3 atm: $p_r=0{,}0388$. En amoniaco (111 atm) son $4{,}31$ atm, que hierven a $288{,}6$ K. Entonces $T_{N_2}=126{,}2\cdot\frac{288{,}6}{406}=89{,}7$ K.`,
  },
  {
    id: 'virial', titulo: 'Desarrollo del virial en 1/v',
    idea: 'Escribe pv como RT más correcciones en potencias de 1/v. Los coeficientes solo dependen de la temperatura.',
    teoria: [
      T`$pv=A+\frac Bv+\frac C{v^2}+\dots$ con $A=RT$ siempre, porque al diluir se recupera el gas ideal. $B$ recoge los choques entre parejas, $C$ los de tríos. A densidad baja casi toda la corrección es $B$.`,
      T`La receta: multiplica la ecuación por $v$, divide numerador y denominador entre $v$ y desarrolla cada fracción con la serie geométrica $\frac1{1-x}=1+x+x^2+\dots$, donde $x=b/v<1$. Si el denominador es $v+b$, los signos alternan: $\frac1{1+x}=1-x+x^2-\dots$`,
      T`Van der Waals: $B=RTb-a$, $C=RTb^2$, $D=RTb^3$. La atracción $a/v^2$ solo toca a $B$. Redlich-Kwong: $B=RTb-\frac a{\sqrt T}$ y $C=RTb^2+\frac{ab}{\sqrt T}$; el factor $\frac{1}{v+b}$ mete la atracción también en $C$, con signo más.`,
      T`Soave simplificada: $B=RTb-a$ y cada coeficiente siguiente es el anterior por $b$, $Bb^{k-1}$. Beattie-Bridgeman no necesita serie: ya es un polinomio y se acaba en $1/v^3$, así que $E=0$.`,
      T`Convenio: en clase $A,B,C$ son los coeficientes de $pv$. Muchos libros llaman $B$ y $C$ a los de $Z=\frac{pv}{RT}$, que son estos divididos entre $RT$; aquí llevan tilde, $\tilde B=\frac{B}{RT}$. Escribe tu convenio antes de contestar.`,
    ],
    formulas: [F(T`pv=A+\frac Bv+\frac C{v^2}+\cdots,\quad A=RT`, 'Primer desarrollo del virial', 'memoriza', '«Tres primeros coeficientes del virial»'), F(T`\frac1{1-x}=1+x+x^2+\cdots,\quad\frac1{1+x}=1-x+x^2-\cdots`, 'Series geométricas', 'memoriza', 'Es la única serie que hace falta, salvo la exponencial de Dieterici'), F(T`B=RTb-a,\quad C=RTb^2`, 'Coeficientes de van der Waals', 'deduce', 'Punto de partida de Boyle e inversión')],
    trampa: 'Olvidar los signos alternos de 1/(1+b/v). En Redlich-Kwong da un C con −ab/√T, y el correcto es +ab/√T: menos por menos.',
    ejemplo: T`N₂ de van der Waals a 300 K ($a=174{,}3$, $b=1{,}379\cdot10^{-3}$, $R=296{,}8$): $RT=89040$ J/kg y $B=122{,}8-174{,}3=-51{,}5$ J m³/kg². Negativo: a 300 K en el nitrógeno manda la atracción.`,
  },
  {
    id: 'virial-p', titulo: 'Segundo desarrollo: pasar de B a B′',
    idea: 'El desarrollo en presión es el útil para Boyle, Z y Joule-Kelvin. Se obtiene metiendo p escrita en 1/v y comparando potencias.',
    teoria: [
      T`$pv=A'+B'p+C'p^2+\dots$ describe lo mismo con otra variable. Se saca del primero: como $p=\frac Av+\frac B{v^2}+\dots$, se sustituye en la serie en $p$ y se iguala cada potencia de $1/v$.`,
      T`Orden cero: $A'=A=RT$. Orden uno: $B'A=B$, luego $B'=\frac B{RT}$. Orden dos: $B'B+C'A^2=C$, luego $C'=\frac{AC-B^2}{A^3}=\frac{RTC-B^2}{(RT)^3}$.`,
      T`El $-B^2$ es la clave de $C'$. Aparece porque $p$ no es solo $\frac Av$: su segundo término, multiplicado por $B'$, también cuenta en $1/v^2$. En van der Waals $C'=\frac{a(2RTb-a)}{(RT)^3}$, que no se anula en Boyle.`,
      T`Para el factor $Z$ divide todo entre $RT$: $Z=1+\tilde B'p+\tilde C'p^2+\dots$ con $\tilde B'=\frac{B}{(RT)^2}$. Lo pidieron así en 2020.`,
      T`Unidades: $B'$ va en m³/kg (es un volumen) y $C'$ en m³/(kg Pa). $B$ va en J·m³/kg². Si tu $B'$ sale en otra cosa, has olvidado un $RT$.`,
    ],
    formulas: [F(T`B'=\frac{B}{RT},\qquad C'=\frac{RT\,C-B^2}{(RT)^3}`, 'Paso de un desarrollo al otro', 'deduce', 'Piden el segundo desarrollo o la serie de Z en p'), F(T`v=\frac{RT}{p}+B'(T)+\cdots`, 'Volumen a baja presión', 'deduce', 'Atajo para μ y para la inversión máxima')],
    trampa: T`Escribir $C'=\frac{C}{(RT)^2}$ por analogía con $B'$. Falta restar $B^2$.`,
    ejemplo: T`N₂ de van der Waals a 300 K: $B'=\frac{-51{,}5}{89040}=-5{,}78\cdot10^{-4}$ m³/kg. A 100 bar el término lineal de $Z$ es $\frac{B'p}{RT}=-0{,}065$: $Z\approx0{,}94$.`,
  },
  {
    id: 'tabla-n', titulo: 'Tabla mental: B′ = b − a/(RTⁿ)',
    idea: 'Casi todas las ecuaciones del curso comparten la misma forma de B′. Con el exponente n sabes ya la temperatura de Boyle y la de inversión máxima.',
    teoria: [
      T`Van der Waals, Dieterici y Soave simplificada: $n=1$. Redlich-Kwong: $n=\frac32$. Berthelot y Clausius: $n=2$.`,
      T`De $B'=0$ sale $T_B=\left(\frac{a}{Rb}\right)^{1/n}$. De $T\frac{dB'}{dT}=B'$ sale $T_{i,\max}=\left(\frac{(n+1)a}{Rb}\right)^{1/n}$. El cociente es $(n+1)^{1/n}$: $2$, $1{,}84$ y $1{,}73$ para $n=1$, $\frac32$ y $2$.`,
      T`Se salen del patrón la modificación de Barsuk (su $a(T)$ tiene dos términos) y Beattie-Bridgeman con $c\neq0$. Callendar cumple $B'=b-\frac{a}{T^\lambda}$, sin $R$.`,
      T`Dieterici llega ahí por la exponencial. Con $x=\frac{a}{RTv}$ se usa $e^{-x}=1-x+\frac{x^2}2-\dots$ y se multiplica por la serie geométrica. En $\frac1v$ queda $RTb-a$; en $\frac1{v^2}$ hay **tres** productos: $C=RTb^2-ab+\frac{a^2}{2RT}$.`,
      T`Úsalo para comprobar, no para sustituir la deducción: en el examen puntúan los pasos.`,
    ],
    formulas: [F(T`B'=b-\frac{a}{RT^n}`, 'Forma común del segundo coeficiente', 'deduce', 'Comprobar en segundos lo que has deducido'), F(T`T_B=\left(\frac{a}{Rb}\right)^{1/n},\quad T_{i,\max}=\left(\frac{(n+1)a}{Rb}\right)^{1/n}`, 'Las dos temperaturas a partir de n', 'deduce', 'Verificar T de Boyle e inversión máxima')],
    trampa: 'En Dieterici, cortar la exponencial en 1 − x y dar C = RTb² − ab. Falta el x²/2, que también es de orden 1/v².',
  },
  {
    id: 'boyle', titulo: 'Diagrama de Amagat y temperatura de Boyle',
    idea: 'A la temperatura de Boyle la curva de pv frente a p arranca horizontal: tamaño y atracción se compensan a baja presión.',
    teoria: [
      T`El **diagrama de Amagat** pinta $pv$ frente a $p$. Un gas ideal da rectas horizontales a altura $RT$. Un gas real a temperatura moderada empieza bajando (manda la atracción), toca un mínimo y luego sube (manda el tamaño).`,
      T`La pendiente en el eje es $\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_T=B'$. Al calentar, $B'$ pasa de negativa a positiva y el mínimo se acerca al eje. La temperatura en la que la pendiente inicial es cero es la **temperatura de Boyle**: $B'(T_B)=0$, o lo que es igual, $B(T_B)=0$.`,
      T`Por encima de $T_B$ no hay mínimo: la curva solo sube.`,
      T`Van der Waals: $T_B=\frac{a}{Rb}=\frac{27}8T_c=3{,}375\,T_c$. Berthelot: $T_B=\sqrt{\frac a{Rb}}=\sqrt{\frac{27}8}\,T_c=1{,}84\,T_c$. Redlich-Kwong: $T_B=\left(\frac a{Rb}\right)^{2/3}=2{,}90\,T_c$.`,
      T`A $T_B$ el gas **no** es ideal. Se parece en un intervalo de presiones bajas porque la primera corrección se anula, pero $C'\neq0$ y $\mu_{JK}\neq0$. La excepción es la Soave simplificada, en la que a $T_B$ se anulan todos los coeficientes; aun así su $\mu_{JK}$ no es cero.`,
    ],
    formulas: [F(T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_{T_B}=0\iff B(T_B)=0`, 'Condición de Boyle', 'memoriza', 'Mencionan el punto de Boyle o que el gas se parece al ideal a baja presión'), F(T`T_B=\frac{a}{Rb}=\frac{27}{8}T_c`, 'Boyle de van der Waals', 'deduce', 'Solo van der Waals (la primera igualdad, también Dieterici y Soave)')],
    trampa: 'Definir la temperatura de Boyle como «donde el gas es ideal». Solo se anula la pendiente de pv en p = 0.',
    ejemplo: T`N₂ como van der Waals, $T_c=126{,}2$ K: $T_B=3{,}375\cdot126{,}2=426$ K. El medido ronda 327 K: el modelo acierta la idea, no el número.`,
  },
  {
    id: 'amagat', titulo: 'Temperatura de Amagat y lugar de los mínimos',
    idea: 'Es la temperatura a la que se anula C′. En van der Waals vale justo la mitad que la de Boyle.',
    teoria: [
      T`Con $pv\approx RT+B'p+C'p^2$, el mínimo de la isoterma de Amagat está en $p_{\min}=-\frac{B'}{2C'}$. Con $B'<0$ hace falta $C'>0$ para que exista. Es una buena estimación solo si $p_{\min}$ es pequeña, es decir, cerca de $T_B$.`,
      T`La **temperatura de Amagat** $T_A$ se define en los exámenes como aquella a la que $C'(T_A)=0$. Al acercarse a ella el mínimo que predice la parábola se va lejos del eje.`,
      T`Van der Waals: $RTC-B^2=a(2RTb-a)$, así que $T_A=\frac{a}{2Rb}=\frac{T_B}2$. El truco es no olvidar el $-B^2$: con $C'=\frac C{(RT)^2}$ no habría ninguna temperatura que lo anulase.`,
      T`En van der Waals el mínimo exacto también sale a mano. Derivando $pv=\frac{RT}{1-b/v}-\frac av$ respecto de $\frac1v$ queda $\left(1-\frac bv\right)^2=\frac{RTb}a=\frac T{T_B}$: al llegar a $T_B$ el mínimo se va a $v\to\infty$, o sea, a $p=0$.`,
    ],
    formulas: [F(T`C'(T_A)=0\Rightarrow T_A=\frac{a}{2Rb}=\frac{T_B}{2}`, 'Temperatura de Amagat (van der Waals)', 'deduce', 'El enunciado define T_A; tu trabajo es sacar bien C′'), F(T`p_{\min}\approx-\frac{B'}{2C'}`, 'Posición del mínimo a baja presión', 'deduce', 'Dónde toca fondo la isoterma de Amagat')],
    trampa: 'Anular C en vez de C′. En van der Waals C = RTb² nunca se anula; si tu condición no tiene solución, has cogido el coeficiente equivocado.',
  },
  {
    id: 'compresibilidad', titulo: 'Factor de compresibilidad Z',
    idea: 'Z compara el volumen real con el que tendría el gas ideal a la misma p y T. Un solo número resume la desviación.',
    teoria: [
      T`$Z=\frac{pv}{RT}=\frac{v}{v_{ideal}}$. Con $Z<1$ el gas ocupa menos que el ideal: manda la atracción. Con $Z>1$ manda el tamaño. Todos los gases tienden a $Z=1$ cuando $p\to0$.`,
      T`En variables reducidas $Z=Z_c\frac{p_rv_r}{T_r}$. Si $Z_c$ es parecido en muchos gases, $Z$ depende casi solo de $p_r$ y $T_r$, y basta un **diagrama generalizado**. Se entra con $p_r$ y $T_r$, no con $p_c$ y $T_c$ (fue un verdadero o falso en 2020).`,
      T`El peor sitio es cerca del punto crítico: con $T_r\approx1$ y $p_r\approx1$, $Z$ baja a $0{,}2$ o $0{,}3$. El aire del laboratorio está en $p_r=0{,}027$, $T_r=2{,}24$: $Z=0{,}9997$.`,
      T`Las tres derivadas de $\ln Z$ dan los tres coeficientes térmicos menos su valor ideal: $\alpha-\frac1T$, $\frac1p-\chi_T$ y $\beta-\frac1T$. Salen de $\ln Z=\ln p+\ln v-\ln R-\ln T$ y valen cero en un gas ideal.`,
      T`Para usar $Z$ en un problema: reduce, lee o calcula $Z$ y haz $v=\frac{ZRT}p$ o $m=\frac{pV}{ZRT}$. Mira si la $R$ es por mol o por kilo.`,
    ],
    formulas: [F(T`Z=\frac{pv}{RT}=Z_c\,\frac{p_rv_r}{T_r}`, 'Factor de compresibilidad', 'memoriza', 'Volumen o masa de un gas real; diagrama generalizado'), F(T`\left(\frac{\partial\ln Z}{\partial T}\right)_p=\alpha-\frac1T,\quad\left(\frac{\partial\ln Z}{\partial p}\right)_T=\frac1p-\chi_T,\quad\left(\frac{\partial\ln Z}{\partial T}\right)_v=\beta-\frac1T`, 'Derivadas de Z', 'deduce', 'Relacionar Z con α, χ y β')],
    trampa: 'Confundir el factor de compresibilidad Z (sin unidades) con la compresibilidad isoterma χ_T, que va en 1/Pa.',
    ejemplo: T`CO₂ a 320 K con $v=0{,}01$ m³/kg y van der Waals: $p=\frac{188{,}9\cdot320}{0{,}009027}-\frac{188{,}8}{10^{-4}}=48{,}1$ bar. El ideal da $60{,}4$ bar, así que $Z=0{,}795$.`,
  },
  {
    id: 'joule-kelvin', titulo: 'Efecto Joule-Kelvin: la válvula',
    idea: 'Una válvula adiabática conserva la entalpía. Un gas real puede salir más frío o más caliente, y μ dice cuánto por cada pascal.',
    teoria: [
      T`Un gas atraviesa un tapón poroso o una válvula sin calor ni trabajo en eje. El balance de flujo da $h_1=h_2$ si se desprecian las energías cinética y potencial. No se conserva $u$: el gas entra empujado con $p_1v_1$ y sale empujando con $p_2v_2$.`,
      T`El **coeficiente de Joule-Kelvin** es $\mu_{JK}=\left(\frac{\partial T}{\partial p}\right)_h$. En una expansión $dp<0$: si $\mu>0$, $T$ baja; si $\mu<0$, el gas se calienta.`,
      T`Se deduce de $dh=T\,ds+v\,dp$ con $T\,ds=c_p\,dT-T\left(\frac{\partial v}{\partial T}\right)_pdp$ (relación de Maxwell). Queda $dh=c_p\,dT+\left[v-T\left(\frac{\partial v}{\partial T}\right)_p\right]dp$ y, con $dh=0$, la fórmula.`,
      T`En un gas ideal $T\left(\frac{\partial v}{\partial T}\right)_p=v$ y $\mu=0$: por eso el aire de los problemas de flujo no cambia de $T$ en una válvula.`,
      T`Con $p(v-b)=RT$, un gas con tamaño y sin atracción, $\mu=-\frac b{c_p}$: siempre se calienta. La atracción enfría, porque separar moléculas que se atraen cuesta energía cinética. El tamaño calienta.`,
      T`El proceso es irreversible aunque sea isentálpico: $ds=-\frac vT\,dp>0$ con $h$ constante.`,
    ],
    formulas: [F(T`\mu_{JK}=\left(\frac{\partial T}{\partial p}\right)_h=\frac1{c_p}\left[T${vT}-v\right]=\frac{v}{c_p}(T\alpha-1)`, 'Coeficiente de Joule-Kelvin', 'memoriza', 'Estrangulamiento de un gas real. Hay que saber deducirla'), F(T`dh=c_p\,dT+\left[v-T${vT}\right]dp`, 'Entalpía de un gas real', 'deduce', 'Punto de partida de cualquier válvula')],
    trampa: 'Leer μ > 0 como «se calienta». El signo de ΔT es el de μ·Δp, y en una válvula Δp es negativo.',
    ejemplo: T`Gas con $p(v-b)=RT$: $T\left(\frac{\partial v}{\partial T}\right)_p=\frac{RT}p=v-b$. El corchete vale $-b$ y $\mu=-\frac b{c_p}<0$.`,
  },
  {
    id: 'inversion', titulo: 'Temperatura de inversión',
    idea: 'Es la temperatura en la que μ = 0. A un lado la válvula enfría y al otro calienta.',
    teoria: [
      T`Anular $\mu_{JK}$ equivale a $T\left(\frac{\partial v}{\partial T}\right)_p=v$, o a $\alpha=\frac1T$. Hay una temperatura de inversión para cada $v$ (o cada $p$). Si te dan $\alpha$, el problema dura una línea.`,
      T`Con una ecuación $p(T,v)$ despejar $v$ es inviable. La regla cíclica da $\left(\frac{\partial v}{\partial T}\right)_p=-\frac{(\partial p/\partial T)_v}{(\partial p/\partial v)_T}$, y la condición se convierte en $T\left(\frac{\partial p}{\partial T}\right)_v+v\left(\frac{\partial p}{\partial v}\right)_T=0$. Solo derivas $p$.`,
      T`Van der Waals: $T_i=\frac{2a}{Rb}\left(1-\frac bv\right)^2$. Berthelot: $T_i=\sqrt{\frac{3a}{Rb}}\left(1-\frac bv\right)$. Dieterici: $T_i=\frac{2a}{Rb}\left(1-\frac bv\right)$. Soave: $T_i=\frac{2a}{Rb}-\frac a{Rv}$.`,
      T`Todas crecen con $v$: la **máxima temperatura de inversión** está en $v\to\infty$, es decir, en $p\to0$. Por encima de ella ninguna expansión enfría.`,
      T`Consecuencia práctica: el nitrógeno a 300 K está por debajo de su máxima y se enfría en una válvula; el hidrógeno y el helio están por encima y se calientan. Para licuar hidrógeno hay que preenfriarlo.`,
      T`En la curva de inversión $\mu=0$ solo en ese punto: con una caída grande de presión el gas puede cruzarla, y entonces hay que igualar entalpías.`,
    ],
    formulas: [F(T`T${pT}+v${pv}=0`, 'Condición de inversión con p(T,v)', 'deduce', 'La ecuación de estado no deja despejar v'), F(T`\alpha(T_i)=\frac1{T_i}`, 'Condición de inversión con α', 'memoriza', 'Te dan el coeficiente de dilatación, como en enero de 2026'), F(T`T_i=\frac{2a}{Rb}\left(1-\frac bv\right)^2`, 'Inversión de van der Waals', 'deduce', 'Curva de inversión con v como parámetro')],
    trampa: 'Confundir Boyle con inversión. Boyle: pendiente de pv nula a T constante. Inversión: T no cambia a h constante. En van der Waals una es el doble de la otra.',
    ejemplo: T`Con van der Waals, $T_{i,\max}=6{,}75\,T_c$: N₂, $852$ K; H₂ ($T_c=33$ K), $223$ K. A 300 K el nitrógeno se enfría y el hidrógeno se calienta.`,
  },
  {
    id: 'inversion-max', titulo: 'Atajo para la máxima inversión: la tangente a B′',
    idea: 'A presión muy baja basta v = RT/p + B′. La inversión máxima es donde una recta desde el origen es tangente a la curva B′(T).',
    teoria: [
      T`Con dos términos del virial, $v=\frac{RT}p+B'(T)$. Al hacer $T\left(\frac{\partial v}{\partial T}\right)_p-v$ los $\frac{RT}p$ se cancelan y queda $\lim_{p\to0}\mu_{JK}=\frac1{c_p}\left(T\frac{dB'}{dT}-B'\right)$.`,
      T`La condición $T\frac{dB'}{dT}=B'$ se escribe también $\frac{d}{dT}\left(\frac{B'}T\right)=0$, la «expresión alternativa» de las transparencias.`,
      T`En el dibujo de $B'$ frente a $T$: Boyle es donde la curva corta el eje; la inversión máxima, donde la recta desde el origen toca la curva. Como en $T_B$ la curva todavía sube con $B'=0$, allí $\mu>0$, y la inversión máxima queda siempre a la derecha: $T_{i,\max}>T_B$.`,
      T`Van der Waals: $c_p\mu=\frac{2a}{RT}-b$ y $T_{i,\max}=\frac{2a}{Rb}=2T_B=\frac{27}4T_c$. Redlich-Kwong: $c_p\mu=\frac{5a}{2RT^{3/2}}-b$ y $T_{i,\max}=\left(\frac{5a}{2Rb}\right)^{2/3}$. Berthelot: $\frac{3a}{RT^2}-b$ y $T_{i,\max}=\sqrt3\,T_B$.`,
      T`El atajo solo da la máxima, no la curva entera: vale en $p\to0$.`,
    ],
    formulas: [F(T`T\frac{dB'}{dT}=B'\iff\frac{d}{dT}\left(\frac{B'}{T}\right)=0`, 'Máxima temperatura de inversión', 'deduce', 'Ya tienes B′ y solo piden la máxima'), F(T`\lim_{p\to0}\mu_{JK}=\frac1{c_p}\left(T\frac{dB'}{dT}-B'\right)`, 'Joule-Kelvin a baja presión', 'deduce', 'Estimar cuánto enfría una válvula con a y b')],
    trampa: 'Poner B′ = 0 para la inversión. Eso es Boyle; en la inversión hay que comparar B′ con T·dB′/dT.',
  },
  {
    id: 'curva-inversion', titulo: 'La curva de inversión completa',
    idea: 'Para cada presión hay dos temperaturas de inversión. Entre ellas el gas se enfría; por encima de 9 p_c no se enfría nunca.',
    teoria: [
      T`En reducidas, con $v_r$ como parámetro, van der Waals da $T_r=\frac34\left(\frac{3v_r-1}{v_r}\right)^2$ y $p_r=\frac{9(2v_r-1)}{v_r^2}$.`,
      T`Recorrido: con $v_r\to\infty$, $p_r\to0$ y $T_r\to6{,}75$ (rama alta). Al bajar $v_r$ la presión sube hasta un máximo en $v_r=1$: $p_r=9$, $T_r=3$. Después vuelve a caer hasta $p_r=0$ en $v_r=\frac12$, con $T_r=0{,}75$ (rama baja, ya en zona de líquido).`,
      T`Dada una presión, $p_rv_r^2-18v_r+9=0$ tiene dos raíces: una temperatura de inversión alta (volumen grande) y otra baja. Entre las dos $\mu>0$ y la válvula enfría; fuera, calienta.`,
      T`En un diagrama $T$-$p$, cada línea de $h$ constante tiene su máximo justo sobre la curva de inversión: a su izquierda (presiones menores) expandir enfría.`,
      T`Por eso no conviene empezar a presión excesiva: el primer tramo de la expansión, a la derecha de la curva, calienta. Lo óptimo para una $T_1$ dada es partir de la propia curva.`,
    ],
    formulas: [F(T`T_r=\frac34\left(\frac{3v_r-1}{v_r}\right)^2,\qquad p_r=\frac{9(2v_r-1)}{v_r^2}`, 'Curva de inversión de van der Waals', 'deduce', 'Piden T de inversión a una p dada o la presión máxima de inversión'), F(T`p_{r,\max}=9,\quad T_r=3,\quad v_r=1`, 'Presión máxima de inversión', 'deduce', 'Por encima de ella μ es siempre negativo')],
    trampa: 'Dar una sola temperatura de inversión para una presión. La ecuación en v_r es de segundo grado y las dos raíces valen.',
  },
  {
    id: 'jk-z', titulo: 'Joule-Kelvin con Z y caídas finitas',
    idea: 'μ es proporcional a cómo cambia Z con la temperatura. Para una caída de presión finita se integra.',
    teoria: [
      T`Con $v=\frac{ZRT}p$, $T\left(\frac{\partial v}{\partial T}\right)_p=\frac{ZRT}p+\frac{RT^2}p\left(\frac{\partial Z}{\partial T}\right)_p$. Al restar $v$ queda $\mu_{JK}=\frac{RT^2}{pc_p}\left(\frac{\partial Z}{\partial T}\right)_p$: la desviación del gas ideal se ve de un vistazo.`,
      T`Lo que cuenta no es que $Z$ valga 1, sino que no cambie con $T$ a $p$ constante. En el diagrama generalizado, $\mu>0$ donde al calentar sube $Z$, y la inversión está donde las curvas de $T_r$ vecinas se cruzan.`,
      T`Para una caída finita, $T_2-T_1=\int_{p_1}^{p_2}\mu_{JK}\,dp$. Si $\mu$ casi no cambia, $\Delta T\approx\mu\,\Delta p$.`,
      T`Con $p(v-b)=RT$ y $c_p$ constante es exacto: $T_2=T_1+\frac b{c_p}(p_1-p_2)$. Ha caído en 2018, 2022 y 2024.`,
      T`Un gas con una sola corrección lineal, $v=\frac{RT}p+B'(T)$, tiene $h=c_pT+\left(B'-T\frac{dB'}{dT}\right)p$: igualando $h_1=h_2$ no hace falta integrar $\mu$.`,
    ],
    formulas: [F(T`\mu_{JK}=\frac{RT^2}{p\,c_p}${ZT}`, 'Joule-Kelvin con Z', 'deduce', 'Interpretar μ como desviación del gas ideal; tienes Z a dos temperaturas'), F(T`T_2=T_1+\frac{b}{c_p}(p_1-p_2)`, 'Válvula con p(v−b)=RT', 'deduce', 'Gas con covolumen y sin atracción, c_p constante')],
    trampa: 'Creer que con Z = 1 en un punto μ es cero. Hace falta que ∂Z/∂T sea cero.',
    ejemplo: T`N₂ a 300 K y baja presión con $a=174{,}3$, $b=1{,}379\cdot10^{-3}$, $c_p=1040$: $\mu=\frac1{1040}\left(\frac{2\cdot174{,}3}{296{,}8\cdot300}-1{,}379\cdot10^{-3}\right)=2{,}44\cdot10^{-6}$ K/Pa, unos $0{,}24$ K por bar.`,
  },
  {
    id: 'desviacion', titulo: 'Funciones de desviación: Δu, Δh y Δs',
    idea: 'u, h y s no dependen del camino: baja al gas ideal, muévete como ideal y vuelve a subir al real.',
    teoria: [
      T`La desviación es la diferencia entre el gas real y uno ideal a la misma $T$ y $v$, o a la misma $T$ y $p$ (hay que decirlo, porque en la entropía no da lo mismo).`,
      T`Energía interna: $\left(\frac{\partial u}{\partial v}\right)_T=T\left(\frac{\partial p}{\partial T}\right)_v-p$. En van der Waals vale $\frac a{v^2}$ y, si $c_v$ es constante, $\Delta u=c_v\Delta T-a\left(\frac1{v_2}-\frac1{v_1}\right)$. El covolumen no aparece: el tamaño no almacena energía. Además $c_v$ no depende de $v$, porque $p$ es lineal en $T$.`,
      T`Entropía: $\left(\frac{\partial s}{\partial v}\right)_T=\left(\frac{\partial p}{\partial T}\right)_v$. Para van der Waals $\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2-b}{v_1-b}$. Aquí no aparece $a$.`,
      T`Entalpía a presión baja o media: $h-h_{gi}=\left(B'-T\frac{dB'}{dT}\right)p$. En van der Waals, $\left(b-\frac{2a}{RT}\right)p$.`,
      T`**Expansión libre** (sin $q$ ni $w$): $\Delta u=0$, así que $c_v\Delta T=a\left(\frac1{v_2}-\frac1{v_1}\right)<0$. Un gas de van der Waals se enfría al expandirse en el vacío; uno ideal no. No es una válvula: aquí se conserva $u$, no $h$.`,
      T`Expansión **isoterma reversible**: $w=RT\ln\frac{v_2-b}{v_1-b}+a\left(\frac1{v_2}-\frac1{v_1}\right)$, $\Delta u=-a\left(\frac1{v_2}-\frac1{v_1}\right)>0$ y $q=T\Delta s=RT\ln\frac{v_2-b}{v_1-b}$. Parte del calor se queda dentro, separando moléculas.`,
    ],
    formulas: [F(T`\left(\frac{\partial u}{\partial v}\right)_T=T${pT}-p`, 'Energía interna y ecuación de estado', 'memoriza', 'Δu de un gas real; viene del tema 5'), F(T`\Delta u=c_v\Delta T-a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Δu de van der Waals', 'deduce', 'Dan a, b, c_v y piden calor, trabajo o temperatura'), F(T`\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2-b}{v_1-b}`, 'Δs de van der Waals', 'deduce', 'Isentrópicas, calor reversible o entropía generada'), F(T`h-h_{gi}=\left(B'-T\frac{dB'}{dT}\right)p`, 'Desviación de entalpía a baja presión', 'deduce', 'Válvulas y compresores con a, b y c_p')],
    trampa: 'Poner Δu = 0 en una isoterma porque «u solo depende de T». Eso es del gas ideal; en el real, al expandir a T constante u aumenta.',
    ejemplo: T`CO₂ que se expande en el vacío de $0{,}01$ a $0{,}1$ m³/kg con $a=188{,}8$ y $c_v=650$: $\Delta T=\frac{188{,}8(10-100)}{650}=-26$ K.`,
  },
  {
    id: 'gibbs', titulo: 'Cuando te dan g(T,p), h o α en vez de la ecuación',
    idea: 'La ecuación de estado está escondida: con g(T,p), v es su derivada respecto de p a T constante.',
    teoria: [
      T`De $dg=-s\,dT+v\,dp$ salen $v=\left(\frac{\partial g}{\partial p}\right)_T$ y $s=-\left(\frac{\partial g}{\partial T}\right)_p$. Cualquier función $\varphi(T)$ que venga sumada desaparece al derivar respecto de $p$.`,
      T`Ejemplo clásico: $g=RT\ln p+p\left(b-\frac a{RT}\right)+\varphi(T)$ da $v=\frac{RT}p+b-\frac a{RT}$. Es van der Waals cortado en el primer término en $p$: coincide con él a presiones bajas.`,
      T`Ordena siempre como $pv=RT+B'p+\dots$ y sigue con las recetas normales: Boyle con $B'=0$, válvula con $\mu_{JK}$.`,
      T`En ese gas, $\chi_T=\frac{RT}{vp^2}$. En el punto de Boyle $v=\frac{RT}p$ y $\chi_T=\frac1p$, igual que un gas ideal.`,
      T`Con $\alpha$ el camino es aún más corto: la inversión está en $\alpha=\frac1T$. Con $c_p$ dado y $\mu_{JK}=\frac v{c_p}(T\alpha-1)$ se obtiene todo.`,
      T`Hay gases raros a propósito. Con $g=bT\ln p-\frac a2\left(\frac pT\right)^2+c$ no hay término lineal en $p$: $B'=0$ a cualquier temperatura, y $\mu=\frac{3ap}{c_pT^2}>0$ siempre.`,
    ],
    formulas: [F(T`v=\left(\frac{\partial g}{\partial p}\right)_T,\qquad s=-\left(\frac{\partial g}{\partial T}\right)_p`, 'Ecuación de estado a partir de g', 'memoriza', 'El enunciado da el potencial de Gibbs'), F(T`\chi_T=-\frac1v${vp}`, 'Compresibilidad isoterma', 'memoriza', 'Te piden χ en Boyle o en el punto crítico')],
    trampa: 'Derivar g respecto de p olvidando que ln p da 1/p, o tratar φ(T) como si aportase volumen.',
  },
  {
    id: 'memoria', titulo: 'Lo que hay que llevar sabido',
    idea: 'Sin formulario, siete cosas. El resto se deduce delante del profesor, siempre en el mismo orden.',
    teoria: [
      T`**1.** Punto crítico: $\left(\frac{\partial p}{\partial v}\right)_T=0$ y $\left(\frac{\partial^2p}{\partial v^2}\right)_T=0$. **2.** Virial: $pv=A+\frac Bv+\frac C{v^2}$, la serie geométrica y $B'=\frac B{RT}$. **3.** Boyle: $B(T_B)=0$. **4.** $Z=\frac{pv}{RT}$.`,
      T`**5.** $\mu_{JK}=\frac1{c_p}\left[T\left(\frac{\partial v}{\partial T}\right)_p-v\right]$ e inversión $\mu=0$. **6.** Regla cíclica $\left(\frac{\partial v}{\partial T}\right)_p=-\frac{(\partial p/\partial T)_v}{(\partial p/\partial v)_T}$. **7.** Definiciones $\alpha=\frac1v\left(\frac{\partial v}{\partial T}\right)_p$, $\chi_T=-\frac1v\left(\frac{\partial v}{\partial p}\right)_T$, $\beta=\frac1p\left(\frac{\partial p}{\partial T}\right)_v$. Se cumple $\alpha=p\,\beta\,\chi_T$.`,
      T`Orden del problema largo: derivar dos veces → críticas → reducidas → virial → $T_B$ → $T_i$. Cada apartado usa el anterior; si uno sale mal, deja escrito el método y sigue.`,
      T`Comprobaciones baratas: gas ideal con $v\to\infty$; el punto $(1,1,1)$ en la reducida; $A=RT$; con $a=0$ queda $B'=b$ y $C'=0$; unidades de $T_B$; y los números de van der Waals $v_c=3b$, $T_B=\frac{27}8T_c$, $T_{i,\max}=2T_B$.`,
    ],
    formulas: [F(T`${vT}=-\frac{${pT}}{${pv}}`, 'Regla cíclica', 'memoriza', 'Necesitas ∂v/∂T y solo sabes derivar p'), F(T`\alpha=\frac1v${vT},\quad\chi_T=-\frac1v${vp},\quad\beta=\frac1p${pT}`, 'Coeficientes térmicos', 'memoriza', 'Aparecen en Z, en μ y en el punto crítico')],
    trampa: 'Perder el signo menos de la regla cíclica: al «cancelar» derivadas parciales como si fueran fracciones sale el signo contrario y ninguna ecuación tiene temperatura de inversión.',
  },
];

const preguntas = [
  // 3.1
  Q('idealidad-1', 'idealidad', 1, T`Comprimes un gas a temperatura fija, por encima de la crítica, hasta presiones muy altas. ¿Qué acaba pasando con su volumen respecto al que predice $RT/p$?`,
    ['Es mayor: el sitio que ocupan las moléculas ya no es despreciable', 'Es menor: la atracción crece sin límite al acercarse las moléculas', 'Es igual: a presión alta los choques son elásticos', 'Es menor: el gas se licua y el líquido abulta poco'],
    T`A presión muy alta manda el tamaño: $v$ no puede bajar de $b$, mientras que $RT/p\to0$. La atracción domina a presiones moderadas, no al final. Y por encima de $T_c$ no hay licuación.`),
  Q('idealidad-2', 'idealidad', 2, T`Tienes un gas a $T=1{,}1\,T_c$ y quieres licuarlo solo comprimiendo, sin que cambie la temperatura. ¿Qué ocurre?`,
    ['Se vuelve cada vez más denso, pero nunca aparecen dos fases', T`Condensa al alcanzar $p_c$`, T`Condensa, pero a una presión mayor que $p_c$`, 'Condensa solo si la compresión es lenta y reversible'],
    T`Con $T>T_c$ la isoterma pasa por encima de la campana: no la corta a ninguna presión. Hay que enfriar por debajo de $T_c$ antes.`),
  Q('idealidad-3', 'idealidad', 2, '¿En cuál de estos estados se comporta el nitrógeno (126 K, 34 bar en el crítico) menos como un gas ideal?',
    ['140 K y 40 bar', '300 K y 40 bar', '140 K y 0,5 bar', '900 K y 40 bar'],
    T`Con $T_r\approx1{,}1$ y $p_r\approx1{,}2$ estás pegado al punto crítico, donde $Z$ cae mucho. A 0,5 bar las moléculas están lejos; a 300 K o 900 K la atracción ya pesa poco frente a la agitación.`),
  // 3.2
  Q('ecuaciones-1', 'ecuaciones', 1, T`Un gas cumple $p(v-b)=RT$ con $b>0$. ¿Qué describe este modelo?`,
    ['Moléculas con tamaño que no se atraen', 'Moléculas puntuales que se atraen', 'Moléculas con tamaño que se atraen poco', 'Un gas ideal escrito con otro volumen de referencia'],
    T`Falta el término negativo con $a$, así que no hay atracción. Por eso $Z=1+\frac{bp}{RT}>1$ siempre y en una válvula siempre se calienta.`),
  Q('ecuaciones-2', 'ecuaciones', 2, T`En la ecuación de Berthelot, $p=\frac{RT}{v-b}-\frac{a}{Tv^2}$, ¿qué unidades tiene $a$ con $v$ en m³/kg?`,
    [T`$\mathrm{Pa\cdot K\cdot m^6/kg^2}$`, T`$\mathrm{Pa\cdot m^6/kg^2}$`, T`$\mathrm{Pa\cdot m^6/(kg^2\,K)}$`, T`$\mathrm{Pa\cdot K\cdot m^3/kg}$`],
    T`$\frac a{Tv^2}$ tiene que ser una presión, luego $a=pTv^2$. La segunda opción es la de van der Waals; en la tercera el kelvin está dividiendo en vez de multiplicar.`),
  Q('ecuaciones-3', 'ecuaciones', 2, T`Comparas a la misma $T$ y el mismo $v$ un gas ideal y uno de Dieterici, $p=\frac{RT}{v-b}e^{-a/(RTv)}$. ¿Qué hace el factor exponencial?`,
    ['Baja la presión, y la baja más cuanto más frío y más denso está el gas', 'Sube la presión, porque representa los choques entre moléculas', 'Baja la presión en la misma proporción a cualquier temperatura', 'Baja la presión solo por debajo de la temperatura crítica'],
    T`El exponente es negativo, así que el factor es menor que 1: es la atracción. Se nota más con $T$ y $v$ pequeños, porque $\frac a{RTv}$ crece. Con $v\to\infty$ vale 1 y se recupera el gas ideal.`),
  Q('ecuaciones-4', 'ecuaciones', 3, T`Un compañero propone $p=\frac{RT}{v-b}-\frac{a}{v}$ como ecuación de un gas real, con $a>0$ constante. ¿Cuál es el fallo de fondo?`,
    [T`Al diluir no se recupera $pv=RT$`, T`La presión se hace infinita en $v=b$`, 'No distingue entre tamaño y atracción', 'La atracción debería sumar presión, no restarla'],
    T`Multiplica por $v$: $pv=\frac{RT}{1-b/v}-a$, y con $v\to\infty$ queda $RT-a$, no $RT$. Que $p$ diverja en $v=b$ es normal: lo hacen todas.`),
  // 3.3
  Q('maxwell-1', 'maxwell', 1, T`En una isoterma de van der Waals con $T<T_c$ hay un tramo en el que $p$ crece al crecer $v$. ¿Por qué no se observa nunca?`,
    [T`Porque ahí $\chi_T<0$: el estado es inestable`, 'Porque ahí la presión es negativa', T`Porque ahí $v<b$`, 'Porque es un estado metaestable y dura muy poco'],
    T`Apretar haría crecer el volumen, y cualquier perturbación se amplifica. Los metaestables son otros: los que quedan fuera de la recta de Maxwell pero con $\chi_T>0$.`),
  Q('maxwell-2', 'maxwell', 2, T`¿De qué igualdad sale la regla de las áreas de Maxwell?`,
    [T`$g_L=g_V$ a la misma $T$ y $p$`, T`$u_L=u_V$ a la misma $T$ y $p$`, T`$s_L=s_V$ a la misma $T$ y $p$`, T`$h_L=h_V$ a la misma $T$ y $p$`],
    T`En equilibrio de fases coinciden los potenciales de Gibbs específicos. Como a $T$ constante $dg=v\,dp$, eso obliga a $\int_L^Vv\,dp=0$. Las otras tres magnitudes saltan: de ahí el calor latente.`),
  Q('maxwell-3', 'maxwell', 3, T`Dibujas la recta horizontal demasiado alta en una isoterma con $T<T_c$. ¿Cómo se ve en las áreas y qué fase es la estable a esa presión?`,
    ['El lóbulo de abajo es mayor que el de arriba; el líquido es el estable', 'El lóbulo de arriba es mayor que el de abajo; el líquido es el estable', 'El lóbulo de abajo es mayor que el de arriba; el vapor es el estable', 'Las áreas siguen iguales; las dos fases coexisten'],
    T`Al subir la recta crece la zona que queda por debajo de ella y mengua la de arriba. Y si $p>p_{sat}$ a esa temperatura, lo estable es el líquido: $g$ crece más deprisa con $p$ en el vapor, porque $v_V>v_L$.`),
  // 3.4
  Q('critico-1', 'critico', 1, '¿Qué condiciones definen el punto crítico sobre su isoterma?',
    [T`$\left(\frac{\partial p}{\partial v}\right)_T=0$ y $\left(\frac{\partial^2p}{\partial v^2}\right)_T=0$`, T`$\left(\frac{\partial p}{\partial v}\right)_T=0$ y $\left(\frac{\partial p}{\partial T}\right)_v=0$`, T`$\left(\frac{\partial p}{\partial v}\right)_T=0$ y $\left(\frac{\partial^2p}{\partial v^2}\right)_T<0$`, T`$\left(\frac{\partial v}{\partial p}\right)_T=0$ y $\left(\frac{\partial^2v}{\partial p^2}\right)_T=0$`],
    T`Es una inflexión con tangente horizontal en el plano $p$-$v$. La tercera sería un máximo. En la cuarta se ha invertido la derivada: en C $\left(\partial v/\partial p\right)_T$ no es cero, es infinita.`),
  Q('critico-2', 'critico', 2, T`Con van der Waals llegas a $\frac{RT_c}{(v_c-b)^2}=\frac{2a}{v_c^3}$ y $\frac{2RT_c}{(v_c-b)^3}=\frac{6a}{v_c^4}$. ¿Qué te da dividir la primera entre la segunda?`,
    [T`$\frac{v_c-b}2=\frac{v_c}3$`, T`$\frac{v_c-b}2=3v_c$`, T`$2(v_c-b)=\frac{v_c}3$`, T`$\frac{2}{v_c-b}=\frac{v_c}{3}$`],
    T`A la izquierda queda $\frac{(v_c-b)^3}{2(v_c-b)^2}$ y a la derecha $\frac{2v_c^4}{6v_c^3}$. De ahí $v_c=3b$. La última mezcla una división con su inversa.`),
  Q('critico-3', 'critico', 2, T`Para Berthelot alguien escribe $T_c=\frac{8a}{27Rb}$. ¿Dónde se ha equivocado?`,
    [T`Ha olvidado que la atracción lleva $1/T_c$, y falta una raíz`, T`Ha usado $v_c=3b$, que solo vale en van der Waals`, 'Ha dividido las derivadas al revés', T`Ha tomado la segunda derivada con el signo cambiado`],
    T`La primera derivada da $\frac{RT_c}{4b^2}=\frac{2a}{27b^3T_c}$: al multiplicar por $T_c$ aparece $T_c^2=\frac{8a}{27Rb}$. El volumen crítico $3b$ sí es el mismo.`),
  Q('critico-4', 'critico', 2, T`Te acercas al punto crítico por la isoterma $T_c$. ¿Qué le pasa a $\chi_T=-\frac1v\left(\frac{\partial v}{\partial p}\right)_T$?`,
    [T`Tiende a $+\infty$`, 'Tiende a cero', T`Tiende a $1/p_c$`, T`Tiende a $-\infty$`],
    T`La pendiente $\left(\partial p/\partial v\right)_T$ tiende a cero por valores negativos y $\chi_T=-\frac{1}{v(\partial p/\partial v)_T}$ crece sin límite, con signo más. $1/p_c$ sería el valor de un gas ideal.`),
  Q('critico-5', 'critico', 3, T`Con Berthelot te piden $\chi_{q=0}=\chi_T/\gamma$ en el punto crítico. ¿Qué respuesta es rigurosa?`,
    [T`Infinita si $\gamma$ sigue finita; pero $\gamma$ también diverge si $c_v$ es finito, y entonces queda finita`, T`Infinita en cualquier caso, porque $\chi_T\to\infty$ y dividir no cambia un infinito`, T`Cero, porque $\gamma\to\infty$ y divide`, T`$1/(\gamma p_c)$, como en un gas ideal con el mismo $\gamma$`],
    T`La plantilla de 2025 da infinito, y conviene escribirlo. Pero $c_p-c_v=Tv\alpha^2/\chi_T$ con $\alpha\propto\chi_T$, así que $c_p$ diverge al mismo ritmo que $\chi_T$ y el cociente $\chi_T/\gamma$ es una indeterminación.`),
  Q('critico-6', 'critico', 3, T`Buscas el punto crítico de la Soave simplificada $p=\frac{RT}{v-b}-\frac a{v(v-b)}$ y las condiciones llevan a $v=b$. ¿Qué significa?`,
    ['Que este modelo no tiene punto crítico con sentido físico', T`Que el volumen crítico es el covolumen`, T`Que $T_c$ es infinita`, 'Que hay un error de cuentas: siempre sale $3b$'],
    T`$\left(\partial p/\partial v\right)_T=0$ da $RTv^2-2av+ab=0$. La raíz doble exige $RT=a/b$ y cae en $v=b$, donde $p$ no está definida. La simplificación sirve para virial, Boyle e inversión, que es lo que se pidió.`),
  // 3.5
  Q('inverso-1', 'inverso', 2, T`El problema te da $R$, $T_c$ y $p_c$ medidos de un gas y pide $a$ y $b$ de van der Waals. ¿Qué haces con $v_c$?`,
    [T`Calcularlo con el modelo: $v_c=\frac{3RT_c}{8p_c}$`, 'Buscarlo en tablas y usarlo junto con los otros tres', T`Calcularlo como gas ideal: $v_c=\frac{RT_c}{p_c}$`, T`Nada: con $R$, $T_c$ y $p_c$ no se puede sacar $b$`],
    T`El modelo obliga a $Z_c=\frac38$. Un $v_c$ medido corresponde a $Z_c$ entre $0{,}23$ y $0{,}31$, y las fórmulas se contradirían entre sí.`),
  Q('inverso-2', 'inverso', 2, T`Sabes que en van der Waals $a=3p_cv_c^2$. Sin repetir la cuenta, ¿cuánto vale $a$ en Berthelot?`,
    [T`$3p_cT_cv_c^2$`, T`$\frac{3p_cv_c^2}{T_c}$`, T`$3p_cT_c^2v_c^2$`, T`$3p_cv_c^2$, porque $v_c$ es el mismo`],
    T`En la isoterma crítica, donde había $a$ ahora hay $\frac{a}{T_c}$. Igualas $\frac a{T_c}=3p_cv_c^2$ y despejas. Las unidades lo confirman: hace falta un kelvin multiplicando.`),
  Q('inverso-3', 'inverso', 3, T`¿Por qué todos los gases de van der Waals tienen $Z_c=\frac38$?`,
    [T`El modelo tiene dos constantes y el punto crítico impone tres relaciones: sobra una`, T`Porque $R$ es la misma para todos los gases`, T`Porque en el punto crítico todos los gases se comportan igual que el ideal`, T`Porque $v_c=3b$ y $b$ es casi igual en todas las sustancias`],
    T`$p_c$, $v_c$ y $T_c$ se escriben con solo $a$ y $b$ (y $R$), así que hay un vínculo entre ellos. Los gases reales no lo cumplen: agua $0{,}23$, nitrógeno $0{,}29$. Es una carencia del modelo.`),
  // 3.6
  Q('reducidas-1', 'reducidas', 1, T`Has llegado a una ecuación reducida y quieres comprobarla en diez segundos. ¿Qué haces?`,
    [T`Pongo $p_r=v_r=T_r=1$ y miro si se cumple`, T`Pongo $p_r=v_r=T_r=0$ y miro si se cumple`, T`Miro que aparezcan $a$ y $b$ con sus unidades`, T`Compruebo que $\frac{p_rv_r}{T_r}\to1$ cuando $v_r\to\infty$`],
    T`El punto crítico pertenece a la curva y ahí valen 1. La última es casi buena, pero el límite de $\frac{p_rv_r}{T_r}$ es $\frac1{Z_c}$ (en van der Waals, $\frac83$). Si quedan $a$ o $b$, no has terminado.`),
  Q('reducidas-2', 'reducidas', 2, T`Con una tabla de ebullición del amoniaco ($p_c=111$ atm) quieres la del nitrógeno ($p_c=33{,}5$ atm) a $1{,}3$ atm. ¿A qué presión entras en la tabla?`,
    [T`$1{,}3\cdot\frac{111}{33{,}5}=4{,}31$ atm`, T`$1{,}3$ atm`, T`$1{,}3\cdot\frac{33{,}5}{111}=0{,}39$ atm`, T`$\frac{1{,}3}{33{,}5}=0{,}039$ atm`],
    T`Misma presión **reducida**: $p_r=0{,}0388$, que en amoniaco son $4{,}31$ atm. La cuarta es $p_r$ sin deshacer, y no tiene unidades de atm.`),
  Q('reducidas-3', 'reducidas', 3, T`Dos gases siguen la misma ecuación reducida y están a igual $T_r$ y $p_r$. ¿Qué más tienen igual con seguridad?`,
    [T`$v_r$ y $Z$`, T`$v$ y $Z$`, T`$v_r$ y $\rho$`, T`$c_p$ y $Z$`],
    T`Con la misma ecuación reducida, dos variables fijan la tercera, $v_r$. Y como el modelo tiene un $Z_c$ común, $Z=Z_c\frac{p_rv_r}{T_r}$ también coincide. El volumen y la densidad dependen de $v_c$, y $c_p$ no sale de la ecuación de estado.`),
  // 3.7
  Q('virial-1', 'virial', 1, T`Desarrollas $pv$ en potencias de $1/v$ y te sale $A=RT-a$. ¿Qué indica?`,
    ['Un error: A tiene que ser RT en cualquier ecuación', 'Que la atracción es fuerte en ese gas', T`Que el gas está por debajo de $T_B$`, 'Nada raro: A depende del modelo elegido'],
    T`Con $v\to\infty$ solo queda $A$, y ahí el gas es ideal. Casi siempre el fallo es haber multiplicado mal por $v$: $\frac a{v^2}\cdot v=\frac av$, que va a $B$.`),
  Q('virial-2', 'virial', 2, T`Redlich-Kwong: el término de atracción de $pv$ es $-\frac{a}{\sqrt T(v+b)}$. ¿Qué aporta al coeficiente $C$ de $\frac1{v^2}$?`,
    [T`$+\frac{ab}{\sqrt T}$`, T`$-\frac{ab}{\sqrt T}$`, T`$-\frac{a}{\sqrt T}$`, T`Nada: la atracción solo entra en $B$`],
    T`$-\frac{a}{\sqrt T\,v}\cdot\frac{1}{1+b/v}=-\frac a{\sqrt T\,v}\left(1-\frac bv+\dots\right)$: menos por menos, más. Que la atracción solo toque $B$ es cierto en van der Waals y Berthelot, no aquí.`),
  Q('virial-3', 'virial', 2, T`En la Soave simplificada, $pv=\left(RT-\frac av\right)\frac1{1-b/v}$. ¿Cuánto vale el coeficiente de $\frac1{v^4}$?`,
    [T`$(RTb-a)b^3$`, T`$RTb^4-a$`, T`$RTb^4$`, T`$(RTb-a)b^4$`],
    T`Cada potencia nueva multiplica por $b$: $B$, $Bb$, $Bb^2$, $Bb^3$. El de $\frac1{v^k}$ es $Bb^{k-1}$. La cuarta opción cuenta una $b$ de más.`),
  Q('virial-4', 'virial', 3, T`En Beattie-Bridgeman, $pv=RT\left(1-\frac c{vT^3}\right)\left(1+\frac\beta v-\frac{\beta b}{v^2}\right)-\frac\alpha v+\frac{\alpha a}{v^2}$. ¿Cuánto vale el quinto coeficiente, $E$?`,
    [T`Cero: el producto termina en $\frac1{v^3}$`, T`$\frac{R\beta bc}{T^2}$`, T`No se puede saber sin sumar toda la serie`, T`$-\frac{R\beta c}{T^2}$`],
    T`Es un polinomio, no una serie infinita: $\frac1v\cdot\frac1{v^2}=\frac1{v^3}$ es la potencia más alta. $\frac{R\beta bc}{T^2}$ es $D$ y $-\frac{R\beta c}{T^2}$ forma parte de $C$.`),
  Q('virial-5', 'virial', 2, T`Un gas tiene $B<0$ a cierta temperatura. A densidad baja, ¿qué efecto domina y cómo es $Z$?`,
    [T`La atracción, y $Z<1$`, T`El tamaño, y $Z>1$`, T`La atracción, y $Z>1$`, T`El tamaño, y $Z<1$`],
    T`$Z\approx1+\frac{B}{RTv}$. Con $B=RTb-a<0$ la atracción gana al tamaño y el gas ocupa menos que el ideal.`),
  // 3.8
  Q('virial-p-1', 'virial-p', 2, T`Alguien pasa al desarrollo en $p$ y escribe $C'=\frac C{(RT)^2}$. ¿Qué término ha perdido?`,
    [T`El $B'\frac B{v^2}$ que sale al sustituir $p=\frac Av+\frac B{v^2}$`, T`El cuadrado de $A'$, que también va con $\frac1{v^2}$`, T`El tercer término de $p$, $\frac C{v^3}$`, T`La derivada de $B'$ respecto de $T$`],
    T`En $\frac1{v^2}$ se juntan $B'B$ y $C'A^2$, y la suma es $C$. Por eso $C'=\frac{C-BB'}{A^2}=\frac{RTC-B^2}{(RT)^3}$. El término $\frac C{v^3}$ solo influye a partir de $\frac1{v^3}$.`),
  Q('virial-p-2', 'virial-p', 1, T`¿En qué unidades sale $B'$ si $v$ va en m³/kg?`,
    [T`m³/kg`, T`J·m³/kg²`, T`1/Pa`, T`J/kg`],
    T`$B'p$ se suma a $RT$ (J/kg), y J/kg entre Pa son m³/kg: es un volumen, como $b$. J·m³/kg² son las unidades de $B$, y 1/Pa las del coeficiente de $Z$.`),
  Q('virial-p-3', 'virial-p', 3, T`Gas con $a=0$: $p(v-b)=RT$. ¿Qué vale $C'$?`,
    [T`Cero, porque $pv=RT+bp$ es exacto`, T`$b^2$, igual que en la serie de $Z$ en $1/v$`, T`$\frac{b^2}{RT}$, porque $C=RTb^2$`, T`$-\frac{b^2}{RT}$, porque solo cuenta $-B^2$`],
    T`$RTC-B^2=RT\cdot RTb^2-(RTb)^2=0$. Es un control excelente: si tu $C'$ no se anula con $a=0$, está mal. La tercera es $\frac C{(RT)^2}$, el fallo clásico.`),
  // 3.9
  Q('tabla-n-1', 'tabla-n', 2, T`Un gas tiene $B'=b-\frac{a}{RT^2}$. ¿Cuánto vale $\frac{T_{i,\max}}{T_B}$?`,
    [T`$\sqrt3$`, T`$2$`, T`$3$`, T`$\sqrt2$`],
    T`$T_B^2=\frac a{Rb}$ y $T_i^2=\frac{3a}{Rb}$. En general $(n+1)^{1/n}$ con $n=2$. El 2 es de van der Waals, y 3 es olvidar la raíz.`),
  Q('tabla-n-2', 'tabla-n', 3, T`Al desarrollar Dieterici obtienes $C=RTb^2-ab$. ¿Qué falta?`,
    [T`$\frac{a^2}{2RT}$, del término cuadrático de la exponencial`, T`$RTab$, del producto cruzado`, T`Nada, si $b/v\ll1$`, T`$-\frac{a^2}{2RT}$, porque la exponencial es decreciente`],
    T`$e^{-x}=1-x+\frac{x^2}2$ con $x=\frac a{RTv}$: $x^2$ ya es de orden $\frac1{v^2}$ y entra con signo más. Por $RT$ queda $\frac{a^2}{2RT}$.`),
  Q('tabla-n-3', 'tabla-n', 2, T`¿Cuál de estas ecuaciones **no** sigue el patrón $B'=b-\frac a{RT^n}$ con $a$ y $b$ constantes?`,
    [T`Barsuk: $a(T)=c+d\left(\frac{T_c}T-1\right)$`, T`Dieterici: $p=\frac{RT}{v-b}e^{-a/(RTv)}$`, T`Clausius: $p=\frac{RT}{v-b}-\frac a{T(v+c)^2}$`, T`Soave: $p=\frac{RT}{v-b}-\frac a{v(v-b)}$`],
    T`En Barsuk quedan dos potencias de $T$: $B'=b-\frac{c-d}{RT}-\frac{dT_c}{RT^2}$, y Boyle es una ecuación de segundo grado. Las otras tienen $n=1$, $2$ y $1$.`),
  // 3.10
  Q('boyle-1', 'boyle', 1, '¿Qué caracteriza a la isoterma de Boyle en el diagrama de Amagat (pv frente a p)?',
    [T`Sale horizontal del eje $p=0$`, 'Es horizontal a cualquier presión', T`Tiene su mínimo en $p=p_c$`, 'Corta a la recta del gas ideal en un punto a presión alta'],
    T`Solo se anula la pendiente inicial, $B'=0$. A presión mayor la curva se levanta porque $C'\neq0$. Que fuera horizontal del todo sería un gas ideal.`),
  Q('boyle-2', 'boyle', 2, T`Te enseñan una isoterma de Amagat que solo sube, sin mínimo. ¿Qué sabes de su temperatura?`,
    [T`Es mayor o igual que $T_B$`, T`Está entre $T_c$ y $T_B$`, T`Es menor que $T_c$`, T`Es mayor que $T_{i,\max}$`],
    T`Sin mínimo quiere decir pendiente inicial $B'\ge0$, es decir, $T\ge T_B$. No llega para asegurar que supere la máxima de inversión, que está más arriba.`),
  Q('boyle-3', 'boyle', 3, T`Un gas de van der Waals está a $T_B$ y a presión baja. Lo pasas por una válvula. ¿Qué hace?`,
    [T`Se enfría: $\mu=\frac b{c_p}>0$`, T`Nada: a $T_B$ se comporta como ideal`, T`Se calienta: $\mu=-\frac b{c_p}<0$`, T`Se enfría o se calienta según el valor de $a$`],
    T`$c_p\mu=\frac{2a}{RT}-b$, y en $T_B=\frac a{Rb}$ da $2b-b=b$. Que $pv\approx RT$ no implica que $\left(\partial v/\partial T\right)_p$ sea la del ideal. $-b/c_p$ es el caso sin atracción.`),
  Q('boyle-4', 'boyle', 2, T`Redlich-Kwong da $B=RTb-\frac a{\sqrt T}$. Un compañero concluye $T_B=\left(\frac{a}{Rb}\right)^{3/2}$. ¿Qué ha hecho mal?`,
    ['Ha elevado al exponente en lugar de a su inverso', T`Ha usado $B$ cuando había que usar $B'$`, T`Ha olvidado la $b$ de $v+b$`, 'Ha perdido una raíz al multiplicar por v'],
    T`$RT_B^{3/2}b=a$, así que $T_B=\left(\frac a{Rb}\right)^{2/3}$. Usar $B$ o $B'$ es equivalente, porque $B'=\frac B{RT}$.`),
  // 3.11
  Q('amagat-1', 'amagat', 2, T`¿Cómo se comparan en van der Waals la temperatura de Amagat, la de Boyle y la máxima de inversión?`,
    [T`$T_A=\frac{T_B}2$ y $T_{i,\max}=2T_B$`, T`$T_A=2T_B$ y $T_{i,\max}=\frac{T_B}2$`, T`$T_A=T_B$ y $T_{i,\max}=2T_B$`, T`$T_A=\frac{T_B}2$ y $T_{i,\max}=\sqrt3\,T_B$`],
    T`$\frac{a}{2Rb}$, $\frac{a}{Rb}$ y $\frac{2a}{Rb}$: cada una es el doble de la anterior. El $\sqrt3$ es de Berthelot.`),
  Q('amagat-2', 'amagat', 3, T`Con $pv\approx RT+B'p+C'p^2$, a una temperatura en la que $B'<0$ y $C'>0$, ¿dónde está el mínimo?`,
    [T`En $p=-\frac{B'}{2C'}$`, T`En $p=\frac{B'}{2C'}$`, T`En $p=-\frac{B'}{C'}$`, T`En $p=-\frac{2C'}{B'}$`],
    T`Derivada nula: $B'+2C'p=0$. La tercera es donde $pv$ vuelve a valer $RT$, es decir, donde el gas recupera $Z=1$, al doble de presión.`),
  // 3.12
  Q('compresibilidad-1', 'compresibilidad', 1, T`A cierta $p$ y $T$ lees $Z=0{,}82$. ¿Qué significa?`,
    ['El gas ocupa el 82 % del volumen que daría RT/p', 'El gas ocupa el 82 % del volumen crítico', 'La presión real es el 82 % de la ideal a esa p y T', 'El gas es un 18 % más compresible que el ideal'],
    T`$Z=\frac{v}{RT/p}$ a la misma $p$ y $T$. Por eso cabe más masa en la botella. La compresibilidad isoterma $\chi_T$ es otra cosa y tiene unidades.`),
  Q('compresibilidad-2', 'compresibilidad', 2, '¿Con qué datos entras en el diagrama generalizado de Z?',
    [T`$T_r$ y $p_r$ del estado`, T`$T_c$ y $p_c$ de la sustancia`, T`$T$ y $p$ del estado`, T`$T_r$ y $p_c$`],
    T`$T_c$ y $p_c$ solo sirven para calcular las reducidas. Si se entrara con $T$ y $p$ haría falta un diagrama por sustancia. Fue verdadero o falso en 2020.`),
  Q('compresibilidad-3', 'compresibilidad', 3, T`A cierto estado, $\chi_T>\frac1p$. ¿Cómo cambia $Z$ si subes un poco la presión a temperatura constante?`,
    ['Disminuye', 'Aumenta', 'No cambia', T`Depende de si $Z$ es mayor o menor que 1`],
    T`$\left(\frac{\partial\ln Z}{\partial p}\right)_T=\frac1p-\chi_T<0$. El gas encoge más de lo que encogería uno ideal, así que $pv$ baja. El valor de $Z$ no interviene, solo la pendiente.`),
  Q('compresibilidad-4', 'compresibilidad', 2, T`Diseñas una botella de gas a $T_r=1{,}2$ y $p_r=1{,}5$ con la ecuación del gas ideal. ¿Qué error cometes en la masa que cabe?`,
    [T`La calculas de menos: ahí $Z<1$`, T`La calculas de más: ahí $Z<1$`, T`La calculas de más: ahí $Z>1$`, 'Ninguno apreciable: está por encima de la temperatura crítica'],
    T`$m=\frac{pV}{ZRT}$: con $Z<1$ cabe más masa de la que dice el ideal. Con $T_r=1{,}2$ y $p_r=1{,}5$ estás en el valle del diagrama, lejos de $Z=1$.`),
  // 3.13
  Q('joule-kelvin-1', 'joule-kelvin', 1, T`Un gas con $\mu_{JK}=-0{,}3$ K/MPa pasa por una válvula de 5 MPa a 1 MPa. ¿Cuánto cambia $T$ aproximadamente?`,
    [T`Sube $1{,}2$ K`, T`Baja $1{,}2$ K`, T`Sube $0{,}075$ K`, 'No cambia, porque la entalpía es constante'],
    T`$\Delta T\approx\mu\Delta p=(-0{,}3)(1-5)=+1{,}2$ K. Los dos signos menos se compensan. Entalpía constante no es temperatura constante, salvo en un gas ideal.`),
  Q('joule-kelvin-2', 'joule-kelvin', 2, '¿Por qué en una válvula se conserva h y no u?',
    [T`Porque el gas entra empujado con $p_1v_1$ y sale empujando con $p_2v_2$`, 'Porque el proceso es adiabático y por tanto reversible', 'Porque la válvula es rígida y no hay trabajo de ningún tipo', 'Porque la temperatura casi no cambia'],
    T`$q=0$ y sin eje: $u_2-u_1=p_1v_1-p_2v_2$, o sea $h_1=h_2$. El trabajo de empuje existe. Y adiabático no es reversible: aquí la entropía crece.`),
  Q('joule-kelvin-3', 'joule-kelvin', 2, T`¿Cuál es el paso correcto al deducir $\mu_{JK}$ desde $dh=T\,ds+v\,dp$?`,
    [T`$T\,ds=c_p\,dT-T\left(\frac{\partial v}{\partial T}\right)_pdp$`, T`$T\,ds=c_p\,dT+T\left(\frac{\partial v}{\partial T}\right)_pdp$`, T`$T\,ds=c_v\,dT-T\left(\frac{\partial v}{\partial T}\right)_pdp$`, T`$T\,ds=c_p\,dT-T\left(\frac{\partial p}{\partial T}\right)_vdp$`],
    T`Con $T$ y $p$ como variables toca $c_p$, y la relación de Maxwell del potencial de Gibbs lleva signo menos: $\left(\frac{\partial s}{\partial p}\right)_T=-\left(\frac{\partial v}{\partial T}\right)_p$. La versión con $c_v$ y $\left(\partial p/\partial T\right)_v$ va con $dv$.`),
  // 3.14
  Q('inversion-1', 'inversion', 2, T`Sueltas hidrógeno a 300 K desde una botella por una válvula ($T_c=33$ K, modelo de van der Waals). ¿Qué pasa?`,
    [T`Se calienta: 300 K supera $6{,}75\,T_c=223$ K`, T`Se enfría: 300 K supera $3{,}375\,T_c=111$ K`, T`Se enfría, como cualquier gas al expandirse`, T`Se calienta solo si la presión pasa de $9p_c$`],
    T`Por encima de la máxima temperatura de inversión $\mu<0$ a cualquier presión. $3{,}375\,T_c$ es la de Boyle y no decide el signo en una válvula.`),
  Q('inversion-2', 'inversion', 2, T`Un gas tiene $\alpha=\frac1T+\frac1{vT}\left(\frac{3a}{T^2}-b\right)$. ¿Cuál es su temperatura de inversión?`,
    [T`$\sqrt{\frac{3a}b}$`, T`$\frac{3a}b$`, T`$\sqrt{\frac{b}{3a}}$`, T`Depende de $v$, porque $\alpha$ lleva $v$`],
    T`$T\alpha-1=\frac1v\left(\frac{3a}{T^2}-b\right)=0$, y el $v$ sale como factor común. Es la cuestión 3 de enero de 2026: con $\alpha$ dada no hay que derivar nada.`),
  Q('inversion-3', 'inversion', 2, T`Para hallar la inversión con $p=p(T,v)$ se usa $T\left(\frac{\partial p}{\partial T}\right)_v+v\left(\frac{\partial p}{\partial v}\right)_T=0$. ¿De dónde sale el signo más?`,
    ['Del menos de la regla cíclica al pasar el término de lado', T`De que $\left(\partial p/\partial v\right)_T$ es positiva`, 'De la relación de Maxwell', T`De que en la válvula $dp<0$`],
    T`$\left(\frac{\partial v}{\partial T}\right)_p=-\frac{p_T}{p_v}$. Al imponer $T\left(\frac{\partial v}{\partial T}\right)_p=v$ queda $-Tp_T=vp_v$. Como $p_v<0$ y $p_T>0$, la suma puede anularse; con un menos sería imposible.`),
  Q('inversion-4', 'inversion', 3, T`En la curva de inversión de la Soave simplificada, $p=\frac{2a}{bv}$ y $T_i=\frac{2a}{Rb}-\frac a{Rv}$. Si duplicas $v$ sobre la curva, ¿qué pasa?`,
    [T`$p$ se reduce a la mitad y $T_i$ sube`, T`$p$ se reduce a la mitad y $T_i$ baja`, T`$p$ se duplica y $T_i$ sube`, T`$p$ se reduce a la mitad y $T_i$ se duplica`],
    T`El término que resta, $\frac a{Rv}$, se hace menor, y $T_i$ se acerca a $\frac{2a}{Rb}$. Por ejemplo, de $v=4b$ a $8b$ pasa de $\frac74T_B$ a $\frac{15}8T_B$.`),
  // 3.15
  Q('inversion-max-1', 'inversion-max', 2, T`En la gráfica de $B'$ frente a $T$, ¿cómo encuentras la máxima temperatura de inversión?`,
    ['Donde una recta que sale del origen es tangente a la curva', 'Donde la curva corta el eje de temperaturas', 'Donde la curva tiene su máximo', T`Donde la curva alcanza el valor $b$`],
    T`$\frac{dB'}{dT}=\frac{B'}T$: la pendiente de la curva iguala a la de la recta desde el origen. El corte con el eje es Boyle, y $B'=b$ solo se alcanza con $T\to\infty$.`),
  Q('inversion-max-2', 'inversion-max', 3, T`Redlich-Kwong: $B'=b-\frac a{RT^{3/2}}$. ¿Cuánto vale $T\frac{dB'}{dT}$?`,
    [T`$\frac{3a}{2RT^{3/2}}$`, T`$-\frac{3a}{2RT^{3/2}}$`, T`$\frac{3a}{2RT^{5/2}}$`, T`$\frac{5a}{2RT^{3/2}}$`],
    T`$\frac{d}{dT}\left(-T^{-3/2}\right)=+\frac32T^{-5/2}$, y al multiplicar por $T$ vuelve a $T^{-3/2}$. La tercera olvida esa $T$. $\frac{5a}{2RT^{3/2}}$ aparece después, al restar $B'$.`),
  // 3.16
  Q('curva-1', 'curva-inversion', 2, T`Un gas de van der Waals entra en una válvula a $p=10\,p_c$. ¿Qué puedes decir del primer tramo de la expansión?`,
    ['Calienta, sea cual sea la temperatura', T`Enfría si $T<6{,}75\,T_c$`, T`Enfría si $T$ está cerca de $3T_c$`, 'No se sabe sin conocer a y b'],
    T`La curva de inversión solo llega a $9p_c$. A la derecha de ese valor $\mu<0$ siempre. Después, cuando $p$ baje, puede empezar a enfriarse.`),
  Q('curva-2', 'curva-inversion', 2, T`En un diagrama $T$-$p$, ¿qué tienen en común todos los puntos donde las líneas de entalpía constante alcanzan su máximo?`,
    [T`Están sobre la curva de inversión`, T`Están a la temperatura de Boyle`, T`Tienen la misma entropía`, T`Están sobre la curva de saturación`],
    T`En el máximo $\left(\partial T/\partial p\right)_h=0$, que es $\mu_{JK}=0$. A la izquierda la línea sube con $p$: $\mu>0$ y expandir enfría.`),
  Q('curva-3', 'curva-inversion', 3, T`La curva reducida es $T_r=\frac34\left(\frac{3v_r-1}{v_r}\right)^2$. ¿Qué pasa con $T_r$ cuando $v_r\to\infty$ y cuando $v_r=1$?`,
    [T`$6{,}75$ y $3$`, T`$6{,}75$ y $1$`, T`$2{,}25$ y $3$`, T`$3{,}375$ y $3$`],
    T`$\frac34\cdot9=6{,}75$ (máxima de inversión, $p\to0$) y $\frac34\cdot4=3$ (punto de presión máxima, $p_r=9$). $2{,}25$ sale de olvidar el cuadrado.`),
  // 3.17
  Q('jk-z-1', 'jk-z', 2, T`A 100 bar un gas tiene $Z=0{,}95$ a 300 K y $Z=0{,}98$ a 330 K. ¿Qué hace al estrangularlo desde ese estado?`,
    [T`Se enfría, porque $Z$ sube con $T$`, T`Se calienta, porque $Z$ sube con $T$`, T`Se enfría, porque $Z<1$`, T`Casi nada, porque $Z\approx1$`],
    T`$\mu=\frac{RT^2}{pc_p}\left(\frac{\partial Z}{\partial T}\right)_p>0$. Que $Z$ sea menor que 1 no decide el signo: hay estados con $Z>1$ que también enfrían.`),
  Q('jk-z-2', 'jk-z', 2, T`Gas con $p(v-b)=RT$, $b=10^{-3}$ m³/kg y $c_p=1000$ J/(kg K). Cae 100 bar en una válvula. ¿Cambio de temperatura?`,
    [T`$+10$ K`, T`$-10$ K`, T`$+1$ K`, '0 K: no hay atracción'],
    T`$\Delta T=\frac b{c_p}(p_1-p_2)=\frac{10^{-3}\cdot10^7}{1000}=10$ K, y sube. Sin atracción solo queda el tamaño, que calienta. Con $1$ K has convertido 100 bar en $10^6$ Pa.`),
  // 3.18
  Q('desviacion-1', 'desviacion', 2, T`Un gas de van der Waals se expande en el vacío dentro de un recipiente rígido y aislado. ¿Qué le pasa a $T$?`,
    ['Baja: separar moléculas que se atraen cuesta energía cinética', 'No cambia: u es constante', 'Sube: el covolumen libera energía', T`Baja o sube según esté por debajo o por encima de $T_{i,\max}$`],
    T`$\Delta u=0=c_v\Delta T-a\left(\frac1{v_2}-\frac1{v_1}\right)$ y sale $\Delta T<0$ siempre. $u$ es constante, sí, pero depende de $v$ además de $T$. La inversión es cosa de la válvula, con $h$ constante.`),
  Q('desviacion-2', 'desviacion', 2, T`Expansión isoterma reversible de un gas de van der Waals. ¿Qué relación hay entre $q$ y $w$?`,
    [T`$q>w$: parte del calor aumenta $u$`, T`$q=w$: a $T$ constante $u$ no cambia`, T`$q<w$: la atracción ayuda a expandir`, T`$q=0$, porque es reversible`],
    T`$\left(\partial u/\partial v\right)_T=\frac a{v^2}>0$, así que $\Delta u>0$ y $q=w+\Delta u$. La igualdad es del gas ideal, y solo de él.`),
  Q('desviacion-3', 'desviacion', 3, T`¿Por qué en $\Delta u$ de van der Waals aparece $a$ pero no $b$, y en $\Delta s$ al revés?`,
    ['La atracción guarda energía; el tamaño solo quita sitio', 'Porque b se cancela con R en la energía', 'Es casualidad: con Berthelot pasa lo mismo', 'Porque a no depende de T y b sí'],
    T`$T\frac{\partial p}{\partial T}-p=\frac a{v^2}$: el término $\frac{RT}{v-b}$ se cancela por ser lineal en $T$. En Berthelot $a/T$ depende de $T$, y por eso $a$ aparece en las dos.`),
  // g y alfa
  Q('gibbs-1', 'gibbs', 1, T`Te dan $g(T,p)=RT\ln p+p\left(b-\frac a{RT}\right)+\varphi(T)$. ¿Cómo sacas la ecuación de estado?`,
    [T`Derivando $g$ respecto de $p$ a $T$ constante`, T`Derivando $g$ respecto de $T$ a $p$ constante`, T`Igualando $g$ a cero`, T`Hace falta conocer antes $\varphi(T)$`],
    T`$dg=-s\,dT+v\,dp$, luego $v=\left(\partial g/\partial p\right)_T=\frac{RT}p+b-\frac a{RT}$. La derivada respecto de $T$ da $-s$, y $\varphi(T)$ solo influye ahí.`),
  Q('gibbs-2', 'gibbs', 3, T`Un gas tiene $g=bT\ln p-\frac a2\left(\frac pT\right)^2+c$. ¿Cuál es su temperatura de Boyle?`,
    [T`Cualquiera: $pv$ no tiene término lineal en $p$`, T`No tiene: $B'$ nunca se anula`, T`$\left(\frac ab\right)^{1/3}$`, T`$\sqrt{\frac ab}$`],
    T`$v=\frac{bT}p-\frac{ap}{T^2}$ y $pv=bT-\frac a{T^2}p^2$. Así que $B'=0$ a toda temperatura. Aquí $b$ hace de $R$, no de covolumen.`),
  // 3.19
  Q('memoria-1', 'memoria', 1, T`¿Cuál es la regla cíclica bien escrita?`,
    [T`$\left(\frac{\partial v}{\partial T}\right)_p=-\frac{\left(\partial p/\partial T\right)_v}{\left(\partial p/\partial v\right)_T}$`, T`$\left(\frac{\partial v}{\partial T}\right)_p=\frac{\left(\partial p/\partial T\right)_v}{\left(\partial p/\partial v\right)_T}$`, T`$\left(\frac{\partial v}{\partial T}\right)_p=-\frac{\left(\partial p/\partial v\right)_T}{\left(\partial p/\partial T\right)_v}$`, T`$\left(\frac{\partial v}{\partial T}\right)_p=\frac{\left(\partial p/\partial v\right)_T}{\left(\partial p/\partial T\right)_v}$`],
    T`Pon $dp=0$ en $dp=p_T\,dT+p_v\,dv$ y despeja. Control con el gas ideal: $-\frac{R/v}{-RT/v^2}=\frac vT$, positivo, como tiene que ser.`),
  Q('memoria-2', 'memoria', 2, T`Has deducido un $T_B$ y quieres comprobarlo sin rehacer la cuenta. ¿Qué control detecta más errores?`,
    [T`Unidades de $T$, y $T_B\approx3{,}4\,T_c$ si es van der Waals`, T`Ver que $T_B$ quede por debajo de $T_c$`, T`Ver que $T_B$ quede por encima de $T_{i,\max}$`, T`Ver si $Z_c=\frac38$`],
    T`Las unidades cazan los exponentes mal puestos, y el orden de magnitud cuenta el resto. $T_B$ está siempre entre $T_c$ y $T_{i,\max}$ en estas ecuaciones, así que los otros dos controles están al revés.`),
];

const EX26 = 'P2 enero 2026, problema 1', EX25 = 'P2 enero 2025, problema 1', EX24 = 'P2 enero 2024, problema 1 (30 %)', EX22 = 'P2 enero 2022, problema 1 (40 %)', EX21 = 'P2 enero 2021, problema 2 (50 %)', EX20 = 'P2 enero 2020, problema 2';
const derivaciones = [
  // ───── van der Waals, de principio a fin ─────
  D('maxwell-areas', 'maxwell', 2, 'Regla de las áreas de Maxwell', null, T`Demuestra que, en una isoterma con $T<T_c$, la presión de cambio de fase cumple $p_{sat}(v_V-v_L)=\int_{v_L}^{v_V}p\,dv$.`,
    'El área del rectángulo bajo la recta horizontal es la misma que el área bajo la isoterma ondulada: los dos lóbulos son iguales. Vale para cualquier ecuación de estado, no solo la de van der Waals.',
    P(T`Líquido y vapor conviven en la misma olla y ninguno se come al otro. $g$ es lo que marca hacia dónde se pasan las moléculas, como la altura del agua en dos cubos unidos por un tubo: si nadie se mueve, están a la misma altura.`, 'Escribe la condición de equilibrio entre las dos fases a la misma T y p.', T`g_V-g_L=0`, 'A T y p dadas, la masa pasa de una fase a otra hasta que los potenciales de Gibbs específicos se igualan.', [T`h_V-h_L=0`, 'La entalpía salta en el cambio de fase: esa diferencia es el calor latente'], [T`s_V-s_L=0`, 'La entropía también salta: vale l/T'], [T`u_V-u_L=0`, 'La energía interna no se iguala entre fases']),
    P(T`Vamos a recorrer la curva desde el líquido hasta el vapor sumando lo que cambia $g$ a cada pasito. A temperatura fija solo cambia por la presión, y cada pasito aporta $v$ por lo que suba $p$.`, 'Expresa esa diferencia como una integral a lo largo de la isoterma.', T`g_V-g_L=\int_L^Vv\,dp`, T`$dg=-s\,dT+v\,dp$ y en la isoterma $dT=0$.`, [T`g_V-g_L=\int_L^Vp\,dv`, 'Has cambiado los papeles: la diferencial de g lleva v dp'], [T`g_V-g_L=p_{sat}(v_V-v_L)`, 'Eso es solo un rectángulo del dibujo: el trabajo a presión constante, no el cambio de g']),
    P(T`El dibujo tiene la presión en vertical y el volumen en horizontal, así que interesa medir áreas en vertical. El área de un lado de la curva más la del otro forman rectángulos: de ahí sale el cambio.`, T`Pasa la integral en $dp$ a una integral en $dv$.`, T`\int_L^Vv\,dp=p_{sat}(v_V-v_L)-\int_{v_L}^{v_V}p\,dv`, T`$v\,dp=d(pv)-p\,dv$, y los dos extremos están a la misma presión $p_{sat}$.`, [T`\int_L^Vv\,dp=p_{sat}(v_V-v_L)+\int_{v_L}^{v_V}p\,dv`, 'Signo de la integración por partes'], [T`\int_L^Vv\,dp=-\int_{v_L}^{v_V}p\,dv`, 'Falta el término de frontera d(pv)']),
    P(T`Dos formas de ir de líquido a vapor: por la curva ondulada o en línea recta. Si $g$ acaba donde empezó, las dos áreas tienen que valer lo mismo. Lo que sobra por arriba tapa lo que falta por abajo.`, 'Junta las tres líneas.', T`p_{sat}(v_V-v_L)=\int_{v_L}^{v_V}p\,dv`, 'La diferencia de g es cero, así que los dos términos son iguales.', [T`p_{sat}(v_V-v_L)=-\int_{v_L}^{v_V}p\,dv`, 'Al pasar al otro lado el signo ya se compensa'], [T`p_{sat}(v_V-v_L)=0`, 'Sería decir que no hay salto de volumen'])),

  D('critico-vdw', 'critico', 1, 'Punto crítico de van der Waals', 'P2 enero 2024, cuestión 2 (mismo método) · Tema 8', T`Obtén $v_c$, $T_c$ y $p_c$ de un gas de van der Waals en función de $a$, $b$ y $R$.`,
    T`$v_c=3b$, $T_c=\frac{8a}{27Rb}$, $p_c=\frac a{27b^2}$. Control: $\frac{p_cv_c}{RT_c}=\frac38$ sin que quede ninguna constante.`,
    P(T`La pendiente dice cuánto baja la presión al dar un poco más de sitio. En el punto crítico, justo un instante, dar sitio no baja nada: la curva se queda plana como el rellano de una escalera.`, 'Anula la primera derivada en el punto crítico.', T`-\frac{RT_c}{(v_c-b)^2}+\frac{2a}{v_c^3}=0`, 'La isoterma crítica tiene tangente horizontal en C. Se deriva respecto de v con T constante.', [T`-\frac{RT_c}{(v_c-b)^2}-\frac{2a}{v_c^3}=0`, 'La derivada de −a/v² es +2a/v³'], [T`\frac{RT_c}{v_c-b}-\frac{2a}{v_c^3}=0`, 'Falta derivar el primer término'], [T`-\frac{RT_c}{(v_c-b)^2}+\frac{2a}{v_c}=0`, 'Has subido el exponente en vez de bajarlo']),
    P(T`Plana hay muchas: un valle, una cima. El rellano es otra cosa, porque la curva venía bajando y sigue bajando. Eso se escribe pidiendo que tampoco se doble hacia ningún lado.`, 'Anula la segunda derivada.', T`\frac{2RT_c}{(v_c-b)^3}-\frac{6a}{v_c^4}=0`, 'C es también punto de inflexión.', [T`\frac{2RT_c}{(v_c-b)^3}+\frac{6a}{v_c^4}=0`, 'Signo: la derivada de 2a/v³ es −6a/v⁴'], [T`\frac{2RT_c}{(v_c-b)^3}-\frac{2a}{v_c^4}=0`, 'Falta el factor 3 del exponente'], [T`\frac{RT_c}{(v_c-b)^3}-\frac{6a}{v_c^4}=0`, 'Falta el factor 2 del exponente']),
    P(T`Hay dos igualdades y sobran letras. Al dividir una entre otra, lo que aparece igual en las dos se marcha: 6 manzanas a 2 euros entre 3 manzanas a 2 euros es 2, sin saber de manzanas ni de euros.`, 'Divide la primera igualdad entre la segunda.', T`\frac{v_c-b}{2}=\frac{v_c}{3}`, 'Con los términos de a al otro lado, al dividir se van R, la temperatura y a.', [T`\frac{v_c-b}{3}=\frac{v_c}{2}`, 'Has cruzado los coeficientes: el 2 viene del término de tamaño y el 3 del de atracción'], [T`\frac{2}{v_c-b}=\frac{v_c}{3}`, 'Has dividido un lado en un sentido y el otro al revés']),
    P(T`Queda una cuenta de una sola letra. Y dice algo físico: en ese rellano, a cada kilo le toca un volumen triple del que ocuparían las moléculas pegadas unas a otras.`, 'Despeja el volumen crítico.', T`v_c=3b`, T`$3v_c-3b=2v_c$.`, [T`v_c=\frac b3`, 'Despejado al revés: v tiene que ser mayor que b'], [T`v_c=-3b`, 'Signo: 3v − 2v = 3b, positivo']),
    P(T`Ya sabes el sitio; ahora toca la temperatura. Cualquiera de las dos igualdades sirve, y la primera tiene los exponentes más pequeños.`, 'Lleva ese volumen a la primera ecuación y saca la temperatura crítica.', T`\frac{RT_c}{4b^2}=\frac{2a}{27b^3}\;\Rightarrow\;T_c=\frac{8a}{27Rb}`, T`$v_c-b=2b$ y $v_c^3=27b^3$.`, [T`\frac{RT_c}{2b}=\frac{2a}{27b^3}\;\Rightarrow\;T_c=\frac{4a}{27Rb^2}`, 'Has olvidado elevar al cuadrado (v−b); además las unidades no dan kelvin'], [T`\frac{RT_c}{4b^2}=\frac{2a}{9b^3}\;\Rightarrow\;T_c=\frac{8a}{9Rb}`, 'El cubo de 3b es 27b³, no 9b³'], [T`\frac{RT_c}{9b^2}=\frac{2a}{27b^3}\;\Rightarrow\;T_c=\frac{2a}{3Rb}`, 'Has puesto v_c donde iba v_c − b']),
    P(T`El rellano está en la curva, así que cumple la ecuación de siempre. Metes su volumen y su temperatura y lee la presión: el tamaño empuja 4 partes, la atracción se lleva 3 y queda 1.`, 'Lleva los dos valores a la ecuación de estado y saca la presión crítica.', T`p_c=\frac{RT_c}{2b}-\frac{a}{9b^2}=\frac{4a}{27b^2}-\frac{3a}{27b^2}=\frac{a}{27b^2}`, 'C es un punto de la isoterma, así que cumple la ecuación original.', [T`p_c=\frac{RT_c}{2b}+\frac{a}{9b^2}=\frac{7a}{27b^2}`, 'Signo de la atracción'], [T`p_c=\frac{RT_c}{2b}-\frac{a}{3b^2}=-\frac{5a}{27b^2}`, 'No has elevado v_c al cuadrado: sale presión negativa'], [T`p_c=\frac{RT_c}{3b}-\frac{a}{9b^2}=-\frac{a}{81b^2}`, 'En el primer término va v_c − b = 2b, no v_c'])),

  D('inverso-vdw', 'inverso', 1, 'a, b y R de van der Waals con el punto crítico', 'Tema 8 (mismo método que P2 enero 2025, 1a)', T`Expresa $b$, $a$ y $R$ de un gas de van der Waals en función de $p_c$, $v_c$ y $T_c$, y calcula $Z_c$.`,
    T`$Z_c=0{,}375$ para todo gas de van der Waals. Los reales están entre $0{,}23$ y $0{,}31$: por eso nunca se usan a la vez $R$ y $v_c$ medidos.`,
    P(T`Antes ibas de las moléculas al punto crítico. En el laboratorio es al revés: ves desaparecer la raya entre líquido y vapor, apuntas el volumen y de ahí sacas cuánto abultan.`, T`Saca $b$ del volumen crítico.`, T`b=\frac{v_c}{3}`, T`Directo de $v_c=3b$.`, [T`b=3v_c`, 'Despejado al revés: b es más pequeño que cualquier v'], [T`b=\frac{v_c}{2}`, 'Ese es el de Dieterici']),
    P(T`La presión crítica guarda el rastro de lo que se atraen. Con $b$ ya conocida, solo queda despejar una letra.`, T`Saca $a$ de la presión crítica.`, T`a=27b^2p_c=3p_cv_c^2`, T`$27\cdot\frac{v_c^2}9=3v_c^2$.`, [T`a=27b^2p_c=9p_cv_c^2`, 'Al sustituir b, el 3 va al cuadrado: 27/9'], [T`a=27b^2p_c=3p_cv_c`, 'Has perdido un volumen: a va en Pa·m⁶/kg²']),
    P(T`Sale hasta la $R$, que parecía intocable. Es el aviso de que el modelo tiene dos mandos y le estás imponiendo tres datos.`, T`Saca $R$ de la temperatura crítica.`, T`R=\frac{8a}{27bT_c}=\frac{8p_cv_c}{3T_c}`, 'Se sustituyen a y b ya expresadas con el punto crítico.', [T`R=\frac{27a}{8bT_c}=\frac{243p_cv_c}{8T_c}`, 'Has invertido el factor 8/27'], [T`R=\frac{8a}{27bT_c}=\frac{3p_cv_c}{8T_c}`, 'Al sustituir: 24·3/27 = 8/3, no 3/8'], [T`R=\frac{p_cv_c}{T_c}`, 'Eso sería un gas ideal en el punto crítico']),
    P(T`Este número dice cuánto se aprieta el gas respecto a uno perfecto. Que salga siempre el mismo es una promesa del modelo, y los gases de verdad no la cumplen del todo.`, T`Calcula el factor de compresibilidad crítico.`, T`Z_c=\frac{p_cv_c}{RT_c}=\frac38`, 'Sale un número: no depende del gas.', [T`Z_c=\frac{p_cv_c}{RT_c}=\frac83`, 'Es el inverso. Cerca del crítico manda la atracción y Z < 1'], [T`Z_c=\frac{p_cv_c}{RT_c}=1`, 'Solo sería 1 en un gas ideal'])),

  D('reducida-vdw', 'reducidas', 1, 'Van der Waals en variables reducidas', 'Tema 8 (mismo método que P2 enero 2025, 1c)', T`Escribe la ecuación de van der Waals en función de $p_r$, $v_r$ y $T_r$.`,
    T`En $(1,1,1)$: $4\cdot\frac23=\frac83$. No queda ninguna constante del gas, y esa es la base de los estados correspondientes.`,
    P(T`Es como pasar de metros a «alturas de persona»: una puerta mide 1,2 personas en cualquier país. Aquí la unidad de cada cosa es su propio valor crítico.`, T`Sustituye las constantes por sus valores críticos y las variables por las reducidas.`, T`\left(p_rp_c+\frac{3p_cv_c^2}{v_r^2v_c^2}\right)\left(v_rv_c-\frac{v_c}{3}\right)=\frac{8p_cv_c}{3T_c}\,T_rT_c`, T`$a=3p_cv_c^2$, $b=\frac{v_c}3$, $R=\frac{8p_cv_c}{3T_c}$.`, [T`\left(p_rp_c+\frac{3p_cv_c^2}{v_r^2}\right)\left(v_rv_c-\frac{v_c}{3}\right)=\frac{8p_cv_c}{3T_c}\,T_rT_c`, 'Has reducido v en el paréntesis de la derecha, pero no en a/v²'], [T`\left(p_rp_c+\frac{3p_cv_c^2}{v_r^2v_c^2}\right)\left(v_rv_c-3v_c\right)=\frac{8p_cv_c}{3T_c}\,T_rT_c`, 'b es v_c/3, no 3v_c']),
    P(T`Todo lo que lleva la marca del gas concreto sale fuera de los paréntesis. Lo que queda dentro son números sin apellidos.`, 'Saca factor común en cada paréntesis.', T`p_cv_c\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,p_cv_cT_r`, 'Del primero sale la presión crítica, del segundo el volumen crítico y la temperatura crítica se cancela.', [T`p_cv_c\left(p_r+\frac{1}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,p_cv_cT_r`, 'El 3 de a = 3p_c v_c² no se va'], [T`p_cv_c\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,p_cv_cT_cT_r`, 'La temperatura crítica se cancela con la que trae R']),
    P(T`A los dos lados sobra lo mismo, y se va. Ya no hay forma de saber si la ecuación habla de nitrógeno o de agua, y por eso los datos de uno valen para el otro.`, 'Escribe la ecuación reducida.', T`\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,T_r`, 'Se divide todo entre el producto de presión y volumen críticos.', [T`\left(p_r+\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=T_r`, 'En (1,1,1) daría 8/3 = 1: falta el 8/3'], [T`\left(p_r-\frac{3}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,T_r`, 'Signo: la atracción suma al lado de p']),
    P(T`En el punto crítico todo vale 1: volumen, presión y temperatura. Si la ecuación no se cumple ahí, algo se perdió por el camino. Diez segundos y duermes tranquilo.`, 'Comprueba en el punto crítico.', T`(1+3)\left(1-\frac13\right)=4\cdot\frac23=\frac83`, 'El punto crítico pertenece a la curva, con las tres variables reducidas iguales a 1.', [T`(1+3)\left(1-\frac13\right)=\frac43`, 'Cuatro por dos tercios son ocho tercios'], [T`(1+3)\left(1-\frac13\right)=1`, 'No tiene que dar 1: tiene que igualar al lado derecho'])),

  D('virial-vdw', 'virial', 1, 'Coeficientes del virial de van der Waals', 'P2 enero 2026, cuestión 2 (primer paso)', T`Desarrolla $pv$ de un gas de van der Waals en potencias de $1/v$ hasta el tercer término.`,
    T`$A=RT$, $B=RTb-a$, $C=RTb^2$. El siguiente sería $D=RTb^3$. La atracción solo toca $B$.`,
    P(T`En un gas perfecto $pv$ no cambia nunca a temperatura fija. Así que miras $pv$ y todo lo que se mueva es culpa de las moléculas. $b/v$ es la fracción del sitio que ocupan: en el aire que respiras, una milésima y pico.`, T`Multiplica la ecuación por $v$ y déjala lista para la serie.`, T`pv=\frac{RT}{1-b/v}-\frac av`, 'En el primer término se divide numerador y denominador entre v.', [T`pv=\frac{RT}{1-b/v}-\frac a{v^2}`, 'No has multiplicado por v el término de atracción'], [T`pv=\frac{RT}{1-v/b}-\frac av`, 'La fracción pequeña es b/v; con v/b la serie no converge'], [T`pv=\frac{RT}{v-b}-\frac av`, 'No has multiplicado por v el primer término']),
    P(T`Dividir entre 0,99 es casi sumar un 1 %: sale 1,0101. Y si quieres afinar, añades el 1 % del 1 %. Eso es la serie: correcciones cada vez más pequeñas.`, 'Desarrolla la fracción en serie.', T`pv=RT\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)-\frac av`, T`Serie geométrica con razón $\frac bv<1$.`, [T`pv=RT\left(1-\frac bv+\frac{b^2}{v^2}+\cdots\right)-\frac av`, 'Los signos alternos son de 1/(1+x)'], [T`pv=RT\left(1+\frac bv+\frac{b^2}{2v^2}+\cdots\right)-\frac av`, 'El 1/2 es de la exponencial, no de la geométrica']),
    P(T`Pones juntos los efectos que se notan igual de lejos. Con $1/v$ van los choques de dos moléculas; con $1/v^2$, los de tres a la vez, que son mucho más raros.`, 'Agrupa por potencias de 1/v.', T`pv=RT+\frac{RTb-a}{v}+\frac{RTb^2}{v^2}+\cdots`, 'La atracción tiene un solo término y va con el de 1/v.', [T`pv=RT+\frac{RTb+a}{v}+\frac{RTb^2}{v^2}+\cdots`, 'La atracción resta'], [T`pv=RT+\frac{RTb-a}{v}+\frac{RTb^2-a}{v^2}+\cdots`, 'Has contado la atracción dos veces'], [T`pv=RT+\frac{RTb-a}{v}+\frac{(RTb)^2}{v^2}+\cdots`, 'RT multiplica a toda la serie, no va elevado']),
    P(T`Cada letra tiene su papel: $A$ es el gas perfecto, $B$ el pulso entre estorbarse y atraerse de dos en dos, $C$ lo que añade un tercero.`, 'Lee los tres coeficientes.', T`A=RT,\quad B=RTb-a,\quad C=RTb^2`, 'Comparando con la definición del primer desarrollo.', [T`A=RT,\quad B=b-\frac a{RT},\quad C=b^2`, 'Mezclas convenios: esos B y C son los de Z, pero A es el de pv'], [T`A=1,\quad B=RTb-a,\quad C=RTb^2`, 'A es el límite de pv al diluir, o sea RT'])),

  D('b-bprima', 'virial-p', 2, 'Del desarrollo en 1/v al desarrollo en p', 'P2 enero 2026, problema 1b (relación general)', T`Relaciona $A'$, $B'$ y $C'$ con $A$, $B$ y $C$.`,
    T`$A'=RT$, $B'=\frac B{RT}$, $C'=\frac{RTC-B^2}{(RT)^3}$. Control con $a=0$: $B=RTb$, $C=RTb^2$ y $C'=0$.`,
    P(T`El manómetro da presiones, no volúmenes por kilo. Para pasar la corrección al idioma del manómetro, primero hay que saber cuánto vale $p$ con las letras que ya tienes.`, 'Escribe la presión con el primer desarrollo.', T`p=\frac Av+\frac B{v^2}+\cdots`, 'Se divide el desarrollo de pv entre v.', [T`p=A+\frac B{v}+\cdots`, 'Eso es pv, no p'], [T`p=\frac Av+\frac B{v}+\cdots`, 'Cada potencia sube en uno al dividir entre v']),
    P(T`Solo interesa llegar hasta $1/v^2$. Al elevar al cuadrado, lo grande por lo grande cae ahí; lo demás es polvo.`, T`Calcula $p^2$ hasta el orden que hace falta.`, T`p^2=\frac{A^2}{v^2}+\cdots`, T`Los demás términos ya son de orden $\frac1{v^3}$ y no influyen en $C'$.`, [T`p^2=\frac{A^2}{v}+\cdots`, 'El cuadrado también eleva a v'], [T`p^2=\frac{A^2+B^2}{v^2}+\cdots`, 'B² va con 1/v⁴']),
    P(T`Aquí está la trampa de todo el asunto. La presión lleva dentro una segunda parte pequeñita, y al multiplicarla por $B'$ se cuela en el piso de arriba.`, T`Sustituye en el desarrollo en $p$ y agrupa.`, T`pv=A'+\frac{B'A}{v}+\frac{B'B+C'A^2}{v^2}+\cdots`, 'El segundo término de p, multiplicado por B′, cae también en 1/v².', [T`pv=A'+\frac{B'A}{v}+\frac{C'A^2}{v^2}+\cdots`, 'Has perdido el producto B′B: es el fallo más frecuente'], [T`pv=A'+\frac{B'A}{v}+\frac{B'B+C'A}{v^2}+\cdots`, 'C′ multiplica a p², que da A²']),
    P(T`Dos descripciones de la misma curva tienen que coincidir trozo a trozo. Si una dijera «3 euros y 20 céntimos» y la otra «3 euros y 50», no hablarían de lo mismo.`, 'Iguala potencia a potencia con el primer desarrollo.', T`A'=A,\quad B'A=B,\quad B'B+C'A^2=C`, 'Dos series iguales para todo v tienen los mismos coeficientes.', [T`A'=A,\quad B'=B,\quad B'B+C'A^2=C`, 'B′ va multiplicada por A'], [T`A'=A,\quad B'A=B,\quad C'A^2=C`, 'Falta B′B en el tercero']),
    P(T`Ya es despejar. Fíjate en el $-B^2$: es la parte que se coló antes, que hay que devolver.`, T`Despeja $B'$ y $C'$ con $A=RT$.`, T`B'=\frac B{RT},\quad C'=\frac{RT\,C-B^2}{(RT)^3}`, T`$C'=\frac{C-B^2/A}{A^2}$, y se multiplica arriba y abajo por $A$.`, [T`B'=\frac B{RT},\quad C'=\frac{C}{(RT)^2}`, 'Falta restar B²'], [T`B'=\frac B{RT},\quad C'=\frac{RT\,C+B^2}{(RT)^3}`, 'B′B pasa restando'], [T`B'=\frac B{RT},\quad C'=\frac{C-B^2}{(RT)^2}`, 'C y B² no tienen las mismas unidades: B² va dividido entre RT'])),

  D('boyle-vdw', 'boyle', 1, 'Temperatura de Boyle de van der Waals', 'P2 enero 2026, cuestión 2 (8 %)', T`Obtén la temperatura de Boyle de un gas de van der Waals y exprésala también con $T_c$.`,
    T`$T_B=\frac a{Rb}=3{,}375\,T_c$. Las unidades cierran: $a/b$ es J/kg y al dividir entre $R$ quedan kelvin.`,
    P(T`Buscamos la temperatura a la que, al empezar a apretar, el gas ni cede de más ni se resiste de más. En la gráfica de $pv$, la curva sale del eje sin subir ni bajar.`, 'Escribe la definición como un límite.', T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_{T_B}=0`, 'La isoterma de Boyle sale horizontal en el diagrama de Amagat.', [T`\lim_{p\to0}\left(\frac{\partial v}{\partial p}\right)_{T_B}=0`, 'Es la pendiente de pv, no la de v (que a presión nula es infinita)'], [T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial T}\right)_{p}=0`, 'Se deriva respecto de p a temperatura constante; esa otra vale R']),
    P(T`La pendiente en el arranque es lo único que queda cuando la presión es casi nula. Los otros términos llevan $p$ y se apagan.`, 'Deriva el desarrollo en p y toma el límite.', T`\left(\frac{\partial(pv)}{\partial p}\right)_T=B'+2C'p+\cdots`, T`Los coeficientes solo dependen de $T$. Con $p\to0$ queda $B'(T_B)=0$, que equivale a $B(T_B)=0$.`, [T`\left(\frac{\partial(pv)}{\partial p}\right)_T=RT+B'+2C'p+\cdots`, 'A′ = RT es constante a T fija: su derivada es cero'], [T`\left(\frac{\partial(pv)}{\partial p}\right)_T=B'+C'p+\cdots`, 'Falta el 2 al derivar p²']),
    P(T`$RTb$ es lo que se estorban, $a$ lo que se atraen. Calentar hace crecer lo primero y deja igual lo segundo: en algún momento empatan.`, 'Escribe el segundo coeficiente del virial de van der Waals.', T`B=RTb-a`, T`De $pv=\frac{RT}{1-b/v}-\frac av$ con la serie geométrica.`, [T`B=RTb+a`, 'Con signo más nunca habría temperatura de Boyle'], [T`B=RT-ab`, 'El covolumen multiplica a RT, no a la atracción']),
    P(T`Empate. A esa temperatura los dos efectos valen lo mismo, y se despeja en una línea.`, 'Anúlalo y despeja.', T`T_B=\frac{a}{Rb}`, T`$RT_Bb=a$.`, [T`T_B=\frac{ab}{R}`, 'b pasa dividiendo'], [T`T_B=\frac{2a}{Rb}`, 'Esa es la máxima temperatura de inversión'], [T`T_B=\sqrt{\frac{a}{Rb}}`, 'La raíz es de Berthelot']),
    P(T`Comparada con la crítica se ve lo lejos que está. El nitrógeno licúa por debajo de 126 K y no empata hasta los 426, según el modelo.`, 'Exprésala con la temperatura crítica.', T`T_B=\frac{27}{8}\,T_c`, T`$\frac a{Rb}=\frac{27}8T_c$, de $T_c=\frac{8a}{27Rb}$.`, [T`T_B=\frac{8}{27}\,T_c`, 'Invertido: saldría por debajo de la crítica'], [T`T_B=\frac{27}{4}\,T_c`, 'Ese es el factor de la máxima inversión'])),

  D('amagat-vdw', 'amagat', 2, 'Temperatura de Amagat de van der Waals', 'Segundo examen, enero 2018, cuestión 2', T`La temperatura de Amagat $T_A$ anula el tercer coeficiente, $C'$, del desarrollo en $p$. Hállala para van der Waals y compárala con la de Boyle.`,
    T`$T_A=\frac{T_B}2$. Entre $T_A$ y $T_B$ la parábola $RT+B'p+C'p^2$ tiene $B'<0$ y $C'>0$: baja y luego sube, como toca.`,
    P(T`Si apretar un poco hace ceder al gas y apretar mucho lo pone duro, la curva tiene un fondo. $C'$ es lo que la dobla hacia arriba. La pregunta es a qué temperatura deja de doblarse.`, T`Escribe $C'$ con los coeficientes del primer desarrollo.`, T`C'=\frac{RT\,C-B^2}{(RT)^3}`, T`Se obtiene sustituyendo $p=\frac{RT}v+\frac B{v^2}$ en el desarrollo en $p$.`, [T`C'=\frac{C}{(RT)^2}`, 'Falta −B². Con esta expresión no habría solución: C nunca se anula'], [T`C'=\frac{RT\,C-B}{(RT)^3}`, 'B va al cuadrado']),
    P(T`Vas a restar dos cosas casi iguales. Pon paréntesis y no te fíes de la cabeza: aquí se pierden más puntos que en toda la física.`, T`Sustituye $B=RTb-a$ y $C=RTb^2$ en el numerador.`, T`RT\,C-B^2=R^2T^2b^2-(RTb-a)^2`, 'Ojo al paréntesis: el cuadrado afecta a los dos términos.', [T`RT\,C-B^2=R^2T^2b^2-R^2T^2b^2-a^2`, 'Falta el doble producto del cuadrado'], [T`RT\,C-B^2=RTb^2-(RTb-a)^2`, 'C ya lleva una RT y se multiplica por otra']),
    P(T`Lo grande desaparece y queda una expresión corta. Se lee sola: será positiva cuando el gas esté lo bastante caliente.`, 'Desarrolla y simplifica.', T`RT\,C-B^2=a\,(2RTb-a)`, T`Los $R^2T^2b^2$ se van y queda $2RTab-a^2$.`, [T`RT\,C-B^2=a\,(a-2RTb)`, 'El menos de delante cambia los dos signos'], [T`RT\,C-B^2=a\,(RTb-a)`, 'El doble producto lleva un 2'], [T`RT\,C-B^2=-a\,(2RTb+a)`, 'El doble producto de (x − a)² es −2ax, y con el menos de delante suma']),
    P(T`La mitad exacta que la de Boyle. Por encima de esta temperatura el gas acaba poniéndose duro a la segunda; por debajo, la aproximación ya no da un fondo.`, T`Anula $C'$ y compara con Boyle.`, T`T_A=\frac{a}{2Rb}=\frac{T_B}{2}`, T`$2RT_Ab=a$, y $T_B=\frac a{Rb}$.`, [T`T_A=\frac{2a}{Rb}=2T_B`, 'El 2 pasa dividiendo; el doble de Boyle es la inversión máxima'], [T`T_A=\frac{a}{Rb}=T_B`, 'A la temperatura de Boyle C′ vale a²/(RT)³, no cero'])),

  D('minimos-amagat', 'amagat', 3, 'Los mínimos de las isotermas de Amagat', 'Propio (diagrama de Amagat del tema 8)', T`Halla dónde está el mínimo de $pv$ en una isoterma de van der Waals y comprueba que se va a $p=0$ a la temperatura de Boyle.`,
    T`Con $T=T_B$ sale $\frac bv=0$, o sea $v\to\infty$ y $p\to0$. Con $T>T_B$ no hay solución: no hay mínimo. Cerca de Boyle coincide con $p_{\min}\approx-\frac{B'}{2C'}$.`,
    P(T`En vez del volumen usa cuántas moléculas hay por metro cúbico. Es la misma información, pero crece al apretar y las cuentas salen con menos fracciones.`, T`Escribe $pv$ con la variable $x=\frac1v$.`, T`pv=\frac{RT}{1-bx}-ax`, 'A T constante, pv depende solo de x.', [T`pv=\frac{RT}{1-bx}-ax^2`, 'Al multiplicar por v, la atracción pierde una potencia'], [T`pv=\frac{RT}{x-b}-ax`, 'v − b no es x − b']),
    P(T`El fondo de la curva es donde $pv$ deja de bajar y aún no sube. Moverse en densidad o en presión da igual: el sitio es el mismo.`, T`Deriva respecto de $x$.`, T`\frac{d(pv)}{dx}=\frac{RTb}{(1-bx)^2}-a`, T`Buscar el mínimo en $x$ vale: a $T$ constante $p$ crece con $x$, y los extremos coinciden.`, [T`\frac{d(pv)}{dx}=-\frac{RTb}{(1-bx)^2}-a`, 'El menos del exponente se compensa con el de −bx'], [T`\frac{d(pv)}{dx}=\frac{RT}{(1-bx)^2}-a`, 'Falta la derivada interior, b']),
    P(T`A la derecha aparece la temperatura del gas partida por la de Boyle. Un 1 significa «empate», y todo se mide respecto a ese empate.`, 'Iguala a cero y escribe el resultado con la temperatura de Boyle.', T`(1-bx)^2=\frac{RTb}{a}=\frac{T}{T_B}`, T`$T_B=\frac a{Rb}$.`, [T`(1-bx)^2=\frac{a}{RTb}=\frac{T_B}{T}`, 'Has despejado al revés: el paréntesis tiene que ser menor que 1'], [T`1-bx=\frac{RTb}{a}=\frac{T}{T_B}`, 'Has perdido el cuadrado']),
    P(T`Con el gas al 81 % de su temperatura de Boyle, la raíz es 0,9 y las moléculas ocupan la décima parte del sitio. Al llegar al 100 % ya no ocupan nada: el fondo se ha ido al vacío.`, 'Despeja el volumen del mínimo.', T`\frac{b}{v}=1-\sqrt{\frac{T}{T_B}}`, 'Se toma la raíz positiva, porque v > b.', [T`\frac{b}{v}=1+\sqrt{\frac{T}{T_B}}`, 'Con el signo más saldría v < b'], [T`\frac{b}{v}=\sqrt{\frac{T}{T_B}}`, 'Falta el 1: a T_B daría v = b en vez de infinito'])),

  D('ciclica-inversion', 'inversion', 2, 'Condición de inversión sin despejar v', 'Tema 8 (se usa en 2024 y 2025)', T`Demuestra que $\mu_{JK}=0$ equivale a $T\left(\frac{\partial p}{\partial T}\right)_v+v\left(\frac{\partial p}{\partial v}\right)_T=0$.`,
    T`Con un gas ideal es una identidad: $\frac{RT}v-\frac{RT}v=0$. Está siempre «en inversión», como debe.`,
    P(T`Al pasar por la válvula hay un tira y afloja. Se equilibra cuando el gas, al calentarlo, se hincha justo en proporción: un 1 % más caliente, un 1 % más grande.`, T`Escribe la condición con $\left(\partial v/\partial T\right)_p$.`, T`T${vT}=v`, T`Es anular el corchete de $\mu_{JK}$.`, [T`T${vT}=-v`, 'El corchete es una resta: los dos términos se igualan'], [T`T${pT}=p`, T`Eso anula $\left(\partial u/\partial v\right)_T$, no $\mu_{JK}$`]),
    P(T`No sabes despejar $v$, pero sí apretar y calentar por separado. Un gas se hincha tanto como empuje de más al calentarlo y tan poco como duro esté: lo uno entre lo otro.`, 'Saca esa derivada de la diferencial de p a presión constante.', T`${vT}=-\frac{${pT}}{${pv}}`, T`$0=\left(\frac{\partial p}{\partial T}\right)_vdT+\left(\frac{\partial p}{\partial v}\right)_Tdv$.`, [T`${vT}=\frac{${pT}}{${pv}}`, 'Las derivadas parciales no se cancelan como fracciones: hay un signo menos'], [T`${vT}=-\frac{${pv}}{${pT}}`, 'Esa es la inversa']),
    P(T`Quitas denominadores y ya no hace falta despejar nada. Solo derivas $p$, que es lo que el modelo te da hecho.`, 'Sustituye y pasa todo a un lado.', T`T${pT}+v${pv}=0`, T`Válido mientras $\left(\partial p/\partial v\right)_T\neq0$, es decir, fuera del punto crítico.`, [T`T${pT}-v${pv}=0`, 'Los dos sumandos serían positivos: nunca habría inversión'], [T`v${pT}+T${pv}=0`, 'Has cruzado T y v; mira las unidades'])),

  D('inversion-vdw', 'inversion', 2, 'Temperatura de inversión de van der Waals', 'Tema 8', T`Halla $T_i$ de un gas de van der Waals en función de $v$, y su valor máximo.`,
    T`$T_{i,\max}=\frac{2a}{Rb}=2T_B=6{,}75\,T_c$. Como $1-\frac bv$ crece con $v$, el máximo está en $v\to\infty$, a presión nula.`,
    P(T`¿Cuánto sube la presión si calientas sin dejar que se mueva el émbolo? Solo cuenta el trajín de las moléculas. Lo que se atraen, en este modelo, no depende de la temperatura.`, T`Calcula $T\left(\partial p/\partial T\right)_v$.`, T`T${pT}=\frac{RT}{v-b}`, 'La atracción de van der Waals no depende de T y desaparece al derivar.', [T`T${pT}=\frac{RT}{v-b}-\frac a{v^2}`, 'Eso es p: a/v² no depende de T y su derivada es cero'], [T`T${pT}=\frac{R}{v-b}`, 'Falta multiplicar por T']),
    P(T`Ahora al revés: temperatura quieta y un poco más de sitio. El empuje cae y la atracción también se afloja; por eso salen con signos distintos.`, T`Calcula $v\left(\partial p/\partial v\right)_T$.`, T`v${pv}=-\frac{RTv}{(v-b)^2}+\frac{2a}{v^2}`, T`$v\cdot\frac{2a}{v^3}=\frac{2a}{v^2}$.`, [T`v${pv}=-\frac{RTv}{(v-b)^2}+\frac{2a}{v^3}`, 'Al multiplicar por v, 2a/v³ pasa a 2a/v²'], [T`v${pv}=-\frac{RTv}{(v-b)^2}-\frac{2a}{v^2}`, 'La derivada de −a/v² es positiva']),
    P(T`Se suman los dos y se pide empate. A un lado se queda lo que calienta, el estorbo; al otro lo que enfría, la atracción.`, 'Suma e iguala a cero, juntando los dos primeros.', T`-\frac{RTb}{(v-b)^2}+\frac{2a}{v^2}=0`, T`$\frac{RT}{v-b}-\frac{RTv}{(v-b)^2}=\frac{RT(v-b-v)}{(v-b)^2}$.`, [T`\frac{RTb}{(v-b)^2}+\frac{2a}{v^2}=0`, 'v − b − v = −b, con menos. Así no habría solución'], [T`-\frac{RTv}{(v-b)^2}+\frac{2a}{v^2}=0`, 'Has perdido el término de la derivada respecto de T']),
    P(T`Despejas y sale una temperatura para cada densidad. Cuanto más diluido va el gas, más cerca de 1 está el paréntesis.`, 'Despeja la temperatura.', T`T_i=\frac{2a}{Rb}\left(\frac{v-b}{v}\right)^2`, 'Hay una temperatura de inversión para cada volumen.', [T`T_i=\frac{2a}{Rb}\left(\frac{v}{v-b}\right)^2`, 'Fracción invertida: el máximo estaría en v = b'], [T`T_i=\frac{2a}{Rb}\,\frac{v-b}{v}`, 'Esa es la de Dieterici: aquí va al cuadrado']),
    P(T`Diluido del todo es cuando más aguanta enfriándose. Por encima de esa temperatura, ni la mejor válvula del mundo lo enfría.`, 'Haz v tender a infinito.', T`T_{i,\max}=\frac{2a}{Rb}=\frac{27}{4}\,T_c`, T`$\frac a{Rb}=\frac{27}8T_c$.`, [T`T_{i,\max}=\frac{2a}{Rb}=\frac{27}{8}\,T_c`, 'Ese factor es el de Boyle: falta multiplicar por 2'], [T`T_{i,\max}=\frac{a}{Rb}=\frac{27}{8}\,T_c`, 'Has perdido el 2 y te ha salido Boyle'])),

  D('inversion-max-virial', 'inversion-max', 2, 'La máxima inversión con dos términos del virial', 'Tema 8, expresión alternativa', T`Con $v=\frac{RT}p+B'(T)$, halla $\mu_{JK}$ a baja presión y la condición de la máxima temperatura de inversión. Aplícala a van der Waals.`,
    T`Geométricamente, la recta desde el origen es tangente a $B'(T)$. Coincide con el límite $v\to\infty$ de la curva completa.`,
    P(T`A presión bajísima basta con el gas perfecto más un pellizco, $B'$. Toda la diferencia entre gases está en ese pellizco y en cómo cambia con la temperatura.`, T`Deriva respecto de $T$ y multiplica por $T$.`, T`T${vT}=\frac{RT}p+T\frac{dB'}{dT}`, 'B′ solo depende de T, así que su derivada es total.', [T`T${vT}=\frac{R}p+T\frac{dB'}{dT}`, 'Has multiplicado por T solo el segundo término'], [T`T${vT}=\frac{RT}p+\frac{dB'}{dT}`, 'Has multiplicado por T solo el primero']),
    P(T`El gas perfecto ni se enfría ni se calienta en una válvula, así que su parte tiene que desaparecer. Si no se te va, has multiplicado mal.`, T`Resta $v$ para tener $\mu_{JK}$.`, T`c_p\,\mu_{JK}=T\frac{dB'}{dT}-B'`, T`Los $\frac{RT}p$ se cancelan: el gas ideal no aporta nada.`, [T`c_p\,\mu_{JK}=T\frac{dB'}{dT}+B'`, 'v resta entero, también su B′'], [T`c_p\,\mu_{JK}=\frac{RT}p+T\frac{dB'}{dT}-B'`, 'El término ideal se tiene que cancelar']),
    P(T`Dos términos: uno enfría y pierde fuerza al calentar; el otro, el tamaño, calienta siempre igual. Con nitrógeno a 300 K gana el primero, 3,9 contra 1,4.`, T`Sustituye $B'=b-\frac a{RT}$ de van der Waals.`, T`c_p\,\mu_{JK}=\frac{2a}{RT}-b`, T`$T\frac{dB'}{dT}=\frac a{RT}$, y al restar $B'$ se suma otro $\frac a{RT}$.`, [T`c_p\,\mu_{JK}=-b`, 'Los dos términos con a se suman, no se cancelan'], [T`c_p\,\mu_{JK}=\frac{a}{RT}-b`, 'Falta el que viene de −B′'], [T`c_p\,\mu_{JK}=b-\frac{2a}{RT}`, 'Signo global: a T baja el gas se tiene que enfriar, μ > 0']),
    P(T`Donde se igualan está la frontera. Es el doble de la de Boyle: dos empates distintos, porque uno compara volúmenes y el otro cómo cambian.`, 'Anula y compara con la temperatura de Boyle.', T`T_{i,\max}=\frac{2a}{Rb}=2T_B`, T`$T_B=\frac a{Rb}$.`, [T`T_{i,\max}=\frac{a}{2Rb}=\frac{T_B}2`, 'El 2 está en el numerador. T_B/2 es la de Amagat'], [T`T_{i,\max}=\sqrt{\frac{2a}{Rb}}`, 'No hay ninguna T²: la raíz es de Berthelot'])),

  D('curva-inversion-vdw', 'curva-inversion', 3, 'Curva de inversión reducida de van der Waals', 'Tema 8', T`A partir de $T_i=\frac{2a}{Rb}\left(1-\frac bv\right)^2$, obtén $T_r(v_r)$ y $p_r(v_r)$ sobre la curva de inversión.`,
    T`Con $v_r\to\infty$: $T_r\to6{,}75$ y $p_r\to0$. Con $v_r=\frac12$: $p_r=0$ y $T_r=0{,}75$. Son los dos extremos de la curva sobre el eje de temperaturas.`,
    P(T`Pasas la frontera entre «enfría» y «calienta» a unidades del propio gas. Un solo dibujo servirá para todos.`, 'Pasa la temperatura de inversión a reducidas.', T`T_r=\frac{27}{4}\left(1-\frac{1}{3v_r}\right)^2`, T`$\frac a{Rb}=\frac{27}8T_c$ y $\frac bv=\frac1{3v_r}$.`, [T`T_r=\frac{27}{8}\left(1-\frac{1}{3v_r}\right)^2`, 'Falta el 2 de 2a/(Rb)'], [T`T_r=\frac{27}{4}\left(1-\frac{3}{v_r}\right)^2`, 'b/v = 1/(3v_r), no 3/v_r']),
    P(T`Nada nuevo, solo ordenar. Merece la pena, porque ese mismo paréntesis se va a cancelar en la línea siguiente.`, 'Escríbela con un solo cociente.', T`T_r=\frac34\left(\frac{3v_r-1}{v_r}\right)^2`, T`El 3 del denominador sale al cuadrado: $\frac{27}{4\cdot9}=\frac34$.`, [T`T_r=\frac94\left(\frac{3v_r-1}{v_r}\right)^2`, 'El 3 que sacas va al cuadrado'], [T`T_r=\frac34\,\frac{3v_r-1}{v_r}`, 'Has perdido el cuadrado']),
    P(T`Sabes la temperatura de cada punto de la frontera; falta su presión. Te la da la ecuación del gas, que en esos puntos también se cumple.`, T`Sustituye en $p_r=\frac{8T_r}{3v_r-1}-\frac3{v_r^2}$.`, T`p_r=\frac{6(3v_r-1)}{v_r^2}-\frac{3}{v_r^2}`, 'Uno de los dos factores 3v_r − 1 se cancela con el denominador.', [T`p_r=\frac{6(3v_r-1)^2}{v_r^2}-\frac{3}{v_r^2}`, 'Falta cancelar un factor con el denominador'], [T`p_r=\frac{6(3v_r-1)}{v_r^2}+\frac{3}{v_r^2}`, 'La atracción resta']),
    P(T`Queda cortísima. Si $v_r=\frac12$ la presión es cero: ahí se cierra la curva por el lado frío.`, 'Simplifica.', T`p_r=\frac{9(2v_r-1)}{v_r^2}`, T`$18v_r-6-3=18v_r-9$.`, [T`p_r=\frac{9(2v_r+1)}{v_r^2}`, '−6 − 3 = −9: el signo es menos'], [T`p_r=\frac{3(6v_r-1)}{v_r^2}`, 'Has restado mal: −6 − 3 = −9'])),

  D('curva-inversion-maximo', 'curva-inversion', 2, 'Presión máxima de inversión', 'Tema 8', T`En la curva $p_r=\frac{9(2v_r-1)}{v_r^2}$, $T_r=\frac34\left(\frac{3v_r-1}{v_r}\right)^2$, halla la mayor presión a la que una válvula puede enfriar.`,
    T`$p_{i,\max}=9p_c$ a $T=3T_c$. Para el nitrógeno son unos 305 bar y 379 K según el modelo.`,
    P(T`La frontera tiene forma de joroba tumbada. Buscas su punta: la presión a partir de la cual la válvula ya no enfría a nadie.`, 'Deriva la presión reducida respecto del volumen reducido.', T`\frac{dp_r}{dv_r}=9\,\frac{2v_r^2-2v_r(2v_r-1)}{v_r^4}`, 'Derivada de un cociente.', [T`\frac{dp_r}{dv_r}=9\,\frac{2v_r^2+2v_r(2v_r-1)}{v_r^4}`, 'En la derivada de un cociente se resta'], [T`\frac{dp_r}{dv_r}=9\,\frac{2}{2v_r}`, 'No se derivan numerador y denominador por separado']),
    P(T`En la punta, moverse un poco no cambia la presión. Sale el volumen crítico, por casualidad del modelo, pero a una temperatura mucho mayor.`, 'Iguala a cero y despeja.', T`2v_r^2-2v_r(2v_r-1)=0\;\Rightarrow\;v_r=1`, T`Queda $2v_r(1-v_r)=0$; la raíz $v_r=0$ no tiene sentido.`, [T`2v_r^2-2v_r(2v_r-1)=0\;\Rightarrow\;v_r=\frac12`, 'Ahí es donde la presión se anula, no donde es máxima'], [T`2v_r^2-2v_r(2v_r-1)=0\;\Rightarrow\;v_r=2`, 'Queda −2v² + 2v = 0, luego v = 1']),
    P(T`Nueve veces la presión crítica. Para el nitrógeno son unos 300 bar: subir de ahí es pagar compresor para calentar el gas.`, 'Calcula la presión y la temperatura en ese punto.', T`p_r=9,\quad T_r=\frac34\cdot2^2=3`, T`$\frac{9(2-1)}1$ y $\frac34\left(\frac{3-1}1\right)^2$.`, [T`p_r=9,\quad T_r=\frac34\cdot2=\frac32`, 'Falta el cuadrado en la temperatura'], [T`p_r=1,\quad T_r=1`, 'v_r = 1 no es el punto crítico: estás en la curva de inversión, no en la isoterma crítica'])),

  D('jk-deduccion', 'joule-kelvin', 1, 'Coeficiente de Joule-Kelvin', 'Tema 8 (punto fijo del temario)', T`Demuestra que $\mu_{JK}=\left(\frac{\partial T}{\partial p}\right)_h=\frac1{c_p}\left[T\left(\frac{\partial v}{\partial T}\right)_p-v\right]$.`,
    T`Gas ideal: $T\alpha=1$ y $\mu=0$. Unidades: m³/kg entre J/(kg K) da K/Pa.`,
    P(T`La energía que lleva encima un gas que circula cambia por dos motivos: porque lo calientas o porque lo empujas. $h$ junta los dos en una cuenta.`, 'Escribe la diferencial de la entalpía.', T`dh=T\,ds+v\,dp`, T`De $h=u+pv$ y $du=T\,ds-p\,dv$.`, [T`dh=T\,ds-p\,dv`, 'Esa es la de u'], [T`dh=T\,ds-v\,dp`, 'Signo: d(pv) aporta +v dp']),
    P(T`$s$ no se mide con ningún aparato. Se cambia por cosas que sí: un termómetro, un manómetro y cuánto se hincha al calentarlo.`, T`Escribe $T\,ds$ con $T$ y $p$ como variables.`, T`T\,ds=c_p\,dT-T${vT}dp`, T`$c_p=T\left(\frac{\partial s}{\partial T}\right)_p$ y la relación de Maxwell $\left(\frac{\partial s}{\partial p}\right)_T=-\left(\frac{\partial v}{\partial T}\right)_p$.`, [T`T\,ds=c_p\,dT+T${vT}dp`, 'La relación de Maxwell que sale de g lleva signo menos'], [T`T\,ds=c_v\,dT-T${vT}dp`, 'Con T y p como variables el calor específico es c_p'], [T`T\,ds=c_p\,dT-${vT}dp`, 'Has olvidado multiplicar por T el segundo término']),
    P(T`Ahora $h$ solo depende de lo que puedes medir. El corchete es la novedad del gas real: en uno perfecto vale cero y $h$ ni se entera de la presión.`, T`Júntalo en $dh$.`, T`dh=c_p\,dT+\left[v-T${vT}\right]dp`, 'Vale para cualquier sustancia pura en una fase.', [T`dh=c_p\,dT+\left[v+T${vT}\right]dp`, 'Has perdido el signo menos de la línea anterior'], [T`dh=c_p\,dT`, 'Eso solo vale en un gas ideal, donde el corchete es cero']),
    P(T`La válvula no regala ni quita energía: $h$ entra igual que sale. Si la presión cambia y $h$ no puede, alguien tiene que pagar, y paga la temperatura.`, T`Impón $dh=0$ y despeja.`, T`\mu_{JK}=\frac{1}{c_p}\left[T${vT}-v\right]`, 'En la válvula la entalpía de entrada y salida es la misma. El corchete cambia de signo al pasar de lado.', [T`\mu_{JK}=\frac{1}{c_p}\left[v-T${vT}\right]`, 'No has cambiado el signo al pasar el término al otro lado'], [T`\mu_{JK}=\frac{1}{c_p}\left[T${vT}+v\right]`, 'v tiene que restar: en un gas ideal el corchete se anula']),
    P(T`La misma línea, más fácil de leer. $T\alpha$ vale 1 en un gas perfecto. Si pasa de 1, se hincha de más al calentarlo, señal de que hay atracción: se enfriará.`, T`Escríbelo con el coeficiente de dilatación $\alpha$.`, T`\mu_{JK}=\frac{v}{c_p}\,(T\alpha-1)`, T`$\alpha=\frac1v\left(\frac{\partial v}{\partial T}\right)_p$.`, [T`\mu_{JK}=\frac{1}{c_p}\,(T\alpha-1)`, 'Falta el volumen que sale factor común'], [T`\mu_{JK}=\frac{v}{c_p}\,(\alpha-1)`, 'α lleva la T delante: α − 1 mezcla unidades'])),

  D('jk-vdw', 'joule-kelvin', 3, 'Joule-Kelvin exacto de van der Waals', 'Propio', T`Halla $\mu_{JK}$ de un gas de van der Waals para cualquier $T$ y $v$, sin despejar $v$.`,
    T`El numerador se anula en $T_i=\frac{2a}{Rb}\left(1-\frac bv\right)^2$. El denominador es proporcional a $-\left(\frac{\partial p}{\partial v}\right)_T$, positivo en estados estables: el signo lo pone el numerador. Con $v\to\infty$ queda $\frac1{c_p}\left(\frac{2a}{RT}-b\right)$.`,
    P(T`Para no despejar $v$ de una ecuación de tercer grado, todo se pone en función de cómo responde $p$. Es lo único que sabes derivar aquí.`, T`Escribe $c_p\mu_{JK}$ solo con derivadas de $p$.`, T`c_p\,\mu_{JK}=-\frac{T${pT}+v${pv}}{${pv}}`, T`Se mete la regla cíclica en $T\left(\frac{\partial v}{\partial T}\right)_p-v$ y se pone común denominador.`, [T`c_p\,\mu_{JK}=\frac{T${pT}+v${pv}}{${pv}}`, 'Falta el menos de la regla cíclica'], [T`c_p\,\mu_{JK}=-\frac{T${pT}-v${pv}}{${pv}}`, 'Al sacar el menos factor común, v·∂p/∂v queda sumando']),
    P(T`Arriba queda la pelea entre atracción y tamaño, la misma de la curva de inversión. Su signo decide si enfría.`, 'Calcula el numerador.', T`T${pT}+v${pv}=\frac{2a}{v^2}-\frac{RTb}{(v-b)^2}`, T`Los dos términos en $RT$ se juntan en $\frac{RT(v-b-v)}{(v-b)^2}$.`, [T`T${pT}+v${pv}=\frac{2a}{v^2}+\frac{RTb}{(v-b)^2}`, 'v − b − v = −b'], [T`T${pT}+v${pv}=\frac{a}{v^2}-\frac{RTb}{(v-b)^2}`, 'La derivada de 1/v² trae un 2']),
    P(T`Abajo está lo duro que es el gas. Cerca del punto crítico se ablanda y este número roza el cero, pero $c_p$ se dispara a la vez: ahí no te fíes de la intuición.`, 'Calcula el denominador.', T`${pv}=\frac{2a}{v^3}-\frac{RT}{(v-b)^2}`, 'Es la misma derivada que se anula en el punto crítico.', [T`${pv}=\frac{2a}{v^3}-\frac{RT}{v-b}`, 'Falta el cuadrado al derivar 1/(v−b)'], [T`${pv}=\frac{2a}{v^3}+\frac{RT}{(v-b)^2}`, 'La derivada de 1/(v−b) es negativa']),
    P(T`Es quitar pisos de fracciones, sin física nueva. Comprueba con el gas muy diluido y volverás a la fórmula corta.`, 'Junta y simplifica.', T`c_p\,\mu_{JK}=v\,\frac{2a(v-b)^2-RTbv^2}{RTv^3-2a(v-b)^2}`, T`Se multiplica arriba y abajo por $v^3(v-b)^2$.`, [T`c_p\,\mu_{JK}=v\,\frac{2a(v-b)^2-RTbv^2}{RTv^3+2a(v-b)^2}`, 'En el denominador la atracción resta'], [T`c_p\,\mu_{JK}=\frac{2a(v-b)^2-RTbv^2}{RTv^3-2a(v-b)^2}`, 'Falta un factor v: el resultado no tendría unidades de volumen'])),

  D('valvula-covolumen', 'jk-z', 1, 'Válvula con un gas de covolumen', 'P2 enero 2024, cuestión 5 (también 2018 y 2022)', T`Un gas cumple $p(v-b)=RT$, con $b$ y $c_p$ constantes. Se estrangula de $p_1$ a $p_2$. Halla la temperatura de salida.`,
    T`$T_2>T_1$: se calienta, porque sin atracción solo queda el efecto del tamaño. Con $b=0$ se recupera el gas ideal, $T_2=T_1$.`,
    P(T`Bolas de billar: ocupan sitio y no se atraen. Pasan por una válvula sin que nadie les dé ni les quite nada, así que la energía de paso no cambia.`, T`Escribe el balance de la válvula en forma diferencial.`, T`c_p\,dT+\left[v-T${vT}\right]dp=0`, 'Régimen estacionario, sin calor ni trabajo en eje y con energías cinética y potencial despreciables: h no cambia.', [T`c_p\,dT=0`, 'Eso solo vale con un gas ideal'], [T`c_p\,dT+v\,dp=0`, 'Has olvidado el término −T·∂v/∂T, que viene de T ds']),
    P(T`Al calentarlas, solo crece el hueco entre bolas; las bolas no se hinchan. Por eso aquí falta $b$.`, T`Calcula $T\left(\partial v/\partial T\right)_p$ con la ecuación de estado.`, T`T${vT}=\frac{RT}{p}=v-b`, T`$v=\frac{RT}p+b$, y $b$ no depende de $T$.`, [T`T${vT}=\frac{RT}{p}=v+b`, 'Despejado con el signo cambiado'], [T`T${vT}=v`, 'Ese es el gas ideal: aquí v lleva además b']),
    P(T`Resta y queda solo el tamaño. Cada pascal que pierdes tiene un premio fijo de energía.`, 'Sustituye en el balance.', T`c_p\,dT+b\,dp=0`, T`El corchete vale $v-(v-b)=b$.`, [T`c_p\,dT-b\,dp=0`, 'v − (v − b) = +b'], [T`c_p\,dT+(v-b)\,dp=0`, 'Has restado mal: queda b, no v − b']),
    P(T`Un premio fijo por pascal se multiplica y ya. Cien bar con un litro de moléculas por kilo son diez grados más.`, 'Integra entre la entrada y la salida.', T`T_2=T_1+\frac{b}{c_p}\,(p_1-p_2)`, 'b y c_p son constantes, así que es exacto.', [T`T_2=T_1-\frac{b}{c_p}\,(p_1-p_2)`, 'Signo: al bajar la presión este gas se calienta'], [T`T_2=T_1+\frac{c_p}{b}\,(p_1-p_2)`, 'b y c_p intercambiados: las unidades no dan kelvin'])),

  D('jk-z', 'jk-z', 2, 'Joule-Kelvin como desviación del gas ideal', 'Colección V, problema 19a', T`Escribe $\mu_{JK}$ en función del factor de compresibilidad $Z(T,p)$.`,
    T`Si $Z$ no depende de $T$ a presión constante no hay efecto. En un gas ideal $Z=1$ y la derivada es cero.`,
    P(T`$Z$ es el volumen que ocupa partido por el que ocuparía si fuera perfecto. Si lo multiplicas por el perfecto, vuelves al de verdad.`, T`Escribe el volumen con $Z$.`, T`v=\frac{ZRT}{p}`, 'Es la definición de Z despejada.', [T`v=\frac{RT}{Zp}`, 'Z multiplica al volumen ideal'], [T`v=\frac{ZR}{pT}`, 'La temperatura va en el numerador']),
    P(T`Al calentar, el gas crece por dos sitios: como todos, y porque $Z$ también se mueve. Hay que contar los dos.`, T`Deriva a presión constante y multiplica por $T$.`, T`T${vT}=\frac{ZRT}{p}+\frac{RT^2}{p}${ZT}`, 'Es un producto: tanto T como Z dependen de T.', [T`T${vT}=\frac{ZRT}{p}`, 'Has tratado Z como una constante'], [T`T${vT}=\frac{ZRT}{p}+\frac{RT}{p}${ZT}`, 'Falta una T: la del producto y la que multiplica']),
    P(T`Lo que hacen todos los gases se cancela. Solo queda lo que se mueve $Z$, que es lo que tiene de especial este.`, T`Resta $v$ y divide entre $c_p$.`, T`\mu_{JK}=\frac{RT^2}{p\,c_p}${ZT}`, T`El primer sumando es justo $v$.`, [T`\mu_{JK}=\frac{RT^2}{p\,c_p}\left[${ZT}-Z\right]`, 'v ya se ha cancelado entero; además suma cosas de distintas unidades'], [T`\mu_{JK}=\frac{RT}{p\,c_p}${ZT}`, 'Falta una T: no salen K/Pa'])),

  D('z-derivadas', 'compresibilidad', 2, 'Las tres derivadas de ln Z', 'Tema 8', T`Relaciona las derivadas de $\ln Z$ con el coeficiente de dilatación $\alpha$, la compresibilidad isoterma $\chi_T$ y el coeficiente de presión $\beta$.`,
    T`En un gas ideal $\alpha=\beta=\frac1T$ y $\chi_T=\frac1p$: las tres derivadas son cero, porque $Z=1$.`,
    P(T`$Z$ es multiplicar y dividir. Con logaritmos se vuelve sumar y restar, y cada cosa se deriva por su lado.`, T`Toma logaritmos en la definición de $Z$.`, T`\ln Z=\ln p+\ln v-\ln R-\ln T`, 'Convierte productos en sumas: cada derivada queda inmediata.', [T`\ln Z=\ln p+\ln v-\ln R+\ln T`, 'T divide, así que resta'], [T`\ln Z=\frac{\ln p\,\ln v}{\ln R\,\ln T}`, 'El logaritmo de un producto es una suma']),
    P(T`Calientas a presión fija. El gas se hincha un tanto por grado; le restas lo que se hincharía el perfecto y ves el exceso.`, T`Deriva respecto de $T$ a $p$ constante.`, T`\left(\frac{\partial\ln Z}{\partial T}\right)_p=\alpha-\frac1T`, T`$\frac1v\left(\frac{\partial v}{\partial T}\right)_p=\alpha$, y $\ln p$ no cuenta.`, [T`\left(\frac{\partial\ln Z}{\partial T}\right)_p=\alpha`, 'Falta derivar −ln T'], [T`\left(\frac{\partial\ln Z}{\partial T}\right)_p=\frac1T-\alpha`, 'Signos cambiados']),
    P(T`Ahora aprietas sin cambiar la temperatura. Uno perfecto a 10 bar cede un 10 % por bar. Lo que ceda de más o de menos es lo que mueve $Z$.`, T`Deriva respecto de $p$ a $T$ constante.`, T`\left(\frac{\partial\ln Z}{\partial p}\right)_T=\frac1p-\chi_T`, T`$\frac1v\left(\frac{\partial v}{\partial p}\right)_T=-\chi_T$: la definición lleva un menos.`, [T`\left(\frac{\partial\ln Z}{\partial p}\right)_T=\frac1p+\chi_T`, 'χ se define con signo menos'], [T`\left(\frac{\partial\ln Z}{\partial p}\right)_T=-\chi_T`, 'Falta la derivada de ln p']),
    P(T`Émbolo clavado y a calentar. La presión sube un tanto por grado, y otra vez interesa la diferencia con el perfecto.`, T`Deriva respecto de $T$ a $v$ constante.`, T`\left(\frac{\partial\ln Z}{\partial T}\right)_v=\beta-\frac1T`, T`$\beta=\frac1p\left(\frac{\partial p}{\partial T}\right)_v$.`, [T`\left(\frac{\partial\ln Z}{\partial T}\right)_v=\alpha-\frac1T`, 'Con v constante la que varía es p: sale β, no α'], [T`\left(\frac{\partial\ln Z}{\partial T}\right)_v=\beta+\frac1T`, 'El −ln T da −1/T'])),

  D('energia-vdw', 'desviacion', 2, 'Energía interna y expansión libre de van der Waals', 'Tema 5 y 8', T`Halla $\Delta u$ de un gas de van der Waals con $c_v$ constante y el cambio de temperatura en una expansión libre.`,
    T`Con $v_2>v_1$ sale $\Delta T<0$: el gas se enfría siempre. Con $a=0$ no cambia, igual que el ideal, aunque haya covolumen.`,
    P(T`¿Guarda energía un gas por tener las moléculas separadas? Si se atraen, sí: como dos imanes que has apartado. Aquí se mide cuánta por cada poco de volumen.`, T`Escribe $\left(\partial u/\partial v\right)_T$ con la ecuación de estado.`, T`\left(\frac{\partial u}{\partial v}\right)_T=T${pT}-p`, T`De $du=T\,ds-p\,dv$ y la relación de Maxwell $\left(\frac{\partial s}{\partial v}\right)_T=\left(\frac{\partial p}{\partial T}\right)_v$.`, [T`\left(\frac{\partial u}{\partial v}\right)_T=T${pT}+p`, 'Signo: p dv resta en du'], [T`\left(\frac{\partial u}{\partial v}\right)_T=${pT}-p`, 'Falta la T que multiplica a la derivada']),
    P(T`El trozo del tamaño desaparece: ocupar sitio no guarda energía. Queda la atracción, más fuerte cuanto más juntas están.`, 'Evalúala para van der Waals.', T`\left(\frac{\partial u}{\partial v}\right)_T=\frac{RT}{v-b}-p=\frac{a}{v^2}`, 'El término de tamaño se cancela con el de p.', [T`\left(\frac{\partial u}{\partial v}\right)_T=\frac{RT}{v-b}-p=-\frac{a}{v^2}`, 'p lleva −a/v², y al restar p queda positivo'], [T`\left(\frac{\partial u}{\partial v}\right)_T=0`, 'Eso es la ley de Joule, solo para el gas ideal']),
    P(T`Sumas los pasitos de separar moléculas y añades lo de calentar. Son dos cuentas de ahorro distintas: movimiento y distancia.`, 'Integra entre los dos estados.', T`\Delta u=c_v(T_2-T_1)-a\left(\frac{1}{v_2}-\frac{1}{v_1}\right)`, T`$\int\frac a{v^2}dv=-\frac av$. En van der Waals $c_v$ no depende de $v$.`, [T`\Delta u=c_v(T_2-T_1)+a\left(\frac{1}{v_2}-\frac{1}{v_1}\right)`, 'La primitiva de 1/v² es −1/v'], [T`\Delta u=c_p(T_2-T_1)-a\left(\frac{1}{v_2}-\frac{1}{v_1}\right)`, 'La energía interna va con c_v'], [T`\Delta u=c_v(T_2-T_1)`, 'Falta la energía de atracción']),
    P(T`Nadie mete ni saca energía. Si separarse cuesta, sale de la otra cuenta, la del movimiento, y eso el termómetro lo nota.`, T`Aplica $\Delta u=0$ a la expansión en el vacío.`, T`T_2-T_1=\frac{a}{c_v}\left(\frac{1}{v_2}-\frac{1}{v_1}\right)`, 'Recipiente rígido y aislado: ni calor ni trabajo.', [T`T_2-T_1=\frac{a}{c_v}\left(\frac{1}{v_1}-\frac{1}{v_2}\right)`, 'Al revés: así se calentaría'], [T`T_2-T_1=\frac{a}{c_p}\left(\frac{1}{v_2}-\frac{1}{v_1}\right)`, 'Aquí se conserva u, con c_v; c_p es de la válvula'])),

  D('entropia-vdw', 'desviacion', 2, 'Entropía de van der Waals', 'Tema 5 y 8', T`Halla la desviación de entropía a $T$ y $v$ dados, y el $\Delta s$ entre dos estados con $c_v$ constante.`,
    T`$s-s_{gi}<0$: el covolumen quita sitio y desorden. La atracción no aparece, porque en van der Waals $a$ no depende de $T$.`,
    P(T`Más sitio, más formas de colocarse. Cuántas más se mide mirando cuánto empuja el gas al calentarlo con el volumen fijo.`, 'Cambia la derivada de la entropía por una de la presión.', T`\left(\frac{\partial s}{\partial v}\right)_T=${pT}=\frac{R}{v-b}`, 'Relación de Maxwell de la energía libre de Helmholtz.', [T`\left(\frac{\partial s}{\partial v}\right)_T=-${pT}=-\frac{R}{v-b}`, 'En la relación con v no hay signo menos'], [T`\left(\frac{\partial s}{\partial v}\right)_T=${pT}=\frac{R}{v-b}-\frac{a}{Tv^2}`, 'a/v² no depende de T: al derivar desaparece']),
    P(T`Se compara con un gas perfecto que tuviera la misma temperatura y el mismo sitio. Muy diluidos son idénticos, y desde ahí se van separando.`, 'Resta la del gas ideal e integra desde volumen infinito.', T`s-s_{gi}=\int_\infty^v\left(\frac{R}{v-b}-\frac{R}{v}\right)dv=R\ln\frac{v-b}{v}`, 'En v → ∞ los dos gases coinciden y el logaritmo se anula.', [T`s-s_{gi}=\int_\infty^v\left(\frac{R}{v-b}-\frac{R}{v}\right)dv=R\ln\frac{v}{v-b}`, 'Invertido: daría más entropía que el gas ideal'], [T`s-s_{gi}=\int_\infty^v\frac{R}{v-b}\,dv=R\ln(v-b)`, 'Falta restar el ideal: la integral diverge']),
    P(T`Lo mismo que en un gas perfecto, pero contando solo el sitio libre. A un vagón con asientos no le caben tantas posturas como a uno vacío.`, 'Escribe el cambio entre dos estados cualesquiera.', T`\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2-b}{v_1-b}`, T`$ds=\frac{c_v}TdT+\left(\frac{\partial p}{\partial T}\right)_vdv$.`, [T`\Delta s=c_p\ln\frac{T_2}{T_1}+R\ln\frac{v_2-b}{v_1-b}`, 'Con variables T y v va c_v'], [T`\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2}{v_1}`, 'Ese es el gas ideal: falta el covolumen'])),

  D('entalpia-virial', 'desviacion', 2, 'Desviación de entalpía a baja presión', 'Tema 8', T`Con $v=\frac{RT}p+B'(T)$, halla $h-h_{gi}$ a $T$ y $p$ dadas. Aplícalo a van der Waals.`,
    T`A $T_{i,\max}=\frac{2a}{Rb}$ la desviación se anula: la entalpía no nota la presión y la válvula no cambia $T$.`,
    P(T`¿Cambia la energía de paso si aprietas el gas sin que se caliente? En uno perfecto no. Aquí un poco, y esto dice cuánto por pascal.`, T`Escribe $\left(\partial h/\partial p\right)_T$.`, T`\left(\frac{\partial h}{\partial p}\right)_T=v-T${vT}`, T`Es el corchete de $dh=c_p\,dT+[\dots]dp$.`, [T`\left(\frac{\partial h}{\partial p}\right)_T=v+T${vT}`, 'La relación de Maxwell mete un menos'], [T`\left(\frac{\partial h}{\partial p}\right)_T=v`, 'Eso es a entropía constante, no a temperatura constante']),
    P(T`La parte perfecta se cancela y lo que queda no depende de la presión. Cada bar cuesta lo mismo que el anterior.`, 'Sustituye el volumen.', T`\left(\frac{\partial h}{\partial p}\right)_T=B'-T\frac{dB'}{dT}`, T`Los $\frac{RT}p$ se cancelan. No depende de $p$.`, [T`\left(\frac{\partial h}{\partial p}\right)_T=B'`, 'Falta la derivada de B′'], [T`\left(\frac{\partial h}{\partial p}\right)_T=B'+T\frac{dB'}{dT}`, 'Signo del segundo término']),
    P(T`Empiezas en el vacío, donde todos los gases son iguales, y subes. Precio fijo por pascal, por los pascales.`, 'Integra desde presión nula, donde el gas es ideal.', T`h-h_{gi}=\left(B'-T\frac{dB'}{dT}\right)p`, 'La integral es inmediata, porque el integrando es constante a T fija.', [T`h-h_{gi}=\left(B'-T\frac{dB'}{dT}\right)\ln p`, 'Integrar una constante en p da p, no ln p'], [T`h-h_{gi}=\left(T\frac{dB'}{dT}-B'\right)p`, 'Ese signo es el de c_p μ, no el de h']),
    P(T`Para el nitrógeno a 300 K y 100 bar, unos 25 kJ por kilo menos que si fuera perfecto. Esa deuda es la que luego enfría la válvula.`, 'Particulariza para van der Waals.', T`h-h_{gi}=\left(b-\frac{2a}{RT}\right)p`, T`$B'=b-\frac a{RT}$ y $T\frac{dB'}{dT}=\frac a{RT}$.`, [T`h-h_{gi}=\left(b-\frac{a}{RT}\right)p`, 'Eso es solo B′p'], [T`h-h_{gi}=bp`, 'Los términos con a se suman, no se cancelan'])),

  D('isoterma-vdw', 'desviacion', 2, 'Trabajo y calor en una isoterma de van der Waals', 'Propio (balance numérico de un gas real)', T`Un gas de van der Waals se expande de forma isoterma y reversible de $v_1$ a $v_2$. Halla $w$, $\Delta u$ y $q$.`,
    T`$q=T\Delta s$, como corresponde a un proceso reversible isotermo. Con $a=b=0$ queda $q=w=RT\ln\frac{v_2}{v_1}$.`,
    P(T`El gas empuja un émbolo mientras un baño lo mantiene templado. Una parte viene del trajín de las moléculas; la otra es la atracción, que tira del émbolo hacia dentro.`, 'Integra la presión de van der Waals.', T`w=\int_{v_1}^{v_2}p\,dv=RT\ln\frac{v_2-b}{v_1-b}+a\left(\frac1{v_2}-\frac1{v_1}\right)`, T`La primitiva de $-\frac a{v^2}$ es $+\frac av$. Ese término es negativo al expandir: la atracción resta trabajo.`, [T`w=\int_{v_1}^{v_2}p\,dv=RT\ln\frac{v_2-b}{v_1-b}-a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Signo de la primitiva de −a/v²'], [T`w=\int_{v_1}^{v_2}p\,dv=RT\ln\frac{v_2}{v_1}`, 'Ese es el gas ideal']),
    P(T`La temperatura no se ha movido y aun así el gas guarda más energía. Es la de haber separado moléculas que se atraían.`, 'Calcula el cambio de energía interna.', T`\Delta u=-a\left(\frac1{v_2}-\frac1{v_1}\right)`, T`A $T$ constante, $\Delta u=\int\frac a{v^2}dv>0$ al expandir.`, [T`\Delta u=0`, 'Eso es del gas ideal'], [T`\Delta u=a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Saldría negativo: separar moléculas que se atraen cuesta energía']),
    P(T`El baño paga las dos facturas: empujar el émbolo y separar las moléculas. Al sumarlas, la atracción se tacha sola.`, 'Cierra con el primer principio.', T`q=w+\Delta u=RT\ln\frac{v_2-b}{v_1-b}`, 'Los términos con a se cancelan.', [T`q=w-\Delta u=RT\ln\frac{v_2-b}{v_1-b}+2a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Con w como trabajo que hace el gas, q = w + Δu'], [T`q=w=RT\ln\frac{v_2-b}{v_1-b}+a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Has tomado Δu = 0']),
  ),

  // ───── Redlich-Kwong (enero 2026) ─────
  D('rk-virial-v', 'virial', 2, 'Redlich-Kwong: primer desarrollo del virial', EX26 + 'a (20 %)', T`Para $\left[p+\frac a{\sqrt T\,v(v+b)}\right](v-b)=RT$, determina los tres primeros coeficientes del desarrollo de $pv$ en $1/v$.`,
    T`$A=RT$, $B=RTb-\frac a{\sqrt T}$, $C=RTb^2+\frac{ab}{\sqrt T}$. Con $a=0$ quedan $RTb$ y $RTb^2$, los del gas con solo covolumen.`,
    P(T`Otro modelo con las mismas dos ideas: estorbarse y atraerse. Miras $pv$, porque en un gas perfecto se está quieto y aquí delata cualquier desvío.`, T`Despeja $p$ y multiplica por $v$.`, T`pv=\frac{RTv}{v-b}-\frac{a}{\sqrt T\,(v+b)}`, 'La v de fuera cancela la v del denominador de la atracción.', [T`pv=\frac{RTv}{v-b}-\frac{a}{\sqrt T\,v(v+b)}`, 'No has multiplicado por v el segundo término'], [T`pv=\frac{RTv}{v-b}+\frac{a}{\sqrt T\,(v+b)}`, 'Al despejar p, la atracción pasa restando']),
    P(T`Todo se pone en función de $b/v$: qué parte del sitio está ocupada. En un gas normal es un número pequeño, y con números pequeños se puede aproximar.`, T`Deja cada fracción en función de $b/v$.`, T`pv=RT\,\frac1{1-b/v}-\frac{a}{\sqrt T\,v}\,\frac1{1+b/v}`, 'Se divide arriba y abajo entre v.', [T`pv=RT\,\frac1{1-b/v}-\frac{a}{\sqrt T}\,\frac1{1+b/v}`, 'De v + b sale v factor común: tiene que quedar 1/v fuera'], [T`pv=RT\,\frac1{1-b/v}-\frac{a}{\sqrt T\,v}\,\frac1{1-b/v}`, 'El denominador de la atracción es v + b']),
    P(T`Dividir entre un poco menos de 1 da un poco más de 1. Entre 0,9: 1 + 0,1 + 0,01 y sigue.`, 'Desarrolla la primera fracción.', T`\frac1{1-b/v}=1+\frac bv+\frac{b^2}{v^2}+\cdots`, 'Serie geométrica: razón b/v, todos los signos positivos.', [T`\frac1{1-b/v}=1-\frac bv+\frac{b^2}{v^2}+\cdots`, 'Los signos alternos son de 1/(1+x)'], [T`\frac1{1-b/v}=1+\frac bv+\frac{b^2}{2v^2}+\cdots`, 'El 1/2 es de la exponencial']),
    P(T`Dividir entre un poco más de 1 da un poco menos. Entre 1,1: 1 − 0,1 y luego se corrige hacia arriba. Por eso alternan los signos.`, 'Desarrolla la segunda.', T`\frac{1}{1+b/v}=1-\frac bv+\cdots`, 'Aquí los signos alternan. Basta el primer orden, porque la atracción ya lleva 1/v delante.', [T`\frac{1}{1+b/v}=1+\frac bv+\cdots`, '1/(1+x) empieza por 1 − x: al dividir entre algo mayor que 1 sale menos'], [T`\frac{1}{1+b/v}=1-\frac{2b}{v}+\cdots`, 'El 2 aparece con 1/(1+x)²']),
    P(T`Ahora a repartir por montones. Ojo con el tercero: la atracción se debilita un pelo al apretarse el gas, y ese aflojón suma.`, 'Agrupa y lee los coeficientes.', T`A=RT,\quad B=RTb-\frac{a}{\sqrt T},\quad C=RTb^2+\frac{ab}{\sqrt T}`, 'En C se juntan el tercer término de la primera serie y el segundo de la otra: menos por menos.', [T`A=RT,\quad B=RTb-\frac{a}{\sqrt T},\quad C=RTb^2-\frac{ab}{\sqrt T}`, 'Menos por menos es más'], [T`A=RT,\quad B=RTb-\frac{a}{\sqrt T},\quad C=RTb^2`, 'Como en van der Waals, pero aquí v + b mete la atracción en C'], [T`A=RT,\quad B=RTb-\frac{ab}{\sqrt T},\quad C=RTb^2+\frac{a}{\sqrt T}`, 'Has cruzado las dos aportaciones de la atracción'])),

  D('rk-virial-p', 'virial-p', 3, 'Redlich-Kwong: segundo desarrollo del virial', EX26 + 'b (10 %)', T`Con $A=RT$, $B=RTb-\frac a{\sqrt T}$ y $C=RTb^2+\frac{ab}{\sqrt T}$, determina $A'$, $B'$ y $C'$ del desarrollo de $pv$ en potencias de $p$.`,
    T`Con $a=0$ queda $B'=b$ y $C'=0$, que es lo exacto para $p(v-b)=RT$. Unidades: $C'$ en m³/(kg Pa).`,
    P(T`Quieres hablar en presiones. Primera pregunta: si el manómetro marca tanto, ¿cómo de apretadas van las moléculas? Casi en proporción, con un pequeño ajuste.`, T`Invierte la serie de $p$: escribe $x=\frac1v$ en potencias de $p$.`, T`x=\frac pA-\frac{B}{A^3}\,p^2+\cdots`, T`De $p=Ax+Bx^2+\dots$ con $x=\lambda p+\mu p^2$: $A\lambda=1$ y $A\mu+B\lambda^2=0$.`, [T`x=\frac pA+\frac{B}{A^3}\,p^2+\cdots`, 'Aμ + Bλ² = 0 da μ negativo'], [T`x=\frac pA-\frac{B}{A^2}\,p^2+\cdots`, 'λ² = 1/A², y se divide otra vez entre A']),
    P(T`Metes esa densidad en lo que ya sabías. El ajuste de antes se multiplica por $B$ y aterriza junto a $C$.`, T`Sustituye en $pv=A+Bx+Cx^2$ y agrupa.`, T`pv=A+\frac BA\,p+\frac{AC-B^2}{A^3}\,p^2+\cdots`, T`El orden $p^2$ recibe $-\frac{B^2}{A^3}$ de $Bx$ y $\frac C{A^2}$ de $Cx^2$.`, [T`pv=A+\frac BA\,p+\frac{C}{A^2}\,p^2+\cdots`, 'Has cortado x en el primer orden: falta −B²/A³'], [T`pv=A+\frac BA\,p+\frac{AC+B^2}{A^3}\,p^2+\cdots`, 'El segundo término de x era negativo']),
    P(T`$B'$ es un volumen: cuánto sitio de más o de menos ocupa cada kilo. Se calienta el gas y la atracción pierde fuelle como $T^{3/2}$.`, T`Escribe $B'$ para Redlich-Kwong.`, T`B'=\frac{B}{RT}=b-\frac{a}{RT^{3/2}}`, T`$\sqrt T\cdot T=T^{3/2}$.`, [T`B'=\frac{B}{RT}=b-\frac{a}{R\sqrt T}`, 'Falta dividir entre T el segundo término'], [T`B'=\frac{B}{RT}=b-\frac{a}{RT^2}`, 'Ese es el de Berthelot: T^{1/2}·T = T^{3/2}']),
    P(T`El numerador es una resta de monstruos casi iguales. Se van los dos grandes y quedan tres trozos cruzados: uno venía en $C$ y los otros dos salen del cuadrado.`, T`Desarrolla el numerador de $C'$.`, T`RT\,C-B^2=3RT^{1/2}ab-\frac{a^2}{T}`, T`$RT\,C$ aporta $R^2T^2b^2+RT^{1/2}ab$; $-B^2$ aporta $-R^2T^2b^2+2RT^{1/2}ab-\frac{a^2}T$.`, [T`RT\,C-B^2=2RT^{1/2}ab-\frac{a^2}{T}`, 'Falta el producto cruzado que trae C: ese C no es el de van der Waals'], [T`RT\,C-B^2=-RT^{1/2}ab-\frac{a^2}{T}`, 'El doble producto de −B² suma: −(−2…)'], [T`RT\,C-B^2=3RT^{1/2}ab+\frac{a^2}{T}`, 'El cuadrado de la atracción va con el menos de −B²']),
    P(T`Solo falta ponerle el suelo a la fracción. Con $a=0$ tiene que dar cero, porque un gas de bolas sin atracción no tiene segunda corrección.`, T`Escribe $C'$.`, T`C'=\frac{3RT^{1/2}ab-a^2/T}{(RT)^3}`, 'El denominador es A³.', [T`C'=\frac{3RT^{1/2}ab-a^2/T}{(RT)^2}`, 'Al poner el numerador como RT·C − B² el denominador es (RT)³'], [T`C'=\frac{b^2}{RT}+\frac{ab}{R^2T^{5/2}}`, 'Eso es C/(RT)²: falta restar B²'])),

  D('rk-boyle', 'boyle', 1, 'Temperatura de Boyle de Redlich-Kwong', EX26 + 'c (20 %)', T`Determina la temperatura de Boyle de un gas de Redlich-Kwong.`,
    T`$T_B=\left(\frac a{Rb}\right)^{2/3}$. Con los valores críticos del modelo son unas $2{,}9\,T_c$.`,
    P(T`¿A qué temperatura parece perfecto al empezar a apretarlo? Cuando la curva de $pv$ sale del eje sin inclinarse.`, 'Escribe la condición.', T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_{T_B}=B'(T_B)=0`, 'La isoterma de Boyle arranca horizontal en el diagrama de Amagat. Equivale a B = 0.', [T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_{T_B}=C'(T_B)=0`, 'C′ = 0 define la temperatura de Amagat'], [T`\lim_{p\to0}\left(\frac{\partial(pv)}{\partial p}\right)_{T_B}=RT_B`, 'RT es el valor de pv en el eje, no su pendiente']),
    P(T`Lo que se estorban a un lado, lo que se atraen al otro. En este modelo la atracción también se cansa con el calor, y por eso se juntan una $T$ y media más.`, T`Sustituye $B$ y junta las temperaturas.`, T`RT_Bb=\frac{a}{\sqrt{T_B}}\;\Rightarrow\;T_B^{3/2}=\frac{a}{Rb}`, 'Se multiplica por la raíz de T.', [T`RT_Bb=\frac{a}{\sqrt{T_B}}\;\Rightarrow\;T_B^{1/2}=\frac{a}{Rb}`, 'La raíz pasa multiplicando: 1 + 1/2'], [T`RT_Bb=a\;\Rightarrow\;T_B=\frac{a}{Rb}`, 'Has olvidado la T^{1/2} de la atracción']),
    P(T`Si algo elevado a 3/2 vale 8, ese algo vale 4: elevas a 2/3. Lo mismo aquí.`, 'Despeja.', T`T_B=\left(\frac{a}{Rb}\right)^{2/3}`, 'Se eleva al inverso del exponente.', [T`T_B=\left(\frac{a}{Rb}\right)^{3/2}`, 'El exponente se invierte al despejar'], [T`T_B=\left(\frac{Rb}{a}\right)^{2/3}`, 'Fracción invertida'], [T`T_B=\left(\frac{5a}{2Rb}\right)^{2/3}`, 'Esa es la máxima temperatura de inversión'])),

  D('rk-inversion-max', 'inversion-max', 2, 'Máxima temperatura de inversión de Redlich-Kwong', 'Tema 8 (ampliación natural de P2 enero 2026)', T`A partir de $B'=b-\frac a{RT^{3/2}}$, halla la máxima temperatura de inversión.`,
    T`$\frac{T_{i,\max}}{T_B}=\left(\frac52\right)^{2/3}=1{,}84$. Mayor que 1, como en todas estas ecuaciones.`,
    P(T`La válvula deja de enfriar cuando el pellizco $B'$ crece en proporción a la temperatura. En el dibujo, la recta desde el origen roza la curva.`, 'Escribe la condición a baja presión.', T`T\frac{dB'}{dT}=B'`, T`De $v=\frac{RT}p+B'$ en $T\left(\frac{\partial v}{\partial T}\right)_p=v$.`, [T`B'=0`, 'Eso es Boyle'], [T`T\frac{dB'}{dT}=-B'`, 'v resta entero: los dos quedan con el mismo signo'], [T`\frac{dB'}{dT}=0`, 'La inversión no es un máximo de B′']),
    P(T`¿Cómo de rápido pierde fuerza la atracción al calentar? Con exponente 3/2, vez y media su propio valor.`, 'Calcula el primer miembro.', T`T\frac{dB'}{dT}=\frac{3a}{2RT^{3/2}}`, T`La derivada de $-T^{-3/2}$ es $+\frac32T^{-5/2}$.`, [T`T\frac{dB'}{dT}=-\frac{3a}{2RT^{3/2}}`, 'Dos menos: el de delante y el del exponente'], [T`T\frac{dB'}{dT}=\frac{3a}{2RT^{5/2}}`, 'Falta multiplicar por T']),
    P(T`Juntas atracción con atracción: uno y medio, más uno, dos y medio. Al otro lado se queda el tamaño solo.`, 'Iguala y agrupa.', T`\frac{5a}{2RT^{3/2}}=b`, T`$\frac32+1=\frac52$.`, [T`\frac{a}{2RT^{3/2}}=b`, 'El a/(RT^{3/2}) de B′ pasa sumando'], [T`\frac{3a}{2RT^{3/2}}=b`, 'Has igualado a b, no a B′']),
    P(T`Se deshace la potencia como en Boyle. El 5/2 de dentro es lo que separa las dos temperaturas.`, 'Despeja la temperatura.', T`T_{i,\max}=\left(\frac{5a}{2Rb}\right)^{2/3}`, 'Exponente inverso de 3/2.', [T`T_{i,\max}=\frac52\left(\frac{a}{Rb}\right)^{2/3}`, 'El 5/2 también se eleva a 2/3'], [T`T_{i,\max}=\left(\frac{2a}{5Rb}\right)^{2/3}`, 'El 5/2 va en el numerador'])),

  D('rk-critico', 'critico', 3, 'Volumen crítico de Redlich-Kwong', 'Propio (ampliación para ir sobre seguro)', T`Halla el volumen crítico de un gas de Redlich-Kwong, $p=\frac{RT}{v-b}-\frac a{\sqrt T\,v(v+b)}$, en función de $b$.`,
    T`$v_c=3{,}847\,b$ y $Z_c=\frac13$, algo mejor que el $0{,}375$ de van der Waals.`,
    P(T`A una temperatura y una presión dadas puede haber tres volúmenes posibles: líquido, vapor y uno de en medio que no existe. Eso es una ecuación de tercer grado.`, 'Escribe la isoterma crítica como un polinomio en v.', T`p_cv_c^3-RT_cv_c^2+\left(\frac{a}{\sqrt{T_c}}-RT_cb-p_cb^2\right)v_c-\frac{ab}{\sqrt{T_c}}=0`, T`Se multiplica la ecuación por $v(v-b)(v+b)$ y se ordena.`, [T`p_cv_c^3-RT_cv_c^2+\left(\frac{a}{\sqrt{T_c}}+RT_cb-p_cb^2\right)v_c-\frac{ab}{\sqrt{T_c}}=0`, 'RT v(v+b) pasa restando: los dos términos llevan menos'], [T`p_cv_c^3-RT_cv_c^2+\left(\frac{a}{\sqrt{T_c}}-RT_cb-p_cb^2\right)v_c+\frac{ab}{\sqrt{T_c}}=0`, 'a(v − b) da −ab']),
    P(T`En el punto crítico los tres se vuelven el mismo. Un cubo perfecto, y basta comparar coeficientes.`, T`En C las tres raíces coinciden: compara con $p_c(v-v_c)^3$. Usa el término en $v^2$.`, T`3p_cv_c=RT_c`, T`$(v-v_c)^3=v^3-3v_cv^2+3v_c^2v-v_c^3$. De aquí sale $Z_c=\frac13$.`, [T`p_cv_c=3RT_c`, 'Daría Z_c = 3: el 3 está al otro lado'], [T`3p_cv_c^2=RT_c`, 'Es el coeficiente de v², que lleva v_c a la primera']),
    P(T`Quedan dos pistas y una letra que sobra, $a$. La sacas de la pista corta y la metes en la larga.`, 'Usa los otros dos coeficientes para eliminar a.', T`3v_c^2=\frac{v_c^3}{b}-3v_cb-b^2`, T`Término independiente: $\frac{a}{\sqrt{T_c}}=\frac{p_cv_c^3}b$. Se lleva al término en $v$ junto con $RT_c=3p_cv_c$.`, [T`3v_c^2=\frac{v_c^3}{b}+3v_cb-b^2`, 'El término −RT_c b es negativo'], [T`3v_c^2=v_c^3-3v_cb-b^2`, 'Falta dividir entre b el primero: mira las unidades']),
    P(T`Parece un lío hasta que ves el cubo escondido. Dos veces un cubo igual a otro: raíz cúbica a los dos lados.`, 'Reconoce el cubo y despeja.', T`2v_c^3=(v_c+b)^3\;\Rightarrow\;v_c=\frac{b}{\sqrt[3]{2}-1}`, T`$v_c^3-3bv_c^2-3b^2v_c-b^3=0$ es $2v_c^3-(v_c+b)^3=0$.`, [T`2v_c^3=(v_c+b)^3\;\Rightarrow\;v_c=\frac{b}{\sqrt{2}-1}`, 'La raíz es cúbica'], [T`v_c^3=(v_c+b)^3\;\Rightarrow\;v_c=3b`, 'Falta un v_c³; además esa igualdad no tiene solución'])),

  // ───── Berthelot (2025, 2024 y 2021) ─────
  D('berthelot-inverso', 'inverso', 2, 'Berthelot: a, b y R con el punto crítico', EX25 + 'a', T`Para $p=\frac{RT}{v-b}-\frac a{Tv^2}$, obtén $a$, $b$ y $R$ en función de $T_c$, $p_c$ y $v_c$.`,
    T`$b=\frac{v_c}3$, $R=\frac{8p_cv_c}{3T_c}$, $a=3p_cT_cv_c^2=\frac98RT_c^2v_c$. Es van der Waals con $\frac a{T_c}$ donde había $a$.`,
    P(T`El mismo rellano de siempre: dar sitio y que la presión no baje. En esta curva la temperatura está quieta, así que la $T$ de la atracción es un número cualquiera.`, 'Anula la primera derivada en el punto crítico.', T`\frac{RT_c}{(v_c-b)^2}=\frac{2a}{T_cv_c^3}`, 'Se deriva a T constante, así que la T de la atracción es un número más.', [T`\frac{RT_c}{(v_c-b)^2}=\frac{2a}{v_c^3}`, 'Eso es van der Waals: falta la T_c de la atracción'], [T`\frac{RT_c}{(v_c-b)^2}=\frac{a}{T_cv_c^3}`, 'Al derivar 1/v² baja un 2']),
    P(T`Y que tampoco se doble. Dos condiciones para dos incógnitas.`, 'Anula la segunda derivada.', T`\frac{2RT_c}{(v_c-b)^3}=\frac{6a}{T_cv_c^4}`, 'En C la curva también cambia de curvatura.', [T`\frac{2RT_c}{(v_c-b)^3}=\frac{2a}{T_cv_c^4}`, 'Falta el factor 3 del exponente'], [T`\frac{2RT_c}{(v_c-b)^3}=-\frac{6a}{T_cv_c^4}`, 'Dos cantidades positivas no pueden ser opuestas: revisa el signo']),
    P(T`Al dividir desaparece todo lo que no sea volumen. Da igual que la atracción lleve o no una $T$: aquí ni se nota.`, 'Divide las dos igualdades.', T`\frac{v_c-b}{2}=\frac{v_c}{3}\;\Rightarrow\;b=\frac{v_c}{3}`, 'Se van R, a y la temperatura crítica.', [T`\frac{v_c-b}{2}=\frac{v_c}{3}\;\Rightarrow\;b=\frac{2v_c}{3}`, 'Ese es v_c − b'], [T`\frac{v_c-b}{3}=\frac{v_c}{2}\;\Rightarrow\;b=-\frac{v_c}{2}`, 'Coeficientes cruzados: un covolumen negativo no tiene sentido']),
    P(T`Con el sitio resuelto, la primera igualdad da lo que se atraen. La temperatura aparece dos veces y acaba al cuadrado.`, T`Saca $a$ de la primera igualdad.`, T`a=\frac{RT_c^2v_c^3}{2\left(\frac23v_c\right)^2}=\frac98\,RT_c^2v_c`, T`$v_c-b=\frac23v_c$ y $2\cdot\frac49=\frac89$.`, [T`a=\frac{RT_c^2v_c^3}{2\left(\frac23v_c\right)^2}=\frac89\,RT_c^2v_c`, 'El 8/9 está en el denominador'], [T`a=\frac{RT_cv_c^3}{2\left(\frac23v_c\right)^2}=\frac98\,RT_cv_c`, 'T_c aparece dos veces: en RT y en la atracción']),
    P(T`Falta una pista: la presión que marcaba el manómetro. Doce octavos de empuje menos nueve de atracción, quedan tres.`, 'Lleva los dos a la ecuación de estado.', T`p_c=\frac{3RT_c}{2v_c}-\frac{9RT_c}{8v_c}=\frac{3RT_c}{8v_c}`, T`$\frac{12}8-\frac98=\frac38$.`, [T`p_c=\frac{3RT_c}{2v_c}+\frac{9RT_c}{8v_c}=\frac{21RT_c}{8v_c}`, 'La atracción resta'], [T`p_c=\frac{RT_c}{v_c}-\frac{9RT_c}{8v_c}=-\frac{RT_c}{8v_c}`, 'En el primer término va v_c − b = 2v_c/3']),
    P(T`Se da la vuelta para que todo quede con lo que se mide en el laboratorio: presión, volumen y temperatura del momento en que se borra la raya.`, T`Despeja $R$ y reescribe $a$ sin ella.`, T`R=\frac{8p_cv_c}{3T_c},\quad a=3p_cT_cv_c^2`, T`$\frac98\cdot\frac83=3$.`, [T`R=\frac{3p_cv_c}{8T_c},\quad a=\frac{27}{64}\,p_cT_cv_c^2`, 'Has despejado R al revés'], [T`R=\frac{8p_cv_c}{3T_c},\quad a=3p_cv_c^2`, 'Ese a es el de van der Waals: falta T_c'])),

  D('berthelot-critico', 'critico', 2, 'Constantes críticas de Berthelot', 'P2 enero 2024, cuestión 2', T`Calcula $v_c$, $T_c$ y $p_c$ de un gas que cumple $\left(p+\frac a{Tv^2}\right)(v-b)=RT$ en función de $a$, $b$ y $R$.`,
    T`$v_c=3b$, $T_c=\sqrt{\frac{8a}{27Rb}}$, $p_c=\sqrt{\frac{Ra}{216b^3}}$, y $Z_c=\frac38$. La raíz delata que la atracción lleva $1/T$.`,
    P(T`Ahora conoces las moléculas y buscas el punto donde líquido y vapor dejan de distinguirse. El volumen sale primero, como siempre.`, T`Halla $v_c$ con las dos derivadas nulas.`, T`\frac{2}{v_c-b}=\frac{3}{v_c}\;\Rightarrow\;v_c=3b`, 'Al dividir la segunda condición entre la primera se van R, a y la temperatura.', [T`\frac{2}{v_c-b}=\frac{3}{v_c}\;\Rightarrow\;v_c=\frac{3b}{2}`, '2v = 3v − 3b da v = 3b'], [T`\frac{2}{v_c-b}=\frac{4}{v_c}\;\Rightarrow\;v_c=2b`, 'El cociente 6/2 es 3, no 4']),
    P(T`Con el volumen en la mano, una de las dos condiciones te da la temperatura. Cuidado: está escondida en dos sitios.`, T`Lleva $v_c$ a la primera derivada.`, T`\frac{RT_c}{4b^2}=\frac{2a}{27b^3T_c}`, T`$(v_c-b)^2=4b^2$ y $v_c^3=27b^3$.`, [T`\frac{RT_c}{4b^2}=\frac{2a}{27b^3}`, 'Falta la T_c de la atracción'], [T`\frac{RT_c}{4b^2}=\frac{a}{9b^2T_c}`, 'Eso mezcla la derivada con la propia ecuación: a/v² no está derivada']),
    P(T`Una temperatura multiplicando y otra dividiendo se juntan en un cuadrado. De ahí la raíz, que es la firma de este modelo.`, 'Despeja la temperatura crítica.', T`T_c=\sqrt{\frac{8a}{27Rb}}`, 'Al pasar la temperatura que divide aparece al cuadrado.', [T`T_c=\frac{8a}{27Rb}`, 'Falta la raíz: T_c aparece dos veces'], [T`T_c=\sqrt{\frac{27a}{8Rb}}`, 'Factor invertido']),
    P(T`El punto está en la curva: metes volumen y temperatura y lees presión. Sale cuatro octavos menos tres octavos.`, 'Lleva las dos a la ecuación de estado.', T`p_c=\frac{RT_c}{2b}-\frac{a}{9b^2T_c}=\frac{RT_c}{8b}`, T`De la línea anterior, $a=\frac{27}8RbT_c^2$, y la atracción vale $\frac{3RT_c}{8b}$.`, [T`p_c=\frac{RT_c}{2b}-\frac{a}{9b^2T_c}=\frac{RT_c}{6b}`, '1/2 − 3/8 = 1/8'], [T`p_c=\frac{RT_c}{2b}-\frac{a}{9b^2}=\frac{RT_c}{8b}`, 'Falta dividir la atracción entre T_c']),
    P(T`Te han pedido solo letras del gas, así que la temperatura crítica se tiene que ir. Meter el 8 en la raíz lo convierte en 64.`, T`Escríbela solo con $a$, $b$ y $R$.`, T`p_c=\sqrt{\frac{Ra}{216\,b^3}}`, T`$\frac{R^2}{64b^2}\cdot\frac{8a}{27Rb}=\frac{Ra}{216b^3}$.`, [T`p_c=\sqrt{\frac{Ra}{27\,b^3}}`, 'Al meter R/(8b) en la raíz, el 8 va al cuadrado'], [T`p_c=\frac{a}{27b^2}`, 'Esa es la de van der Waals'])),

  D('berthelot-chi', 'critico', 2, 'Compresibilidades en el punto crítico', EX25 + 'b', T`Sabiendo que $\chi_{q=0}=\frac{\chi_T}\gamma$, ¿cuánto vale en el punto crítico?`,
    T`Respuesta esperada: $\chi_{q=0}\to\infty$, porque $\chi_T\to\infty$, si $\gamma$ se mantiene finita. Di la hipótesis en voz alta: el matiz está en la derivación siguiente.`,
    P(T`¿Cuánto cede el gas si lo aprietas un poco? Eso es $\chi$: el tanto por ciento que encoge por cada pascal. Una esponja tiene mucha, un ladrillo casi nada.`, T`Escribe $\chi_T$ con la derivada que conoces.`, T`\chi_T=-\frac1v${vp}=-\frac{1}{v${pv}}`, 'La derivada inversa a la misma temperatura es el recíproco.', [T`\chi_T=-\frac1v${vp}=\frac{1}{v${pv}}`, 'Se ha perdido el menos: en estados estables χ > 0'], [T`\chi_T=-\frac1v${vp}=-\frac1v${pv}`, 'Has cambiado la derivada por su inversa sin invertirla']),
    P(T`En el punto crítico la curva está en su rellano. Puedes cambiar el volumen y el manómetro no se entera.`, 'Evalúa la derivada en el punto crítico.', T`${pv}\Big|_c=-\frac{RT_c}{(v_c-b)^2}+\frac{2a}{T_cv_c^3}=0`, 'Es una de las dos condiciones que definen el punto crítico. Alrededor es negativa.', [T`${pv}\Big|_c=-\frac{RT_c}{(v_c-b)^2}+\frac{2a}{T_cv_c^3}=-\frac{p_c}{v_c}`, 'Ese sería el valor de un gas ideal'], [T`${pv}\Big|_c=-\frac{RT_c}{(v_c-b)^2}-\frac{2a}{T_cv_c^3}=0`, 'Dos términos negativos no pueden sumar cero']),
    P(T`Un empujón mínimo, un cambio de volumen enorme: blandura sin límite. En el tubo real, el propio peso del fluido lo aplasta y se pone lechoso.`, 'Pasa al límite.', T`\chi_T\to+\infty,\quad\chi_{q=0}=\frac{\chi_T}{\gamma}\to\infty\;\;(\gamma\text{ finita})`, 'Se divide entre un número que tiende a cero por valores negativos, con un menos delante.', [T`\chi_T\to0,\quad\chi_{q=0}=\frac{\chi_T}{\gamma}\to0`, 'Una pendiente p-v nula es compresibilidad infinita, no nula'], [T`\chi_T\to\frac1{p_c},\quad\chi_{q=0}=\frac{\chi_T}{\gamma}\to\frac{1}{\gamma p_c}`, 'Eso es del gas ideal'])),

  D('berthelot-chi-matiz', 'critico', 3, 'El matiz: la compresibilidad adiabática con c_v finito', EX25 + 'b (ampliación)', T`Si $c_v$ es finito en el punto crítico, halla $\chi_s$ para un gas de Berthelot.`,
    T`Queda finita, porque $\gamma=\frac{c_p}{c_v}$ diverge al mismo ritmo que $\chi_T$. No contradice a la hoja oficial: son hipótesis distintas. En examen escribe la primera y menciona esta.`,
    P(T`Sin dejar que entre ni salga calor, apretar además calienta, y lo caliente empuja más. Por eso el gas aguanta mejor que con un baño a temperatura fija.`, T`Relaciona las pendientes adiabática e isoterma.`, T`\left(\frac{\partial p}{\partial v}\right)_s=${pv}-\frac{T}{c_v}\left(${pT}\right)^2`, T`De $0=ds=\frac{c_v}TdT+\left(\frac{\partial p}{\partial T}\right)_vdv$ se saca $dT$ y se mete en $dp$.`, [T`\left(\frac{\partial p}{\partial v}\right)_s=${pv}+\frac{T}{c_v}\left(${pT}\right)^2`, 'Al expandir adiabáticamente baja T: la pendiente es más negativa, no menos'], [T`\left(\frac{\partial p}{\partial v}\right)_s=${pv}-\frac{T}{c_v}${pT}`, 'Falta el cuadrado: esa derivada entra dos veces']),
    P(T`En el crítico el término blando desaparece y solo resiste el del calentamiento. Es un muelle con el resorte roto que se sostiene con el otro.`, 'Particulariza en el punto crítico.', T`\chi_{s,c}=\frac{c_v}{T_cv_c\left(${pT}\right)^2_c}`, 'El primer término es cero. Queda el recíproco del segundo, dividido entre el volumen.', [T`\chi_{s,c}=\frac{T_c}{c_vv_c\left(${pT}\right)^2_c}`, 'Has invertido solo parte de la fracción'], [T`\chi_{s,c}=-\frac{c_v}{T_cv_c\left(${pT}\right)^2_c}`, 'La definición lleva un menos que se compensa']),
    P(T`¿Cuánto sube la presión por grado con el émbolo clavado? Empujan dos cosas: moléculas más rápidas y una atracción que se debilita al calentar.`, T`Calcula $\left(\partial p/\partial T\right)_v$ de Berthelot en C.`, T`\left(${pT}\right)_c=\frac{R}{v_c-b}+\frac{a}{T_c^2v_c^2}=\frac{4p_c}{T_c}+\frac{3p_c}{T_c}=\frac{7p_c}{T_c}`, T`La atracción depende de $T$: su derivada suma. $R=\frac{8p_cv_c}{3T_c}$ y $a=3p_cT_cv_c^2$.`, [T`\left(${pT}\right)_c=\frac{R}{v_c-b}-\frac{a}{T_c^2v_c^2}=\frac{4p_c}{T_c}-\frac{3p_c}{T_c}=\frac{p_c}{T_c}`, 'La derivada de −a/T es +a/T²'], [T`\left(${pT}\right)_c=\frac{R}{v_c-b}=\frac{4p_c}{T_c}`, 'Has derivado como si a/v² no llevase T: eso es van der Waals']),
    P(T`Sale un número normal, ni cero ni infinito. Que uno dé infinito y otro no depende de si dejas escapar el calor.`, 'Sustituye.', T`\chi_{s,c}=\frac{c_vT_c}{49\,p_c^2v_c}`, T`$\frac{c_v}{T_cv_c}\cdot\frac{T_c^2}{49p_c^2}$.`, [T`\chi_{s,c}=\frac{c_vT_c}{7\,p_c^2v_c}`, 'El 7 va al cuadrado'], [T`\chi_{s,c}=\frac{c_v}{49\,p_c^2v_cT_c}`, 'T_c² / T_c deja una T_c en el numerador'])),

  D('berthelot-reducida', 'reducidas', 2, 'Berthelot en variables reducidas', EX25 + 'c', T`Obtén la ecuación de Berthelot en función de $p_r$, $v_r$ y $T_r$.`,
    T`En $(1,1,1)$: $4\cdot\frac23=\frac83$. Diluyendo, $\frac{p_rv_r}{T_r}\to\frac83=\frac1{Z_c}$.`,
    P(T`Cambias metros y kelvin por «veces el valor crítico». Se empieza por la atracción, que es donde esta ecuación tiene la novedad: una temperatura abajo.`, 'Reduce el término de atracción.', T`\frac{a}{Tv^2}=\frac{3p_cT_cv_c^2}{T_rT_c\,v_r^2v_c^2}=\frac{3p_c}{T_rv_r^2}`, 'Se usan los valores del apartado a y se cancelan las magnitudes críticas.', [T`\frac{a}{Tv^2}=\frac{3p_cv_c^2}{v_r^2v_c^2}=\frac{3p_c}{v_r^2}`, 'Es el de van der Waals: has perdido la T'], [T`\frac{a}{Tv^2}=\frac{3p_cT_cv_c^2}{T_r\,v_r^2v_c^2}=\frac{3p_cT_c}{T_rv_r^2}`, 'T = T_r T_c: la crítica también está abajo']),
    P(T`Todo lo demás es igual que en van der Waals. Sacas fuera de los paréntesis lo que lleve apellido.`, 'Sustituye en la ecuación completa.', T`p_c\left(p_r+\frac{3}{T_rv_r^2}\right)v_c\left(v_r-\frac13\right)=\frac{8p_cv_c}{3T_c}\,T_rT_c`, T`$b=\frac{v_c}3$ y $R=\frac{8p_cv_c}{3T_c}$.`, [T`p_c\left(p_r+\frac{3}{T_rv_r^2}\right)v_c\left(v_r-\frac13\right)=\frac{3p_cv_c}{8T_c}\,T_rT_c`, 'Ese es el R invertido'], [T`p_c\left(p_r+\frac{3}{T_rv_r^2}\right)v_c\left(v_r-3\right)=\frac{8p_cv_c}{3T_c}\,T_rT_c`, 'b/v_c = 1/3']),
    P(T`Lo que se repite a los dos lados se tacha. La temperatura reducida queda dividiendo a la atracción: a doble temperatura, mitad de tirón.`, 'Simplifica.', T`\left(p_r+\frac{3}{T_rv_r^2}\right)\left(v_r-\frac13\right)=\frac83\,T_r`, 'Se divide entre el producto de presión y volumen críticos.', [T`\left(p_r+\frac{3T_r}{v_r^2}\right)\left(v_r-\frac13\right)=\frac83\,T_r`, 'La temperatura reducida divide: la atracción pesa menos en caliente'], [T`\left(p_r+\frac{3}{T_rv_r^2}\right)\left(v_r-\frac13\right)=\frac38\,T_r`, 'En (1,1,1) no cuadra: es 8/3'])),

  D('berthelot-virial', 'virial', 1, 'Coeficientes del virial de Berthelot', 'P2 enero 2025, cuestión 1 · P2 enero 2021, problema 2c', T`Determina los tres primeros coeficientes del virial de $p=\frac{RT}{v-b}-\frac a{Tv^2}$.`,
    T`$A=RT$, $B=RTb-\frac aT$, $C=RTb^2$, $D=RTb^3$. Como en van der Waals, la atracción solo entra en $B$.`,
    P(T`Miras $pv$ porque en un gas perfecto no se mueve. La atracción lleva aquí una $T$ debajo, y en esta cuenta la temperatura está quieta.`, T`Multiplica por $v$.`, T`pv=\frac{RT}{1-b/v}-\frac{a}{Tv}`, 'Se divide arriba y abajo el primer término.', [T`pv=\frac{RT}{1-b/v}-\frac{a}{Tv^2}`, 'El segundo término también se multiplica por v'], [T`pv=\frac{RT}{1-b/v}-\frac{a}{v}`, 'Se ha caído la T']),
    P(T`Si las moléculas ocupan el 1 % del sitio, el empuje sube un 1 %, más un 1 % de ese 1 %. No hay más misterio.`, 'Desarrolla en serie.', T`pv=RT\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)-\frac{a}{Tv}`, 'Serie geométrica de razón b/v.', [T`pv=RT\left(1+\frac bv+\frac{2b^2}{v^2}+\cdots\right)-\frac{a}{Tv}`, 'Los coeficientes de la geométrica son todos 1'], [T`pv=RT\left(1-\frac bv+\frac{b^2}{v^2}+\cdots\right)-\frac{a}{Tv}`, 'Los signos alternan solo con 1 + b/v']),
    P(T`Repartes por montones. La atracción solo tenía un trozo, así que solo aparece en uno.`, 'Lee los coeficientes.', T`A=RT,\quad B=RTb-\frac aT,\quad C=RTb^2`, 'Comparando con pv = A + B/v + C/v².', [T`A=RT,\quad B=RTb-a,\quad C=RTb^2`, 'Es el B de van der Waals'], [T`A=RT,\quad B=RTb-\frac aT,\quad C=RTb^2-\frac{ab}T`, 'Aquí la atracción no tiene factor 1/(v+b): no toca C'])),

  D('berthelot-boyle', 'boyle', 2, 'Temperatura de Boyle de Berthelot con el punto crítico', EX25 + 'd · P2 enero 2021, problema 2d', T`Con $B=RTb-\frac aT$ y las constantes del punto crítico, expresa $T_B$ en función de $T_c$.`,
    T`$T_B=1{,}84\,T_c$. Con el agua ($T_c=647$ K) da 1189 K.`,
    P(T`Empate entre estorbarse y atraerse. Calentar da ventaja al estorbo por dos lados: crece él y mengua el tirón.`, 'Anula el segundo coeficiente.', T`RT_Bb=\frac{a}{T_B}\;\Rightarrow\;T_B=\sqrt{\frac{a}{Rb}}`, 'Boyle: la pendiente de pv a presión nula es cero.', [T`RT_Bb=\frac{a}{T_B}\;\Rightarrow\;T_B=\frac{a}{Rb}`, 'T aparece a los dos lados: queda al cuadrado'], [T`RT_Bb=\frac{a}{T_B}\;\Rightarrow\;T_B=\sqrt{\frac{Rb}{a}}`, 'Fracción invertida']),
    P(T`Te lo piden medido en temperaturas críticas. Se meten las constantes del punto crítico y casi todo se va.`, T`Sustituye $a=\frac98RT_c^2v_c$ y $b=\frac{v_c}3$.`, T`\frac{a}{Rb}=\frac{\frac98\,T_c^2v_c}{\frac13\,v_c}=\frac{27}{8}\,T_c^2`, 'R y el volumen crítico se cancelan.', [T`\frac{a}{Rb}=\frac{\frac98\,T_c^2v_c}{\frac13\,v_c}=\frac{3}{8}\,T_c^2`, 'Dividir entre 1/3 es multiplicar por 3'], [T`\frac{a}{Rb}=\frac{\frac98\,T_cv_c}{\frac13\,v_c}=\frac{27}{8}\,T_c`, 'En a la temperatura crítica va al cuadrado']),
    P(T`Sacas la raíz y tienes un número que vale para cualquier gas de este modelo: algo menos del doble de la crítica.`, 'Toma la raíz.', T`T_B=\sqrt{\frac{27}{8}}\,T_c\simeq1{,}837\,T_c`, 'La raíz también afecta a la temperatura crítica al cuadrado.', [T`T_B=\frac{27}{8}\,T_c\simeq3{,}375\,T_c`, 'Sin raíz es la de van der Waals'], [T`T_B=\sqrt{\frac{8}{27}}\,T_c\simeq0{,}544\,T_c`, 'Factor invertido: Boyle queda siempre por encima de la crítica'])),

  D('berthelot-inversion', 'inversion', 3, 'Inversión de Berthelot con el punto crítico', EX25 + 'e', T`Obtén la curva $T_i(v)$ de un gas de Berthelot y su máxima temperatura de inversión en función de $T_c$.`,
    T`$T_{i,\max}=\sqrt3\,T_B=3{,}18\,T_c$. Con el virial: $T\frac{dB'}{dT}=\frac{2a}{RT^2}=b-\frac a{RT^2}$ da lo mismo.`,
    P(T`Émbolo clavado y a calentar. La presión sube porque corren más y porque se atraen menos. Dos motivos, los dos empujan.`, T`Calcula $T\left(\partial p/\partial T\right)_v$.`, T`T${pT}=\frac{RT}{v-b}+\frac{a}{Tv^2}`, T`La atracción depende de $T$: $\frac{d}{dT}\left(-\frac1T\right)=+\frac1{T^2}$, y al multiplicar por $T$ queda $\frac1T$.`, [T`T${pT}=\frac{RT}{v-b}-\frac{a}{Tv^2}`, 'Has perdido el cambio de signo al derivar 1/T'], [T`T${pT}=\frac{RT}{v-b}`, 'Has derivado como si la atracción no llevase T']),
    P(T`Temperatura fija y un poco más de sitio. El empuje baja, y el tirón también, que es como si subiera.`, T`Calcula $v\left(\partial p/\partial v\right)_T$.`, T`v${pv}=-\frac{RTv}{(v-b)^2}+\frac{2a}{Tv^2}`, T`$v\cdot\frac{2a}{Tv^3}=\frac{2a}{Tv^2}$.`, [T`v${pv}=-\frac{RTv}{(v-b)^2}+\frac{a}{Tv^2}`, 'Falta el 2 del exponente'], [T`v${pv}=-\frac{RT}{(v-b)^2}+\frac{2a}{Tv^2}`, 'El primer término también se multiplica por v']),
    P(T`La atracción sale tres veces en total: una por el calor y dos por la distancia. En van der Waals solo eran dos.`, 'Suma e iguala a cero.', T`-\frac{RTb}{(v-b)^2}+\frac{3a}{Tv^2}=0`, T`$1+2=3$ en la atracción, y $v-b-v=-b$ en el tamaño.`, [T`-\frac{RTb}{(v-b)^2}+\frac{2a}{Tv^2}=0`, 'Has perdido la aportación de la derivada respecto de T'], [T`-\frac{RTb}{(v-b)^2}+\frac{a}{Tv^2}=0`, 'Las dos atracciones se suman, no se restan']),
    P(T`Se despeja y queda un cuadrado a cada lado; la raíz los quita. El paréntesis dice cuánto sitio libre hay.`, 'Despeja la temperatura de inversión.', T`T_i=\sqrt{\frac{3a}{Rb}}\left(1-\frac bv\right)`, T`$T^2=\frac{3a}{Rb}\frac{(v-b)^2}{v^2}$ y se toma la raíz positiva.`, [T`T_i=\sqrt{\frac{3a}{Rb}}\left(1-\frac bv\right)^2`, 'La raíz también quita el cuadrado del paréntesis'], [T`T_i=\frac{3a}{Rb}\left(1-\frac bv\right)`, 'Falta la raíz en el primer factor']),
    P(T`Con el gas muy diluido casi todo el sitio está libre. Es la mejor situación para que la válvula enfríe.`, 'Haz v tender a infinito.', T`T_{i,\max}=\sqrt{\frac{3a}{Rb}}`, 'El paréntesis tiende a 1: gas muy diluido, presión nula.', [T`T_{i,\max}=\sqrt{\frac{a}{Rb}}`, 'Esa es la temperatura de Boyle'], [T`T_{i,\max}=0`, 'b/v tiende a cero, así que el paréntesis tiende a 1']),
    P(T`Cambias las letras del gas por su temperatura crítica y sale un factor fijo. Algo más de tres veces: el hidrógeno, que se licua a 20 K, no llega a los 110.`, 'Exprésala con la temperatura crítica.', T`T_{i,\max}=\sqrt{\frac{81}{8}}\,T_c\simeq3{,}182\,T_c`, T`$\frac a{Rb}=\frac{27}8T_c^2$.`, [T`T_{i,\max}=\frac{81}{8}\,T_c\simeq10{,}1\,T_c`, 'Falta la raíz al sustituir'], [T`T_{i,\max}=\sqrt{\frac{27}{8}}\,T_c\simeq1{,}837\,T_c`, 'Ese es el factor de Boyle: falta el 3'])),

  D('agua-berthelot', 'inverso', 2, 'Berthelot: a y b cuando solo dan R, T_c y p_c', EX21 + ', apartados a y b', T`El agua sigue la ecuación de Berthelot y se conocen $R$, $T_c$ y $p_c$. Expresa $b$ y $a$ con esos tres datos y calcula $Z_c$.`,
    T`Agua ($461$ J/(kg K), $647$ K, $220{,}9$ bar): $b=1{,}69\cdot10^{-3}$ m³/kg, $a=1{,}10\cdot10^6$ J K m³/kg² y $Z_c=0{,}375$. El real es $0{,}23$: cerca del crítico el modelo no es bueno.`,
    P(T`Del agua sabes temperatura y presión críticas, pero el volumen no te lo dan. Y mejor: el medido no encaja con este modelo y estropearía todo.`, 'Halla el volumen crítico del modelo.', T`p_c=\frac{3RT_c}{8v_c}\;\Rightarrow\;v_c=\frac{3RT_c}{8p_c}`, T`Se llega con $b=\frac{v_c}3$ y $a=\frac98RT_c^2v_c$ en la ecuación de estado. No se busca en tablas.`, [T`p_c=\frac{RT_c}{v_c}\;\Rightarrow\;v_c=\frac{RT_c}{p_c}`, 'Eso trata el punto crítico como gas ideal'], [T`p_c=\frac{8RT_c}{3v_c}\;\Rightarrow\;v_c=\frac{8RT_c}{3p_c}`, 'Factor invertido: daría Z_c = 2,67']),
    P(T`Un tercio de ese volumen es lo que ocupan las moléculas. Los treses se van y queda corto.`, T`Escribe $b$.`, T`b=\frac{v_c}{3}=\frac{RT_c}{8p_c}`, 'El 3 se cancela.', [T`b=\frac{v_c}{3}=\frac{9RT_c}{8p_c}`, 'Has multiplicado por 3 en vez de dividir'], [T`b=\frac{v_c}{3}=\frac{RT_c}{3p_c}`, 'El 8 no se va']),
    P(T`Lo que se atraen, con lo que te han dado. Fíjate en la temperatura al cubo: por eso el agua, con 647 K, sale tan pegajosa.`, T`Escribe $a$.`, T`a=\frac98\,RT_c^2v_c=\frac{27R^2T_c^3}{64p_c}`, T`$\frac98\cdot\frac38=\frac{27}{64}$. Es el de van der Waals por $T_c$.`, [T`a=\frac98\,RT_c^2v_c=\frac{27R^2T_c^2}{64p_c}`, 'Falta una T_c: ese es el de van der Waals'], [T`a=\frac98\,RT_c^2v_c=\frac{3R^2T_c^3}{p_c}`, '9/8 · 3/8 = 27/64']),
    P(T`Sale 0,375 sin usar ningún dato del agua. El modelo dice lo mismo para todos; el agua real no hace caso y da 0,23.`, T`Calcula $Z_c$.`, T`Z_c=\frac{p_cv_c}{RT_c}=\frac38`, 'No depende del gas ni de los datos.', [T`Z_c=\frac{p_cv_c}{RT_c}=\frac83`, 'Invertido'], [T`Z_c=\frac{p_cv_c}{RT_c}=\frac13`, 'Ese es el de Redlich-Kwong'])),

  // ───── Soave (2024) ─────
  D('soave-virial', 'virial', 2, 'Soave simplificada: virial y coeficiente general', EX24 + ', apartado a', T`Para $p=\frac{RT}{v-b}-\frac a{v(v-b)}$, halla $A$, $B$, $C$ y el coeficiente general a partir de $B$.`,
    T`$A=RT$, $B=RTb-a$, $C=Bb$ y, en general, $Bb^{k-1}$ para $\frac1{v^k}$ con $k\ge1$. Todos los coeficientes, salvo $A$, llevan el mismo paréntesis.`,
    P(T`Aquí tamaño y atracción comparten denominador, y eso regala media cuenta: se sacan juntos.`, T`Multiplica por $v$ y saca factor común.`, T`pv=\left(RT-\frac av\right)\frac{1}{1-b/v}`, 'Las dos fracciones comparten el denominador v − b.', [T`pv=\left(RT-a\right)\frac{1}{1-b/v}`, 'La atracción conserva un 1/v'], [T`pv=\frac{RT}{1-b/v}-\frac av`, 'Eso es van der Waals: aquí la atracción también lleva v − b']),
    P(T`Una sola serie para los dos. Si el gas ocupa la décima parte del sitio, 1 + 0,1 + 0,01 y a otra cosa.`, 'Desarrolla la fracción.', T`pv=\left(RT-\frac av\right)\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)`, 'Serie geométrica. No hace falta repetirla para cada término.', [T`pv=\left(RT-\frac av\right)\left(1-\frac bv+\frac{b^2}{v^2}+\cdots\right)`, 'Con 1 − b/v no alternan los signos'], [T`pv=RT-\frac av\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)`, 'La serie multiplica a los dos términos']),
    P(T`Multiplicas dos paréntesis y juntas por montones. En el segundo y en el tercero vuelve a salir lo mismo: $RTb-a$.`, 'Agrupa hasta el tercer término.', T`pv=RT+\frac{RTb-a}{v}+\frac{(RTb-a)\,b}{v^2}+\cdots`, T`En $\frac1{v^2}$: $RTb^2$ de un producto y $-ab$ del otro.`, [T`pv=RT+\frac{RTb-a}{v}+\frac{RTb^2}{v^2}+\cdots`, 'Falta −a/v · b/v'], [T`pv=RT+\frac{RTb-a}{v}+\frac{(RTb-a)^2}{v^2}+\cdots`, 'Lo que se repite es el factor b, no el paréntesis']),
    P(T`Ves el patrón y ya no hace falta seguir. Cada piso es el anterior por $b$, como un eco que se apaga.`, T`Escribe el coeficiente de $\frac1{v^k}$ en función de $B$, con $k\ge1$.`, T`RTb^k-ab^{k-1}=B\,b^{k-1}`, 'De RT por el término k de la serie y de la atracción por el k − 1.', [T`RTb^k-ab^{k-1}=B\,b^{k}`, 'Sobra una b: con k = 1 tiene que dar B'], [T`RTb^k-ab^{k-1}=B^{k}`, 'B no se eleva: se multiplica por b cada vez'])),

  D('soave-boyle', 'boyle', 2, 'Soave simplificada: qué pasa a la temperatura de Boyle', EX24 + ', apartado b', T`Halla la temperatura de Boyle y demuestra que a esa temperatura la isoterma es la de un gas ideal a cualquier presión.`,
    T`Es una rareza de esta ecuación: se anulan todos los coeficientes a la vez. Aun así $\mu_{JK}\neq0$ en $T_B$, porque depende de cómo cambia $v$ con $T$, no solo de su valor.`,
    P(T`Empate entre tamaño y atracción. Hasta aquí, igual que en van der Waals.`, 'Anula el segundo coeficiente.', T`RT_Bb-a=0\;\Rightarrow\;T_B=\frac{a}{Rb}`, 'Es la definición de Boyle: pendiente inicial nula.', [T`RT_Bb-a=0\;\Rightarrow\;T_B=\frac{ab}{R}`, 'b pasa dividiendo'], [T`RT_Bb-a=0\;\Rightarrow\;T_B=\frac{2a}{Rb}`, 'El 2 es de la inversión máxima']),
    P(T`Metes el empate dentro de la ecuación, a ver qué gas queda cuando los dos efectos se compensan.`, T`Sustituye $a=RT_Bb$ en la ecuación de estado.`, T`p=\frac{RT_B}{v-b}\left(1-\frac bv\right)`, T`$\frac a{v(v-b)}=\frac{RT_B}{v-b}\cdot\frac bv$.`, [T`p=\frac{RT_B}{v-b}\left(1-\frac{b}{v^2}\right)`, 'La atracción es a/(v(v−b)): solo una v'], [T`p=\frac{RT_B}{v-b}\left(1+\frac bv\right)`, 'La atracción resta']),
    P(T`Y no queda rastro de ninguno: la ley del gas perfecto, a cualquier presión. En los demás modelos el empate solo dura mientras aprietas poco.`, 'Simplifica.', T`p=\frac{RT_B}{v}`, T`$1-\frac bv=\frac{v-b}v$ y se cancela con el denominador.`, [T`p=\frac{RT_B}{v-b}`, 'El paréntesis no vale 1'], [T`p=\frac{RT_B\,v}{(v-b)^2}`, '1 − b/v = (v−b)/v, no su inverso'])),

  D('soave-inversion', 'inversion', 3, 'Soave simplificada: temperatura de inversión', EX24 + ', apartados c y d', T`Halla $T_i(v)$, la presión sobre la curva de inversión y la máxima temperatura de inversión.`,
    T`$T_i=\frac{2a}{Rb}-\frac a{Rv}$ crece con $v$, y $T_{i,\max}=\frac{2a}{Rb}=2T_B$. Ejemplo: con $v=2b$, $T_i=\frac32T_B$. Ojo: $v=b$ no es un estado posible.`,
    P(T`Este modelo deja despejar la temperatura. Aprovéchalo: te ahorras la mitad de las derivadas.`, T`Despeja $T$: aquí se puede.`, T`RT=p(v-b)+\frac av`, T`De $p=\frac{RT-a/v}{v-b}$. Así solo hay que derivar respecto de $v$.`, [T`RT=p(v-b)-\frac av`, 'La atracción pasa sumando'], [T`RT=p(v-b)+\frac a{v^2}`, 'Esta atracción lleva 1/v al multiplicar por v − b']),
    P(T`Con la presión fija, ¿cuánto hay que calentar para hinchar el gas un poco? Eso mide esta derivada.`, T`Deriva a presión constante.`, T`R\left(\frac{\partial T}{\partial v}\right)_p=p-\frac{a}{v^2}`, T`$b$ es constante y la derivada de $\frac av$ es $-\frac a{v^2}$.`, [T`R\left(\frac{\partial T}{\partial v}\right)_p=p+\frac{a}{v^2}`, 'La derivada de 1/v es negativa'], [T`R\left(\frac{\partial T}{\partial v}\right)_p=p(v-b)-\frac{a}{v^2}`, 'El primer término también se deriva: queda p']),
    P(T`La frontera está donde el gas se hincha en proporción a la temperatura, igual que uno perfecto, aunque no lo sea.`, T`Aplica la condición de inversión, $T=v\left(\frac{\partial T}{\partial v}\right)_p$.`, T`p(v-b)+\frac av=pv-\frac av`, T`Es la condición $T\left(\frac{\partial v}{\partial T}\right)_p=v$ con la derivada invertida. A cada lado, su expresión multiplicada por $R$.`, [T`p(v-b)+\frac av=pv+\frac av`, 'Has arrastrado mal el signo de la derivada'], [T`p(v-b)+\frac av=p-\frac a{v^2}`, 'Falta multiplicar la derivada por v']),
    P(T`Se tacha $pv$ y aparece la presión de cada punto de la frontera. Más diluido, menos presión.`, 'Despeja la presión sobre la curva.', T`p=\frac{2a}{bv}`, T`$pv$ se cancela y queda $pb=\frac{2a}v$.`, [T`p=\frac{a}{bv}`, 'Las dos atracciones se suman: 2a/v'], [T`p=\frac{2ab}{v}`, 'b pasa dividiendo']),
    P(T`Con el volumen y la presión, la ecuación del gas te da la temperatura. Es leer otra vez, no una idea nueva.`, 'Vuelve a la ecuación de estado para la temperatura.', T`T_i=\frac{2a}{Rb}-\frac{a}{Rv}`, T`$RT_i=\frac{2a}{bv}(v-b)+\frac av=\frac{2a}b-\frac{2a}v+\frac av$.`, [T`T_i=\frac{2a}{Rb}-\frac{2a}{Rv}`, 'Falta sumar el a/v de la ecuación de estado'], [T`T_i=\frac{2a}{Rb}+\frac{a}{Rv}`, '−2a/v + a/v = −a/v']),
    P(T`Al diluir, la temperatura frontera sube y se frena contra un techo. El techo es justo el doble del empate de Boyle.`, 'Halla la máxima y compárala con la de Boyle.', T`\frac{dT_i}{dv}=\frac{a}{Rv^2}>0\;\Rightarrow\;T_{i,\max}=\frac{2a}{Rb}=2T_B`, 'Función creciente: el máximo es el límite con v → ∞, a presión nula.', [T`\frac{dT_i}{dv}=\frac{a}{Rv^2}>0\;\Rightarrow\;T_{i,\max}=\frac{a}{Rb}=T_B`, 'Ese es el valor con v = b, donde es mínima'], [T`\frac{dT_i}{dv}=-\frac{a}{Rv^2}<0\;\Rightarrow\;T_{i,\max}=\frac{a}{Rb}=T_B`, 'La derivada de −1/v es +1/v²'])),

  D('soave-inversion-ptpv', 'inversion', 3, 'Soave simplificada: la inversión por el camino general', EX24 + ', apartado c (otro método)', T`Halla $T_i(v)$ de $p=\frac{RTv-a}{v(v-b)}$ con la condición $T\left(\frac{\partial p}{\partial T}\right)_v+v\left(\frac{\partial p}{\partial v}\right)_T=0$.`,
    'Mismo resultado que despejando T. Hacerlo por los dos caminos es la mejor comprobación posible en el examen.',
    P(T`Vas por el camino largo, el que sirve con cualquier modelo. Primero: calentar con el volumen clavado.`, T`Calcula el primer término.`, T`T${pT}=\frac{RT}{v-b}`, 'La atracción no depende de T.', [T`T${pT}=\frac{RT}{v(v-b)}`, 'La v del numerador se cancela con la del denominador'], [T`T${pT}=\frac{RTv-a}{v(v-b)}`, 'Eso es p: la a desaparece al derivar']),
    P(T`Segundo: dar sitio a temperatura fija. Es un cociente, así que cada parte se deriva por turno.`, 'Calcula el segundo.', T`v${pv}=\frac{RT}{v-b}-\frac{(RTv-a)(2v-b)}{v(v-b)^2}`, T`Derivada de un cociente con denominador $v^2-bv$, cuya derivada es $2v-b$.`, [T`v${pv}=\frac{RT}{v-b}-\frac{(RTv-a)(2v-b)}{v^2(v-b)^2}`, 'Has olvidado multiplicar por v el segundo término'], [T`v${pv}=\frac{RT}{v-b}-\frac{(RTv-a)(v-b)}{v(v-b)^2}`, 'La derivada de v² − bv es 2v − b']),
    P(T`Quitas denominadores de golpe. A la izquierda el empuje sale doble, uno por cada camino.`, T`Suma, iguala a cero y multiplica por $v(v-b)^2$.`, T`2RTv(v-b)=(RTv-a)(2v-b)`, 'Los dos primeros términos son iguales y se suman.', [T`RTv(v-b)=(RTv-a)(2v-b)`, 'Hay dos términos RT/(v−b)'], [T`2RT(v-b)=(RTv-a)(2v-b)`, 'Falta la v del factor común']),
    P(T`Multiplicas y se marcha lo más grande, $2RTv^2$. Si no se te va, hay un fallo antes.`, 'Desarrolla y simplifica.', T`-RTbv+2av-ab=0`, T`$2RTv^2$ se va; $-2RTbv+RTbv=-RTbv$.`, [T`-RTbv+2av+ab=0`, '(−a)(−b) = +ab en la derecha, que pasa restando'], [T`-3RTbv+2av-ab=0`, '−2RTbv + RTbv = −RTbv']),
    P(T`Divides y llegas al mismo sitio que por el atajo. Dos caminos y un resultado: eso no pasa por casualidad.`, 'Despeja.', T`T_i=\frac{2a}{Rb}-\frac{a}{Rv}`, 'Se divide entre Rbv.', [T`T_i=\frac{2a}{Rb}-\frac{ab}{Rv}`, 'Al dividir ab/(Rbv) la b se cancela'], [T`T_i=\frac{2a}{Rb}+\frac{a}{Rv}`, 'Signo del último término'])),

  // ───── Barsuk (2022) ─────
  D('barsuk-virial', 'virial', 2, 'Barsuk: desarrollo del virial', EX22 + ', apartado i', T`Para $p=\frac{RT}{v-b}-\frac{a(T)}{v(v+b)}$ con $a(T)=c+d\left(\frac{T_c}T-1\right)$, desarrolla $pv$ hasta segundo orden.`,
    T`$A=RT$, $B=RTb-a(T)$, $C=RTb^2+b\,a(T)$. Mientras no hace falta, $a(T)$ se deja sin desarrollar: menos letras, menos fallos.`,
    P(T`La atracción cambia con la temperatura de una forma rara, $a(T)$. No la abras todavía: en una curva a temperatura fija es un número como otro.`, T`Multiplica por $v$ y prepara las dos series.`, T`pv=\frac{RT}{1-b/v}-\frac{a(T)}{v}\,\frac{1}{1+b/v}`, 'A temperatura constante a(T) es un número.', [T`pv=\frac{RT}{1-b/v}-\frac{a(T)}{v}\,\frac{1}{1-b/v}`, 'El denominador de la atracción es v + b'], [T`pv=\frac{RT}{1-b/v}-\frac{a(T)}{1+b/v}`, 'Falta el 1/v al sacar v de v + b']),
    P(T`Mismo reparto que en Redlich-Kwong. El tirón se debilita un poco al llenarse el sitio, y por eso suma en el tercer montón.`, 'Desarrolla y agrupa.', T`pv=RT+\frac{RTb-a(T)}{v}+\frac{RTb^2+b\,a(T)}{v^2}+\cdots`, 'El segundo término de 1/(1+b/v) es negativo y multiplica a −a(T).', [T`pv=RT+\frac{RTb-a(T)}{v}+\frac{RTb^2-b\,a(T)}{v^2}+\cdots`, 'Menos por menos es más'], [T`pv=RT+\frac{RTb-a(T)}{v}+\frac{RTb^2+a(T)}{v^2}+\cdots`, 'Falta la b que trae el segundo término de la serie']),
    P(T`Ahora sí se abre la caja. Dentro hay una parte que no cambia y otra que se apaga al calentar.`, T`Escribe $B$ con $a(T)$ desarrollada.`, T`B=RTb-(c-d)-\frac{d\,T_c}{T}`, T`$a(T)=c-d+\frac{dT_c}T$.`, [T`B=RTb-(c+d)-\frac{d\,T_c}{T}`, 'El −1 multiplica a d: a(T) = c − d + …'], [T`B=RTb-(c-d)+\frac{d\,T_c}{T}`, 'Toda a(T) resta'])),

  D('barsuk-boyle', 'boyle', 3, 'Barsuk: temperatura de Boyle', EX22 + ', apartado ii', T`Con $B=RTb-(c-d)-\frac{dT_c}T$, halla la temperatura de Boyle.`,
    T`Con $d=0$ queda $T_B=\frac c{Rb}$, la de van der Waals. La otra raíz es negativa, porque el término independiente lo es.`,
    P(T`Empate otra vez, pero con dos clases de tirón: uno fijo y otro que cae con el calor. La temperatura aparece al derecho y al revés, y sale una de segundo grado.`, T`Anula $B$ y multiplica por $T_B$.`, T`RbT_B^2+(d-c)T_B-d\,T_c=0`, 'Es una ecuación de segundo grado porque a(T) tiene un término en 1/T.', [T`RbT_B^2+(c-d)T_B-d\,T_c=0`, '−(c − d) = d − c'], [T`RbT_B^2+(d-c)T_B+d\,T_c=0`, 'El último término de B resta']),
    P(T`Dos soluciones y solo una se puede medir con un termómetro. La que da menos de cero kelvin se tira.`, 'Resuélvela y elige la raíz.', T`T_B=\frac{(c-d)+\sqrt{(c-d)^2+4RbdT_c}}{2Rb}`, 'La raíz con el signo menos da temperatura negativa.', [T`T_B=\frac{(c-d)-\sqrt{(c-d)^2+4RbdT_c}}{2Rb}`, 'Esa raíz es negativa'], [T`T_B=\frac{(c-d)+\sqrt{(c-d)^2-4RbdT_c}}{2Rb}`, 'El término independiente es negativo: −4·Rb·(−dT_c) suma'], [T`T_B=\frac{(d-c)+\sqrt{(c-d)^2+4RbdT_c}}{2Rb}`, 'Es −(d − c) = c − d'])),

  D('barsuk-jk', 'inversion-max', 3, 'Barsuk: Joule-Kelvin en el punto de Boyle', EX22 + ', apartado iii', T`Con los dos primeros términos del virial, calcula $\mu_{JK}$ en el punto de Boyle. ¿Es el de un gas ideal?`,
    T`No es cero, así que no es el de un gas ideal: en Boyle se anula $B'$, pero no su derivada. Con $d=0$ queda $\frac b{c_p}$, el valor conocido de van der Waals.`,
    P(T`$B'$ es el sitio que cada kilo ocupa de más o de menos respecto a un gas perfecto. Lo positivo es tamaño, lo negativo es atracción.`, T`Escribe $B'$.`, T`B'=\frac{B}{RT}=b-\frac{c-d}{RT}-\frac{d\,T_c}{RT^2}`, 'Se divide B entre RT.', [T`B'=\frac{B}{RT}=b-\frac{c-d}{RT}-\frac{d\,T_c}{RT}`, 'dT_c/T entre RT da T²'], [T`B'=\frac{B}{RT}=b-\frac{c-d}{RT}+\frac{d\,T_c}{RT^2}`, 'Ese término también es atracción: resta']),
    P(T`La válvula no mira cuánto vale $B'$, sino cómo cambia al calentar. Las potencias más altas de $T$ caen más deprisa.`, T`Calcula $T\frac{dB'}{dT}$.`, T`T\frac{dB'}{dT}=\frac{c-d}{RT}+\frac{2d\,T_c}{RT^2}`, 'Cada potencia baja con su exponente y cambia de signo.', [T`T\frac{dB'}{dT}=\frac{c-d}{RT}+\frac{d\,T_c}{RT^2}`, 'Falta el 2 de derivar T⁻²'], [T`T\frac{dB'}{dT}=-\frac{c-d}{RT}-\frac{2d\,T_c}{RT^2}`, 'Al derivar T⁻ⁿ sale otro menos']),
    P(T`Restas y lees el resultado: lo que enfría con más, lo que calienta con menos.`, T`Escribe $\mu_{JK}$ a cualquier temperatura.`, T`c_p\,\mu_{JK}=\frac{2(c-d)}{RT}+\frac{3d\,T_c}{RT^2}-b`, T`$c_p\mu_{JK}=T\frac{dB'}{dT}-B'$.`, [T`c_p\,\mu_{JK}=\frac{d\,T_c}{RT^2}+b`, 'B′ resta: hay que cambiar todos sus signos'], [T`c_p\,\mu_{JK}=\frac{c-d}{RT}+\frac{2d\,T_c}{RT^2}-b`, 'Solo has restado b, no toda la B′']),
    P(T`Justo en Boyle el volumen parece de gas perfecto. Pero si calientas un grado deja de parecerlo, y eso la válvula lo nota: se enfría.`, T`Particulariza en $T_B$, donde $B'=0$.`, T`\mu_{JK}(T_B)=\frac{1}{c_p}\left[\frac{c-d}{RT_B}+\frac{2d\,T_c}{RT_B^2}\right]`, 'Solo queda la derivada. Es más corto que sustituir la T_B del apartado ii.', [T`\mu_{JK}(T_B)=0`, 'B′ = 0 no implica dB′/dT = 0'], [T`\mu_{JK}(T_B)=-\frac{b}{c_p}`, 'Ese es el gas sin atracción'])),

  // ───── Beattie-Bridgeman (2020) ─────
  D('beattie-virial', 'virial', 3, 'Beattie-Bridgeman: los coeficientes del virial', EX20 + ', apartados a y b', T`Para $p=\frac{RT}{v^2}\left(1-\frac c{vT^3}\right)\left[v+\beta\left(1-\frac bv\right)\right]-\frac\alpha{v^2}\left(1-\frac av\right)$, halla $A$, $B$, $C$ y $D$, y justifica $E$.`,
    T`$E=0$: es un polinomio que acaba en $\frac1{v^3}$. Con $a=b=c=0$ quedan $B=\beta RT-\alpha$ y $C=0$: van der Waals truncado con $\beta$ de covolumen.`,
    P(T`Da miedo y es la más fácil. Alguien ya la escribió por pisos de $1/v$: no hay que aproximar nada, solo abrir paréntesis.`, T`Multiplica por $v$ y mete el volumen en el corchete.`, T`pv=RT\left(1-\frac{c}{vT^3}\right)\left(1+\frac\beta v-\frac{\beta b}{v^2}\right)-\frac\alpha v+\frac{\alpha a}{v^2}`, 'No hacen falta series: ya son potencias de 1/v.', [T`pv=RT\left(1-\frac{c}{vT^3}\right)\left(1+\frac\beta v-\frac{\beta b}{v^2}\right)-\frac\alpha v-\frac{\alpha a}{v^2}`, '−α·(−a/v) es positivo'], [T`pv=RT\left(1-\frac{c}{vT^3}\right)\left(1+\frac\beta v-\frac{b}{v^2}\right)-\frac\alpha v+\frac{\alpha a}{v^2}`, 'β multiplica también a b/v']),
    P(T`Buscas quién trae exactamente un $1/v$. Hay tres: el tamaño, el tirón y la corrección de baja temperatura.`, T`Lee $B$.`, T`B=\beta RT-\alpha-\frac{Rc}{T^2}`, T`Tres aportaciones con $\frac1v$: $\beta$, $c$ y $\alpha$.`, [T`B=\beta RT-\alpha-\frac{Rc}{T^3}`, 'RT por 1/T³ deja 1/T²'], [T`B=\beta RT-\alpha`, 'Te has dejado el término con c']),
    P(T`Con dos $1/v$ hay invitados directos y una pareja: el $c$ de un paréntesis por el $\beta$ del otro.`, T`Lee $C$.`, T`C=\alpha a-\beta bRT-\frac{R\beta c}{T^2}`, T`El producto cruzado $-\frac c{vT^3}\cdot\frac\beta v$ también es de orden $\frac1{v^2}$.`, [T`C=\alpha a-\beta bRT`, 'Falta el producto cruzado de c con β'], [T`C=\alpha a-\beta bRT+\frac{R\beta c}{T^2}`, 'El producto cruzado lleva un solo menos']),
    P(T`Para juntar tres $1/v$ solo hay una combinación, y para cuatro ninguna. El edificio tiene tres pisos y se acabó.`, T`Lee $D$ y $E$.`, T`D=\frac{R\beta bc}{T^2},\quad E=0`, T`$\left(-\frac c{vT^3}\right)\left(-\frac{\beta b}{v^2}\right)$ es el único producto con $\frac1{v^3}$, y no hay ninguno con $\frac1{v^4}$.`, [T`D=-\frac{R\beta bc}{T^2},\quad E=0`, 'Menos por menos es más'], [T`D=0,\quad E=0`, 'El producto de los dos últimos términos existe: es 1/v · 1/v²'])),

  D('beattie-z', 'virial-p', 2, 'Beattie-Bridgeman: Z como serie en p', EX20 + ', apartado c', T`Con $B=\beta RT-\alpha-\frac{Rc}{T^2}$, halla los dos primeros términos de $Z$ en potencias de $p$.`,
    T`El coeficiente va en 1/Pa y el producto con $p$ no tiene unidades. Con $p\to0$, $Z\to1$.`,
    P(T`En una bombona lees presión, no volumen por kilo. A presión baja, las moléculas por metro cúbico van en proporción al manómetro.`, T`Pasa del desarrollo de $pv$ en $\frac1v$ al de $p$ en primer orden.`, T`pv=RT+\frac{B}{RT}\,p+\cdots`, T`$\frac1v\approx\frac p{RT}$ en el primer orden.`, [T`pv=RT+B\,p+\cdots`, '1/v ≈ p/(RT), no p'], [T`pv=RT+B\,RT\,p+\cdots`, 'Se divide entre RT, no se multiplica']),
    P(T`$Z$ es comparar con el gas perfecto: 1 si se porta bien. Divides todo entre lo que daría el perfecto.`, T`Divide entre $RT$.`, T`Z=1+\frac{B}{(RT)^2}\,p+\cdots`, T`$Z=\frac{pv}{RT}$.`, [T`Z=1+\frac{B}{RT}\,p+\cdots`, 'Eso es B′: falta dividir otra vez entre RT'], [T`Z=RT+\frac{B}{(RT)^2}\,p+\cdots`, 'El primer término de Z es 1']),
    P(T`Abres $B$ y se ve quién hace qué: uno infla y dos encogen, y los que encogen pierden fuerza muy deprisa al calentar.`, T`Sustituye $B$.`, T`Z=1+\left(\frac{\beta}{RT}-\frac{\alpha}{R^2T^2}-\frac{c}{RT^4}\right)p+\cdots`, T`Cada término de $B$ entre $R^2T^2$.`, [T`Z=1+\left(\frac{\beta}{RT}-\frac{\alpha}{R^2T^2}-\frac{c}{RT^3}\right)p+\cdots`, 'Rc/T² entre R²T² da c/(RT⁴)'], [T`Z=1+\left(\beta-\frac{\alpha}{R^2T^2}-\frac{c}{RT^4}\right)p+\cdots`, 'βRT entre (RT)² deja β/(RT)'])),

  D('beattie-boyle-inversion', 'inversion-max', 2, 'Beattie-Bridgeman: Boyle e inversión con c = 0', EX20 + ', apartados d y e', T`Con $c=0$, halla la temperatura de Boyle y la máxima temperatura de inversión.`,
    T`$T_B=\frac\alpha{\beta R}$ y $T_{i,\max}=\frac{2\alpha}{\beta R}$: mismo patrón que van der Waals con $\alpha$ de atracción y $\beta$ de covolumen.`,
    P(T`Sin la corrección de frío quedan dos bandos: $\beta$ estorba, $\alpha$ atrae. Empate en una línea.`, T`Anula $B$ con $c=0$.`, T`\beta RT_B-\alpha=0\;\Rightarrow\;T_B=\frac{\alpha}{\beta R}`, 'Boyle: segundo coeficiente nulo.', [T`\beta RT_B-\alpha=0\;\Rightarrow\;T_B=\frac{\beta R}{\alpha}`, 'Despejado al revés: no salen kelvin'], [T`\beta RT_B-\alpha=0\;\Rightarrow\;T_B=\sqrt{\frac{\alpha}{\beta R}}`, 'No hay T²: la raíz es de Berthelot']),
    P(T`Para la válvula hace falta saber cómo cambia el pellizco con la temperatura. El tamaño no cambia; el tirón se diluye.`, T`Escribe $B'$ y $T\frac{dB'}{dT}$.`, T`B'=\beta-\frac{\alpha}{RT},\quad T\frac{dB'}{dT}=\frac{\alpha}{RT}`, T`$B'=\frac B{RT}$.`, [T`B'=\beta-\frac{\alpha}{RT},\quad T\frac{dB'}{dT}=-\frac{\alpha}{RT}`, 'La derivada de −1/T es +1/T²'], [T`B'=\beta RT-\alpha,\quad T\frac{dB'}{dT}=\beta RT`, 'Eso es B: hay que dividir entre RT antes de derivar']),
    P(T`El tirón cuenta dos veces, el tamaño una. Por eso aquí la frontera está al doble de temperatura que el empate.`, 'Impón la condición de inversión a baja presión.', T`\frac{\alpha}{RT}=\beta-\frac{\alpha}{RT}\;\Rightarrow\;T_{i,\max}=\frac{2\alpha}{\beta R}`, T`$T\frac{dB'}{dT}=B'$.`, [T`\frac{\alpha}{RT}=\beta-\frac{\alpha}{RT}\;\Rightarrow\;T_{i,\max}=\frac{\alpha}{2\beta R}`, 'El 2 queda en el numerador'], [T`\frac{\alpha}{RT}=\beta\;\Rightarrow\;T_{i,\max}=\frac{\alpha}{\beta R}`, 'Has igualado a β en vez de a B′: te ha salido Boyle'])),

  // ───── Dieterici ─────
  D('dieterici-virial', 'tabla-n', 3, 'Dieterici: coeficientes del virial', 'Tema 8', T`Para $p=\frac{RT}{v-b}e^{-a/(RTv)}$, halla $B$ y $C$ del desarrollo de $pv$ en $\frac1v$.`,
    T`$B$ es el de van der Waals, y $T_B=\frac a{Rb}$. $C$ no: la exponencial añade dos términos.`,
    P(T`Aquí la atracción no resta, frena: de cada cien moléculas que van a la pared, llegan unas pocas menos. Eso es la exponencial. Si frena poco, 10 %, queda $1-0{,}1+0{,}005$.`, T`Multiplica por $v$ y desarrolla los dos factores hasta $\frac1{v^2}$.`, T`pv=RT\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)\left(1-\frac{a}{RTv}+\frac{a^2}{2R^2T^2v^2}+\cdots\right)`, T`$e^{-x}=1-x+\frac{x^2}2$ con $x=\frac a{RTv}$.`, [T`pv=RT\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)\left(1-\frac{a}{RTv}+\frac{a^2}{R^2T^2v^2}+\cdots\right)`, 'Falta el 1/2 del segundo término de la exponencial'], [T`pv=RT\left(1+\frac bv+\frac{b^2}{v^2}+\cdots\right)\left(1-\frac{a}{RTv}-\frac{a^2}{2R^2T^2v^2}+\cdots\right)`, 'El cuadrado es positivo']),
    P(T`Para tener un $1/v$ coges uno de un paréntesis o uno del otro. Nada más.`, T`Reúne los términos en $\frac1v$.`, T`B=RT\left(b-\frac{a}{RT}\right)=RTb-a`, 'Uno de cada factor.', [T`B=RT\left(b+\frac{a}{RT}\right)=RTb+a`, 'La exponencial es decreciente: resta'], [T`B=b-\frac{a}{RT}`, 'Falta el RT que multiplica a todo: ese es B′']),
    P(T`Para $1/v^2$ hay tres maneras: los dos del primero, los dos del segundo o uno de cada. La tercera se olvida siempre.`, T`Reúne los tres productos en $\frac1{v^2}$.`, T`C=RTb^2-ab+\frac{a^2}{2RT}`, T`$b^2$, el cruzado $-\frac{ab}{RT}$ y $\frac{a^2}{2R^2T^2}$, todo por $RT$.`, [T`C=RTb^2-ab`, 'Falta el término cuadrático de la exponencial'], [T`C=RTb^2+\frac{a^2}{2RT}`, 'Falta el producto cruzado'], [T`C=RTb^2`, 'Es el de van der Waals'])),

  D('patron-n', 'tabla-n', 2, 'Boyle e inversión para cualquier exponente', 'Tema 8', T`Para un gas con $B'=b-\frac a{RT^n}$, halla $T_B$ y $T_{i,\max}$ y su cociente.`,
    T`$n=1$: $2$ (van der Waals). $n=\frac32$: $1{,}84$ (Redlich-Kwong). $n=2$: $1{,}73$ (Berthelot).`,
    P(T`La $n$ dice lo rápido que se rinde la atracción al calentar. Con $n$ grande, un poco de calor basta para el empate.`, 'Anula el segundo coeficiente.', T`T_B^{\,n}=\frac{a}{Rb}`, T`$b=\frac a{RT_B^n}$.`, [T`T_B^{\,n}=\frac{Rb}{a}`, 'Despejado al revés'], [T`T_B^{\,n}=\frac{na}{Rb}`, 'La n solo aparece al derivar: Boyle no deriva respecto de T']),
    P(T`La válvula pregunta cómo cambia ese tirón. Cambia $n$ veces lo que vale: el exponente baja a trabajar.`, T`Calcula $T\frac{dB'}{dT}$.`, T`T\frac{dB'}{dT}=\frac{na}{RT^n}`, T`$\frac{d}{dT}(-T^{-n})=nT^{-n-1}$.`, [T`T\frac{dB'}{dT}=-\frac{na}{RT^n}`, 'Los dos menos se compensan'], [T`T\frac{dB'}{dT}=\frac{na}{RT^{n+1}}`, 'Falta multiplicar por T']),
    P(T`Al juntar los tirones, los $n$ de la derivada y el que ya estaba, son $n+1$.`, T`Iguálalo a $B'$.`, T`T_{i,\max}^{\,n}=\frac{(n+1)\,a}{Rb}`, T`$\frac{na}{RT^n}=b-\frac a{RT^n}$.`, [T`T_{i,\max}^{\,n}=\frac{na}{Rb}`, 'Has igualado a b: falta el término de B′'], [T`T_{i,\max}^{\,n}=\frac{(n-1)\,a}{Rb}`, 'El a/(RTⁿ) de B′ pasa sumando']),
    P(T`Se dividen y se va todo lo del gas. Queda un número que solo depende de $n$, y con él compruebas cualquier examen en un minuto.`, 'Divide las dos temperaturas.', T`\frac{T_{i,\max}}{T_B}=(n+1)^{1/n}`, 'Siempre mayor que 1: la inversión máxima está por encima de Boyle.', [T`\frac{T_{i,\max}}{T_B}=n+1`, 'Solo vale con n = 1: falta la raíz n-ésima'], [T`\frac{T_{i,\max}}{T_B}=(n+1)^{n}`, 'El exponente es el inverso'])),

  D('dieterici-critico', 'critico', 3, 'Punto crítico de Dieterici', 'Colección V, problema 16a', T`Halla $v_c$, $T_c$ y $p_c$ de un gas de Dieterici, $p=\frac{RT}{v-b}e^{-a/(RTv)}$.`,
    T`$v_c=2b$, $T_c=\frac a{4Rb}$, $p_c=\frac a{4b^2}e^{-2}$ y $Z_c=2e^{-2}=0{,}271$, más cerca de los gases reales que el $0{,}375$ de van der Waals.`,
    P(T`Una exponencial por una fracción es incómoda de derivar. El logaritmo la desmonta en tres piezas sueltas, y donde $p$ se queda plana, su logaritmo también.`, T`Toma logaritmos de $p$ para derivar mejor.`, T`\ln p=\ln(RT)-\ln(v-b)-\frac{a}{RTv}`, T`En C basta con anular las dos derivadas de $\ln p$: si $p_v=0$, entonces $p_{vv}=p\,(\ln p)_{vv}$.`, [T`\ln p=\ln(RT)-\ln(v-b)+\frac{a}{RTv}`, 'El exponente es negativo'], [T`\ln p=\ln(RT)-\ln(v-b)-\ln\frac{a}{RTv}`, 'El logaritmo de una exponencial es el exponente']),
    P(T`El rellano otra vez: al dar sitio, lo que se pierde de empuje lo compensa exactamente lo que afloja el tirón.`, 'Anula la primera derivada.', T`\frac{1}{v_c-b}=\frac{a}{RT_cv_c^2}`, T`$-\frac1{v-b}+\frac a{RTv^2}=0$.`, [T`\frac{1}{v_c-b}=\frac{a}{RT_cv_c}`, 'La derivada de 1/v es −1/v²'], [T`\frac{1}{v_c-b}=\frac{2a}{RT_cv_c^2}`, 'El 2 aparece en la segunda derivada']),
    P(T`Y que no se doble. Cada pieza se deriva por su cuenta, sin mezclas.`, 'Anula la segunda derivada.', T`\frac{1}{(v_c-b)^2}=\frac{2a}{RT_cv_c^3}`, T`$\frac1{(v-b)^2}-\frac{2a}{RTv^3}=0$.`, [T`\frac{2}{(v_c-b)^2}=\frac{2a}{RT_cv_c^3}`, 'La derivada de −1/(v−b) es 1/(v−b)², sin 2'], [T`\frac{1}{(v_c-b)^2}=\frac{a}{RT_cv_c^3}`, 'Falta el 2 del exponente']),
    P(T`Una entre otra y se marcha todo menos el volumen. Aquí el rellano está en el doble de lo que ocupan las moléculas, más apretado que en van der Waals.`, 'Divide la segunda entre la primera.', T`\frac{1}{v_c-b}=\frac{2}{v_c}\;\Rightarrow\;v_c=2b`, 'Se van a, R y la temperatura.', [T`\frac{1}{v_c-b}=\frac{2}{v_c}\;\Rightarrow\;v_c=3b`, 'v = 2v − 2b da v = 2b; el 3b es de van der Waals'], [T`\frac{1}{v_c-b}=\frac{1}{2v_c}\;\Rightarrow\;v_c=-b`, 'El 2 está en el numerador; un volumen negativo te avisa']),
    P(T`Con el volumen puesto, cualquiera de las dos condiciones da la temperatura.`, 'Saca la temperatura crítica de la primera condición.', T`\frac1b=\frac{a}{4RT_cb^2}\;\Rightarrow\;T_c=\frac{a}{4Rb}`, T`$v_c-b=b$ y $v_c^2=4b^2$.`, [T`\frac1b=\frac{a}{2RT_cb^2}\;\Rightarrow\;T_c=\frac{a}{2Rb}`, '(2b)² = 4b²'], [T`\frac1b=\frac{a}{4RT_cb^2}\;\Rightarrow\;T_c=\frac{4a}{Rb}`, 'El 4 se queda dividiendo']),
    P(T`El exponente se convierte en un 2 limpio. $e^{-2}$ es 0,135: solo uno de cada siete empujones llega entero a la pared.`, 'Lleva todo a la ecuación de estado.', T`p_c=\frac{RT_c}{b}\,e^{-2}=\frac{a}{4b^2}\,e^{-2}`, T`El exponente en C vale $\frac a{RT_cv_c}=\frac{4b}{2b}=2$.`, [T`p_c=\frac{RT_c}{b}\,e^{-1}=\frac{a}{4b^2}\,e^{-1}`, 'a/(RT_c v_c) = 4b/(2b) = 2'], [T`p_c=\frac{RT_c}{2b}\,e^{-2}=\frac{a}{8b^2}\,e^{-2}`, 'v_c − b es b, no 2b'])),

  D('dieterici-reducida', 'reducidas', 3, 'Dieterici en variables reducidas', 'Colección V, problema 16a', T`Escribe la ecuación de Dieterici en forma reducida.`,
    T`En $(1,1,1)$: $\frac12=\frac12e^0$. Con $v_r\to\infty$, $\frac{p_rv_r}{T_r}\to\frac12e^2=\frac1{Z_c}$.`,
    P(T`Cambias las letras del gas por lo que se mide en su punto crítico. El $e^2$ viene de deshacer aquel 0,135.`, T`Expresa $a$, $b$ y $R$ con el punto crítico.`, T`b=\frac{v_c}{2},\quad a=2RT_cv_c,\quad R=\frac{e^2p_cv_c}{2T_c}`, T`De $v_c=2b$, $T_c=\frac a{4Rb}$ y $p_c=\frac{RT_c}be^{-2}$.`, [T`b=\frac{v_c}{2},\quad a=4RT_cv_c,\quad R=\frac{e^2p_cv_c}{2T_c}`, 'a = 4RbT_c con b = v_c/2 da 2RT_c v_c'], [T`b=\frac{v_c}{2},\quad a=2RT_cv_c,\quad R=\frac{p_cv_c}{2e^2T_c}`, 'El e² pasa al otro lado multiplicando']),
    P(T`El exponente es un número sin unidades y se queda con una pinta mínima. En el punto crítico tiene que valer 2.`, 'Reduce el exponente.', T`\frac{a}{RTv}=\frac{2}{T_rv_r}`, T`$\frac{2RT_cv_c}{RT_rT_cv_rv_c}$.`, [T`\frac{a}{RTv}=\frac{1}{T_rv_r}`, 'En C tiene que valer 2'], [T`\frac{a}{RTv}=2T_rv_r`, 'T y v están en el denominador']),
    P(T`Fuera del exponente, lo de siempre: cada cosa partida por su valor crítico.`, 'Reduce el resto de la ecuación.', T`p_r\left(v_r-\frac12\right)=\frac{e^2}{2}\,T_r\,e^{-2/(T_rv_r)}`, T`Se divide $p(v-b)=RTe^{-x}$ entre $p_cv_c$, con $\frac{RT_c}{p_cv_c}=\frac{e^2}2$.`, [T`p_r\left(v_r-\frac12\right)=\frac{1}{2}\,T_r\,e^{-2/(T_rv_r)}`, 'Se ha perdido el e² de R'], [T`p_r\left(v_r-\frac13\right)=\frac{e^2}{2}\,T_r\,e^{-2/(T_rv_r)}`, 'Ese 1/3 es de van der Waals']),
    P(T`Dos exponenciales multiplicadas son una con los exponentes sumados. En el punto crítico el corchete da cero y la exponencial, 1.`, 'Junta las dos exponenciales.', T`p_r\left(v_r-\frac12\right)=\frac{T_r}{2}\exp\left[2\left(1-\frac{1}{T_rv_r}\right)\right]`, 'Producto de exponenciales: suma de exponentes.', [T`p_r\left(v_r-\frac12\right)=\frac{T_r}{2}\exp\left[2\left(1+\frac{1}{T_rv_r}\right)\right]`, 'El segundo exponente es negativo'], [T`p_r\left(v_r-\frac12\right)=\frac{T_r}{2}\exp\left[-\frac{4}{T_rv_r}\right]`, 'Los exponentes se suman, no se multiplican'])),

  D('dieterici-inversion', 'inversion', 3, 'Inversión de Dieterici', 'Colección V, problema 19b', T`Determina la temperatura de inversión y su máximo para un gas de Dieterici.`,
    T`$T_{i,\max}=\frac{2a}{Rb}=2T_B=8T_c$, la misma expresión que van der Waals en $a$ y $b$, aunque con $T_c$ el factor no es $6{,}75$.`,
    P(T`La exponencial estorba en cada derivada. Si divides todo entre $p$ aparecen logaritmos y desaparece.`, T`Divide la condición de inversión entre $p$ para usar logaritmos.`, T`T\left(\frac{\partial\ln p}{\partial T}\right)_v+v\left(\frac{\partial\ln p}{\partial v}\right)_T=0`, T`$\frac1p\frac{\partial p}{\partial T}=\frac{\partial\ln p}{\partial T}$: las exponenciales desaparecen.`, [T`T\left(\frac{\partial\ln p}{\partial T}\right)_v-v\left(\frac{\partial\ln p}{\partial v}\right)_T=0`, 'La condición original es una suma'], [T`\left(\frac{\partial\ln p}{\partial T}\right)_v+\left(\frac{\partial\ln p}{\partial v}\right)_T=0`, 'Faltan los factores T y v']),
    P(T`Calentar acelera a las moléculas y afloja el tirón: dos motivos para que suba la presión.`, T`Deriva $\ln p$ respecto de $T$.`, T`\left(\frac{\partial\ln p}{\partial T}\right)_v=\frac1T+\frac{a}{RT^2v}`, T`$\ln p=\ln RT-\ln(v-b)-\frac a{RTv}$.`, [T`\left(\frac{\partial\ln p}{\partial T}\right)_v=\frac1T-\frac{a}{RT^2v}`, 'La derivada de −1/T es positiva'], [T`\left(\frac{\partial\ln p}{\partial T}\right)_v=\frac1T`, 'El exponente también depende de T']),
    P(T`Dar sitio quita empuje y también quita tirón. Un signo para cada uno.`, T`Deriva $\ln p$ respecto de $v$.`, T`\left(\frac{\partial\ln p}{\partial v}\right)_T=-\frac{1}{v-b}+\frac{a}{RTv^2}`, 'La derivada de −1/v es +1/v².', [T`\left(\frac{\partial\ln p}{\partial v}\right)_T=-\frac{1}{v-b}-\frac{a}{RTv^2}`, 'Signo del segundo término'], [T`\left(\frac{\partial\ln p}{\partial v}\right)_T=\frac{1}{v-b}+\frac{a}{RTv^2}`, 'El logaritmo de v − b resta']),
    P(T`Juntas las dos mitades. El tirón sale por partida doble, una vez de cada camino.`, 'Sustituye y agrupa.', T`1-\frac{v}{v-b}+\frac{2a}{RTv}=0`, 'Las dos aportaciones de la atracción son iguales y se suman.', [T`1-\frac{v}{v-b}+\frac{a}{RTv}=0`, 'Hay dos términos a/(RTv)'], [T`1+\frac{v}{v-b}+\frac{2a}{RTv}=0`, 'Con todo positivo no hay solución']),
    P(T`Los dos primeros términos se comen casi del todo: solo sobra lo que ocupan las moléculas. De ahí sale la temperatura.`, 'Despeja la temperatura.', T`T_i=\frac{2a(v-b)}{Rbv}`, T`$\frac v{v-b}-1=\frac b{v-b}$.`, [T`T_i=\frac{2a(v-b)}{Rv^2}`, 'v/(v−b) − 1 = b/(v−b), no v/(v−b)'], [T`T_i=\frac{2a}{Rb}\left(\frac{v-b}{v}\right)^2`, 'Esa es la de van der Waals: aquí sin cuadrado']),
    P(T`Gas muy diluido, paréntesis a 1. En este modelo son ocho veces la crítica; en van der Waals, 6,75.`, 'Halla el máximo y exprésalo con el punto crítico.', T`T_{i,\max}=\frac{2a}{Rb}=8\,T_c`, T`$T_c=\frac a{4Rb}$.`, [T`T_{i,\max}=\frac{2a}{Rb}=\frac{27}{4}\,T_c`, 'El 27/4 es de van der Waals; en Dieterici a/(Rb) = 4T_c'], [T`T_{i,\max}=\frac{2a}{Rb}=\frac12\,T_c`, '2a/(Rb) = 2·4T_c'])),

  // ───── Clausius, Callendar ─────
  D('clausius-critico', 'critico', 3, 'Punto crítico de Clausius', 'Propio (ecuación del tema 8 que aún no ha caído)', T`Halla $v_c$ y $T_c$ de $p=\frac{RT}{v-b}-\frac a{T(v+c)^2}$.`,
    T`$v_c=3b+2c$ y $T_c=\sqrt{\frac{8a}{27R(b+c)}}$. Con $c=0$ se recupera Berthelot.`,
    P(T`Como Berthelot, pero con un retoque: el tirón nota el volumen un poco más grande de lo que es. Esa es la $c$, y sirve para clavar el volumen crítico real.`, 'Anula la primera derivada.', T`\frac{RT_c}{(v_c-b)^2}=\frac{2a}{T_c(v_c+c)^3}`, 'Igual que Berthelot con v + c en la atracción.', [T`\frac{RT_c}{(v_c-b)^2}=\frac{2a}{T_cv_c^3}`, 'Eso es Berthelot: falta c'], [T`\frac{RT_c}{(v_c-b)^2}=\frac{2a}{(v_c+c)^3}`, 'La atracción va dividida entre T']),
    P(T`Segunda condición, sin sorpresas. Lo que cambia es solo que donde había $v$ hay $v+c$.`, 'Anula la segunda.', T`\frac{2RT_c}{(v_c-b)^3}=\frac{6a}{T_c(v_c+c)^4}`, 'Segunda derivada de cada término, en valor absoluto.', [T`\frac{RT_c}{(v_c-b)^3}=\frac{6a}{T_c(v_c+c)^4}`, 'Falta el 2 del término de tamaño'], [T`\frac{2RT_c}{(v_c-b)^3}=\frac{2a}{T_c(v_c+c)^4}`, 'Falta el 3 del exponente']),
    P(T`Dividir limpia todo menos los volúmenes. Con $c=0$ vuelves al triple de siempre.`, 'Divide y despeja el volumen.', T`3(v_c-b)=2(v_c+c)\;\Rightarrow\;v_c=3b+2c`, T`$\frac{v_c-b}2=\frac{v_c+c}3$.`, [T`2(v_c-b)=3(v_c+c)\;\Rightarrow\;v_c=-2b-3c`, 'Coeficientes cruzados'], [T`3(v_c-b)=2(v_c+c)\;\Rightarrow\;v_c=3b-2c`, 'El 2c pasa sumando']),
    P(T`Antes de sustituir, simplifica. Los dos paréntesis salen múltiplos de $b+c$ y la cuenta se hace sola.`, 'Calcula los dos paréntesis.', T`v_c-b=2(b+c),\quad v_c+c=3(b+c)`, 'Los dos son proporcionales a b + c.', [T`v_c-b=2b,\quad v_c+c=3b`, 'Has perdido la c'], [T`v_c-b=2(b+c),\quad v_c+c=3b+2c`, 'Falta sumar la c: 3b + 2c + c']),
    P(T`La temperatura está en dos sitios, así que habrá raíz. Una $c$ mayor afloja el tirón y baja la temperatura crítica.`, 'Saca la temperatura crítica.', T`T_c=\sqrt{\frac{8a}{27R(b+c)}}`, T`$\frac{RT_c}{4(b+c)^2}=\frac{2a}{27T_c(b+c)^3}$.`, [T`T_c=\frac{8a}{27R(b+c)}`, 'Falta la raíz'], [T`T_c=\sqrt{\frac{8a}{27Rb}}`, 'Es la de Berthelot: aquí va b + c'])),

  D('clausius-virial', 'virial', 3, 'Clausius: virial, Boyle e inversión', 'Propio (ecuación del tema 8 que aún no ha caído)', T`Halla $B$, $C$, $T_B$ y $T_{i,\max}$ de $p=\frac{RT}{v-b}-\frac a{T(v+c)^2}$.`,
    T`Boyle e inversión máxima son las de Berthelot: $c$ solo entra en $C$, y a baja presión no se nota.`,
    P(T`¿Qué hace la $c$ con el gas diluido? Dividir entre 1,01 dos veces es quitar un 2 %. Ese es el 2.`, T`Desarrolla $\frac{v}{(v+c)^2}$ en potencias de $\frac1v$.`, T`\frac{v}{(v+c)^2}=\frac1v\left(1-\frac{2c}{v}+\cdots\right)`, T`$\frac1{(1+x)^2}=1-2x+\dots$`, [T`\frac{v}{(v+c)^2}=\frac1v\left(1-\frac{c}{v}+\cdots\right)`, 'Está al cuadrado: el coeficiente es −2'], [T`\frac{v}{(v+c)^2}=\frac1v\left(1+\frac{2c}{v}+\cdots\right)`, 'Al sumar c el denominador crece y la fracción baja']),
    P(T`El retoque llega tarde: no aparece en los choques de dos, solo en los de tres.`, T`Lee $B$ y $C$.`, T`B=RTb-\frac aT,\quad C=RTb^2+\frac{2ac}{T}`, T`En $C$ se juntan $RTb^2$ y $-\frac aT\cdot(-2c)$.`, [T`B=RTb-\frac aT,\quad C=RTb^2-\frac{2ac}{T}`, 'Menos por menos es más'], [T`B=RTb-\frac aT,\quad C=RTb^2`, 'Es Berthelot: te falta el efecto de c']),
    P(T`Como el empate se decide con los choques de dos, la $c$ no pinta nada. Sale lo mismo que en Berthelot.`, 'Halla la temperatura de Boyle.', T`T_B=\sqrt{\frac{a}{Rb}}`, 'B no depende de c.', [T`T_B=\frac{a}{Rb}`, 'Falta la raíz'], [T`T_B=\sqrt{\frac{a}{R(b+c)}}`, 'c no aparece en B']),
    P(T`Igual con la válvula a baja presión. Dos por la derivada y uno de $B'$: tres.`, 'Halla la máxima temperatura de inversión.', T`T\frac{dB'}{dT}=\frac{2a}{RT^2}=b-\frac{a}{RT^2}\;\Rightarrow\;T_{i,\max}=\sqrt{\frac{3a}{Rb}}`, T`$B'=b-\frac a{RT^2}$.`, [T`T\frac{dB'}{dT}=\frac{a}{RT^2}=b-\frac{a}{RT^2}\;\Rightarrow\;T_{i,\max}=\sqrt{\frac{2a}{Rb}}`, 'Al derivar T⁻² baja un 2'], [T`T\frac{dB'}{dT}=\frac{2a}{RT^2}=b\;\Rightarrow\;T_{i,\max}=\sqrt{\frac{2a}{Rb}}`, 'Has igualado a b, no a B′'])),

  D('callendar', 'inversion', 2, 'Ecuación de Callendar completa', 'P2 enero 2021, test 1.1 (ampliada)', T`Un gas cumple $p(v-b)=RT-\frac{ap}{T^\lambda}$. Halla $T_B$, $\mu_{JK}$ y $T_i$.`,
    T`$T_i$ no depende de $p$, porque la ecuación es lineal en $p$. El cociente $\frac{T_i}{T_B}=(\lambda+1)^{1/\lambda}$ sigue el patrón general.`,
    P(T`Está escrita ya en el idioma del manómetro. Abres el paréntesis, pasas $pb$ al otro lado y se acabó: no hay más pisos.`, T`Escribe la ecuación como un virial en $p$.`, T`pv=RT+\left(b-\frac{a}{T^\lambda}\right)p`, 'Es exacta: no hay más términos.', [T`pv=RT+\left(b+\frac{a}{T^\lambda}\right)p`, 'La atracción resta'], [T`pv=RT+\left(b-\frac{a}{RT^\lambda}\right)p`, 'En Callendar a no va dividida entre R']),
    P(T`El paréntesis es tamaño menos tirón. Lo pones a cero.`, 'Halla la temperatura de Boyle.', T`T_B=\left(\frac ab\right)^{1/\lambda}`, 'Se anula el paréntesis.', [T`T_B=\left(\frac ab\right)^{\lambda}`, 'El exponente se invierte al despejar'], [T`T_B=\left(\frac{a}{Rb}\right)^{1/\lambda}`, 'Aquí no hay R']),
    P(T`El tamaño calienta siempre igual; el tirón enfría y cuenta $\lambda+1$ veces.`, T`Calcula $c_p\mu_{JK}$.`, T`c_p\,\mu_{JK}=\frac{(\lambda+1)\,a}{T^\lambda}-b`, T`$T\frac{dB'}{dT}-B'=\frac{\lambda a}{T^\lambda}-b+\frac a{T^\lambda}$.`, [T`c_p\,\mu_{JK}=\frac{(\lambda-1)\,a}{T^\lambda}-b`, 'Al restar B′ su −a/T^λ pasa a sumar'], [T`c_p\,\mu_{JK}=\frac{\lambda a}{T^\lambda}-b`, 'Solo has restado b']),
    P(T`No aparece la presión por ningún lado. En este gas la frontera entre enfriar y calentar es una raya horizontal.`, 'Anúlalo.', T`T_i=\left[\frac{(\lambda+1)\,a}{b}\right]^{1/\lambda}`, 'Por debajo se enfría y por encima se calienta, a cualquier presión.', [T`T_i=(\lambda+1)\left(\frac{a}{b}\right)^{1/\lambda}`, 'El factor λ+1 también va dentro del exponente'], [T`T_i=\left[\frac{\lambda a}{b}\right]^{1/\lambda}`, 'Falta el +1 que viene de −B′'])),

  // ───── Te dan alfa o g ─────
  D('inversion-alfa', 'inversion', 1, 'Inversión cuando te dan α', 'P2 enero 2026, cuestión 3', T`Un gas tiene $\alpha=\frac1T+\frac1{vT}\left(\frac{3a}{T^2}-b\right)$. Halla la temperatura de inversión.`,
    T`$T_i=\sqrt{\frac{3a}b}$. Por debajo, $T\alpha>1$ y se enfría al expandir. No depende del volumen.`,
    P(T`Te dan de regalo cuánto se hincha el gas por cada grado. Si se hincha más que un gas perfecto, en la válvula se enfría; si menos, se calienta.`, T`Escribe $\mu_{JK}$ con $\alpha$.`, T`\mu_{JK}=\frac{v}{c_p}\,(T\alpha-1)`, T`$\left(\frac{\partial v}{\partial T}\right)_p=v\alpha$.`, [T`\mu_{JK}=\frac{v}{c_p}\,(1-T\alpha)`, 'Signo: μ > 0 cuando el gas se dilata más que el ideal'], [T`\mu_{JK}=\frac{1}{c_p}\,(T\alpha-1)`, 'Falta el volumen']),
    P(T`El gas perfecto se hincha $1/T$. Multiplicas y restas, y lo que queda es solo el desvío.`, T`Calcula $T\alpha-1$.`, T`T\alpha-1=\frac1v\left(\frac{3a}{T^2}-b\right)`, 'El primer 1/T por T da 1 y se cancela.', [T`T\alpha-1=\frac{1}{vT}\left(\frac{3a}{T^2}-b\right)`, 'La T también multiplica al segundo término'], [T`T\alpha-1=1+\frac1v\left(\frac{3a}{T^2}-b\right)`, 'El 1 ya se ha ido']),
    P(T`La frontera es desvío cero. El volumen no pinta nada: solo pelea la temperatura contra las dos constantes.`, T`Anula $\mu_{JK}$.`, T`\frac{3a}{T_i^2}=b\;\Rightarrow\;T_i=\sqrt{\frac{3a}{b}}`, 'v y c_p son finitos y positivos: manda el paréntesis.', [T`\frac{3a}{T_i^2}=b\;\Rightarrow\;T_i=\frac{3a}{b}`, 'Falta la raíz'], [T`\frac{3a}{T_i^2}=b\;\Rightarrow\;T_i=\sqrt{\frac{b}{3a}}`, 'Fracción invertida'])),

  D('gibbs-estado', 'gibbs', 2, 'Del potencial de Gibbs a la ecuación de estado', 'Colección V, problema 17a y b', T`Con $g=RT\ln p+p\left(b-\frac a{RT}\right)+\varphi(T)$, obtén la ecuación de estado, la entropía y di cuándo coincide con van der Waals.`,
    T`Coinciden a presión baja, donde sobran los términos en $p^2$. En general $C'$ es cero aquí y $\frac{a(2RTb-a)}{(RT)^3}$ en van der Waals.`,
    P(T`$g$ es un paquete cerrado. Lo aprietas un poco y lo que cambia es el volumen; lo calientas y lo que cambia es el desorden.`, T`Escribe qué son las derivadas de $g$.`, T`v=\left(\frac{\partial g}{\partial p}\right)_T,\quad s=-\left(\frac{\partial g}{\partial T}\right)_p`, T`$dg=-s\,dT+v\,dp$.`, [T`v=\left(\frac{\partial g}{\partial T}\right)_p,\quad s=-\left(\frac{\partial g}{\partial p}\right)_T`, 'Has cruzado las variables'], [T`v=-\left(\frac{\partial g}{\partial p}\right)_T,\quad s=-\left(\frac{\partial g}{\partial T}\right)_p`, 'El término v dp es positivo']),
    P(T`Aprietas sin calentar: el trozo que solo habla de temperatura ni se inmuta. Lo que sale es cuánto ocupa un kilo.`, 'Deriva respecto de p.', T`v=\frac{RT}{p}+b-\frac{a}{RT}`, T`$\varphi(T)$ desaparece.`, [T`v=\frac{RT}{p}+p\left(b-\frac{a}{RT}\right)`, 'Al derivar p por una constante queda la constante'], [T`v=RT\ln p+b-\frac{a}{RT}`, 'La derivada de ln p es 1/p']),
    P(T`Lo pones en la forma de siempre, gas perfecto más pellizco, y reconoces el pellizco de van der Waals.`, 'Escríbela como virial en p.', T`pv=RT+\left(b-\frac{a}{RT}\right)p`, T`Mismo $B'$ que van der Waals, que además tiene términos en $p^2$.`, [T`pv=RT+\left(RTb-a\right)p`, 'Ese es B, el coeficiente de 1/v'], [T`pv=RT+b-\frac{a}{RT}`, 'La p multiplica a todo']),
    P(T`Ahora calientas sin apretar. Más presión, menos sitio, menos desorden: por eso los signos menos.`, T`Halla la entropía.`, T`s=-R\ln p-\frac{a\,p}{RT^2}-\varphi'(T)`, T`La derivada de $-\frac{ap}{RT}$ respecto de $T$ es $+\frac{ap}{RT^2}$, y $s$ lleva un menos.`, [T`s=-R\ln p+\frac{a\,p}{RT^2}-\varphi'(T)`, 'El menos de s = −∂g/∂T cambia también este término'], [T`s=R\ln p+\frac{a\,p}{RT^2}+\varphi'(T)`, 'Falta el menos de la definición'])),

  D('gibbs-chi', 'gibbs', 2, 'Compresibilidad isoterma en el punto de Boyle', 'Colección V, problema 17c', T`Para $v=\frac{RT}p+b-\frac a{RT}$, calcula $\chi_T$ y prueba que en el punto de Boyle coincide con la de un gas ideal.`,
    T`$\chi_T(T_B)=\frac1p$. Es exacto porque el modelo se corta en el primer término; con van der Waals completa solo se cumple a presión baja.`,
    P(T`¿Cuánto encoge al apretarlo? Solo encoge la parte perfecta. El pellizco de tamaño y tirón es rígido.`, T`Deriva $v$ respecto de $p$.`, T`${vp}=-\frac{RT}{p^2}`, 'Los otros dos términos no dependen de p.', [T`${vp}=-\frac{RT}{p^2}+b-\frac{a}{RT}`, 'b y a/(RT) son constantes a T fija'], [T`${vp}=\frac{RT}{p^2}`, 'La derivada de 1/p es negativa']),
    P(T`Lo pasas a tanto por ciento partiendo entre el volumen, y le das la vuelta al signo para que salga positivo.`, T`Escribe $\chi_T$.`, T`\chi_T=\frac{RT}{vp^2}`, T`$\chi_T=-\frac1v\left(\frac{\partial v}{\partial p}\right)_T$.`, [T`\chi_T=-\frac{RT}{vp^2}`, 'La definición lleva un menos: χ > 0'], [T`\chi_T=\frac{RT}{p^2}`, 'Falta dividir entre v']),
    P(T`En el empate de Boyle el pellizco vale cero. El volumen es el de un gas perfecto.`, T`Halla $v$ en el punto de Boyle.`, T`b=\frac{a}{RT_B}\;\Rightarrow\;v=\frac{RT_B}{p}`, T`$B'(T_B)=0$: los dos últimos términos se cancelan.`, [T`b=\frac{a}{RT_B}\;\Rightarrow\;v=\frac{RT_B}{p}+b`, 'b se cancela con a/(RT_B)'], [T`b=\frac{a}{RT_B}\;\Rightarrow\;v=\frac{RT_B}{p}+2b`, 'Los términos se restan, no se suman']),
    P(T`Misma blandura que un gas perfecto: a 5 bar, un 20 % por bar. Para engañar a este gas hay que calentarlo, no apretarlo.`, 'Sustituye.', T`\chi_T(T_B)=\frac{RT_B}{p^2}\cdot\frac{p}{RT_B}=\frac1p`, 'Igual que un gas ideal.', [T`\chi_T(T_B)=\frac{RT_B}{p^2}\cdot\frac{p}{RT_B}=\frac{1}{p^2}`, 'Una p se cancela'], [T`\chi_T(T_B)=\frac{RT_B}{p^2}\cdot\frac{RT_B}{p}=\frac{(RT_B)^2}{p^3}`, 'v está en el denominador: entra invertido'])),

  D('gibbs-raro', 'gibbs', 3, 'Un gas que siempre se enfría', 'Anexo de ejercicios, 69', T`Un gas tiene $g=bT\ln p-\frac a2\left(\frac pT\right)^2+c$, con $a$, $b$ y $c$ constantes positivas. Halla su ecuación de estado, su temperatura de Boyle y $\mu_{JK}$.`,
    T`$\mu_{JK}=\frac{3ap}{c_pT^2}>0$ a cualquier temperatura: siempre se enfría y no hay temperatura de inversión finita. Aquí $b$ hace de $R$.`,
    P(T`Un gas inventado para ver si copias o piensas. Empiezas igual: aprietas $g$ y sale el volumen.`, T`Deriva $g$ respecto de $p$.`, T`v=\frac{bT}{p}-\frac{a\,p}{T^2}`, T`El $\frac12$ se va con el 2 del cuadrado.`, [T`v=\frac{bT}{p}-\frac{a\,p}{2T^2}`, 'Al derivar p² baja un 2'], [T`v=\frac{bT}{p}-\frac{a\,p^2}{T^3}`, 'Eso mezcla la derivada respecto de T']),
    P(T`Falta el pellizco proporcional a la presión. La curva de $pv$ sale plana del eje a cualquier temperatura.`, T`Escribe $pv$ y lee $B'$.`, T`pv=bT-\frac{a}{T^2}\,p^2\;\Rightarrow\;B'=0`, 'No hay término lineal: la condición de Boyle se cumple a toda temperatura.', [T`pv=bT-\frac{a}{T^2}\,p\;\Rightarrow\;B'=-\frac{a}{T^2}`, 'Al multiplicar por p sale p²'], [T`pv=bT-\frac{a}{T^2}\,p^2\;\Rightarrow\;B'=-\frac{a}{T^2}`, 'Ese es C′, el coeficiente de p²']),
    P(T`Calientas a presión fija. El término del tirón está restando y se hace pequeño: el gas crece por partida doble.`, T`Calcula $T\left(\partial v/\partial T\right)_p$.`, T`T${vT}=\frac{bT}{p}+\frac{2a\,p}{T^2}`, T`La derivada de $-T^{-2}$ es $+2T^{-3}$.`, [T`T${vT}=\frac{bT}{p}-\frac{2a\,p}{T^2}`, 'Dos menos dan más'], [T`T${vT}=\frac{bT}{p}+\frac{2a\,p}{T^3}`, 'Falta multiplicar por T']),
    P(T`Todo tirón, nada de tamaño. No hay quien compense, así que esta válvula siempre enfría.`, T`Resta $v$ y divide entre $c_p$.`, T`\mu_{JK}=\frac{3a\,p}{c_pT^2}`, 'Dos de la derivada y uno de −v.', [T`\mu_{JK}=\frac{a\,p}{c_pT^2}`, 'El término de v pasa sumando: 2 + 1'], [T`\mu_{JK}=-\frac{3a\,p}{c_pT^2}`, 'Signo: aquí domina la atracción, μ > 0'])),

  D('mayer-inversion', 'inversion', 3, 'c_p − c_v sobre la curva de inversión', 'Anexo de ejercicios, 70', T`Demuestra que, en la curva de inversión de cualquier gas, $c_p-c_v=v\left(\frac{\partial p}{\partial T}\right)_v$.`,
    T`Un gas ideal está siempre en inversión: $v\cdot\frac Rv=R$, la relación de Mayer.`,
    P(T`El mismo calor contado de dos maneras: con el émbolo clavado como punto de partida o con el émbolo suelto. Tienen que coincidir.`, T`Iguala las dos expresiones de $T\,ds$, con $(T,v)$ y con $(T,p)$.`, T`c_v\,dT+T${pT}dv=c_p\,dT-T${vT}dp`, 'Son la misma entropía escrita con variables distintas.', [T`c_v\,dT+T${pT}dv=c_p\,dT+T${vT}dp`, 'La relación de Maxwell con p lleva un menos'], [T`c_v\,dT-T${pT}dv=c_p\,dT-T${vT}dp`, 'La relación de Maxwell con v es positiva']),
    P(T`Dejas la presión quieta. Calentar con el émbolo suelto cuesta más, porque el gas se hincha y empuja; esto es ese sobrecoste.`, T`Toma $p$ constante: Mayer generalizada.`, T`c_p-c_v=T${pT}${vT}`, T`Con $dp=0$ se divide entre $dT$.`, [T`c_p-c_v=T${pT}${pv}`, 'A p constante lo que queda es ∂v/∂T'], [T`c_p-c_v=${pT}${vT}`, 'Se ha perdido la T']),
    P(T`En la frontera de la válvula sabes algo gratis: el gas se hincha en proporción a la temperatura.`, 'Aplica la condición de inversión.', T`T${vT}=v`, T`$\mu_{JK}=0$.`, [T`T${pT}=p`, 'Eso anula ∂u/∂v, no μ'], [T`${vT}=v`, 'Falta la T']),
    P(T`Lo metes y se simplifica. Con un gas perfecto queda $R$, lo de siempre.`, 'Sustituye.', T`c_p-c_v=v${pT}`, 'Vale solo sobre la curva de inversión.', [T`c_p-c_v=p${vT}`, 'Esa es la simetría equivocada: se sustituye T·∂v/∂T'], [T`c_p-c_v=T${pT}`, 'La T se ha usado ya al sustituir: queda v'])),
];
// Capa «desde cero»: escena, apuesta y lectura de cada fórmula.
const I = (gancho, apuesta, opciones, correcta, revela, ejemplo, puente, simbolos, lee) => ({ intuicion: { gancho, apuesta, opciones, correcta, revela, ejemplo, puente, simbolos: simbolos.map(([s, es]) => ({ s, es })) }, lee });
const CAPA = {
  idealidad: I(
    'Sacudes un mechero transparente y dentro se mueve un líquido. Al salir por la boquilla es gas. Es la misma sustancia, a la misma temperatura que tu mano.',
    'Coges un gas y lo aprietas a la mitad de volumen sin dejar que se caliente. ¿La presión se dobla?',
    ['Sí, siempre: la mitad de sitio, el doble de golpes', 'Casi, si está poco apretado; si está muy apretado, no', 'Nunca, porque las moléculas se escapan'], 1,
    T`Mientras las moléculas están lejos unas de otras, el doble funciona de maravilla. Cuando van apretadas pasan dos cosas: se estorban, porque ocupan sitio, y se atraen. En el mechero la atracción ha ganado del todo y el gas se ha hecho líquido. La regla del doble no sabe nada de eso.`,
    T`El aire que respiras: las moléculas ocupan una milésima del sitio y la ley ideal falla menos de un 0,1 %. El mismo aire a 200 bar en una botella de buceo ya se desvía varios puntos.`,
    T`Tres números describen el gas: cuánto aprieta, cuánto ocupa y lo caliente que está. Con dos fijas el tercero. Para cada gas hay una regla que los ata, y todas se parecen a $pv=RT$ cuando el gas está muy suelto.`,
    [['p', 'lo que marca el manómetro'], ['v', 'el sitio que le toca a cada kilo'], ['T', 'la temperatura, en kelvin'], ['R', 'la constante de ese gas']],
    ['Presión, volumen y temperatura van atados: con dos, la tercera ya no la eliges tú', 'Si le das sitio de sobra, cualquier gas acaba portándose como el ideal']),
  ecuaciones: I(
    'Un vagón de metro vacío y el mismo vagón en hora punta. En el segundo chocas mucho más, aunque nadie corra más.',
    'Metes en un vagón gente que además se conoce y se para a hablar. ¿Cómo golpean las paredes comparado con desconocidos?',
    ['Igual: hay la misma gente', 'Más: van en grupo', 'Menos: los tuyos te frenan justo antes de llegar'], 2,
    T`Dos efectos a la vez y en contra. El tamaño quita sitio libre, así que los golpes aumentan. La atracción sujeta por detrás a quien va hacia la pared, así que llega con menos fuerza. Según quién gane, el manómetro marca más o menos que con el gas ideal.`,
    T`Un kilo de CO₂ en 10 litros a 320 K. Ideal: 60 bar. Al descontar lo que ocupan las moléculas subiría a 67. La atracción quita 19. Quedan 48.`,
    T`Un trozo que sube, el sitio que queda libre: $\frac{RT}{v-b}$. Y un trozo que baja, el tirón: van der Waals lo pone como $\frac a{v^2}$, y los demás solo cambian la forma de ese segundo trozo.`,
    [['b', 'lo que abultan las moléculas de un kilo'], ['a', 'lo pegajosas que son'], ['v-b', 'el sitio que queda libre']],
    ['Empuje en el sitio que queda libre, menos el tirón entre moléculas', 'Como van der Waals, pero el tirón se debilita al calentar', 'El tirón se debilita con la raíz de la temperatura y nota un poco el tamaño', 'Aquí el tirón no resta: deja pasar solo una parte de los golpes']),
  maxwell: I(
    'Un cilindro con vapor de agua. Empujas el émbolo despacio y el manómetro sube. De pronto se planta: sigues empujando y la aguja no se mueve.',
    '¿Qué está pasando ahí dentro mientras la aguja está quieta?',
    ['El vapor se escapa por la junta', 'El vapor se está haciendo líquido', 'El manómetro ha llegado a su tope'], 1,
    T`Cada molécula que estorba se pasa al líquido, que ocupa poquísimo. Por eso no hace falta más presión para quitar sitio. La ecuación de van der Waals no lo sabe y dibuja una onda, con un tramo absurdo en el que apretar bajaría la presión. La onda se corta con una raya horizontal, y su altura es la presión de saturación.`,
    T`CO₂ a unos 1 °C: la raya real está a 36 bar. En el modelo, un kilo de vapor ocupa allí unas cuatro veces lo que un kilo de líquido.`,
    T`¿A qué altura va la raya? Donde lo que sobresale por arriba tapa lo que falta por abajo. El rectángulo bajo la raya vale lo mismo que el área bajo la onda: $p_{sat}(v_V-v_L)=\int p\,dv$.`,
    [['p_{sat}', 'la presión a la que conviven líquido y vapor'], ['v_L', 'el volumen de un kilo de líquido'], ['v_V', 'el de un kilo de vapor']],
    ['El rectángulo bajo la raya mide lo mismo que el área bajo la onda']),
  critico: I(
    'Un tubo de cristal cerrado, con líquido abajo y vapor arriba. Lo calientas y la raya que los separa se vuelve borrosa. Un grado más y ya no hay raya.',
    '¿Qué ha quedado dentro del tubo?',
    ['Solo vapor: se ha evaporado todo', 'Solo líquido: ha crecido hasta llenarlo', 'Algo que no es ni una cosa ni la otra'], 2,
    T`Al calentar, el líquido se hincha y se aligera; el vapor se aprieta y pesa más. Llega un momento en que son iguales. Sin diferencia no hay raya, y ya no tiene sentido preguntar cuál es cuál. Ese es el punto crítico.`,
    T`El CO₂ lo hace a 31 °C y 74 bar. Un extintor olvidado al sol en agosto lo cruza sin que nadie se entere.`,
    T`En ese instante el tramo plano de la curva se ha encogido hasta ser un punto. La curva llega bajando, se queda plana y sigue bajando: ni pendiente ni curvatura. Se escribe con dos derivadas nulas.`,
    [[pv, 'cuánto cambia la presión al dar un poco más de sitio, sin calentar'], [pvv, 'hacia dónde se dobla la curva'], ['c', 'el subíndice: «en el punto crítico»']],
    ['En el crítico la curva no sube ni baja, y tampoco se dobla', 'Cuánto ocupa, a qué temperatura y a qué presión se borra la raya, según lo que abultan y se atraen las moléculas']),
  inverso: I(
    'Nadie puede meter una regla entre las moléculas del nitrógeno. Aun así, se sabe cuánto abultan.',
    '¿Con qué aparatos lo medirías?',
    ['Con un termómetro y un manómetro', 'Con un microscopio muy bueno', 'Con una balanza de precisión'], 0,
    T`Enfrías y aprietas hasta que el gas se vuelve líquido, y apuntas el último punto en que aún se distinguían. Un gas de moléculas grandes o pegajosas tiene ese punto en otro sitio. La temperatura y la presión críticas son la huella de las moléculas.`,
    T`CO₂: 304 K y 73,8 bar. De ahí sale que las moléculas de un kilo abultan 0,97 litros. Un kilo de hielo seco ocupa 0,64: el orden es bueno.`,
    T`Es la misma cuenta del punto crítico leída de derecha a izquierda. Antes metías $a$ y $b$; ahora las despejas.`,
    [['p_c', 'la presión a la que se borra la raya'], ['T_c', 'la temperatura a la que se borra'], ['v_c', 'lo que ocupa un kilo en ese momento']],
    ['Las moléculas abultan un tercio del volumen crítico; el tirón y la R salen de los otros dos datos', 'Lo mismo cuando no te fías del volumen crítico: solo temperatura y presión']),
  reducidas: I(
    'Un ratón vive tres años y un elefante sesenta. Si en vez de años cuentas latidos, los dos gastan cerca de mil millones.',
    'Conoces a qué temperatura hierve el oxígeno a muchas presiones. ¿Sirve para saber a cuál hierve el nitrógeno?',
    ['No: son gases distintos', 'Sí, si mides cada uno con su propia vara', 'Solo si están a la misma temperatura'], 1,
    T`Cada gas tiene su vara: la temperatura y la presión a las que se borra la raya entre líquido y vapor. Medido así, un gas al 80 % de su temperatura crítica se parece a cualquier otro al 80 % de la suya. Funciona bien entre gases parecidos y regular con los que tienen carga repartida de forma desigual, como el amoniaco o el agua.`,
    T`El nitrógeno tiene 126 K de vara y el amoniaco 406. Nitrógeno a 63 K y amoniaco a 203 K están «igual de fríos»: los dos a la mitad.`,
    T`Partes cada cosa por su valor crítico y lo llamas $p_r$, $v_r$ y $T_r$. En la ecuación desaparecen $a$, $b$ y $R$: ya no lleva el nombre de ningún gas.`,
    [['p_r', 'cuántas presiones críticas'], ['v_r', 'cuántos volúmenes críticos'], ['T_r', 'cuántas temperaturas críticas']],
    ['Van der Waals sin nombre de gas: solo quedan un 3, un 1/3 y un 8/3', 'A presiones igual de lejos de la crítica, las temperaturas van en la misma proporción que las críticas']),
  virial: I(
    'Calculas a ojo el precio de una cena: la carta, más el pan, más los cafés. Cada cosa que añades cambia menos el total.',
    'Un gas apenas se aparta del ideal. ¿Cómo lo describirías sin rehacer toda la física?',
    ['Con el ideal y una corrección pequeña encima', 'Con una fórmula nueva desde el principio', 'Tirando el dato: la diferencia no importa'], 0,
    T`Se parte de lo que ya sabes y se añaden retoques en orden: primero los choques de dos moléculas, luego los de tres. Cada piso cuenta menos que el anterior. Se llama virial, y es solo eso: una lista de correcciones.`,
    T`Nitrógeno a 300 K y 50 bar. Ideal: 1. Primer retoque: −0,032. Segundo: +0,005. Con dos ya has acabado.`,
    T`Lo que se repite en un gas ideal es $pv$: a temperatura fija vale siempre $RT$. Se escribe $pv=RT$ más un trozo con $1/v$, más otro con $1/v^2$. Cuanto más apretado, más pesan.`,
    [['A', 'el gas ideal'], ['B', 'lo que cambia cuando se encuentran dos moléculas'], ['C', 'lo que añade una tercera'], [T`\frac1v`, 'lo apretadas que van']],
    ['El producto ideal, más un retoque pequeño, más otro más pequeño', 'Dividir entre casi 1 es sumar potencias cada vez menores; con el signo cambiado, alternan', 'En van der Waals el primer retoque es estorbo menos tirón; el segundo, solo estorbo']),
  'virial-p': I(
    'Una botella de gas tiene un manómetro atornillado. Ninguna tiene un aparato que diga cuántos litros le tocan a cada kilo.',
    'Tienes la corrección escrita según lo apretado que va el gas. ¿Puedes pasarla a presiones cambiando una letra por otra?',
    ['Sí, son proporcionales', 'Casi: el primer retoque sí, el segundo trae una propina', 'No, son cosas sin relación'], 1,
    T`Densidad y presión van casi a la par, y ese «casi» es lo que te pilla. En el primer retoque no se nota. En el segundo aparece la propina: la corrección de la corrección. Por eso no basta con dividir cada letra.`,
    T`Un billete de 100 con un 10 % de recargo son 110. Si el recargo se cobra sobre lo ya recargado, son 121. Ese 1 de más es la propina.`,
    T`$B'$ sale de $B$ con una división entre $RT$. En $C'$ aparece un $-B^2$, que es la propina. Y $B'$ es un volumen: el sitio de más o de menos que ocupa cada kilo.`,
    [["B'", 'sitio que ocupa cada kilo de más o de menos'], ["C'", 'lo que empieza a contar cuando aprietas mucho']],
    ['El primer retoque se divide entre RT; el segundo, además, devuelve el cuadrado del primero', 'A poca presión, el volumen es el ideal más un pellizco fijo']),
  'tabla-n': I(
    'En un llavero hay ocho llaves y todas abren cerraduras distintas. Las miras de cerca y siete son la misma con un diente cambiado.',
    'Van der Waals, Berthelot, Redlich-Kwong… ¿en qué se diferencian cuando el gas está poco apretado?',
    ['En todo: por eso tienen nombres distintos', 'En lo que abultan las moléculas', 'En lo rápido que el calor vence al tirón'], 2,
    T`Todas dicen lo mismo del tamaño. Solo cambia cómo se rinde la atracción al calentar: despacio, regular o deprisa. Ese carácter cabe en un exponente. Si lo sabes, las dos temperaturas que siempre se piden salen de cabeza.`,
    T`Doblas la temperatura. Con $n=1$ el pellizco de atracción baja a la mitad. Con $n=2$, a la cuarta parte.`,
    T`Se escribe $B'=b-\frac a{RT^n}$: tamaño menos tirón. Van der Waals lleva $n=1$, Redlich-Kwong $n=\frac32$ y Berthelot $n=2$.`,
    [['n', 'lo deprisa que el calor vence al tirón'], ['b', 'lo que abultan'], ['a', 'lo pegajosas que son']],
    ['El pellizco es tamaño menos un tirón que se rinde al calentar', 'Una temperatura para el empate y otra, algo mayor, para la válvula: la segunda lleva n + 1']),
  boyle: I(
    'Un gas que se atrae mucho y otro que se estorba mucho dan lecturas raras. En medio hay una temperatura a la que un gas de verdad parece de libro.',
    'A esa temperatura, ¿las moléculas han dejado de atraerse?',
    ['Sí, por eso parece ideal', 'No: tirón y estorbo se tapan uno al otro', 'No, pero el manómetro no llega a notarlo'], 1,
    T`Los dos efectos siguen ahí y valen lo mismo, como dos personas empujando una puerta por los dos lados. La puerta no se mueve, pero nadie ha dejado de empujar. Si aprietas mucho el empate se rompe, casi siempre a favor del estorbo.`,
    T`Nitrógeno, 327 K en el laboratorio. A 54 °C puedes comprimirlo a decenas de bar y la cuenta ideal acierta casi al milímetro.`,
    T`En la gráfica de $pv$ contra $p$, esa curva sale del eje sin subir ni bajar. La pendiente de salida es $B'$, así que la temperatura de Boyle es la que lo hace cero.`,
    [['T_B', 'la temperatura del empate'], ['B', 'estorbo menos tirón'], [T`\lim_{p\to0}`, 'justo al empezar a apretar']],
    ['En el empate, al empezar a apretar, pv no se mueve; es lo mismo que B igual a cero', 'Pegajosidad entre tamaño; en van der Waals, algo más del triple de la crítica']),
  amagat: I(
    'Aprietas un cojín de plumas. Primero cede con gusto. Luego llegas al fondo y ya no hay manera.',
    'Un gas frío hace algo parecido: primero encoge de más y luego se resiste. Si lo calientas, ¿adónde se va ese fondo?',
    ['Se queda en el mismo sitio', 'Se aleja cada vez a más presión', 'Se aleja al principio y luego vuelve hasta presión cero'], 2,
    T`El fondo es donde el gas ha encogido todo lo que quería. Con calor moderado hace falta más presión para llegar. Pero al acercarse al empate de Boyle el tirón ya casi no manda, el gas deja de ceder y el fondo se desliza hasta el eje.`,
    T`Van der Waals: al 81 % de la temperatura de Boyle, el fondo está donde las moléculas ocupan justo la décima parte del sitio. Al 100 %, no hay fondo.`,
    T`El primer retoque hunde la curva y el segundo la levanta. Donde el segundo cambia de signo está la temperatura de Amagat, y en van der Waals cae a la mitad de la de Boyle.`,
    [['T_A', 'la temperatura a la que el segundo retoque se anula'], [T`p_{\min}`, 'la presión del fondo'], ["C'", 'lo que dobla la curva hacia arriba']],
    ['El segundo retoque se anula justo a la mitad del empate de Boyle', 'El fondo está donde lo que hunde y lo que levanta se compensan']),
  compresibilidad: I(
    'En la etiqueta de una botella de buceo pone 12 litros y 200 bar. La multiplicas y esperas 2400 litros de aire. Sale algo menos.',
    'Una botella de gas natural a la misma presión y temperatura. ¿Cabe más o menos gas del que dice la cuenta ideal?',
    ['Más, porque se atraen y se juntan', 'Menos, porque se estorban', 'Lo mismo: una botella es una botella'], 0,
    T`El metano a temperatura ambiente todavía es bastante pegajoso, y sus moléculas se acercan más de lo que esperarías. Con el aire a 200 bar ya manda el estorbo. Quien compra gas por presión y no pregunta cuál, pierde dinero.`,
    T`Metano a 100 bar y 300 K: en el sitio que la cuenta ideal da a 85 kilos caben 100. Ese 0,85 es el número que falta.`,
    T`Se divide el volumen de verdad entre el ideal y sale un número sin unidades: $Z$. Con $Z=1$, ideal. Por debajo gana el tirón; por encima, el estorbo.`,
    [['Z', 'cuánto ocupa partido por cuánto ocuparía si fuera ideal'], ['Z_c', 'ese número en el punto crítico'], [T`\alpha`, 'el tanto por uno que se hincha por grado'], [T`\chi_T`, 'el tanto por uno que encoge por pascal'], [T`\beta`, 'el tanto por uno que sube la presión por grado']],
    ['Volumen real entre volumen ideal; con variables reducidas es la misma cuenta', 'Z se mueve justo lo que el gas se aparta del ideal al calentarlo o apretarlo']),
  'joule-kelvin': I(
    'Abres de golpe una botella de buceo y la llave se cubre de escarcha. Nadie la ha enfriado.',
    'Haces lo mismo con una botella de helio, también a temperatura ambiente. ¿La llave?',
    ['También se enfría', 'Se calienta un poco', 'Se queda igual'], 1,
    T`Al pasar a menos presión las moléculas se separan. Si se atraen, separarse cuesta, y lo pagan con velocidad: frío. En el helio casi no hay tirón y manda el tamaño: apretado estaba incómodo, al soltarse le sobra energía y se calienta.`,
    T`Aire de 100 a 1 bar: baja unos 20 grados. Un gas de bolas que solo se estorban, con un litro de moléculas por kilo: sube 10.`,
    T`En una válvula no hay calor ni trabajo útil, así que la energía de paso $h$ entra igual que sale. $\mu_{JK}$ dice cuántos grados cambia por cada pascal que cambia la presión.`,
    [[T`\mu_{JK}`, 'grados que cambia por cada pascal'], ['h', 'la energía que lleva encima el gas que circula'], ['c_p', 'lo que cuesta calentarlo un grado'], [T`\alpha`, 'el tanto por uno que se hincha por grado']],
    ['Lo que el gas se hincha de más respecto al ideal, partido por lo que cuesta calentarlo', 'La energía de paso cambia al calentar y, si el gas no es ideal, también al apretar']),
  inversion: I(
    'Quieres licuar hidrógeno con una válvula, como se hace con el aire. Lo intentas a temperatura ambiente y sale más caliente de lo que entró.',
    '¿Tiene arreglo sin cambiar de válvula?',
    ['Sí: subir más la presión de entrada', 'No: el hidrógeno no se puede licuar así', 'Sí: enfriarlo antes con otra cosa'], 2,
    T`Cada gas tiene una temperatura frontera. Por debajo manda el tirón y la válvula enfría; por encima manda el estorbo y calienta. La del hidrógeno anda por 200 K. Se enfría primero con nitrógeno líquido y, a partir de ahí, la válvula trabaja a favor.`,
    T`Nitrógeno: frontera a unos 620 K. A temperatura ambiente vas sobrado. Hidrógeno: 200 K. Helio: unos 40 K.`,
    T`En la frontera el gas se hincha justo como uno ideal: un 1 % más caliente, un 1 % más grande, $\alpha=\frac1T$. Para no despejar el volumen, se escribe con lo que cambia la presión.`,
    [['T_i', 'la temperatura frontera'], [pT, 'cuánto sube la presión por grado con el émbolo clavado'], [pv, 'cuánto cambia la presión al dar sitio']],
    ['Lo que empuja al calentar y lo que cede al dar sitio se compensan', 'En la frontera, el gas se hincha al calentarse igual que un gas ideal', 'La frontera más alta posible, rebajada por el sitio que ocupan las moléculas']),
  'inversion-max': I(
    'Una rampa y una cuerda atada a su pie. La tensas y la vas subiendo hasta que roza la rampa en un solo punto.',
    'Te dan una gráfica de cómo cambia el pellizco de un gas con la temperatura. ¿Puedes leer la frontera de la válvula sin hacer cuentas?',
    ['Sí, con una regla apoyada en el origen', 'Sí, donde la curva cruza el eje', 'No, hace falta la ecuación del gas'], 0,
    T`Donde cruza el eje está el empate de Boyle, que es otra cosa. La válvula no mira cuánto vale el pellizco, sino si crece en proporción a la temperatura. Eso pasa donde una recta que sale del origen roza la curva.`,
    T`Van der Waals: cruza en 430 K para el nitrógeno y la recta roza en 850. Más caliente que el empate, siempre.`,
    T`«Crecer en proporción» quiere decir que la pendiente por la temperatura da el propio valor: $T\frac{dB'}{dT}=B'$. Vale para presiones muy bajas, y ahí es donde la frontera está más alta.`,
    [["B'", 'el pellizco: sitio de más o de menos'], [T`\frac{dB'}{dT}`, 'cuánto cambia por cada grado'], [T`T_{i,\max}`, 'la frontera más alta posible']],
    ['El pellizco crece en proporción a la temperatura: la recta desde el origen roza la curva', 'A poca presión, la válvula mide cuánto se aparta el pellizco de esa proporción']),
  'curva-inversion': I(
    'Una nevera industrial para fabricar nitrógeno líquido. El encargado sube el compresor de 200 a 500 bar para enfriar más. Enfría menos.',
    '¿Por qué?',
    ['El compresor pierde fuerza a tanta presión', 'Con tanta presión las moléculas ya se estorban', 'La válvula se ha quedado pequeña'], 1,
    T`Hasta cierta presión, soltar gas separa moléculas que se atraen, y enfría. Más allá, el gas está tan apretado que lo primero que hace al soltarse es aliviar el estorbo, y eso calienta. Los puntos donde cambia forman una curva cerrada, una especie de nariz.`,
    T`Van der Waals pone la punta de la nariz en 9 veces la presión crítica. En el nitrógeno son unos 300 bar.`,
    T`Para cada volumen hay una temperatura frontera, y la ecuación del gas te da su presión. Con las dos dibujas la nariz. A una presión dada la cortas dos veces: una arriba y otra abajo.`,
    [['p_r', 'presión en unidades de la crítica'], ['T_r', 'temperatura en unidades de la crítica'], ['v_r', 'volumen en unidades del crítico']],
    ['Con un volumen sacas la temperatura y la presión de un punto de la nariz', 'La punta: nueve veces la presión crítica y el triple de la temperatura crítica']),
  'jk-z': I(
    'Tienes una tabla con el número Z de un gas a tres temperaturas. Ni ecuación, ni a, ni b.',
    '¿Basta para saber si la llave de la botella se va a helar?',
    ['No, falta conocer las moléculas', 'Sí, mirando si Z es menor que 1', 'Sí, mirando si Z sube al calentar'], 2,
    T`Que $Z$ valga 0,95 solo dice que hoy gana el tirón. Lo que decide el frío es si ese tirón se debilita al calentar. Si $Z$ sube con la temperatura, el gas se hincha de más y la válvula enfría. Por eso puede enfriar un gas con $Z$ mayor que 1.`,
    T`Nitrógeno a 50 bar, según van der Waals: $Z$ pasa de 0,963 a 0,981 de 280 a 320 K. Sube, así que enfría: un par de grados por cada 10 bar.`,
    T`Todo lo que hacen los gases ideales se cancela y queda un factor por la pendiente de $Z$. Sirve para saltos pequeños. Si la presión cae mucho, se va sumando a trozos.`,
    [['Z', 'cuánto ocupa respecto a uno ideal'], [ZT, 'cuánto cambia Z por cada grado'], ['c_p', 'lo que cuesta calentarlo'], ['b', 'lo que abultan las moléculas']],
    ['Si Z sube al calentar, la válvula enfría; cuánto, lo dice esta cuenta', 'Bolas que solo se estorban: salen más calientes, un premio fijo por cada pascal perdido']),
  desviacion: I(
    'Dos depósitos unidos por un grifo: uno lleno de CO₂, el otro vacío. Todo envuelto en aislante. Abres el grifo y el gas se reparte.',
    'No hay calor, no empuja nada. ¿La temperatura final?',
    ['La misma: no ha perdido energía', 'Más baja', 'Más alta: el gas ha corrido y rozado'], 1,
    T`La energía total es la misma, eso es verdad. Pero parte estaba en la velocidad y parte en la distancia entre moléculas. Al repartirse se alejan, y alejarse de quien te atrae cuesta. Lo paga la velocidad, y el termómetro mide velocidad.`,
    T`Un kilo de CO₂ que pasa de 10 a 100 litros se enfría unos 26 grados. Un gas ideal, cero.`,
    T`Añade al $c_v\Delta T$ de siempre un trozo que cuenta la distancia: $-a\left(\frac1{v_2}-\frac1{v_1}\right)$. Para $h$ y $s$ el truco es el mismo: lo ideal, más un retoque.`,
    [['u', 'la energía guardada dentro de un kilo'], ['c_v', 'lo que cuesta calentarlo un grado con el émbolo clavado'], ['a', 'lo pegajosas que son'], ['v-b', 'el sitio libre'], ['h_{gi}', 'la entalpía que tendría si fuera ideal']],
    ['Cuánta energía cuesta separar un poco las moléculas, sin calentar', 'Lo de calentar, más lo de separar', 'Como en el gas ideal, contando solo el sitio libre', 'Lo que le falta o le sobra de energía de paso respecto a uno ideal']),
  gibbs: I(
    'Te mandan el plano de un gas en una sola línea, sin presión despejada, sin volumen por ningún lado. Parece que falta la mitad.',
    '¿Se puede sacar de ahí cuánto ocupa el gas?',
    ['Sí: está todo dentro, hay que apretar', 'No, falta la ecuación del gas', 'Solo si además te dan la energía'], 0,
    T`Esa línea es la $g$ de Gibbs escrita con temperatura y presión, y funciona como un plano completo. La aprietas un poco sin calentar y lo que cambia es el volumen. La calientas sin apretar y lo que cambia es la entropía. No falta nada.`,
    T`Si al subir 1 pascal $g$ crece 0,002 J por kilo, ese kilo ocupa 0,002 m³. Dos litros. Ya está.`,
    T`El volumen es cuánto crece $g$ por pascal, y la entropía cuánto baja por grado. A partir de ahí tienes la ecuación de estado y es un problema como los demás.`,
    [['g', 'el plano completo del gas'], ['v', 'lo que ocupa un kilo'], ['s', 'la entropía de un kilo'], [T`\chi_T`, 'lo que encoge por pascal, en tanto por uno']],
    ['El volumen es lo que crece g por pascal; la entropía, lo que baja por grado', 'Qué parte de su volumen pierde el gas por cada pascal']),
  memoria: I(
    'Hay quien va al examen con cuarenta fórmulas en la cabeza y se bloquea con la primera que no encuentra. Hay quien lleva siete.',
    '¿Quién termina antes un gas que nadie ha visto nunca?',
    ['Quien lleva cuarenta: tendrá la buena', 'Quien lleva siete y sabe estirarlas', 'Ninguno: si no lo has visto, no sale'], 1,
    T`Los gases de examen se inventan cada año. Lo que se repite es el orden: dos derivadas para el crítico, una serie para el virial, un cero para Boyle, un empate para la válvula. Con cuatro ideas y tres derivadas bien hechas llegas a todos.`,
    T`Redlich-Kwong, Berthelot y Soave en tres años seguidos. Tres ecuaciones distintas y las mismas cuatro preguntas.`,
    T`La pieza que más desatasca: si no puedes despejar $v$, calcula cómo cambia $p$ por los otros dos caminos y divide. El signo menos es lo que todo el mundo olvida.`,
    [[vT, 'cuánto se hincha por grado, a presión fija'], [T`\alpha`, 'eso mismo, en tanto por uno'], [T`\chi_T`, 'cuánto encoge por pascal, en tanto por uno'], [T`\beta`, 'cuánto sube la presión por grado, en tanto por uno']],
    ['Se hincha tanto como empuje de más al calentarlo, partido por lo duro que es; con un menos', 'Tres tantos por uno: hincharse, encoger y subir la presión']),
};
for (const c of conceptos) { const x = CAPA[c.id]; c.intuicion = x.intuicion; c.formulas.forEach((f, i) => { f.lee = x.lee[i]; }); }

// ---------- Problemas ----------
// nombre, Tc (K), pc (bar), M, cp (J/kg K)
const SUS = [['dióxido de carbono', 304.2, 73.8, 44.01, 846], ['nitrógeno', 126.2, 33.9, 28.01, 1040], ['oxígeno', 154.6, 50.4, 32.0, 918], ['metano', 190.6, 46.0, 16.04, 2230], ['argón', 150.7, 48.6, 39.95, 520], ['monóxido de carbono', 132.9, 35.0, 28.01, 1040], ['etileno', 282.4, 50.4, 28.05, 1530], ['etano', 305.3, 48.7, 30.07, 1750], ['propano', 369.9, 42.5, 44.1, 1670], ['butano', 425.1, 38.0, 58.12, 1700], ['cloro', 417.0, 77.0, 70.91, 480], ['dióxido de azufre', 430.6, 78.8, 64.06, 620], ['criptón', 209.5, 55.2, 83.8, 248], ['xenón', 289.7, 58.4, 131.3, 158], ['flúor', 144.4, 51.7, 38.0, 825], ['óxido nitroso', 309.5, 72.5, 44.01, 880], ['sulfuro de hidrógeno', 373.1, 90.0, 34.08, 1000], ['amoniaco', 405.6, 113.6, 17.03, 2160], ['agua', 647.0, 220.9, 18.02, 1860], ['hidrógeno', 33.1, 13.0, 2.016, 14300]]
  .map(([nombre, Tc, pc, M, cp]) => ({ nombre, Tc, pc: pc * 1e5, R: +(8314.46 / M).toFixed(1), cp }));
const [CO2, N2] = SUS, FRIOS = [1, 2, 3, 4, 5].map(i => SUS[i]);
const c4 = x => +x.toPrecision(4), c2 = x => +x.toPrecision(2), red = x => Math.round(x);
const vdw = s => s === CO2 ? { a: 188.8, b: 9.73e-4 } : s === N2 ? { a: 174.3, b: 1.379e-3 } : { a: c4(27 * (s.R * s.Tc) ** 2 / (64 * s.pc)), b: c4(s.R * s.Tc / (8 * s.pc)) };
const { log: ln, sqrt, exp } = Math;
const X = (s, v, u, n, con, en) => ({ s, v, u, n, mide: { con, en } });
const S = (id, pide, s, u, valor, o) => ({ id, pide, s, u, valor, ...(o.abs ? { tolAbs: o.abs } : { tol: o.tol ?? 0.02 }), formula: o.f, porque: o.p, pista: o.i, duda: o.d, lee: o.l, idea: o.w, falsos: o.x.map(([tex, error]) => ({ tex, error })), errores: o.e.map(([valor, msg]) => ({ valor, msg })) });
const UA = 'J m³/kg²', UB = 'm³/kg', UR = 'J/(kg K)';
const etiq = 'la etiqueta de la botella';
const Xa = (a, u = UA) => X('a', a, u, 'Constante de atracción del gas', 'botella', etiq), Xb = b => X('b', b, UB, 'Covolumen del gas', 'botella', etiq), XR = R => X('R', R, UR, 'Constante del gas', 'botella', etiq), Xcp = c => X('c_p', c, UR, 'Calor específico a presión constante', 'botella', 'la ficha del gas'), Xcv = c => X('c_v', c, UR, 'Calor específico a volumen constante', 'botella', 'la ficha del gas');
const Xamb = v => X(T`T_{amb}`, v, 'K', 'Temperatura del taller', 'termometro', 'la pared del taller'), Xmasa = v => X('m_b', v, 'kg', 'Masa del recipiente vacío', 'balanza', 'la base del recipiente'), Xpared = v => X('e', v, 'mm', 'Espesor de la pared', 'regla', 'el canto del recipiente'), Xpa = v => X(T`p_{amb}`, v, 'kPa', 'Presión del taller', 'manometro', 'el barómetro del taller');

// Presión de saturación de van der Waals (áreas iguales) en variables reducidas.
function maxwell(t) {
  const bis = (f, x, y) => { let fx = f(x); for (let i = 0; i < 90; i++) { const m = (x + y) / 2, fm = f(m); if ((fm > 0) === (fx > 0)) { x = m; fx = fm; } else y = m; } return (x + y) / 2; };
  const p = v => 8 * t / (3 * v - 1) - 3 / v ** 2, g = v => 4 * t * v ** 3 - (3 * v - 1) ** 2, s1 = bis(g, 1 / 3 + 1e-9, 1), s2 = bis(g, 1, 50);
  const vol = q => [bis(v => p(v) - q, 1 / 3 + 1e-9, s1), bis(v => p(v) - q, s2, 5000)];
  const area = q => { const [L, V] = vol(q); return 8 * t / 3 * ln((3 * V - 1) / (3 * L - 1)) + 3 * (1 / V - 1 / L) - q * (V - L); };
  const q = bis(area, Math.max(p(s1), 1e-4), p(s2) * 0.999999), [L, V] = vol(q); return { p: q, L, V };
}
const NH3 = [257.6, 275.5, 282.0, 285.5, 295.7];

const problemas = [
  {
    id: 'vdw-criticas', concepto: ['inverso', 'critico', 'boyle'], titulo: 'El gas que se esconde en un tubo de cristal', nivel: 1, origen: 'Te toca, tema 8 (gases reales) · datos del CO₂',
    receta: 'Constantes del modelo a partir del punto crítico', reconoce: T`Dan $T_c$ y $p_c$ y piden $a$ y $b$, o al revés. Casi siempre es el primer paso de otra cosa.`,
    gen(r) {
      const s = r ? elige(r, SUS) : CO2, { R, Tc, pc } = s, P0 = pc, b = R * Tc / (8 * P0), a = 27 * (R * Tc) ** 2 / (64 * P0), vc = 3 * b, TB = a / (R * b);
      return {
        enunciado: T`El ${s.nombre} tiene su punto crítico a ${n(Tc)} K y ${n(P0 / 1e5)} bar, con $R=${nt(R)}$ J/(kg K). Suponiendo que cumple la ecuación de van der Waals, calcula $b$, $a$, el volumen crítico del modelo y la temperatura de Boyle.`,
        historia: 'En un tubo de cristal hay líquido y vapor. Lo calientas hasta que la raya entre los dos desaparece, y con lo que marcan los aparatos en ese instante vas a averiguar cómo son sus moléculas.',
        datos: [X('T_c', Tc, 'K', 'Temperatura a la que se borra la raya', 'termometro', 'el tubo de cristal'), X('p_c', P0 / 1e5, 'bar', 'Presión a la que se borra la raya', 'manometro', 'el tapón del tubo'), XR(R)],
        sobran: [Xamb(294), X('D', 12, 'mm', 'Diámetro interior del tubo', 'regla', 'la boca del tubo')],
        desenlace: { mando: 'El termostato del baño donde comprimes el gas después', corto: 'Al apretar, el gas encoge de más y el émbolo se hunde pasada la marca.', largo: 'Al apretar, el gas se resiste y el émbolo se queda antes de la marca.', bien: 'El émbolo baja clavando cada marca: el gas se comporta como el del libro.' },
        pasos: [
          S('b', 'Lo que abultan las moléculas de un kilo', 'b', UB, b, { tol: 0.015, f: T`b=\frac{RT_c}{8p_c}`, p: T`De $v_c=3b$ y $\frac{p_cv_c}{RT_c}=\frac38$: queda $3p_cb=\frac38RT_c$.`, i: 'La presión en pascales. Sale del orden de un litro por kilo.', d: '¿Cuánto sitio ocupan las moléculas si las pegas unas a otras?', l: 'La octava parte del volumen que tendría un gas ideal en ese mismo punto.', w: 'Se empieza por el tamaño porque solo depende de lo que acabas de leer. El volumen crítico no lo has medido, ni falta que hace.',
            x: [[T`b=\frac{RT_c}{3p_c}`, 'El 3 une b con el volumen crítico, no con el gas ideal'], [T`b=\frac{8p_c}{RT_c}`, 'Está del revés: b es un volumen por kilo'], [T`b=\frac{3RT_c}{8p_c}`, 'Ese es el volumen crítico entero']], e: [[3 * b, 'Eso es el volumen crítico, el triple.'], [R * Tc / (3 * P0), 'Has dividido entre 3 en vez de entre 8.'], [b * 1e5, 'Has metido la presión en bar.']] }),
          S('a', 'Lo pegajosas que son', 'a', UA, a, { f: T`a=\frac{27(RT_c)^2}{64p_c}`, p: T`De $a=3p_cv_c^2$ con $v_c=\frac{3RT_c}{8p_c}$.`, i: T`Va $(RT_c)^2$ entero, no solo la temperatura.`, d: 'Y ahora, ¿con cuánta fuerza se tiran unas de otras?', l: 'Cuanto más caliente aguanta como líquido, más se atraen; cuanta más presión necesita, menos.', w: 'Si un gas se hace líquido a temperatura ambiente con solo apretarlo, sus moléculas son muy pegajosas. El propano lo hace; el nitrógeno, no.',
            x: [[T`a=\frac{27RT_c^2}{64p_c}`, 'La R también va al cuadrado: mira las unidades'], [T`a=\frac{9(RT_c)^2}{64p_c}`, 'Ahí falta el 3 de a = 3p_c v_c²'], [T`a=\frac{27(RT_c)^2}{8p_c}`, 'El 8 también va al cuadrado']], e: [[a / R, T`Has olvidado elevar $R$ al cuadrado.`], [a * Tc, 'Ese es el valor para Berthelot, que lleva una temperatura más.'], [a / 3, 'Falta un factor 3.']] }),
          S('vc', 'El volumen crítico según el modelo', 'v_c', UB, vc, { tol: 0.015, f: T`v_c=3b`, p: 'Es la solución de las dos derivadas nulas.', i: 'Una multiplicación.', d: '¿Cuánto sitio le toca a cada kilo cuando la raya desaparece?', l: 'El triple de lo que abultan.', w: 'Comparado con el medido, el modelo se pasa: el CO₂ de verdad ocupa 2,14 litros por kilo y aquí salen casi 3. Conviene saber por dónde falla.',
            x: [[T`v_c=\frac b3`, 'Las moléculas no caben en menos sitio del que abultan'], [T`v_c=\frac{RT_c}{p_c}`, 'Eso sería un gas ideal: en C hay que multiplicar por 3/8']], e: [[b / 3, 'Al revés: es el triple.'], [R * Tc / P0, T`Falta el $Z_c=0{,}375$.`]] }),
          S('TB', 'La temperatura a la que parece un gas ideal', 'T_B', 'K', TB, { tol: 0.015, f: T`T_B=\frac{a}{Rb}`, p: T`$B=RTb-a=0$. Sale $\frac{27}8T_c$ para cualquier gas.`, i: 'Compárala con la crítica: algo más del triple.', d: '¿A qué temperatura el estorbo y el tirón se tapan uno a otro?', l: 'Lo pegajosas que son, partido por lo que abultan.', w: 'Es la pregunta siguiente en todos los exámenes. Con lo que ya tienes es una división.',
            x: [[T`T_B=\frac{2a}{Rb}`, 'Esa es la frontera de la válvula, el doble'], [T`T_B=\frac{8a}{27Rb}`, 'Esa es la temperatura crítica']], e: [[2 * TB, 'Has dado la máxima de inversión.'], [Tc, 'Has vuelto a la crítica.']] }),
        ],
        cierre: T`$T_B=${nt(TB)}$ K es $\frac{27}8$ de la crítica, sea cual sea el gas. Si no te sale 3,375 al dividir, hay un fallo en $a$ o en $b$.`,
      };
    },
  },
  {
    id: 'presion-vdw-vs-ideal', concepto: ['ecuaciones', 'idealidad', 'compresibilidad'], titulo: 'Un depósito que marca menos de lo previsto', nivel: 1, origen: 'Tema 8, ejemplo de CO₂',
    receta: 'Evaluar una ecuación de estado', reconoce: T`Dan $T$, $v$ y las constantes. Se mete directo y se compara con el gas ideal.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : CO2, { R } = s, { a, b } = vdw(s), t = r ? red(s.Tc * entre(r, 1.05, 1.6, 0.05)) : 320, v = r ? c2(b * entre(r, 6, 20, 1)) : 0.01;
      const p1 = R * t / (v - b), p2 = a / v ** 2, p = p1 - p2, pi = R * t / v, Z = p / pi;
      return {
        enunciado: T`Un depósito contiene ${s.nombre} a ${n(t)} K con un volumen específico de ${n(v)} m³/kg. Con la ecuación de van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$ J/(kg K)) calcula la presión, compárala con la del gas ideal y halla $Z$.`,
        historia: 'Van a llenar un depósito y hay que tarar su válvula de seguridad antes de que llegue el camión. Si te fías del gas ideal, la aguja no va a parar donde esperas.',
        datos: [X('T', t, 'K', 'Temperatura del gas', 'termometro', 'la vaina del depósito'), X('v', v, UB, 'Volumen que le toca a cada kilo', 'placa', 'la placa de carga del depósito'), Xa(a), Xb(b), XR(R)],
        sobran: [Xpared(14), Xcp(s.cp)],
        desenlace: { mando: 'El muelle de la válvula de seguridad', corto: 'Con el depósito lleno la válvula salta y suelta un chorro blanco que no para.', largo: 'La válvula ni se mueve cuando el inspector sube la presión. Precinto rojo.', bien: 'El depósito se llena, la válvula se queda callada y a la mínima de más da un soplido.' },
        pasos: [
          S('p1', 'Lo que empujarían si solo se estorbaran', 'p_1', 'bar', p1 / 1e5, { f: T`p_1=\frac{RT}{v-b}`, p: 'Es la presión ideal en el sitio que queda libre.', i: 'Un bar son 100 000 pascales.', d: 'Si las moléculas ocupan sitio, ¿en qué volumen se mueven de verdad?', l: 'Gas ideal, pero solo en el hueco libre.', w: 'Primero lo que sube la presión. Menos sitio, más golpes por segundo.',
            x: [[T`p_1=\frac{RT}{v+b}`, 'Las moléculas quitan sitio: se resta'], [T`p_1=\frac{RT}{v}-b`, 'b es un volumen, no una presión']], e: [[pi / 1e5, 'Te has dejado el tamaño de las moléculas.'], [R * t / (v + b) / 1e5, 'Has sumado b en vez de restarlo.']] }),
          S('p2', 'Lo que se lleva el tirón entre ellas', 'p_2', 'bar', p2 / 1e5, { f: T`p_2=\frac{a}{v^2}`, p: 'Una densidad por las que llegan a la pared y otra por las que tiran de ellas.', i: 'El volumen, al cuadrado.', d: '¿Cuánta fuerza pierde el golpe por culpa de las que tiran desde atrás?', l: 'El tirón crece con el cuadrado de lo apretadas que están.', w: 'Con el doble de moléculas hay el doble que llegan y el doble que las sujetan: cuatro veces más tirón.',
            x: [[T`p_2=\frac{a}{v}`, 'Eso es una energía por kilo, no una presión'], [T`p_2=\frac{a}{(v-b)^2}`, 'El tirón usa el volumen entero en este modelo']], e: [[a / v / 1e5, 'Falta elevar el volumen al cuadrado.'], [a / (v - b) ** 2 / 1e5, 'Has usado el hueco libre: aquí va el volumen entero.']] }),
          S('p', 'Lo que marcará el manómetro', 'p', 'bar', p / 1e5, { f: T`p=p_1-p_2`, p: 'Es la ecuación de van der Waals entera.', i: 'Una resta. Compárala con la ideal.', d: 'Un efecto sube y otro baja. ¿En qué queda?', l: 'Empuje menos tirón.', w: 'Es un pulso, y a esta temperatura suele ganar el tirón.',
            x: [[T`p=p_1+p_2`, 'La atracción resta golpes a la pared'], [T`p=p_2-p_1`, 'Saldría negativa']], e: [[(p1 + p2) / 1e5, 'Has sumado el tirón.'], [pi / 1e5, 'Esa es la del gas ideal.']] }),
          S('pi', 'Lo que habría marcado un gas ideal', T`p_{id}`, 'bar', pi / 1e5, { f: T`p_{id}=\frac{RT}{v}`, p: 'La ley de siempre, para comparar.', i: 'Con el volumen entero.', d: '¿Cuánto te habrías equivocado fiándote del gas ideal?', l: 'Moléculas sin tamaño y sin tirón.', w: 'Es la vara de medir. Sin ella, la presión de antes no dice si el gas se porta bien o mal.',
            x: [[T`p_{id}=\frac{RT}{v-b}`, 'En el gas ideal no hay tamaño'], [T`p_{id}=\frac{Rv}{T}`, 'Presión y volumen van al revés']], e: [[p1 / 1e5, 'Sigues restando b.'], [R * (t - 273) / v / 1e5, 'La temperatura va en kelvin.']] }),
          S('Z', 'El factor que las compara', 'Z', '-', Z, { f: T`Z=\frac{p}{p_{id}}`, p: T`$Z=\frac{pv}{RT}$ y $p_{id}=\frac{RT}v$.`, i: 'Si gana el tirón, menor que 1.', d: '¿Qué fracción de lo ideal queda?', l: 'Lo real entre lo ideal.', w: 'Un solo número resume el pulso. Con él, otra persona corrige sus cuentas sin saber nada de moléculas.',
            x: [[T`Z=\frac{p_{id}}{p}`, 'Al revés: lo real va arriba'], [T`Z=\frac{p}{p_1}`, 'Se compara con el ideal, sin tamaño']], e: [[1 / Z, 'Has dividido al revés.'], [p / p1, 'Has comparado con la parte de estorbo.']] }),
        ],
        cierre: T`Marca ${n(p / 1e5, 3)} bar donde el ideal decía ${n(pi / 1e5, 3)}: $Z=${nt(Z, 3)}$. El tamaño solo habría subido la aguja hasta ${n(p1 / 1e5, 3)}; el tirón la baja.`,
      };
    },
  },
  {
    id: 'z-compresibilidad', concepto: ['compresibilidad', 'reducidas'], titulo: 'Cuánto gas cabe de verdad en la botella', nivel: 2, origen: 'Aplicación propia de Z (PL2 y tema 8)',
    receta: 'Masa de un gas real con Z', reconoce: T`Dan $p$, $T$, $V$ y el punto crítico; piden masa o volumen. Pista clara: hablan de variables reducidas.`,
    gen(r) {
      const s = r ? elige(r, FRIOS) : N2, { R, Tc, pc } = s, t = r ? entre(r, 280, 340, 5) : 300, p = (r ? entre(r, 20, Math.floor(1.3 * pc / 1e5), 1) : 45) * 1e5, V = (r ? elige(r, [10, 20, 40, 50, 80]) : 50) / 1000;
      const Tr = t / Tc, pr = p / pc, Z = 1 + pr / (8 * Tr) * (1 - 27 / (8 * Tr)), mi = p * V / (R * t), m = mi / Z, dm = m - mi;
      return {
        enunciado: T`Una botella de ${n(V * 1000)} L contiene ${s.nombre} a ${n(p / 1e5)} bar y ${n(t)} K. Punto crítico: ${n(Tc)} K y ${n(pc / 1e5)} bar; $R=${nt(R)}$ J/(kg K). Estima $Z$ con el primer término del virial de van der Waals en variables reducidas, $Z\simeq1+\frac{p_r}{8T_r}\left(1-\frac{27}{8T_r}\right)$, y calcula la masa de gas y el error que se comete con el gas ideal.`,
        historia: 'Una empresa cobra el gas por kilos y tú solo puedes mirar la botella por fuera. Hay que saber cuánto hay dentro antes de firmar el albarán.',
        datos: [X('p', p / 1e5, 'bar', 'Presión en la botella', 'manometro', 'la llave de la botella'), X('T', t, 'K', 'Temperatura del gas', 'termometro', 'el costado de la botella'), X('V', V * 1000, 'L', 'Volumen interior', 'placa', 'el grabado del hombro'), X('T_c', Tc, 'K', 'Temperatura crítica del gas', 'botella', etiq), X('p_c', pc / 1e5, 'bar', 'Presión crítica del gas', 'botella', etiq), XR(R)],
        sobran: [Xpared(6), Xpa(101)],
        desenlace: { mando: 'Las pesas del otro plato de la báscula', corto: 'El plato de la botella cae de golpe: hay más gas del que has dicho.', largo: 'El plato de la botella se queda arriba: has cobrado gas que no está.', bien: 'La báscula se queda quieta, en el fiel.' },
        pasos: [
          S('Tr', 'Cómo de caliente está para ser ese gas', 'T_r', '-', Tr, { tol: 0.01, f: T`T_r=\frac{T}{T_c}`, p: 'Es la definición.', i: 'Kelvin entre kelvin.', d: '¿Estos kelvin son muchos o pocos para este gas?', l: 'Cuántas temperaturas críticas tiene.', w: 'Un gas a más del doble de su temperatura crítica está muy lejos de hacerse líquido. Ya puedes esperar un Z cercano a 1.',
            x: [[T`T_r=\frac{T_c}{T}`, 'Está al revés: la vara va abajo'], [T`T_r=T-T_c`, 'Es un cociente, no una resta']], e: [[1 / Tr, 'Has dividido al revés.'], [(t - 273) / Tc, 'La temperatura va en kelvin.']] }),
          S('pr', 'Cómo de apretado está', 'p_r', '-', pr, { tol: 0.01, f: T`p_r=\frac{p}{p_c}`, p: 'Es la definición.', i: 'Las dos en bar vale.', d: '¿Y la presión, es alta para él?', l: 'Cuántas presiones críticas aguanta.', w: 'Con las dos varas ya da igual de qué gas hables: la misma gráfica sirve para todos.',
            x: [[T`p_r=\frac{p_c}{p}`, 'Al revés'], [T`p_r=\frac{p}{p_c}T_r`, 'La temperatura no pinta nada aquí']], e: [[1 / pr, 'Has dividido al revés.'], [pr / 1.01325, 'Has mezclado bar y atmósferas.']] }),
          S('Z', 'Cuánto ocupa respecto a uno ideal', 'Z', '-', Z, { tol: 0.005, f: T`Z=1+\frac{p_r}{8T_r}\left(1-\frac{27}{8T_r}\right)`, p: T`Es $Z=1+\frac{B'p}{RT}$ con $b=\frac{RT_c}{8p_c}$ y $a=\frac{27(RT_c)^2}{64p_c}$.`, i: 'El paréntesis es negativo si no llegas a la temperatura de Boyle.', d: '¿Quién gana aquí, el tirón o el estorbo?', l: 'Uno, más un retoque que crece con la presión: tamaño menos tirón.', w: 'Dentro del paréntesis está el pulso. Se hace cero a 27/8 de la temperatura crítica, el empate de Boyle.',
            x: [[T`Z=1+\frac{p_r}{8T_r}\left(1+\frac{27}{8T_r}\right)`, 'El tirón encoge el gas: resta'], [T`Z=\frac{p_r}{8T_r}\left(1-\frac{27}{8T_r}\right)`, 'Falta el 1 del gas ideal']], e: [[1 + pr / (8 * Tr) * (1 + 27 / (8 * Tr)), 'Has sumado el tirón.'], [2 - Z, 'El retoque lleva el signo cambiado.']] }),
          S('m', 'La masa que hay dentro', 'm', 'kg', m, { tol: 0.01, f: T`m=\frac{pV}{ZRT}`, p: T`$pv=ZRT$ con $v=\frac Vm$.`, i: 'Pascales y metros cúbicos.', d: 'Si cada kilo ocupa algo menos de lo previsto, ¿cuántos caben?', l: 'La masa ideal, partida por Z.', w: 'Es la ley ideal con un número de más. Si se apretujan, caben más.',
            x: [[T`m=\frac{ZpV}{RT}`, 'Si ocupan menos caben más: Z divide'], [T`m=\frac{pV}{ZT}`, 'Falta la constante del gas']], e: [[mi, 'Esa es la masa con el gas ideal.'], [mi * Z, 'Has multiplicado por Z en vez de dividir.']] }),
          S('dm', 'Lo que se habría escapado con la cuenta ideal', T`\Delta m`, 'kg', dm, { abs: Math.max(0.12 * Math.abs(dm), 0.003 * m), f: T`\Delta m=m-\frac{pV}{RT}`, p: 'Diferencia entre la masa real y la ideal.', i: 'Guarda decimales: se restan dos números casi iguales.', d: '¿Merecía la pena todo esto?', l: 'Lo que hay menos lo que creías que había.', w: 'Un 2 % en una botella no es nada. En un barco metanero son varias toneladas.',
            x: [[T`\Delta m=\frac{pV}{RT}`, 'Esa es la masa ideal entera'], [T`\Delta m=\frac{pV}{RT}-m`, 'Signo: lo real menos lo ideal']], e: [[-dm, 'Signo: real menos ideal.'], [mi, 'Esa es toda la masa ideal.']] }),
        ],
        cierre: T`$Z=${nt(Z)}$: ${dm > 0 ? 'el tirón los apretuja y caben' : 'el estorbo gana y faltan'} ${n(Math.abs(dm), 2)} kg respecto a la cuenta ideal, un ${n(100 * Math.abs(dm) / m, 2)} %.`,
      };
    },
  },
  {
    id: 'boyle-numerica', concepto: ['boyle', 'tabla-n', 'inversion-max', 'virial-p'], titulo: 'Un gas que quiere parecer ideal', nivel: 2, origen: 'Colección V, problema 18 (cloro)',
    receta: 'Temperatura de Boyle: anular el segundo coeficiente', reconoce: T`Aparecen «Boyle», «Amagat» o «tangente horizontal en $p\to0$».`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : SUS[10], R = r ? s.R : 117.26, b = r ? c4(R * s.Tc / (8 * s.pc)) : 7.75e-4, a = r ? c4(27 * R ** 2 * s.Tc ** 3 / (64 * s.pc)) : 36900, t = r ? red(s.Tc * entre(r, 1, 1.6, 0.05)) : 300;
      const TB = sqrt(a / (R * b)), B = b - a / (R * t * t), Zp = B / (R * t) * 1e6, Ti = sqrt(3) * TB;
      return {
        enunciado: T`El ${s.nombre} sigue la ecuación de Berthelot, $p=\frac{RT}{v-b}-\frac{a}{Tv^2}$, con $a=${nt(a)}$ J m³ K/kg², $b=${nt(b)}$ m³/kg y $R=${nt(R)}$ J/(kg K). Calcula la temperatura de Boyle, el segundo coeficiente $B'$ a ${n(t)} K, la pendiente de $Z$ frente a $p$ en el origen a esa temperatura y la máxima temperatura de inversión.`,
        historia: 'Un medidor de gas viejo solo sabe la ley ideal. En vez de cambiarlo, alguien propone calentar el gas justo hasta que deje de notarse la diferencia.',
        datos: [Xa(a, 'J m³ K/kg²'), Xb(b), XR(R), X('T', t, 'K', 'Temperatura de la línea', 'termometro', 'la tubería antes del medidor')],
        sobran: [Xpa(101), Xcp(s.cp)],
        desenlace: { mando: 'La rueda del calentador', corto: 'El medidor sigue contando de menos: el gas entra apretujado.', largo: 'El medidor cuenta de más y el calentador huele a goma.', bien: 'La aguja del medidor y la del patrón se mueven a la vez, una encima de otra.' },
        pasos: [
          S('TB', 'La temperatura del empate', 'T_B', 'K', TB, { f: T`T_B=\sqrt{\frac{a}{Rb}}`, p: T`$B'=b-\frac a{RT^2}=0$.`, i: 'Lleva raíz: el tirón cae con el cuadrado de la temperatura.', d: '¿A qué temperatura el estorbo tapa al tirón?', l: 'La raíz de lo pegajosas entre lo que abultan.', w: 'Es la rueda que vas a girar. Las constantes de la etiqueta bastan; la presión no pinta nada.',
            x: [[T`T_B=\frac{a}{Rb}`, 'Esa es la de van der Waals: aquí el tirón lleva una T debajo'], [T`T_B=\sqrt{\frac{3a}{Rb}}`, 'Esa es la frontera de la válvula']], e: [[a / (R * b), 'Falta la raíz: no es van der Waals.'], [Ti, 'Has dado la máxima de inversión.']] }),
          S('B', 'El sitio de más o de menos que ocupa cada kilo', "B'", UB, B, { tol: 0.03, f: T`B'=b-\frac{a}{RT^2}`, p: T`$B'=\frac{B}{RT}$ con $B=RTb-\frac aT$.`, i: 'Negativo si la línea está por debajo del empate.', d: 'Y a la temperatura de ahora, ¿quién va ganando?', l: 'Tamaño menos tirón, en metros cúbicos por kilo.', w: 'Dice cuánto se aparta el gas hoy. Si es negativo, gana el tirón y ocupa menos.',
            x: [[T`B'=b-\frac{a}{RT}`, 'Falta una T: la atracción de Berthelot ya lleva una'], [T`B'=b+\frac{a}{RT^2}`, 'El tirón encoge: resta']], e: [[b - a / (R * t), 'Has usado la forma de van der Waals.'], [B * R * t, T`Eso es $B$, sin dividir entre $RT$.`]] }),
          S('Zp', 'Cuánto cambia Z por cada megapascal', T`\frac{dZ}{dp}`, '1/MPa', Zp, { tol: 0.03, f: T`\frac{dZ}{dp}=\frac{B'}{RT}`, p: T`$Z=1+\frac{B'}{RT}p+\cdots$.`, i: 'Un megapascal es un millón de pascales.', d: '¿Cuánto va a fallar el medidor si suben la presión?', l: 'El pellizco, partido por lo que vale pv en un gas ideal.', w: 'Es la inclinación de la curva al salir del eje. Con −0,05 por megapascal, a 10 bar fallas un 5 %.',
            x: [[T`\frac{dZ}{dp}=B'RT`, 'Se divide entre RT, no se multiplica'], [T`\frac{dZ}{dp}=B'`, 'Esa es la pendiente de pv, no la de Z']], e: [[Zp / 10, 'Eso es por cada bar.'], [B * 1e6, T`Falta dividir entre $RT$.`]] }),
          S('Ti', 'Por encima de esta, ninguna válvula lo enfría', T`T_{i,\max}`, 'K', Ti, { f: T`T_{i,\max}=\sqrt{\frac{3a}{Rb}}`, p: T`$T\frac{dB'}{dT}=\frac{2a}{RT^2}$ iguala a $B'$ cuando $\frac{3a}{RT^2}=b$.`, i: T`$\sqrt3$ veces la de Boyle.`, d: 'Si sigues calentando, ¿llega un punto en que una válvula lo calienta?', l: 'Como la del empate, con un 3 dentro de la raíz.', w: 'El 3 es uno que ya estaba y dos que baja la derivada. Es la llave de n + 1 con n = 2.',
            x: [[T`T_{i,\max}=\sqrt{\frac{2a}{Rb}}`, 'El factor es n + 1 = 3'], [T`T_{i,\max}=3\sqrt{\frac{a}{Rb}}`, 'El 3 va dentro de la raíz']], e: [[2 * TB, 'El doble de Boyle solo vale en van der Waals.'], [3 * TB, 'El 3 va dentro de la raíz.']] }),
        ],
        cierre: T`Empate a ${n(TB)} K y frontera de la válvula a ${n(Ti)} K: $\sqrt3$ veces más. A ${n(t)} K, $B'=${nt(B, 3)}$ m³/kg, así que ${B < 0 ? 'gana el tirón' : 'gana el estorbo'}.`,
      };
    },
  },
  {
    id: 'inversion-numerica', concepto: ['inversion', 'curva-inversion', 'compresibilidad'], titulo: 'La frontera entre enfriar y calentar', nivel: 2, origen: 'Tema 8, curva de inversión (cálculo propio)',
    receta: 'Temperatura de inversión con p(T,v)', reconoce: T`Dan $v$ y las constantes y preguntan dónde $\mu_{JK}=0$.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : N2, { R } = s, { a, b } = vdw(s), v = r ? c2(b * entre(r, 4, 15, 0.5)) : 0.01;
      const Tm = 2 * a / (R * b), Ti = Tm * (1 - b / v) ** 2, p = R * Ti / (v - b) - a / v ** 2, Z = p * v / (R * Ti);
      return {
        enunciado: T`Para ${s.nombre} de van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$ J/(kg K)), calcula la máxima temperatura de inversión, la temperatura de inversión para $v=${nt(v)}$ m³/kg, la presión de ese punto y su factor de compresibilidad.`,
        historia: 'Una válvula escupe gas unas veces frío y otras caliente. Quieres poner la entrada justo en la frontera, donde el termómetro de antes y el de después marcan lo mismo.',
        datos: [Xa(a), Xb(b), XR(R), X('v', v, UB, 'Volumen que le toca a cada kilo', 'placa', 'la placa de la línea de entrada')],
        sobran: [Xamb(293), X('d', 25, 'mm', 'Diámetro de la tubería', 'regla', 'la brida de entrada')],
        desenlace: { mando: 'La rueda del calentador de entrada', corto: 'El tubo de salida se empaña y se cubre de escarcha.', largo: 'El tubo de salida quema al tocarlo.', bien: 'Los dos termómetros se quedan clavados en el mismo número.' },
        pasos: [
          S('Tm', 'La frontera más alta posible', T`T_{i,\max}`, 'K', Tm, { f: T`T_{i,\max}=\frac{2a}{Rb}`, p: T`Es el límite $v\to\infty$ de la temperatura de inversión.`, i: 'El doble de la de Boyle.', d: 'Si el gas fuera muy diluido, ¿hasta dónde enfriaría?', l: 'El tirón cuenta dos veces, el estorbo una.', w: 'Empiezas por el caso fácil, sin apreturas. Lo demás es rebajar esta cifra.',
            x: [[T`T_{i,\max}=\frac{a}{Rb}`, 'Esa es la de Boyle'], [T`T_{i,\max}=\frac{a}{2Rb}`, 'Esa es la de Amagat']], e: [[Tm / 2, 'Esa es la temperatura de Boyle.'], [Tm / 4, 'Esa es la de Amagat.']] }),
          S('Ti', 'La frontera con el gas así de apretado', 'T_i', 'K', Ti, { f: T`T_i=T_{i,\max}\left(1-\frac bv\right)^2`, p: T`De $\frac{RTb}{(v-b)^2}=\frac{2a}{v^2}$.`, i: 'El paréntesis es la parte de sitio libre, al cuadrado.', d: 'Y con las moléculas quitándose sitio, ¿baja o sube?', l: 'La más alta, rebajada por el sitio que ya no está libre.', w: 'Si ocupan el 10 % del sitio, queda el 90 %, y al cuadrado 81 %. El estorbo se nota por duplicado.',
            x: [[T`T_i=T_{i,\max}\left(1-\frac bv\right)`, 'Falta el cuadrado'], [T`T_i=\frac{T_{i,\max}}{\left(1-\frac bv\right)^2}`, 'Apretar baja la frontera, no la sube']], e: [[Tm * (1 - b / v), 'Falta el cuadrado del paréntesis.'], [Tm / (1 - b / v) ** 2, 'Has dividido: saldría por encima de la máxima.']] }),
          S('p', 'La presión de ese punto', 'p', 'bar', p / 1e5, { tol: 0.03, f: T`p=\frac{RT_i}{v-b}-\frac{a}{v^2}`, p: 'El punto de inversión también es un estado del gas.', i: T`Guarda cuatro cifras de $T_i$.`, d: '¿A qué presión hay que tener la línea para estar ahí?', l: 'La ecuación del gas, con la temperatura de la frontera.', w: 'Temperatura y volumen ya los tienes; la presión no es libre. Se lee, no se elige.',
            x: [[T`p=\frac{RT_i}{v}-\frac{a}{v^2}`, 'Falta restar b'], [T`p=\frac{RT_i}{v-b}+\frac{a}{v^2}`, 'El tirón resta']], e: [[R * Ti / v / 1e5, 'Esa es la presión ideal.'], [(R * Tm / (v - b) - a / v ** 2) / 1e5, T`Has usado $T_{i,\max}$ en lugar de $T_i$.`]] }),
          S('Z', 'Cuánto se aparta del gas ideal ahí', 'Z', '-', Z, { tol: 0.03, f: T`Z=\frac{pv}{RT_i}`, p: 'Definición.', i: 'No tiene por qué salir 1.', d: 'Si la válvula no lo enfría ni lo calienta, ¿es un gas ideal?', l: 'Volumen real entre volumen ideal.', w: 'La trampa clásica. No nota la válvula y aun así su volumen no es el ideal: son dos empates distintos.',
            x: [[T`Z=\frac{RT_i}{pv}`, 'Al revés'], [T`Z=\frac{p(v-b)}{RT_i}`, 'Z usa el volumen entero']], e: [[1 / Z, 'Has dividido al revés.'], [p * (v - b) / (R * Ti), 'Has restado b del volumen.']] }),
        ],
        cierre: T`A ${n(Ti)} K y ${n(p / 1e5, 3)} bar la válvula no hace nada, y sin embargo $Z=${nt(Z, 3)}$. Inversión no es lo mismo que gas ideal.`,
      };
    },
  },
  {
    id: 'valvula-joule-kelvin', concepto: ['joule-kelvin', 'jk-z', 'desviacion'], titulo: 'La llave que se escarcha', nivel: 3, origen: 'Te toca, tema 8 (nitrógeno de 100 a 1 bar)',
    receta: 'Válvula con gas real: conservar la entalpía', reconoce: T`Estrangulamiento con caída de presión grande. No vale $T$ constante.`,
    gen(r) {
      const s = r ? elige(r, FRIOS) : N2, { R, cp } = s, { a, b } = vdw(s), T1 = r ? entre(r, 280, 380, 10) : 300, p1 = (r ? entre(r, 40, 110, 5) : 100) * 1e5, p2 = (r ? entre(r, 1, 6, 1) : 1) * 1e5;
      const k = t => b - 2 * a / (R * t), mu = -k(T1) / cp * 1e5, h1 = k(T1) * p1, Ta = T1 + h1 / cp, h2 = k(Ta) * p2, T2 = T1 + (h1 - h2) / cp;
      return {
        enunciado: T`${s.nombre[0].toUpperCase() + s.nombre.slice(1)} a ${n(T1)} K y ${n(p1 / 1e5)} bar atraviesa una válvula adiabática hasta ${n(p2 / 1e5)} bar. A presión moderada la desviación de entalpía es $h-h_{gi}=\left(b-\frac{2a}{RT}\right)p$, con $a=${nt(a)}$, $b=${nt(b)}$ (SI), $R=${nt(R)}$ y $c_p=${nt(cp)}$ J/(kg K). Calcula $\mu_{JK}$ a la entrada y la temperatura de salida corrigiendo una vez la desviación a la salida.`,
        historia: 'La llave de una botella industrial se cubre de hielo cada vez que la abren y las juntas se parten. Hay que elegir juntas que aguanten el frío, y para eso hay que saber cuánto frío.',
        datos: [X('T_1', T1, 'K', 'Temperatura antes de la válvula', 'termometro', 'el tubo de entrada'), X('p_1', p1 / 1e5, 'bar', 'Presión antes de la válvula', 'manometro', 'el tubo de entrada'), X('p_2', p2 / 1e5, 'bar', 'Presión después de la válvula', 'manometro', 'el tubo de salida'), Xa(a), Xb(b), XR(R), Xcp(cp)],
        sobran: [X(T`\dot m`, 0.12, 'kg/s', 'Gasto que pasa', 'caudalimetro', 'el tubo de salida'), Xmasa(58)],
        desenlace: { mando: 'El anillo que fija la temperatura mínima de la junta', corto: 'Pones una junta para más frío del que hace: se queda dura y silba.', largo: 'La junta no aguanta tanto frío: cruje, se raja y sale un chorro.', bien: 'La llave se escarcha, la junta ni se inmuta y no se oye nada.' },
        pasos: [
          S('mu', 'Cuántos grados baja por cada bar, al empezar', T`\mu_{JK}`, 'K/bar', mu, { tol: 0.03, f: T`\mu_{JK}=\frac{1}{c_p}\left(\frac{2a}{RT_1}-b\right)`, p: T`$c_p\mu_{JK}=T\frac{dB'}{dT}-B'$ con $B'=b-\frac a{RT}$.`, i: T`Primero $\frac{2a}{RT_1}$ y luego réstale $b$. Un bar son $10^5$ Pa.`, d: 'Las moléculas se separan al soltarse. ¿Cuánto frío cuesta?', l: 'El tirón cuenta dos veces y enfría; el estorbo una y calienta.', w: 'Antes de hacer la cuenta larga, mira el ritmo. Con 0,2 grados por bar, cien bar son unos veinte grados: ya sabes qué esperar.',
            x: [[T`\mu_{JK}=\frac{1}{c_p}\left(\frac{a}{RT_1}-b\right)`, 'Falta el 2: con él se anula en la inversión, sin él en Boyle'], [T`\mu_{JK}=\frac{1}{c_p}\left(b-\frac{2a}{RT_1}\right)`, 'Signo: el tirón enfría al bajar la presión']], e: [[(a / (R * T1) - b) / cp * 1e5, 'Te falta el 2 del tirón.'], [mu * 10, 'Eso es por megapascal.']] }),
          S('h1', 'La deuda de energía a la entrada', T`\Delta h_1`, 'kJ/kg', h1 / 1000, { f: T`\Delta h_1=\left(b-\frac{2a}{RT_1}\right)p_1`, p: T`Desviación de entalpía $h-h_{gi}$ con el primer término del virial.`, i: 'Sale negativa y en julios; pásala a kilojulios.', d: '¿Cuánta energía les falta por estar juntas en vez de sueltas?', l: 'Precio por pascal, por los pascales.', w: 'Juntas y atraídas, las moléculas llevan menos energía que un gas ideal. Al separarse alguien paga esa deuda.',
            x: [[T`\Delta h_1=\left(b-\frac{a}{RT_1}\right)p_1`, 'Esa es la corrección de pv, no la de la entalpía'], [T`\Delta h_1=\left(\frac{2a}{RT_1}-b\right)p_1`, 'Signo: el tirón baja la entalpía']], e: [[(b - a / (R * T1)) * p1 / 1000, 'Has olvidado el 2.'], [-h1 / 1000, 'Signo cambiado.']] }),
          S('Ta', 'Primera estimación de la salida', T`T_2^{(0)}`, 'K', Ta, { tol: 0.004, f: T`T_2^{(0)}=T_1+\frac{\Delta h_1}{c_p}`, p: T`$h_1=h_2$ suponiendo que a la salida el gas ya es ideal.`, i: 'La deuda es negativa: baja la temperatura.', d: 'Si a la salida ya van sueltas, ¿quién ha pagado la deuda?', l: 'Temperatura de entrada, más la deuda repartida en calor.', w: 'No sabes la deuda de salida porque depende de la temperatura que buscas. Se empieza suponiendo que es cero, que casi acierta.',
            x: [[T`T_2^{(0)}=T_1-\frac{\Delta h_1}{c_p}`, 'Con la deuda negativa, eso calentaría el gas'], [T`T_2^{(0)}=T_1`, 'Eso es para un gas ideal']], e: [[T1 - h1 / cp, 'Has cambiado el signo: lo has calentado.'], [T1 + h1 / (cp - R), T`Has usado $c_v$: en una válvula manda la entalpía.`]] }),
          S('h2', 'La deuda que queda a la salida', T`\Delta h_2`, 'kJ/kg', h2 / 1000, { tol: 0.04, f: T`\Delta h_2=\left(b-\frac{2a}{RT_2^{(0)}}\right)p_2`, p: 'La misma expresión, con la temperatura recién estimada y la presión baja.', i: 'Mucho más pequeña que la de entrada.', d: 'A la salida aún hay algo de presión. ¿Queda deuda?', l: 'El mismo precio, a la nueva temperatura y con pocos pascales.', w: 'Suele ser cien veces menor que la otra. Se calcula para poder decir que apenas cuenta, no por fe.',
            x: [[T`\Delta h_2=\left(b-\frac{2a}{RT_2^{(0)}}\right)p_1`, 'A la salida manda la presión de salida'], [T`\Delta h_2=\left(b-\frac{2a}{RT_2^{(0)}}\right)(p_1-p_2)`, 'Va la presión del estado, no el salto']], e: [[k(Ta) * p1 / 1000, 'Has usado la presión de entrada.'], [-h2 / 1000, 'Signo cambiado.']] }),
          S('T2', 'La temperatura a la salida', 'T_2', 'K', T2, { tol: 0.004, f: T`T_2=T_1+\frac{\Delta h_1-\Delta h_2}{c_p}`, p: T`$c_pT_1+\Delta h_1=c_pT_2+\Delta h_2$.`, i: 'Una resta y una división.', d: '¿Cuánto cambia la primera estimación?', l: 'Entrada, más lo que cambia la deuda repartido en calor.', w: 'Una vuelta basta: si repites con esta temperatura, se mueve milésimas.',
            x: [[T`T_2=T_1+\frac{\Delta h_2}{c_p}`, 'Te has dejado la deuda de entrada, que es la grande'], [T`T_2=T_1-\frac{\Delta h_1-\Delta h_2}{c_p}`, 'Signo: así se calienta']], e: [[T1 - (h1 - h2) / cp, 'Lo has calentado: signo.'], [T1, 'Eso es un gas ideal.']] }),
        ],
        cierre: T`Sale a ${n(T2)} K: ${n(T1 - T2, 3)} grados menos. Por encima de ${n(2 * a / (R * b), 3)} K esta misma válvula lo calentaría. Con la ecuación de van der Waals completa en vez del primer término, el resultado cambia poco: un par de grados con nitrógeno a 100 bar.`,
      };
    },
  },
  {
    id: 'estados-correspondientes', concepto: ['reducidas'], titulo: 'La tabla de otro gas', nivel: 2, origen: 'Colección V, problema 16b (amoniaco y nitrógeno)',
    receta: 'Estados correspondientes entre dos sustancias', reconoce: 'Dan una tabla de un gas y el punto crítico de dos.',
    gen(r) {
      const G = [['nitrógeno', 33.5, 126.2], ['oxígeno', 49.8, 154.6], ['argón', 48, 150.7], ['metano', 45.4, 190.6], ['monóxido de carbono', 34.5, 132.9], ['etileno', 49.7, 282.4]];
      const [nom, pc, Tc] = r ? elige(r, G) : G[0], p = r ? +(entre(r, 1.1, 4.9, 0.05) * pc / 111).toFixed(2) : 1.3, pcA = 111, TcA = 406;
      const pr = p / pc, pA = pr * pcA, i = Math.min(3, Math.max(0, Math.floor(pA) - 1)), TA = NH3[i] + (NH3[i + 1] - NH3[i]) * (pA - i - 1), Tr = TA / TcA, t = Tr * Tc;
      return {
        enunciado: T`Se quiere estimar la temperatura de ebullición del ${nom} a ${n(p)} atm con la ley de los estados correspondientes. Del amoniaco se conoce la temperatura de saturación a 1, 2, 3, 4 y 5 atm: 257,6; 275,5; 282,0; 285,5 y 295,7 K. Puntos críticos: amoniaco, 111 atm y 406 K; ${nom}, ${n(pc)} atm y ${n(Tc)} K. Interpola linealmente.`,
        historia: 'Hay que ajustar el termostato de un tanque criogénico y la tabla de ese líquido se ha perdido. En el cajón solo queda la del amoniaco, de una cámara frigorífica vieja.',
        datos: [X('p', p, 'atm', 'Presión del tanque', 'manometro', 'la tapa del tanque'), X('p_c', pc, 'atm', 'Presión crítica del líquido del tanque', 'botella', 'la etiqueta del tanque'), X('T_c', Tc, 'K', 'Temperatura crítica del líquido del tanque', 'botella', 'la etiqueta del tanque'), X('p_{cA}', pcA, 'atm', 'Presión crítica del amoniaco', 'botella', 'la portada de la tabla'), X('T_{cA}', TcA, 'K', 'Temperatura crítica del amoniaco', 'botella', 'la portada de la tabla'), ...NH3.map((x, j) => X(`T_{${j + 1}}`, x, 'K', `Ebullición del amoniaco a ${j + 1} atm`, 'botella', `la línea ${j + 1} de la tabla`))],
        sobran: [X('H', 1.8, 'm', 'Altura de líquido', 'regla', 'el visor del tanque'), Xamb(295)],
        desenlace: { mando: 'El termostato del tanque', corto: 'El líquido se queda quieto como un espejo y la bomba de vacío jadea.', largo: 'El tanque hierve a borbotones y la válvula de alivio empieza a silbar.', bien: 'Aparece una hilera de burbujas finas y la aguja de la presión no se mueve.' },
        pasos: [
          S('pr', 'La presión del tanque, con la vara de ese gas', 'p_r', '-', pr, { f: T`p_r=\frac{p}{p_c}`, p: 'Definición de presión reducida.', i: 'Sale pequeña, unas centésimas.', d: '¿Esta presión es mucha para él?', l: 'Qué parte de su presión crítica es.', w: 'No puedes comparar dos gases en atmósferas. Primero cada uno en su propia vara.',
            x: [[T`p_r=\frac{p}{p_{cA}}`, 'Esa es la vara del amoniaco'], [T`p_r=\frac{p_c}{p}`, 'Al revés']], e: [[p / pcA, 'Has usado la vara del amoniaco.'], [1 / pr, 'Has dividido al revés.']] }),
          S('pA', 'La presión del amoniaco que le corresponde', 'p_A', 'atm', pA, { f: T`p_A=p_r\,p_{cA}`, p: 'La misma presión reducida en los dos.', i: 'Tiene que caer dentro de la tabla.', d: '¿A qué presión estaría el amoniaco igual de apretado?', l: 'La misma fracción, de la presión crítica del otro.', w: 'Es cambiar moneda: de la del tanque a «varas», y de varas a la moneda de la tabla.',
            x: [[T`p_A=\frac{p_r}{p_{cA}}`, 'Para volver a atmósferas se multiplica'], [T`p_A=p`, 'A la misma presión no están en estados correspondientes']], e: [[p, 'Has entrado en la tabla con la presión del tanque.'], [p * pc / pcA, 'Has cambiado de vara al revés.']] }),
          S('TA', 'A qué temperatura hierve el amoniaco ahí', 'T_A', 'K', TA, { tol: 0.004, f: T`T_A=T_i+(T_{i+1}-T_i)(p_A-p_i)`, p: 'Interpolación lineal: las filas van de atmósfera en atmósfera.', i: 'Mira entre qué dos filas cae.', d: 'La presión cae entre dos filas. ¿Qué temperatura le toca?', l: 'La fila de abajo, más la parte del salto que hayas recorrido.', w: 'Un 4,3 está a tres décimas del camino entre la fila 4 y la 5. La temperatura, también.',
            x: [[T`T_A=T_{i+1}+(T_{i+1}-T_i)(p_A-p_i)`, 'Se parte de la fila de abajo'], [T`T_A=T_i\,(p_A-p_i)`, 'La parte recorrida es del salto, no de la temperatura entera']], e: [[NH3[i + 1] - (NH3[i + 1] - NH3[i]) * (pA - i - 1), 'Has recorrido el salto en sentido contrario.'], [NH3[i + 1] + (NH3[i + 1] - NH3[i]) * (pA - i - 1), 'Has partido de la fila de arriba.']] }),
          S('Tr', 'Eso, con la vara del amoniaco', 'T_r', '-', Tr, { tol: 0.008, f: T`T_r=\frac{T_A}{T_{cA}}`, p: 'Temperatura reducida, igual para los dos.', i: 'Entre 0,6 y 0,75.', d: '¿Es frío o caliente para él?', l: 'Qué parte de su temperatura crítica es.', w: 'Este es el número que comparten los dos. Todo lo demás era para llegar aquí.',
            x: [[T`T_r=\frac{T_A}{T_c}`, 'La temperatura del amoniaco, con la crítica del amoniaco'], [T`T_r=\frac{T_{cA}}{T_A}`, 'Al revés']], e: [[TA / Tc, 'Has mezclado los dos gases.'], [1 / Tr, 'Has dividido al revés.']] }),
          S('T', 'El termostato del tanque', 'T', 'K', t, { tol: 0.008, f: T`T=T_r\,T_c`, p: 'Misma temperatura reducida, otra vara.', i: 'Tiene que ser menor que la crítica del líquido.', d: '¿Y en kelvin de los tuyos?', l: 'La misma fracción, de la temperatura crítica del tanque.', w: 'Cambio de moneda de vuelta. Se deshace lo del principio, ahora con la temperatura.',
            x: [[T`T=\frac{T_r}{T_c}`, 'Para volver a kelvin se multiplica'], [T`T=T_r\,T_{cA}`, 'Eso te devuelve al amoniaco']], e: [[TA, 'Esa es la del amoniaco.'], [Tr * Tc - 273, 'La respuesta va en kelvin.']] }),
        ],
        cierre: T`${n(t, 3)} K. ${nom === 'nitrógeno' ? 'El nitrógeno de verdad hierve a unos 79 K a esa presión: el modelo se pasa diez grados' : 'La medida real sale bastante más baja'}. La culpa es del amoniaco, que tiene la carga repartida de forma desigual y no se parece a los gases sencillos. Con una tabla de argón afinarías mucho más.`,
      };
    },
  },
  {
    id: 'expansion-libre', concepto: ['desviacion', 'ecuaciones'], titulo: 'Dos depósitos y un grifo', nivel: 2, origen: 'Tema 8, expansión libre de un gas de van der Waals (cálculo propio)',
    receta: 'Energía interna de un gas real', reconoce: 'Recipiente rígido y aislado, tabique que se rompe o grifo hacia el vacío.',
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 9)) : CO2, { R } = s, { a, b } = vdw(s), cv = r ? Math.round((s.cp - R) / 10) * 10 : 650, T1 = r ? red(s.Tc * entre(r, 1.05, 2, 0.05)) : 320, v1 = r ? c2(b * entre(r, 8, 20, 1)) : 0.01, v2 = r ? c4(v1 * entre(r, 2, 10, 1)) : 0.1;
      const du = a * (1 / v1 - 1 / v2), dT = -du / cv, T2 = T1 + dT, ds = cv * ln(T2 / T1) + R * ln((v2 - b) / (v1 - b));
      return {
        enunciado: T`Un recipiente rígido y aislado tiene ${s.nombre} a ${n(T1)} K con $v_1=${nt(v1)}$ m³/kg en una parte y vacío en la otra. Se abre el grifo y el gas ocupa todo, $v_2=${nt(v2)}$ m³/kg. Con van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$, $c_v=${nt(cv)}$ J/(kg K)) halla la temperatura final y la entropía generada.`,
        historia: 'Dos depósitos forrados de aislante, uno lleno y otro vacío. Abres el grifo que los une y, sin que nada los enfríe, hay que saber hasta dónde cae el termómetro.',
        datos: [X('T_1', T1, 'K', 'Temperatura antes de abrir', 'termometro', 'el depósito lleno'), X('v_1', v1, UB, 'Sitio por kilo antes de abrir', 'placa', 'la placa del depósito lleno'), X('v_2', v2, UB, 'Sitio por kilo con los dos comunicados', 'placa', 'la placa del conjunto'), Xa(a), Xb(b), XR(R), Xcv(cv)],
        sobran: [Xamb(293), Xpared(9)],
        desenlace: { mando: 'La marca del termómetro del depósito', corto: 'La aguja baja, se cansa y se para antes de llegar a tu marca.', largo: 'La aguja pasa tu marca de largo y sigue bajando.', bien: 'Se oye el soplido, la aguja baja y se detiene encima de la marca.' },
        pasos: [
          S('du', 'Lo que cuesta separar las moléculas', T`\Delta u_{sep}`, 'kJ/kg', du / 1000, { f: T`\Delta u_{sep}=a\left(\frac1{v_1}-\frac1{v_2}\right)`, p: T`$\left(\frac{\partial u}{\partial v}\right)_T=\frac a{v^2}$, integrado entre los dos volúmenes.`, i: 'Positivo: separar cuesta.', d: 'Se atraen y las alejas. ¿Quién paga eso?', l: 'El tirón, por cuánto menos juntas quedan.', w: 'Como estirar un muelle. Nadie empuja desde fuera, así que saldrá de lo único que hay: la velocidad de las moléculas.',
            x: [[T`\Delta u_{sep}=a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Saldría negativo: separar cuesta energía'], [T`\Delta u_{sep}=a\,(v_2-v_1)`, 'El tirón se apaga con la distancia: van los inversos']], e: [[-du / 1000, 'Signo: separar cuesta.'], [a / v1 / 1000, 'Has olvidado la que queda al final.']] }),
          S('dT', 'Lo que cambia la temperatura', T`\Delta T`, 'K', dT, { f: T`\Delta T=-\frac{\Delta u_{sep}}{c_v}`, p: T`$\Delta u=0$: rígido y aislado. $c_v\Delta T+\Delta u_{sep}=0$.`, i: 'Energía en julios. Baja.', d: 'Ni calor ni trabajo. Entonces, ¿de dónde sale esa energía?', l: 'Lo que cuesta separarlas, quitado de la agitación.', w: 'La energía total no se mueve. Lo que se gasta en alejar se quita de correr.',
            x: [[T`\Delta T=\frac{\Delta u_{sep}}{c_v}`, 'El gas paga: la temperatura baja'], [T`\Delta T=-\frac{\Delta u_{sep}}{c_p}`, 'Recipiente cerrado y rígido: energía interna, no entalpía']], e: [[-dT, 'Se enfría: signo.'], [-du / (cv + R), T`Has usado $c_p$.`]] }),
          S('T2', 'Donde se para el termómetro', 'T_2', 'K', T2, { tol: 0.005, f: T`T_2=T_1+\Delta T`, p: 'Se suma el cambio.', i: 'Menor que la de partida.', d: '¿Dónde se queda la aguja?', l: 'Donde estaba, menos lo que ha bajado.', w: 'Con un gas ideal se quedaría en el mismo sitio. Esa diferencia es toda del tirón.',
            x: [[T`T_2=T_1-\Delta T`, 'El cambio ya lleva su signo'], [T`T_2=T_1`, 'Eso es un gas ideal']], e: [[T1, 'Has supuesto gas ideal.'], [T1 - dT, 'Lo has calentado.']] }),
          S('ds', 'La entropía que se genera', T`\Delta s`, UR, ds, { f: T`\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2-b}{v_1-b}`, p: 'No hay calor, así que todo lo que cambia es generado.', i: 'Un término baja y el otro sube más.', d: '¿Se puede volver atrás sin hacer nada?', l: 'Lo que pierde por enfriarse, más lo que gana en sitio libre.', w: 'Nadie ha visto un gas volver solo al primer depósito. Si no te sale positiva, revisa.',
            x: [[T`\Delta s=c_v\ln\frac{T_2}{T_1}+R\ln\frac{v_2}{v_1}`, 'Cuenta el sitio libre: falta restar b'], [T`\Delta s=0`, 'Adiabático no quiere decir reversible']], e: [[R * ln((v2 - b) / (v1 - b)), 'Falta el término de temperatura.'], [cv * ln(T2 / T1) + R * ln(v2 / v1), 'Has olvidado restar b.']] }),
        ],
        cierre: T`Se enfría ${n(-dT, 3)} K sin que salga calor. La entropía sube ${n(ds)} J/(kg K), como en todo lo que no tiene vuelta atrás.`,
      };
    },
  },
  {
    id: 'virial-numerico', concepto: ['virial', 'virial-p', 'compresibilidad'], titulo: 'Un gasoducto con un gas de Redlich-Kwong', nivel: 3, origen: 'P2 enero 2026, problema 1 (mismo modelo; números propios)',
    receta: 'Coeficientes del virial', reconoce: T`Piden $B$, $C$, $B'$, $C'$ o un desarrollo «hasta el tercer término».`,
    gen(r) {
      const s = r ? elige(r, FRIOS) : N2, { R, Tc, pc } = s, a = c4(0.42748 * R ** 2 * Tc ** 2.5 / pc), b = c4(0.08664 * R * Tc / pc), t = r ? red(Tc * entre(r, 1.5, 2.4, 0.05)) : 300, p = (r ? red(pc / 1e5 * entre(r, 0.4, 0.9, 0.05)) : 40) * 1e5;
      const q = R * t, B = q * b - a / sqrt(t), C = q * b * b + a * b / sqrt(t), Bp = B / q, Cp = (q * C - B * B) / q ** 3, Z = 1 + (Bp * p + Cp * p * p) / q;
      return {
        enunciado: T`El ${s.nombre} sigue la ecuación de Redlich-Kwong, $p=\frac{RT}{v-b}-\frac{a}{\sqrt T\,v(v+b)}$, con $a=${nt(a)}$ (SI, con K$^{1/2}$), $b=${nt(b)}$ m³/kg y $R=${nt(R)}$ J/(kg K). A ${n(t)} K calcula $B$, $C$, $B'$ y $C'$, y con ellos $Z$ a ${n(p / 1e5)} bar.`,
        historia: 'El contador de un gasoducto cobra como si el gas fuera ideal. Te piden el número por el que hay que corregir la factura, con la tubería a plena presión.',
        datos: [Xa(a, 'J m³ K^½/kg²'), Xb(b), XR(R), X('T', t, 'K', 'Temperatura del gas', 'termometro', 'la vaina de la tubería'), X('p', p / 1e5, 'bar', 'Presión en la tubería', 'manometro', 'la toma de la tubería')],
        sobran: [X('D', 0.6, 'm', 'Diámetro de la tubería', 'regla', 'la brida'), X('c', 7.5, 'm/s', 'Velocidad del gas', 'anemometro', 'el centro del tubo')],
        desenlace: { mando: 'La rueda de corrección del contador', corto: 'El contador corre de menos y el patrón se le escapa por delante.', largo: 'El contador adelanta al patrón y salta la alarma del cliente.', bien: 'Los dos contadores giran a la vez, dígito a dígito.' },
        pasos: [
          S('B', 'El primer retoque', 'B', UA, B, { f: T`B=RTb-\frac{a}{\sqrt T}`, p: T`Es lo que acompaña a $\frac1v$ en $pv$.`, i: 'Negativo a esta temperatura.', d: 'Cuando se cruzan dos moléculas, ¿pesa más el choque o el tirón?', l: 'Estorbo menos tirón.', w: 'Se empieza por los encuentros de dos en dos, que son casi todos. A 40 bar los de tres apenas asoman.',
            x: [[T`B=RTb+\frac{a}{\sqrt T}`, 'El tirón resta'], [T`B=RTb-\frac{a}{T}`, 'En Redlich-Kwong va la raíz de T']], e: [[q * b - a, T`Falta dividir entre $\sqrt T$.`], [q * b + a / sqrt(t), 'Has sumado el tirón.']] }),
          S('C', 'El segundo retoque', 'C', 'J m⁶/kg³', C, { f: T`C=RTb^2+\frac{ab}{\sqrt T}`, p: T`El signo + sale de desarrollar $\frac1{1+b/v}$.`, i: 'Los dos términos suman.', d: '¿Y cuando se junta una tercera?', l: 'Lo que estorba una tercera, más lo que afloja el tirón por falta de sitio.', w: 'El tirón de este modelo nota el tamaño: con poco sitio tira algo menos. Por eso aquí suma.',
            x: [[T`C=RTb^2-\frac{ab}{\sqrt T}`, 'Menos por menos: suma'], [T`C=RTb^2`, 'Eso es van der Waals']], e: [[q * b * b, 'Falta la parte del tirón: no es van der Waals.'], [q * b * b - a * b / sqrt(t), 'Signo del segundo término.']] }),
          S('Bp', 'El primero, en presiones', "B'", UB, Bp, { f: T`B'=\frac{B}{RT}`, p: 'Se comparan los dos desarrollos.', i: 'Es un volumen: litros por kilo.', d: 'El manómetro habla en bares. ¿Cómo se traduce?', l: 'El retoque, partido por lo que vale pv en un gas ideal.', w: 'A la presión de una tubería, lo apretado que va el gas y lo que marca el manómetro son casi proporcionales.',
            x: [[T`B'=B\,RT`, 'Se divide'], [T`B'=\frac{B}{(RT)^2}`, 'Eso ya es para Z, no para pv']], e: [[B, T`Te has dejado el $RT$.`], [Bp / q, T`Has dividido dos veces entre $RT$.`]] }),
          S('Cp', 'El segundo, en presiones', "C'", 'cm³/(kg MPa)', Cp * 1e12, { tol: 0.03, f: T`C'=\frac{RT\,C-B^2}{(RT)^3}`, p: 'La corrección del primer retoque se cuela en el segundo.', i: T`El $-B^2$ no se puede olvidar. Del SI a cm³/(kg MPa) se multiplica por $10^{12}$.`, d: '¿Vale con dividir otra vez?', l: 'El segundo retoque, menos el cuadrado del primero, todo reducido.', w: 'Es el recargo sobre el recargo. Unas veces pesa un 5 % y otras le da la vuelta al resultado, así que nunca se salta.',
            x: [[T`C'=\frac{C}{(RT)^2}`, 'Falta devolver el cuadrado de B'], [T`C'=\frac{RT\,C+B^2}{(RT)^3}`, 'El cuadrado de B resta']], e: [[C / q ** 2 * 1e12, T`Has olvidado el $-B^2$.`], [(q * C + B * B) / q ** 3 * 1e12, T`Has sumado $B^2$.`]] }),
          S('Z', 'El número de la factura', 'Z', '-', Z, { tol: 0.005, f: T`Z=1+\frac{B'p+C'p^2}{RT}`, p: T`$Z=\frac{pv}{RT}$ con el desarrollo en $p$.`, i: 'Presión en pascales.', d: '¿Por cuánto se multiplica el volumen de la factura?', l: 'Ideal, más los dos retoques a esta presión.', w: 'Aquí se juntan las cuatro cuentas. El segundo retoque es mucho menor que el primero: señal de que cortar ahí vale.',
            x: [[T`Z=1+B'p+C'p^2`, 'Falta dividir entre RT: no cuadran las unidades'], [T`Z=1-\frac{B'p+C'p^2}{RT}`, 'El signo ya está en B′']], e: [[2 - Z, 'Signo cambiado en la corrección.'], [1 / Z, 'Has invertido Z.']] }),
        ],
        cierre: T`$Z=${nt(Z)}$: el gas ocupa un ${n(100 * Math.abs(1 - Z), 2)} % ${Z < 1 ? 'menos' : 'más'} de lo que cobra el contador. De ese retoque, el término en $p^2$ pone solo ${n(Cp * p * p / q, 2)}.`,
      };
    },
  },
  {
    id: 'calor-gas-real', concepto: ['desviacion', 'ecuaciones'], titulo: 'Un émbolo en un baño templado', nivel: 2, origen: 'Tema 8, isoterma de van der Waals (cálculo propio)',
    receta: 'Trabajo y calor en una isoterma real', reconoce: T`Expansión a $T$ constante de un gas que no es ideal. Aquí $q\neq w$.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : CO2, { R } = s, { a, b } = vdw(s), t = r ? red(s.Tc * entre(r, 1.05, 1.8, 0.05)) : 320, v1 = r ? c2(b * entre(r, 6, 15, 1)) : 0.01, v2 = r ? c4(v1 * entre(r, 2, 4, 0.5)) : 0.02;
      const L = ln((v2 - b) / (v1 - b)), w = R * t * L + a * (1 / v2 - 1 / v1), du = a * (1 / v1 - 1 / v2), q = w + du, ds = R * L, wi = R * t * ln(v2 / v1);
      return {
        enunciado: T`Un kilogramo de ${s.nombre} se expande de forma reversible a ${n(t)} K desde $v_1=${nt(v1)}$ hasta $v_2=${nt(v2)}$ m³/kg. Con van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$ J/(kg K)), calcula el trabajo, el cambio de energía interna, el calor y el cambio de entropía. Compara el trabajo con el del gas ideal.`,
        historia: 'Un émbolo levanta una carga mientras un baño de agua mantiene el gas templado. El baño tiene que aportar justo el calor que pide el gas, o la temperatura se irá.',
        datos: [X('T', t, 'K', 'Temperatura del baño', 'termometro', 'el agua del baño'), X('v_1', v1, UB, 'Sitio por kilo al empezar', 'regla', 'la marca baja del émbolo'), X('v_2', v2, UB, 'Sitio por kilo al acabar', 'regla', 'la marca alta del émbolo'), Xa(a), Xb(b), XR(R)],
        sobran: [Xcp(s.cp), Xamb(291)],
        desenlace: { mando: 'La resistencia que calienta el baño', corto: 'El baño se enfría y el émbolo se para antes de la marca.', largo: 'El baño se calienta y el émbolo se pasa de la marca con la carga temblando.', bien: 'El émbolo sube entero y el termómetro no se mueve ni una raya.' },
        pasos: [
          S('w', 'El trabajo que da el gas', 'w', 'kJ/kg', w / 1000, { f: T`w=RT\ln\frac{v_2-b}{v_1-b}+a\left(\frac1{v_2}-\frac1{v_1}\right)`, p: T`$w=\int p\,dv$ con $T$ constante.`, i: 'El segundo término es negativo.', d: '¿Cuánta carga puede levantar?', l: 'Lo que empuja por el sitio libre, menos lo que tira hacia dentro.', w: 'Las moléculas que se atraen no empujan con todas sus fuerzas. Por eso sale menos que en un gas ideal.',
            x: [[T`w=RT\ln\frac{v_2}{v_1}`, 'Eso es el gas ideal'], [T`w=RT\ln\frac{v_2-b}{v_1-b}-a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'El tirón quita trabajo: signo']], e: [[wi / 1000, 'Has usado el gas ideal.'], [(R * t * L - a * (1 / v2 - 1 / v1)) / 1000, 'Signo del término de atracción.']] }),
          S('du', 'Lo que se guarda en la distancia', T`\Delta u`, 'kJ/kg', du / 1000, { f: T`\Delta u=a\left(\frac1{v_1}-\frac1{v_2}\right)`, p: T`$\Delta u=c_v\Delta T-a\left(\frac1{v_2}-\frac1{v_1}\right)$ con $\Delta T=0$.`, i: 'Positivo aunque la temperatura no cambie.', d: 'La temperatura no se mueve. ¿La energía interna tampoco?', l: 'Lo que cuesta alejar moléculas que se atraen.', w: 'En un gas ideal sería cero. Aquí el gas acaba con más energía a la misma temperatura, guardada en la separación.',
            x: [[T`\Delta u=0`, 'Eso solo vale en un gas ideal'], [T`\Delta u=a\left(\frac1{v_2}-\frac1{v_1}\right)`, 'Separar cuesta: positivo']], e: [[-du / 1000, 'Signo: al separarlas sube.'], [a / v1 / 1000, 'Falta restar la del final.']] }),
          S('q', 'El calor que tiene que dar el baño', 'q', 'kJ/kg', q / 1000, { f: T`q=\Delta u+w`, p: T`Primer principio. Los términos con $a$ se cancelan: $q=RT\ln\frac{v_2-b}{v_1-b}$.`, i: 'Más que el trabajo.', d: 'El gas empuja y además se separa. ¿Quién paga las dos cosas?', l: 'Lo que levanta más lo que guarda.', w: 'Dos facturas y un solo pagador. Si solo pagas el trabajo, el gas se enfría.',
            x: [[T`q=w`, 'La energía interna sí cambia'], [T`q=w-\Delta u`, 'Se suman: el baño paga las dos']], e: [[w / 1000, T`Has supuesto $\Delta u=0$.`], [(w - du) / 1000, 'Has restado la energía interna.']] }),
          S('ds', 'El cambio de entropía', T`\Delta s`, UR, ds, { f: T`\Delta s=\frac qT`, p: T`Reversible e isotermo: igual que $R\ln\frac{v_2-b}{v_1-b}$.`, i: 'El calor en julios.', d: '¿Cuánto desorden más, con ese sitio nuevo?', l: 'El calor, partido por la temperatura a la que entra.', w: 'Dos caminos al mismo número: por el calor o por el sitio libre. Si no coinciden, busca el signo.',
            x: [[T`\Delta s=\frac wT`, 'La entropía viaja con el calor, no con el trabajo'], [T`\Delta s=\frac{\Delta u}{T}`, 'Falta la parte del trabajo']], e: [[w / t, 'Has dividido el trabajo.'], [R * ln(v2 / v1), 'Esa es la del gas ideal.']] }),
          S('wi', 'Lo que habría levantado un gas ideal', T`w_{id}`, 'kJ/kg', wi / 1000, { f: T`w_{id}=RT\ln\frac{v_2}{v_1}`, p: T`$p=\frac{RT}v$ integrado.`, i: 'Sin b y sin a.', d: '¿Cuánto trabajo se ha quedado por el camino?', l: 'Temperatura por lo que crece el sitio, en logaritmo.', w: 'Para comparar. La diferencia es lo que ha costado el tirón, menos lo que ha regalado el tamaño.',
            x: [[T`w_{id}=RT\ln\frac{v_2-b}{v_1-b}`, 'Las moléculas ideales no ocupan sitio'], [T`w_{id}=R(v_2-v_1)`, 'La presión no es constante']], e: [[w / 1000, 'Ese es el real.'], [q / 1000, 'Has dejado la b dentro.']] }),
        ],
        cierre: T`Da ${n(w / 1000, 3)} kJ/kg y pide ${n(q / 1000, 3)}. Los ${n(du / 1000, 3)} de diferencia se quedan guardados en la separación entre moléculas.`,
      };
    },
  },
  {
    id: 'agua-berthelot-num', concepto: ['inverso', 'critico', 'boyle'], titulo: 'Una autoclave con dos números', nivel: 2, origen: 'P2 enero 2021, problema 2',
    receta: 'Constantes del modelo a partir del punto crítico', reconoce: T`Dan $R$, $T_c$ y $p_c$ y una ecuación que no es van der Waals.`,
    gen(r) {
      const s = r ? elige(r, SUS) : null, R = r ? s.R : 461, Tc = r ? s.Tc : 647, pc = r ? s.pc : 220.9e5, nom = r ? s.nombre : 'agua';
      const vc = 3 * R * Tc / (8 * pc), b = vc / 3, a = 9 / 8 * R * Tc ** 2 * vc, Zc = pc * vc / (R * Tc), TB = sqrt(a / (R * b));
      return {
        enunciado: T`Se supone que el fluido (${nom}) sigue la ecuación de Berthelot, $p=\frac{RT}{v-b}-\frac{a}{Tv^2}$. Con $R=${nt(R)}$ J/(kg K), $T_c=${nt(Tc)}$ K y $p_c=${nt(pc / 1e5)}$ bar, calcula el volumen crítico del modelo, $b$, $a$, $Z_c$ y la temperatura de Boyle.`,
        historia: 'Una autoclave trabaja cerca del punto en que líquido y vapor dejan de distinguirse. El fabricante solo dejó dos números en la placa, y con ellos hay que describir el fluido entero.',
        datos: [X('T_c', Tc, 'K', 'Temperatura crítica', 'placa', 'la placa de la autoclave'), X('p_c', pc / 1e5, 'bar', 'Presión crítica', 'placa', 'la placa de la autoclave'), XR(R)],
        sobran: [Xmasa(240), Xamb(296)],
        desenlace: { mando: 'El termostato de la autoclave', corto: 'El fluido se apelmaza y la aguja se queda por debajo de lo previsto.', largo: 'La presión se dispara y salta el disco de ruptura.', bien: 'La aguja sube en línea recta, como si dentro hubiera un gas ideal.' },
        pasos: [
          S('vc', 'El volumen crítico que cree el modelo', 'v_c', UB, vc, { f: T`v_c=\frac{3RT_c}{8p_c}`, p: T`Con $a=\frac98RT_c^2v_c$ y $b=\frac{v_c}3$ en la ecuación: $p_c=\frac{3RT_c}{8v_c}$.`, i: 'Presión en pascales.', d: 'No te han dado el volumen. ¿Se puede saber?', l: 'Tres octavos de lo que ocuparía un gas ideal ahí.', w: 'El modelo tiene dos mandos; con dos datos queda cerrado y el volumen sale solo. El medido no hace falta, y encima no encajaría.',
            x: [[T`v_c=\frac{8RT_c}{3p_c}`, 'Fracción al revés: sería más que un gas ideal'], [T`v_c=\frac{RT_c}{p_c}`, 'En el crítico el gas está muy lejos de ser ideal']], e: [[R * Tc / pc, 'Has supuesto gas ideal en el punto crítico.'], [vc / 3, 'Esa ya es b.']] }),
          S('b', 'Lo que abultan las moléculas', 'b', UB, b, { f: T`b=\frac{v_c}{3}`, p: 'Sale de dividir las dos derivadas nulas.', i: 'Un tercio.', d: '¿Qué parte de ese sitio son moléculas?', l: 'La tercera parte del volumen crítico.', w: 'Igual que en van der Waals. La temperatura del tirón no afecta a las derivadas respecto del volumen.',
            x: [[T`b=3v_c`, 'Abultarían más que el sitio que tienen'], [T`b=\frac{v_c}{2}`, 'Eso es Dieterici']], e: [[3 * vc, 'Al revés.'], [vc / 2, 'Ese factor es el de Dieterici.']] }),
          S('a', 'Lo pegajosas que son', 'a', 'J m³ K/kg²', a, { f: T`a=\frac98RT_c^2v_c`, p: T`De $\frac{RT_c}{(v_c-b)^2}=\frac{2a}{T_cv_c^3}$.`, i: 'La temperatura, al cuadrado.', d: '¿Y cuánto se atraen?', l: 'Crece con el cuadrado de la temperatura que aguantan como líquido.', w: 'El agua, por ejemplo, necesita 647 K para dejar de poder ser líquida: se agarra mucho. El número sale enorme.',
            x: [[T`a=\frac98RT_cv_c`, 'Eso es van der Waals: falta una T_c'], [T`a=\frac89RT_c^2v_c`, 'Fracción al revés']], e: [[a / Tc, T`Es la de van der Waals: falta una $T_c$.`], [a * 64 / 81, 'Has puesto 8/9 en vez de 9/8.']] }),
          S('Zc', 'El factor crítico del modelo', 'Z_c', '-', Zc, { tol: 0.01, f: T`Z_c=\frac{p_cv_c}{RT_c}`, p: 'Vale 3/8 para cualquier gas de Berthelot.', i: 'El mismo que en van der Waals.', d: '¿Se parece esto al fluido de verdad?', l: 'Lo que ocupa entre lo que ocuparía siendo ideal.', w: 'Sirve de juez. El agua real da 0,23, así que el modelo la describe mal cerca del punto crítico, y conviene decirlo.',
            x: [[T`Z_c=\frac{RT_c}{p_cv_c}`, 'Al revés'], [T`Z_c=\frac{p_cb}{RT_c}`, 'Va el volumen crítico, no b']], e: [[1 / Zc, 'Has dividido al revés.'], [0.125, 'Has usado b en lugar del volumen crítico.']] }),
          S('TB', 'La temperatura del empate', 'T_B', 'K', TB, { f: T`T_B=\sqrt{\frac{a}{Rb}}`, p: T`$B=RTb-\frac aT=0$. Equivale a $1{,}837\,T_c$.`, i: 'Con raíz.', d: '¿A qué temperatura se portaría como un gas ideal?', l: 'Raíz de lo pegajosas entre lo que abultan.', w: 'Aquí el estorbo y el tirón empatan. Sale casi el doble de la crítica, bastante antes que en van der Waals.',
            x: [[T`T_B=\frac{a}{Rb}`, 'Falta la raíz: el tirón lleva una T debajo'], [T`T_B=\frac{27}{8}T_c`, 'Ese factor es de van der Waals; aquí va su raíz']], e: [[27 / 8 * Tc, 'Ese es el resultado de van der Waals.'], [TB * sqrt(3), 'Esa es la máxima de inversión.']] }),
        ],
        cierre: T`$b=${nt(b, 3)}$ m³/kg, $a=${nt(a, 4)}$ y empate a ${n(TB)} K. El $Z_c=0{,}375$ es el mismo para todos, y ningún fluido real lo cumple.`,
      };
    },
  },
  {
    id: 'valvula-covolumen-num', concepto: ['jk-z', 'joule-kelvin', 'desviacion'], titulo: 'Una válvula que calienta', nivel: 1, origen: 'P2 enero 2024, cuestión 5 (también 2018 y 2022)',
    receta: 'Válvula con gas real: conservar la entalpía', reconoce: T`Gas $p(v-b)=RT$ y un estrangulamiento.`,
    gen(r) {
      const b = r ? entre(r, 5, 20, 1) * 1e-4 : 1e-3, cp = r ? entre(r, 800, 1400, 50) : 1000, R = r ? entre(r, 200, 400, 10) : 290, T1 = r ? entre(r, 280, 360, 5) : 300, p1 = (r ? entre(r, 50, 200, 10) : 101) * 1e5, p2 = (r ? entre(r, 1, 10, 1) : 1) * 1e5;
      const mu = -b / cp * 1e6, dT = b * (p1 - p2) / cp, T2 = T1 + dT, ds = cp * ln(T2 / T1) + R * ln(p1 / p2);
      return {
        enunciado: T`Un gas con $p(v-b)=RT$, $b=${nt(b)}$ m³/kg, $R=${nt(R)}$ y $c_p=${nt(cp)}$ J/(kg K), se estrangula de ${n(p1 / 1e5)} a ${n(p2 / 1e5)} bar entrando a ${n(T1)} K. Calcula $\mu_{JK}$, la temperatura de salida y la entropía generada.`,
        historia: 'Todo el mundo jura que las válvulas enfrían. Este gas tiene moléculas grandes que no se atraen, y el operario se ha quemado la mano con el tubo de salida.',
        datos: [X('T_1', T1, 'K', 'Temperatura antes de la válvula', 'termometro', 'el tubo de entrada'), X('p_1', p1 / 1e5, 'bar', 'Presión antes de la válvula', 'manometro', 'el tubo de entrada'), X('p_2', p2 / 1e5, 'bar', 'Presión después de la válvula', 'manometro', 'el tubo de salida'), Xb(b), XR(R), Xcp(cp)],
        sobran: [X(T`\dot m`, 0.3, 'kg/s', 'Gasto que pasa', 'caudalimetro', 'el tubo de salida'), Xamb(290)],
        desenlace: { mando: 'El fusible térmico del tubo de salida', corto: 'El fusible salta nada más abrir y todo se queda a oscuras.', largo: 'El fusible no salta y la pintura del tubo empieza a burbujear.', bien: 'El tubo se templa, el fusible aguanta y la línea sigue.' },
        pasos: [
          S('mu', 'Cuántos grados cambia por megapascal', T`\mu_{JK}`, 'K/MPa', mu, { f: T`\mu_{JK}=-\frac{b}{c_p}`, p: T`$v=\frac{RT}p+b$, así que $T\left(\frac{\partial v}{\partial T}\right)_p-v=-b$.`, i: 'Negativo: al bajar la presión, sube.', d: 'Sin tirón que pagar, ¿qué hace la válvula?', l: 'Lo que abultan, partido por lo que cuesta calentarlas; con un menos.', w: 'Apretadas estaban incómodas. Al soltarse les sobra energía, y va a la agitación.',
            x: [[T`\mu_{JK}=\frac{b}{c_p}`, 'Signo: el estorbo calienta al bajar la presión'], [T`\mu_{JK}=0`, 'Eso es con b = 0']], e: [[-b / (cp - R) * 1e6, T`Has usado $c_v$: en la válvula manda la entalpía.`], [mu / 10, 'Eso es por cada bar.']] }),
          S('dT', 'Lo que cambia la temperatura', T`\Delta T`, 'K', dT, { f: T`\Delta T=\frac{b}{c_p}(p_1-p_2)`, p: T`$dT=\mu_{JK}\,dp$ con $\mu_{JK}$ constante.`, i: 'Presiones en pascales.', d: 'Con toda esa caída, ¿cuánto sube?', l: 'Un premio fijo por cada pascal que pierde.', w: 'El ritmo no cambia por el camino, así que basta multiplicar. Con un gas que se atrae no podrías.',
            x: [[T`\Delta T=\frac{b}{c_p}(p_2-p_1)`, 'Al bajar la presión este gas se calienta'], [T`\Delta T=\frac{b}{R}(p_1-p_2)`, 'Lo que cuesta calentarlo es c_p']], e: [[-dT, 'Signo: se calienta.'], [b * (p1 - p2) / R, T`Has dividido entre $R$.`]] }),
          S('T2', 'La temperatura del tubo de salida', 'T_2', 'K', T2, { tol: 0.004, f: T`T_2=T_1+\Delta T`, p: 'Se suma.', i: 'Más caliente que la entrada.', d: '¿A cuánto está el tubo?', l: 'La entrada, más el premio.', w: 'Aquí se elige el fusible: por encima de esta y por debajo de lo que aguanta la pintura.',
            x: [[T`T_2=T_1-\Delta T`, 'Este gas no se enfría'], [T`T_2=T_1`, 'Eso es un gas ideal']], e: [[T1 - dT, 'Lo has enfriado.'], [T1, 'Eso es un gas ideal.']] }),
          S('ds', 'La entropía generada', T`\Delta s`, UR, ds, { f: T`\Delta s=c_p\ln\frac{T_2}{T_1}+R\ln\frac{p_1}{p_2}`, p: T`$ds=\frac{c_p}TdT-\left(\frac{\partial v}{\partial T}\right)_pdp$ y aquí esa derivada es $\frac Rp$.`, i: 'Los dos términos positivos.', d: '¿Se puede deshacer lo que hace la válvula?', l: 'Lo que gana al calentarse más lo que gana al soltarse.', w: 'La b no aparece: solo cambia el sitio total, no el hueco. Es la misma cuenta que en un gas ideal.',
            x: [[T`\Delta s=c_p\ln\frac{T_2}{T_1}-R\ln\frac{p_1}{p_2}`, 'Al bajar la presión la entropía sube'], [T`\Delta s=\frac{c_p(T_2-T_1)}{T_1}`, 'No hay calor: eso no es la entropía']], e: [[cp * ln(T2 / T1), 'Falta el término de presión.'], [cp * ln(T2 / T1) - R * ln(p1 / p2), 'Signo del término de presión.']] }),
        ],
        cierre: T`Sale ${n(dT, 3)} K más caliente, a ${n(T2)} K. Si te sale más frío has puesto tirón donde no lo hay.`,
      };
    },
  },
  {
    id: 'barsuk-numerico', concepto: ['boyle', 'inversion-max', 'tabla-n'], titulo: 'Empate con dos clases de tirón', nivel: 3, origen: 'P2 enero 2022, problema 1 (ecuación de Barsuk-Redlich-Kwong; números propios)',
    receta: 'Temperatura de Boyle: anular el segundo coeficiente', reconoce: T`La atracción es una función $a(T)$ que te dan.`,
    gen(r) {
      const s = r ? elige(r, FRIOS) : N2, { R, Tc, pc, cp } = s, b = c4(0.08664 * R * Tc / pc), c = c4(0.42748 * (R * Tc) ** 2 / pc), dd = c4(c * (r ? entre(r, 0.4, 1.4, 0.1) : 0.8));
      const Q = R * b, TB = ((c - dd) + sqrt((c - dd) ** 2 + 4 * Q * dd * Tc)) / (2 * Q), aB = c + dd * (Tc / TB - 1), DD = (c - dd) / (R * TB) + 2 * dd * Tc / (R * TB ** 2), mu = DD / cp * 1e5;
      return {
        enunciado: T`El ${s.nombre} sigue $p=\frac{RT}{v-b}-\frac{a(T)}{v(v+b)}$ con $a(T)=c+d\left(\frac{T_c}T-1\right)$. Datos: $b=${nt(b)}$, $c=${nt(c)}$, $d=${nt(dd)}$ (SI), $R=${nt(R)}$, $c_p=${nt(cp)}$ J/(kg K) y $T_c=${nt(Tc)}$ K. Calcula la temperatura de Boyle, $a(T_B)$ y $\mu_{JK}$ a esa temperatura y presión muy baja.`,
        historia: 'Alguien calienta un gas hasta que su contador no nota la diferencia con uno ideal y da por hecho que tampoco la notará la válvula. Te toca enseñarle el termómetro.',
        datos: [Xb(b), X('c', c, UA, 'Parte del tirón a la temperatura crítica', 'botella', etiq), X('d', dd, UA, 'Parte del tirón que cambia con el calor', 'botella', etiq), X('T_c', Tc, 'K', 'Temperatura crítica', 'botella', etiq), XR(R), Xcp(cp)],
        sobran: [Xamb(293), X('p_1', 2, 'bar', 'Presión de la línea', 'manometro', 'la tubería de entrada')],
        desenlace: { mando: 'La marca del termómetro de salida', corto: 'El tubo se enfría más de lo que has apostado y la aguja pasa tu marca.', largo: 'La aguja ni se acerca: enfría menos de lo que decías.', bien: 'El tubo se enfría lo justo y la aguja cae en la marca. Silencio en la sala.' },
        pasos: [
          S('TB', 'La temperatura del empate', 'T_B', 'K', TB, { f: T`RbT_B^2-(c-d)T_B-dT_c=0`, p: T`$B=RTb-a(T)=0$, multiplicado por $T$.`, i: 'Resuelve la de segundo grado y quédate con la positiva.', d: 'El tirón tiene un trozo que cambia y otro que no. ¿Dónde empatan con el estorbo?', l: 'Estorbo, menos el tirón que se queda, menos el que se va con el calor.', w: 'La temperatura aparece al derecho y al revés, de ahí el cuadrado. Una solución es negativa: esa no la marca ningún termómetro.',
            x: [[T`RbT_B^2-(c+d)T_B-dT_c=0`, 'Al abrir el paréntesis, el −1 deja c − d'], [T`RbT_B^2-(c-d)T_B+dT_c=0`, 'Los dos tirones van del mismo lado']], e: [[c / (R * b), T`Has supuesto $a=c$, sin que cambie con $T$.`], [(-(c - dd) + sqrt((c - dd) ** 2 + 4 * Q * dd * Tc)) / (2 * Q), T`Signo de $c-d$ cambiado en la fórmula de segundo grado.`]] }),
          S('aB', 'Lo pegajosas que son ahí', 'a(T_B)', UA, aB, { f: T`a(T_B)=RT_Bb`, p: 'Es la propia condición de Boyle. Sirve de control de la raíz.', i: T`Compruébalo con $c+d\left(\frac{T_c}{T_B}-1\right)$.`, d: '¿Cuánto tirón queda a esa temperatura?', l: 'En el empate, el tirón vale lo mismo que el estorbo.', w: 'Es la prueba del algodón. Si las dos formas no coinciden, la raíz está mal y te ahorras el resto.',
            x: [[T`a(T_B)=\frac{RT_B}{b}`, 'El estorbo es RTb: multiplica'], [T`a(T_B)=c+d\left(\frac{T_B}{T_c}-1\right)`, 'El cociente va al revés: al calentar, el tirón baja']], e: [[c, 'Ese es el valor en el punto crítico.'], [c + dd * (TB / Tc - 1), 'Has invertido el cociente de temperaturas.']] }),
          S('D', 'Cómo crece el pellizco en proporción a la temperatura', T`D`, UB, DD, { tol: 0.03, f: T`D=\frac{c-d}{RT_B}+\frac{2dT_c}{RT_B^2}`, p: T`$D=T\frac{dB'}{dT}$ con $B'=b-\frac{c-d}{RT}-\frac{dT_c}{RT^2}$.`, i: 'El término con el cuadrado baja un 2.', d: 'Justo aquí parece ideal. ¿Y un grado más arriba?', l: 'Cuánto cambia el pellizco si subes la temperatura en proporción.', w: 'El contador mira cuánto vale el pellizco: cero. La válvula mira cuánto cambia, y eso no es cero.',
            x: [[T`D=\frac{c-d}{RT_B}+\frac{dT_c}{RT_B^2}`, 'Falta el 2: ahí tendrías b, no su cambio'], [T`D=-\frac{c-d}{RT_B}-\frac{2dT_c}{RT_B^2}`, 'Al calentar el tirón se afloja: positivo']], e: [[b, T`Has olvidado el 2 al derivar $\frac1{T^2}$.`], [-DD, 'Signo cambiado.']] }),
          S('mu', 'Los grados que baja por cada bar', T`\mu_{JK}`, 'K/bar', mu, { tol: 0.03, f: T`\mu_{JK}=\frac{D}{c_p}`, p: T`$\mu_{JK}=\frac1{c_p}\left(T\frac{dB'}{dT}-B'\right)$ y en Boyle $B'=0$.`, i: 'Un bar, cien mil pascales.', d: 'Entonces, ¿la válvula lo nota?', l: 'El cambio del pellizco, partido por lo que cuesta calentar.', w: 'Es el final del engaño: volumen de gas ideal, sí; temperatura constante en la válvula, no.',
            x: [[T`\mu_{JK}=0`, 'En Boyle B′ es cero, pero su derivada no'], [T`\mu_{JK}=\frac{D-b}{c_p}`, 'En Boyle B′ vale cero, no b']], e: [[(DD - b) / cp * 1e5, T`Has restado $b$ en vez de $B'=0$.`], [mu * 10, 'Eso es por megapascal.']] }),
        ],
        cierre: T`A ${n(TB)} K el volumen es el de un gas ideal y la válvula lo enfría ${n(mu, 3)} K por bar. Boyle e inversión no son la misma temperatura.`,
      };
    },
  },
  {
    id: 'dieterici-numerico', concepto: ['critico', 'ecuaciones', 'inversion'], titulo: 'El gas que frena los golpes', nivel: 2, origen: 'Colección V, problema 16 (números propios)',
    receta: 'Constantes del modelo a partir del punto crítico', reconoce: T`Una exponencial en la ecuación: toma logaritmos antes de derivar.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : N2, { R, Tc, pc } = s, b = R * Tc * exp(-2) / pc, a = 4 * R * Tc * b, t = r ? red(Tc * entre(r, 1.5, 3, 0.1)) : 300, v = r ? c2(b * entre(r, 6, 20, 1)) : 0.02;
      const TB = a / (R * b), Ti = 2 * TB, x = a / (R * t * v), p = R * t / (v - b) * exp(-x);
      return {
        enunciado: T`El ${s.nombre} sigue la ecuación de Dieterici, $p=\frac{RT}{v-b}e^{-a/(RTv)}$. Con $T_c=${nt(Tc)}$ K, $p_c=${nt(pc / 1e5)}$ bar y $R=${nt(R)}$ J/(kg K), calcula $b$, $a$, la temperatura de Boyle, la máxima de inversión y la presión a ${n(t)} K y $v=${nt(v)}$ m³/kg.`,
        historia: 'Un gas denso golpea la pared con menos ganas de lo normal: parte de las moléculas se quedan por el camino, sujetas por las demás. Hay que tarar el manómetro que lo vigila.',
        datos: [X('T_c', Tc, 'K', 'Temperatura crítica', 'botella', etiq), X('p_c', pc / 1e5, 'bar', 'Presión crítica', 'botella', etiq), XR(R), X('T', t, 'K', 'Temperatura del depósito', 'termometro', 'la vaina del depósito'), X('v', v, UB, 'Sitio por kilo', 'placa', 'la placa de carga')],
        sobran: [Xpared(11), Xcp(s.cp)],
        desenlace: { mando: 'El tornillo de tarado del manómetro', corto: 'La aguja tropieza con el tope y vibra.', largo: 'La aguja apenas se despega del cero.', bien: 'La aguja se queda en mitad del verde.' },
        pasos: [
          S('b', 'Lo que abultan', 'b', UB, b, { f: T`b=\frac{RT_c}{e^2p_c}`, p: T`De $p_c=\frac{RT_c}be^{-2}$.`, i: T`$e^2=7{,}389$.`, d: '¿Cuánto sitio se comen?', l: 'El volumen ideal en el crítico, partido por siete y pico.', w: 'Mismo juego que en van der Waals, con un 7,39 donde había un 8. Los dos modelos discuten poco sobre el tamaño.',
            x: [[T`b=\frac{RT_c}{8p_c}`, 'Ese 8 es de van der Waals'], [T`b=\frac{RT_ce^2}{p_c}`, 'La exponencial divide']], e: [[R * Tc / (8 * pc), 'Has usado el factor de van der Waals.'], [R * Tc / pc / exp(1), T`Es $e^2$, no $e$.`]] }),
          S('a', 'Lo pegajosas que son', 'a', UA, a, { f: T`a=4RT_cb`, p: T`De $T_c=\frac{a}{4Rb}$.`, i: 'Un 4, no 27/8.', d: '¿Y cuánto se sujetan entre ellas?', l: 'Cuatro veces lo que valdría el estorbo en el punto crítico.', w: 'Con el tamaño en la mano, la temperatura crítica da el tirón directamente.',
            x: [[T`a=\frac{27}{8}RT_cb`, 'Ese factor es de van der Waals'], [T`a=\frac{RT_cb}{4}`, 'El 4 multiplica']], e: [[27 / 8 * R * Tc * b, 'Has usado el factor de van der Waals.'], [a / 16, 'El 4 multiplica, no divide.']] }),
          S('TB', 'La temperatura del empate', 'T_B', 'K', TB, { f: T`T_B=\frac{a}{Rb}`, p: T`$B=RTb-a$, igual que van der Waals. Vale $4T_c$.`, i: 'Cuatro veces la crítica.', d: '¿Dónde se tapan el estorbo y el freno?', l: 'Tirón entre tamaño.', w: 'Con el gas muy diluido la exponencial es casi una resta, y vuelves a la cuenta de siempre.',
            x: [[T`T_B=\frac{2a}{Rb}`, 'Esa es la frontera de la válvula'], [T`T_B=\frac{a}{4Rb}`, 'Esa es la crítica']], e: [[27 / 8 * Tc, 'Ese es el resultado de van der Waals.'], [Tc, 'Esa es la crítica.']] }),
          S('Ti', 'La frontera de la válvula', T`T_{i,\max}`, 'K', Ti, { f: T`T_{i,\max}=2T_B`, p: T`$T_i=\frac{2a}{Rb}\left(1-\frac bv\right)$ con $v\to\infty$.`, i: 'Ocho veces la crítica.', d: '¿Hasta qué temperatura una válvula lo enfriaría?', l: 'El doble del empate.', w: 'El tirón se rinde igual de deprisa que en van der Waals, así que la relación entre las dos temperaturas es la misma.',
            x: [[T`T_{i,\max}=\sqrt3\,T_B`, 'Ese factor es de Berthelot'], [T`T_{i,\max}=\frac{T_B}{2}`, 'La de inversión siempre queda por encima']], e: [[sqrt(3) * TB, 'Ese factor es de Berthelot.'], [27 / 4 * Tc, 'Ese es el de van der Waals.']] }),
          S('p', 'Lo que marca el manómetro', 'p', 'bar', p / 1e5, { f: T`p=\frac{RT}{v-b}\,e^{-a/(RTv)}`, p: 'La ecuación de estado, con los dos números recién hallados.', i: 'Calcula primero el exponente: es un número pequeño sin unidades.', d: 'De cada cien golpes, ¿cuántos llegan enteros?', l: 'Lo que empujarían en el sitio libre, por la parte que llega.', w: 'Con un exponente de 0,1 llegan 90 de cada 100. En vez de restar una presión, se multiplica por esa parte.',
            x: [[T`p=\frac{RT}{v-b}\,e^{a/(RTv)}`, 'El tirón frena: exponente negativo'], [T`p=\frac{RT}{v-b}-e^{-a/(RTv)}`, 'La exponencial multiplica, no resta']], e: [[R * t / (v - b) / 1e5, 'Te has dejado el freno.'], [R * t / (v - b) * exp(x) / 1e5, 'Signo del exponente.']] }),
        ],
        cierre: T`Marca ${n(p / 1e5, 3)} bar; llega el ${n(100 * exp(-x), 3)} % de los golpes. Empate a $4T_c$ y frontera a $8T_c$, en vez de los 3,375 y 6,75 de van der Waals.`,
      };
    },
  },
  {
    id: 'amagat-minimo', concepto: ['amagat', 'boyle', 'virial-p'], titulo: 'El fondo del cojín', nivel: 3, origen: 'Tema 8, lugar de los mínimos en el diagrama de Amagat (cálculo propio)',
    receta: 'Diagrama de Amagat', reconoce: T`Preguntan por el mínimo de $pv$ o por la «segunda temperatura característica».`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : N2, { R } = s, { a, b } = vdw(s), TB = a / (R * b), t = r ? red(TB * entre(r, 0.82, 0.92, 0.01)) : 380;
      const q = R * t, B = b - a / q, C = a * (2 * q * b - a) / q ** 3, pm = -B / (2 * C), v = b / (1 - sqrt(t / TB)), p = q / (v - b) - a / v ** 2;
      return {
        enunciado: T`Para ${s.nombre} de van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$ J/(kg K)) a ${n(t)} K, calcula la temperatura de Boyle, $B'$ y $C'$, la presión a la que $pv$ es mínimo según el desarrollo en $p$ hasta segundo orden, el volumen exacto del mínimo y la presión exacta.`,
        historia: 'Un compresor aprieta un gas que primero cede y luego se planta. En el punto en que deja de ceder se ahorra más energía por kilo guardado, y ahí quieren parar el émbolo.',
        datos: [Xa(a), Xb(b), XR(R), X('T', t, 'K', 'Temperatura del cilindro', 'termometro', 'la camisa del cilindro')],
        sobran: [X('D', 80, 'mm', 'Diámetro del émbolo', 'regla', 'la cabeza del émbolo'), Xcp(s.cp)],
        desenlace: { mando: 'El tope del émbolo', corto: 'El émbolo para pronto y el gas aún cede: queda sitio sin usar.', largo: 'El gas ya empuja de vuelta, el vástago vibra y el motor protesta.', bien: 'El émbolo llega, se queda quieto y el motor baja de tono.' },
        pasos: [
          S('TB', 'La temperatura del empate', 'T_B', 'K', TB, { f: T`T_B=\frac{a}{Rb}`, p: T`$B'=0$.`, i: 'Tiene que quedar por encima de la del cilindro.', d: '¿Este gas va a ceder al principio o no?', l: 'Tirón entre tamaño.', w: 'Si el cilindro estuviera más caliente que esto, no habría fondo que buscar. Mejor saberlo antes.',
            x: [[T`T_B=\frac{a}{2Rb}`, 'Esa es la de Amagat'], [T`T_B=\frac{2a}{Rb}`, 'Esa es la de inversión']], e: [[TB / 2, 'Esa es la de Amagat.'], [2 * TB, 'Esa es la de inversión.']] }),
          S('B', 'El retoque que hunde', "B'", UB, B, { tol: 0.03, f: T`B'=b-\frac{a}{RT}`, p: T`$B'=\frac{RTb-a}{RT}$.`, i: 'Negativo y pequeño: guarda cifras.', d: '¿Con qué ganas cede al empezar?', l: 'Tamaño menos tirón.', w: 'Es la bajada inicial de la curva. Cerca del empate es casi plana, y por eso el fondo queda cerca del eje.',
            x: [[T`B'=RTb-a`, 'Eso es B, sin dividir'], [T`B'=b+\frac{a}{RT}`, 'El tirón resta']], e: [[-B, 'Signo cambiado.'], [B * q, T`Eso es $B$, no $B'$.`]] }),
          S('C', 'El retoque que levanta', "C'", 'cm³/(kg MPa)', C * 1e12, { tol: 0.01, f: T`C'=\frac{a(2RTb-a)}{(RT)^3}`, p: T`$RT\,C-B^2=R^2T^2b^2-(RTb-a)^2$.`, i: T`Positivo por encima de media temperatura de Boyle. Del SI a cm³/(kg MPa) se multiplica por $10^{12}$.`, d: '¿Qué la hace volver a subir?', l: 'Lo que dobla la curva hacia arriba según aprietas.', w: 'Sin este, la bajada no acabaría nunca. Es el estorbo asomando.',
            x: [[T`C'=\frac{b^2}{RT}`, 'Falta la propina: −B²'], [T`C'=\frac{a(RTb-a)}{(RT)^3}`, 'Falta el 2 del producto cruzado']], e: [[b * b / q * 1e12, T`Has olvidado el $-B^2$.`], [a * (q * b - a) / q ** 3 * 1e12, 'Falta el 2.']] }),
          S('pm', 'Presión del fondo, a ojo', T`p_{\min}`, 'bar', pm / 1e5, { tol: 0.06, f: T`p_{\min}=-\frac{B'}{2C'}`, p: T`$\frac{d(pv)}{dp}=B'+2C'p=0$.`, i: 'Una parábola: el vértice.', d: '¿A qué presión deja de ceder?', l: 'La bajada, partida por el doble de lo que la curva.', w: 'Con dos retoques la curva es una parábola y su fondo se encuentra en una línea. Sirve de estimación.',
            x: [[T`p_{\min}=-\frac{B'}{C'}`, 'Ahí pv vuelve al valor ideal: el fondo está a mitad'], [T`p_{\min}=\frac{B'}{2C'}`, 'Saldría negativa']], e: [[2 * pm / 1e5, 'Has olvidado el 2.'], [-pm / 1e5, 'Una presión negativa no puede ser.']] }),
          S('v', 'El volumen del fondo, sin aproximar', 'v', UB, v, { tol: 0.05, f: T`v=\frac{b}{1-\sqrt{T/T_B}}`, p: T`Con $x=\frac1v$: $\frac{RTb}{(1-bx)^2}=a$.`, i: 'La raíz sale cerca de 1: guarda cinco cifras.', d: '¿Y dónde está de verdad?', l: 'El tamaño, partido por lo que falta para el empate.', w: 'Al 81 % del empate la raíz es 0,9 y el fondo está a diez veces el tamaño. Cuanto más cerca, más diluido.',
            x: [[T`v=\frac{b}{1-T/T_B}`, 'Falta la raíz'], [T`v=b\left(1-\sqrt{T/T_B}\right)`, 'Saldría menor que b']], e: [[b / (1 - t / TB), 'Falta la raíz.'], [b / sqrt(t / TB), T`Falta el $1-$ del denominador.`]] }),
          S('p', 'La presión del fondo, sin aproximar', 'p', 'bar', p / 1e5, { tol: 0.05, f: T`p=\frac{RT}{v-b}-\frac{a}{v^2}`, p: 'La ecuación de estado en ese volumen.', i: 'Parecida a la estimada.', d: '¿Se parecen las dos?', l: 'Empuje menos tirón, en el fondo.', w: 'Cerca del empate coinciden casi del todo. Lejos se separan: ese es el aviso de que la parábola ya no vale.',
            x: [[T`p=\frac{RT}{v-b}`, 'Falta el tirón'], [T`p=\frac{RT}{v-b}+\frac{a}{v^2}`, 'El tirón resta']], e: [[(q / (v - b) + a / v ** 2) / 1e5, 'Has sumado el tirón.'], [q / (v - b) / 1e5, 'Falta el tirón.']] }),
        ],
        cierre: T`Estimado ${n(pm / 1e5, 3)} bar y exacto ${n(p / 1e5, 3)}. Al acercarte a ${n(TB)} K los dos se van a cero: el fondo desaparece.`,
      };
    },
  },
  {
    id: 'maxwell-numerico', concepto: ['maxwell', 'desviacion'], titulo: 'La raya que corta la onda', nivel: 3, origen: 'Tema 8, regla de Maxwell (cálculo propio)',
    receta: 'Regla de Maxwell', reconoce: T`Dan $v_L$, $v_V$ y una ecuación cúbica por debajo de $T_c$.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : CO2, { R, Tc } = s, { a, b } = vdw(s), TcM = 8 * a / (27 * R * b), t = c4(TcM * (r ? entre(r, 0.84, 0.96, 0.01) : 0.9)), M = maxwell(t / TcM);
      const vL = c4(M.L * 3 * b), vV = c4(M.V * 3 * b), q = R * t, L = ln((vV - b) / (vL - b)), ps = q / (vV - b) - a / vV ** 2, A1 = ps * (vV - vL), A2 = q * L + a * (1 / vV - 1 / vL), l = q * L;
      return {
        enunciado: T`Con la ecuación de van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$ J/(kg K)), el líquido y el vapor de ${s.nombre} en equilibrio a ${n(t)} K tienen $v_L=${nt(vL)}$ y $v_V=${nt(vV)}$ m³/kg. Calcula la presión de saturación, comprueba la regla de las áreas y halla el calor de vaporización del modelo.`,
        historia: 'En un cilindro de cristal conviven líquido y vapor, y la aguja no se mueve aunque empujes. La ecuación dibuja ahí una onda que nadie ha visto nunca; hay que poner la raya en su sitio.',
        datos: [X('T', t, 'K', 'Temperatura del cilindro', 'termometro', 'el baño del cilindro'), X('v_L', vL, UB, 'Volumen de un kilo de líquido', 'regla', 'la marca de la última burbuja'), X('v_V', vV, UB, 'Volumen de un kilo de vapor', 'regla', 'la marca de la primera gota'), Xa(a), Xb(b), XR(R)],
        sobran: [Xpa(100), Xcp(s.cp)],
        desenlace: { mando: 'Las pesas sobre el émbolo', corto: 'El émbolo sube solo: el líquido hierve hasta desaparecer.', largo: 'El émbolo se hunde: todo el vapor se hace líquido.', bien: 'El émbolo flota quieto y la raya entre líquido y vapor no se mueve.' },
        pasos: [
          S('ps', 'La presión a la que conviven', T`p_{sat}`, 'bar', ps / 1e5, { tol: 0.03, f: T`p_{sat}=\frac{RT}{v_V-b}-\frac{a}{v_V^2}`, p: 'El vapor saturado está en la isoterma.', i: 'Usa el volumen del vapor: con el del líquido el error se multiplica.', d: '¿Qué peso aguanta el émbolo sin subir ni bajar?', l: 'La ecuación del gas, leída en el extremo del vapor.', w: 'Los dos extremos de la raya están en la curva. El del vapor da menos guerra: ahí un error en la cuarta cifra casi no se nota.',
            x: [[T`p_{sat}=\frac{RT}{v_V}`, 'Tan cerca del líquido el gas no es ideal'], [T`p_{sat}=\frac{RT}{v_V-v_L}`, 'Lo que se resta es b']], e: [[q / vV / 1e5, 'Esa es la ideal.'], [q / (vV - b) / 1e5, 'Falta el tirón.']] }),
          S('A1', 'El rectángulo bajo la raya', 'A_1', 'kJ/kg', A1 / 1000, { tol: 0.03, f: T`A_1=p_{sat}(v_V-v_L)`, p: 'Trabajo a presión constante.', i: 'Pascales por metros cúbicos.', d: '¿Cuánto trabajo da el paso de líquido a vapor?', l: 'Alto por ancho.', w: 'Es el camino que sigue el gas de verdad: aguja quieta, émbolo subiendo.',
            x: [[T`A_1=p_{sat}\,v_V`, 'La base es la diferencia de volúmenes'], [T`A_1=p_{sat}(v_V+v_L)`, 'Se restan']], e: [[ps * vV / 1000, T`Te has dejado $v_L$.`], [ps * (vV + vL) / 1000, 'Has sumado los volúmenes.']] }),
          S('A2', 'El área bajo la onda', 'A_2', 'kJ/kg', A2 / 1000, { tol: 0.05, f: T`A_2=RT\ln\frac{v_V-b}{v_L-b}+a\left(\frac1{v_V}-\frac1{v_L}\right)`, p: T`$\int p\,dv$ de van der Waals a $T$ constante.`, i: 'El término con a es negativo y grande. Guarda cinco cifras.', d: 'Y por el camino ondulado, ¿sale lo mismo?', l: 'Lo que empuja el sitio libre, menos el tirón.', w: 'Este camino no existe en la realidad, pero la cuenta sí. Si la raya está bien puesta, los dos números coinciden.',
            x: [[T`A_2=RT\ln\frac{v_V}{v_L}`, 'Eso es un gas ideal'], [T`A_2=RT\ln\frac{v_V-b}{v_L-b}-a\left(\frac1{v_V}-\frac1{v_L}\right)`, 'Signo: el tirón resta']], e: [[q * ln(vV / vL) / 1000, 'Has usado el gas ideal.'], [l / 1000, 'Te has dejado el término del tirón.']] }),
          S('l', 'Lo que cuesta hervir un kilo', T`l`, 'kJ/kg', l / 1000, { tol: 0.03, f: T`l=RT\ln\frac{v_V-b}{v_L-b}`, p: T`$l=T(s_V-s_L)$ y $\left(\frac{\partial s}{\partial v}\right)_T=\frac R{v-b}$.`, i: T`Es $T$ por el salto de entropía.`, d: '¿Cuánto calor pide el cambio?', l: 'Temperatura por lo que gana en sitio libre.', w: 'Ya lo tenías calculado a medias en el paso anterior. El calor paga separar las moléculas y empujar el émbolo.',
            x: [[T`l=p_{sat}(v_V-v_L)`, 'Eso solo es empujar el émbolo: falta separarlas'], [T`l=RT\ln\frac{v_V}{v_L}`, 'Cuenta el sitio libre: resta b']], e: [[A1 / 1000, 'Eso es solo el trabajo.'], [q * ln(vV / vL) / 1000, 'Has olvidado restar b.']] }),
        ],
        cierre: T`Áreas: ${n(A1 / 1000)} y ${n(A2 / 1000)} kJ/kg. La raya va a ${n(ps / 1e5, 3)} bar. Hervir cuesta ${n(l / 1000, 3)} kJ/kg y solo ${n(A1 / 1000, 3)} se ven en el émbolo; el resto es separar moléculas.`,
      };
    },
  },
  {
    id: 'curva-inversion-numerica', concepto: ['curva-inversion', 'inversion'], titulo: 'Las dos fronteras de una nevera', nivel: 3, origen: 'Tema 8, curva de inversión de van der Waals (cálculo propio)',
    receta: 'Curva de inversión en variables reducidas', reconoce: T`Dan una presión y piden entre qué temperaturas enfría la válvula.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : N2, { Tc, pc } = s, p = r ? red(pc / 1e5 * entre(r, 1, 7, 0.25)) * 1e5 : 100e5;
      const pr = p / pc, z = sqrt(81 - 9 * pr), vA = (9 + z) / pr, vB = (9 - z) / pr, f = v => 0.75 * (3 - 1 / v) ** 2 * Tc, TA = f(vA), TD = f(vB);
      return {
        enunciado: T`Sobre la curva de inversión de van der Waals, $p_r=\frac{9(2v_r-1)}{v_r^2}$ y $T_r=\frac34\left(3-\frac1{v_r}\right)^2$. Para ${s.nombre} ($T_c=${nt(Tc)}$ K, $p_c=${nt(pc / 1e5)}$ bar) a ${n(p / 1e5)} bar, halla las dos temperaturas de inversión.`,
        historia: 'Una planta quiere licuar gas con una válvula y puede preenfriarlo a lo que haga falta. Hay una franja de temperaturas en la que funciona, y fuera de ella la válvula trabaja al revés.',
        datos: [X('p', p / 1e5, 'bar', 'Presión de entrada a la válvula', 'manometro', 'el tubo de entrada'), X('T_c', Tc, 'K', 'Temperatura crítica del gas', 'botella', etiq), X('p_c', pc / 1e5, 'bar', 'Presión crítica del gas', 'botella', etiq)],
        sobran: [Xamb(293), Xcp(s.cp)],
        desenlace: { mando: 'Los dos topes del termostato de entrada', corto: 'Con el tope de abajo mal puesto, la válvula arranca templando el gas en vez de enfriarlo.', largo: 'Con el tope de arriba mal puesto, el tubo de salida quema.', bien: 'En toda la franja el tubo se escarcha, y al salirse de ella deja de hacerlo.' },
        pasos: [
          S('pr', 'La presión, con la vara del gas', 'p_r', '-', pr, { tol: 0.01, f: T`p_r=\frac{p}{p_c}`, p: 'Definición.', i: 'Si pasa de 9, no hay nada que hacer.', d: '¿Hay demasiada presión para que esto funcione?', l: 'Cuántas presiones críticas son.', w: 'La nariz acaba en 9. Con esto ya sabes si merece la pena seguir.',
            x: [[T`p_r=\frac{p_c}{p}`, 'Al revés'], [T`p_r=\frac{p}{9p_c}`, 'El 9 es la punta, no la vara']], e: [[1 / pr, 'Has dividido al revés.'], [pr / 9, 'No hay que dividir entre 9.']] }),
          S('vA', 'El volumen de la frontera caliente', 'v_{r,A}', '-', vA, { f: T`v_{r,A}=\frac{9+\sqrt{81-9p_r}}{p_r}`, p: T`De $p_rv_r^2-18v_r+9=0$.`, i: 'El gas caliente ocupa más: signo +.', d: 'A una presión hay dos volúmenes. ¿Cuál es el del gas caliente?', l: 'La solución grande de la de segundo grado.', w: 'La nariz se corta dos veces con una recta de presión. Arriba el gas va suelto; abajo, casi líquido.',
            x: [[T`v_{r,A}=\frac{18+\sqrt{81-9p_r}}{p_r}`, 'Falta dividir el 18 entre 2'], [T`v_{r,A}=\frac{9+\sqrt{81-36p_r}}{p_r}`, 'Con la mitad del coeficiente dentro va 9p_r']], e: [[vB, 'Esa es la solución pequeña, la fría.'], [vA / 2, 'Has dividido entre 2 de más.']] }),
          S('TA', 'La frontera de arriba', 'T_A', 'K', TA, { f: T`T_A=\frac34\left(3-\frac1{v_{r,A}}\right)^2T_c`, p: 'La temperatura del punto de la curva con ese volumen.', i: 'Por debajo de 6,75 veces la crítica.', d: '¿Por encima de qué temperatura ya no enfría?', l: 'Más sitio, más alta la frontera.', w: 'Con el gas muy suelto el paréntesis vale 3 y sale el máximo, 6,75. La presión le va quitando.',
            x: [[T`T_A=\frac34\left(3+\frac1{v_{r,A}}\right)^2T_c`, 'El tamaño baja la frontera: resta'], [T`T_A=\frac34\left(3-\frac1{v_{r,A}}\right)T_c`, 'Falta el cuadrado']], e: [[6.75 * Tc, 'Esa es a presión cero.'], [0.75 * (3 - 1 / vA) * Tc, 'Falta el cuadrado.']] }),
          S('vB', 'El volumen de la frontera fría', 'v_{r,B}', '-', vB, { tol: 0.03, f: T`v_{r,B}=\frac{9-\sqrt{81-9p_r}}{p_r}`, p: 'La otra raíz de la misma ecuación.', i: T`El producto de las dos es $\frac9{p_r}$.`, d: '¿Y la otra solución, qué es?', l: 'La solución pequeña: gas casi líquido.', w: 'Ahí las moléculas van pegadas. Sacarlas de ese apretón alivia el estorbo, y la válvula vuelve a calentar.',
            x: [[T`v_{r,B}=\frac{\sqrt{81-9p_r}-9}{p_r}`, 'Saldría negativo'], [T`v_{r,B}=\frac{9-\sqrt{81+9p_r}}{p_r}`, 'Dentro de la raíz resta']], e: [[vA, 'Esa es la otra.'], [vB / 2, 'Has dividido entre 2 de más.']] }),
          S('TD', 'La frontera de abajo', 'T_B', 'K', TD, { tol: 0.03, f: T`T_B=\frac34\left(3-\frac1{v_{r,B}}\right)^2T_c`, p: 'La misma expresión con el volumen pequeño.', i: T`Cerca o por debajo de la crítica si la presión no es muy alta. Ojo, esta $T_B$ no es la de Boyle.`, d: '¿Y por debajo de cuál tampoco funciona?', l: 'La misma cuenta, con el gas apretado.', w: 'Ya tienes la franja entera. Fuera de ella, gastas compresor para calentar.',
            x: [[T`T_B=\frac34\left(3-v_{r,B}\right)^2T_c`, 'Va el inverso del volumen'], [T`T_B=\frac34\left(3+\frac1{v_{r,B}}\right)^2T_c`, 'Resta, no suma']], e: [[TA, 'Esa es la de arriba.'], [0.75 * (3 - 1 / vB) * Tc, 'Falta el cuadrado.']] }),
        ],
        cierre: T`A ${n(p / 1e5)} bar la válvula enfría entre ${n(TD, 3)} y ${n(TA, 3)} K. Con más presión la franja se estrecha, y en $9p_c=${nt(9 * pc / 1e5, 3)}$ bar se cierra en un punto.`,
      };
    },
  },
  {
    id: 'jk-desde-z', concepto: ['jk-z', 'compresibilidad'], titulo: 'Tres lecturas de Z', nivel: 2, origen: 'Colección V, problema 19 (números propios)',
    receta: 'Joule-Kelvin a partir de Z', reconoce: T`Dan $Z(T,p)$ o una tabla de $Z$, sin ecuación de estado.`,
    gen(r) {
      const s = r ? elige(r, FRIOS) : N2, { R, cp } = s, { a, b } = vdw(s), t = r ? entre(r, 280, 340, 10) : 300, p = (r ? entre(r, 25, 60, 5) : 50) * 1e5, dp = (r ? entre(r, 5, 15, 1) : 10) * 1e5;
      const Zf = x => { const q = R * x, B = b - a / q, C = a * (2 * q * b - a) / q ** 3; return +(1 + (B * p + C * p * p) / q).toFixed(4); }, Z1 = Zf(t - 20), Z = Zf(t), Z2 = Zf(t + 20);
      const Zt = (Z2 - Z1) / 40, mu = R * t * t * Zt / (p * cp), dT = -mu * dp, v = Z * R * t / p, al = 1 / t + Zt / Z;
      return {
        enunciado: T`A ${n(p / 1e5)} bar, el factor de compresibilidad del ${s.nombre} vale ${n(Z1)} a ${n(t - 20)} K, ${n(Z)} a ${n(t)} K y ${n(Z2)} a ${n(t + 20)} K. Con $R=${nt(R)}$ y $c_p=${nt(cp)}$ J/(kg K), estima $\left(\frac{\partial Z}{\partial T}\right)_p$ a ${n(t)} K, $\mu_{JK}$, el cambio de temperatura si la presión cae ${n(dp / 1e5)} bar, el volumen específico y $\alpha$.`,
        historia: 'De un gas solo se conservan tres lecturas de laboratorio apuntadas a lápiz. Antes de abrir la válvula quieres saber si el tubo se va a helar.',
        datos: [X('Z_1', Z1, '-', 'Factor Z veinte grados por debajo', 'placa', 'la primera línea a lápiz'), X('Z', Z, '-', 'Factor Z a la temperatura de trabajo', 'placa', 'la segunda línea a lápiz'), X('Z_2', Z2, '-', 'Factor Z veinte grados por encima', 'placa', 'la tercera línea a lápiz'), X('T', t, 'K', 'Temperatura de entrada', 'termometro', 'el tubo de entrada'), X('p', p / 1e5, 'bar', 'Presión de entrada', 'manometro', 'el tubo de entrada'), X(T`\Delta p`, dp / 1e5, 'bar', 'Caída de presión en la válvula', 'manometro', 'las dos tomas de la válvula'), XR(R), Xcp(cp)],
        sobran: [Xpa(101), X('d', 15, 'mm', 'Diámetro del tubo', 'regla', 'la boca del tubo')],
        desenlace: { mando: 'La apertura de la válvula', corto: 'El tubo apenas se templa y no baja hasta la temperatura pedida.', largo: 'El tubo se hiela de más y la válvula se atasca.', bien: 'El termómetro baja lo que habías dicho y ahí se queda.' },
        pasos: [
          S('Zt', 'Cuánto cambia Z por grado', T`Z'`, '1/K', Zt, { tol: 0.03, f: T`Z'=\frac{Z_2-Z_1}{40}`, p: 'Diferencia centrada: la pendiente entre los dos puntos que rodean al tuyo.', i: '40 kelvin entre las dos lecturas de fuera.', d: '¿El gas se vuelve más o menos ideal al calentarlo?', l: 'Lo que sube Z, entre los grados que has subido.', w: 'El valor de Z no dice nada del frío. La pendiente sí, y para eso hacen falta dos lecturas.',
            x: [[T`Z'=\frac{Z_2-Z_1}{20}`, 'Entre las dos hay 40 grados'], [T`Z'=\frac{Z}{T}`, 'Eso no es una pendiente']], e: [[2 * Zt, 'Entre las dos lecturas hay 40 grados, no 20.'], [Z / t, 'Has dividido el valor, no el cambio.']] }),
          S('mu', 'Los grados que baja por cada bar', T`\mu_{JK}`, 'K/bar', mu * 1e5, { tol: 0.03, f: T`\mu_{JK}=\frac{RT^2}{p\,c_p}Z'`, p: T`Con $v=\frac{ZRT}p$, la parte ideal se cancela.`, i: 'La temperatura al cuadrado. Pascales dentro, bar fuera.', d: '¿Eso enfría o calienta?', l: 'La pendiente de Z, con un factor que solo pone unidades.', w: 'Todo lo positivo del factor no cambia el signo. Si Z sube al calentar, enfría: se decide antes de la calculadora.',
            x: [[T`\mu_{JK}=\frac{RT}{p\,c_p}Z'`, 'Falta una T: mira las unidades'], [T`\mu_{JK}=\frac{RT^2}{p\,c_p}Z`, 'Va la pendiente, no el valor']], e: [[mu * 1e6, 'Eso es por megapascal.'], [mu / t * 1e5, 'Falta una temperatura.']] }),
          S('dT', 'Lo que cambia la temperatura en la válvula', T`\Delta T`, 'K', dT, { tol: 0.04, f: T`\Delta T=-\mu_{JK}\,\Delta p`, p: T`$\Delta T\simeq\mu_{JK}(p_2-p_1)$ y la presión baja.`, i: 'Vale porque la caída es pequeña.', d: '¿Se hiela o solo se templa?', l: 'Grados por bar, por los bares perdidos.', w: 'Para diez bar el ritmo casi no cambia. Para cien habría que ir a trozos.',
            x: [[T`\Delta T=\mu_{JK}\,\Delta p`, 'La presión baja: signo menos'], [T`\Delta T=-\frac{\Delta p}{\mu_{JK}}`, 'Grados por bar, por bares']], e: [[-dT, 'Signo: la presión cae.'], [dT * p / dp, 'Has usado toda la presión, no la caída.']] }),
          S('v', 'Lo que ocupa un kilo', 'v', UB, v, { tol: 0.01, f: T`v=\frac{ZRT}{p}`, p: 'Definición de Z.', i: 'Pascales.', d: '¿Y cuánto sitio ocupa ahora?', l: 'El volumen ideal, corregido por Z.', w: 'Con Z a mano no hace falta ecuación de estado: esto es lo que la sustituye.',
            x: [[T`v=\frac{RT}{Zp}`, 'Z multiplica al volumen ideal'], [T`v=\frac{ZR}{pT}`, 'La temperatura va arriba']], e: [[R * t / p, 'Te has dejado Z.'], [R * t / (Z * p), 'Has dividido entre Z.']] }),
          S('al', 'Lo que se hincha por grado', T`\alpha`, '1/K', al, { tol: 0.015, f: T`\alpha=\frac1T+\frac{Z'}{Z}`, p: T`Derivada logarítmica de $v=\frac{ZRT}p$.`, i: 'Algo mayor que la de un gas ideal.', d: '¿Se hincha más que un gas ideal?', l: 'Lo de cualquier gas, más lo que pone Z.', w: 'Es la misma historia por otro lado: si se hincha de más, la válvula enfría. Las dos cuentas tienen que ir de acuerdo.',
            x: [[T`\alpha=\frac1T-\frac{Z'}{Z}`, 'Las dos cosas hinchan: suma'], [T`\alpha=\frac{Z'}{Z}`, 'Falta la parte ideal']], e: [[1 / t, 'Esa es la del gas ideal.'], [1 / t - Zt / Z, 'Signo del segundo término.']] }),
        ],
        cierre: T`$Z$ sube al calentar, así que enfría: ${n(-dT, 3)} K en ${n(dp / 1e5)} bar. Control: $\frac v{c_p}(T\alpha-1)=${nt(v / cp * (t * al - 1) * 1e5, 3)}$ K/bar, lo mismo.`,
      };
    },
  },
  {
    id: 'beattie-numerico', concepto: ['virial', 'virial-p', 'boyle', 'inversion-max'], titulo: 'Una ecuación de cinco letras', nivel: 3, origen: 'P2 enero 2020, problema 2 (nitrógeno; números propios)',
    receta: 'Coeficientes del virial', reconoce: T`La ecuación ya viene en potencias de $\frac1v$: se lee, no se desarrolla.`,
    gen(r) {
      const G = [['nitrógeno', 136.23, 0.05046, 4.2e4], ['aire', 131.84, 0.04611, 4.34e4], ['argón', 130.78, 0.03931, 5.99e4], ['oxígeno', 151.09, 0.04624, 4.8e4], ['hidrógeno', 20.012, 0.02096, 504], ['dióxido de carbono', 507.28, 0.10476, 6.6e5]], R = 8.314;
      const [nom, al, be, c] = r ? elige(r, G) : G[0], t = r ? entre(r, 280, 420, 5) : 300, p = r ? entre(r, 1000, 4000, 250) : 3000;
      const q = R * t, B = be * q - al - R * c / t ** 2, Bp = B / q, Z = 1 + Bp * p / q, TB = al / (be * R), Ti = 2 * TB;
      return {
        enunciado: T`El ${nom} sigue la ecuación de Beattie-Bridgeman, con segundo coeficiente $B=RT\beta-\alpha-\frac{Rc}{T^2}$. En unidades de kPa, m³ y kmol: $\alpha=${nt(al)}$, $\beta=${nt(be)}$, $c=${nt(c)}$ y $R=8{,}314$. Calcula $B$, $B'$ y $Z$ a ${n(t)} K y ${n(p)} kPa. Después, con $c=0$, estima las temperaturas de Boyle y de inversión máxima.`,
        historia: 'En la sala de compresores hay una ficha con cinco constantes que nadie se atreve a tocar. Tres sirven hoy, y con ellas hay que ajustar el contador y decir si la válvula enfría.',
        datos: [X(T`\alpha`, al, 'kPa m⁶/kmol²', 'Constante del tirón', 'botella', 'la ficha del gas'), X(T`\beta`, be, 'm³/kmol', 'Constante del tamaño', 'botella', 'la ficha del gas'), X('c', c, 'm³ K³/kmol', 'Corrección de baja temperatura', 'botella', 'la ficha del gas'), X('R', R, 'kJ/(kmol K)', 'Constante universal', 'botella', 'la ficha del gas'), X('T', t, 'K', 'Temperatura del gas', 'termometro', 'la salida del compresor'), X('p', p, 'kPa', 'Presión del gas', 'manometro', 'la salida del compresor')],
        sobran: [Xamb(294), X(T`\dot W`, 45, 'kW', 'Potencia del compresor', 'vatimetro', 'el cuadro eléctrico')],
        desenlace: { mando: 'El tope de temperatura del enfriador', corto: 'El tope salta mucho antes de tiempo y se pierde media jornada.', largo: 'Dejas pasar gas tan caliente que la válvula lo calienta más.', bien: 'Hasta el tope, escarcha; pasado el tope, el enfriador se desconecta solo.' },
        pasos: [
          S('B', 'El primer retoque', 'B', 'kPa m⁶/kmol²', B, { tol: 0.03, f: T`B=RT\beta-\alpha-\frac{Rc}{T^2}`, p: T`Son los tres productos con $\frac1{v^2}$ en $p$, que en $pv$ llevan $\frac1v$.`, i: 'Un término empuja y dos tiran.', d: '¿Quién manda cuando se cruzan dos moléculas?', l: 'Tamaño, menos tirón, menos un tirón extra cuando hace frío.', w: 'La ecuación asusta por larga, pero ya viene ordenada por pisos. Solo hay que leer el primero.',
            x: [[T`B=\beta-\alpha-\frac{Rc}{T^2}`, 'El tamaño va multiplicado por RT: mira las unidades'], [T`B=RT\beta+\alpha-\frac{Rc}{T^2}`, 'El tirón resta']], e: [[be * q - al, T`Te has dejado el término con $c$.`], [be * q + al - R * c / t ** 2, 'Has sumado el tirón.']] }),
          S('Bp', 'El mismo, en presiones', "B'", 'm³/kmol', Bp, { tol: 0.03, f: T`B'=\frac{B}{RT}`, p: 'Paso de un desarrollo al otro.', i: 'Un volumen: se compara con β.', d: '¿Y en el idioma del manómetro?', l: 'El retoque, partido por lo que vale pv ideal.', w: 'Es el sitio de más o de menos por kilomol. Compáralo con los 25 metros cúbicos que ocupa a presión ambiente: nada.',
            x: [[T`B'=\frac{B}{(RT)^2}`, 'Eso es ya para Z'], [T`B'=B\,RT`, 'Se divide']], e: [[B, T`Falta dividir entre $RT$.`], [Bp / q, 'Has dividido dos veces.']] }),
          S('Z', 'Cuánto corrige el contador', 'Z', '-', Z, { tol: 0.002, f: T`Z=1+\frac{B'p}{RT}`, p: 'Primer término del desarrollo en presión.', i: 'Muy cerca de 1: da cuatro decimales.', d: '¿Se nota a esta presión?', l: 'Uno, más un retoque proporcional a la presión.', w: 'Si el retoque es de milésimas, el contador puede quedarse como está. También eso hay que saber decirlo.',
            x: [[T`Z=1+B'p`, 'Falta dividir entre RT'], [T`Z=1+\frac{Bp}{RT}`, 'Con B sin prima hay que dividir dos veces']], e: [[1 + Bp * p, T`Falta el $RT$.`], [2 - Z, 'Signo cambiado en el retoque.']] }),
          S('TB', 'El empate, sin la corrección de frío', 'T_B', 'K', TB, { f: T`T_B=\frac{\alpha}{R\beta}`, p: T`$RT\beta-\alpha=0$.`, i: 'Igual que van der Waals con otras letras.', d: '¿A qué temperatura deja de hacer falta corregir?', l: 'Tirón entre tamaño.', w: 'Sin la corrección de frío quedan dos bandos y vuelve la cuenta de siempre. La ecuación larga era la corta con adornos.',
            x: [[T`T_B=\frac{\beta}{R\alpha}`, 'Fracción al revés'], [T`T_B=\frac{\alpha}{\beta}`, 'Falta R']], e: [[al / be, T`Falta la $R$.`], [2 * TB, 'Esa es la de inversión.']] }),
          S('Ti', 'Por encima, la válvula calienta', T`T_{i,\max}`, 'K', Ti, { f: T`T_{i,\max}=\frac{2\alpha}{R\beta}`, p: T`$T\frac{dB'}{dT}=B'$ con $B'=\beta-\frac\alpha{RT}$.`, i: 'El doble de la anterior.', d: '¿Hasta dónde se puede dejar entrar caliente?', l: 'El tirón cuenta dos veces.', w: 'Medido en laboratorio, el nitrógeno da 327 y 620 K. Con tres constantes y dos líneas te has quedado a un paso.',
            x: [[T`T_{i,\max}=\frac{\alpha}{R\beta}`, 'Esa es la de Boyle'], [T`T_{i,\max}=\frac{\sqrt3\,\alpha}{R\beta}`, 'La raíz de 3 es de Berthelot']], e: [[TB, 'Esa es la de Boyle.'], [sqrt(3) * TB, 'Ese factor es el de Berthelot.']] }),
        ],
        cierre: T`$Z=${nt(Z)}$ a ${n(p)} kPa. Empate a ${n(TB, 3)} K y frontera a ${n(Ti, 3)} K con $c=0$; la corrección de frío casi no pesa a esas temperaturas.`,
      };
    },
  },
  {
    id: 'coeficientes-vdw', concepto: ['memoria', 'joule-kelvin', 'compresibilidad'], titulo: 'Exprimir y calentar un gas denso', nivel: 3, origen: 'Tema 8, coeficientes térmicos de van der Waals (cálculo propio)',
    receta: T`Joule-Kelvin exacto con p(T,v)`, reconoce: T`Dan $T$, $v$ y $c_v$ y piden $\alpha$, $\chi_T$, $c_p$ o $\mu_{JK}$ sin poder despejar $v$.`,
    gen(r) {
      const s = r ? elige(r, SUS.slice(0, 18)) : CO2, { R } = s, { a, b } = vdw(s), t = r ? red(s.Tc * entre(r, 1.1, 1.8, 0.05)) : 320, v = r ? c2(b * entre(r, 7, 18, 1)) : 0.01, cv = r ? Math.round((s.cp - R) / 10) * 10 : 650;
      const pvv0 = -R * t / (v - b) ** 2 + 2 * a / v ** 3, chi = -1 / (v * pvv0), al = R * chi / (v - b), cp = cv + t * v * al ** 2 / chi, mu = v * (t * al - 1) / cp;
      return {
        enunciado: T`Para ${s.nombre} de van der Waals ($a=${nt(a)}$, $b=${nt(b)}$ en SI, $R=${nt(R)}$, $c_v=${nt(cv)}$ J/(kg K)) a ${n(t)} K y $v=${nt(v)}$ m³/kg, calcula $\left(\frac{\partial p}{\partial v}\right)_T$, $\chi_T$, $\alpha$, $c_p$ y $\mu_{JK}$.`,
        historia: 'Un amortiguador usa gas denso en vez de muelle. Antes de montarlo hay que saber lo blando que es, cuánto se hincha al calentarse y si se enfría al pasar por el orificio.',
        datos: [X('T', t, 'K', 'Temperatura del gas', 'termometro', 'el cuerpo del amortiguador'), X('v', v, UB, 'Sitio por kilo', 'placa', 'la placa de carga'), Xa(a), Xb(b), XR(R), Xcv(cv)],
        sobran: [Xmasa(2.4), X('L', 180, 'mm', 'Carrera del vástago', 'regla', 'el vástago')],
        desenlace: { mando: 'El orificio del amortiguador', corto: 'El orificio se hiela y el vástago va a tirones.', largo: 'El gas pasa sin freno y el vástago golpea el fondo.', bien: 'Un solo vaivén y se queda quieto, sin escarcha.' },
        pasos: [
          S('pvv', 'Lo que cede la presión al dar sitio', pv, 'MPa kg/m³', pvv0 / 1e6, { tol: 0.03, f: T`${pv}=-\frac{RT}{(v-b)^2}+\frac{2a}{v^3}`, p: 'Derivada directa de van der Waals.', i: 'Tiene que ser negativa.', d: 'Si le doy un poco más de sitio, ¿cuánto afloja?', l: 'Pierde empuje, pero también pierde tirón.', w: 'Es la única derivada con trabajo. Todo lo demás son divisiones con este número dentro.',
            x: [[T`${pv}=-\frac{RT}{(v-b)^2}-\frac{2a}{v^3}`, 'La derivada de −a/v² es positiva'], [T`${pv}=\frac{RT}{(v-b)^2}+\frac{2a}{v^3}`, 'Con más sitio el empuje baja: negativo']], e: [[-R * t / (v - b) ** 2 / 1e6, 'Te has dejado el tirón.'], [(-R * t / (v - b) ** 2 - 2 * a / v ** 3) / 1e6, 'Signo del término del tirón.']] }),
          S('chi', 'Lo blando que es', T`\chi_T`, '1/MPa', chi * 1e6, { tol: 0.03, f: T`\chi_T=-\frac{1}{v}\Big/${pv}`, p: 'La derivada del volumen respecto de la presión es la inversa de la anterior.', i: 'Positiva. Compárala con 1/p.', d: '¿Qué parte de su volumen pierde si aprieto un megapascal?', l: 'El tanto por uno que encoge por cada unidad de presión.', w: 'Se da la vuelta a la derivada y se reparte entre el volumen, para que valga igual en un dedal que en un depósito.',
            x: [[T`\chi_T=-v\Big/${pv}`, 'Se divide entre v'], [T`\chi_T=\frac1v\Big/${pv}`, 'Falta el menos: saldría negativa']], e: [[1e6 / (R * t / v), 'Esa es la de un gas ideal, 1/p.'], [-chi * 1e6, 'Falta el signo menos de la definición.']] }),
          S('al', 'Lo que se hincha por grado', T`\alpha`, '1/K', al, { tol: 0.03, f: T`\alpha=\frac{R}{v-b}\,\chi_T`, p: T`Regla cíclica: $\alpha=\chi_T\left(\frac{\partial p}{\partial T}\right)_v$.`, i: 'Mayor que 1/T si gana el tirón.', d: 'No puedes despejar el volumen. ¿Cómo sabes lo que se hincha?', l: 'Lo que empuja de más al calentar, por lo blando que es.', w: 'Calientas con el émbolo clavado y mides cuánto empuja; luego lo sueltas y cede según lo blando que sea. Dos cosas fáciles en vez de una imposible.',
            x: [[T`\alpha=\frac{R}{v}\,\chi_T`, 'La derivada de p respecto de T lleva v − b'], [T`\alpha=\frac{R}{(v-b)\chi_T}`, 'Cuanto más blando, más se hincha: multiplica']], e: [[1 / t, 'Esa es la de un gas ideal.'], [R * chi / v, 'Falta restar b.']] }),
          S('cp', 'Lo que cuesta calentarlo con el émbolo suelto', 'c_p', UR, cp, { tol: 0.03, f: T`c_p=c_v+\frac{Tv\alpha^2}{\chi_T}`, p: 'Relación de Mayer generalizada.', i: T`La diferencia sale mayor que $R$.`, d: 'Si se hincha tanto, ¿cuesta más calentarlo?', l: 'Lo del émbolo clavado, más lo que cuesta hincharse.', w: 'En un gas ideal la diferencia es R. Aquí hay además un tirón que vencer, y la factura sube.',
            x: [[T`c_p=c_v+R`, 'Eso es para un gas ideal'], [T`c_p=c_v+\frac{Tv\alpha}{\chi_T}`, 'La dilatación va al cuadrado']], e: [[cv + R, 'Has usado la relación del gas ideal.'], [cv - t * v * al ** 2 / chi, T`$c_p$ es siempre mayor que $c_v$.`]] }),
          S('mu', 'Los grados que baja por cada bar', T`\mu_{JK}`, 'K/bar', mu * 1e5, { tol: 0.06, f: T`\mu_{JK}=\frac{v}{c_p}(T\alpha-1)`, p: T`De $dh=0$.`, i: T`$T\alpha$ es un número algo mayor que 1.`, d: 'Y al pasar por el orificio, ¿se hiela?', l: 'Lo que se hincha de más respecto a uno ideal, repartido en calor.', w: 'Cierra el círculo: la derivada del principio acaba diciendo si hay escarcha.',
            x: [[T`\mu_{JK}=\frac{v}{c_p}(1-T\alpha)`, 'Signo: si se hincha de más, enfría'], [T`\mu_{JK}=\frac{v}{c_p}T\alpha`, 'Falta restar la parte ideal, el 1']], e: [[-mu * 1e5, 'Signo cambiado.'], [v / cp * t * al * 1e5, 'Has olvidado el −1.']] }),
        ],
        cierre: T`$T\alpha=${nt(t * al, 3)}$ y $c_p-c_v=${nt(cp - cv, 3)}$ J/(kg K), frente a $R=${nt(R)}$. Se enfría ${n(mu * 1e5, 2)} K por bar. Todo ha salido de una sola derivada.`,
      };
    },
  },
];


export default { id: 'gases', titulo: 'Gases reales', corto: 'Gases reales', conceptos, preguntas, derivaciones, problemas };
