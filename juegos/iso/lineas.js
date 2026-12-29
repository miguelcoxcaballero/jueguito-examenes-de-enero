// Las líneas: cada una es una vuelta completa a un sitio. El jugador clava marcas; la física decide dónde acaba la nave.
import * as f from './fisica.js';
import { n, entre } from '../../nucleo/util.js';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), C = T => T - 273.15, g1 = T => n(+C(T).toFixed(1)) + ' °C', pin = (con, en, lee, donde, vale = true) => ({ con, en, lee, donde, vale });
const seg = (F, a, b, k = 48) => Array.from({ length: k + 1 }, (_, i) => F(a + (b - a) * i / k)), recta = (p, q, k = 40) => seg(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], 0, 1, k);

// ---------- La Campana (p en bar, h en kJ/kg)
import { vapPs, satT } from '../../nucleo/fluidos.js';
const RF = 'R1234yf', psT = tc => satT(RF, tc + 273.15).p / 1e5, h2s = (h1, p1, p2) => { const e = f.ph(h1, p1); return e.fase === 'vapor' ? vapPs(RF, p2 * 1e5, e.s).h : h1 + 38 * Math.log10(p2 / p1); };
const TC = (h, p) => C(f.ph(h, p).T);
/** Punto de una isobara (de h a h') donde la temperatura llega a T. */
const donde = (p, ha, hb, T) => { let a = ha, b = hb; const s = Math.sign(TC(ha, p) - T); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; Math.sign(TC(m, p) - T) === s ? a = m : b = m; } return a; };
function frio(o) {
  const { Tf, Tc, Q, eta = 1, xmax = 1, calor = false, salto = 4 } = o, pf = psT(Tf - salto - 1), pc = psT(Tc + salto + 1);
  const M = { p1: 2.2, h1: 372, p2: 8, h3: 262, h2: 0, m: 0.03, ...o.pone };
  const ajusta = () => { M.p1 = cl(M.p1, 0.9, 11); M.p2 = cl(M.p2, M.p1 * 1.15, 29); M.h1 = cl(M.h1, 330, 440); M.h3 = cl(M.h3, 170, f.satR(M.p2).hv); if (eta >= 1) M.h2 = h2s(M.h1, M.p1, M.p2); else M.h2 = cl(M.h2 || h2s(M.h1, M.p1, M.p2) + 3, h2s(M.h1, M.p1, M.p2), 466); };
  const isen = (h, a, b) => seg(t => { const p = a * (b / a) ** t; return [h2s(h, a, p), p]; }, 0, 1, 36);
  ajusta();
  const real = () => { const s = h2s(M.h1, M.p1, M.p2), h2 = M.h1 + (s - M.h1) / eta; return { s, h2, q: M.h1 - M.h3, w: h2 - M.h1, qc: h2 - M.h3, Q: M.m * (M.h1 - M.h3), W: M.m * (h2 - M.h1), Qc: M.m * (h2 - M.h3), rinde: calor ? (h2 - M.h3) / (h2 - M.h1) : (M.h1 - M.h3) / (h2 - M.h1), x4: f.ph(M.h3, M.p1).x }; };
  const mejor = (() => { const h1 = f.satR(pf).hv + 5, h3 = f.satR(pc).hl - 6, h2 = h1 + (h2s(h1, pf, pc) - h1) / eta; return (calor ? h2 - h3 : h1 - h3) / (h2 - h1); })();
  return { tipo: 'frio', o, M, ajusta, real, mejor, caudal: { min: 0.004, max: 0.14, paso: 0.0005, u: 'kg/s', cifras: 3 },
    laminas: [{ T: Tc, dice: `${o.nc || 'cocina'}, ${n(Tc)} °C` }, { T: Tf, dice: `${o.nf || 'nevera'}, ${n(Tf)} °C`, frio: true }],
    marcas: [
      { id: 1, nombre: 'Salida del evaporador', en: () => [M.h1, M.p1], pon: (h, p) => { M.p1 = p; M.h1 = h; } },
      { id: 2, nombre: eta < 1 ? 'Salida real del compresor' : 'Salida del compresor', en: () => [M.h2, M.p2], pon: (h, p) => { M.p2 = p; if (eta < 1) M.h2 = h; } },
      { id: 3, nombre: 'Salida del condensador', en: () => [M.h3, M.p2], pon: h => { M.h3 = h; } }],
    previsto: () => [{ k: 'isentropica', p: eta < 1 ? recta([M.h1, M.p1], [M.h2, M.p2]) : isen(M.h1, M.p1, M.p2) }, { k: 'isobara', p: recta([M.h2, M.p2], [M.h3, M.p2]) }, { k: 'isentalpica', p: seg(t => [M.h3, M.p2 * (M.p1 / M.p2) ** t], 0, 1, 40) }, { k: 'isobara', p: recta([M.h3, M.p1], [M.h1, M.p1]) }],
    vuela() {
      const R = real(), T = [], s1 = f.satR(M.p1), s2 = f.satR(M.p2), fin = (cod, voz, extra) => ({ tramos: T, fallo: { cod, voz, ...extra }, R });
      if (M.h1 < s1.hv - 0.4) { T.push({ k: 'isentropica', p: isen(M.h1, M.p1, M.p2).slice(0, 9) }); return fin('liquido', 'Entra líquido en el compresor. La marca 1 tiene que estar fuera de la campana.', { cota: [[M.h1, M.p1], [s1.hv, M.p1]] }); }
      const p12 = eta < 1 ? recta([M.h1, M.p1], [R.h2, M.p2]) : isen(M.h1, M.p1, M.p2); T.push({ k: 'isentropica', p: p12 });
      if (M.p2 > 26) return fin('sello', 'Más de 26 bar: salta la válvula de seguridad.');
      if (eta < 1 && Math.abs(M.h2 - R.h2) > Math.max(0.09 * (R.h2 - M.h1), 1.4)) return fin('gancho', M.h2 < R.h2 ? 'Con las pérdidas del compresor sale más caliente que tu marca 2.' : 'Sale menos caliente que tu marca 2.', { cota: [[M.h2, M.p2], [R.h2, M.p2]] });
      const Ts = C(s2.T), h2 = R.h2;
      if (TC(h2, M.p2) < Tc) return fin('templado', `Sale del compresor más frío que ${o.dc || 'la cocina'}, así que no puede soltar calor. Sube la marca 2.`);
      if (Ts < Tc + salto || TC(M.h3, M.p2) < Tc) { const h = Ts < Tc ? donde(M.p2, h2, M.h3, Tc) : Ts < Tc + salto ? s2.hl + (s2.hv - s2.hl) * 0.55 : donde(M.p2, h2, M.h3, Tc); T.push({ k: 'isobara', p: recta([h2, M.p2], [h, M.p2]) }); return fin('atasco', Ts < Tc ? `Aquí ya está a la temperatura de ${o.dc || 'la cocina'} y deja de soltar calor sin haber condensado. Sube la marca 2.` : Ts < Tc + salto ? 'Hay menos de 4 grados de diferencia con fuera y no le da tiempo a condensar. Sube un poco la marca 2.' : `La marca 3 está más fría que ${o.dc || 'la cocina'}. No se puede enfriar por debajo de eso.`); }
      T.push({ k: 'isobara', p: recta([h2, M.p2], [M.h3, M.p2]) });
      if (M.h3 > s2.hl + 0.6) return fin('burbujas', 'Llega a la válvula con vapor sin condensar. Lleva la marca 3 hasta el borde izquierdo de la campana.', { cota: [[M.h3, M.p2], [s2.hl, M.p2]] });
      T.push({ k: 'isentalpica', p: seg(t => [M.h3, M.p2 * (M.p1 / M.p2) ** t], 0, 1, 40) });
      if (R.x4 > xmax + 0.004) return fin('titulo', `Tras la válvula queda un ${n(R.x4 * 100, 2)} % de vapor y el máximo es ${n(xmax * 100, 2)} %. Enfría más antes de la válvula.`);
      if (C(s1.T) > Tf - salto) { T.push({ k: 'isobara', p: recta([M.h3, M.p1], [M.h3 + 14, M.p1]) }); return fin('tibio', C(s1.T) > Tf ? `Se evapora a ${g1(s1.T)} y ${o.df || 'la nevera'} está a ${n(Tf)} °C, así que no le quita calor. Baja la marca 1.` : 'Se evapora a menos de 4 grados de lo que quiere enfriar. Baja un poco la marca 1.'); }
      if (TC(M.h1, M.p1) > Tf) { T.push({ k: 'isobara', p: recta([M.h3, M.p1], [donde(M.p1, M.h3, M.h1, Tf), M.p1]) }); return fin('caro', `La marca 1 está más caliente que ${o.df || 'la nevera'}. Muévela a la izquierda, por debajo de la línea azul.`); }
      T.push({ k: 'isobara', p: recta([M.h3, M.p1], [M.h1, M.p1]) });
      if (Q) { const da = calor ? R.Qc : R.Q; if (da < Q * 0.965) return fin('poco', 'El ciclo cierra, pero falta potencia. Sube el caudal.', { suave: true }); if (da > Q * 1.035) return fin('mucho', 'El ciclo cierra, pero sobra potencia. Baja el caudal.', { suave: true }); }
      return { tramos: T, fallo: null, R };
    },
    cuenta: R => [[3, `${n(R.Q, 3)} kW = ${n(M.m, 3)} · (${n(M.h1, 3)} − ${n(M.h3, 3)})`], [0, `${n(R.W, 3)} kW = ${n(M.m, 3)} · (${n(R.h2, 3)} − ${n(M.h1, 3)})`], ...(calor ? [[1, `${n(R.Qc, 3)} kW = ${n(M.m, 3)} · (${n(R.h2, 3)} − ${n(M.h3, 3)})`]] : [])],
    tira: R => [[calor ? 'Calor' : 'Frío', n(calor ? R.Qc : R.Q, 3) + ' kW'], ['Compresor', n(R.W, 3) + ' kW'], ['Eficiencia ε', n(R.rinde, 3)]],
    lee: (i, ver) => { const [h, p] = [[M.h1, M.p1], [M.h2, M.p2], [M.h3, M.p2]][i], e = f.ph(h, p); return [['manómetro', n(p, 3) + ' bar'], ...(ver > 0 ? [['termómetro', g1(e.T)]] : []), ...(ver > 1 ? [['energía', n(h, 3) + ' kJ/kg']] : [])]; }, regla: 'h' };
}

// ---------- El Cañón (s en kJ/(kg K), T en K, p en bar)
const isob = (p, a, b) => seg(T => [f.sTp(T, p), T], a, b, 48);
function gas(o) {
  const { T1 = 300, p1 = 1, Tmax = 1400, ec = 1, et = 1, W, wmin, qmax, regen, etapas, cabina, piFija } = o, K = f.K, cp = f.CP;
  const M = { pi: 4, T2: 0, T3: 900, T4: 0, Tr: 0, px: 1.5, m: 10, ...o.pone }; if (piFija) M.pi = piFija;
  const T2de = () => { if (!etapas) return T1 + T1 * (M.pi ** K - 1) / ec; const x = M.px / p1; return T1 + T1 * ((M.pi / x) ** K - 1) / ec; }, T4de = () => M.T3 - M.T3 * (1 - M.pi ** -K) * et;
  const ajusta = () => { M.pi = piFija || cl(M.pi, 1.4, 60); if (etapas) M.px = cl(M.px, p1 * 1.1, M.pi * p1 / 1.1); const s2 = etapas ? T1 * (M.pi * p1 / M.px) ** K : T1 * M.pi ** K, i4 = () => M.T3 / M.pi ** K; if (ec >= 1) M.T2 = s2; else M.T2 = cl(M.T2 || s2 + 25, s2, 1100); M.T3 = cabina ? cl(M.T3, 230, M.T2) : cl(M.T3, M.T2 + 30, 1950); if (et >= 1) M.T4 = i4(); else M.T4 = cl(M.T4 || i4() + 40, i4(), M.T3); if (regen) M.Tr = cl(M.Tr || M.T2 + 10, M.T2, M.T3 - 20); };
  ajusta(); const p2 = () => M.pi * p1;
  const real = () => { const T2 = T2de(), T4 = T4de(), wc = etapas ? cp * (T1 * ((M.px / p1) ** K - 1) / ec + T2 - T1) : cp * (T2 - T1), wt = cp * (M.T3 - T4), q = cp * (M.T3 - (regen ? M.Tr : T2)), w = wt - wc; return { T2, T4, wc, wt, w, q, eta: w / q, W: M.m * w, Q: M.m * q, atras: wc / wt }; };
  const wbest = (() => { let b = 0; for (let x = 1.5; x < 60; x += .1) b = Math.max(b, cp * (Tmax * (1 - x ** -K) * et - T1 * (x ** K - 1) / ec)); return b; })();
  const etaMejor = (() => { if (cabina || etapas) return 1; let b = 0; for (let x = 1.5; x < 60; x += .1) { const T2 = T1 + T1 * (x ** K - 1) / ec, T4 = Tmax - Tmax * (1 - x ** -K) * et, Tr = regen ? Math.max(T2, T4 - 20) : T2, w = cp * (Tmax - T4 - T2 + T1); if (wmin && w < wmin) continue; b = Math.max(b, w / (cp * (Tmax - Tr))); } return b; })();
  const sube = (T, a, b, e) => { const Ts = T * (b / a) ** K, Tb = T + (Ts - T) / e; return recta([f.sTp(T, a), T], [f.sTp(Tb, b), Tb]); };
  const listaM = [
    ...(etapas ? [{ id: 'x', nombre: 'Presión intermedia', en: () => { const T = ec < 1 ? T1 + T1 * ((M.px / p1) ** K - 1) / ec : T1 * (M.px / p1) ** K; return [f.sTp(T, M.px), T]; }, pon: (s, T) => { M.px = p1 * (cl(T, T1 + 5, 900) / T1) ** (1 / K); } }] : []),
    ...(piFija ? [] : [{ id: 2, nombre: ec < 1 ? 'Salida real del compresor' : 'Salida del compresor', en: () => [f.sTp(M.T2, p2()), M.T2], pon: (s, T) => { if (ec < 1) { M.pi = f.pTs(s, T) / p1; M.T2 = T; } else M.pi = (cl(T, T1 + 10, 1100) / T1) ** (1 / K); } }]),
    ...(regen ? [{ id: 'r', nombre: 'Salida del regenerador', en: () => [f.sTp(M.Tr, p2()), M.Tr], pon: (s, T) => { M.Tr = T; } }] : []),
    { id: 3, nombre: cabina ? 'Salida del enfriador' : 'Fin de la combustión', en: () => [f.sTp(M.T3, p2()), M.T3], pon: (s, T) => { M.T3 = T; } },
    ...(et < 1 ? [{ id: 4, nombre: 'Salida real de la turbina', en: () => [f.sTp(M.T4, p1), M.T4], pon: (s, T) => { M.T4 = T; } }] : [])];
  return { tipo: 'gas', o, M, ajusta, real, mejor: etaMejor, wbest, caudal: W ? { min: 1, max: 60, paso: 0.1, u: 'kg/s', cifras: 3 } : null,
    muros: [{ T: T1, dice: `entrada, ${n(T1)} K`, frio: true }, ...(cabina ? [] : [{ T: Tmax, dice: `límite de las palas, ${n(Tmax)} K` }])], marcas: listaM,
    previsto: () => [...(etapas ? [{ k: 'isentropica', p: recta([f.sTp(T1, p1), T1], listaM[0].en()) }, { k: 'isobara', p: isob(M.px, listaM[0].en()[1], T1) }, { k: 'isentropica', p: recta([f.sTp(T1, M.px), T1], [f.sTp(M.T2, p2()), M.T2]) }] : [{ k: 'isentropica', p: recta([f.sTp(T1, p1), T1], [f.sTp(M.T2, p2()), M.T2]) }]), { k: 'isobara', p: isob(p2(), M.T2, M.T3) }, { k: 'isentropica', p: recta([f.sTp(M.T3, p2()), M.T3], [f.sTp(M.T4, p1), M.T4]) }, { k: 'isobara', p: isob(p1, M.T4, T1) }],
    vuela() {
      const R = real(), T = [], fin = (cod, voz, x) => ({ tramos: T, fallo: { cod, voz, ...x }, R });
      if (etapas) { const Ta = T1 + T1 * ((M.px / p1) ** K - 1) / ec; T.push({ k: 'isentropica', p: sube(T1, p1, M.px, ec) }, { k: 'isobara', p: isob(M.px, Ta, T1) }, { k: 'isentropica', p: sube(T1, M.px, p2(), ec) }); const min = 2 * cp * T1 * (M.pi ** (K / 2) - 1) / ec; if (R.wc > min * 1.012) return fin('reparto', M.px / p1 > Math.sqrt(M.pi) ? 'Gastas de más: la primera etapa comprime demasiado.' : 'Gastas de más: la segunda etapa comprime demasiado.', { suave: true }); }
      else T.push({ k: 'isentropica', p: sube(T1, p1, p2(), ec) });
      if (ec < 1 && !etapas && Math.abs(M.T2 - R.T2) > Math.max(6, .035 * (R.T2 - T1))) return fin('gancho', M.T2 < R.T2 ? 'Con las pérdidas del compresor el aire sale más caliente que tu marca.' : 'El aire sale menos caliente que tu marca.', { cota: [[f.sTp(M.T2, p2()), M.T2], [f.sTp(R.T2, p2()), R.T2]] });
      if (cabina) { if (M.T3 < T1 + 6) { T.push({ k: 'isobara', p: isob(p2(), R.T2, T1 + 6) }); return fin('atasco', 'Se enfría con aire de la calle: no puede bajar de esa temperatura.'); } T.push({ k: 'isobara', p: isob(p2(), R.T2, M.T3) }); }
      else {
        if (regen) { const tope = R.T4 - 15; if (tope < R.T2 + 5) { T.push({ k: 'isobara', p: isob(p2(), R.T2, R.T2 + 25) }); return fin('alreves', 'El escape sale más frío que el aire comprimido, así que no puede calentarlo. Baja la presión.'); } if (M.Tr > tope) { T.push({ k: 'isobara', p: isob(p2(), R.T2, tope) }); return fin('escape', `El escape sale a ${n(R.T4, 3)} K y no puede calentar el aire por encima de eso.`, { cota: [[f.sTp(tope, p2()), tope], [f.sTp(M.Tr, p2()), M.Tr]] }); } }
        if (M.T3 > Tmax * 1.004) { T.push({ k: 'isobara', p: isob(p2(), R.T2, Tmax) }); return fin('palas', 'Has pasado la temperatura máxima de las palas.'); }
        T.push({ k: 'isobara', p: isob(p2(), R.T2, M.T3) }); }
      T.push({ k: 'isentropica', p: recta([f.sTp(M.T3, p2()), M.T3], [f.sTp(R.T4, p1), R.T4]) });
      if (et < 1 && Math.abs(M.T4 - R.T4) > Math.max(6, .035 * (M.T3 - R.T4))) return fin('gancho', M.T4 < R.T4 ? 'Con las pérdidas de la turbina el aire sale más caliente que tu marca.' : 'El aire sale más frío que tu marca.', { cota: [[f.sTp(M.T4, p1), M.T4], [f.sTp(R.T4, p1), R.T4]] });
      if (cabina) { if (Math.abs(R.T4 - cabina) > 2.5) return fin(R.T4 > cabina ? 'calor' : 'hielo', R.T4 > cabina ? `Sale a ${n(C(R.T4), 2)} °C y hace falta más frío. Comprime más.` : `Sale a ${n(C(R.T4), 2)} °C, demasiado frío. Comprime menos.`, { suave: true }); return { tramos: T, fallo: null, R }; }
      T.push({ k: 'isobara', p: isob(p1, R.T4, T1) });
      if (R.w <= 0) return fin('seco', 'La turbina da menos trabajo del que gasta el compresor.');
      if (wmin && R.w < wmin) return fin('flojo', M.T3 < Tmax * .97 ? 'Da poco trabajo. Puedes quemar más antes de llegar al límite de las palas.' : M.pi > (Tmax / T1) ** (1 / (2 * K)) ? 'Da poco trabajo: con tanta presión, el compresor gasta casi todo.' : 'Da poco trabajo: comprime más.', { suave: true });
      if (qmax && R.q > qmax) return fin('gaston', 'Da el trabajo, pero gasta demasiado combustible.', { suave: true });
      if (W) { if (R.W < W * .97) return fin('poco', 'El ciclo cierra, pero falta potencia. Sube el caudal.', { suave: true }); if (R.W > W * 1.03) return fin('mucho', 'El ciclo cierra, pero sobra potencia. Baja el caudal.', { suave: true }); }
      return { tramos: T, fallo: null, R };
    },
    cuenta: R => cabina ? [[0, `${n(R.wc, 3)} = 1,0045 · (${n(R.T2, 3)} − ${n(T1, 3)})`], [2, `${n(R.wt, 3)} = 1,0045 · (${n(M.T3, 3)} − ${n(R.T4, 3)})`]] : [[0, `compresor: ${n(R.wc, 3)} kJ/kg`], [etapas ? 3 : 1, `calor: ${n(R.q, 3)} = 1,0045 · (${n(M.T3, 4)} − ${n(regen ? M.Tr : R.T2, 3)})`], [etapas ? 4 : 2, `turbina: ${n(R.wt, 3)} = 1,0045 · (${n(M.T3, 4)} − ${n(R.T4, 3)})`]],
    tira: R => cabina ? [['Aire a la cabina', n(C(R.T4), 2) + ' °C'], ['Gasta', n(R.wc - R.wt, 3) + ' kJ/kg']] : [['Neto', W ? n(R.W, 3) + ' kW' : n(R.w, 3) + ' kJ/kg'], ['Se lleva el compresor', n(R.atras * 100, 2) + ' %'], ['Rendimiento', n(R.eta * 100, 3) + ' %']],
    lee: (i, ver) => { const [s, T] = listaM[i].en(); return [['termómetro', n(T, 4) + ' K'], ...(ver > 0 ? [['manómetro', n(f.pTs(s, T), 3) + ' bar']] : [])]; }, regla: 'T' };
}
const az = (r, a, b, p, v) => r ? entre(r, a, b, p) : v;
/** ver: 2 lo ves todo, 1 sin la energía, 0 a pelo */
export const LINEAS = [
  { id: 'nevera', sitio: 'refrigerante', nombre: 'Nevera', clave: 'fases/ciclo-verano', teo: 'maquina', ver: 2, voz: 'Haz que el fluido pase por encima de la cocina y por debajo de la nevera.', hace: 'El fluido coge calor en la nevera y lo suelta en la cocina.', crea: () => frio({ Tf: 6, Tc: 26, Q: 0, pone: { p1: 4.6, h1: 372, p2: 6.2, h3: 240 } }) },
  { id: 'helados', sitio: 'refrigerante', nombre: 'Vitrina de helados', clave: 'fases/ciclo-verano', teo: 'eficiencia', ver: 2, voz: 'La potencia es el caudal por lo que cambia la energía de cada kilo.', hace: '', crea: r => { const Tf = az(r, 10, 16, 1, 15), Tc = az(r, 32, 44, 1, 38), Q = az(r, 3, 9, .5, 5); return { ...frio({ Tf, Tc, Q, nc: 'calle', dc: 'la calle', nf: 'vitrina', df: 'la vitrina' }), pide: `${n(Q)} kW de frío` }; } },
  { id: 'asfalto', sitio: 'refrigerante', nombre: 'Aire de un coche', clave: 'fases/ciclo-condensador-caliente', teo: 'carnot', ver: 1, voz: 'El calor se suelta debajo del capó.', hace: 'Con más diferencia de temperaturas, el compresor gasta más para el mismo frío.', crea: r => { const Tf = az(r, 12, 18, 1, 15), Tc = az(r, 54, 64, 1, 62), Q = az(r, 2.5, 5, .25, 3.75); return { ...frio({ Tf, Tc, Q, nc: 'bajo el capó', dc: 'el capó', nf: 'habitáculo', df: 'el habitáculo' }), pide: `${n(Q)} kW de frío` }; } },
  { id: 'invierno', sitio: 'refrigerante', nombre: 'Bomba de calor', clave: 'fases/bomba-calor-invierno', teo: 'bomba-calor', ver: 1, voz: 'Mismo ciclo que la nevera. Ahora cuenta el calor que se suelta.', hace: 'La mayor parte del calor viene de la calle.', crea: r => { const Tf = az(r, 1, 7, 1, 5), Tc = az(r, 21, 35, 1, 30), Q = az(r, 4, 9, .5, 6); return { ...frio({ Tf, Tc, Q, calor: true, nc: 'radiador', dc: 'el radiador', nf: 'calle', df: 'la calle' }), pide: `${n(Q)} kW de calor` }; } },
  { id: 'viejo', sitio: 'refrigerante', nombre: 'Compresor con pérdidas', clave: 'fases/compresor-real-frigorifico', teo: 'compresor-real', ver: 1, voz: 'Este compresor calienta más que uno ideal. Pon la marca 2 donde salga de verdad.', hace: '', crea: r => { const Tf = az(r, 10, 16, 1, 15), Tc = az(r, 32, 44, 1, 38), Q = az(r, 3, 8, .5, 5), eta = az(r, .65, .85, .05, .8); return { ...frio({ Tf, Tc, Q, eta, nc: 'calle', dc: 'la calle', nf: 'cámara', df: 'la cámara' }), pide: `${n(Q)} kW de frío`, pines: [pin('placa', 'rendimiento isentrópico', n(eta), 0)] }; } },
  { id: 'burbujas', sitio: 'refrigerante', nombre: 'Poco vapor en la válvula', clave: 'fases/subenfriar-flash', teo: 'sobre-sub', ver: 1, voz: 'El vapor que se forma en la válvula ya no enfría.', hace: 'Enfriar más el líquido aumenta el frío que da cada kilo.', crea: r => { const Tf = az(r, 9, 14, 1, 12), Tc = az(r, 25, 29, 1, 28), Q = az(r, 3, 8, .5, 4), xmax = az(r, .23, .27, .01, .24); return { ...frio({ Tf, Tc, Q, xmax, nc: 'taller', dc: 'el taller', nf: 'cámara', df: 'la cámara' }), pide: `${n(Q)} kW de frío, máximo ${n(xmax * 100)} % de vapor tras la válvula` }; } },
  { id: 'arranque', sitio: 'brayton', nombre: 'Motor básico', clave: 'brayton/brayton-ideal', teo: 'rend-ideal', ver: 1, voz: 'Comprime, calienta y expande.', hace: 'El área del ciclo es el trabajo que queda.', crea: () => gas({ Tmax: 1400, wmin: 150, pone: { pi: 2.2, T3: 640 } }) },
  { id: 'justo', sitio: 'brayton', nombre: 'Trabajo máximo', clave: 'brayton/brayton-max-trabajo', teo: 'max-ideal', ver: 1, voz: 'Hay una presión con la que el trabajo es máximo.', hace: 'Con el trabajo máximo, compresor y turbina sacan el aire a la misma temperatura.', crea: r => { const T1 = az(r, 280, 305, 5, 300), Tmax = az(r, 1200, 1700, 50, 1500), g = gas({ T1, Tmax, wmin: 0 }), x = gas({ T1, Tmax, wmin: g.wbest * .992 }); return { ...x, pide: `${n(g.wbest * .992, 3)} kJ/kg` }; } },
  { id: 'roce', sitio: 'brayton', nombre: 'Motor con pérdidas', clave: 'brayton/brayton-real', teo: 'ciclo-real', ver: 1, voz: 'Pon las marcas donde salgan de verdad el compresor y la turbina.', hace: '', crea: r => { const T1 = az(r, 280, 305, 5, 300), Tmax = az(r, 1300, 1650, 50, 1400), ec = az(r, .78, .88, .01, .82), et = az(r, .82, .9, .01, .86), W = az(r, 1000, 5000, 250, 2000); return { ...gas({ T1, Tmax, ec, et, W }), pide: `${n(W)} kW en el eje`, pines: [pin('placa', 'rendimiento isentrópico', n(ec), 0), pin('placa', 'rendimiento isentrópico', n(et), 2)] }; } },
  { id: 'escape', sitio: 'brayton', nombre: 'Regenerador', clave: 'brayton/brayton-regenerado', teo: 'regeneracion', ver: 1, voz: 'El escape puede calentar el aire antes de la combustión.', hace: 'Con regenerador interesa una presión baja.', crea: r => { const T1 = az(r, 285, 300, 5, 300), Tmax = az(r, 1250, 1500, 50, 1400), wmin = az(r, 240, 290, 10, 260); let q = 1e9; for (let x = 2; x < 20; x += .1) { const T2 = T1 * x ** f.K, T4 = Tmax / x ** f.K, w = f.CP * (Tmax - T4 - T2 + T1); if (w >= wmin * 1.02) q = Math.min(q, f.CP * (Tmax - Math.max(T2, T4 - 22))); } const qmax = Math.ceil(q * 1.05 / 10) * 10; return { ...gas({ T1, Tmax, regen: true, wmin, qmax }), pide: `${n(wmin)} kJ/kg con menos de ${n(qmax)} de combustible` }; } },
  { id: 'dossaltos', sitio: 'brayton', nombre: 'Compresión en dos etapas', clave: 'brayton/brayton-etapas', teo: 'presion-intermedia', ver: 1, voz: 'Enfriar a mitad reduce el trabajo. Elige a qué presión parar.', hace: 'El mínimo sale con la misma relación de presiones en las dos etapas.', crea: r => { const T1 = az(r, 285, 300, 5, 300), Tmax = az(r, 1300, 1500, 50, 1400), pi = az(r, 9, 25, 1, 16); return { ...gas({ T1, Tmax, etapas: true, piFija: pi, pone: { px: 1.7, T3: 1200 } }), pide: `${n(pi)} bar con el mínimo trabajo` }; } },
  { id: 'cabina', sitio: 'brayton', nombre: 'Aire de cabina', clave: 'brayton/brayton-inverso-cabina', teo: 'inverso', ver: 1, voz: 'Se comprime, se enfría con aire de la calle y se expande.', hace: 'Al expandirse da trabajo y se enfría.', crea: r => { const T1 = az(r, 300, 312, 2, 306), et = az(r, .78, .88, .02, .84), ec = az(r, .78, .86, .02, .82), To = az(r, 274, 284, 2, 278); return { ...gas({ T1, ec, et, cabina: To, pone: { pi: 1.6, T3: 345 } }), pide: `aire a ${n(+C(To).toFixed(0))} °C`, pines: [pin('placa', 'rendimiento isentrópico', n(ec), 0), pin('placa', 'rendimiento isentrópico', n(et), 2)] }; } }];
export const linea = id => LINEAS.find(l => l.id === id);
/** Dorado, plata o cobre según lo cerca que quede del mejor rendimiento posible. */
export function medalla(reto, R) { if (reto.tipo === 'gas' && (reto.o.etapas || reto.o.cabina)) return 3; const q = (reto.tipo === 'frio' ? R.rinde : R.eta) / reto.mejor; if (reto.tipo === 'gas' && reto.o.wmin > reto.wbest * .97) return 3; return q > .93 ? 3 : q > .8 ? 2 : 1; }
/** Recorta un tramo para que su salida valga. Solución de referencia, para pruebas y para «enséñamelo». */
export function resuelve(R) {
  const { M, o } = R; if (R.tipo === 'frio') { M.p1 = psT(o.Tf - 5); M.h1 = f.satR(M.p1).hv + 2.4; M.p2 = psT(o.Tc + 5.2); let h = f.satR(M.p2).hl - 2; while (TC(h, M.p2) > o.Tc + .6 && (o.xmax ?? 1) < f.ph(h, M.p1).x + .003) h -= .5; M.h3 = h; M.h2 = 0; R.ajusta(); M.h2 = R.real().h2; if (o.Q) M.m = o.Q / (o.calor ? R.real().qc : R.real().q); }
  else { const T1 = o.T1 || 300, Tm = o.Tmax || 1400; M.T3 = Tm; if (o.etapas) M.px = Math.sqrt(o.piFija); else if (o.cabina) { M.T3 = T1 + 8; for (M.pi = 1.4; M.pi < 8 && M.T3 - M.T3 * (1 - M.pi ** -f.K) * o.et > o.cabina; M.pi += .01); } else if (o.regen) { let b = 1e9, bp = 3; for (let x = 2; x < 20; x += .05) { M.pi = x; M.T2 = M.T4 = 0; M.T3 = Tm; M.Tr = 0; R.ajusta(); M.Tr = Math.max(R.real().T4 - 20, R.real().T2 + 1); const q = R.real(); if (q.w > o.wmin * 1.01 && q.q < b && q.T4 - 20 > q.T2) { b = q.q; bp = x; } } M.pi = bp; } else M.pi = (Tm / T1 * (o.ec || 1) * (o.et || 1)) ** (1 / (2 * f.K)); M.T2 = M.T4 = 0; R.ajusta(); if (o.cabina) M.T3 = T1 + 8; M.T2 = R.real().T2; M.T4 = R.real().T4; if (o.regen) M.Tr = R.real().T4 - 20; if (o.W) M.m = o.W / R.real().w; }
  R.ajusta(); return R;
}
