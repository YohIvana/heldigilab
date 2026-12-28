// Mobilier et verrerie
import * as T from 'three';
import { HEART } from './coeur-contours';
import { type P2, boxG, cyl, inflate, mat, mesh, verre, vtube } from './formes';

const PT = 0.9; // hauteur de paillasse
const erl = (g: T.Group, c: T.Material) => {
  const p = [
    [0, 0],
    [0.13, 0],
    [0.14, 0.02],
    [0.045, 0.22],
    [0.045, 0.3],
    [0.055, 0.31],
  ].map(([x, y]) => new T.Vector2(x, y));
  mesh(new T.LatheGeometry(p, 28), verre(), [0, 0, 0], g).renderOrder = 5;
  mesh(
    new T.LatheGeometry(
      [
        [0, 0.008],
        [0.122, 0.008],
        [0.13, 0.02],
        [0.088, 0.12],
        [0, 0.12],
      ].map(([x, y]) => new T.Vector2(x, y)),
      28,
    ),
    c,
    [0, 0, 0],
    g,
  );
};
/** Un objet du laboratoire : nom, posé au sol (big), encombrement, et f() qui le construit. */
export interface Objet {
  n: string;
  big?: number;
  s: P2;
  f(g: T.Group): void;
}
const OBJ3: Record<string, Objet> = {
  paillasse: {
    n: 'Paillasse',
    big: 1,
    s: [2, 0.9],
    f(g) {
      mesh(boxG(2, 0.06, 0.9), mat(0xffffff, { roughness: 0.2 }), [0, PT - 0.03, 0], g);
      mesh(boxG(1.86, 0.8, 0.74), 0x00806a, [0, 0.44, -0.03], g);
      [-0.62, 0, 0.62].forEach((x) => {
        mesh(boxG(0.57, 0.7, 0.03), 0x13a084, [x, 0.46, 0.35], g);
        mesh(boxG(0.2, 0.025, 0.03), 0xdfe6ea, [x, 0.74, 0.38], g);
      });
      mesh(boxG(1.8, 0.06, 0.7), 0x0b2b25, [0, 0.03, -0.03], g);
    },
  },
  tabouret: {
    n: 'Tabouret',
    big: 1,
    s: [0.5, 0.5],
    f(g) {
      mesh(cyl(0.21, 0.2, 0.06), 0x22b394, [0, 0.62, 0], g);
      const st = mat(0x5a6b7c, { metalness: 0.7, roughness: 0.35 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.78,
          o = mesh(cyl(0.017, 0.017, 0.63, 10), st, [Math.cos(a) * 0.17, 0.3, Math.sin(a) * 0.17], g);
        o.rotation.set(Math.sin(a) * -0.13, 0, Math.cos(a) * 0.13);
      }
      const r = mesh(new T.TorusGeometry(0.18, 0.013, 8, 32), st, [0, 0.22, 0], g);
      r.rotation.x = Math.PI / 2;
    },
  },
  armoire: {
    n: 'Armoire',
    big: 1,
    s: [1.1, 0.5],
    f(g) {
      mesh(boxG(1.1, 2, 0.46), 0xf4f7f5, [0, 1, 0], g);
      [-0.27, 0.27].forEach((x) => {
        mesh(boxG(0.48, 1.86, 0.02), 0xbdd8d0, [x, 1, 0.24], g);
        mesh(boxG(0.025, 0.24, 0.03), 0x0b2b25, [x * 0.22, 1, 0.26], g);
      });
      [0.55, 1, 1.45].forEach((y, j) =>
        [-0.38, -0.26, -0.14, 0.16, 0.28, 0.4].forEach((x, i) =>
          mesh(cyl(0.04, 0.04, 0.15, 16), [0x22b394, 0x4cc38a, 0x00806a][(i + j) % 3], [x, y, 0.27], g),
        ),
      );
    },
  },
  microscope: {
    n: 'Microscope',
    s: [0.3, 0.36],
    f(g) {
      const b = mat(0x12463c),
        w = mat(0xf4f7f5),
        k = mat(0x1b2333);
      mesh(boxG(0.24, 0.04, 0.32), b, [0, 0.02, 0], g);
      mesh(
        vtube(
          [
            [0, 0.03, -0.12],
            [0, 0.22, -0.17],
            [0, 0.36, -0.12],
            [0, 0.42, -0.02],
          ],
          [0.035, 0.035, 0.03],
          24,
          12,
        ),
        w,
        [0, 0, 0],
        g,
      );
      mesh(boxG(0.17, 0.018, 0.17), k, [0, 0.17, 0.02], g);
      mesh(boxG(0.09, 0.004, 0.03), 0xbfe0f5, [0, 0.182, 0.02], g);
      const t = mesh(cyl(0.034, 0.034, 0.2), w, [0, 0.42, 0.04], g);
      t.rotation.x = 0.45;
      const e = mesh(cyl(0.026, 0.026, 0.09), k, [0, 0.55, 0.1], g);
      e.rotation.x = 0.45;
      mesh(cyl(0.017, 0.012, 0.09), 0xc9d3da, [0, 0.27, 0.02], g);
      mesh(cyl(0.045, 0.045, 0.03), b, [0, 0.34, 0], g);
      [-0.05, 0.05].forEach((x) => {
        const o = mesh(cyl(0.028, 0.028, 0.03), k, [x, 0.12, -0.15], g);
        o.rotation.z = Math.PI / 2;
      });
    },
  },
  becher: {
    n: 'Bécher',
    s: [0.24, 0.24],
    f(g) {
      mesh(cyl(0.1, 0.1, 0.24, 32, true), verre(), [0, 0.12, 0], g).renderOrder = 5;
      mesh(cyl(0.094, 0.094, 0.12), mat(0x4ba3f2, { transparent: true, opacity: 0.85 }), [0, 0.066, 0], g);
    },
  },
  erlen: {
    n: 'Erlenmeyer',
    s: [0.28, 0.28],
    f(g) {
      erl(g, mat(0xd6127e, { transparent: true, opacity: 0.85 }));
    },
  },
  tubes: {
    n: 'Tubes à essai',
    s: [0.5, 0.16],
    f(g) {
      const b = mat(0xc58a4a);
      mesh(boxG(0.46, 0.02, 0.12), b, [0, 0.01, 0], g);
      mesh(boxG(0.46, 0.015, 0.12), b, [0, 0.15, 0], g);
      [-0.22, 0.22].forEach((x) => mesh(boxG(0.02, 0.16, 0.12), b, [x, 0.08, 0], g));
      [0x22b394, 0x4cc38a, 0x00806a, 0xd6127e, 0xf08c2e].forEach((c, i) => {
        const x = -0.16 + i * 0.08;
        mesh(cyl(0.021, 0.021, 0.24, 16, true), verre(), [x, 0.14, 0], g).renderOrder = 5;
        mesh(cyl(0.018, 0.018, 0.09, 16), c, [x, 0.07, 0], g);
      });
    },
  },
  chauffe: {
    n: 'Plaque chauffante',
    s: [0.32, 0.36],
    f(g) {
      mesh(boxG(0.32, 0.09, 0.36), 0xf4f7f5, [0, 0.045, 0], g);
      mesh(cyl(0.12, 0.12, 0.012), 0x1b2333, [0, 0.096, -0.03], g);
      [-0.08, 0.08].forEach(
        (x) => (mesh(cyl(0.02, 0.02, 0.02, 16), 0x0b2b25, [x, 0.05, 0.185], g).rotation.x = Math.PI / 2),
      );
    },
  },
  balance: {
    n: 'Balance',
    s: [0.3, 0.32],
    f(g) {
      mesh(boxG(0.28, 0.06, 0.32), 0xf4f7f5, [0, 0.03, 0], g);
      mesh(cyl(0.1, 0.1, 0.012), 0xc9d3da, [0, 0.085, -0.04], g);
      mesh(boxG(0.14, 0.004, 0.05), 0x9fd6b4, [0, 0.062, 0.11], g);
    },
  },
  coeur: {
    n: 'Maquette du cœur',
    s: [0.25, 0.25],
    f(g) {
      mesh(cyl(0.09, 0.11, 0.03), 0x12463c, [0, 0.015, 0], g);
      mesh(cyl(0.01, 0.01, 0.1), 0xc9d3da, [0, 0.07, 0], g);
      const o = mesh(inflate(HEART.out, 0.85), 0xc9393f, [0, 0.24, 0], g);
      o.scale.setScalar(0.07);
      const a = mesh(
        vtube(
          [
            [0.02, 0.3, 0],
            [0.0, 0.42, 0],
            [0.05, 0.45, 0],
            [0.09, 0.36, 0],
          ],
          [0.022, 0.022, 0.016],
        ),
        0xe0575c,
        [0, 0, 0],
        g,
      );
      a.castShadow = true;
    },
  },
};

export { OBJ3, PT };
