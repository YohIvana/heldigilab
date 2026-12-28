// Modèles 3D dans les écrans : un seul moteur, déplacé d'une page à l'autre
import * as T from 'three';
import { calm } from '../commun/dom';
import { V3 } from '../commun/formes';
import { OBJ3 } from '../commun/mobilier';
import { faireCircuit } from './circuit';
import { faireCoeur } from './coeur';
import { sansModele } from './secours';

type Anime = (dt: number) => void;
/** o le modèle posé, t son animation, p l'angle de vue */
interface Modele {
  o: T.Group;
  t: Anime | null;
  p: number;
}
interface Moteur {
  R: T.WebGLRenderer;
  S: T.Scene;
  cam: T.PerspectiveCamera;
  m: Record<string, Modele>;
  f: number;
  vif: boolean;
}
let G: Moteur | null = null;
const libere = () => {
  if (G) {
    cancelAnimationFrame(G.f);
    G.vif = false;
  }
};
const modeles = (c: HTMLCanvasElement) => {
  try {
    if (!G) {
      const R = new T.WebGLRenderer({ antialias: true, alpha: true }),
        S = new T.Scene(),
        cam = new T.PerspectiveCamera(30, 1, 0.05, 60);
      R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      const es = new T.Scene();
      es.background = new T.Color(0xaab8b4);
      [
        [-6, 5, 4, 3, 7, 6],
        [6, 4, 3, 2, 7, 4],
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
      G = { R, S, cam, m: {}, f: 0, vif: false };
    }
  } catch (x) {
    sansModele(c);
    return;
  }
  const E = G;
  const k = c.dataset.modele!;
  if (!E.m[k]) {
    const g = new T.Group(),
      i = new T.Group();
    g.add(i);
    let t: Anime | null = null;
    if (k === 'coeur') {
      const C = faireCoeur(i);
      C.ext.visible = false;
      t = (dt) => C.tick(dt, 70, true);
    } else if (k === 'circuit') {
      const K = faireCircuit(i);
      t = (dt) => K.tick(dt);
    } else if (k === 'reactions')
      (
        [
          ['chauffe', 0, 0],
          ['becher', 0, 0, 0.1],
          ['erlen', -0.34, 0.06],
          ['tubes', 0.42, 0],
        ] as [string, number, number, number?][]
      ).forEach(([n, x, z, y = 0]) => {
        const o = new T.Group();
        OBJ3[n].f(o);
        o.position.set(x, y, z);
        i.add(o);
      });
    else OBJ3.microscope.f(i);
    const b = new T.Box3().setFromObject(i),
      s = b.getSize(V3()),
      m = b.getCenter(V3());
    i.position.sub(m);
    const o = new T.Group();
    o.add(g);
    g.scale.setScalar(2.5 / Math.max(s.x, s.y, s.z));
    E.m[k] = { o, t, p: k === 'circuit' ? 0.75 : 0.12 };
  }
  const M = E.m[k];
  Object.values(E.m).forEach((x) => E.S.remove(x.o));
  E.S.add(M.o);
  const v = E.R.domElement;
  v.setAttribute('aria-label', c.getAttribute('aria-label')!);
  v.dataset.pose = '1';
  c.replaceWith(v);
  let ry = -0.4,
    px: number | null = null,
    der = performance.now();
  E.vif = true;
  v.onpointerdown = (e) => {
    px = e.clientX;
    v.setPointerCapture(e.pointerId);
  };
  v.onpointermove = (e) => {
    if (px != null) {
      ry += (e.clientX - px) * 0.011;
      px = e.clientX;
      if (calm) des(0);
    }
  };
  v.onpointerup = v.onpointercancel = () => (px = null);
  let W = 0,
    H = 0;
  const des = (dt: number) => {
    const w = v.clientWidth,
      q = v.clientHeight;
    if (!w || !q) return;
    if (w !== W || q !== H) {
      W = w;
      H = q;
      E.R.setSize(w, q, false);
      E.cam.aspect = w / q;
      const z = Math.max(5.6, (5.6 * 1.05) / E.cam.aspect);
      E.cam.position.set(0, z * Math.sin(M.p), z * Math.cos(M.p));
      E.cam.lookAt(0, 0, 0);
      E.cam.updateProjectionMatrix();
    }
    if (px == null && !calm) ry += dt * 0.45;
    M.o.rotation.y = ry;
    if (!calm) M.t?.(dt);
    E.R.render(E.S, E.cam);
  };
  des(0);
  const tic = (t: number) => {
    if (!E.vif || !v.isConnected) return;
    E.f = requestAnimationFrame(tic);
    if (document.hidden) return;
    const dt = Math.max(0, Math.min(0.05, (t - der) / 1000));
    der = t;
    des(dt);
  };
  if (calm) setTimeout(() => des(0), 60);
  else E.f = requestAnimationFrame(tic);
};

export { libere, modeles };
