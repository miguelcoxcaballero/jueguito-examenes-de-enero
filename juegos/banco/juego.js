// Banco de pruebas: siete máquinas. Lees sus instrumentos, giras la rueda, pruebas y miras qué hacen.
import { creaEscena } from './escena.js'; import { APARATOS, ABRE, INICIO, juzga } from './rondas.js'; import { CUENTA } from './solucion.js'; import { simulacro } from './examen.js';
import { cargaExamen } from '../../nucleo/contenido.js'; import * as G from '../../nucleo/guardado.js'; import * as E from '../../nucleo/estudio.js'; import { documentos, hallado, abreDocumento } from '../../nucleo/manuscritos.js';
import { el, md, tex, panel, cuaderno, calculadora, ajustes, cuenta, hayPanel } from '../../nucleo/interfaz.js'; import { FLUIDOS, info, satT, satP, vapTp, vapPs } from '../../nucleo/fluidos.js';
import { n, lee, semilla, baraja } from '../../nucleo/util.js'; import * as S from '../../nucleo/sonido.js';
const ui = document.querySelector('#ui'), nodos = {}; let ESC, X, turno = 0, ya = null, sitio = 'portada';
const TODAS = Object.fromEntries(APARATOS.flatMap(A => A.rondas.map(R => [`${A.id}/${R.id}`, { A, R }]))), clave = id => 'mesa/' + id, sabe = id => E.nivel(clave(id)) > 0;
const guardado = () => { const g = G.juego('banco'); return g && !g.borrado ? g : {}; }, salva = x => G.guardaJuego('banco', { ...guardado(), ...x });
const pon = (k, e) => { nodos[k]?.remove(); nodos[k] = e; if (e) ui.append(e); return e; }, limpia = (...k) => k.forEach(x => pon(x, null)), espera = ms => new Promise(ok => setTimeout(ok, ESC.rapido ? 20 : ms));
const linea = t => { const v = nodos.linea?.dataset.t; if (v === t) return; pon('linea', t ? el('p', { class: 'linea', role: 'status', 'data-t': t, html: md(t) }) : null); };
const boton = (t, f, c = '') => el('button', { class: 'pb ' + c, type: 'button', onclick: f }, t), pie = (...h) => pon('pie', h.length ? el('div', { class: 'pie' }, h) : null);
function barra(examen) {
  const b = (t, f) => el('button', { onclick: f }, t), en = sitio !== 'portada';
  document.body.dataset.sitio = sitio; pon('barra', el('nav', { class: 'barra' }, sitio === 'maquina' || sitio === 'practica' ? b('Volver', () => mesa()) : en ? b('Salir', () => portada()) : el('a', { href: '../../index.html' }, 'Otros juegos'), el('span', { class: 'hueco' }), examen ? el('span', { class: 'tiempo' }) : null, en && !examen ? b('Cuaderno', () => abreCuaderno()) : null, en ? b('Calculadora', () => calculadora()) : null, b('Ajustes', () => ajustes()), cuenta()));
}
addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || hayPanel() || document.querySelector('.mvis') || e.ctrlKey || e.metaKey || sitio === 'portada') return; const q = e.key.toLowerCase(); if (q === 'q' && sitio !== 'examen') abreCuaderno(); if (q === 'c') { e.preventDefault(); calculadora(); } if (!ya) return; const p = ya.R.mando.paso * (e.shiftKey ? 10 : 1); if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); ESC.mando.fija(ESC.mando.x + p); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); ESC.mando.fija(ESC.mando.x - p); } });

/* ---- Cuaderno ---- */
const notaHTML = N => `<h3>${md(N.t)}</h3><p>${md(N.x)}</p><div class="fo">${[N.f, ...(N.extra || [])].map(x => `<div>${tex('\\displaystyle ' + x)}</div>`).join('')}</div><p class="ej"><b>Ejemplo.</b> ${md(N.ej)}</p>`;
function tablas() {
  const FL = { Agua: 'Agua', R1234yf: 'R1234yf', Propano: 'Propano', Butano: 'Butano', Amoniaco: 'Amoniaco', Metano: 'Metano', Nitrogeno: 'Nitrógeno' }, f = el('select', { 'aria-label': 'Fluido' }, FLUIDOS.map(x => el('option', { value: x }, FL[x] || x))), que = el('select', { 'aria-label': 'Datos' }, [['T', 'Saturación por temperatura'], ['p', 'Saturación por presión'], ['Tp', 'Vapor con T y p'], ['ps', 'Vapor con p y s']].map(([v, t]) => el('option', { value: v }, t))), a = el('input', { value: '20', inputmode: 'decimal' }), b = el('input', { value: '1', inputmode: 'decimal' }), la = el('span'), lb = el('span'), out = el('div', { class: 'tabla' }), cb = el('label', {}, lb, b);
  if (ya?.st.f) f.value = ya.st.f;
  const pinta = () => { const q = que.value, F = f.value, x = lee(a.value), y = lee(b.value), I = info(F); cb.hidden = q.length < 2; la.textContent = { T: 'T (°C)', p: 'p (bar)', Tp: 'T (°C)', ps: 'p (bar)' }[q]; lb.textContent = q === 'Tp' ? 'p (bar)' : 's (kJ/kg K)'; const fila = l => out.replaceChildren(el('table', {}, el('tbody', {}, l.map(([s, v, u]) => el('tr', {}, el('td', { html: tex(s) }), el('td', {}, n(v, 5)), el('td', {}, u)))))), sat = s => fila([['T', s.T - 273.15, '°C'], ['p', s.p / 1e5, 'bar'], ['p', s.p / 1e3, 'kPa'], ['v_l', s.vl, 'm³/kg'], ['v_v', s.vv, 'm³/kg'], ['h_l', s.hl, 'kJ/kg'], ['h_v', s.hv, 'kJ/kg'], ['h_v-h_l', s.l, 'kJ/kg'], ['s_l', s.sl, 'kJ/(kg K)'], ['s_v', s.sv, 'kJ/(kg K)']]);
    try { if (q === 'T') { if (x + 273.15 >= I.Tc) return out.textContent = `Por encima de la temperatura crítica (${n(I.Tc - 273.15)} °C).`; if (x + 273.15 < I.Tt) return out.textContent = 'Por debajo del punto triple.'; sat(satT(F, x + 273.15)); } else if (q === 'p') { if (x * 1e5 >= I.pc) return out.textContent = `Por encima de la presión crítica (${n(I.pc / 1e5)} bar).`; sat(satP(F, x * 1e5)); } else { const s = q === 'Tp' ? vapTp(F, x + 273.15, y * 1e5) : vapPs(F, x * 1e5, y), c = satP(F, (q === 'Tp' ? y : x) * 1e5); if (!Number.isFinite(s.h) || s.T < c.T - 0.05) return out.textContent = 'Con esos datos no es vapor sobrecalentado.'; fila([['T', s.T - 273.15, '°C'], ['p', s.p / 1e5, 'bar'], ['v', s.v, 'm³/kg'], ['h', s.h, 'kJ/kg'], ['s', s.s, 'kJ/(kg K)']]); } } catch { out.textContent = 'Fuera de la tabla.'; } };
  for (const e of [f, que, a, b]) e.addEventListener('input', pinta); pinta(); return el('div', {}, el('div', { class: 'tq' }, f, que, el('label', {}, la, a), cb), out);
}
const repaso = () => X ? X.temas.map(T => { const de = t => [...X.porId.values()].filter(x => x.tema === T && x.tipo === t), l = [...de('pregunta')], d = [...de('derivacion')], hechas = q => q.filter(x => E.nivel(x.clave) > 0).length; return { T, l, d, hl: hechas(l), hd: hechas(d) }; }) : [];
const toca = l => [...l].sort((a, b) => E.urgencia(b.clave) - E.urgencia(a.clave));
function abreCuaderno(hoja) {
  if (document.querySelector('.libreta')) return; const cuerpo = el('div', { class: 'cuerpo' }), P = { se: 'Notas', tab: 'Tablas', prac: 'Practicar', papel: 'Documentos', todo: 'Teoría' }, nav = el('nav', {});
  const abre = k => { if (k === 'todo') { cierra(); return cuaderno(X); } nav.replaceChildren(...Object.entries(P).map(([q, t]) => el('button', { class: q === k ? 'ya' : '', onclick: () => abre(q) }, t))); cuerpo.scrollTop = 0;
    if (k === 'se') { const l = Object.entries(TODAS).filter(([id, { R }]) => sabe(id) && R.nota).reverse(), o = [...l.filter(([, t]) => ya && t.A === ya.A), ...l.filter(([, t]) => !ya || t.A !== ya.A)]; cuerpo.replaceChildren(...(o.length ? o.map(([, { R }]) => el('article', { class: 'nota', html: notaHTML(R.nota) })) : [el('p', {}, 'Aquí se guarda la explicación de cada máquina que resuelvas.')])); }
    if (k === 'tab') cuerpo.replaceChildren(tablas());
    if (k === 'prac') cuerpo.replaceChildren(el('table', { class: 'prac' }, el('tbody', {}, repaso().map(r => el('tr', {}, el('th', {}, r.T.titulo), el('td', {}, el('button', { class: 'pb', onclick: () => { cierra(); preguntas(r.l); } }, `Preguntas (${r.hl} de ${r.l.length})`)), el('td', {}, el('button', { class: 'pb', onclick: () => { cierra(); demuestra(toca(r.d)[0]); } }, `Demostraciones (${r.hd} de ${r.d.length})`)))))));
    if (k === 'papel') { const l = documentos().filter(d => hallado(d.id)); cuerpo.replaceChildren(l.length ? el('div', { class: 'papeles' }, l.map(d => el('button', { onclick: () => { cierra(); abreDocumento(d); } }, el('img', { src: '../../' + d.mini, alt: '', loading: 'lazy' }), el('span', {}, d.titulo), el('small', {}, `${d.autor}, ${d.fecha}`)))) : el('p', {}, 'Aquí se guardan los documentos originales que aparecen en el banco.')); } };
  const cierra = panel('Cuaderno', el('div', { class: 'dentro' }, nav, cuerpo), { clase: 'libreta' }); abre(hoja || (Object.keys(TODAS).some(sabe) ? 'se' : 'tab'));
}
const vistas = () => { const v = new Set(INICIO); for (const id of Object.keys(ABRE)) if (sabe(id)) { v.add(id); ABRE[id].forEach(x => v.add(x)); } return [...v]; };

/* ---- El banco: elegir máquina ---- */
function mesa() {
  const t = ++turno; ya = null; sitio = 'mesa'; limpia('titulo', 'pie', 'fin', 'hoja', 'cifra', 'pide', 'teclas'); ESC.recoge(); ESC.folio(null); ESC.quitaAparato(); ESC.plano('mesa'); barra(); S.despierta();
  // Una ronda por máquina. Primero las que no has resuelto, después repasos con otros números.
  const v = vistas(), a = new Set(), una = l => l.filter(id => !a.has(TODAS[id].A.id) && a.add(TODAS[id].A.id)), l = [...una(v.filter(id => !sabe(id))), ...una(v.filter(id => sabe(id) && !TODAS[id].R.vivo && E.urgencia(clave(id)) > 4))].slice(0, 4), total = Object.keys(TODAS).length, base = `Elige una máquina. ${Object.keys(TODAS).filter(sabe).length} de ${total} pruebas resueltas.`;
  if (!l.length) linea('No queda nada pendiente hoy. En el cuaderno tienes preguntas y demostraciones.'); else linea(base);
  const pasa = i => linea(l[i] ? TODAS[l[i]].R.rareza + (sabe(l[i]) ? ' (Repaso, con otros números.)' : '') : base), coge = i => t === turno && juega(l[i]);
  ESC.expone(l.map(id => ({ id: TODAS[id].A.id, nombre: TODAS[id].A.nombre, R: TODAS[id].R, st: TODAS[id].R.gen(semilla(id)) })), pasa, coge);
  pon('teclas', el('div', { class: 'oculto' }, l.map((id, i) => el('button', { onclick: () => coge(i), onfocus: () => { ESC.senala(i); pasa(i); }, onblur: () => ESC.senala(-1) }, `${TODAS[id].A.nombre}. ${TODAS[id].R.rareza}`))));
  const temas = new Set(Object.keys(TODAS).filter(sabe).map(id => TODAS[id].A.tema)), doc = documentos().find(d => !hallado(d.id) && [].concat(d.tema).some(x => temas.has(x))); if (doc) ESC.papel(doc, () => { abreDocumento(doc).then(() => t === turno && ESC.papel(null)); });
}

/* ---- Una prueba ---- */
async function juega(id, sem = Date.now(), fallos = 0) {
  const t = ++turno, { A, R } = TODAS[id], st = R.gen(semilla(id + sem)), d = Object.fromEntries(st.med.map(m => [m.k, m.v])), M = R.mando, dec = M.paso >= 1 ? 0 : M.paso >= 0.1 ? 1 : M.paso >= 0.01 ? 2 : 3, esc = x => x.toFixed(dec).replace('.', ',');
  sitio = 'maquina'; limpia('fin', 'titulo', 'pie', 'teclas'); barra(); ESC.recoge(); ESC.folio(null); await ESC.monta(A.id); if (t !== turno) return; ESC.medidores(st.med); let ayuda = 0, tirando = false, dentro = 0;
  const val = el('input', { 'aria-label': `${M.n}, en ${M.u}`, inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', onfocus: () => val.select(), onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { toma(); tira(); } if (e.key === 'Escape') val.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); toma(); ESC.mando.fija(ESC.mando.x + (e.key === 'ArrowUp' ? 1 : -1) * M.paso); val.value = esc(ESC.mando.x); } }, onblur: () => toma() }), toma = () => { const x = lee(val.value); if (Number.isFinite(x)) ESC.mando.fija(x); val.value = esc(ESC.mando.x); };
  const girar = x => { if (document.activeElement !== val) val.value = esc(x); if (!R.vivo || tirando) return; const q = juzga(st, R, x).q; clearTimeout(dentro); if (q === 'bien') dentro = setTimeout(() => t === turno && tira(), ESC.rapido ? 60 : 1100); else linea(Math.abs(x - M.ini) > (M.max - M.min) * 0.12 ? R[q] : R.entra); };
  const tira = async () => { if (tirando || t !== turno) return; tirando = true; limpia('pie'); const x = ESC.mando.x, J2 = juzga(st, R, x); ESC.cierraLupa(); if (R.vivo) ESC.mando.para(); else { await ESC.tira(); await ESC.destapa(); } await ESC.suelta(st, x, J2.q, R); if (t !== turno) return; J2.q === 'bien' ? gana(x) : pierde(J2, x); };
  ya = { id, A, R, st, tira }; ESC.prepara(st, R, M.ini, girar, tira); val.value = esc(M.ini); if (!R.vivo) ESC.cubre(); if (globalThis.J) J.ya = ya; linea(R.entra);
  if (!R.vivo) { const pista = boton('Pista', () => { const p = R.pistas?.[ayuda]; if (!p) return; ayuda++; linea(p); if (ayuda >= R.pistas.length) pista.disabled = true; }); pie(el('label', { class: 'valor' }, val, el('span', {}, M.u)), boton('Probar', () => { toma(); tira(); }, 'si'), R.pistas?.length ? pista : null, fallos ? boton('Ver la solución', () => explica(false)) : null); }
  const gana = async x => { S.acierto(); E.registra(clave(id), fallos || ayuda ? 0.5 : 1); const g = guardado(), er = Math.abs(x - st.v) / (st.tol || 1), mejor = g.marcas?.[id]; if (!R.vivo && !(mejor <= er)) salva({ marcas: { ...g.marcas, [id]: er } }); salva({ hechas: { ...guardado().hechas, [id]: 1 } }); linea(R.tras + (R.vivo ? '' : ` Te has ido ${n(Math.abs(x - st.v), 2)} ${M.u}.`)); await espera(3200); if (t === turno) explica(true); };
  const pierde = async (q, x) => { S.fallo(); E.registra(clave(id), 0); linea([R[q.q], q.por || (q.cerca ? 'Te has quedado cerca: revisa los decimales.' : '')].filter(Boolean).join(' ')); if (fallos >= 2) { await espera(3500); return t === turno && explica(false); } pie(boton('Otra vez', () => juega(id, sem, fallos + 1), 'si'), boton('Ver la solución', () => explica(false))); nodos.pie.querySelector('button').focus({ preventScroll: true }); };
  const explica = async bien => { if (t !== turno) return; tirando = true; ESC.mando.para(); const c = CUENTA[id]?.(st, d); if (!R.nota && !c) return mesa(); limpia('pie'); linea(null); await ESC.folio(`<div class="cols${R.nota && c ? '' : ' una'}">${R.nota ? `<div>${notaHTML(R.nota)}</div>` : ''}${c ? `<div class="cta"><h3>${bien ? 'Con estos números' : 'La cuenta'}</h3>${c.map(l => `<p>${md(l)}</p>`).join('')}</div>` : ''}</div>`); if (t !== turno) return; pie(boton(bien ? 'Seguir' : 'Probar con otros números', () => bien ? mesa() : juega(id, Date.now(), 0), 'si')); nodos.pie.querySelector('button').focus({ preventScroll: true }); };
}

/* ---- Práctica: preguntas y demostraciones con tiras de papel ---- */
const entra = () => { const t = ++turno; ya = null; sitio = 'practica'; limpia('fin', 'titulo', 'pie', 'teclas'); ESC.guarda(); ESC.quitaAparato(); ESC.plano('practica'); barra(); return t; }, sigue = txt => new Promise(ok => { pie(boton(txt, ok, 'si')); nodos.pie.querySelector('button').focus({ preventScroll: true }); });
async function preguntas(l) {
  const t = entra(); ESC.folio(null);
  for (const it of toca(l).slice(0, 8)) { const p = it.item, ops = baraja(Math.random, p.opciones.map((texto, i) => ({ texto, ok: i === p.correcta }))); linea(p.enunciado); await ESC.reparte(ops); const i = await ESC.elige(); if (t !== turno) return; E.registra(it.clave, ops[i].ok ? 1 : 0); ops[i].ok ? S.acierto() : S.fallo(); for (let k = ops.length - 1; k >= 0; k--) if (!ops[k].ok) ESC.quema(k); linea(`${ops[i].ok ? 'Bien.' : 'No.'} ${p.porque}`); await sigue('Siguiente'); if (t !== turno) return; limpia('pie'); await ESC.recoge(); }
  mesa();
}
async function demuestra(it) {
  const t = entra(), x = it.item, hecho = [], hoja = () => ESC.folio(`<div class="demo"><h3>${md(x.titulo)}</h3>${hecho.length ? hecho.map(p => `<p>${md(p.objetivo)}</p><div class="fo">${tex('\\displaystyle ' + p.tex)}</div>`).join('') : `<p>${md(x.pide || '')}</p>`}</div>`, 'lado'); let mal = 0; await hoja();
  for (const p of x.pasos) { linea(p.objetivo); let ops = baraja(Math.random, [{ tex: p.tex, ok: true }, ...p.falsos.slice(0, 2)]); for (;;) { await ESC.reparte(ops); const i = await ESC.elige(); if (t !== turno) return; const o = ops[i]; if (o.ok) { await ESC.juega(i); await ESC.recoge(); break; } mal++; S.fallo(); await ESC.quema(i); linea(o.error || 'Esa línea no sale de la anterior.'); ops = ops.filter(q => q !== o); } if (t !== turno) return; hecho.push(p); await hoja(); }
  E.registra(it.clave, mal === 0 ? 1 : mal < 3 ? 0.5 : 0); linea(mal ? `Terminada, con ${mal} ${mal === 1 ? 'fallo' : 'fallos'}.` : 'Terminada sin fallos.'); await sigue('Volver al banco'); if (t === turno) mesa();
}

function portada() {
  turno++; ya = null; sitio = 'portada'; ESC.recoge(); ESC.folio(null); calculadora(false); limpia('hoja', 'cifra', 'pide', 'fin', 'pie', 'linea', 'teclas'); ESC.guarda(); ESC.quitaAparato(); ESC.plano('titulo'); const g = guardado(), ult = g.juicios?.at(-1), H = { ESC, X, nodos, pon, limpia, linea, barra: x => { sitio = x ? 'examen' : 'portada'; barra(x); }, portada, salva, guardado, corta: f => { const t = ++turno, i = setInterval(() => { if (t !== turno) { f(); clearInterval(i); } }, 150); } };
  ESC.expone(['turbina/arranca', 'campana/hervir'].map(id => ({ id: TODAS[id].A.id, nombre: TODAS[id].A.nombre, R: TODAS[id].R, st: TODAS[id].R.gen(semilla(id)) })), null, null, 'titulo');
  pon('titulo', el('section', { class: 'titulo' }, el('h1', {}, 'Banco de pruebas'), el('p', {}, 'Termodinámica, segundo parcial. Siete máquinas que se ajustan a mano.'), el('button', { class: 'pb si grande', onclick: () => mesa() }, g.hechas ? 'Continuar' : 'Empezar'), X ? el('button', { class: 'pb grande', onclick: () => { limpia('titulo'); ESC.guarda(); simulacro(H); } }, 'Simulacro de examen, 3 h', ult ? ` (último: ${n(Math.round(ult.nota * 10) / 10, 3)})` : '') : null)); barra();
}
(async () => {
  try {
    const [e, x] = await Promise.all([creaEscena(document.querySelector('#lienzo')), cargaExamen('termo').catch(err => { console.error(err); return null; })]); ESC = e; X = x; ESC.rapido = new URLSearchParams(location.search).has('prueba'); document.querySelector('#carga').remove(); e.M.arranca(); portada(); e.funde(0, 0.9);
    addEventListener('pointerdown', () => { S.despierta(); S.ambiente([{ tipo: 'viento', f: 420, g: 0.018, q: 0.5, vaiven: 0.05 }]); }, { once: true });
    if (new URLSearchParams(location.search).has('depura')) globalThis.J = { ESC, X, mesa, juega, portada, demuestra, preguntas, abreCuaderno, nodos, TODAS }; window.listo = true;
  } catch (err) { console.error(err); document.querySelector('#carga').textContent = 'No se ha podido cargar el juego. Recarga la página.'; }
})();
