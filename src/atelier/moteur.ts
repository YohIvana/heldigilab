// Moteur commun : rendu, caméra, étiquettes, quiz, main de l'élève
import * as T from 'three';
import { apresEquip, apresGo, ico, majOutils, montrerBord, plan } from './bureau';
import { type Etiquette, type Protection, MODES, PROTECTIONS, etat, orb, store } from './etat';
import { $, vers } from '../commun/dom';
import { type P3, V3, cyl, ell, mat, mesh } from '../commun/formes';

const caster = new T.Raycaster();
// --- main
/** Une main : m la peau, cuff la manche, f les doigts (b le bout). */
interface Main {
  g: T.Group;
  m: T.MeshStandardMaterial;
  cuff: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  f: { a: T.Group; b: T.Group }[];
}
let main3: Main | null = null;
const makeHand = (): Main => {
  const g = new T.Group(),
    m = mat(0x8a5a3c, { roughness: 0.6 });
  ell(g, m, [0, 0, 0], [0.2, 0.09, 0.24]);
  mesh(new T.CapsuleGeometry(0.105, 0.5, 6, 16), m, [0, -0.02, 0.42], g).rotation.x = Math.PI / 2;
  const cuff = mesh(cyl(0.135, 0.15, 0.4), mat(0xffffff), [0, -0.02, 0.72], g);
  cuff.rotation.x = Math.PI / 2;
  const f: Main['f'] = [];
  [-0.145, -0.05, 0.05, 0.14].forEach((x, i) => {
    const a = new T.Group();
    a.position.set(x, 0.01, -0.18);
    const l = [0.15, 0.19, 0.17, 0.12][i];
    mesh(new T.CapsuleGeometry(0.044, l, 4, 12), m, [0, 0, -l / 2], a).rotation.x = Math.PI / 2;
    const b = new T.Group();
    b.position.z = -l - 0.02;
    mesh(new T.CapsuleGeometry(0.038, l * 0.75, 4, 12), m, [0, 0, -l * 0.4], b).rotation.x = Math.PI / 2;
    a.add(b);
    g.add(a);
    f.push({ a, b });
  });
  const th = new T.Group();
  th.position.set(-0.17, -0.02, 0.06);
  th.rotation.y = 0.75;
  mesh(new T.CapsuleGeometry(0.05, 0.2, 4, 12), m, [0, 0, -0.13], th).rotation.x = Math.PI / 2;
  g.add(th);
  g.traverse((o) => {
    o.raycast = () => {};
  });
  g.visible = false;
  return { g, m, cuff, f };
};
/** Montre la main à cet endroit, ou la cache. */
const handAt = (p: T.Vector3 | null, k = 1, grip = false) => {
  if (!main3) return;
  main3.g.visible = !!p;
  if (!p) {
    etat.dirty = true;
    return;
  }
  const side = V3(Math.cos(orb.yaw), 0, -Math.sin(orb.yaw)),
    bk = V3(Math.sin(orb.yaw), 0, Math.cos(orb.yaw));
  main3.g.position
    .copy(p)
    .addScaledVector(bk, 0.42 * k)
    .addScaledVector(side, 0.08 * k);
  main3.g.position.y += 0.16 * k;
  main3.g.scale.setScalar(k);
  main3.g.rotation.set(0, orb.yaw + 0.2, 0);
  main3.g.rotateX(-0.35);
  main3.m.color.set(etat.equip.gants ? 0x22b394 : 0x8a5a3c);
  main3.cuff.material.color.set(etat.equip.blouse ? 0xffffff : 0x22b394);
  main3.f.forEach(({ a, b }) => {
    a.rotation.x = grip ? -0.75 : -0.2;
    b.rotation.x = grip ? -0.9 : -0.25;
  });
  etat.dirty = true;
};
// --- étiquettes : {n:nom, p:[cible], o:[étiquette], i:texte}
const setLabels = (l: Etiquette[]) => {
  etat.labels = l;
  etat.sel = null;
  $('tags').innerHTML = l.map((x, i) => `<button data-l="${i}"></button>`).join('');
  etat.quiz = null;
  etat.dirty = true;
};
const narrow = () => $('view').clientWidth < 600;
const place = () => {
  const w = $('view').clientWidth,
    h = $('view').clientHeight,
    nw = narrow();
  let s = '';
  ([...$('tags').children] as HTMLElement[]).forEach((b, i) => {
    const l = etat.labels[i],
      on = !l.when || l.when();
    b.style.display = on ? '' : 'none';
    if (!on) return;
    const a = V3(...l.p),
      o = V3(...l.o);
    if (etat.cur.root?.parent) {
      a.applyMatrix4(etat.cur.root.matrixWorld);
      o.applyMatrix4(etat.cur.root.matrixWorld);
    }
    a.project(etat.cam);
    o.project(etat.cam);
    if (l.full && (a.z > 1 || Math.abs(a.x) > 1)) {
      b.style.display = 'none';
      return;
    }
    const X = (v: T.Vector3) => ((v.x + 1) / 2) * w,
      Y = (v: T.Vector3) => ((1 - v.y) / 2) * h;
    const hid = etat.quiz || l.hide?.();
    b.textContent = hid ? '?' : nw && !l.full ? String(i + 1) : l.n;
    b.setAttribute('aria-label', hid ? 'Partie à trouver' : l.n);
    b.className = etat.sel === i ? 'on' : '';
    const bw = b.offsetWidth,
      x = Math.max(4, Math.min(w - bw - 4, X(o) - bw / 2)),
      y = Math.max(4, Math.min(h - 36, Y(o) - 16));
    b.style.transform = `translate(${x}px,${y}px)`;
    s += `<line x1="${x + bw / 2}" y1="${y + 16}" x2="${X(a)}" y2="${Y(a)}" stroke="#10211D" stroke-width="1.500"/><circle cx="${X(a)}" cy="${Y(a)}" r="3.500" fill="#10211D"/>`;
  });
  $('lines').innerHTML = s;
};
const nb = (s: string) => s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const info = (b: string, t: string, warn = false) => {
  const e = $('info');
  if (e) {
    e.className = 'info' + (warn ? ' warn' : '');
    e.innerHTML = nb(`<b>${b}</b>${t}`);
  }
};
const pick = (i: number) => {
  const l = etat.labels[i];
  if (!l || etat.cur.lock?.()) return;
  if (etat.quiz) {
    if (etat.quiz.lock) return;
    const good = i === etat.quiz.q[etat.quiz.k];
    if (good) {
      etat.quiz.ok += etat.quiz.miss ? 0 : 1;
      etat.sel = i;
      etat.quiz.lock = true;
      info('Exact : ' + l.n, l.i);
      setTimeout(() => {
        if (!etat.quiz) return;
        etat.quiz.lock = false;
        etat.quiz.k++;
        etat.quiz.miss = false;
        etat.sel = null;
        ask();
      }, 2200);
    } else {
      etat.quiz.miss = true;
      info(
        'Pas ici',
        'Vous avez montré : ' +
          l.n +
          '. Cherchez : <strong>' +
          etat.labels[etat.quiz.q[etat.quiz.k]].n +
          '</strong>.',
      );
    }
    etat.dirty = true;
    return;
  }
  etat.sel = i;
  info(l.n, l.i);
  l.act?.();
  etat.dirty = true;
};
const ask = () => {
  const q = etat.quiz!;
  if (q.k >= q.q.length) {
    const r = q;
    etat.quiz = null;
    info(
      `${r.ok} sur ${r.q.length} du premier coup`,
      r.ok === r.q.length ? 'Sans faute.' : 'Relisez les parties manquées, puis recommencez.',
    );
    const b = $('quiz');
    if (b) b.textContent = "M'interroger";
    etat.dirty = true;
    return;
  }
  info(
    'Où se trouve : ' + etat.labels[q.q[q.k]].n + ' ?',
    `Question ${q.k + 1} sur ${q.q.length}. Touchez le bon point d'interrogation.`,
  );
};
const partsHTML = () =>
  `<ul class="parts">${etat.labels.map((l, i) => `<li><button data-l="${i}">${narrow() ? i + 1 + '. ' : ''}${l.n}</button></li>`).join('')}</ul>`;
const quizHTML = '<button data-a="quiz" id="quiz">M\'interroger</button>';
const ACT: Record<string, () => void> = {
  quiz() {
    if (etat.quiz) {
      etat.quiz = null;
      $('quiz').textContent = "M'interroger";
      info('Quiz arrêté', 'Touchez une partie pour lire son rôle.');
    } else {
      const q = etat.labels
        .map((l, i) => i)
        .filter((i) => !etat.labels[i].when || etat.labels[i].when())
        .sort(() => Math.random() - 0.5)
        .slice(0, 6);
      etat.sel = null;
      etat.quiz = { q, k: 0, ok: 0, miss: false };
      $('quiz').textContent = 'Arrêter le quiz';
      ask();
    }
    etat.dirty = true;
  },
  tout() {
    etat.equip = { blouse: 1, gants: 1, lunettes: 1 };
    drawEquip();
    go(etat.mode);
  },
};
// --- équipement
const EQ = { blouse: 'Blouse', gants: 'Gants', lunettes: 'Lunettes' };
const drawEquip = () => {
  $('equip').innerHTML = PROTECTIONS.map(
    (k) =>
      `<button data-e="${k}" aria-pressed="${!!etat.equip[k]}" title="${etat.equip[k] ? 'Enlever' : 'Mettre'} : ${EQ[k].toLowerCase()}">${ico(k)}<span>${EQ[k]}</span></button>`,
  ).join('');
  store.set('equip', etat.equip);
  if (main3?.g.visible) handAt(null);
  etat.dirty = true;
  apresEquip();
};
const pret = (...k: Protection[]) => {
  const m = k.filter((x) => !etat.equip[x]);
  if (!m.length) return true;
  info(
    "Protégez-vous d'abord",
    `Il manque : ${m.map((x) => EQ[x].toLowerCase()).join(', ')}.<div class="row" style="margin-top:10px"><button data-a="tout" style="background:#fff;color:#10211D">Tout enfiler</button></div>`,
    true,
  );
  $('info').scrollIntoView({ block: 'nearest' });
  return false;
};
// --- navigation
const view = (yaw: number, pit: number, dist: number, t: P3, min = dist * 0.45, max = dist * 1.7) => {
  Object.assign(orb, { yaw, pit, dist, min, max });
  orb.t.set(...t);
  etat.dirty = true;
};
const go = (k: string) => {
  if (!MODES[k]) k = 'visite';
  if (etat.cur) {
    etat.S.remove(etat.cur.root!);
    etat.cur.leave?.();
  }
  etat.mode = k;
  etat.cur = MODES[k];
  if (!etat.cur.root) {
    etat.cur.root = new T.Group();
    etat.cur.build(etat.cur.root);
  }
  etat.S.add(etat.cur.root);
  etat.S.updateMatrixWorld(true);
  handAt(null);
  document.body.style.setProperty('--t', etat.cur.c);
  document.body.style.setProperty('--ti', etat.cur.k);
  $('panel').innerHTML = '';
  setLabels(etat.cur.labels ? etat.cur.labels() : []);
  $('panel').innerHTML = nb(etat.cur.panel());
  $('panel').scrollTop = 0;
  etat.cur.enter?.();
  document.querySelectorAll<HTMLElement>('nav button').forEach((b) => {
    const on = b.dataset.m === k;
    b.setAttribute('aria-current', String(on));
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  if (location.hash !== '#' + k) history.replaceState(null, '', '#' + k);
  etat.dirty = true;
  apresGo(k);
};
const refresh = () => {
  queueMicrotask(majOutils);
  const s = $('panel').scrollTop;
  $('panel').innerHTML = nb(etat.cur.panel());
  $('panel').scrollTop = s;
  etat.dirty = true;
};
const castXY = (e: MouseEvent) => {
  const r = $('view').getBoundingClientRect();
  caster.setFromCamera(
    new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
    etat.cam,
  );
  return caster;
};
const visHit = (objs: T.Object3D[]) =>
  caster.intersectObjects(objs, true).filter((h) => {
    let o: T.Object3D | null = h.object;
    while (o) {
      if (!o.visible) return false;
      o = o.parent;
    }
    return true;
  });
const onPlane = (y: number) => {
  const p = V3();
  return caster.ray.intersectPlane(new T.Plane(V3(0, 1, 0), -y), p);
};
const zoom = (f: number) => {
  orb.dist = Math.max(orb.min, Math.min(orb.max, orb.dist * f));
  etat.dirty = true;
};
function boot() {
  const box = $('view');
  try {
    etat.R = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    $('wait').textContent = "La 3D n'est pas disponible sur cet appareil. Essayez Chrome ou Edge à jour.";
    return;
  }
  etat.R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  etat.R.shadowMap.enabled = true;
  etat.R.shadowMap.type = T.PCFSoftShadowMap;
  etat.S = new T.Scene();
  etat.cam = new T.PerspectiveCamera(34, 1, 0.05, 80);
  const es = new T.Scene();
  es.background = new T.Color(0x9aa9b5);
  [
    [-6, 5, 4, 3, 7, 6],
    [6, 4, 3, 2, 7, 4],
    [0, 8, 0, 8, 5, 3],
    [0, -6, 0, 14, 14, 0.5],
  ].forEach(([x, y, z, a, b, i]) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(a, b),
      new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  etat.S.environment = new T.PMREMGenerator(etat.R).fromScene(es, 0.03).texture;
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.position.set(-3.5, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  etat.S.add(sun);
  main3 = makeHand();
  etat.S.add(main3.g);
  $('wait').remove();
  box.prepend(etat.R.domElement);
  $('nav').innerHTML = Object.entries(MODES)
    .map(([k, m]) => `<button data-m="${k}" title="${m.n}">${ico(k)}<span>${m.n}</span></button>`)
    .join('');
  drawEquip();
  go(location.hash.slice(1) || 'visite');
  addEventListener('hashchange', () => {
    const k = location.hash.slice(1);
    if (k !== etat.mode) go(k);
  });
  const size = () => {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    etat.R.setSize(w, h, false);
    etat.cam.aspect = w / h;
    etat.cam.setViewOffset(w, h, 0, etat.mode === 'visite' ? 0 : 24, w, h);
    frame(0, true);
  };
  new ResizeObserver(size).observe(box);
  document.body.addEventListener('click', (e) => {
    const b = vers(e, 'button');
    if (!b) return;
    const d = b.dataset;
    if (d.m) {
      montrerBord(false);
      go(d.m);
    } else if (d.l != null) pick(+d.l);
    else if (d.e) {
      const p = d.e as Protection;
      etat.equip[p] = etat.equip[p] ? 0 : 1;
      drawEquip();
    } else if (d.a) (etat.cur.act?.[d.a] || ACT[d.a])?.(d.v!, b);
  });
  $('panel').addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    etat.cur.act?.[t.dataset.i!]?.(t.value, t);
  });
  // pointeur : saisir un objet, sinon tourner ; deux doigts ou molette : zoom
  const P = new Map<number, [number, number]>();
  let grab = false,
    moved = 0,
    pinch = 0;
  const cv = etat.R.domElement;
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    moved = 0;
    if (P.size === 2) {
      const [a, b] = [...P.values()];
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
      return;
    }
    castXY(e);
    grab = !!etat.cur.down?.();
  };
  cv.onpointermove = (e) => {
    const o = P.get(e.pointerId);
    if (!o) {
      if (e.pointerType === 'mouse') {
        castXY(e);
        etat.cur.hover?.();
      }
      return;
    }
    const dx = e.clientX - o[0],
      dy = e.clientY - o[1];
    P.set(e.pointerId, [e.clientX, e.clientY]);
    moved += Math.abs(dx) + Math.abs(dy);
    if (P.size === 2) {
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoom(pinch / d);
      pinch = d;
    } else if (grab) {
      castXY(e);
      etat.cur.move?.();
    } else {
      orb.yaw -= dx * 0.007;
      orb.pit = Math.max(etat.cur.pmin ?? -0.5, Math.min(1.45, orb.pit + dy * 0.006));
    }
    etat.dirty = true;
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    P.delete(e.pointerId);
    castXY(e);
    if (grab) {
      etat.cur.up?.();
      grab = false;
      if (e.pointerType !== 'mouse') handAt(null);
    } else if (moved < 6) etat.cur.tap?.();
    etat.dirty = true;
  };
  cv.onpointerleave = () => {
    if (!P.size) handAt(null);
  };
  box.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * 0.001));
    },
    { passive: false },
  );
  let last = performance.now();
  const loop = (t: number) => {
    requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min(0.05, (t - last) / 1000));
    last = t;
    frame(dt);
  };
  requestAnimationFrame(loop);
}
const frame = (dt: number, force = false) => {
  if (document.hidden) return;
  if (etat.cur.tick?.(dt)) etat.dirty = true;
  if (!etat.dirty && !force) return;
  etat.dirty = false;
  plan();
  const d = orb.dist * Math.max(1, (etat.cur.ar || 1.15) / etat.cam.aspect);
  etat.cam.position.set(
    orb.t.x + d * Math.sin(orb.yaw) * Math.cos(orb.pit),
    orb.t.y + d * Math.sin(orb.pit),
    orb.t.z + d * Math.cos(orb.yaw) * Math.cos(orb.pit),
  );
  if (etat.mode === 'labo') etat.cam.position.y = Math.max(0.2, etat.cam.position.y);
  etat.cam.lookAt(orb.t);
  etat.cur.cam?.();
  const fv = etat.cur.fov || 34;
  if (etat.cam.fov !== fv) {
    etat.cam.fov = fv;
    etat.cam.updateProjectionMatrix();
  }
  etat.cam.updateMatrixWorld();
  etat.R.render(etat.S, etat.cam);
  place();
};

export {
  EQ,
  boot,
  caster,
  drawEquip,
  go,
  handAt,
  info,
  narrow,
  nb,
  onPlane,
  partsHTML,
  pret,
  quizHTML,
  refresh,
  view,
  visHit,
  zoom,
};
