// Le logo en 3D : un erlenmeyer que l'on fait tourner, dans le bandeau commun à toutes les pages
import * as T from 'three';
import { $, calm } from '../commun/dom';
import { type P2, V3 } from '../commun/formes';

const cv = $<HTMLCanvasElement>('flacon');
let R: T.WebGLRenderer;
const go = () => {
  try {
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  } catch (e) {
    cv.hidden = true;
    return;
  }
  R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1, 0.1, 40);
  cam.position.set(0, 1.1, 9.6);
  cam.lookAt(0, 0.15, 0);
  const es = new T.Scene();
  es.background = new T.Color(0x5fb9a4);
  [
    [-6, 5, 4, 3, 7, 7],
    [6, 4, 3, 2, 7, 5],
    [0, 8, 0, 8, 5, 4],
  ].forEach(([x, y, z, a, b, i]) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(a, b),
      new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  S.environment = new T.PMREMGenerator(R).fromScene(es, 0.03).texture;
  const l = new T.DirectionalLight(0xffffff, 1.6);
  l.position.set(-3, 6, 6);
  S.add(l);
  const g = new T.Group();
  S.add(g);
  const lathe = (p: P2[], m: T.Material, o: number) => {
    const x = new T.Mesh(
      new T.LatheGeometry(
        p.map(([x, y]) => new T.Vector2(x, y)),
        72,
      ),
      m,
    );
    x.renderOrder = o;
    g.add(x);
    return x;
  };
  lathe(
    [
      [0, -1.6],
      [1.55, -1.6],
      [1.72, -1.45],
      [1.68, -1.25],
      [0.5, 0.75],
      [0.5, 1.7],
      [0.66, 1.76],
      [0.66, 1.86],
    ],
    new T.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transparent: true,
      opacity: 0.24,
      envMapIntensity: 1.7,
      side: 2,
      depthWrite: false,
    }),
    5,
  );
  lathe(
    [
      [0, -1.52],
      [1.5, -1.52],
      [1.62, -1.4],
      [1.58, -1.24],
      [0.98, -0.25],
      [0, -0.25],
    ],
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, envMapIntensity: 0.8 }),
    1,
  );
  const ck = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [-0.62, -0.72],
          [-0.4, -0.95],
          [-0.18, -1.15],
          [0.12, -0.84],
          [0.62, -0.38],
        ]
          .map(([x, y]) => [x, y, Math.sqrt((1.64 - 0.606 * (y + 1.24)) ** 2 - x * x)])
          .map((p) => V3(...p)),
        false,
        'centripetal',
      ),
      60,
      0.085,
      12,
    ),
    new T.MeshStandardMaterial({ color: 0x00806a, roughness: 0.4 }),
  );
  ck.renderOrder = 6;
  g.add(ck);
  const bu = Array.from({ length: 16 }, (_, i) => {
    const m = new T.Mesh(
      new T.SphereGeometry(0.05 + (i % 4) * 0.025, 14, 10),
      new T.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.75,
        roughness: 0.1,
        depthWrite: false,
      }),
    );
    m.renderOrder = 4;
    m.userData = { u: i / 16, a: i * 2.4 };
    g.add(m);
    return m;
  });
  let W = 0,
    H = 0,
    vu = false,
    vy = 0,
    ry = -0.25,
    dep: number | null = null,
    der = 0;
  const taille = () => {
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (!W || !H) return;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    dess(0);
  };
  const dess = (dt: number) => {
    if (!dep && !calm) {
      vy += (Math.sin(performance.now() / 1700) * 0.12 - vy) * 0.04;
      ry += (vy * 2.2 - 0.1 - ry) * Math.min(1, dt * 1.4);
    }
    g.rotation.set(0, ry, Math.sin(ry * 1.5) * 0.06);
    bu.forEach((m) => {
      const d = m.userData;
      if (!calm) d.u = (d.u + dt * 0.17) % 1;
      const y = -0.2 + d.u * 3.1,
        r = y < 0.75 ? 0.75 * (1 - (y + 0.2) / 1.6) + 0.12 : 0.24;
      m.position.set(Math.cos(d.a + d.u * 3) * r, y, Math.sin(d.a + d.u * 3) * r);
      m.scale.setScalar(Math.sin(Math.PI * Math.min(1, d.u * 1.02)) || 0.01);
    });
    R.render(S, cam);
  };
  cv.onpointerdown = (e) => {
    dep = e.clientX;
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (dep != null) {
      ry += (e.clientX - dep) * 0.011;
      dep = e.clientX;
      if (calm) dess(0);
    }
  };
  cv.onpointerup = cv.onpointercancel = () => {
    dep = null;
  };
  new ResizeObserver(taille).observe(cv);
  const io = new IntersectionObserver((e) => {
    const v = e[e.length - 1].isIntersecting;
    if (v && !vu) {
      vu = true;
      der = performance.now();
      if (!calm) requestAnimationFrame(tic);
    }
    vu = v;
  });
  io.observe(cv);
  const tic = (t: number) => {
    if (!vu) return;
    requestAnimationFrame(tic);
    const dt = Math.max(0, Math.min(0.05, (t - der) / 1000));
    der = t;
    dess(dt);
  };
};
const o = new IntersectionObserver(
  (e) => {
    if (e.some((x) => x.isIntersecting)) {
      o.disconnect();
      go();
    }
  },
  { rootMargin: '400px' },
);
o.observe(cv);
