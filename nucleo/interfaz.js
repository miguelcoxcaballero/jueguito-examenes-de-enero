// Piezas de interfaz comunes: cuaderno de teoría, calculadora, ajustes, cuenta y avisos.
import { md, tex } from './texto.js'; import { n, lee } from './util.js';
import * as G from './guardado.js'; import { nivel } from './estudio.js'; import { volumen } from './sonido.js';
export { md, tex };
export function el(t, a = {}, ...h) { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'html' ? e.innerHTML = v : k in e && k !== 'list' && typeof v !== 'string' ? e[k] = v : e.setAttribute(k, v); e.append(...h.flat().filter(x => x != null)); return e; }
let abiertos = []; export const hayPanel = () => abiertos.length > 0;
export function panel(titulo, cuerpo, { estrecho = false, alCerrar, clase = '' } = {}) {
  const antes = document.activeElement, x = el('div', { class: `jx ${estrecho ? 'estrecho' : ''} ${clase}`, role: 'dialog', 'aria-label': titulo }); const cierra = () => { if (!x.isConnected) return; x.remove(); abiertos = abiertos.filter(p => p !== cierra); antes?.focus?.(); alCerrar?.(); };
  x.append(el('section', {}, el('header', {}, el('h2', {}, titulo), el('button', { class: 'jbot', onclick: cierra }, 'Cerrar')), cuerpo)); x.addEventListener('pointerdown', e => e.target === x && cierra()); document.exitPointerLock?.(); document.body.append(x); abiertos.push(cierra); x.querySelector('button,input')?.focus({ preventScroll: true }); return cierra;
}
addEventListener('keydown', e => { if (e.key === 'Escape' && abiertos.length) { e.stopImmediatePropagation(); abiertos.at(-1)(); } }, true);
export function aviso(t, ms = 3800) { const a = el('div', { class: 'javiso', role: 'status', html: md(t) }); document.querySelectorAll('.javiso').forEach(x => x.remove()); document.body.append(a); setTimeout(() => a.remove(), ms); }
export const barrasNivel = c => el('span', { class: 'jniv', title: `Dominio ${c} de 5` }, [1, 2, 3, 4, 5].map(i => el('i', { class: i <= c ? 's' : '' })));
export function fichaConcepto(c) {
  const f = c.formulas?.map(f => `<div class="jf">${tex(f.tex, true)}<small>${md(f.nombre)}. ${f.modo === 'memoriza' ? 'Memorízala' : 'Dedúcela'}${f.cuando ? ': ' + md(f.cuando) : ''}</small></div>`).join('') || '';
  return `<h2>${md(c.titulo)}</h2><p class="idea">${md(c.idea)}</p>${c.teoria.map(t => `<p>${md(t)}</p>`).join('')}${f}${c.ejemplo ? `<div class="jnota"><b>Ejemplo.</b> ${md(c.ejemplo)}</div>` : ''}${c.trampa ? `<div class="jnota"><b>Trampa.</b> ${md(c.trampa)}</div>` : ''}`;
}
export function cuaderno(examen, { concepto, alCerrar } = {}) {
  const art = el('article'), lista = el('div'), busca = el('input', { type: 'search', placeholder: 'Buscar en la teoría', 'aria-label': 'Buscar' }); let ya = concepto;
  const domC = (t, c) => { const q = t.preguntas.filter(p => p.concepto === c.id); return Math.round(q.reduce((s, p) => s + nivel(`${t.id}/${p.id}`), 0) / Math.max(1, q.length)); };
  const pinta = () => { const q = busca.value.trim().toLowerCase(); lista.replaceChildren(...examen.temas.flatMap(t => { const cs = t.conceptos.filter(c => !q || (c.titulo + c.idea + c.teoria.join(' ')).toLowerCase().includes(q)); return cs.length ? [el('h3', {}, t.titulo), ...cs.map(c => { const k = `${t.id}/${c.id}`; return el('button', { class: k === ya ? 'ya' : '', onclick: () => abre(k) }, el('span', { html: md(c.titulo) }), barrasNivel(domC(t, c))); })] : []; })); };
  const abre = k => { ya = k; const x = examen.porId.get(k); if (!x) return; art.innerHTML = fichaConcepto(x.item); art.scrollTop = 0; pinta(); };
  busca.addEventListener('input', pinta); abre(ya && examen.porId.has(ya) ? ya : `${examen.temas[0].id}/${examen.temas[0].conceptos[0].id}`);
  return panel('Cuaderno de ' + examen.titulo, el('div', { class: 'jq' }, el('nav', {}, busca, lista), art), { alCerrar });
}
/** Evalúa expresiones: 287*300/1e5, ln(2), 1,4^(0,4/1,4), sqrt(9), ans. Sin eval. */
export function calcula(s, ans = 0) {
  let t = s.replace(/\s/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√/g, 'sqrt').toLowerCase(), i = 0;
  const F = { ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, sen: Math.sin, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs };
  const suma = () => { let a = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], b = prod(); a = o === '+' ? a + b : a - b; } return a; };
  const prod = () => { let a = signo(); for (;;) { if (t[i] === '*' || t[i] === '/') { const o = t[i++], b = signo(); a = o === '*' ? a * b : a / b; } else if (i < t.length && /[(a-z]/.test(t[i])) a *= signo(); else return a; } };
  const signo = () => t[i] === '-' ? (i++, -signo()) : t[i] === '+' ? (i++, signo()) : pot();
  const pot = () => { const a = atomo(); if (t[i] === '^') { i++; return a ** signo(); } return a; };
  const atomo = () => { if (t[i] === '(') { i++; const v = suma(); if (t[i] === ')') i++; else if (i < t.length) throw 0; return v; } let m = t.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/); if (m) { i += m[0].length; return +m[0]; } m = t.slice(i).match(/^[a-z]+/); if (!m) throw 0; i += m[0].length; if (m[0] === 'ans') return ans; if (m[0] === 'pi') return Math.PI; if (m[0] === 'e') return Math.E; if (!F[m[0]]) throw 0; return F[m[0]](atomo()); };
  const v = suma(); if (i < t.length || !Number.isFinite(v)) throw new Error('No entiendo la cuenta'); return v;
}
let cal, ans = 0, hist = [];
export function calculadora(ver) {
  if (cal) { const v = ver ?? cal.hidden; cal.hidden = !v; if (v) cal.querySelector('input').focus(); return cal; } if (ver === false) return;
  const ent = el('input', { 'aria-label': 'Cuenta', autocomplete: 'off', spellcheck: 'false', placeholder: '300*8^(0,4/1,4)' }), ol = el('ol');
  const mete = s => { const a = ent.selectionStart ?? ent.value.length; ent.setRangeText(s, a, ent.selectionEnd ?? a, 'end'); ent.focus(); };
  const igual = () => { if (!ent.value.trim()) return; try { const v = calcula(ent.value, ans); ans = v; hist.push([ent.value, v]); const li = el('li', { onclick: () => mete(String(+v.toPrecision(10))) }, el('span', {}, ent.value), el('b', {}, n(v, 6))); ol.append(li); ol.scrollTop = 1e6; ent.value = ''; ent.placeholder = 'ans = ' + n(v, 6); ent.style.borderColor = ''; } catch { ent.style.borderColor = 'var(--mal)'; } };
  ent.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') igual(); if (e.key === 'Escape') calculadora(false); if (e.key === 'ArrowUp' && hist.length) ent.value = hist.at(-1)[0]; });
  const cab = el('div', { class: 'cab' }, 'Calculadora', el('button', { 'aria-label': 'Cerrar calculadora', onclick: () => calculadora(false) }, '×'));
  cal = el('div', { class: 'jcal' }, cab, ol, ent, el('div', { class: 't' }, ['7', '8', '9', '/', 'ln(', '4', '5', '6', '*', 'exp(', '1', '2', '3', '-', 'sqrt(', '0', ',', 'e', '+', '^', '(', ')', 'ans', 'log(', '='].map(b => el('button', { onclick: () => b === '=' ? igual() : mete(b) }, b.replace('(', '') || b))));
  cab.addEventListener('pointerdown', e => { if (e.target !== cab) return; const r = cal.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; cab.setPointerCapture(e.pointerId); cab.onpointermove = m => { cal.style.left = m.clientX - dx + 'px'; cal.style.top = m.clientY - dy + 'px'; cal.style.right = cal.style.bottom = 'auto'; }; cab.onpointerup = () => cab.onpointermove = null; });
  document.body.append(cal); ent.focus(); return cal;
}
export function ajustes({ extra = [], alCerrar } = {}) {
  const cal = el('select', { 'aria-label': 'Calidad gráfica', onchange: e => { G.ajuste('calidad', e.target.value); aviso('La calidad cambia al volver a cargar la página.'); } }, [['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']].map(([v, t]) => el('option', { value: v, selected: (G.ajuste('calidad') || 'alta') === v }, t)));
  const v = el('input', { type: 'range', min: '0', max: '1', step: '0.05', 'aria-label': 'Volumen', oninput: e => { volumen(+e.target.value); G.ajuste('volumen', +e.target.value); } }); v.value = G.ajuste('volumen') ?? 0.7;
  const s = el('input', { type: 'range', min: '0.3', max: '2.5', step: '0.1', 'aria-label': 'Sensibilidad del ratón', oninput: e => G.ajuste('raton', +e.target.value) }); s.value = G.ajuste('raton') ?? 1;
  return panel('Ajustes', el('div', { class: 'cuerpo jaj' }, el('span', {}, 'Calidad gráfica'), cal, el('span', {}, 'Volumen'), v, el('span', {}, 'Sensibilidad del ratón'), s, ...extra.flat()), { estrecho: true, alCerrar });
}
const ESTADO = { local: 'Guardado en este navegador', sincronizando: 'Guardando en Drive', guardado: 'Guardado en Drive', pendiente: 'Pendiente de subir a Drive', 'sin-conexion': 'Sin conexión: guardado aquí' };
export function cuenta() {
  const b = el('button', { class: 'jcta', onclick: () => abre() }); G.alCambiar(({ estado, perfil: p }) => { b.replaceChildren(...(p ? [p.foto ? el('img', { src: p.foto, alt: '', referrerpolicy: 'no-referrer' }) : null, el('i', { class: estado }), el('span', {}, ESTADO[estado] === ESTADO.local ? 'Conectando con Drive' : ESTADO[estado])].filter(Boolean) : [el('span', {}, 'Entrar con Google')])); });
  const abre = () => { const p = G.perfil(), c = el('div', { class: 'cuerpo' }); G.preparaGoogle().catch(() => {});
    if (!p) c.append(el('p', { style: 'margin-top:0' }, 'Entra para que tu progreso se guarde en tu Google Drive y puedas seguir en otro ordenador. El juego solo puede ver el archivo que él mismo crea.'), el('button', { class: 'jbot lleno', onclick: async e => { const k = e.currentTarget; k.disabled = true; try { await G.entra(); aviso('Progreso guardado en tu Drive.'); cierra(); } catch (x) { k.disabled = false; aviso(/popup/.test(x.message) ? 'No se ha abierto la ventana de Google. Permite las ventanas emergentes y prueba otra vez.' : 'No se ha podido entrar: ' + x.message); } } }, 'Entrar con Google'));
    else c.append(el('p', { style: 'margin-top:0' }, p.nombre + ', ' + p.email), el('p', {}, ESTADO[G.perfil() ? 'guardado' : 'local'] + ': carpeta «Jueguito exámenes de enero».'), el('div', { style: 'display:flex;gap:10px' }, el('button', { class: 'jbot lleno', onclick: async () => { try { await G.sincroniza(); aviso('Guardado en Drive.'); } catch { try { await G.entra(); aviso('Guardado en Drive.'); } catch (x) { aviso('Drive no responde. Tu progreso sigue guardado aquí.'); } } } }, 'Guardar ahora'), el('button', { class: 'jbot', onclick: () => { G.sale(); cierra(); } }, 'Salir')));
    const cierra = panel('Tu cuenta', c, { estrecho: true }); };
  return b;
}
volumen(G.ajuste('volumen') ?? 0.7);
