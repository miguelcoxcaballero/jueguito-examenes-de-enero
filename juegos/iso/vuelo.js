// Vuelo: raíles sobre isolíneas, planeador, cámara, estela y efectos.
import * as THREE from 'three';
import { ANCHO, FONDO, aX, aZ, deX, deZ } from './mundos.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), cl = (x, a, b) => Math.min(b, Math.max(a, x)), amor = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const MX = ANCHO / 2 - 25, MZ = FONDO / 2 - 25; export const dentroMapa = (x, z) => Math.abs(x) <= MX && Math.abs(z) <= MZ;
/** Sigue la isolínea de proc.q desde (x,z). sentido ±1. Devuelve {p:[Vector3], largo, en(d), tan(d)} */
export function traza(m, proc, x0, z0, sentido, altura, { largo = 1100, alza = 8 } = {}) {
  const q = (x, z) => proc.q(deX(m, x), deZ(m, z)), e = 1.2, paso = 8, q0 = q(x0, z0), P = [[x0, z0]]; let x = x0, z = z0, px = 0, pz = 0, n = 0;
  const grad = (x, z) => [(q(x + e, z) - q(x - e, z)) / (2 * e), (q(x, z + e) - q(x, z - e)) / (2 * e)];
  while (n++ < largo / paso) { let [gx, gz] = grad(x, z), g = Math.hypot(gx, gz); if (!(g > 1e-7)) break; let tx = gz / g * sentido, tz = -gx / g * sentido; if (px || pz) { if (tx * px + tz * pz < 0) { tx = -tx; tz = -tz; } }
    const mx = x + tx * paso / 2, mz = z + tz * paso / 2; [gx, gz] = grad(mx, mz); g = Math.hypot(gx, gz); if (g > 1e-7) { let ux = gz / g, uz = -gx / g; if (ux * tx + uz * tz < 0) { ux = -ux; uz = -uz; } tx = ux; tz = uz; }
    x += tx * paso; z += tz * paso; for (let k = 0; k < 2; k++) { [gx, gz] = grad(x, z); const g2 = gx * gx + gz * gz, d = q(x, z) - q0; if (g2 > 1e-14) { const c = cl(d / g2, -4 / Math.sqrt(g2), 4 / Math.sqrt(g2)); x -= gx * c; z -= gz * c; } }
    if (!dentroMapa(x, z) || !Number.isFinite(x + z) || (m.dentro && !m.dentro(deX(m, x), deZ(m, z)) && !proc.solo)) break; px = tx; pz = tz; P.push([x, z]); }
  return curva(P, altura, alza);
}
export function curva(P, altura, alza = 8) {
  const y = P.map(([x, z]) => altura(x, z)), ys = y.map((_, i) => { let s = 0, w = 0, mx = -1e9; for (let k = -13; k <= 13; k++) { const v = y[cl(i + k, 0, y.length - 1)], u = 14 - Math.abs(k); s += v * u; w += u; if (Math.abs(k) < 3) mx = Math.max(mx, v); } return Math.max(s / w, mx - 5) + alza; });
  const p = P.map(([x, z], i) => V(x, ys[i], z)), ac = [0]; for (let i = 1; i < p.length; i++) ac.push(ac[i - 1] + p[i].distanceTo(p[i - 1])); const largo = ac.at(-1);
  const en = (d, o = V()) => { d = cl(d, 0, largo); let a = 0, b = ac.length - 1; while (b - a > 1) { const m = (a + b) >> 1; ac[m] <= d ? a = m : b = m; } if (p.length < 2) return o.copy(p[0]); return o.copy(p[a]).lerp(p[a + 1], (d - ac[a]) / Math.max(1e-6, ac[a + 1] - ac[a])); };
  const tan = (d, o = V()) => { const t = V(); en(d + 9, o); en(d - 9, t); return o.sub(t).normalize(); }; return { p, ac, largo, en, tan };
}
/** Cinta luminosa de un raíl. */
export function railMalla(c, color, { ancho = 5.5, hasta = c.largo } = {}) {
  const pos = [], uv = [], id = [], n = Math.max(2, Math.ceil(hasta / 6)), l = V(), a = V(), t = V(); for (let i = 0; i <= n; i++) { const d = hasta * i / n; c.en(d, a); c.tan(d, t); l.crossVectors(t, UP).normalize().multiplyScalar(ancho / 2); pos.push(a.x - l.x, a.y - 2.4, a.z - l.z, a.x + l.x, a.y - 2.4, a.z + l.z); uv.push(0, d, 1, d); if (i < n) { const k = i * 2; id.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(color) }, uT: { value: 0 }, uA: { value: 0 }, uF: { value: hasta }, uB: { value: 0 }, uX: { value: 0 } }, vertexShader: 'varying vec2 u;varying float vD;void main(){u=uv;vec4 p=viewMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 u;varying float vD;uniform vec3 uC;uniform float uT,uA,uF,uB,uX;void main(){float x=abs(u.x-.5)*2.;float w=max(fwidth(u.x)*2.,.02);if(u.y<uX||u.y>uF)discard;float raya=uB>.5?1.:step(.38,fract(u.y/26.));float c=1.-smoothstep(.62-w,.62+w,x);vec3 k=mix(vec3(.93,.91,.85),mix(vec3(.93,.91,.85),uC,raya),c);gl_FragColor=vec4(k,uA*(1.-smoothstep(1.-w,1.,x)*.6));}` })); o.frustumCulled = false; o.renderOrder = 3; return o;
}
const M3 = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });
/** Dos conos de tela a rayas, como en una carrera aérea. Se pasa entre ellos. */
export function puerta({ r = 13, alto = 27, color = '#b3261e' } = {}) {
  const g = new THREE.Group(), n = 6; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const R = k => 3.1 * (1 - k / n) + .35, h = alto / n, m = new THREE.Mesh(new THREE.CylinderGeometry(R(i + 1), R(i), h, 20, 1, true), M3(i % 2 ? '#f2eee4' : color, { side: THREE.DoubleSide })); m.position.set(s * r, h * (i + .5) - 12, 0); g.add(m); } return g;
}
/** Globo aerostático: señala un sitio al que acercarse. */
export function globo(color = '#b3261e') {
  const g = new THREE.Group(), p = [[.6, -19], [3.4, -17.5], [8.6, -10], [12.6, -2], [14, 5], [12.8, 11.5], [9, 16.6], [4, 19], [0, 19.6]].map(([x, y]) => new THREE.Vector2(x, y)), geo = new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(26), 48), c = new Float32Array(geo.attributes.position.count * 3), A = new THREE.Color(color), B = new THREE.Color('#f2eee4'), w = geo.attributes.uv; for (let i = 0; i < w.count; i++) (Math.floor(w.getX(i) * 12 + 1e-4) % 2 ? A : B).toArray(c, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.add(new THREE.Mesh(geo, M3('#fff', { vertexColors: true, side: THREE.DoubleSide })));
  const cesta = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 3.4), M3('#7a5836')); cesta.position.y = -26; g.add(cesta); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 7.4, 5), M3('#3b2f25')); l.position.set(x * 1.7, -21.4, z * 1.7); g.add(l); } g.scale.setScalar(1.35); return g;
}
export function creaVuelo(M, naveGltf) {
  const { escena, camara } = M, nave = new THREE.Group(), cuerpo = new THREE.Group(); nave.add(cuerpo); const mod = naveGltf.scene.clone(true); mod.scale.setScalar(2.3); cuerpo.add(mod);
  const luzN = new THREE.DirectionalLight('#fff', 2.4), amb = new THREE.HemisphereLight('#fff', '#888', 1.3); escena.add(luzN, amb, luzN.target); escena.add(nave);
  const nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 3), new THREE.MeshBasicMaterial({ color: '#ffb469' })); nucleo.position.set(0, .55, 4.4); cuerpo.add(nucleo);
  // Estela de las puntas del ala
  const NE = 110, est = [-1, 1].map(s => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NE * 6), 3)); const a = new Float32Array(NE * 2); for (let i = 0; i < NE; i++) a[i * 2] = a[i * 2 + 1] = i / (NE - 1); g.setAttribute('t', new THREE.BufferAttribute(a, 1)); const id = []; for (let i = 0; i < NE - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(id); const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color('#fffaf0') }, uS: { value: 0 }, uA: { value: .5 } }, vertexShader: 'attribute float t;varying float v;varying vec3 w;void main(){v=t;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;varying vec3 w;uniform vec3 uC;uniform float uS,uA;float h(vec3 p){return fract(sin(dot(floor(p*1.6),vec3(12.9,78.2,37.7)))*43758.5);}void main(){float a=pow(1.-v,1.6)*uA;a*=mix(1.,step(uS*.75*sqrt(v),h(w)),step(.02,uS));gl_FragColor=vec4(mix(uC,vec3(.16,.13,.11),uS),a);}' })); o.frustumCulled = false; o.renderOrder = 4; escena.add(o); return { o, s, h: Array.from({ length: NE }, () => V()) }; });
  const NV = 170, vg = new THREE.BufferGeometry(), vp = Array.from({ length: NV }, () => V((Math.random() - .5) * 260, (Math.random() - .5) * 150, (Math.random() - .5) * 260)); vg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NV * 6), 3)); const viento = new THREE.LineSegments(vg, new THREE.LineBasicMaterial({ color: '#fffdf2', transparent: true, opacity: 0, depthWrite: false })); viento.frustumCulled = false; escena.add(viento);
  const S = { pos: V(0, 400, 300), dir: V(0, 0, -1), vel: 90, yaw: 0, cab: 0, ala: 0, turbo: 1, entropia: 0, modo: 'libre', fov: 58, cam: V(0, 420, 340), mira: V(), sacude: 0, camL: 6, plano: null };
  const q = new THREE.Quaternion(), mt = new THREE.Matrix4(), t1 = V(), t2 = V(), t3 = V();
  const O = { nave, cuerpo, S, nucleo, luz(U) { luzN.color.copy(U.uSol.value); amb.color.copy(U.uAlto.value).lerp(new THREE.Color('#fff'), .4); amb.groundColor.copy(U.uSombra.value); luzN.position.copy(U.uDir.value).multiplyScalar(100); },
    orienta(d, ala, dt, l = 9) { S.dir.lerp(d, 1 - Math.exp(-l * dt)).normalize(); S.ala = amor(S.ala, ala, 6, dt); },
    /** Un paso de vuelo libre. ent:{x,y,turbo,freno} */
    libre(dt, ent, altura) {
      const tur = ent.turbo && S.turbo > .02; S.turbo = cl(S.turbo + (tur ? -.16 : .03) * dt, 0, 1);
      S.yaw = amor(S.yaw, -ent.x * 1.25, 4.5, dt); S.cab = amor(S.cab, ent.y * .95, 4, dt); const h = Math.atan2(-S.dir.x, -S.dir.z) + S.yaw * dt * (90 / (60 + S.vel * .35)) ; const obj = tur ? 215 : ent.freno ? 42 : 98 - Math.sin(S.cab) * 55; S.vel = amor(S.vel, obj, tur ? 1.6 : .8, dt);
      t1.set(-Math.sin(h) * Math.cos(S.cab), Math.sin(S.cab), -Math.cos(h) * Math.cos(S.cab)); O.orienta(t1, -S.yaw * .85, dt, 14); S.pos.addScaledVector(S.dir, S.vel * dt);
      const fuera = Math.max(Math.abs(S.pos.x) - ANCHO / 2 - 260, Math.abs(S.pos.z) - FONDO / 2 - 260); if (fuera > 0) { t1.set(-S.pos.x, 0, -S.pos.z).normalize(); S.dir.lerp(t1, dt * 1.6).normalize(); }
      const dentro = Math.abs(S.pos.x) < ANCHO / 2 && Math.abs(S.pos.z) < FONDO / 2, su = dentro ? altura(S.pos.x, S.pos.z) : -88; let roce = false; if (S.pos.y < su + 6) { S.pos.y = amor(S.pos.y, su + 6.2, 16, dt); if (S.pos.y < su + 2) S.pos.y = su + 2; if (S.dir.y < .12) { S.dir.y = amor(S.dir.y, .16, 9, dt); S.dir.normalize(); S.cab = Math.max(S.cab, .05); } roce = true; } S.pos.y = Math.min(S.pos.y, 900); return { roce, sobre: S.pos.y - su, dentro, tur }; },
    corta() { for (const e of est) e.h.forEach(p => p.copy(S.pos)); },
    pinta(dt, t, U) {
      nave.position.copy(S.pos); mt.lookAt(V(), S.dir, UP); q.setFromRotationMatrix(mt); nave.quaternion.copy(q); cuerpo.rotation.z = S.ala; cuerpo.position.y = Math.sin(t * 1.7) * .25; nucleo.scale.setScalar(.35 + cl((S.vel - 60) / 170, 0, 1) * .75); nave.updateMatrixWorld(true);
      if (U) { U.uNave.value.set(S.pos.x, S.pos.y, S.pos.z, 1); U.uNaveD.value.copy(S.dir); U.uT.value = t; }
      const quieto = S.vel < 12; for (const e of est) { t1.set(e.s * 6.6, 1.6, 4.2).applyMatrix4(cuerpo.matrixWorld); if (e.h[0].distanceToSquared(t1) > 2.2 || quieto) { for (let i = NE - 1; i > 0; i--) e.h[i].copy(e.h[i - 1]); e.h[0].copy(t1); } const a = e.o.geometry.attributes.position; t2.set(0, 1, 0).applyQuaternion(cuerpo.getWorldQuaternion(q)); for (let i = 0; i < NE; i++) { const w = (.16 + i / NE * (.5 + S.entropia * 2.2)), p = i ? e.h[i] : t1; const j = S.entropia * (i / NE) * 2.4; a.setXYZ(i * 2, p.x + t2.x * w + Math.sin(i * 9.1) * j, p.y + t2.y * w + Math.cos(i * 7.3) * j, p.z + t2.z * w); a.setXYZ(i * 2 + 1, p.x - t2.x * w, p.y - t2.y * w, p.z - t2.z * w); } a.needsUpdate = true; e.o.material.uniforms.uS.value = S.entropia; }
      const kv = cl((S.vel - 95) / 130, 0, 1); viento.material.opacity = kv * .22; if (kv > 0) { const a = vg.attributes.position, c = camara.position; vp.forEach((p, i) => { for (const [k, L] of [['x', 260], ['y', 150], ['z', 260]]) { let d = p[k] - c[k]; d = ((d + L / 2) % L + L) % L - L / 2; p[k] = c[k] + d; } const l = 5 + kv * 20; a.setXYZ(i * 2, p.x, p.y, p.z); a.setXYZ(i * 2 + 1, p.x - S.dir.x * l, p.y - S.dir.y * l, p.z - S.dir.z * l); }); a.needsUpdate = true; }
    },
    camara(dt, t, altura, raton) {
      if (S.plano) { t1.copy(S.plano.pos); t2.copy(S.plano.mira); if (raton) { t3.crossVectors(t2.clone().sub(t1).normalize(), UP); t1.addScaledVector(t3, raton.x * 9).addScaledVector(UP, raton.y * 5); } S.fov = amor(S.fov, S.plano.fov || 55, 3, dt); S.camL = amor(S.camL, S.plano.l || 2.6, 4, dt); }
      else { const k = cl(S.vel / 210, 0, 1.2); t3.set(S.dir.x, S.dir.y * .55, S.dir.z).normalize(); t1.copy(S.pos).addScaledVector(t3, -(25 - 5 * k)).addScaledVector(UP, 8.2 - 1.6 * k); t2.copy(S.pos).addScaledVector(S.dir, 34 + 40 * k).addScaledVector(UP, 3); S.fov = amor(S.fov, 56 + 30 * k * k, 3, dt); S.camL = amor(S.camL, 7.5, 2, dt); }
      const s = Math.abs(t1.x) < ANCHO / 2 && Math.abs(t1.z) < FONDO / 2 ? altura(t1.x, t1.z) + 7 : -80; if (t1.y < s) t1.y = s; S.cam.lerp(t1, 1 - Math.exp(-S.camL * dt)); S.mira.lerp(t2, 1 - Math.exp(-(S.camL + 2) * dt)); const s2 = Math.abs(S.cam.x) < ANCHO / 2 && Math.abs(S.cam.z) < FONDO / 2 ? altura(S.cam.x, S.cam.z) + 4 : -84; if (S.cam.y < s2) S.cam.y = s2;
      camara.position.copy(S.cam); S.sacude = amor(S.sacude, 0, 4, dt); const a = S.sacude + Math.max(0, S.vel - 170) * .0022; camara.position.x += Math.sin(t * 37) * a; camara.position.y += Math.sin(t * 43 + 1) * a; camara.lookAt(S.mira); if (!S.plano) camara.rotateZ(-S.ala * .22); camara.fov = S.fov; camara.updateProjectionMatrix();
    },
    salta() { if (S.plano) { S.cam.copy(S.plano.pos); S.mira.copy(S.plano.mira); } else { S.cam.copy(S.pos).addScaledVector(S.dir, -25).addScaledVector(UP, 8); S.mira.copy(S.pos).addScaledVector(S.dir, 40); } O.corta(); } }; return O;
}
