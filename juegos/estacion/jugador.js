// Primera persona: ratón capturado, WASD, inercia suave, pasos, linterna y aliento.
import { THREE, amortigua } from '../../nucleo/motor.js'; import { ajuste } from '../../nucleo/guardado.js'; import { golpe, soplo } from '../../nucleo/sonido.js';
export function creaJugador(M, mundo) {
  const { camara, renderer } = M, l = renderer.domElement, pos = new THREE.Vector3(0.9, 0, 3.4), vel = new THREE.Vector3(), tec = new Set(); let giro = 0.25, inc = 0.02, paso = 0, activo = false, pie = 1, alt = 1.66;
  const J = { pos, zona: 'hub', get activo() { return activo; }, get giro() { return giro; }, mira(g, i = 0) { giro = g; inc = i; }, quieto: false };
  const lin = new THREE.SpotLight('#fff4e2', 0, 13, 0.5, 0.75, 1.3); lin.position.set(0.22, -0.18, 0.1); lin.target.position.set(0, -0.12, -4); camara.add(lin, lin.target); M.escena.add(camara); J.linterna = lin;
  J.captura = () => { activo = true; const r = l.requestPointerLock?.({ unadjustedMovement: true }); r?.catch?.(() => l.requestPointerLock()?.catch?.(() => {})); }; J.suelta = () => { activo = false; tec.clear(); if (document.pointerLockElement) document.exitPointerLock(); };
  addEventListener('mousemove', e => { if (!activo || J.quieto || document.pointerLockElement !== l) return; const s = 0.0021 * (ajuste('raton') ?? 1) * (J.lento ?? 1); if (Math.abs(e.movementX) > 400) return; giro -= e.movementX * s; inc = Math.max(-1.35, Math.min(1.35, inc - e.movementY * s)); });
  addEventListener('keydown', e => { if (!activo) return; tec.add(e.code); if (e.code === 'KeyF') { lin.intensity = lin.intensity > 0 ? 0 : 4; soplo({ f: 3000, d: 0.02, g: 0.2 }); } if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); }); addEventListener('keyup', e => tec.delete(e.code)); addEventListener('blur', () => tec.clear());
  const d = new THREE.Vector3();
  J.actualiza = dt => {
    const on = c => tec.has(c) ? 1 : 0; d.set(on('KeyD') + on('ArrowRight') - on('KeyA') - on('ArrowLeft'), 0, on('KeyS') + on('ArrowDown') - on('KeyW') - on('ArrowUp')); if (!activo || J.quieto) d.set(0, 0, 0); if (d.lengthSq() > 1) d.normalize();
    const v = on('ShiftLeft') ? 5.0 : 3.1; d.multiplyScalar(v).applyAxisAngle(THREE.Object3D.DEFAULT_UP, giro); vel.x = amortigua(vel.x, d.x, d.lengthSq() ? 11 : 9, dt); vel.z = amortigua(vel.z, d.z, d.lengthSq() ? 11 : 9, dt);
    const ax = pos.x, az = pos.z; pos.x += vel.x * dt; pos.z += vel.z * dt; J.zona = mundo.limita(pos); if (dt > 0) { const rx = (pos.x - ax) / dt, rz = (pos.z - az) / dt; if (Math.hypot(rx, rz) < Math.hypot(vel.x, vel.z)) { vel.x = amortigua(vel.x, rx, 20, dt); vel.z = amortigua(vel.z, rz, 20, dt); } }
    const q = Math.hypot(vel.x, vel.z); paso += q * dt * 1.55; if (Math.floor(paso) !== pie) { pie = Math.floor(paso); if (q > 0.8) { golpe(58 + Math.random() * 14, 0.09); soplo({ f: 500 + Math.random() * 300, f2: 180, d: 0.07, g: 0.09, q: 0.6 }); } }
    if (J.ajena) return; const k = Math.min(1, q / 3); camara.position.set(pos.x + Math.cos(giro) * Math.sin(paso * Math.PI) * 0.012 * k, alt + Math.abs(Math.sin(paso * Math.PI)) * 0.026 * k, pos.z - Math.sin(giro) * Math.sin(paso * Math.PI) * 0.012 * k); camara.rotation.set(inc, giro, 0, 'YXZ');
  };
  /** Lleva la cámara a una vista y la suelta con vuelve(). */
  const a = new THREE.Vector3(), qa = new THREE.Quaternion(), aux = new THREE.PerspectiveCamera();
  J.vista = (p, m, s = 0.8, fov = 62) => { J.ajena = true; a.copy(camara.position); qa.copy(camara.quaternion); const f0 = camara.fov; aux.position.copy(p); aux.up.set(0, 1, 0); aux.lookAt(m); const p1 = p.clone(), q1 = aux.quaternion.clone(), a0 = a.clone(), q0 = qa.clone(), n = J.nv = (J.nv || 0) + 1; return M.anima(s, x => { if (J.nv !== n) return; camara.position.lerpVectors(a0, p1, x); camara.quaternion.slerpQuaternions(q0, q1, x); camara.fov = f0 + (fov - f0) * x; camara.updateProjectionMatrix(); }); };
  J.vuelve = async (s = 0.6) => { const c = new THREE.Vector3(pos.x, alt, pos.z); aux.rotation.set(inc, giro, 0, 'YXZ'); const m = new THREE.Vector3(0, 0, -1).applyQuaternion(aux.quaternion).add(c); const n = (J.nv || 0) + 1; await J.vista(c, m, s); if (J.nv === n) J.ajena = false; };
  return J;
}
