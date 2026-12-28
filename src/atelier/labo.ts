// Atelier 1 : l'élève compose sa salle
import * as T from 'three';
import { type Atelier, CLAIR, etat, store } from './etat';
import { handAt, onPlane, refresh, view, visHit } from './moteur';
import { $ } from '../commun/dom';
import { V3, boxG, mat, mesh } from '../commun/formes';
import { OBJ3, PT } from '../commun/mobilier';

/** Objet posé : sorte, place, rotation, hauteur, volume 3D. */
interface Pose {
  k: string;
  x: number;
  z: number;
  r: number;
  y: number;
  g: T.Group;
}
type Place = [string, number, number, number];
/** Glissement en cours ; on : les objets portés par la paillasse, avec leur écart. */
interface Glisse {
  i: Pose;
  y: number;
  dx: number;
  dz: number;
  snap: string;
  go: boolean;
  on: [Pose, number, number][];
}
let items: Pose[] = [],
  hist: string[] = [],
  picked: Pose | null = null,
  drag: Glisse | null = null,
  ring: T.Mesh | undefined,
  sit = false;
const DEF: Place[] = [
  ['armoire', -2.5, -2.15, 0],
  ['paillasse', -0.9, -0.6, 0],
  ['paillasse', 1.5, -0.6, 0],
  ['tabouret', -0.9, 0.35, 0],
  ['tabouret', 1.5, 0.35, 0],
  ['microscope', -1.5, -0.6, 0],
  ['tubes', -0.7, -0.72, 0],
  ['erlen', -0.3, -0.45, 0],
  ['becher', 1, -0.5, 0],
  ['chauffe', 1.55, -0.7, 0],
  ['balance', 2.1, -0.6, 0],
];
const top = (x: number, z: number) => (items.some((i) => i.k === 'paillasse' && inB(i, x, z)) ? PT : 0);
const inB = (b: Pose, x: number, z: number) => {
  const c = Math.cos(b.r),
    s = Math.sin(b.r),
    dx = x - b.x,
    dz = z - b.z,
    u = dx * c - dz * s,
    v = dx * s + dz * c;
  return Math.abs(u) < 0.98 && Math.abs(v) < 0.44;
};
const put = (i: Pose) => {
  i.y = OBJ3[i.k].big ? 0 : top(i.x, i.z);
  i.g.position.set(i.x, i.y, i.z);
  i.g.rotation.y = i.r;
};
const make = ([k, x, z, r]: Place) => {
  const g = new T.Group();
  OBJ3[k].f(g);
  const i = { k, x, z, r, y: 0, g };
  g.userData.it = i;
  labo.root!.add(g);
  items.push(i);
  return i;
};
const dump = () => items.map((i) => [i.k, +i.x.toFixed(2), +i.z.toFixed(2), +i.r.toFixed(2)]);
const load = (a: Place[]) => {
  items.forEach((i) => labo.root!.remove(i.g));
  items = [];
  a.forEach((q) => OBJ3[q[0]] && make(q));
  items.forEach(put);
  choose(null);
};
const keep = () => {
    hist.push(JSON.stringify(dump()));
    if (hist.length > 40) hist.shift();
  },
  save = () => store.set('salle', dump());
const choose = (i: Pose | null) => {
  picked = i;
  if (ring) {
    ring.visible = !!i;
    if (i) {
      const s = OBJ3[i.k].s;
      ring.scale.setScalar(Math.max(...s) * 0.62);
      ring!.position.set(i.x, i.y + 0.012, i.z);
    }
  }
  if (etat.mode === 'labo' && $('panel').children.length) refresh();
};
const lim = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const labo: Atelier & { find(): [Pose, T.Vector3] | null } = {
  n: 'Mon labo',
  ...CLAIR,
  pmin: 0.02,
  ar: 1.25,
  build(r) {
    const tx = document.createElement('canvas');
    tx.width = tx.height = 256;
    const c = tx.getContext('2d')!;
    c.fillStyle = '#dfe9e4';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#cfddd6';
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);
    const m = new T.CanvasTexture(tx);
    m.colorSpace = T.SRGBColorSpace;
    m.wrapS = m.wrapT = T.RepeatWrapping;
    m.repeat.set(7, 5);
    m.anisotropy = 4;
    mesh(boxG(7, 0.1, 5), mat(0xffffff, { map: m, roughness: 0.6 }), [0, -0.05, 0], r);
    mesh(boxG(7, 2.7, 0.1), 0xf7faf8, [0, 1.35, -2.5], r);
    mesh(boxG(0.1, 2.7, 5), 0xe6eeea, [-3.5, 1.35, 0], r);
    mesh(boxG(2.3, 1.1, 0.04), 0x1d5c49, [0.7, 1.65, -2.43], r);
    mesh(boxG(2.4, 0.05, 0.09), 0xc58a4a, [0.7, 1.08, -2.4], r);
    [-1.1, 0.7].forEach((z) => {
      mesh(boxG(0.04, 1.2, 1.2), 0xffffff, [-3.44, 1.6, z], r);
      mesh(boxG(0.05, 1.08, 0.5), new T.MeshBasicMaterial({ color: 0x9fd3f5 }), [-3.43, 1.6, z - 0.28], r);
      mesh(boxG(0.05, 1.08, 0.5), new T.MeshBasicMaterial({ color: 0x9fd3f5 }), [-3.43, 1.6, z + 0.28], r);
    });
    ring = mesh(
      new T.RingGeometry(0.92, 1, 48),
      new T.MeshBasicMaterial({ color: 0x22b394, side: 2 }),
      [0, 0, 0],
      r,
    );
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    ring.raycast = () => {};
    load(store.get('salle', DEF));
  },
  enter() {
    sit = false;
    view(0.42, 0.38, 8.4, [0, 0.75, -0.5], 1.2, 13);
  },
  panel() {
    return `<h1>Mon laboratoire</h1><p>Touchez un objet pour l'ajouter, puis faites-le glisser. Les petits objets se posent sur une paillasse.</p><div class="row">${Object.entries(
      OBJ3,
    )
      .map(([k, o]) => `<button data-a="add" data-v="${k}">${o.n}</button>`)
      .join('')}</div>
<div class="info" id="info"><b>${picked ? OBJ3[picked.k].n : 'Rien de sélectionné'}</b>${picked ? (picked.k === 'coeur' ? "Passez à l'atelier Cœur pour l'ouvrir." : 'Glissez pour déplacer.') : 'Touchez un objet dans la salle.'}</div>
<div class="row">${sit ? '<button class="big" data-a="up">Se lever</button>' : picked?.k === 'tabouret' ? '<button class="big" data-a="sit">S\'asseoir ici</button>' : ''}<button data-a="rot" ${picked ? '' : 'disabled'}>Tourner</button><button data-a="del" ${picked ? '' : 'disabled'}>Retirer</button><button data-a="undo" ${hist.length ? '' : 'disabled'}>Annuler</button><button data-a="def">Salle de départ</button></div><p>La salle est gardée sur cet ordinateur.</p>`;
  },
  act: {
    add(k) {
      keep();
      const b = items.find((i) => i.k === 'paillasse');
      let x = 0,
        z = 1.4;
      if (!OBJ3[k].big && b) {
        const n = items.filter((i) => !OBJ3[i.k].big).length;
        x = b.x - 0.8 + ((n * 0.37) % 1.6);
        z = b.z + 0.25;
      } else x = -2 + ((items.length * 0.7) % 4);
      const i = make([k, x, z, 0]);
      put(i);
      save();
      choose(i);
    },
    rot() {
      if (!picked) return;
      keep();
      picked.r += Math.PI / 4;
      put(picked);
      items.forEach(put);
      save();
      choose(picked);
    },
    del() {
      if (!picked) return;
      keep();
      labo.root!.remove(picked.g);
      items = items.filter((i) => i !== picked);
      items.forEach(put);
      save();
      choose(null);
    },
    undo() {
      load(JSON.parse(hist.pop()!));
      save();
      refresh();
    },
    def() {
      keep();
      load(DEF);
      save();
      refresh();
    },
    sit() {
      const t = picked!,
        b = items
          .filter((i) => i.k === 'paillasse')
          .sort((a, c) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(c.x - t.x, c.z - t.z))[0];
      const tx = b ? b.x + (t.x - b.x) * 0.3 : t.x,
        tz = b ? b.z : t.z - 1;
      sit = true;
      const dx = t.x - tx,
        dz = t.z + 0.25 - tz,
        h = Math.hypot(dx, dz) || 1,
        e = 0.55;
      view(
        Math.atan2(dx, dz),
        Math.atan2(e, h),
        (Math.hypot(h, e) / Math.max(1, 1.25 / etat.cam.aspect)) * 1.15,
        [tx, PT + 0.02, tz],
        0.6,
        3,
      );
      refresh();
    },
    up() {
      labo.enter!();
      refresh();
    },
  },
  find() {
    const h = visHit(items.map((i) => i.g))[0];
    if (!h) return null;
    let o: T.Object3D = h.object;
    while (!o.userData.it) o = o.parent!;
    return [o.userData.it, h.point];
  },
  down() {
    const f = labo.find();
    if (!f) return false;
    const [i, p] = f;
    choose(i);
    const y = p.y,
      q = onPlane(y)!;
    drag = {
      i,
      y,
      dx: i.x - q.x,
      dz: i.z - q.z,
      snap: JSON.stringify(dump()),
      go: false,
      on:
        i.k === 'paillasse'
          ? items
              .filter((o) => !OBJ3[o.k].big && inB(i, o.x, o.z))
              .map((o): [Pose, number, number] => [o, o.x - i.x, o.z - i.z])
          : [],
    };
    handAt(p, 0.55, true);
    return true;
  },
  move() {
    if (!drag) return;
    const q = onPlane(drag.y);
    if (!q) return;
    const i = drag.i;
    if (!drag.go) {
      hist.push(drag.snap);
      drag.go = true;
    }
    const big = OBJ3[i.k].big;
    i.x = lim(q.x + drag.dx, big ? 3.2 : 3.3);
    i.z = lim(q.z + drag.dz, big ? 2.1 : 2.35);
    put(i);
    drag.on.forEach(([o, a, b]) => {
      o.x = i.x + a;
      o.z = i.z + b;
      put(o);
    });
    ring!.position.set(i.x, i.y + 0.012, i.z);
    handAt(V3(i.x, i.y + (big ? 0.75 : 0.2), i.z), 0.55, true);
  },
  up() {
    if (!drag) return;
    if (drag.go) {
      items.forEach(put);
      save();
    }
    choose(drag.i);
    drag = null;
    handAt(null);
  },
  tap() {
    choose(null);
  },
  hover() {
    const f = labo.find();
    $('view').style.cursor = f ? 'grab' : '';
    handAt(f ? f[1] : null, 0.55);
  },
};

export { labo };
