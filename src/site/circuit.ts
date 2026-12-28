// Circuit : loi d'Ohm avec une résistance de 47 ohms qui grille au-delà de 5 watts
import * as T from 'three';
import { ecran, n1 } from '../commun/ecran';
import { V3, boxG, cyl, mat, mesh, sph, vtube } from '../commun/formes';

const faireCircuit = (g: T.Group) => {
  const st = mat(0xb9c4cc, { metalness: 0.8, roughness: 0.25 }),
    ann: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [],
    el: T.Mesh[] = [];
  let U = 4,
    on = true,
    cuit = false;
  const I = () => (on && !cuit ? U / 47 : 0);
  mesh(boxG(5, 0.08, 3), 0xf4f7f5, [0, 0.04, 0], g);
  const w = mat(0xc9252f),
    b = [
      [-1.9, 0.14, 0.9],
      [-1.9, 0.14, -0.9],
      [1.9, 0.14, -0.9],
      [1.9, 0.14, 0.9],
    ];
  const cv = new T.CatmullRomCurve3(
    [...b, b[0]].flatMap((x, i, a) =>
      i < 4
        ? [0, 1, 2, 3, 4, 5].map((k) =>
            V3(x[0] + ((a[i + 1][0] - x[0]) * k) / 6, 0.14, x[2] + ((a[i + 1][2] - x[2]) * k) / 6),
          )
        : [],
    ),
    true,
  );
  mesh(new T.TubeGeometry(cv, 160, 0.035, 8, true), w, [0, 0, 0], g);
  mesh(boxG(0.8, 0.5, 1.1), 0x12463c, [-1.9, 0.33, 0], g);
  mesh(cyl(0.09, 0.09, 0.16), w, [-1.9, 0.62, -0.32], g);
  mesh(cyl(0.09, 0.09, 0.16), 0x1b2333, [-1.9, 0.62, 0.32], g);
  const res = mesh(cyl(0.17, 0.17, 1, 24), mat(0xd8b98a), [0, 0.28, 0.9], g);
  res.rotation.z = Math.PI / 2;
  [
    [-0.28, 0x7a4a1e],
    [-0.08, 0x5b2d8e],
    [0.12, 0x1b1b1b],
    [0.32, 0xd9a514],
  ].forEach(([x, c]) => {
    const o = mesh(cyl(0.176, 0.176, 0.09, 24), c, [x, 0.28, 0.9], g);
    o.rotation.z = Math.PI / 2;
    ann.push(o);
  });
  mesh(boxG(0.9, 0.1, 0.34), 0x1b2333, [0, 0.15, -0.9], g);
  const lev = new T.Group();
  lev.position.set(-0.35, 0.24, -0.9);
  mesh(boxG(0.75, 0.05, 0.1), st, [0.35, 0, 0], lev);
  mesh(sph(0.08), 0x00806a, [0.72, 0.06, 0], lev);
  g.add(lev);
  const box = (x: number, z: number, f: () => string[]) => {
    const e = ecran(256, 150, (c, W, Hh) => {
        c.fillStyle = '#d5e8d2';
        c.fillRect(0, 0, W, Hh);
        c.fillStyle = '#10203f';
        c.textAlign = 'center';
        c.font = '700 66px Verdana';
        c.fillText(f()[0], W / 2, 86);
        c.font = '700 30px Verdana';
        c.fillText(f()[1], W / 2, 132);
      }),
      h = new T.Group();
    mesh(boxG(1, 0.72, 0.16), 0x00806a, [0, 0.44, 0], h);
    mesh(new T.PlaneGeometry(0.84, 0.5), e.m, [0, 0.46, 0.085], h);
    h.position.set(x, 0.08, z);
    h.rotation.x = -0.25;
    g.add(h);
    return e;
  };
  const eA = box(1.9, 0.05, () => [n1(I() * 1000, 0), 'mA']),
    eV = box(0, -0.05, () => [n1(on ? U : 0, 1), 'V']);
  [-1, 1].forEach((d) =>
    mesh(
      vtube(
        [
          [d * 0.58, 0.16, 0.9],
          [d * 0.68, 0.3, 0.5],
          [d * 0.4, 0.24, 0.12],
        ],
        [0.028, 0.028, 0.028],
        20,
        8,
      ),
      0x00806a,
      [0, 0, 0],
      g,
    ),
  );
  for (let i = 0; i < 22; i++) {
    const m = mesh(sph(0.055, 10), new T.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0], g);
    m.userData.u = i / 22;
    m.position.copy(cv.getPointAt(i / 22));
    m.position.y = 0.19;
    el.push(m);
  }
  const maj = () => {
    const P = U * I();
    if (P > 5) cuit = true;
    eA.d();
    eV.d();
    res.material.color.set(cuit ? 0x1b1b1b : 0xd8b98a);
    ann.forEach((a, i) =>
      a.material.color.set(cuit ? 0x222222 : [0xffd33d, 0x7b3fb5, 0x1b1b1b, 0xd9a514][i]),
    );
    res.material.emissive.setRGB(cuit ? 0 : Math.min(1, P / 5) * 0.7, 0, 0);
    lev.rotation.z = on ? 0 : 0.6;
  };
  maj();
  return {
    res,
    lev,
    get U() {
      return U;
    },
    get I() {
      return I();
    },
    get cuit() {
      return cuit;
    },
    get on() {
      return on;
    },
    volts(v: number) {
      U = v;
      maj();
    },
    levier() {
      on = !on;
      maj();
    },
    reparer() {
      cuit = false;
      U = 4;
      on = true;
      maj();
    },
    tick(dt: number) {
      const k = dt * I() * 2.2;
      if (!k) return;
      el.forEach((m) => {
        m.userData.u = (m.userData.u + k) % 1;
        m.position.copy(cv.getPointAt(m.userData.u));
        m.position.y = 0.19;
      });
    },
  };
};

export { faireCircuit };
