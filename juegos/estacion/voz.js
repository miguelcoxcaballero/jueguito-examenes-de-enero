// La voz de Vega. Reproduce la grabación de cada frase y enseña el texto. Si no hay grabación o la voz está quitada, da tiempo a leerlo.
import { huella } from './dicho.js'; import { ajuste } from '../../nucleo/guardado.js';
const BASE = '../../arte/voz/'; let frases = new Set(), conceptos = {}, au = null, corta = null; export const rapido = { v: false };
export const cargaVoz = fetch(BASE + 'indice.json').then(r => r.json()).then(j => { frases = new Set(j.frases); conceptos = j.conceptos; }).catch(e => console.warn('voz', e.message));
export const conVoz = () => ajuste('voz') !== false, textoConcepto = k => conceptos[k] || '';
export const suena = () => !!corta; let muestra = () => {}; export const alHablar = f => { muestra = f; };
const pon = (t, src) => new Promise(ok => { calla(); muestra(t); let hecho = false, reloj = 0; const fin = () => { if (hecho) return; hecho = true; clearTimeout(reloj); if (corta === fin) { corta = null; muestra(''); } if (au) { au.pause(); au = null; } ok(); }, lee = () => { clearTimeout(reloj); reloj = setTimeout(fin, rapido.v ? 15 : 900 + t.length * 55); }; corta = fin;
  if (!src || !conVoz() || rapido.v) return lee(); const a = au = new Audio(BASE + src + '.mp3'); a.volume = Math.min(1, (ajuste('volumen') ?? 0.7) * 1.25); a.onended = () => { reloj = setTimeout(fin, 260); }; a.onerror = lee; a.play().catch(lee); });
export function calla() { const c = corta; if (c) c(); }
/** Dice una frase. Se resuelve al acabar o al cortarla. */
export const di = t => { const h = huella(t); return pon(t, frases.has(h) ? h : null); };
export const diConcepto = k => pon(conceptos[k] || '', conceptos[k] ? k.replace('/', '_') : null);
