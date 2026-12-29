// Avisa cuando se ha publicado una versión nueva mientras la página estaba abierta. Al publicar, cambia version.json.
import { el } from './interfaz.js';
const URL_V = new URL('../version.json', import.meta.url).href, lee = async () => (await (await fetch(URL_V, { cache: 'no-store' })).json()).v; let mia = null, avisado = false;
const mira = async () => { if (avisado || document.hidden) return; try { const v = await lee(); mia ??= v; if (v === mia) return; avisado = true; const a = el('div', { class: 'javiso', role: 'status' }, 'Hay una versión nueva del juego. ', el('button', { class: 'jbot', onclick: () => location.reload() }, 'Recargar'), ' ', el('button', { class: 'jbot', onclick: () => a.remove() }, 'Ahora no')); document.body.append(a); } catch { /* sin conexión: se mira más tarde */ } };
mira(); setInterval(mira, 9e5); document.addEventListener('visibilitychange', mira);
