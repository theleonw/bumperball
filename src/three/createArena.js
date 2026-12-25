import * as THREE from 'three';

const COLORS = { rojo: 0xe8262f, azul: 0x1f7ae0, verde: 0x39d353, dorado: 0xf7b512 };

/** Cancha 3D con burbujas que ruedan y chocan. */
export function createArena(host, onHit) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223322, 1.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(4, 8, 3);
  scene.add(sun);

  const HX = 4.6, HZ = 3.2, RAD = 0.72;
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
  const box = (w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  for (let i = 0; i < 8; i++) box(HX / 4, 0.1, HZ * 2, i % 2 ? 0x2f8f3a : 0x37a344, -HX + HX / 8 + (i * HX) / 4, -0.05, 0);
  box(0.05, 0.02, HZ * 2, 0xffffff, 0, 0.01, 0);
  const rail = (len, x, z, rot, color) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, len, 4, 12), mat(color));
    m.rotation.set(0, rot, Math.PI / 2);
    m.position.set(x, 0.16, z);
    scene.add(m);
  };
  rail(HX * 2, 0, -HZ - 0.12, 0, 0xf7b512);
  rail(HX * 2, 0, HZ + 0.12, 0, 0xf7b512);
  rail(HZ * 2, -HX - 0.12, 0, Math.PI / 2, 0xe8262f);
  rail(HZ * 2, HX + 0.12, 0, Math.PI / 2, 0x1f7ae0);

  const shell = new THREE.SphereGeometry(RAD, 40, 28);
  const band = new THREE.SphereGeometry(RAD * 1.004, 12, 28, 0, Math.PI / 4);
  const dot = new THREE.SphereGeometry(0.035, 8, 8);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, depthWrite: false });

  const makeBall = (color, x, z) => {
    const group = new THREE.Group(), bubble = new THREE.Group();
    const tint = new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: 0.62, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
    bubble.add(new THREE.Mesh(shell, glass));
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(band, tint);
      b.rotation.y = (i * Math.PI) / 2;
      bubble.add(b);
    }
    for (let i = 0; i < 40; i++) {
      const d = new THREE.Mesh(dot, mat(0xeeeeee));
      d.position.setFromSphericalCoords(RAD * 0.99, 0.6 + (i % 4) * 0.65, (i * Math.PI) / 5);
      bubble.add(d);
    }
    group.add(bubble);
    const leg = new THREE.CapsuleGeometry(0.09, 0.5, 4, 8), dark = mat(0x161616);
    const legs = [-0.15, 0.15].map((dx) => {
      const l = new THREE.Mesh(leg, dark);
      l.position.set(dx, -RAD + 0.02, 0);
      group.add(l);
      return l;
    });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.36, 4, 12), mat(0x222222));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat(0xc58c66));
    torso.position.y = -0.06;
    head.position.y = 0.46;
    group.add(torso, head);
    group.position.set(x, RAD + 0.34, z);
    scene.add(group);
    const a = Math.random() * Math.PI * 2;
    return { group, bubble, tint, legs, v: new THREE.Vector2(Math.cos(a) * 1.6, Math.sin(a) * 1.6), squash: 0 };
  };

  const balls = [
    makeBall(COLORS.rojo, -3, -1.5), makeBall(COLORS.azul, 3, 1.4), makeBall(COLORS.rojo, -1.2, 1.7),
    makeBall(COLORS.azul, 1.4, -1.6), makeBall(COLORS.verde, 0, 0),
  ];
  let hits = 0, time = 0, visible = true;

  const push = () => balls.forEach((b) => {
    const a = Math.random() * Math.PI * 2;
    b.v.set(Math.cos(a) * 6, Math.sin(a) * 6);
  });
  renderer.domElement.addEventListener('pointerdown', push);

  const resize = () => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    const d = 10.5 * Math.max(1, 1.45 / camera.aspect);
    camera.position.set(0, d * 0.68, d * 0.74);
    camera.lookAt(0, 0.3, 0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  const vo = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  vo.observe(host);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.033);
    if (!visible) return;
    if (!reduce) time += dt;
    const move = reduce ? 0 : dt;
    balls.forEach((b) => {
      const p = b.group.position;
      p.x += b.v.x * move;
      p.z += b.v.y * move;
      if (Math.abs(p.x) > HX - RAD) { p.x = Math.sign(p.x) * (HX - RAD); b.v.x *= -1; b.squash = 1; }
      if (Math.abs(p.z) > HZ - RAD) { p.z = Math.sign(p.z) * (HZ - RAD); b.v.y *= -1; b.squash = 1; }
      const speed = b.v.length();
      b.v.setLength(THREE.MathUtils.damp(speed || 1, 1.7, 1.2, move));
    });
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        const n = new THREE.Vector2(b.group.position.x - a.group.position.x, b.group.position.z - a.group.position.z);
        const d = n.length();
        if (d >= RAD * 2 || d === 0) continue;
        n.divideScalar(d);
        const overlap = (RAD * 2 - d) / 2;
        a.group.position.x -= n.x * overlap; a.group.position.z -= n.y * overlap;
        b.group.position.x += n.x * overlap; b.group.position.z += n.y * overlap;
        const rel = a.v.clone().sub(b.v).dot(n);
        if (rel > 0) {
          a.v.addScaledVector(n, -rel); b.v.addScaledVector(n, rel);
          a.squash = b.squash = 1;
          onHit?.(++hits);
        }
      }
    }
    balls.forEach((b, i) => {
      b.squash *= 0.88;
      const s = Math.sin(time * 40) * b.squash * 0.09;
      b.bubble.scale.set(1 + s, 1 - s, 1 + s);
      b.bubble.rotation.y += move * 0.25;
      b.group.position.y = RAD + 0.34 + Math.abs(Math.sin(time * 6 + i)) * 0.09;
      b.legs.forEach((l, k) => { l.rotation.x = Math.sin(time * 10 + k * Math.PI) * 0.5; });
    });
    renderer.render(scene, camera);
  });

  return {
    push,
    setColor(name) { balls.forEach((b, i) => { if (i % 2 === 0) b.tint.color.setHex(COLORS[name]); }); },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      vo.disconnect();
      scene.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
