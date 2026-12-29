// Qué se juega en cada aparato. Solo física y voz, sin dibujo: se comprueba con herramientas/prueba_rondas.mjs.
// vivo: el resultado se ve mientras giras. Tapado: una lona tapa el resultado y hay que calcularlo antes de probar.
import { satT, satP, vapPs, info } from '../../nucleo/fluidos.js'; import { entre, elige, n } from '../../nucleo/util.js'; import { TEXTOS } from './textos.js';
export const K = 273.15, CP = 1.005, R = 0.287, G = 1.4, k = (G - 1) / G, RU = 8.314462;
const agua = t => satT('Agua', t + K), psat = t => agua(t).p / 1e3, tsat = p => satP('Agua', p * 1e3).T - K, w = (pv, p) => 0.622 * pv / (p - pv);
const m = (k, en, con, s, v, u, sobra) => ({ k, en, con, s, v, u, sobra: !!sobra });
const GASES = { 'CO₂': { M: 44.01, Tc: 304.1, pc: 73.8, cp: 0.846 }, 'N₂': { M: 28.01, Tc: 126.2, pc: 33.9, cp: 1.04 }, 'CH₄': { M: 16.04, Tc: 190.6, pc: 46.0, cp: 2.23 }, 'Ar': { M: 39.95, Tc: 150.7, pc: 48.6, cp: 0.52 } };
export const vdw = g => { const a = 27 * RU ** 2 * g.Tc ** 2 / (64 * g.pc * 1e5), b = RU * g.Tc / (8 * g.pc * 1e5); return { a, b }; };
export const pvdw = (g, v, T) => { const { a, b } = vdw(g); return (RU * T / (v - b) - a / v ** 2) / 1e5; };
const LIQ = [{ n: 'éter', Tb: 34.6, l: 360, M: 74.12 }, { n: 'etanol', Tb: 78.3, l: 846, M: 46.07 }, { n: 'acetona', Tb: 56.1, l: 518, M: 58.08 }];

export const APARATOS = [
{ id: 'espejo', tema: 'humedo', nombre: 'Espejo', rondas: [
  { id: 'vaho', vivo: true, mando: { n: 'cristal', u: '°C', min: -6, max: 24, ini: 22, paso: 0.1 },
    gen: () => { const T = 22, f = 0.6, Tr = tsat(f * psat(T)); return { T, Tr, v: Tr - 1.4, lo: Tr - 2.6, hi: Tr - 0.5, med: [] }; }, },
  { id: 'estufa', mando: { n: 'cristal', u: '°C', min: -6, max: 36, ini: 30, paso: 0.1 },
    gen: r => { const T0 = entre(r, 18, 24, 1), f = entre(r, 45, 65, 5) / 100, Tr = tsat(f * psat(T0)); return { T: 35, Tr, v: Tr, tol: 0.7, med: [m('Tr0', 'rocío antes de la estufa', 'termometro', 'T_r', Math.round(Tr * 10) / 10, '°C'), m('T', 'sala ahora', 'termometro', 'T', 35, '°C', true), m('p', 'presión de la sala', 'manometro', 'p', 101.3, 'kPa', true)], fallos: [{ v: 35 * Tr / T0}] }; }, },
  { id: 'higrometro', mando: { n: 'cristal', u: '°C', min: -2, max: 38, ini: 36, paso: 0.1 },
    gen: r => { const T = entre(r, 20, 32, 1), f = entre(r, 35, 80, 5), pv = f / 100 * psat(T), Tr = tsat(pv); return { T, Tr, v: Tr, tol: 0.5, med: [m('T', 'sala', 'termometro', 'T', T, '°C'), m('f', 'humedad de la sala', 'higrometro', '\\phi', f, '%'), m('p', 'presión de la sala', 'manometro', 'p', 101.3, 'kPa', true)], fallos: [{ v: T * f / 100}] }; }, },
  { id: 'mecha', mando: { n: 'cristal', u: '°C', min: -8, max: 38, ini: 36, paso: 0.1 },
    gen: r => { const T = entre(r, 24, 34, 1), Th = T - entre(r, 5, 9, 1), p = 101.3, a = agua(Th), w2 = w(a.p / 1e3, p), w1 = (CP * (Th - T) + w2 * a.l) / (agua(T).hv - a.hl), pv = w1 * p / (0.622 + w1), Tr = tsat(pv); return { T, Tr, v: Tr, tol: 0.6, aux: { w1, w2, pv }, med: [m('T', 'termómetro seco', 'termometro', 'T', T, '°C'), m('Th', 'termómetro húmedo', 'termometro', 'T_h', Th, '°C'), m('p', 'presión de la sala', 'manometro', 'p', p, 'kPa')], fallos: [{ v: Th}] }; }, },
  { id: 'copa', mando: { n: 'agua recogida', u: 'g', min: 1, max: 400, ini: 20, paso: 0.5 },
    gen: r => { const T = entre(r, 26, 34, 1), f = entre(r, 60, 85, 5), T2 = entre(r, 5, 12, 1), ma = entre(r, 5, 14, 1), p = 101.3, w1 = w(f / 100 * psat(T), p), w2 = w(psat(T2), p), v = ma * (w1 - w2) * 1e3; return { T, Tr: tsat(f / 100 * psat(T)), v, tol: v * 0.035, aux: { w1, w2 }, med: [m('T', 'aire a la entrada', 'termometro', 'T_1', T, '°C'), m('f', 'aire a la entrada', 'higrometro', '\\phi_1', f, '%'), m('T2', 'aire a la salida', 'termometro', 'T_2', T2, '°C'), m('ma', 'aire seco que pasa', 'balanza', 'm_a', ma, 'kg'), m('p', 'presión de la sala', 'manometro', 'p', p, 'kPa')], fallos: [{ v: ma * w1 * 1e3 }, { v: ma * (w(psat(T), p) - w2) * 1e3}] }; }, },
] },
{ id: 'campana', tema: 'fases', nombre: 'Campana de vacío', rondas: [
  { id: 'hervir', vivo: true, mando: { n: 'presión', u: 'kPa', min: 1, max: 101, ini: 101, paso: 0.1, log: true },
    gen: () => ({ T: 40, ps: psat(40), v: psat(40) * 0.9, lo: psat(40) * 0.72, hi: psat(40) * 0.995, med: [] }), 
    },
  { id: 'setenta', mando: { n: 'presión', u: 'kPa', min: 1, max: 101, ini: 101, paso: 0.1, log: true },
    gen: r => { const T = entre(r, 55, 92, 1), v = psat(T); return { T, ps: v, v, tol: v * 0.035, med: [m('T', 'matraz', 'termometro', 'T', T, '°C'), m('m', 'matraz', 'balanza', 'm', 250, 'g', true), m('T0', 'sala', 'termometro', 'T_0', 21, '°C', true)], fallos: [{ v: 101.3 * T / 100}] }; }, },
  { id: 'sintabla', mando: { n: 'presión', u: 'kPa', min: 1, max: 101, ini: 101, paso: 0.1, log: true },
    gen: r => { const q = elige(r, LIQ), T = Math.round(q.Tb) - entre(r, 15, 35, 1), v = 101.3 * Math.exp(-q.l * q.M / RU * (1 / (T + K) - 1 / (q.Tb + K))); return { T, ps: v, v, tol: v * 0.035, liq: q.n, med: [m('T', 'matraz', 'termometro', 'T', T, '°C'), m('Tb', `${q.n}, hierve a 101,3 kPa a`, 'botella', 'T_0', q.Tb, '°C'), m('l', 'calor de vaporización', 'botella', 'l', q.l, 'kJ/kg'), m('M', 'masa molar', 'botella', 'M', q.M, 'g/mol'), m('m', 'matraz', 'balanza', 'm', 180, 'g', true)], fallos: [{ v: 101.3 * Math.exp(-q.l * q.M / RU * (1 / T - 1 / q.Tb)) }, { v: 101.3 * Math.exp(-q.l / 0.287 * (1 / (T + K) - 1 / (q.Tb + K))) }, { v: 101.3 * (1 - q.l * q.M / RU * (1 / (T + K) - 1 / (q.Tb + K)))}] }; }, },
  { id: 'hielo', hielo: true, mando: { n: 'prensa', u: 'bar', min: 1, max: 420, ini: 1, paso: 1 },
    gen: r => { const T = -entre(r, 0.6, 2.6, 0.1), h = 333.6, vh = 1.0907, vl = 1.0002, v = 1 + h * 1e3 / (273.15 * (vl - vh) * 1e-3) * T / 1e5; return { T, ps: v, v, tol: v * 0.045, med: [m('T', 'hielo', 'termometro', 'T', T, '°C'), m('h', 'calor de fusión', 'placa', 'l', h, 'kJ/kg'), m('vh', 'volumen del hielo', 'regla', 'v_h', vh, 'dm³/kg'), m('vl', 'volumen del agua', 'regla', 'v_l', vl, 'dm³/kg'), m('m', 'bloque', 'balanza', 'm', 420, 'g', true)], fallos: [{ v: v / 273 * 2.7}] }; }, },
  { id: 'ampolla', mando: { n: 'baño', u: '°C', min: 40, max: 240, ini: 40, paso: 0.2 },
    gen: r => { const V = entre(r, 200, 500, 20), ms = entre(r, 0.4, 2, 0.1), v0 = V / ms / 1e3; let a = 40, b = 300; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; agua(c).vv > v0 ? a = c : b = c; } return { T: 25, ps: 3, v: a, tol: 1.5, seca: a, med: [m('V', 'ampolla', 'regla', 'V', V, 'cm³'), m('m', 'agua', 'balanza', 'm', ms, 'g'), m('T', 'baño', 'termometro', 'T', 25, '°C', true)], fallos: [{ v: 100}] }; }, },
] },
{ id: 'nevera', tema: 'fases', nombre: 'Nevera', rondas: [
  { id: 'congela', vivo: true, mando: { n: 'presión baja', u: 'bar', min: 0.8, max: 8, ini: 7, paso: 0.02, log: true },
    gen: () => { const f = 'R1234yf', b = t => satT(f, t + K).p / 1e5; return { f, Tc: 40, v: b(-6), lo: b(-11), hi: b(-3), med: [] }; }, },
  { id: 'espalda', mando: { n: 'presión alta', u: 'bar', min: 2, max: 22, ini: 2, paso: 0.02 },
    gen: r => { const f = elige(r, ['R1234yf', 'Propano', 'Butano']), T0 = entre(r, 24, 36, 1), dT = entre(r, 8, 14, 1), v = satT(f, T0 + dT + K).p / 1e5; return { f, Tc: T0 + dT, v, tol: v * 0.03, med: [m('T0', 'sala', 'termometro', 'T_0', T0, '°C'), m('dT', 'salto con la sala', 'placa', '\\Delta T', dT, '°C'), m('f', 'etiqueta', 'botella', f, null, ''), m('Tv', 'vaso', 'termometro', 'T_v', 2, '°C', true)], fallos: [{ v: satT(f, T0 + K).p / 1e5 }, { v: satT(f, T0 - dT + K).p / 1e5}] }; }, },
  { id: 'espuma', mando: { n: 'vapor', u: '%', min: 0, max: 80, ini: 5, paso: 0.2 },
    gen: r => { const f = elige(r, ['R1234yf', 'Propano', 'Butano']), Te = -entre(r, 2, 18, 1), Tc = entre(r, 34, 48, 1), h3 = satT(f, Tc + K).hl, e = satT(f, Te + K), v = 100 * (h3 - e.hl) / e.l; return { f, Tc, v, tol: 1.2, med: [m('f', 'etiqueta', 'botella', f, null, ''), m('Te', 'evaporador', 'termometro', 'T_e', Te, '°C'), m('Tc', 'condensador', 'termometro', 'T_c', Tc, '°C'), m('q', 'caudal', 'caudalimetro', '\\dot m', 12, 'g/s', true)], fallos: [{ v: 100 - v}] }; }, },
  { id: 'gasto', mando: { n: 'caudal', u: 'g/s', min: 1, max: 120, ini: 1, paso: 0.1 },
    gen: r => { const f = elige(r, ['R1234yf', 'Propano', 'Butano']), Te = -entre(r, 2, 18, 1), Tc = entre(r, 34, 48, 1), Q = entre(r, 1.5, 6, 0.5), h1 = satT(f, Te + K).hv, h4 = satT(f, Tc + K).hl, v = Q / (h1 - h4) * 1e3; return { f, Tc, v, tol: v * 0.03, aux: { h1, h4 }, med: [m('f', 'etiqueta', 'botella', f, null, ''), m('Te', 'evaporador', 'termometro', 'T_e', Te, '°C'), m('Tc', 'condensador', 'termometro', 'T_c', Tc, '°C'), m('Q', 'calor que hay que sacar', 'vatimetro', '\\dot Q', Q, 'kW'), m('T0', 'sala', 'termometro', 'T_0', 25, '°C', true)], fallos: [{ v: Q / satT(f, Te + K).l * 1e3}] }; }, },
  { id: 'motor', mando: { n: 'potencia', u: 'kW', min: 0.05, max: 6, ini: 0.2, paso: 0.005 },
    gen: r => { const f = elige(r, ['R1234yf', 'Propano']), Te = -entre(r, 2, 14, 1), Tc = entre(r, 34, 46, 1), gs = entre(r, 10, 45, 1), eta = entre(r, 65, 85, 1), a = satT(f, Te + K), pc = satT(f, Tc + K).p, h2s = vapPs(f, pc, a.sv).h, v = gs / 1e3 * (h2s - a.hv) / (eta / 100); return { f, Tc, v, tol: v * 0.04, aux: { h1: a.hv, s1: a.sv, h2s, pc: pc / 1e5 }, med: [m('f', 'etiqueta', 'botella', f, null, ''), m('Te', 'evaporador', 'termometro', 'T_e', Te, '°C'), m('Tc', 'condensador', 'termometro', 'T_c', Tc, '°C'), m('q', 'caudal', 'caudalimetro', '\\dot m', gs, 'g/s'), m('eta', 'rendimiento del compresor', 'placa', '\\eta_s', eta, '%'), m('T0', 'sala', 'termometro', 'T_0', 25, '°C', true)], fallos: [{ v: v * (eta / 100) ** 2 }, { v: v * eta / 100}] }; }, },
] },
{ id: 'botella', tema: 'gases', nombre: 'Botella de gas', rondas: [
  { id: 'nitrogeno', vivo: true, mando: { n: 'carga', u: 'g', min: 0, max: 200, ini: 0, paso: 0.5 },
    gen: () => { const g = GASES['N₂'], T = 293.15, V = 10, p = x => x <= 0 ? 0 : pvdw(g, V / 1e3 / (x / g.M), T); let a = 0, b = 200; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; p(c) < 10 ? a = c : b = c; } return { gas: 'N₂', T, V, pm: 10, p, pi: x => x / g.M * RU * T / (V / 1e3) / 1e5, v: a, lo: a * 0.975, hi: a * 1.025, tope: 20, med: [] }; }, },
  { id: 'carbonico', vivo: true, mando: { n: 'carga', u: 'g', min: 0, max: 420, ini: 0, paso: 0.5 },
    gen: () => { const g = GASES['CO₂'], T = 313.15, V = 1, p = x => x <= 0 ? 0 : pvdw(g, V / 1e3 / (x / g.M), T); let a = 0, b = 400; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; p(c) < 70 ? a = c : b = c; } return { gas: 'CO₂', T, V, pm: 70, p, pi: x => x / g.M * RU * T / (V / 1e3) / 1e5, v: a, lo: a * 0.96, hi: a * 1.04, tope: 180, med: [] }; }, },
  { id: 'valvula', mando: { n: 'apertura', u: 'bar', min: 5, max: 300, ini: 10, paso: 0.2 },
    gen: r => { const q = elige(r, ['CO₂', 'CH₄', 'Ar', 'N₂']), g = GASES[q], T = Math.round(g.Tc * entre(r, 1.06, 1.35, 0.01)), V = entre(r, 1, 5, 0.5), rr = entre(r, 0.35, 0.75, 0.05), { a, b } = vdw(g), vm = 3 * b / rr, ms = Math.round(V / 1e3 / vm * g.M), vv = V / 1e3 / (ms / g.M), v = pvdw(g, vv, T); return { gas: q, T, V, pm: v, v, tol: v * 0.025, aux: { a, b, vv }, med: [m('m', 'carga', 'balanza', 'm', ms, 'g'), m('V', 'botella', 'regla', 'V', V, 'L'), m('T', 'gas', 'termometro', 'T', T, 'K'), m('Tc', `${q}, temperatura crítica`, 'botella', 'T_c', g.Tc, 'K'), m('pc', 'presión crítica', 'botella', 'p_c', g.pc, 'bar'), m('M', 'masa molar', 'botella', 'M', g.M, 'g/mol'), m('T0', 'sala', 'termometro', 'T_0', 294, 'K', true)], fallos: [{ v: RU * T / vv / 1e5 }, { v: RU * T / (vv - b) / 1e5 }, { v: (RU * T / vv - a / vv ** 2) / 1e5}] }; }, },
  { id: 'escape', mando: { n: 'presión de dentro', u: 'bar', min: 1, max: 90, ini: 3, paso: 0.1 },
    gen: r => { const q = elige(r, ['CO₂', 'CH₄', 'Ar', 'N₂']), g = GASES[q], T = entre(r, 285, 300, 1), dT = q === 'N₂' ? entre(r, 4, 9, 1) : q === 'Ar' ? entre(r, 8, 14, 1) : entre(r, 10, 22, 1), { a, b } = vdw(g), mu = (2 * a / (RU * T) - b) / (g.cp * g.M), v = 1 + dT / mu / 1e5; return { gas: q, T, V: 1, pm: v, v, tol: v * 0.04, aux: { mu: mu * 1e5, a, b }, med: [m('T', 'gas', 'termometro', 'T_1', T, 'K'), m('T2', 'salida, pedida', 'termometro', 'T_2', T - dT, 'K'), m('p2', 'salida', 'manometro', 'p_2', 1, 'bar'), m('a', `${q}, constante a`, 'botella', 'a', +a.toPrecision(3), 'Pa m⁶/mol²'), m('b', 'constante b', 'botella', 'b', +(b * 1e6).toPrecision(3), 'cm³/mol'), m('cp', 'calor específico', 'botella', 'c_p', +(g.cp * g.M).toPrecision(3), 'J/(mol K)'), m('m', 'carga', 'balanza', 'm', 900, 'g', true)], fallos: [{ v: v - 1 }, { v: 1 + dT / ((2 * a / (RU * T)) / (g.cp * g.M)) / 1e5}] }; }, },
  { id: 'inversion', mando: { n: 'temperatura', u: 'K', min: 15, max: 2400, ini: 15, paso: 0.5, log: true },
    gen: r => { const q = elige(r, [['H₂', 33.2, 13.0], ['He', 5.2, 2.27], ['N₂', 126.2, 33.9], ['Ne', 44.4, 26.9]]), v = 27 / 4 * q[1]; return { gas: q[0], T: 300, V: 1, pm: 20, v, tol: v * 0.03, med: [m('Tc', `${q[0]}, temperatura crítica`, 'botella', 'T_c', q[1], 'K'), m('pc', 'presión crítica', 'botella', 'p_c', q[2], 'bar'), m('p', 'botella', 'manometro', 'p', 20, 'bar', true)], fallos: [{ v: 27 / 8 * q[1]}] }; }, },
] },
{ id: 'tabique', tema: 'mezclas', nombre: 'Caja con tabique', rondas: [
  { id: 'cada', vivo: true, mando: { n: 'gas azul', u: 'mol', min: 0, max: 1.6, ini: 0, paso: 0.005 },
    gen: () => { const T = 300, V = 20, nA = 1e5 * V / 1e3 / (RU * T), p = x => (nA + x) * RU * T / (V / 1e3) / 1e5, v = 1.5 * nA; return { nA, p, pm: 2.5, v, lo: v * 0.97, hi: v * 1.03, med: [] }; }, },
  { id: 'quita', mando: { n: 'presión final', u: 'bar', min: 0.2, max: 9, ini: 0.2, paso: 0.01 },
    gen: r => { const p1 = entre(r, 1, 3, 0.5), p2 = entre(r, 4, 8, 0.5), V1 = entre(r, 5, 15, 1), V2 = entre(r, 2, 9, 1), v = (p1 * V1 + p2 * V2) / (V1 + V2); return { v, pm: v, tol: v * 0.02, med: [m('p1', 'lado naranja', 'manometro', 'p_A', p1, 'bar'), m('V1', 'lado naranja', 'regla', 'V_A', V1, 'L'), m('p2', 'lado azul', 'manometro', 'p_B', p2, 'bar'), m('V2', 'lado azul', 'regla', 'V_B', V2, 'L'), m('T', 'los dos gases', 'termometro', 'T', 295, 'K', true)], fallos: [{ v: (p1 + p2) / 2 }, { v: p1 + p2}] }; }, },
  { id: 'tibio', mando: { n: 'presión final', u: 'bar', min: 0.2, max: 9, ini: 0.2, paso: 0.01 },
    gen: r => { const nA = entre(r, 0.5, 2, 0.1), nB = entre(r, 0.5, 2, 0.1), TA = entre(r, 280, 310, 5), TB = entre(r, 450, 700, 10), VA = entre(r, 10, 25, 1), VB = entre(r, 10, 25, 1), T = (nA * 1.5 * TA + nB * 2.5 * TB) / (nA * 1.5 + nB * 2.5), v = (nA + nB) * RU * T / ((VA + VB) / 1e3) / 1e5, t2 = (nA * TA + nB * TB) / (nA + nB); return { v, pm: v, tol: v * 0.022, aux: { T }, med: [m('nA', 'naranja, argón', 'balanza', 'n_A', nA, 'mol'), m('TA', 'gas naranja', 'termometro', 'T_A', TA, 'K'), m('VA', 'gas naranja', 'regla', 'V_A', VA, 'L'), m('nB', 'azul, nitrógeno', 'balanza', 'n_B', nB, 'mol'), m('TB', 'gas azul', 'termometro', 'T_B', TB, 'K'), m('VB', 'gas azul', 'regla', 'V_B', VB, 'L'), m('T0', 'sala', 'termometro', 'T_0', 294, 'K', true)], fallos: [{ v: v * t2 / T}] }; }, },
  { id: 'paladio', mando: { n: 'presión, izquierda', u: 'bar', min: 0.2, max: 9, ini: 0.2, paso: 0.01 },
    gen: r => { const T = 600, V1 = entre(r, 8, 20, 1), V2 = entre(r, 8, 30, 1), pH = entre(r, 1, 4, 0.5), pN = entre(r, 0.5, 3, 0.5), v = pN + pH * V1 / (V1 + V2); return { v, pm: v, tol: v * 0.02, paladio: true, med: [m('pH', 'izquierda, hidrógeno', 'manometro', 'p_{H_2}', pH, 'bar'), m('pN', 'izquierda, nitrógeno', 'manometro', 'p_{N_2}', pN, 'bar'), m('V1', 'izquierda', 'regla', 'V_1', V1, 'L'), m('V2', 'derecha, vacía', 'regla', 'V_2', V2, 'L'), m('T', 'gas', 'termometro', 'T', T, 'K', true)], fallos: [{ v: (pH + pN) / 2 }, { v: (pH + pN) * V1 / (V1 + V2)}] }; }, },
  { id: 'separa', mando: { n: 'masa', u: 'kg', min: 5, max: 1500, ini: 20, paso: 1 },
    gen: r => { const nA = entre(r, 0.5, 3, 0.1), nB = entre(r, 0.5, 3, 0.1), T = entre(r, 285, 310, 1), N = nA + nB, W = -RU * T * (nA * Math.log(nA / N) + nB * Math.log(nB / N)), v = W / 9.81; return { v, pm: 1, tol: v * 0.03, aux: { W }, med: [m('nA', 'gas naranja', 'balanza', 'n_A', nA, 'mol'), m('nB', 'gas azul', 'balanza', 'n_B', nB, 'mol'), m('T', 'sala', 'termometro', 'T_0', T, 'K'), m('p', 'caja', 'manometro', 'p', 1, 'bar', true)], fallos: [{ v: W / 9.81 / T * 298 / 298 }, { v: v * 1.442695}] }; }, },
] },
{ id: 'fuelle', tema: 'vc', nombre: 'Fuelle', rondas: [
  { id: 'lacre', vivo: true, mando: { n: 'presión', u: 'veces', min: 1, max: 5, ini: 1, paso: 0.01 },
    gen: () => { const T1 = 293.15, T = x => T1 * x ** k; return { T1, eta: 1, T, v: 1.8, lo: (335.15 / T1) ** (1 / k), hi: (358 / T1) ** (1 / k), Tm: 335.15, med: [] }; }, },
  { id: 'invierno', mando: { n: 'presión', u: 'veces', min: 1, max: 6, ini: 1, paso: 0.01 },
    gen: r => { const t1 = entre(r, -20, 12, 1), t2 = entre(r, 58, 84, 1), T1 = t1 + K, v = ((t2 + K) / T1) ** (1 / k); return { T1, eta: 1, Tm: t2 + K, v, tol: v * 0.03, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('Tm', 'el lacre se ablanda a', 'placa', 'T_2', t2, '°C'), m('p1', 'entrada', 'manometro', 'p_1', 0.94, 'bar', true), m('q', 'entrada', 'caudalimetro', '\\dot m', 0.02, 'kg/s', true)], fallos: [{ v: (t2 + K) / T1 }, { v: ((t2 + K) / T1) ** k}] }; }, },
  { id: 'viejo', mando: { n: 'presión', u: 'veces', min: 1, max: 14, ini: 1, paso: 0.01 },
    gen: r => { const t1 = entre(r, 5, 28, 1), t2 = entre(r, 110, 230, 5), eta = entre(r, 65, 88, 1), T1 = t1 + K, T2 = t2 + K, T2s = T1 + eta / 100 * (T2 - T1), v = (T2s / T1) ** (1 / k); return { T1, eta: eta / 100, Tm: T2, v, tol: v * 0.03, aux: { T2s }, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('Tm', 'el lacre se ablanda a', 'placa', 'T_2', t2, '°C'), m('eta', 'rendimiento del fuelle', 'placa', '\\eta_c', eta, '%'), m('q', 'entrada', 'caudalimetro', '\\dot m', 0.02, 'kg/s', true)], fallos: [{ v: (T2 / T1) ** (1 / k) }, { v: ((T1 + (T2 - T1) / (eta / 100)) / T1) ** (1 / k)}] }; }, },
  { id: 'brazo', mando: { n: 'potencia', u: 'kW', min: 1, max: 600, ini: 5, paso: 0.2 },
    gen: r => { const t1 = entre(r, 5, 28, 1), pi = entre(r, 2, 6, 0.1), eta = entre(r, 75, 90, 1), g = entre(r, 0.2, 1.5, 0.1), c1 = entre(r, 5, 20, 5), c2 = entre(r, 80, 180, 10), T1 = t1 + K, dT = T1 * (pi ** k - 1) / (eta / 100), v = g * (CP * dT + (c2 ** 2 - c1 ** 2) / 2e3); return { T1, eta: eta / 100, Tm: T1 + dT, pi, v, tol: v * 0.025, aux: { dT }, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('pi', 'relación de presiones', 'placa', '\\pi', pi, ''), m('eta', 'rendimiento del fuelle', 'placa', '\\eta_c', eta, '%'), m('q', 'entrada', 'caudalimetro', '\\dot m', g, 'kg/s'), m('c1', 'entrada', 'anemometro', 'c_1', c1, 'm/s'), m('c2', 'salida', 'anemometro', 'c_2', c2, 'm/s'), m('p1', 'entrada', 'manometro', 'p_1', 0.98, 'bar', true)], fallos: [{ v: g * CP * dT }, { v: v * eta / 100 }, { v: g * (CP * dT + (c2 ** 2 - c1 ** 2) / 2)}] }; }, },
  { id: 'campanilla', mando: { n: 'depósito', u: 'bar', min: 1, max: 2.6, ini: 1, paso: 0.005 },
    gen: r => { const t0 = entre(r, 15, 90, 5), c = entre(r, 150, 300, 5), p2 = entre(r, 0.94, 1.02, 0.01), T0 = t0 + K, T2 = T0 - c * c / (2 * CP * 1e3), v = p2 * (T0 / T2) ** (1 / k); return { T1: T0, eta: 1, Tm: 400, tobcs: x => Math.sqrt(Math.max(0, 2 * CP * 1e3 * T0 * (1 - (p2 / Math.max(x, p2)) ** k))), c, v, tol: v * 0.012, aux: { T2 }, med: [m('T0', 'depósito', 'termometro', 'T_0', t0, '°C'), m('p2', 'sala', 'manometro', 'p_2', p2, 'bar'), m('c', 'velocidad para que suene', 'placa', 'c_2', c, 'm/s'), m('V', 'depósito', 'regla', 'V', 3, 'L', true)], fallos: [{ v: p2 + 1.2 * c * c / 2e5}] }; }, },
  { id: 'vacia', mando: { n: 'temperatura final', u: '°C', min: -60, max: 220, ini: 20, paso: 0.5 },
    gen: r => { const t = entre(r, 5, 35, 1), v = G * (t + K) - K; return { T1: t + K, eta: 1, Tm: 400, v, tol: 3, med: [m('T', 'sala', 'termometro', 'T_1', t, '°C'), m('g', 'gamma del aire', 'botella', '\\gamma', 1.4, ''), m('V', 'botella', 'regla', 'V', 2, 'L', true), m('p', 'sala', 'manometro', 'p_1', 1, 'bar', true)], fallos: [{ v: t }, { v: G * t}] }; }, },
] },
{ id: 'turbina', tema: 'brayton', nombre: 'Turbina de gas', rondas: [
  { id: 'arranca', vivo: true, mando: { n: 'cámara', u: 'K', min: 400, max: 1700, ini: 500, paso: 2 },
    gen: () => { const T1 = 288, pi = 6, ec = 0.82, et = 0.85, net = T3 => CP * (et * T3 * (1 - pi ** -k) - T1 * (pi ** k - 1) / ec); return { T1, pi, net, lim: 1250, v: 1150, lo: 1040, hi: 1240, tope: 200, med: [] }; }, },
  { id: 'justo', vivo: true, mando: { n: 'compresión', u: 'veces', min: 1.2, max: 60, ini: 1.5, paso: 0.05, log: true },
    gen: () => { const T1 = 300, T3 = 1200, net = x => CP * (T3 * (1 - x ** -k) - T1 * (x ** k - 1)); return { T1, T3, net, v: 4 ** 1.75, lo: 9.2, hi: 13.8, tope: net(11.3) * 1.15, lim: 1250, med: [] }; }, },
  { id: 'cima', mando: { n: 'compresión', u: 'veces', min: 1.2, max: 60, ini: 2, paso: 0.05, log: true },
    gen: r => { const t1 = entre(r, -15, 35, 5), T3 = entre(r, 950, 1600, 25), T1 = t1 + K, v = (T3 / T1) ** 1.75, net = x => CP * (T3 * (1 - x ** -k) - T1 * (x ** k - 1)); return { T1, T3, net, v, tope: net(v) * 1.15, lim: 1700, tol: v * 0.035, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('T3', 'cámara', 'termometro', 'T_3', T3, 'K'), m('p1', 'entrada', 'manometro', 'p_1', 1, 'bar', true), m('q', 'entrada', 'caudalimetro', '\\dot m', 12, 'kg/s', true)], fallos: [{ v: (T3 / T1) ** 3.5}] }; }, },
  { id: 'pesa', mando: { n: 'potencia', u: 'kW', min: 10, max: 9000, ini: 100, paso: 5 },
    gen: r => { const t1 = entre(r, 0, 32, 1), pi = entre(r, 6, 16, 0.5), T3 = entre(r, 1150, 1500, 10), ec = entre(r, 80, 90, 1), et = entre(r, 82, 92, 1), g = entre(r, 4, 20, 1), T1 = t1 + K, wc = CP * T1 * (pi ** k - 1) / (ec / 100), wt = CP * et / 100 * T3 * (1 - pi ** -k), v = g * (wt - wc); return { T1, pi, T3, net: () => v / g, v, tope: 500, lim: 1700, tol: v * 0.03, aux: { wc, wt }, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('pi', 'relación de presiones', 'placa', '\\pi', pi, ''), m('T3', 'cámara', 'termometro', 'T_3', T3, 'K'), m('ec', 'rendimiento del compresor', 'placa', '\\eta_c', ec, '%'), m('et', 'rendimiento de la turbina', 'placa', '\\eta_t', et, '%'), m('q', 'entrada', 'caudalimetro', '\\dot m', g, 'kg/s'), m('p1', 'entrada', 'manometro', 'p_1', 0.97, 'bar', true)], fallos: [{ v: g * wt }, { v: g * (wt / (et / 100) - wc * ec / 100) }, { v: g * (wt / (et / 100) ** 2 - wc)}] }; }, },
  { id: 'aceite', mando: { n: 'combustible', u: 'g/s', min: 1, max: 700, ini: 10, paso: 0.5 },
    gen: r => { const t1 = entre(r, 0, 32, 1), pi = entre(r, 6, 16, 0.5), T3 = entre(r, 1150, 1500, 10), ec = entre(r, 80, 90, 1), g = entre(r, 4, 20, 1), H = entre(r, 42, 45, 0.5), T1 = t1 + K, T2 = T1 + T1 * (pi ** k - 1) / (ec / 100), v = g * CP * (T3 - T2) / (H * 1e3) * 1e3; return { T1, pi, T3, net: () => 150, v, tope: 500, lim: 1700, tol: v * 0.03, aux: { T2 }, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('pi', 'relación de presiones', 'placa', '\\pi', pi, ''), m('ec', 'rendimiento del compresor', 'placa', '\\eta_c', ec, '%'), m('T3', 'cámara', 'termometro', 'T_3', T3, 'K'), m('q', 'entrada', 'caudalimetro', '\\dot m', g, 'kg/s'), m('H', 'poder calorífico', 'botella', 'L', H, 'MJ/kg'), m('et', 'rendimiento de la turbina', 'placa', '\\eta_t', 88, '%', true)], fallos: [{ v: g * CP * (T3 - T1) / H}] }; }, },
  { id: 'chorro', mando: { n: 'velocidad', u: 'm/s', min: 100, max: 1400, ini: 150, paso: 1 },
    gen: r => { const t1 = entre(r, -40, 25, 5), pi = entre(r, 5, 14, 0.5), T3 = entre(r, 1100, 1500, 10), et = entre(r, 84, 92, 1), T1 = t1 + K, T2 = T1 * pi ** k, T4 = T3 - (T2 - T1), T4s = T3 - (T3 - T4) / (et / 100), p4 = pi * (T4s / T3) ** (1 / k), T5 = T4 * p4 ** -k, v = Math.sqrt(2 * CP * 1e3 * (T4 - T5)); return { T1, pi, T3, net: () => 0, v, tope: 500, lim: 1700, chorro: true, tol: v * 0.025, aux: { T2, T4, p4, T5 }, med: [m('T1', 'entrada', 'termometro', 'T_1', t1, '°C'), m('pi', 'relación de presiones', 'placa', '\\pi', pi, ''), m('ec', 'rendimiento del compresor', 'placa', '\\eta_c', 100, '%'), m('T3', 'cámara', 'termometro', 'T_3', T3, 'K'), m('et', 'rendimiento de la turbina', 'placa', '\\eta_t', et, '%'), m('q', 'entrada', 'caudalimetro', '\\dot m', 12, 'kg/s', true)], fallos: [{ v: Math.sqrt(2 * CP * 1e3 * T4 * (1 - pi ** -k)) }, { v: Math.sqrt(2 * CP * (T4 - T5))}] }; }, },
] },
];
/** Qué preguntas deja a la vista cada ronda al entenderla. */
export const ABRE = {
  'fuelle/lacre': ['fuelle/invierno', 'fuelle/vacia', 'turbina/arranca'],
  'espejo/vaho': ['espejo/estufa', 'campana/hervir'],
  'campana/hervir': ['campana/setenta', 'nevera/congela', 'botella/nitrogeno'],
  'espejo/estufa': ['espejo/higrometro', 'tabique/cada'],
  'espejo/higrometro': ['espejo/mecha'],
  'espejo/mecha': ['espejo/copa'],
  'espejo/copa': [],
  'campana/setenta': ['campana/sintabla', 'campana/ampolla'],
  'campana/sintabla': ['campana/hielo'],
  'campana/hielo': [],
  'campana/ampolla': ['nevera/espuma'],
  'nevera/congela': ['nevera/espalda', 'nevera/espuma'],
  'nevera/espalda': ['nevera/gasto'],
  'nevera/espuma': ['nevera/gasto', 'botella/escape'],
  'nevera/gasto': ['nevera/motor'],
  'nevera/motor': [],
  'botella/nitrogeno': ['botella/carbonico'],
  'botella/carbonico': ['botella/valvula', 'botella/escape'],
  'botella/valvula': ['botella/inversion'],
  'botella/escape': ['botella/inversion'],
  'botella/inversion': [],
  'tabique/cada': ['tabique/quita', 'tabique/paladio'],
  'tabique/quita': ['tabique/tibio', 'tabique/separa'],
  'tabique/tibio': [],
  'tabique/paladio': ['tabique/separa'],
  'tabique/separa': [],
  'fuelle/invierno': ['fuelle/viejo', 'fuelle/campanilla'],
  'fuelle/viejo': ['fuelle/brazo'],
  'fuelle/brazo': [],
  'fuelle/campanilla': ['turbina/chorro'],
  'fuelle/vacia': [],
  'turbina/arranca': ['turbina/justo'],
  'turbina/justo': ['turbina/cima', 'turbina/pesa'],
  'turbina/cima': [],
  'turbina/pesa': ['turbina/aceite', 'turbina/chorro'],
  'turbina/aceite': [],
  'turbina/chorro': [],
};
export const INICIO = ['fuelle/lacre', 'espejo/vaho', 'campana/hervir'];
for (const A of APARATOS) for (const R of A.rondas) Object.assign(R, TEXTOS[`${A.id}/${R.id}`]);
export const ronda = (a, r) => { const A = APARATOS.find(x => x.id === a); return { A, R: A.rondas.find(x => x.id === r) }; };
/** Qué pasa al tirar de la palanca con el mando en x. */
export function juzga(st, R, x) {
  const lo = st.lo ?? st.v - st.tol, hi = st.hi ?? st.v + st.tol, q = x < lo ? 'corto' : x > hi ? 'largo' : 'bien'; if (q === 'bien') return { q };
  const f = (st.fallos || []).findIndex(f => Math.abs(x - f.v) <= Math.max(Math.abs(f.v) * 0.015, R.mando.paso)); return { q, dice: R[q], por: R.fallos?.[f], cerca: f < 0 && Math.abs(x - st.v) < 2.2 * Math.max(st.tol || 0, (hi - lo) / 2) };
}
