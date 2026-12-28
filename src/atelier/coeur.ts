// Cœur humain
import * as T from 'three';
import { type Atelier, type Etiquette, VERT, etat } from './etat';
import { partsHTML, quizHTML, refresh, view } from './moteur';
import { HEART } from '../commun/coeur-contours';
import { $, calm } from '../commun/dom';
import { type P3, boxG, curve, inflate, mat, mesh, shape, sph, vtube } from '../commun/formes';

const RG = 0xd23a3f,
  BL = 0x3566c9;
let ext!: T.Group,
  cut!: T.Group,
  open = true,
  bpm = 70,
  ph = 0,
  play = !calm,
  cells: T.Mesh[] = [],
  body!: T.Group;
const FL: [T.CatmullRomCurve3, number][] = [];
const LH: Etiquette[] = [
  {
    n: 'Oreillette droite',
    p: [-0.8, 0.7, 0.1],
    o: [-2.6, 0.75, 0.2],
    i: 'Reçoit le sang pauvre en oxygène venu du corps par les veines caves.',
  },
  {
    n: 'Ventricule droit',
    p: [-0.5, -0.4, 0.1],
    o: [-2.6, -0.55, 0.2],
    i: "Envoie le sang vers les poumons par l'artère pulmonaire.",
  },
  {
    n: 'Oreillette gauche',
    p: [0.75, 0.75, 0.1],
    o: [2.7, 0.45, 0.2],
    i: 'Reçoit le sang riche en oxygène venu des poumons.',
  },
  {
    n: 'Ventricule gauche',
    p: [0.8, -0.6, 0.1],
    o: [2.7, -0.55, 0.2],
    i: 'Sa paroi est la plus épaisse : il propulse le sang dans tout le corps.',
  },
  {
    n: 'Aorte',
    p: [0.1, 2.35, 0],
    o: [-1.3, 2.95, 0],
    i: 'La plus grosse artère. Elle distribue le sang riche en oxygène.',
  },
  {
    n: 'Artère pulmonaire',
    p: [1.05, 1.9, 0.3],
    o: [2.5, 2.3, 0.2],
    i: 'La seule grosse artère qui transporte du sang pauvre en oxygène.',
  },
  {
    n: 'Veine cave supérieure',
    p: [-0.95, 1.9, 0],
    o: [-2.7, 1.9, 0],
    i: 'Ramène le sang de la tête et des bras.',
  },
  {
    n: 'Veine cave inférieure',
    p: [-1.02, -1.7, -0.3],
    o: [-2.6, -1.75, 0],
    i: 'Ramène le sang du ventre et des jambes.',
  },
  {
    n: 'Veines pulmonaires',
    p: [1.9, 1, -0.1],
    o: [2.8, 1.35, 0.1],
    i: "Rapportent des poumons le sang riche en oxygène. L'humain en a quatre.",
  },
  {
    n: 'Valve tricuspide',
    p: [-0.72, 0.2, 0.12],
    o: [-2.6, 0.1, 0.2],
    i: "Empêche le sang de remonter dans l'oreillette droite.",
    when: () => open,
  },
  {
    n: 'Valve mitrale',
    p: [0.72, 0.2, 0.12],
    o: [2.7, -0.05, 0.2],
    i: "Empêche le sang de remonter dans l'oreillette gauche.",
    when: () => open,
  },
  {
    n: 'Septum',
    p: [0.22, -0.6, 0.05],
    o: [1.9, -2.1, 0.2],
    i: 'Cloison qui sépare le sang des deux côtés du cœur.',
    when: () => open,
  },
];
const setOpen = (v: boolean) => {
  open = v;
  ext.visible = !v;
  cut.visible = v;
  cells.forEach((c) => (c.visible = v));
};
const coeur: Atelier = {
  n: 'Cœur',
  ...VERT,
  ar: 1.3,
  build(r) {
    body = new T.Group();
    r.add(body);
    const mus = mat(0xc4454a, { roughness: 0.38 }),
      ro = mat(RG, { roughness: 0.35 }),
      bl = mat(BL, { roughness: 0.35 });
    const tube = (p: P3[], rad: number[], m: T.MeshStandardMaterial) =>
      mesh(vtube(p, rad, 60, 20), m, [0, 0, 0], body);
    tube(
      [
        [0.55, 0.1, -0.35],
        [0.25, 0.9, -0.4],
        [-0.08, 1.75, -0.25],
        [0.15, 2.4, -0.2],
        [0.7, 2.35, -0.45],
        [0.95, 1.7, -0.75],
        [0.95, 0.6, -1],
      ],
      [0.24, 0.27, 0.29, 0.29, 0.26, 0.23, 0.2],
      ro,
    );
    [
      [-0.05, 0.25],
      [0.22, 0.3],
      [0.5, 0.25],
    ].forEach(([x, d]) =>
      tube(
        [
          [x, 2.45, -0.22],
          [x - 0.02, 2.8, -0.2],
          [x + (x - 0.2) * 0.3, 3.1, -0.2],
        ],
        [0.11, 0.09, 0.09],
        ro,
      ),
    );
    tube(
      [
        [-0.2, 0.0, -0.05],
        [-0.05, 0.9, 0.32],
        [0.3, 1.55, 0.3],
        [0.95, 1.85, 0.15],
        [1.6, 1.8, -0.1],
      ],
      [0.25, 0.27, 0.26, 0.22, 0.18],
      bl,
    );
    tube(
      [
        [-0.95, 2.75, -0.1],
        [-0.95, 1.8, -0.1],
        [-0.85, 0.95, -0.15],
      ],
      [0.21, 0.22, 0.24],
      bl,
    );
    tube(
      [
        [-1, -2.15, -0.35],
        [-1.02, -1, -0.55],
        [-0.98, 0.3, -0.45],
      ],
      [0.22, 0.22, 0.24],
      bl,
    );
    [
      [1, 0.12],
      [0.62, -0.1],
    ].forEach(([y, z]) =>
      tube(
        [
          [2.05, y, -0.15 + z * 0.3],
          [1.5, y - 0.05, -0.25],
          [0.95, 0.78, -0.3],
        ],
        [0.12, 0.13, 0.15],
        ro,
      ),
    );
    ext = new T.Group();
    mesh(inflate(HEART.out, 0.95), mus, [0, 0, 0], ext);
    mesh(
      inflate(
        HEART.OD.map((p) => [p[0] * 1.08 - 0.03, p[1] * 1.05]),
        0.8,
      ),
      mat(0xd66a68),
      [-0.05, 0, 0.12],
      ext,
    );
    mesh(
      inflate(
        HEART.OG.map((p) => [p[0] * 1.05 + 0.03, p[1] * 1.02]),
        0.75,
      ),
      mat(0xd66a68),
      [0.08, 0, 0.05],
      ext,
    );
    const cor = mat(0xf1b04c);
    (
      [
        [
          [-0.02, 0.75, 0.8],
          [0.1, 0.1, 0.98],
          [0.32, -0.6, 0.93],
          [0.6, -1.35, 0.62],
        ],
        [
          [0.1, 0.1, 0.98],
          [0.55, -0.1, 0.95],
          [1, -0.5, 0.72],
        ],
        [
          [-0.25, 0.55, 0.9],
          [-0.7, 0.15, 0.86],
          [-1.02, -0.2, 0.58],
        ],
      ] as P3[][]
    ).forEach((p, i) =>
      mesh(vtube(p, [0.045, 0.035, 0.015], 30, 8), i === 1 ? mat(0xe0575c) : cor, [0, 0, 0], ext),
    );
    body.add(ext);
    cut = new T.Group();
    mesh(inflate(HEART.out, 0.95, -1, 0), mus, [0, 0, 0], cut);
    const H = HEART,
      K = ['OD', 'VD', 'OG', 'VG'] as const;
    mesh(
      new T.ShapeGeometry(
        shape(
          H.out,
          K.map((k) => H[k]),
        ),
        1,
      ),
      mat(0xe98683, { side: 2, roughness: 0.6 }),
      [0, 0, 0.002],
      cut,
    );
    // les cavités creuses remplacent la demi-coque avant : fond visible à travers les ouvertures
    K.forEach((k) => {
      const c = k[1] === 'D' ? 0x3f6fd0 : 0xd6474b;
      const m = mesh(inflate(H[k], 0.42, -1, 0), mat(c, { side: 2, roughness: 0.45 }), [0, 0, 0], cut);
      m.castShadow = false;
    });
    const val = mat(0xfff3dc, { side: 2 });
    [
      [-0.72, 0.22],
      [0.72, 0.22],
    ].forEach(([x, y]) => {
      mesh(boxG(0.36, 0.3, 0.02), mat(x < 0 ? 0x3f6fd0 : 0xd6474b), [x, y, 0.008], cut);
      [-1, 1].forEach((d) => {
        const v = mesh(
          vtube(
            [
              [x + d * 0.2, y + 0.06, 0.05],
              [x + d * 0.13, y - 0.04, 0.06],
              [x + d * 0.03, y - 0.2, 0.05],
            ],
            [0.035, 0.028, 0.012],
            16,
            10,
          ),
          val,
          [0, 0, 0],
          cut,
        );
        v.name = 'v';
      });
    });
    body.add(cut);
    FL.push(
      [
        curve([
          [-0.95, 2.6, 0.22],
          [-0.95, 1.3, 0.2],
          [-0.8, 0.7, 0.12],
          [-0.72, 0.2, 0.14],
          [-0.55, -0.35, 0.12],
          [-0.1, -0.55, 0.12],
          [-0.15, 0.2, 0.3],
          [-0.02, 0.95, 0.62],
          [0.4, 1.6, 0.6],
          [1.5, 1.82, 0.2],
        ]),
        0x7fb0ff,
      ],
      [
        curve([
          [2, 1, 0.05],
          [1.4, 0.95, 0.05],
          [0.8, 0.75, 0.12],
          [0.72, 0.2, 0.14],
          [0.8, -0.6, 0.12],
          [0.6, -0.2, 0.12],
          [0.42, 0.5, 0.1],
          [0.15, 1.2, 0.25],
          [-0.05, 1.8, 0.14],
          [0.15, 2.42, 0.2],
          [0.75, 2.3, -0.1],
        ]),
        0xffc2b8,
      ],
    );
    FL.forEach(([c, k]) => {
      for (let i = 0; i < 14; i++) {
        const m = mesh(sph(0.062, 12), new T.MeshBasicMaterial({ color: k }), [0, 0, 0], r);
        m.castShadow = false;
        m.userData = { c, u: i / 14 };
        cells.push(m);
      }
    });
    cells.forEach((m) => m.position.copy(m.userData.c.getPointAt(m.userData.u)));
    setOpen(true);
  },
  labels: () => LH,
  enter() {
    view(0.12, 0.08, 9.4, [0, 0.35, 0]);
  },
  panel() {
    return `<h1>Cœur humain</h1><div class="row"><button data-a="cut" aria-pressed="${open}">Vue en coupe</button><button data-a="play" aria-pressed="${play}">Battement</button>${quizHTML}</div><label><span>Fréquence : <b id="bpm">${bpm}</b> battements par minute</span><input type="range" min="40" max="180" value="${bpm}" data-i="bpm" id="rbpm"></label><div class="info" id="info"><b>Bleu et rouge</b>Bleu : sang pauvre en oxygène. Rouge : sang riche en oxygène. C'est une convention, le sang réel est toujours rouge.</div>${partsHTML()}`;
  },
  act: {
    cut() {
      setOpen(!open);
      etat.sel = null;
      etat.quiz = null;
      refresh();
    },
    play() {
      play = !play;
      refresh();
    },
    bpm(v) {
      bpm = +v;
      $('bpm').textContent = v;
    },
  },
  tick(dt) {
    if (!play) return false;
    ph = (ph + (dt * bpm) / 60) % 1;
    const a = Math.exp(-(((ph - 0.12) / 0.07) ** 2)),
      v = Math.exp(-(((ph - 0.36) / 0.11) ** 2));
    body.scale.set(1 - 0.035 * v + 0.01 * a, 1 - 0.025 * v, 1 - 0.05 * v);
    const k = ((dt * bpm) / 60) * (0.02 + 0.42 * v);
    cells.forEach((m) => {
      const d = m.userData;
      d.u = (d.u + k * 0.35) % 1;
      m.position.copy(d.c.getPointAt(d.u));
    });
    return true;
  },
};

export { coeur };
