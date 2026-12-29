// Simulacro: un P2 completo de tres horas, con enunciados como los de verdad.
import { el, md, tex } from '../../nucleo/interfaz.js'; import * as E from '../../nucleo/estudio.js'; import * as S from '../../nucleo/sonido.js'; import { n, nt, lee, corrige, semilla, baraja } from '../../nucleo/util.js';
const $ = document.querySelector.bind(document); let ESC, X, pon, limpia, linea, nodos; const pide = (t, m) => pon('pide', t && el('div', { class: 'pide' }, el('span', { html: `${md(t)}${m ? `<small>${m}</small>` : ''}` }))); const de = (tipo, t) => [...X.porId.values()].filter(x => x.tipo === tipo && (!t || x.tema === t));
function hoja(titulo, origen, cuerpo, datos = []) {
  const ol = el('ol'), d = el('div', {}, el('h1', { html: md(titulo) }), origen ? el('p', { class: 'or' }, origen) : null, el('div', { html: cuerpo }), datos.length ? el('dl', { html: datos.map(x => `<dt>${tex(x.s)}</dt><dd>${n(x.v, 5)} ${x.u === '-' ? '' : x.u}${x.n ? `, ${md(x.n.toLowerCase()[0] === x.n[0] ? x.n : x.n[0].toLowerCase() + x.n.slice(1))}` : ''}</dd>`).join('') }) : null, ol);
  pon('hoja', el('aside', { class: 'hoja', 'aria-label': 'Enunciado' }, d)); S.carta();
}
function cifra(p) {
  if (globalThis.J) J.valor = p.valor;
  return new Promise(ok => {
    const i = el('input', { inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': p.pide }), manda = () => { const x = lee(i.value); if (!Number.isFinite(x)) { i.classList.add('mal'); return; } S.tecla(); ok({ x }); };
    const f = el('form', { onsubmit: e => { e.preventDefault(); manda(); } }, el('label', { html: tex(p.s) + ' =' }), i, el('span', { class: 'u' }, p.u === '-' ? '' : p.u));
    i.addEventListener('input', () => i.classList.remove('mal')); f.append(el('button', { class: 'pb si', type: 'submit' }, 'Anotar')); pon('cifra', el('div', { class: 'cifra' }, f)); i.focus({ preventScroll: true });
  });
}
/* 5 cuestiones de 8 puntos y 2 problemas de 30, como el P2. Sin pistas ni corrección hasta el final. */
export async function simulacro(H) {
  ({ ESC, X, pon, limpia, linea, nodos } = H); let vivo = true; const { barra, portada, salva, guardado } = H; H.corta(() => vivo = false);
  S.despierta(); limpia('titulo', 'fin', 'hoja'); ESC.plano('practica'); barra(true); const t0 = Date.now(), DUR = 3 * 36e5, rl = setInterval(() => { if (!vivo) return clearInterval(rl); const q = Math.max(0, DUR - (Date.now() - t0)), e = $('.tiempo'); if (e) e.textContent = `${q / 36e5 | 0}:${String((q / 6e4 | 0) % 60).padStart(2, '0')}:${String((q / 1e3 | 0) % 60).padStart(2, '0')}`; }, 500);
  const des = l => E.elige(l, 1)[0], ex = l => { const q = l.filter(x => /^P2/.test(x.item.origen || '')); return q.length ? q : l; }, T = id => X.tema(id), corto = id => [...de('problema', T(id)).filter(x => x.item.gen(null).pasos.length <= 4), ...de('derivacion', T(id)).filter(x => x.item.pasos.length <= 5)];
  const largo = ex([...de('problema', T('gases')), ...de('derivacion', T('gases')).filter(x => x.item.pasos.length >= 4)]); const plan = [...['vc', 'brayton', 'mezclas', 'humedo', 'fases'].map(t => ({ it: des(corto(t).length ? corto(t) : de('problema', T(t))), peso: 8 })), { it: des(largo), peso: 30 }, { it: des(ex(de('problema', T('fases')).filter(x => x.item.gen(null).pasos.length >= 5))), peso: 30 }]; const acta = [];
  for (const [k, { it, peso }] of plan.entries()) {
    if (!vivo) return; const x = it.item, nom = k < 5 ? `Cuestión ${k + 1}` : `Problema ${k - 4}`; let bien = 0, tot = 0; const det = [];
    if (it.tipo === 'problema') { const g = x.gen(semilla(Date.now() + k)); tot = g.pasos.length; hoja(`${nom}. ${x.titulo}`, `${peso} puntos de 100`, `<p>${md(g.enunciado)}</p>`, g.datos); for (const p of g.pasos) { pide(p.pide, 'Déjalo en 0 si no lo sabes.'); const c = await cifra(p); if (!vivo) return; const ok = corrige(p, c.x).ok; bien += ok; nodos.hoja.querySelector('ol').append(el('li', { html: `${tex(p.s)} = ${n(c.x)} ${p.u === '-' ? '' : p.u}` })); det.push(`${ok ? 'Bien' : 'Mal'}: ${md(p.pide)}. ${ok ? '' : `Pusiste ${n(c.x)}; era `}${ok ? '' : tex(`${p.s}=${nt(p.valor)}`) + ' ' + (p.u === '-' ? '' : p.u) + ', con ' + tex(p.formula)}`); } }
    else { tot = x.pasos.length; hoja(`${nom}. ${x.titulo}`, `${peso} puntos de 100`, `<p>${md(x.pide)}</p>`); for (const p of x.pasos) { const ops = baraja(Math.random, [{ tex: p.tex, ok: true }, ...p.falsos.slice(0, 3)]); pide(p.objetivo, 'Elige la línea que escribirías.'); await ESC.reparte(ops); const i = await ESC.elige(); if (!vivo) return; bien += !!ops[i].ok; await ESC.juega(i); await ESC.recoge(); nodos.hoja.querySelector('ol').append(el('li', { html: tex(p.tex, true) })); det.push(`${ops[i].ok ? 'Bien' : 'Mal'}: ${md(p.objetivo)}${ops[i].ok ? '' : ' ' + md(ops[i].error || '')}`); } }
    limpia('cifra', 'pide'); E.registra(it.clave, bien === tot ? 1 : bien / tot >= 0.6 ? 0.5 : 0); acta.push({ nom, t: x.titulo, pts: peso * bien / tot, peso, det }); 
  }
  clearInterval(rl); if (!vivo) return; const nota = acta.reduce((s, a) => s + a.pts, 0) / 10, g = guardado(); salva({ juicios: [...(g.juicios || []), { nota, t: Date.now() }].slice(-20) }); limpia('hoja'); barra();
  pon('fin', el('section', { class: 'fin' }, el('h1', {}, `Nota: ${n(Math.round(nota * 10) / 10, 3)}`), el('p', {}, `Has tardado ${Math.round((Date.now() - t0) / 6e4)} minutos.`), el('ul', {}, acta.map(a => el('li', { html: `<details><summary><b>${a.nom}</b>, ${md(a.t)}: ${n(Math.round(a.pts * 10) / 10, 3)} de ${a.peso}</summary>${a.det.map(d => `<p>${d}</p>`).join('')}</details>` }))), el('button', { class: 'pb si', onclick: () => portada() }, 'Volver')));
}
