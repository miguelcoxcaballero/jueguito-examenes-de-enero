// Los sitios. Cada uno es un diagrama real: (a,b) son los ejes y la altura es una función de estado.
import * as f from './fisica.js';
export const ANCHO = 2600, FONDO = 1800;
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
export const rampa = (...c) => { const k = c.map(hex); return t => { const x = Math.min(0.9999, Math.max(0, t)) * (k.length - 1), i = x | 0, u = x - i; return k[i].map((v, j) => v + (k[i + 1][j] - v) * u); }; };
const mezclaC = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lin = (min, max) => ({ min, max, a: v => (v - min) / (max - min), de: t => min + t * (max - min) }), log = (min, max) => ({ min, max, log: true, a: v => Math.log(v / min) / Math.log(max / min), de: t => min * (max / min) ** t });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Índice continuo de una lista de niveles: entero justo en cada isolínea. */
export function indice(niv, v, g = x => x) { const n = niv.length; if (v <= niv[0]) { const d = g(niv[1]) - g(niv[0]); return Math.max(-0.999, (g(v) - g(niv[0])) / d); } if (v >= niv[n - 1]) { const d = g(niv[n - 1]) - g(niv[n - 2]); return n - 1 + Math.min(0.999, (g(v) - g(niv[n - 1])) / d); } let i = 0; while (niv[i + 1] < v) i++; return i + (g(v) - g(niv[i])) / (g(niv[i + 1]) - g(niv[i])); }
const rango = (a, b, p) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => +(a + i * p).toFixed(6));
const P = { isobara: '#2b2f33', isentropica: '#b3261e', isoterma: '#7a5a1e', isentalpica: '#1f5f99', isocora: '#5c4a78' };
const pr = (id, q, extra = {}) => ({ id, color: P[id], q, ...extra });
const lnp = (s, T) => Math.log(f.pTs(s, T));

const calorTs = (o) => ({ ejeX: { s: 's', u: 'kJ/(kg K)', nombre: 'Entropía', ...lin(...o.s), ticks: o.ts }, ejeY: { s: 'T', u: 'K', nombre: 'Temperatura', ...lin(...o.T), ticks: o.tT },
  alt: { s: 'p', u: 'bar', nombre: 'Presión', f: (s, T) => clamp(f.pTs(s, T), o.p[0], o.p[1]), t: v => Math.log(v / o.p[0]) / Math.log(o.p[1] / o.p[0]), niveles: o.niv, g: Math.log, mayor: v => /^[15]/.test(String(v).replace(/^0\.0*/, '')) },
  mag: { T: (s, T) => T, p: f.pTs, s: s => s, h: (s, T) => f.CP * T, v: (s, T) => f.R * T / f.pTs(s, T) / 100 },
  procesos: [pr('isobara', lnp), pr('isentropica', s => s), pr('isoterma', (s, T) => T / 300), pr('isocora', (s, T) => Math.log(T) - lnp(s, T))], Hmax: 460 });

export const MUNDOS = [
  { id: 'brayton', tema: 'brayton', nombre: 'Cañón Brayton', eje: 'Diagrama T-s del ciclo', lema: 'Sube por la isentrópica, corre por la isobara, baja y vuelve.',
    ...calorTs({ s: [-0.55, 1.75], ts: rango(-0.4, 1.6, 0.2), T: [220, 2000], tT: rango(400, 2000, 200), p: [0.3, 90], niv: [0.5, 0.7, 1, 1.5, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70] }),
    pinta: null, colorea: (() => { const r = rampa('#84905f', '#a89c69', '#be9763', '#b37850', '#c4946c', '#e2d2ba'); return (s, T, t) => r(0.12 + 0.55 * (T - 220) / 1780 + 0.33 * t); })(), linea: '#6a4029', roca: '#c4a587',
    cielo: { alto: '#5590c0', horizonte: '#e8e6da', suelo: '#d5cdbd', sol: '#fff1da', dir: [0.6, 0.6, -0.45], sombra: '#6d7387', luz: 1.05 }, inicio: [0.3, 520] },
  { id: 'refrigerante', tema: 'fases', nombre: 'La campana', eje: 'Diagrama p-h del R1234yf', lema: 'Compresor por la isentrópica, condensador y evaporador en llano, y la válvula en caída libre.',
    ejeX: { s: 'h', u: 'kJ/kg', nombre: 'Entalpía', ...lin(150, 470), ticks: rango(160, 460, 20) }, ejeY: { s: 'p', u: 'bar', nombre: 'Presión', ...log(0.6, 32), ticks: [1, 2, 3, 4, 5, 7, 10, 15, 20, 30] },
    alt: { s: 'T', u: '°C', nombre: 'Temperatura', f: (h, p) => clamp(f.ph(h, p).T - 273.15, -40, 130), t: v => (v + 40) / 170, niveles: rango(-40, 130, 10), mayor: v => v % 50 === 0 },
    iso2: { f: (h, p) => { const e = f.ph(h, p); return e.fase === 'mezcla' ? e.x * 10 : e.fase === 'vapor' ? 10 : 0; }, niveles: [1, 2, 3, 4, 5, 6, 7, 8, 9], s: 'x', fmt: v => v < 10 ? 'x=' + (v / 10).toString().replace('.', ',') : null },
    mag: { h: h => h, p: (h, p) => p, T: (h, p) => f.ph(h, p).T, t: (h, p) => f.ph(h, p).T - 273.15, s: (h, p) => f.ph(h, p).s, x: (h, p) => f.ph(h, p).x },
    procesos: [pr('isobara', (h, p) => Math.log(p)), pr('isentropica', (h, p) => f.ph(h, p).s * 3), pr('isentalpica', h => h / 60), pr('isoterma', (h, p) => f.ph(h, p).T / 30, { solo: (h, p) => f.ph(h, p).fase === 'vapor' })], Hmax: 500,
    colorea: (() => { const r = rampa('#5c8063', '#7c9466', '#a3a271', '#bda578', '#b98a62', '#d8c8ae'), d = hex('#76a6b6'); return (h, p, t) => { const s = f.satR(p); return mezclaC(r(t), d, 0.8 * sm(-7, 7, s.hv - h) * sm(-7, 7, h - s.hl)); }; })(), linea: '#6d4a2f', roca: '#b7a98f',
    cielo: { alto: '#4b86b8', horizonte: '#dde8ea', suelo: '#c9cfc6', sol: '#fff4e0', dir: [-0.55, 0.62, -0.42], sombra: '#5f7488', luz: 1.05 }, inicio: [380, 4] },
];
export const mundo = id => MUNDOS.find(m => m.id === id);
/** Conversión diagrama ↔ metros. */
export const aX = (m, a) => (m.ejeX.a(a) - 0.5) * ANCHO, aZ = (m, b) => (0.5 - m.ejeY.a(b)) * FONDO;
export const deX = (m, x) => m.ejeX.de(x / ANCHO + 0.5), deZ = (m, z) => m.ejeY.de(0.5 - z / FONDO);
/** Altura en metros (terrazas incluidas) para un valor de la magnitud vertical. */
export function alturaV(m, v) {
  const A = m.alt, L = indice(A.niveles, v, A.g), t = clamp(A.t(v), 0, 1), i = Math.floor(L), n = A.niveles.length, tn = k => k < 0 ? 0 : k >= n ? 1 : clamp(A.t(A.niveles[k]), 0, 1), t0 = tn(i), esc = t0 + (tn(i + 1) - t0) * sm(0.8, 1, L - i), K = m.terr ?? 0.64;
  return { y: ((1 - K) * t + K * esc) * m.Hmax, L, t, v };
}
export function relieve(m, a, b) { const r = alturaV(m, m.alt.f(a, b)); if (m.baja) r.y += (m.fondoBaja - r.y) * m.baja(a, b); return r; }
