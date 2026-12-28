// Physique : pendule, circuit, lentille
import * as T from 'three';
import { type Atelier, VERT, etat } from './etat';
import { nb, refresh, view } from './moteur';
import { $, calm } from '../commun/dom';
import { type Ecran, ecran, n1 } from '../commun/ecran';
import { V3, boxG, cyl, mat, mesh, sph, verre, vtube } from '../commun/formes';

/** Les trois expériences : g leur scène, s leur échelle dans la visite. */
const PHYS: Record<string, { g: T.Group; s: number }> = {};
const BLEU = VERT;
// --- pendule
let L = 1,
  M = 100,
  G = 'Terre',
  th = 0.26,
  om = 0,
  run = false,
  tt = 0,
  chrono: { n: number; t0: number | null } | null = null,
  mes: [number, number, string, number][] = [],
  bras!: T.Group,
  fil!: T.Mesh,
  bob!: T.Mesh;
const GR: Record<string, number> = { Terre: 9.81, Lune: 1.62, Mars: 3.72 },
  H = 2.75;
const posP = () => {
  bras.rotation.z = th;
  const l = L * 1.15;
  fil.scale.y = l;
  bob.position.y = -l;
  bob.scale.setScalar(0.09 + (M / 500) * 0.1);
};
// --- circuit
let U = 4,
  Rz = 47,
  on = true,
  cuit = false,
  pts: [number, number, number][] = [],
  el: T.Mesh[] = [],
  eA!: Ecran,
  eV!: Ecran,
  res!: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  lev!: T.Group,
  cv!: T.CatmullRomCurve3;
const I = () => (on && !cuit ? U / Rz : 0);
const ann: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [],
  COD: Record<number, number[]> = {
    10: [0x7a4a1e, 0x1b1b1b, 0x1b1b1b],
    47: [0xffd33d, 0x7b3fb5, 0x1b1b1b],
    100: [0x7a4a1e, 0x1b1b1b, 0x7a4a1e],
  };
const majC = () => {
  COD[Rz].forEach((c, i) => ann[i].material.color.set(c));
  eA.d();
  eV.d();
  const P = U * I();
  if (P > 5 && !cuit) {
    cuit = true;
    eA.d();
  }
  res.material.color.set(cuit ? 0x1b1b1b : 0xd8b98a);
  res.material.emissive.setRGB(cuit ? 0 : Math.min(1, P / 5) * 0.7, 0, 0);
  lev.rotation.z = on ? 0 : 0.6;
  etat.dirty = true;
};
// --- lentille
let p = 30,
  s = 24,
  rays: T.Line[] = [],
  obj!: T.Group,
  scr!: T.Group,
  flou!: Ecran,
  flouF: [number, number] | null = null;
const F0 = 10,
  q = () => 1 / (1 / F0 - 1 / p),
  ux = (x: number) => x / 12;
const majL = () => {
  obj.position.x = -ux(p);
  scr.position.x = ux(s);
  const Q = q(),
    g = -Q / p,
    b = Math.abs(s - Q) / Q;
  flouF = [g, b];
  flou.d();
  const y = 0.62,
    yi = y * g;
  [y, 0, -0.5].forEach((h, i) => {
    const a = rays[i].geometry.attributes.position,
      e = h + (yi - h) * (s / Q);
    a.setXYZ(0, -ux(p), y, 0);
    a.setXYZ(1, 0, h, 0);
    a.setXYZ(2, ux(s), e, 0);
    a.needsUpdate = true;
    rays[i].geometry.computeBoundingSphere();
  });
  etat.dirty = true;
};
const physique: Atelier & { sub: string; msg(): string; ui(): void } = {
  n: 'Physique',
  ...BLEU,
  sub: 'pendule',
  ar: 1.35,
  pmin: -0.1,
  build(r) {
    const add = (k: string, sc: number, f: (g: T.Group) => void) => {
      const g = new T.Group();
      f(g);
      r.add(g);
      PHYS[k] = { g, s: sc };
    };
    const st = mat(0xb9c4cc, { metalness: 0.8, roughness: 0.25 });
    add('pendule', 0.36, (g) => {
      mesh(boxG(2.2, 0.14, 1.2), 0x12463c, [0, 0.07, 0], g);
      mesh(cyl(0.05, 0.05, 2.9), st, [-0.85, 1.5, -0.2], g);
      mesh(cyl(0.04, 0.04, 1.2), st, [-0.35, H, -0.1], g).rotation.z = Math.PI / 2;
      bras = new T.Group();
      bras.position.set(0, H, 0);
      const fg = cyl(0.008, 0.008, 1, 8);
      fg.translate(0, -0.5, 0);
      fil = mesh(fg, 0x0b2b25, [0, 0, 0], bras);
      bob = mesh(sph(1), mat(0x00806a, { metalness: 0.3, roughness: 0.25 }), [0, -1, 0], bras);
      g.add(bras);
      const e = ecran(128, 1024, (c, w, h) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#10211D';
        c.font = '700 38px Verdana';
        for (let i = 0; i <= 20; i++) {
          const y = 8 + (i / 20) * 1000;
          c.fillRect(0, y, i % 5 ? 34 : 60, 5);
          if (i % 5 === 0) c.fillText(n1(i / 10, 1), 66, y + (i ? 14 : 34));
        }
      });
      mesh(new T.PlaneGeometry(0.29, 2.3), e.m, [0.95, H - 1.15, -0.3], g);
      posP();
    });
    add('circuit', 0.3, (g) => {
      mesh(boxG(5, 0.08, 3), 0xf4f7f5, [0, 0.04, 0], g);
      const w = mat(0xc9252f),
        b = [
          [-1.9, 0.14, 0.9],
          [-1.9, 0.14, -0.9],
          [1.9, 0.14, -0.9],
          [1.9, 0.14, 0.9],
        ];
      cv = new T.CatmullRomCurve3(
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
      res = mesh(cyl(0.17, 0.17, 1, 24), mat(0xd8b98a), [0, 0.28, 0.9], g);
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
      lev = new T.Group();
      lev.position.set(-0.35, 0.24, -0.9);
      mesh(boxG(0.75, 0.05, 0.1), st, [0.35, 0, 0], lev);
      mesh(sph(0.08), 0x00806a, [0.72, 0.06, 0], lev);
      g.add(lev);
      const box = (x: number, z: number, f: () => string[]) => {
        const e = ecran(256, 150, (c, W, Hh) => {
            c.fillStyle = '#d5e8d2';
            c.fillRect(0, 0, W, Hh);
            c.fillStyle = '#10211D';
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
      eA = box(1.9, 0.05, () => [n1(I() * 1000, 0), 'mA']);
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
    });
    add('lentille', 0.17, (g) => {
      mesh(boxG(10, 0.12, 0.5), 0x12463c, [0, 0.06, 0], g);
      mesh(cyl(0.02, 0.02, 9.8, 8), st, [0, 1.2, 0], g).rotation.z = Math.PI / 2;
      const le = mesh(sph(1, 40), verre(), [0, 1.2, 0], g);
      le.scale.set(0.13, 0.85, 0.85);
      le.renderOrder = 6;
      const rg = mesh(new T.TorusGeometry(0.86, 0.05, 10, 48), 0x00806a, [0, 1.2, 0], g);
      rg.rotation.y = Math.PI / 2;
      mesh(cyl(0.05, 0.05, 0.4), st, [0, 0.25, 0], g);
      const fl = new T.Shape(
        [
          [-0.07, 0],
          [-0.07, 0.4],
          [-0.2, 0.4],
          [0, 0.64],
          [0.2, 0.4],
          [0.07, 0.4],
          [0.07, 0],
        ].map(([x, y]) => new T.Vector2(x, y)),
      );
      const ax = new T.Group();
      ax.position.y = 1.2;
      g.add(ax);
      obj = new T.Group();
      const f = mesh(
        new T.ExtrudeGeometry(fl, { depth: 0.05, bevelEnabled: false }),
        new T.MeshBasicMaterial({ color: 0xff6a00 }),
        [0, 0, 0],
        obj,
      );
      f.rotation.y = Math.PI / 2;
      mesh(cyl(0.04, 0.04, 1.1), st, [0, -0.55, 0], obj);
      ax.add(obj);
      flou = ecran(256, 256, (c, W) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, W, W);
        if (!flouF) return;
        const [a, b] = flouF,
          k = (W / 2.6) * a,
          N = b < 0.02 ? 1 : 26;
        c.globalAlpha = N === 1 ? 1 : 0.09;
        c.fillStyle = '#ff6a00';
        for (let i = 0; i < N; i++) {
          const r = N === 1 ? 0 : Math.sqrt(i / N) * Math.min(60, b * 95),
            w = i * 2.4;
          c.beginPath();
          [
            [-0.07, 0],
            [-0.07, 0.4],
            [-0.2, 0.4],
            [0, 0.64],
            [0.2, 0.4],
            [0.07, 0.4],
            [0.07, 0],
          ].forEach(([x, y], j) =>
            c[j ? 'lineTo' : 'moveTo'](W / 2 + x * k + Math.cos(w) * r, W / 2 - y * k + Math.sin(w) * r),
          );
          c.fill();
        }
        c.globalAlpha = 1;
      });
      scr = new T.Group();
      const pl = mesh(new T.PlaneGeometry(2.1, 2.1), flou.m, [-0.035, 0, 0], scr);
      pl.rotation.y = -Math.PI / 2;
      mesh(boxG(0.05, 2.2, 2.2), 0xdfe6ea, [0, 0, 0], scr);
      mesh(cyl(0.05, 0.05, 0.9), st, [0, -1, 0], scr);
      ax.add(scr);
      [-1, 1].forEach((d) => mesh(sph(0.06), 0xc9252f, [d * ux(F0), 0, 0], ax));
      for (let i = 0; i < 3; i++) {
        const gm = new T.BufferGeometry();
        gm.setAttribute('position', new T.Float32BufferAttribute(new Array(9).fill(0), 3));
        const l = new T.Line(gm, new T.LineBasicMaterial({ color: 0xc9252f }));
        ax.add(l);
        rays.push(l);
      }
      majL();
    });
    majC();
  },
  enter() {
    Object.entries(PHYS).forEach(([k, v]) => (v.g.visible = k === physique.sub));
    const VUE: Record<string, () => void> = {
      pendule: () => view(0.2, 0.08, 6.6, [0, 1.55, 0]),
      circuit: () => view(0.15, 0.75, 7.2, [0, 0.2, 0.1]),
      lentille: () => view(-0.45, 0.22, 10.5, [0, 1, 0]),
    };
    VUE[physique.sub]();
    refresh();
  },
  panel() {
    const S = physique.sub,
      h = `<div class="row" role="group" aria-label="Expérience">${[
        ['pendule', 'Pendule'],
        ['circuit', 'Circuit'],
        ['lentille', 'Lentille'],
      ]
        .map(([k, n]) => `<button data-a="sub" data-v="${k}" aria-pressed="${S === k}">${n}</button>`)
        .join('')}</div>`;
    if (S === 'pendule')
      return `<h1>Pendule simple</h1>${h}<label><span>Longueur du fil : <b id="vL">${n1(L)}</b> m</span><input type="range" id="rL" data-i="L" min="0.2" max="2" step="0.05" value="${L}"></label><label><span>Masse : <b id="vM">${M}</b> g</span><input type="range" id="rM" data-i="M" min="20" max="500" step="20" value="${M}"></label><div class="row">${Object.keys(
        GR,
      )
        .map((k) => `<button data-a="g" data-v="${k}" aria-pressed="${G === k}">${k}</button>`)
        .join(
          '',
        )}</div><div class="row"><button class="big" data-a="chr" ${chrono ? 'disabled' : ''}>Chronométrer 5 oscillations</button><button data-a="lach">${run ? 'Arrêter' : 'Lâcher'}</button></div><div class="info" id="info"><b id="chr">${mes.length ? `${n1(mes[0][3])} s pour 5 oscillations` : 'Une question'}</b>${mes.length ? `Période : ${n1(mes[0][3] / 5)} s. Changez un seul réglage et recommencez.` : 'De quoi dépend la période : la longueur, la masse ou la planète ?'}</div>${mes.length ? `<h2>Vos mesures</h2><ul class="mes">${mes.map((m) => `<li>${n1(m[0])} m, ${m[1]} g, ${m[2]} : <b>${n1(m[3] / 5)} s</b></li>`).join('')}</ul>` : ''}${mes.length > 2 ? "<p><b>Loi à retrouver :</b> T = 2π × √(L ÷ g). La masse n'intervient pas.</p>" : ''}`;
    if (S === 'circuit') {
      return `<h1>Loi d'Ohm</h1>${h}<label><span>Tension : <b id="vU">${n1(U, 1)}</b> V</span><input type="range" id="rU" data-i="U" min="0" max="12" step="0.5" value="${U}"></label><div class="row">${[10, 47, 100].map((k) => `<button data-a="R" data-v="${k}" aria-pressed="${Rz === k}">${k} Ω</button>`).join('')}<button data-a="int" aria-pressed="${on}">${on ? 'Interrupteur fermé' : 'Interrupteur ouvert'}</button></div><div class="row"><button class="big" data-a="nU" ${cuit || !on ? 'disabled' : ''}>Noter la mesure</button>${cuit ? '<button data-a="neuf">Changer la résistance</button>' : '<button data-a="eff">Effacer</button>'}</div><div class="info${cuit ? ' warn' : ''}" id="info"><b>${cuit ? 'La résistance a grillé' : 'À vérifier'}</b>${cuit ? 'Elle supporte 5 watts et en a reçu davantage (P = U × I). En vrai, vous auriez une brûlure ou de la fumée.' : 'Notez plusieurs mesures : les points forment-ils une droite ? Attention, chaque résistance supporte 5 watts.'}</div><svg id="ui" viewBox="0 0 300 190" role="img" aria-label="Tension en fonction de l'intensité"></svg>`;
    }
    return `<h1>Lentille convergente</h1>${h}<label><span>Objet à <b id="vp">${p}</b> cm de la lentille</span><input type="range" id="rp" data-i="p" min="12" max="50" value="${p}"></label><label><span>Écran à <b id="vs">${n1(s, 1)}</b> cm de la lentille</span><input type="range" id="rs" data-i="s" min="10" max="60" step="0.5" value="${s}"></label><div class="info" id="info">${physique.msg()}</div><p>La distance focale est de 10 cm : ce sont les points rouges. Tournez la scène pour voir l'écran de face.</p>`;
  },
  msg() {
    const Q = q(),
      b = Math.abs(s - Q) / Q;
    return nb(
      b < 0.02
        ? `<b>Image nette</b>Elle est renversée et ${Q / p > 1.02 ? 'plus grande' : Q / p < 0.98 ? 'plus petite' : 'de même taille'} que l'objet (grandissement ${n1(Q / p)}). Vérifiez : 1/f = 1/${p} + 1/${n1(s, 1)}.`
        : `<b>Image floue</b>Déplacez l'écran jusqu'à voir une flèche nette.`,
    );
  },
  act: {
    sub(k) {
      chrono = null;
      physique.sub = k;
      physique.enter!();
      physique.ui();
    },
    L(v) {
      L = +v;
      $('vL').textContent = n1(L);
      chrono = null;
      posP();
      etat.dirty = true;
    },
    M(v) {
      M = +v;
      $('vM').textContent = String(M);
      posP();
      etat.dirty = true;
    },
    g(k) {
      G = k;
      chrono = null;
      refresh();
    },
    lach() {
      run = !run;
      chrono = null;
      th = 0.26;
      om = 0;
      posP();
      refresh();
    },
    chr() {
      run = true;
      th = 0.26;
      om = 0;
      tt = 0;
      chrono = { n: 0, t0: null };
      refresh();
    },
    U(v) {
      U = +v;
      $('vU').textContent = n1(U, 1);
      const c = cuit;
      majC();
      if (cuit !== c) {
        refresh();
        physique.ui();
      }
    },
    R(k) {
      Rz = +k;
      cuit = false;
      majC();
      refresh();
      physique.ui();
    },
    int() {
      on = !on;
      majC();
      refresh();
      physique.ui();
    },
    neuf() {
      cuit = false;
      U = 2;
      majC();
      refresh();
      physique.ui();
    },
    nU() {
      pts.push([I() * 1000, U, Rz]);
      physique.ui();
    },
    eff() {
      pts = [];
      physique.ui();
    },
    p(v) {
      p = +v;
      $('vp').textContent = String(p);
      majL();
      $('info').innerHTML = physique.msg();
    },
    s(v) {
      s = +v;
      $('vs').textContent = n1(s, 1);
      majL();
      $('info').innerHTML = physique.msg();
    },
  },
  ui() {
    const e = $('ui');
    if (!e) return;
    const mx = Math.max(100, ...pts.map((a) => a[0])) * 1.1,
      X = (i: number) => 40 + (i / mx) * 245,
      Y = (u: number) => 155 - (u / 12) * 140;
    const C: Record<number, string> = { 10: '#c9252f', 47: '#00806A', 100: '#2f8f5f' };
    let h = `<path d="M40 12V155H290" fill="none" stroke="currentColor"/><text x="6" y="20" font-size="13" fill="currentColor">U (V)</text><text x="290" y="184" text-anchor="end" font-size="13" fill="currentColor">I (mA)</text>`;
    [0, 4, 8, 12].forEach(
      (u) =>
        u &&
        (h += `<text x="34" y="${Y(u) + (u === 12 ? 18 : 4)}" text-anchor="end" font-size="13" fill="currentColor">${u}</text>`),
    );
    [0, 0.5, 1].forEach(
      (k) =>
        (h += `<text x="${X(mx * k * 0.9)}" y="171" text-anchor="middle" font-size="13" fill="currentColor">${Math.round(mx * k * 0.9)}</text>`),
    );
    [...new Set(pts.map((a) => a[2]))].forEach((k) => {
      const m = Math.max(...pts.filter((a) => a[2] === k).map((a) => a[1]));
      h += `<line x1="40" y1="155" x2="${X((m / k) * 1000)}" y2="${Y(m)}" stroke="${C[k]}" stroke-width="2" stroke-dasharray="5 4"/>`;
    });
    pts.forEach((a) => (h += `<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="5" fill="${C[a[2]]}"/>`));
    e.innerHTML = h;
  },
  tick(dt) {
    if (physique.sub === 'pendule') {
      if (!run) return false;
      const N = 20,
        h = dt / N;
      for (let i = 0; i < N; i++) {
        const o = th;
        om -= (GR[G] / L) * Math.sin(th) * h;
        th += om * h;
        if (chrono) {
          tt += h;
          if (o > 0 && th <= 0) {
            if (chrono.t0 == null) chrono.t0 = tt - h * (1 - o / (o - th));
            else if (++chrono.n === 5) {
              mes.unshift([L, M, G, tt - h * (1 - o / (o - th)) - chrono.t0]);
              mes = mes.slice(0, 6);
              chrono = null;
              refresh();
              break;
            }
          }
        }
      }
      posP();
      if (chrono) {
        const e = $('chr');
        if (e)
          e.textContent =
            chrono.t0 == null
              ? 'Prêt…'
              : n1(tt - chrono.t0, 1) + ' s, oscillation ' + (chrono.n + 1) + ' sur 5';
      }
      return true;
    }
    if (physique.sub === 'circuit') {
      const i = I();
      if (!i || calm) return false;
      el.forEach((m) => {
        m.userData.u = (m.userData.u + dt * Math.min(0.35, i * 1.1)) % 1;
        m.position.copy(cv.getPointAt(m.userData.u));
        m.position.y = 0.19;
      });
      return true;
    }
    return false;
  },
};

export { PHYS, physique };
