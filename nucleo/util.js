// Utilidades sin dependencias del navegador (las usan el contenido, los juegos y el validador).
/** Aleatorio con semilla en [0,1). */
export function semilla(s) { let h = 1779033703; for (const c of String(s)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Valor en [a,b] redondeado a múltiplos de `paso`. */
export function entre(r, a, b, paso = 1) { const k = Math.floor((b - a) / paso + 1e-9); return +(a + Math.floor(r() * (k + 1)) * paso).toPrecision(12); }
export const elige = (r, lista) => lista[Math.floor(r() * lista.length)];
export function baraja(r, lista) { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
/** Redondea a c cifras significativas. */
export const redondea = (x, c = 4) => +Number(x).toPrecision(c);
/** Número con coma decimal para textos. c = cifras significativas. */
export function n(x, c = 4) {
  if (!Number.isFinite(x)) return '–'; if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 7 || e <= -5) { const [m, k] = x.toExponential(Math.max(0, c - 1)).split('e'); return `${String(+m).replace('.', ',')}·10^${+k}`; }
  const s = String(+x.toPrecision(Math.max(c, Math.min(e + 1, 7)))); const [i, d] = s.split('.');
  const g = i.replace('-', '').length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : i;
  return d ? `${g},${d}` : g;
}
/** Lo mismo dentro de LaTeX. */
export const nt = (x, c = 4) => n(x, c).replace(',', '{,}').replace(/\u202f/g, '\\,').replace(/·10\^(-?\d+)/, '\\cdot10^{$1}');
/** Interpreta lo que teclea el jugador: "1,2e3", "3.4·10^-5", "1/3". */
export function lee(t) {
  let s = String(t).trim().replace(/[\s\u202f]/g, '').replace(/−/g, '-').replace(/[·x×*]10\^\(?(-?\d+)\)?/i, 'e$1');
  if (/,/.test(s)) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const f = s.match(/^(-?[\d.]+(?:e-?\d+)?)\/([\d.]+(?:e-?\d+)?)$/i); if (f) return +f[1] / +f[2];
  return s === '' ? NaN : Number(s);
}
/** Corrige un paso. Devuelve {ok, desvio, msg}. */
export function corrige(paso, x) {
  const v = paso.valor, tolAbs = paso.tolAbs ?? Math.abs(v) * (paso.tol ?? 0.02);
  if (!Number.isFinite(x)) return { ok: false, msg: 'Escribe un número.' };
  const d = Math.abs(x - v); if (d <= tolAbs + 1e-12) return { ok: true, desvio: d / (tolAbs || 1) };
  for (const e of paso.errores || []) if (Math.abs(x - e.valor) <= Math.max(Math.abs(e.valor) * 0.01, 1e-9)) return { ok: false, msg: e.msg, tipico: true };
  if (v && Math.abs(x + v) <= tolAbs) return { ok: false, msg: 'El valor es bueno, pero el signo está cambiado.', tipico: true };
  const q = x / v; for (const k of [1000, 100, 10]) for (const m of [k, 1 / k]) if (Math.abs(q / m - 1) < 0.02) return { ok: false, msg: `Te sale ${m > 1 ? m + ' veces mayor' : Math.round(1 / m) + ' veces menor'}: revisa las unidades (${paso.u}).`, tipico: true };
  if (d < tolAbs * 3) return { ok: false, msg: 'Casi. Guarda más decimales en los pasos intermedios.' };
  return { ok: false, msg: x > v ? 'Te sale demasiado alto.' : 'Te sale demasiado bajo.' };
}
