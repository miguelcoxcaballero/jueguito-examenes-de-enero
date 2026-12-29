// El depósito de cristal que lleva la nave: enseña cómo está el fluido en ese punto del mapa.
import * as THREE from 'three';
const N = 150, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a, b) => Math.min(b, Math.max(a, x)), K = ['vel', 'gas', 'liq'];
/** estado: {vel, gas, liq en 0..1, col} */
export function creaGota(M) {
  const g = new THREE.Group(), esf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ roughness: .35 }), N), P = Array.from({ length: N }, () => ({ p: V().randomDirection().multiplyScalar(.8 * Math.cbrt(Math.random())), v: V().randomDirection(), s: 0 })); esf.frustumCulled = false; esf.renderOrder = 4; g.add(esf);
  const vid = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uL: { value: -1 } }, vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,v,p;uniform float uL;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-max(dot(N,W),0.),2.6);float s=pow(max(dot(reflect(-W,N),normalize(vec3(-.5,.8,.6))),0.),60.);vec3 c=vec3(.74,.88,.92);float a=.10+.6*f+s*.7;if(p.y<uL){c=mix(c,vec3(.18,.45,.62),.8);a=max(a,.5);}gl_FragColor=vec4(c+s,a);}' })); vid.renderOrder = 5; g.add(vid);
  M.escena.add(g); const luna = V();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = V(), t = V(), d = V(), c = new THREE.Color(), cA = new THREE.Color(), agua = new THREE.Color('#7cc4e0'), S = { vel: .4, gas: .5, liq: 0 }; let reloj = 0;
  return { g, S, pinta(dt, est, cuerpo) {
    reloj += dt; for (const k of K) S[k] += ((est[k] || 0) - S[k]) * (1 - Math.exp(-5 * dt)); cA.set(est.col || '#e8472b');
    luna.set(0, 3.1, .6).applyMatrix4(cuerpo.matrixWorld); g.position.copy(luna); g.scale.setScalar(2.35);   // el líquido siempre a nivel, aunque la nave se incline
    const nl = S.liq * N, ng = nl + (N - nl) * cl(S.gas, 0, 1), tope = S.liq > .02 ? -.9 + 1.72 * Math.pow(cl(S.liq, 0, 1), .8) : -2;
    P.forEach((o, i) => { const li = i < nl, ga = !li && i < ng, ob = li ? .1 : ga ? .056 : 0; o.s += (ob - o.s) * Math.min(1, dt * 7);
      if (li) { t.set(Math.sin(i * 2.4 + reloj * .5 * (1 + i % 3)) * .7, -.86 + (tope + .8) * (i / Math.max(1, nl)), Math.cos(i * 2.4 + reloj * .4 * (1 + i % 4)) * .7); const w = Math.sqrt(Math.max(0, .84 - t.y * t.y)); t.x *= w; t.z *= w; o.p.lerp(t, Math.min(1, dt * 3)); o.v.y = Math.abs(o.v.y); }
      else { o.p.addScaledVector(o.v, dt * (.2 + S.vel * 3.6)); const L = o.p.length(); if (L > .88) { d.copy(o.p).divideScalar(L); const u = o.v.dot(d); if (u > 0) o.v.addScaledVector(d, -2 * u).normalize(); o.p.copy(d).multiplyScalar(.879); } if (o.p.y < tope) { o.p.y = tope; o.v.y = Math.abs(o.v.y) + .05; o.v.normalize(); } }
      m4.compose(o.p, q, e.setScalar(Math.max(1e-4, o.s))); esf.setMatrixAt(i, m4); esf.setColorAt(i, li ? agua : c.copy(cA)); });
    esf.instanceMatrix.needsUpdate = true; esf.instanceColor.needsUpdate = true; vid.material.uniforms.uL.value = tope; } };
}
