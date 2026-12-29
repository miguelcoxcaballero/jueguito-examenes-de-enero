// El hilo del juego: qué viene después. Sale de los conceptos del temario, las pruebas de las máquinas y los problemas de examen.
import { CAPITULOS, VA_CON } from './guion.js'; import { APARATOS } from '../banco/rondas.js';
export function creaLinea(X, hecho) {
  const L = [], puesto = new Set(), P2 = x => /P2/.test(x.item.origen || ''), maq = t => CAPITULOS.filter(c => c.tema === t); let cap = 0;
  for (const tema of [...new Set(CAPITULOS.map(c => c.tema))]) {
    const T = X.temas.find(t => t.id === tema), orden = T.conceptos.map(c => c.id), hasta = x => Math.max(...[].concat(x.item.concepto).map(c => orden.indexOf(c))), de = tipo => [...X.porId.values()].filter(x => x.tema === T && x.tipo === tipo), probs = de('problema').sort((a, b) => a.item.nivel - b.item.nivel || P2(b) - P2(a)), ders = de('derivacion').filter(P2), facil = [...new Map([...probs].reverse().map(x => [x.item.receta, x])).values()].reverse(), dichos = new Set(), ms = maq(tema); let m = null;
    const llega = q => { if (m === q) return; m = q; const k = 'm:' + q.m; if (!puesto.has(k)) { puesto.add(k); L.push({ k, t: 'llega', c: q }); } }; llega(ms[0]);
    orden.forEach((c, i) => {
      const rs = Object.keys(VA_CON).filter(r => VA_CON[r] === c && APARATOS.find(a => a.id === r.split('/')[0]).tema === tema); if (rs.length) llega(ms.find(q => q.m === rs[0].split('/')[0])); L.push({ k: `c:${tema}/${c}`, t: 'charla', clave: `${tema}/${c}`, c: m });
      for (const r of rs) { const q = ms.find(q => q.m === r.split('/')[0]); llega(q); L.push({ k: 'r:' + r, t: 'ronda', id: r, c: q }); }
      for (const x of facil) if (hasta(x) === i) { L.push({ k: 'p:' + x.clave, t: 'problema', x, c: m }); }
      const d = ders.find(x => hasta(x) === i && !dichos.has(x.clave)); if (d) { dichos.add(d.clave); L.push({ k: 'd:' + d.clave, t: 'demo', x: d, c: m }); }
    }); cap++;
  }
  return { L, sigue: () => L.find(q => !hecho(q.k)), van: () => L.filter(q => hecho(q.k)).length, capitulo: q => { const l = L.filter(x => x.c.tema === q.c.tema); return [l.filter(x => hecho(x.k)).length, l.length]; } };
}
