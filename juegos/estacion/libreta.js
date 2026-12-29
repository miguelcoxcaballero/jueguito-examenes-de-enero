// Libreta: medidas, dudas y hojas. 
import { el, md } from '../../nucleo/interfaz.js'; import { n as num } from '../../nucleo/util.js'; import { P } from './partida.js'; import { HOJAS, RARAS } from './textos.js'; import { carta } from '../../nucleo/sonido.js';
let abierta = null, pag = 'medido'; export const hayLibreta = () => !!abierta;
export function cierraLibreta() { const a = abierta; abierta = null; a?.x.remove(); a?.alCerrar?.(); }
const marco = (cuerpo, alCerrar, clase = '') => { cierraLibreta(); const x = el('div', { class: 'papelera ' + clase, role: 'dialog', 'aria-label': 'Libreta' }, cuerpo, el('button', { class: 'cierra', onclick: cierraLibreta }, 'Cerrar')); x.addEventListener('pointerdown', e => e.target === x && cierraLibreta()); document.body.append(x); abierta = { x, alCerrar }; carta(); return x; };
export function abreLibreta({ sala, alCerrar, hoja } = {}) {
  if (hoja) pag = hoja; const ind = el('nav'), hojaD = el('article'); const pinta = () => { const vistas = Object.entries(P.raras); const T = [['medido', 'Medidas'], ['raras', 'Sin explicar'], ...P.hojas.map(h => [h, HOJAS[h].t])]; if (!T.some(t => t[0] === pag)) pag = 'medido'; ind.replaceChildren(...T.map(([k, t]) => el('button', { class: k === pag ? 'ya' : '', onclick: () => { pag = k; carta(); pinta(); } }, t)));
    const N = P.notas[sala] || {}; hojaD.innerHTML = pag === 'medido' ? `<h2>Medidas</h2>${Object.keys(N).length ? `<table>${Object.values(N).map(q => `<tr><td>${md(q.n)}</td><td>${num(q.v, 5)} ${q.u}</td></tr>`).join('')}</table>` : '<p>Todavía nada en esta sala. Párate delante de un reloj o una placa y se apunta solo.</p>'}` : pag === 'raras' ? `<h2>Sin explicar</h2>${vistas.length ? vistas.map(([k, v]) => `<p class="${v > 1 ? 'ya' : ''}"><span>${md(RARAS[k].q)}</span>${v > 1 ? `<em>${md(RARAS[k].r)}</em>` : ''}</p>`).join('') : '<p>Nada por ahora.</p>'}` : `<h2>${HOJAS[pag].t}</h2>${HOJAS[pag].l.map(t => `<p>${md(t)}</p>`).join('')}`; };
  pinta(); return marco(el('section', { class: 'libreta' }, ind, hojaD), alCerrar);
}
export const abreCarta = (lineas, alCerrar) => marco(el('section', { class: 'carta' }, lineas.map(t => el('p', {}, t))), alCerrar);
