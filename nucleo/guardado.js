// Progreso: local al instante y, con cuenta, en el Drive del jugador (un JSON propio, permiso drive.file).
// El login es el módulo común de Inhouse (inhouse-services-updater/auth); aquí solo va la identidad de la app.
import '../vendor/inhouse-services-updater/auth/google-oauth.js';
const CLAVE = 'jee:progreso:v1', FICHERO = 'Jueguito exámenes de enero · progreso.json', CARPETA = 'Jueguito exámenes de enero';
const PERFIL = 'jee:perfil:v1', META = 'jee:drive:v1';
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const vacio = () => ({ esquema: 1, items: {}, juegos: {}, ajustes: {}, dias: {} });
let datos = { ...vacio(), ...lee(CLAVE, {}) }, sucio = false, reloj = null, vuelo = null, estado = 'local', oyentes = new Set();
const avisa = () => oyentes.forEach(f => f({ estado, perfil: perfil() }));
export const alCambiar = f => { oyentes.add(f); f({ estado, perfil: perfil() }); return () => oyentes.delete(f); };
export const perfil = () => lee(PERFIL, null);
export const progreso = () => datos;

/** Une dos progresos sin perder nada: gana lo más reciente en cada ítem, juego y ajuste. */
export function une(a, b) {
  const r = { ...vacio(), ...a, items: { ...a.items }, juegos: { ...a.juegos }, dias: { ...a.dias } };
  for (const [k, v] of Object.entries(b.items || {})) if (!r.items[k] || (v.t || 0) > (r.items[k].t || 0)) r.items[k] = v;
  for (const [k, v] of Object.entries(b.juegos || {})) if (!r.juegos[k] || (v.t || 0) > (r.juegos[k].t || 0)) r.juegos[k] = v;
  // Las fórmulas propias se unen una a una: ninguna se pierde si editas en dos ordenadores.
  if (a.juegos?.formulas?.l && b.juegos?.formulas?.l) { const m = new Map(); for (const x of [...a.juegos.formulas.l, ...b.juegos.formulas.l]) if (!m.has(x.id) || (x.t || 0) > (m.get(x.id).t || 0)) m.set(x.id, x); r.juegos.formulas = { l: [...m.values()], t: Math.max(a.juegos.formulas.t || 0, b.juegos.formulas.t || 0) }; }
  for (const [k, v] of Object.entries(b.dias || {})) r.dias[k] = Math.max(r.dias[k] || 0, v);
  if (a.papeles || b.papeles) { r.papeles = { ...a.papeles }; for (const [k, v] of Object.entries(b.papeles || {})) r.papeles[k] = r.papeles[k] ? { t: Math.min(v.t, r.papeles[k].t), d: [...new Set([...r.papeles[k].d, ...v.d])] } : v; }
  if ((b.ajustes?.t || 0) > (a.ajustes?.t || 0)) r.ajustes = b.ajustes; return r;
}
function escribeLocal() { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { console.warn('Sin espacio local', e); } }
/** Marca cambios: guarda en local ya y en Drive a los pocos segundos. */
export function guarda() { escribeLocal(); sucio = true; if (perfil()) { clearTimeout(reloj); reloj = setTimeout(() => sincroniza().catch(() => {}), 4000); } }
export const juego = id => datos.juegos[id] || null;
export function guardaJuego(id, valor) { datos.juegos[id] = { ...valor, t: Date.now() }; guarda(); }
export function ajuste(k, v) { if (v === undefined) return datos.ajustes[k]; datos.ajustes = { ...datos.ajustes, [k]: v, t: Date.now() }; guarda(); }
export function borraJuego(id) { datos.juegos[id] = { borrado: true, t: Date.now() }; guarda(); }

const oauth = globalThis.InhouseGoogleOAuth.create({
  clientId: '435784295430-cmug30o42f1vu4ijgor9sjb0ro4oo37o.apps.googleusercontent.com', // cliente web Inhouse para miguelcoxcaballero.github.io
  scope: 'https://www.googleapis.com/auth/drive.file', sessionKey: 'jee-oauth-v1', hint: () => perfil()?.email,
});
let gis = null;
export function preparaGoogle() { return gis ||= new Promise((ok, mal) => { if (globalThis.google?.accounts?.oauth2) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gis = null; mal(new Error('No se puede cargar el acceso de Google')); }; document.head.append(s); }); }
async function api(url, o = {}, interactivo = false) {
  const { access_token } = await oauth.request(interactivo);
  const r = await fetch(url, { ...o, headers: { ...o.headers, Authorization: 'Bearer ' + access_token } });
  if (r.status === 401) { oauth.invalidate(); throw new Error('Sesión caducada'); }
  if (!r.ok) throw Object.assign(new Error('Drive respondió ' + r.status), { status: r.status }); return r;
}
const G = 'https://www.googleapis.com/drive/v3/files', S = 'https://www.googleapis.com/upload/drive/v3/files';
async function localiza() {
  const m = lee(META, null); if (m?.id) return m.id;
  const q = encodeURIComponent(`name='${FICHERO}' and trashed=false`);
  const l = await (await api(`${G}?q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc&pageSize=5`)).json();
  if (l.files?.[0]) { localStorage.setItem(META, JSON.stringify({ id: l.files[0].id })); return l.files[0].id; }
  return null;
}
async function crea(cuerpo) {
  const c = await (await api(`${G}?fields=id`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: CARPETA, mimeType: 'application/vnd.google-apps.folder' }) })).json();
  const f = new FormData(); f.append('metadata', new Blob([JSON.stringify({ name: FICHERO, parents: [c.id], mimeType: 'application/json' })], { type: 'application/json' })); f.append('file', new Blob([cuerpo], { type: 'application/json' }));
  const r = await (await api(`${S}?uploadType=multipart&fields=id`, { method: 'POST', body: f })).json(); localStorage.setItem(META, JSON.stringify({ id: r.id }));
}
/** Trae lo de Drive, lo une con lo local y sube el resultado. */
export function sincroniza() {
  return vuelo ||= (async () => {
    estado = 'sincronizando'; avisa();
    try {
      await preparaGoogle(); let id = await localiza();
      if (id) { try { datos = une(datos, await (await api(`${G}/${id}?alt=media`)).json()); escribeLocal(); } catch (e) { if (e.status !== 404) throw e; localStorage.removeItem(META); id = null; } }
      sucio = false; const cuerpo = JSON.stringify(datos);
      if (id) await api(`${S}/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: cuerpo }); else await crea(cuerpo);
      estado = 'guardado';
    } catch (e) { sucio = true; estado = navigator.onLine ? 'pendiente' : 'sin-conexion'; throw e; }
    finally { vuelo = null; avisa(); }
  })();
}
/** Llamar desde un clic. */
export async function entra() {
  const ya = !!globalThis.google?.accounts?.oauth2; if (!ya) await preparaGoogle();
  await oauth.request(true);
  const p = await (await api('https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress,photoLink)')).json();
  localStorage.setItem(PERFIL, JSON.stringify({ nombre: p.user.displayName, email: p.user.emailAddress, foto: p.user.photoLink }));
  await sincroniza(); return perfil();
}
export function sale() { oauth.signOut(); localStorage.removeItem(PERFIL); localStorage.removeItem(META); estado = 'local'; avisa(); }
if (typeof window !== 'undefined') {
  addEventListener('online', () => perfil() && sucio && sincroniza().catch(() => {}));
  addEventListener('storage', e => { if (e.key === CLAVE && e.newValue) { try { datos = une(datos, JSON.parse(e.newValue)); } catch {} } });
  addEventListener('pagehide', escribeLocal);
  if (perfil()) setTimeout(() => sincroniza().catch(() => {}), 1500);
}
