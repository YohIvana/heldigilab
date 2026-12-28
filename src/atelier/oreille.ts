// Oreille
import * as T from 'three';
import { type Atelier, type Etiquette, VERT, etat } from './etat';
import { partsHTML, quizHTML, refresh, view } from './moteur';
import { $, calm } from '../commun/dom';
import { type P3, cyl, ell, inflate, mat, mesh, peau, sph, vtube } from '../commun/formes';

let tym!: T.Mesh,
  oss!: T.Group,
  waves: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = [],
  coch: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [],
  hz = 1000,
  snd = !calm,
  tt = 0;
const LE: Etiquette[] = [
  {
    n: 'Pavillon',
    p: [-2.75, 0.7, 0.3],
    o: [-3.3, 1.9, 0.2],
    i: 'Capte les sons et les dirige vers le conduit.',
  },
  {
    n: 'Conduit auditif',
    p: [-1.4, 0.1, 0.3],
    o: [-1.7, 1.35, 0.3],
    i: 'Amène les ondes sonores au tympan. Il produit le cérumen.',
  },
  {
    n: 'Tympan',
    p: [-0.32, -0.15, 0.25],
    o: [-1.1, -1.35, 0.3],
    i: 'Membrane fine qui vibre au rythme du son.',
  },
  { n: 'Marteau', p: [-0.17, 0.42, 0.05], o: [-0.75, 1.85, 0.2], i: 'Premier osselet, fixé au tympan.' },
  {
    n: 'Enclume',
    p: [0.13, 0.42, 0.05],
    o: [0.15, 2.3, 0.2],
    i: 'Deuxième osselet, il relie marteau et étrier.',
  },
  {
    n: 'Étrier',
    p: [0.42, 0.02, 0.08],
    o: [0.1, -1.3, 0.3],
    i: "Le plus petit os du corps humain. Il transmet la vibration à l'oreille interne.",
  },
  {
    n: 'Canaux semi-circulaires',
    p: [1.05, 1.1, 0.1],
    o: [1.5, 1.95, 0.2],
    i: "Servent à l'équilibre, pas à l'audition.",
  },
  {
    n: 'Cochlée',
    p: [1.45, -0.3, 0.4],
    o: [2.1, -1.35, 0.3],
    i: 'Transforme les vibrations en signaux nerveux. Les aigus sont captés à la base, les graves au sommet.',
  },
  { n: 'Nerf auditif', p: [2.6, 0.3, 0], o: [3.1, 1.1, 0.1], i: "Conduit l'information jusqu'au cerveau." },
  {
    n: "Trompe d'Eustache",
    p: [0.7, -1.35, 0.1],
    o: [1.1, -2.2, 0.2],
    i: "Relie l'oreille moyenne à la gorge et équilibre la pression.",
  },
];
const oreille: Atelier & { tone(): void } = {
  n: 'Oreille',
  ...VERT,
  ar: 1.45,
  build(r) {
    const sk = mat(0x9a6848, { roughness: 0.6 }),
      os = mat(0xf5efe2, { roughness: 0.4 }),
      pu = mat(0x8d6bd1, { roughness: 0.35 });
    const P = new T.Group();
    P.position.set(-2.75, 0, 0);
    P.rotation.y = -0.75;
    mesh(
      inflate(
        [
          [0.25, 1.15],
          [-0.35, 1.3],
          [-0.8, 0.95],
          [-0.85, 0.3],
          [-0.62, -0.35],
          [-0.35, -1],
          [-0.02, -1.3],
          [0.25, -1.1],
          [0.3, -0.5],
          [0.42, 0.3],
        ],
        0.16,
      ),
      sk,
      [0, 0, 0],
      P,
    );
    mesh(
      vtube(
        [
          [0.32, 0.25, 0.13],
          [0.35, 0.85, 0.17],
          [0, 1.17, 0.18],
          [-0.5, 1.02, 0.18],
          [-0.72, 0.5, 0.18],
          [-0.55, -0.2, 0.16],
          [-0.32, -0.8, 0.13],
        ],
        [0.05, 0.1, 0.11, 0.11, 0.1, 0.08, 0.03],
      ),
      sk,
      [0, 0, 0],
      P,
    );
    mesh(
      vtube(
        [
          [0.05, 0.72, 0.13],
          [-0.35, 0.6, 0.15],
          [-0.42, 0.1, 0.16],
          [-0.15, -0.45, 0.15],
          [0.2, -0.42, 0.15],
        ],
        [0.04, 0.08, 0.08, 0.08, 0.04],
      ),
      sk,
      [0, 0, 0],
      P,
    );
    ell(P, 0x4a2d1e, [0.02, 0.05, 0.13], [0.22, 0.3, 0.07]);
    r.add(P);
    mesh(
      inflate(
        [
          [-2.2, 1.6],
          [-2.35, 0.5],
          [-2.3, -0.6],
          [-2.1, -1.7],
          [0, -2],
          [2.4, -1.8],
          [2.9, -0.4],
          [2.7, 1.2],
          [1.6, 1.8],
          [-0.4, 1.75],
        ],
        0.7,
        -1,
        0,
      ),
      mat(0xe9c9a8, { side: 2, roughness: 0.8 }),
      [0, 0, -0.35],
      r,
    );
    mesh(
      vtube(
        [
          [-2.55, 0.02, 0.02],
          [-1.9, 0.1, 0],
          [-1.1, 0, 0],
          [-0.36, 0, 0],
        ],
        [0.32, 0.28, 0.3, 0.33],
        50,
        28,
      ),
      peau(0xc98a63, 0.45),
      [0, 0, 0],
      r,
    );
    tym = mesh(
      cyl(0.34, 0.34, 0.025, 40),
      mat(0xf4b8a8, { transparent: true, opacity: 0.85 }),
      [-0.33, 0, 0],
      r,
    );
    tym.rotation.z = Math.PI / 2 + 0.2;
    oss = new T.Group();
    mesh(
      vtube(
        [
          [-0.29, -0.12, 0],
          [-0.22, 0.2, 0.02],
          [-0.17, 0.42, 0.03],
        ],
        [0.03, 0.045, 0.05],
      ),
      os,
      [0, 0, 0],
      oss,
    );
    ell(oss, os, [-0.16, 0.47, 0.03], [0.1, 0.11, 0.1]);
    ell(oss, os, [0.08, 0.45, 0.03], [0.13, 0.11, 0.1]);
    mesh(
      vtube(
        [
          [0.12, 0.42, 0.03],
          [0.24, 0.25, 0.03],
          [0.27, 0.03, 0.03],
        ],
        [0.07, 0.045, 0.03],
      ),
      os,
      [0, 0, 0],
      oss,
    );
    const st = mesh(new T.TorusGeometry(0.1, 0.022, 10, 24, Math.PI), os, [0.42, 0.02, 0.03], oss);
    st.rotation.z = Math.PI / 2;
    mesh(cyl(0.13, 0.13, 0.03, 20), os, [0.45, 0.02, 0.03], oss).rotation.z = Math.PI / 2;
    r.add(oss);
    ell(r, pu, [0.78, 0.08, 0], [0.32, 0.27, 0.24]);
    [
      [0.95, 0.62, 0, 0, 0, 0],
      [1.02, 0.5, 0.12, 0, 1.2, 0],
      [0.9, 0.5, -0.1, 1.35, 0.2, 0],
    ].forEach(([x, y, z, a, b, c]) => {
      const o = mesh(new T.TorusGeometry(0.42, 0.062, 14, 48), pu, [x, y, z], r);
      o.rotation.set(a, b, c);
    });
    const sp: P3[] = [],
      N = 46;
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        a = Math.PI * 0.95 + u * Math.PI * 5.2,
        q = 0.62 * (1 - u * 0.82);
      sp.push([1.5 + Math.cos(a) * q, -0.35 - Math.sin(a) * q * -1, 0.05 + u * 0.5]);
    }
    mesh(vtube(sp, [0.2, 0.17, 0.13, 0.09, 0.05], 150, 14), peau(0x8d6bd1, 0.45), [0, 0, 0], r);
    sp.forEach((p, i) => {
      const m = mesh(sph(0.13 * (1 - (i / N) * 0.72), 14), mat(0xffd33d, { emissive: 0x000000 }), p, r);
      m.castShadow = false;
      coch.push(m);
    });
    mesh(
      vtube(
        [
          [1.7, -0.2, -0.05],
          [2.2, 0.15, -0.1],
          [2.9, 0.35, -0.1],
          [3.4, 0.4, -0.1],
        ],
        [0.1, 0.14, 0.16, 0.16],
      ),
      0xf1c23c,
      [0, 0, 0],
      r,
    );
    mesh(
      vtube(
        [
          [0.05, -0.3, 0],
          [0.35, -0.85, 0],
          [0.75, -1.4, 0],
          [1.15, -1.85, 0],
        ],
        [0.16, 0.09, 0.12, 0.2],
      ),
      0xd98a76,
      [0, 0, 0],
      r,
    );
    for (let i = 0; i < 5; i++) {
      const m = mesh(
        new T.TorusGeometry(0.24, 0.016, 8, 36),
        new T.MeshBasicMaterial({ color: 0x0b2b25, transparent: true }),
        [0, 0, 0],
        r,
      );
      m.rotation.y = Math.PI / 2;
      waves.push(m);
    }
    oreille.tone();
  },
  tone() {
    const u = Math.max(0, Math.min(1, 1 - Math.log(hz / 60) / Math.log(16000 / 60)));
    coch.forEach((m, i) => {
      const k = Math.exp(-(((i / 46 - u) / 0.06) ** 2));
      m.material.color.set(0xd9ccf5).lerp(new T.Color(0xff8a00), k);
      m.scale.setScalar(1 + k * 0.45);
    });
  },
  labels: () => LE,
  enter() {
    view(0.05, 0.1, 9.6, [0.1, 0.05, 0]);
  },
  panel() {
    return `<h1>L'oreille</h1><div class="row"><button data-a="snd" aria-pressed="${snd}">Envoyer un son</button>${quizHTML}</div><label><span>Hauteur du son : <b id="hz">${hz.toLocaleString('fr-FR')} Hz</b></span><input type="range" min="0" max="100" value="${Math.round((Math.log(hz / 60) / Math.log(16000 / 60)) * 100)}" data-i="hz" id="rhz"></label><div class="info" id="info"><b>Grave ou aigu</b>Déplacez le curseur : la zone orange de la cochlée est celle qui réagit.</div>${partsHTML()}`;
  },
  act: {
    snd() {
      snd = !snd;
      refresh();
    },
    hz(v) {
      const f = 60 * (16000 / 60) ** (+v / 100);
      hz = Math.round(f / 10) * 10;
      $('hz').textContent = hz.toLocaleString('fr-FR') + ' Hz';
      oreille.tone();
      etat.dirty = true;
    },
  },
  tick(dt) {
    waves.forEach((w) => (w.visible = snd));
    if (!snd) return false;
    tt += dt;
    waves.forEach((w, i) => {
      const u = (tt * 0.45 + i / 5) % 1;
      w.position.set(-3.3 + u * 2.9, 0.05, 0.05);
      w.scale.setScalar(1.7 - u * 0.75);
      w.material.opacity = Math.min(1, u * 4);
    });
    const f = 6 + 5 * Math.log10(hz / 60),
      s = Math.sin(tt * f * 4) * 0.025;
    tym.position.x = -0.33 + s;
    oss.position.x = s;
    return true;
  },
};

export { oreille };
