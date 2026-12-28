// Digestion
import * as T from 'three';
import { type Atelier, type Etiquette, VERT, etat } from './etat';
import { info, partsHTML, quizHTML, refresh, view } from './moteur';
import { $ } from '../commun/dom';
import {
  type P2,
  type P3,
  V3,
  curve,
  cyl,
  ell,
  inflate,
  mat,
  mesh,
  peau,
  sph,
  vtube,
} from '../commun/formes';

let bol!: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>,
  run: { s: number; u: number; said: number } | null = null,
  food = 'Lait';
const gi: P3[] = [];
for (let i = 0; i <= 70; i++) {
  const u = i / 70;
  gi.push([
    Math.sin(u * Math.PI * 8.5 - 0.3) * 0.5,
    -0.52 - u * 0.68,
    0.1 + 0.13 * Math.cos(u * Math.PI * 17),
  ]);
}
gi.push([-0.72, -1.2, 0.05]);
gi.unshift([-0.12, 0.12, 0.05], [-0.3, -0.1, 0], [-0.25, -0.38, -0.05]);
/** Étape du trajet : nom, points, et la courbe calculée dans build(). */
const SEG: [string, P3[], T.CatmullRomCurve3?][] = [
  [
    'Bouche',
    [
      [0, 2.78, 0.55],
      [0, 2.74, 0.3],
      [0, 2.55, 0.08],
    ],
  ],
  [
    'Œsophage',
    [
      [0, 2.55, 0.05],
      [0, 1.7, 0],
      [0.06, 1.02, 0.05],
    ],
  ],
  [
    'Estomac',
    [
      [0.06, 1.02, 0.05],
      [0.55, 0.95, 0.1],
      [0.68, 0.5, 0.12],
      [0.35, 0.12, 0.1],
      [-0.12, 0.12, 0.05],
    ],
  ],
  ['Intestin grêle', gi],
  [
    'Gros intestin',
    [
      [-0.72, -1.2, 0.05],
      [-0.8, -0.7, 0.05],
      [-0.78, -0.22, 0.08],
      [0, -0.3, 0.22],
      [0.8, -0.12, 0.05],
      [0.84, -0.7, 0.02],
      [0.75, -1.25, 0.02],
      [0.3, -1.42, 0],
      [0.02, -1.62, -0.05],
      [0, -2.1, 0],
    ],
  ],
];
const F: Record<string, string[]> = {
  Lait: [
    "Mastication et salive. Le lactose n'est pas encore attaqué.",
    'Le bol descend grâce aux contractions du tube.',
    'La pepsine commence à couper les protéines du lait. Le milieu est très acide.',
    'La lactase coupe le lactose en glucose et galactose, qui passent dans le sang. Sans lactase, on digère mal le lait.',
    "L'eau est absorbée. Le lactose non digéré y fermente et donne des gaz.",
  ],
  Pain: [
    "L'amylase de la salive commence à couper l'amidon.",
    'Le bol descend grâce aux contractions du tube.',
    "Brassage acide. L'amylase salivaire s'arrête.",
    "L'amylase du pancréas puis la maltase donnent du glucose, absorbé par les villosités.",
    "L'eau est absorbée, les fibres nourrissent les bactéries.",
  ],
  Viande: [
    'Les dents broient. Pas de digestion chimique des protéines ici.',
    'Le bol descend grâce aux contractions du tube.',
    'La pepsine coupe les protéines en morceaux plus courts.',
    'Trypsine et peptidases donnent des acides aminés, absorbés. La bile aide à digérer les graisses.',
    "L'eau est absorbée, les restes sont évacués.",
  ],
};
const LD: Etiquette[] = [
  {
    n: 'Bouche',
    p: [0, 2.75, 0.5],
    o: [-1.9, 3.05, 0.2],
    i: 'Broie les aliments et les mélange à la salive.',
  },
  {
    n: 'Œsophage',
    p: [0, 1.8, 0.1],
    o: [1.9, 2.45, 0.2],
    i: "Tube musculaire qui pousse les aliments vers l'estomac.",
  },
  {
    n: 'Foie',
    p: [-0.6, 0.95, 0.35],
    o: [-2.35, 1.1, 0.2],
    i: 'Produit la bile, qui disperse les graisses. Traite les nutriments absorbés.',
  },
  {
    n: 'Vésicule biliaire',
    p: [-0.42, 0.42, 0.4],
    o: [-2.35, 0.3, 0.2],
    i: 'Stocke la bile avant les repas.',
  },
  {
    n: 'Estomac',
    p: [0.65, 0.65, 0.3],
    o: [2.3, 1, 0.2],
    i: 'Brasse et attaque les protéines dans un milieu très acide.',
  },
  {
    n: 'Pancréas',
    p: [0.55, 0.02, -0.02],
    o: [2.3, 0.2, 0.1],
    i: "Verse des enzymes dans le duodénum et fabrique l'insuline.",
  },
  {
    n: 'Intestin grêle',
    p: [0.05, -0.75, 0.3],
    o: [2.3, -1.7, 0.2],
    i: "Environ 6 mètres chez l'adulte. C'est là que l'essentiel des nutriments est absorbé.",
  },
  {
    n: 'Gros intestin',
    p: [-0.8, -0.6, 0.15],
    o: [-2.35, -0.6, 0.2],
    i: "Récupère l'eau et héberge des milliards de bactéries.",
  },
  {
    n: 'Appendice',
    p: [-0.72, -1.52, 0.08],
    o: [-2.35, -1.6, 0.2],
    i: 'Petit prolongement du cæcum, en bas à droite du corps.',
  },
  { n: 'Rectum', p: [0, -1.95, 0.05], o: [1.5, -2.45, 0.2], i: "Stocke les selles avant l'évacuation." },
];
const digestion: Atelier = {
  n: 'Digestion',
  ...VERT,
  ar: 0.95,
  build(r) {
    const sk = peau(0x8a5a3c, 0.2);
    const b: P2[] = [
      [0, 1.95],
      [0.6, 1.9],
      [1.15, 1.7],
      [1.42, 1.2],
      [1.3, 0.3],
      [1.15, -0.5],
      [1.32, -1.4],
      [1.25, -2.2],
      [0, -2.4],
    ];
    mesh(
      inflate(
        [
          ...b,
          ...b
            .slice(1, -1)
            .reverse()
            .map((p): P2 => [-p[0], p[1]]),
        ],
        0.72,
      ),
      sk,
      [0, 0, -0.05],
      r,
    );
    mesh(cyl(0.3, 0.38, 0.6, 32, true), sk, [0, 2.15, -0.05], r);
    ell(r, sk, [0, 3.05, 0], [0.6, 0.78, 0.66]);
    ell(r, 0xb0504f, [0, 2.76, 0.52], [0.2, 0.07, 0.12]);
    ell(r, 0xe58a85, [0, 2.72, 0.4], [0.15, 0.05, 0.2]);
    mesh(vtube(SEG[1][1], [0.075, 0.075, 0.085]), 0xdc8f80, [0, 0, 0], r);
    mesh(
      vtube(
        [
          [0.02, 1.15, 0.05],
          [0.35, 1.28, 0.1],
          [0.72, 0.95, 0.12],
          [0.66, 0.45, 0.14],
          [0.35, 0.12, 0.12],
          [-0.12, 0.12, 0.05],
        ],
        [0.06, 0.25, 0.31, 0.26, 0.16, 0.07],
      ),
      peau(0xd9685f, 0.62),
      [0, 0, 0],
      r,
    );
    mesh(
      inflate(
        [
          [-1.12, 0.95],
          [-0.9, 1.38],
          [-0.3, 1.42],
          [0.35, 1.22],
          [0.12, 0.98],
          [-0.3, 0.75],
          [-0.75, 0.48],
          [-1.08, 0.5],
        ],
        0.36,
      ),
      mat(0x8a3431, { roughness: 0.3 }),
      [0, 0, 0.1],
      r,
    );
    mesh(
      vtube(
        [
          [-0.4, 0.68, 0.32],
          [-0.43, 0.45, 0.36],
          [-0.4, 0.3, 0.3],
        ],
        [0.03, 0.1, 0.03],
      ),
      0x5a9a3c,
      [0, 0, 0],
      r,
    );
    mesh(
      vtube(
        [
          [-0.05, -0.02, -0.08],
          [0.35, 0.05, -0.1],
          [0.85, 0.25, -0.12],
        ],
        [0.13, 0.1, 0.03],
      ),
      0xf0c05a,
      [0, 0, 0],
      r,
    );
    mesh(new T.TubeGeometry(curve(gi), 320, 0.085, 12), peau(0xeba08e, 0.72), [0, 0, 0], r);
    const gx = SEG[4][1],
      c = curve(gx),
      pts: P3[] = [],
      rad = [];
    for (let i = 0; i <= 80; i++) {
      const p = c.getPointAt(i / 80);
      pts.push([p.x, p.y, p.z]);
      rad.push(i > 68 ? 0.11 : 0.135 + 0.025 * Math.sin(i * 1.35));
    }
    mesh(vtube(pts, rad, 200, 16), peau(0xc9785f, 0.62), [0, 0, 0], r);
    mesh(
      vtube(
        [
          [-0.7, -1.3, 0.05],
          [-0.74, -1.48, 0.08],
          [-0.66, -1.62, 0.1],
        ],
        [0.06, 0.035, 0.02],
      ),
      0xc9785f,
      [0, 0, 0],
      r,
    );
    SEG.forEach((s) => (s[2] = curve(s[1])));
    bol = mesh(sph(0.095, 16), new T.MeshBasicMaterial({ color: 0xffd33d }), SEG[0][1][0], r);
    bol.renderOrder = 9;
    bol.material.depthTest = false;
  },
  labels: () => LD,
  enter() {
    view(0, 0.03, 12.4, [0, 0.5, 0]);
  },
  panel() {
    return `<h1>Le trajet des aliments</h1><div class="row">${Object.keys(F)
      .map((k) => `<button data-a="food" data-v="${k}" aria-pressed="${food === k}">${k}</button>`)
      .join(
        '',
      )}</div><div class="row"><button class="big" data-a="eat">Avaler une bouchée</button>${quizHTML}</div><div class="info" id="info"><b>Choisissez un aliment</b>Le point jaune suit son trajet. Le texte dit quelle enzyme agit à chaque étape.</div>${partsHTML()}`;
  },
  act: {
    food(v) {
      food = v;
      run = null;
      bol.position.copy(V3(...SEG[0][1][0]));
      refresh();
    },
    eat() {
      etat.quiz = null;
      $('quiz').textContent = "M'interroger";
      etat.sel = null;
      run = { s: 0, u: 0, said: -1 };
    },
  },
  leave() {
    run = null;
  },
  tick(dt) {
    if (!run) return false;
    if (run.said !== run.s) {
      run.said = run.s;
      info(SEG[run.s][0], F[food][run.s]);
    }
    run.u += dt / [2.6, 2.4, 5, 7, 6][run.s];
    if (run.u >= 1) {
      run.s++;
      run.u = 0;
      if (run.s > 4) {
        run = null;
        info('Trajet terminé', 'En réalité, il dure de un à trois jours environ.');
        return true;
      }
    }
    bol.position.copy(SEG[run.s][2]!.getPointAt(run.u));
    bol.material.color.set([0xffd33d, 0xffd33d, 0xe8b03a, 0xd99a3a, 0x8a5a2b][run.s]);
    return true;
  },
};

export { digestion };
