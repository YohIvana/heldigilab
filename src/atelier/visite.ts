// Visite à la première personne : l'élève marche dans le laboratoire sans quitter sa chaise
import * as T from 'three';
import { type Atelier, type Etiquette, CLAIR, MODES, etat, orb, store } from './etat';
import { ball } from './molecules';
import { drawEquip, go, info, onPlane, refresh, visHit } from './moteur';
import { PHYS, physique } from './physique';
import { $, calm, vers } from '../commun/dom';
import { type P3, V3, boxG, cyl, mat, mesh, vtube } from '../commun/formes';
import { OBJ3 } from '../commun/mobilier';

const X0 = 12.4,
  Z0 = -4,
  Z1 = 3.6,
  AL = 0.9,
  EYE = 1.6;
interface Poste {
  k: string;
  n: string;
  x: number;
  t: string;
}
/** Où aller dans le laboratoire : clé de l'atelier, nom, place, phrase. */
const POSTES: Poste[] = (
  [
    ['vestiaire', 'Vestiaire', -11, 'Enfilez blouse, gants et lunettes avant de manipuler.'],
    ['reactions', 'Réactions chimiques', -8.8, 'Quinze réactifs à mélanger : gaz, précipités, couleurs.'],
    ['molecules', 'Molécules', -6.6, 'Construisez des chaînes de carbone et coupez le lactose.'],
    ['souris', 'Dissection', -4.2, 'Seul, en groupe ou en examen noté sur 20.'],
    ['coeur', 'Cœur', -2.1, 'Ouvrez-le et suivez le sang.'],
    ['oreille', 'Oreille', 0, 'Envoyez un son grave ou aigu.'],
    ['digestion', 'Digestion', 2.1, "Suivez une bouchée de la bouche à l'intestin."],
    ['microscope', 'Microscope', 4.2, "Faites la mise au point sur une cellule d'oignon."],
    ['pendule', 'Pendule', 7, 'Mesurez la période sur la Terre, la Lune ou Mars.'],
    ['circuit', 'Circuit électrique', 9.1, "Vérifiez la loi d'Ohm, sans griller la résistance."],
    ['lentille', 'Lentille', 11.2, "Cherchez l'image nette sur l'écran."],
  ] as [string, string, number, string][]
).map(([k, n, x, t]) => ({ k, n, x, t }));
const pos = V3(-9.9, 0, 1.7);
let y0 = 0.35,
  p0 = -0.06,
  path: [number, number][] = [],
  near: Poste | null = null,
  seen = store.get<string[]>('vus', []),
  held: Record<string, number> = {},
  want: Poste | null = null,
  g3: T.Group[] = [];
const BL = POSTES.map((s) => [s.x - 0.95, s.x + 0.95, -3.4, -2.05]).concat([
  [-5.55, -5.25, -4, -0.4],
  [5.45, 5.75, -4, -0.4],
]);
const hit = (x: number, z: number) =>
  x < -X0 + 0.4 ||
  x > X0 - 0.4 ||
  z < Z0 + 0.4 ||
  z > Z1 - 0.4 ||
  BL.some((b) => x > b[0] - 0.3 && x < b[1] + 0.3 && z > b[2] - 0.3 && z < b[3] + 0.3);
const panneau = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 74) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.font = `700 ${fs}px Space Grotesk, Verdana, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  [t].forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * fs * 1.25, w - 30));
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.anisotropy = 4;
  return new T.MeshBasicMaterial({ map: m });
};
const mini = (k: string) => {
  const pack = (o: T.Object3D, s: number, y: number) => {
      const c = o.clone(true);
      c.scale.setScalar(s);
      c.position.set(0, y, 0);
      c.traverse((m) => {
        m.castShadow = false;
      });
      return c;
    },
    root = (q: string) => {
      const m = MODES[q];
      if (!m.root) {
        m.root = new T.Group();
        m.build(m.root);
      }
      return m.root;
    };
  if (k === 'vestiaire') {
    const g = new T.Group();
    mesh(boxG(1.7, 1.5, 0.08), 0xe9dcc8, [0, 1.6, -0.3], g);
    [-0.55, 0, 0.55].forEach((x, i) => {
      mesh(cyl(0.02, 0.02, 0.14, 10), 0x5a6b7c, [x, 2.1, -0.2], g).rotation.x = Math.PI / 2;
      if (i === 0) {
        mesh(
          vtube(
            [
              [x, 2.06, -0.16],
              [x, 1.7, -0.16],
              [x, 1.15, -0.16],
            ],
            [0.07, 0.21, 0.25],
          ),
          0xffffff,
          [0, 0, 0],
          g,
        );
        [-1, 1].forEach((d) =>
          mesh(
            vtube(
              [
                [x + d * 0.12, 1.95, -0.16],
                [x + d * 0.27, 1.6, -0.14],
                [x + d * 0.29, 1.35, -0.12],
              ],
              [0.06, 0.06, 0.055],
            ),
            0xffffff,
            [0, 0, 0],
            g,
          ),
        );
      }
      if (i === 1)
        [-0.1, 0.1].forEach((d) => {
          mesh(
            vtube(
              [
                [x + d, 1.98, -0.18],
                [x + d, 1.75, -0.18],
                [x + d, 1.6, -0.18],
              ],
              [0.05, 0.07, 0.07],
            ),
            0x22b394,
            [0, 0, 0],
            g,
          );
          for (let f = 0; f < 4; f++)
            mesh(
              new T.CapsuleGeometry(0.014, 0.1, 4, 8),
              0x22b394,
              [x + d - 0.045 + f * 0.03, 1.52, -0.18],
              g,
            );
        });
      if (i === 2) {
        [-0.1, 0.1].forEach((d) =>
          mesh(new T.TorusGeometry(0.08, 0.014, 8, 28), 0x0b2b25, [x + d, 1.85, -0.17], g),
        );
        mesh(boxG(0.05, 0.014, 0.014), 0x0b2b25, [x, 1.86, -0.17], g);
      }
    });
    return g;
  }
  if (k === 'molecules') return pack(ball('lactose'), 0.075, 1.5);
  if (k === 'microscope') {
    const g = new T.Group();
    OBJ3.microscope.f(g);
    g.scale.setScalar(1.35);
    g.position.y = 0.9;
    return g;
  }
  root('physique');
  if (PHYS[k]) {
    return pack(PHYS[k].g, PHYS[k].s, 0.92);
  }
  return pack(
    root(k),
    ...(
      {
        reactions: [0.2, 0.94],
        souris: [0.19, 0.99],
        coeur: [0.17, 1.29],
        oreille: [0.17, 1.26],
        digestion: [0.16, 1.31],
      } as Record<string, [number, number]>
    )[k],
  );
};
const near1 = () => {
  const s = POSTES.reduce((a, b) => (Math.abs(b.x - pos.x) < Math.abs(a.x - pos.x) ? b : a));
  return Math.abs(s.x - pos.x) < 1.05 && pos.z < 0.6 ? s : null;
};
const turn = (to: number, dt: number) => {
  let d = (to - orb.yaw) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  const m = dt * 3.2;
  orb.yaw += Math.max(-m, Math.min(m, d));
  return Math.abs(d) < 0.03;
};
const aller = (s: Poste) => {
  want = s;
  path =
    pos.z < 0.2 && Math.abs(pos.x - s.x) > 0.3
      ? [
          [pos.x, AL],
          [s.x, AL],
          [s.x, -0.95],
        ]
      : [
          [s.x, AL],
          [s.x, -0.95],
        ];
  if (calm) {
    pos.set(s.x, 0, -0.95);
    orb.yaw = 0;
    orb.pit = -0.12;
    path = [];
    want = null;
    maj();
  }
  etat.dirty = true;
};
const maj = () => {
  const n = near1();
  if (n !== near) {
    near = n;
    refresh();
  }
};
const LB: Etiquette[] = POSTES.map((s) => ({
  n: s.n,
  p: [s.x, 2.12, -2.75],
  o: [s.x, 2.2, -2.75],
  full: 1,
  i: s.t,
  when: () => Math.abs(s.x - pos.x) < 5.2,
  act: () => aller(s),
}));
const visite: Atelier & { vu(k: string): void } = {
  n: 'Visite',
  ...CLAIR,
  pmin: -1,
  fov: 62,
  build(r) {
    const shell = (g: T.BufferGeometry, m: number | T.Material, p: P3) => {
      const o = mesh(g, m, p, r);
      o.castShadow = false;
      return o;
    };
    const tx = document.createElement('canvas');
    tx.width = tx.height = 256;
    const c = tx.getContext('2d')!;
    c.fillStyle = '#e9efec';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#d6e1db';
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);
    const fm = new T.CanvasTexture(tx);
    fm.colorSpace = T.SRGBColorSpace;
    fm.wrapS = fm.wrapT = T.RepeatWrapping;
    fm.repeat.set(20, 6);
    fm.anisotropy = 8;
    shell(boxG(X0 * 2, 0.1, Z1 - Z0), mat(0xffffff, { map: fm, roughness: 0.35 }), [0, -0.05, (Z0 + Z1) / 2]);
    shell(boxG(X0 * 2, 0.1, Z1 - Z0), new T.MeshBasicMaterial({ color: 0xf2f6f8 }), [0, 3.05, (Z0 + Z1) / 2]);
    [
      [-12.4, -5.4, 0xc3e4db],
      [-5.4, 5.6, 0xe3f1ed],
      [5.6, 12.4, 0xc3e4db],
    ].forEach(([a, b, k]) => {
      const w = b - a,
        x = (a + b) / 2;
      shell(boxG(w, 3, 0.1), mat(k, { roughness: 0.8 }), [x, 1.5, Z0]);
      shell(boxG(w, 0.9, 0.04), 0xffffff, [x, 0.45, Z0 + 0.07]);
    });
    [-X0, X0].forEach((x) => shell(boxG(0.1, 3, Z1 - Z0), 0xf4f7f5, [x, 1.5, (Z0 + Z1) / 2]));
    shell(boxG(X0 * 2, 3, 0.1), 0xf4f7f5, [0, 1.5, Z1]);
    [-5.4, 5.6].forEach((x) => {
      shell(boxG(0.12, 3, 3.6), 0xffffff, [x, 1.5, -2.2]);
      shell(boxG(0.14, 0.35, 7.6), 0x0b2b25, [x, 2.85, (Z0 + Z1) / 2]);
    });
    for (let x = -10.5; x <= 10.6; x += 3)
      [-1.6, 1.6].forEach((z) =>
        shell(boxG(1.3, 0.03, 0.3), new T.MeshBasicMaterial({ color: 0xffffff }), [x, 2.98, z]),
      );
    for (let x = -10; x <= 10; x += 4) {
      shell(boxG(2.4, 1.3, 0.06), 0xffffff, [x, 1.75, Z1 - 0.06]);
      const w = shell(new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ color: 0x9fd3f5 }), [
        x,
        1.75,
        Z1 - 0.1,
      ]);
      w.rotation.y = Math.PI;
      const h = shell(
        new T.CircleGeometry(0.7, 24, 0, Math.PI),
        new T.MeshBasicMaterial({ color: 0x5fae72 }),
        [x + 0.3, 1.2, Z1 - 0.11],
      );
      h.rotation.y = Math.PI;
      shell(boxG(0.05, 1.1, 0.03), 0xffffff, [x, 1.75, Z1 - 0.12]);
    }
    (
      [
        ['Chimie', -7.7, '#ffffff'],
        ['Sciences de la vie', 0.1, '#ffffff'],
        ['Physique', 9, '#ffffff'],
      ] as [string, number, string][]
    ).forEach(([t, x, k]) =>
      shell(new T.PlaneGeometry(2.6, 0.5), panneau(t, '#00806a', k, 720, 138, 80), [x, 2.72, Z0 + 0.08]),
    );
    POSTES.forEach((s) => {
      const g = new T.Group();
      g.position.set(s.x, 0, -2.75);
      g.userData.s = s;
      if (s.k !== 'vestiaire') OBJ3.paillasse.f(g);
      else mesh(boxG(1.7, 0.45, 0.5), 0x22b394, [0, 0.23, 0], g);
      g.children.forEach((o) => {
        if (s.k !== 'vestiaire') ((o.scale.x *= 0.88), (o.position.x *= 0.88));
      });
      g.add(mini(s.k));
      r.add(g);
      g3.push(g);
      if (s.k !== 'vestiaire') {
        const t = new T.Group();
        OBJ3.tabouret.f(t);
        t.position.set(s.x + 0.72, 0, -1.8);
        r.add(t);
      }
    });
    [
      [-12, 2.9],
      [-5.4, 3.1],
      [5.6, 3.1],
      [12, 2.9],
    ].forEach(([x, z]) => {
      mesh(cyl(0.2, 0.15, 0.36), 0x00806a, [x, 0.18, z], r);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        mesh(
          vtube(
            [
              [x, 0.35, z],
              [x + Math.cos(a) * 0.16, 0.8 + i * 0.04, z + Math.sin(a) * 0.16],
              [x + Math.cos(a) * 0.4, 0.95 + i * 0.05, z + Math.sin(a) * 0.4],
            ],
            [0.02, 0.05, 0.004],
            12,
            8,
          ),
          0x3f9a5c,
          [0, 0, 0],
          r,
        );
      }
    });
    orb.yaw = 0;
  },
  labels: () => LB,
  enter() {
    Object.assign(orb, { yaw: y0, pit: p0, min: 1, max: 1 });
    near = near1();
    refresh();
  },
  leave() {
    y0 = orb.yaw;
    p0 = orb.pit;
    held = {};
    path = [];
    want = null;
  },
  cam() {
    etat.cam.position.set(pos.x, EYE, pos.z);
    const p = Math.max(-1, Math.min(1, orb.pit));
    etat.cam.lookAt(
      pos.x + Math.sin(orb.yaw) * Math.cos(p),
      EYE + Math.sin(p),
      pos.z - Math.cos(orb.yaw) * Math.cos(p),
    );
  },
  panel() {
    const s = near;
    return `<h1>Visite du laboratoire</h1><p>Restez assis : touchez le sol ou un poste pour y aller. Glissez pour regarder autour de vous. Au clavier, utilisez les flèches.</p>
<div class="info" id="info"><b>${s ? s.n : "Vous êtes dans l'allée"}</b>${s ? s.t : 'Choisissez un poste ci-dessous ou approchez-vous.'}</div>
<div class="row">${s ? (s.k === 'vestiaire' ? '<button class="big" data-a="tenue">Tout enfiler</button>' : `<button class="big" data-a="ouvrir" data-v="${s.k}">Commencer : ${s.n.toLowerCase()}</button>`) : ''}</div>
<div class="pad" role="group" aria-label="Se déplacer"><button data-h="g" aria-label="Tourner à gauche">Tourner ←</button><button data-h="h" aria-label="Avancer">Avancer</button><button data-h="d" aria-label="Tourner à droite">→ Tourner</button><button data-h="b" aria-label="Reculer">Reculer</button></div>
<h2>Aller directement à un poste</h2><ul class="parts">${POSTES.map((x, i) => `<li><button data-a="vers" data-v="${i}">${x.n}${seen.includes(x.k) ? ' ✓' : ''}</button></li>`).join('')}</ul><p>${seen.length ? `${seen.length} poste${seen.length > 1 ? 's' : ''} ouvert${seen.length > 1 ? 's' : ''} sur ${POSTES.length}.` : 'Les postes ouverts seront cochés.'}</p>`;
  },
  act: {
    vers(v) {
      aller(POSTES[+v]);
    },
    tenue() {
      etat.equip = { blouse: 1, gants: 1, lunettes: 1 };
      drawEquip();
      visite.vu('vestiaire');
      refresh();
      info('Vous êtes prêt', 'Blouse, gants et lunettes sont mis.');
    },
    ouvrir(k) {
      visite.vu(k);
      if (PHYS[k]) {
        physique.sub = k;
        go('physique');
      } else go(k);
    },
  },
  vu(k) {
    if (!seen.includes(k)) {
      seen.push(k);
      store.set('vus', seen);
    }
  },
  tap() {
    const h = visHit(g3)[0];
    if (h) {
      let o: T.Object3D = h.object;
      while (!o.userData.s) o = o.parent!;
      aller(o.userData.s);
      return;
    }
    const p = onPlane(0);
    if (p && !hit(p.x, p.z) && Math.abs(p.x) < X0) {
      want = null;
      path = [[p.x, p.z]];
    }
  },
  hover() {
    const h = visHit(g3)[0],
      p = onPlane(0);
    $('view').style.cursor = h || (p && !hit(p.x, p.z)) ? 'pointer' : '';
  },
  tick(dt) {
    let mv = false;
    const go1 = (dx: number, dz: number) => {
      const x = pos.x + dx,
        z = pos.z + dz;
      let ok = false;
      if (!hit(x, pos.z)) {
        pos.x = x;
        ok = true;
      }
      if (!hit(pos.x, z)) {
        pos.z = z;
        ok = true;
      }
      return ok;
    };
    const k = (held.h ? 1 : 0) - (held.b ? 1 : 0),
      r = (held.d ? 1 : 0) - (held.g ? 1 : 0);
    if (k || r) {
      path = [];
      want = null;
      orb.yaw += r * dt * 1.7;
      go1(Math.sin(orb.yaw) * k * dt * 2.4, -Math.cos(orb.yaw) * k * dt * 2.4);
      mv = true;
    } else if (path.length) {
      const [tx, tz] = path[0],
        dx = tx - pos.x,
        dz = tz - pos.z,
        d = Math.hypot(dx, dz);
      if (d < 0.06) path.shift();
      else {
        turn(Math.atan2(dx, -dz), dt);
        const v = Math.min(d, dt * 3.4);
        if (!go1((dx / d) * v, (dz / d) * v)) path = [];
      }
      if (!path.length && !want) maj();
      mv = true;
    } else if (want) {
      const ok = turn(0, dt);
      orb.pit += (-0.12 - orb.pit) * Math.min(1, dt * 5);
      if (ok) {
        orb.yaw = 0;
        want = null;
      }
      mv = true;
    }
    if (mv) maj();
    return mv;
  },
};
const KEY: Record<string, string> = { ArrowUp: 'h', ArrowDown: 'b', ArrowLeft: 'g', ArrowRight: 'd' };
addEventListener('keydown', (e) => {
  const k = KEY[e.key];
  if (!k || etat.mode !== 'visite' || /INPUT|TEXTAREA|SELECT/.test((e.target as Element).tagName)) return;
  e.preventDefault();
  held[k] = 1;
});
addEventListener('keyup', (e) => {
  const k = KEY[e.key];
  if (k) held[k] = 0;
});
addEventListener('blur', () => (held = {}));
document.addEventListener('pointerdown', (e) => {
  const h = vers(e, '[data-h]');
  if (h) {
    e.preventDefault();
    held[h.dataset.h!] = 1;
  }
});
['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, () => (held = {})));

export { POSTES, aller, pos, visite };
