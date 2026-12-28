// Molécules
import * as T from 'three';
import { type Atelier, JAUNE } from './etat';
import { MOL } from './mol';
import { refresh, view } from './moteur';
import { $ } from '../commun/dom';
import { V3, cyl, mat, mesh, sph } from '../commun/formes';

const EL: Record<string, [number, number]> = { C: [0x2b3442, 0.33], H: [0xf4f7f5, 0.2], O: [0xd92d3a, 0.31] },
  NM: Record<string, [string, string]> = {
    glucose: ['Glucose', 'Sucre simple. Le carburant principal des cellules.'],
    galactose: ['Galactose', 'Même formule que le glucose, mais un groupe OH est orienté autrement.'],
    lactose: ['Lactose', "Sucre du lait : un galactose et un glucose liés par un atome d'oxygène."],
    benzene: ['Benzène', "Cycle de six carbones. Toxique : à étudier en virtuel plutôt qu'en flacon."],
    ester: ["Éthanoate d'éthyle", "Ester à odeur fruitée, obtenu à partir d'éthanol et d'acide éthanoïque."],
  };
const ST = ['', 'méth', 'éth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'],
  FN: [string, (n: number) => string][] = [
    ['Alcane', (n) => ST[n] + 'ane'],
    ['Alcool', (n) => ST[n] + 'an' + (n > 2 ? '-1-' : '') + 'ol'],
    ['Aldéhyde', (n) => ST[n] + 'anal'],
    ['Acide', (n) => 'acide ' + ST[n] + 'anoïque'],
  ],
  FI = [
    'Seulement des liaisons simples entre carbone et hydrogène.',
    'Porte un groupe OH, appelé hydroxyle.',
    'Porte un groupe CHO : un oxygène doublement lié en bout de chaîne.',
    'Porte un groupe COOH, appelé carboxyle. Il donne son caractère acide.',
  ];
let G: T.Group,
  n = 2,
  fn = 1,
  key = 'lactose',
  split: { x: T.Group; y: T.Group; t: number } | null = null;
const sub = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d]),
  up = (s: string) => s[0].toUpperCase() + s.slice(1);
const ball = (k: string) => {
  const [, s, p, bd] = MOL[k],
    g = new T.Group(),
    q = (i: number) => V3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  [...s].forEach((e, i) => mesh(sph(EL[e][1], 24), mat(EL[e][0], { roughness: 0.28 }), q(i).toArray(), g));
  for (let i = 0; i < bd.length; i += 3) {
    const x = q(bd[i]),
      y = q(bd[i + 1]),
      d = y.clone().sub(x),
      side = V3(d.y, -d.x, 0.01).normalize();
    (bd[i + 2] === 2 ? [-0.1, 0.1] : [0]).forEach((o) => {
      const c = mesh(
        cyl(bd[i + 2] === 2 ? 0.055 : 0.085, bd[i + 2] === 2 ? 0.055 : 0.085, d.length(), 12),
        0x9aa8b5,
        x.clone().add(y).multiplyScalar(0.5).addScaledVector(side, o).toArray(),
        g,
      );
      c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
    });
  }
  g.userData.r = Math.max(...[...s].map((e, i) => q(i).length()));
  return g;
};
const put = () => {
  G.clear();
  split = null;
  const g = ball(key);
  G.add(g);
  G.position.set(0, 0, 0);
  G.rotation.set(0, 0, 0);
  view(0.2, 0.25, Math.max(7, g.userData.r * 4), [0, 0, 0], 3, 40);
};
const molecules: Atelier = {
  n: 'Molécules',
  ...JAUNE,
  ar: 1.2,
  pmin: -1.4,
  build(r) {
    G = new T.Group();
    r.add(G);
  },
  enter() {
    put();
  },
  panel() {
    const c = /^\d/.test(key),
      name = c ? up(FN[fn][1](n)) : NM[key][0];
    return `<h1>Chimie organique</h1><h2>Construire une chaîne</h2><label><span>Atomes de carbone : <b id="nc">${n}</b></span><input type="range" min="1" max="8" value="${n}" data-i="nc" id="rnc"></label><div class="row">${FN.map((f, i) => `<button data-a="fn" data-v="${i}" aria-pressed="${c && fn === i}">${f[0]}</button>`).join('')}</div><h2>Molécules connues</h2><div class="row">${Object.keys(
      NM,
    )
      .map((k) => `<button data-a="kn" data-v="${k}" aria-pressed="${key === k}">${NM[k][0]}</button>`)
      .join('')}</div>
<div class="info" id="info">${split ? `<b>Lactose digéré</b><span class="eq">C₁₂H₂₂O₁₁ + H₂O → C₆H₁₂O₆ + C₆H₁₂O₆</span><br>La lactase a coupé la liaison grâce à une molécule d'eau. À gauche le galactose, à droite le glucose.` : `<b>${name}</b><span class="eq">${sub(MOL[key][0])}</span><br>${c ? FI[fn] : NM[key][1]}`}</div>${key === 'lactose' ? `<div class="row"><button class="big" data-a="cut">${split ? 'Revenir au lactose' : 'Ajouter la lactase'}</button></div>` : ''}<p>Noir : carbone. Rouge : oxygène. Blanc : hydrogène.</p>`;
  },
  act: {
    nc(v) {
      n = +v;
      key = '' + (/^\d/.test(key) ? fn : (fn = 0)) + n;
      put();
      refresh();
      $('rnc').focus();
    },
    fn(v) {
      fn = +v;
      key = '' + fn + n;
      put();
      refresh();
    },
    kn(k) {
      key = k;
      put();
      refresh();
    },
    cut() {
      if (split) {
        put();
        refresh();
        return;
      }
      G.clear();
      const x = ball('galactose'),
        y = ball('glucose');
      G.add(x, y);
      split = { x, y, t: 0 };
      view(0, 0.25, 23, [0, 0, 0], 5, 45);
      refresh();
    },
  },
  tick(dt) {
    if (!split || split.t >= 1) return false;
    split.t = Math.min(1, split.t + dt / 1.4);
    const e = 1 - (1 - split.t) ** 3;
    split.x.position.x = -1.8 - 2 * e;
    split.y.position.x = 1.8 + 2 * e;
    return true;
  },
};

export { ball, molecules };
