// Motor 3D común: calidad adaptable, iluminación por HDRI, posproceso y carga de recursos.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { ajuste } from './guardado.js';
export { THREE };
const RAIZ = new URL('../', import.meta.url).href;
export const NIVELES = { baja: { dpr: 0.75, msaa: 0, ao: false, bloom: true, sombra: 1024 }, media: { dpr: 1, msaa: 2, ao: false, bloom: true, sombra: 2048 }, alta: { dpr: 1.5, msaa: 4, ao: true, bloom: true, sombra: 2048 } };
const FINAL = { name: 'Final', uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vineta: { value: 0.9 }, grano: { value: 0.035 }, aberra: { value: 0.0 }, tinte: { value: new THREE.Color(1, 1, 1) }, fundido: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float t,vineta,grano,aberra,fundido;uniform vec3 tinte;
  float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c;c.r=texture2D(tDiffuse,u-d*aberra*r).r;c.g=texture2D(tDiffuse,u).g;c.b=texture2D(tDiffuse,u+d*aberra*r).b;
  c*=tinte;c*=1.-vineta*smoothstep(.12,.75,r*1.6);c+=(h(u*vec2(1920.,1080.)+fract(t)*91.)-.5)*grano;c*=1.-fundido;gl_FragColor=vec4(c,1.);}` };
export function creaMotor({ lienzo, exposicion = 1, bloom = { fuerza: 0.35, radio: 0.6, umbral: 0.9 }, ao = null, sombras = true, fov = 60, cerca = 0.05, lejos = 400, final = {}, tono = THREE.AgXToneMapping } = {}) {
  const url = new URLSearchParams(location.search), nivel = url.get('calidad') || ajuste('calidad') || 'alta', Q = NIVELES[nivel] || NIVELES.alta;
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: url.has('prueba') });
  renderer.toneMapping = tono; renderer.toneMappingExposure = exposicion; renderer.shadowMap.enabled = sombras; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(fov, 1, cerca, lejos);
  const destino = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: Q.msaa }), comp = new EffectComposer(renderer, destino);
  const pRender = new RenderPass(escena, camara); comp.addPass(pRender);
  let pAO; if (ao && Q.ao) { pAO = new GTAOPass(escena, camara, 4, 4); pAO.updateGtaoMaterial({ radius: ao.radio ?? 0.5, distanceExponent: 1.5, thickness: 1, scale: ao.escala ?? 1.1, samples: 12, screenSpaceRadius: false }); pAO.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 }); comp.addPass(pAO); }
  let pBloom; if (bloom && Q.bloom) { pBloom = new UnrealBloomPass(new THREE.Vector2(4, 4), bloom.fuerza, bloom.radio, bloom.umbral); comp.addPass(pBloom); }
  comp.addPass(new OutputPass()); const pFinal = new ShaderPass(FINAL); for (const [k, v] of Object.entries(final)) k === 'tinte' ? pFinal.uniforms.tinte.value.set(v) : pFinal.uniforms[k].value = v; comp.addPass(pFinal);
  let dpr = Math.min(devicePixelRatio || 1, Q.dpr), escala = 1;
  const mide = () => { const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight; camara.aspect = w / h; camara.updateProjectionMatrix(); const d = Math.max(0.4, dpr * escala); renderer.setPixelRatio(d); renderer.setSize(w, h, false); comp.setPixelRatio(d); comp.setSize(w, h); M.alMedir?.(w, h); };
  // Resolución dinámica: si la gráfica no llega a 55 fps baja la escala; si va sobrada la recupera.
  let media = 16, espera = 0; const adapta = dt => { media += (Math.min(dt, 100) - media) * 0.05; if ((espera -= dt) > 0 || document.hidden) return; if (media > 19 && escala > 0.55) { escala -= 0.1; espera = 1500; mide(); } else if (media < 12 && escala < 1) { escala = Math.min(1, escala + 0.05); espera = 4000; mide(); } };
  const gl = new GLTFLoader(), tx = new THREE.TextureLoader(), cache = new Map(), una = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const reloj = { t: 0 }, tareas = new Set(); let previo = 0, vivo = false;
  const M = {
    THREE, renderer, escena, camara, comp, final: pFinal.uniforms, bloom: pBloom, nivel, Q, reloj, mide,
    /** f(dt, t) cada fotograma. Devuelve la función para quitarla. */
    cada(f) { tareas.add(f); return () => tareas.delete(f); },
    /** Interpola de 0 a 1 en s segundos. */
    anima(s, f, curva = x => x * x * (3 - 2 * x)) { return new Promise(ok => { let a = 0; const q = M.cada(dt => { a = Math.min(1, a + dt / Math.max(s, 1e-3)); f(curva(a), a); if (a >= 1) { q(); ok(); } }); }); },
    espera(s) { return M.anima(s, () => {}); },
    paso(dt) { reloj.t += dt; pFinal.uniforms.t.value = reloj.t % 10; for (const f of [...tareas]) f(dt, reloj.t); renderer.info.reset(); comp.render(dt); },
    // ?prueba: la lógica corre rápido sin pintar y pinta() dibuja un fotograma. Para pruebas automáticas sin gráfica.
    arranca() { if (vivo) return; vivo = true; if (url.has('prueba')) { globalThis.pinta = () => M.paso(0.001); setInterval(() => { for (let k = 0; k < 2; k++) { reloj.t += 0.04; for (const f of [...tareas]) f(0.04, reloj.t); } }, 16); return; } previo = performance.now(); renderer.setAnimationLoop(a => { const d = a - previo; previo = a; if (!url.has('fijo')) adapta(d); M.paso(Math.min(0.05, Math.max(0, d / 1000))); }); },
    para() { vivo = false; renderer.setAnimationLoop(null); },
    fps: () => 1000 / media, escala: () => escala,
    gltf: r => una(r, () => gl.loadAsync(RAIZ + r)),
    async modelo(r) { const g = await M.gltf(r), o = g.scene.clone(true); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material.map) m.material.map.anisotropy = 8; } }); return o; },
    textura: (r, { srgb = false, rep = 0 } = {}) => una(r + srgb + rep, async () => { const t = await tx.loadAsync(RAIZ + r); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(rep); } t.anisotropy = 8; return t; }),
    /** Material PBR desde arte/texturas/<n>/{color,normal,arm}.jpg */
    async pbr(n, { rep = 1, ...m } = {}) { const b = `arte/texturas/${n}/`; const [c, k, a] = await Promise.all([M.textura(b + 'color.jpg', { srgb: true, rep }), M.textura(b + 'normal.jpg', { rep }), M.textura(b + 'arm.jpg', { rep })]); return new THREE.MeshStandardMaterial({ map: c, normalMap: k, aoMap: a, roughnessMap: a, metalnessMap: a, metalness: 1, roughness: 1, ...m }); },
    hdri: (r, { fondo = false, intensidad = 1 } = {}) => una(r, async () => { const t = await new HDRLoader().loadAsync(RAIZ + r); t.mapping = THREE.EquirectangularReflectionMapping; const g = new THREE.PMREMGenerator(renderer), e = g.fromEquirectangular(t).texture; g.dispose(); escena.environment = e; escena.environmentIntensity = intensidad; if (fondo) escena.background = t; return e; }),
  };
  addEventListener('resize', mide); mide(); if (url.has('depura')) globalThis.M = M; return M;
}
/** Rayo desde el puntero. */
export function creaPuntero(M) { const r = new THREE.Raycaster(), v = new THREE.Vector2(), l = M.renderer.domElement; const p = { x: 0, y: 0, v, rayo: r, sobre: (o, prof = true) => { r.setFromCamera(v, M.camara); return r.intersectObjects([].concat(o), prof)[0]; } }; l.addEventListener('pointermove', e => { const b = l.getBoundingClientRect(); p.x = e.clientX - b.left; p.y = e.clientY - b.top; v.set(p.x / b.width * 2 - 1, 1 - p.y / b.height * 2); }); return p; }
export const amortigua = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
