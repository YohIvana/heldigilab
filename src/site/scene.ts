// La page raconte une transformation : salle de classe, laboratoire, trois postes, visite libre
import * as T from 'three';
import { $, calm, champ, vers } from '../commun/dom';
import { type P3, V3, boxG, cyl, mat, mesh, sph, vtube } from '../commun/formes';
import { OBJ3 } from '../commun/mobilier';
import type { Peintre } from '../commun/ecran';
import { faireCircuit } from './circuit';
import { faireCoeur } from './coeur';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  lerp = (a: number, b: number, t: number) => a + (b - a) * t,
  doux = (t: number) => t * t * (3 - 2 * t);
const SECS = ['s0', 's1', 's2', 's3', 's4', 's5'].map($);
/** Sel : nom, couleur de flamme, explication. */
const SELS: [string, number, string][] = [
  ['Cuivre', 0x18e08c, "Vert : le cuivre. C'est la couleur de HelpDigiLab."],
  ['Sodium', 0xffa21a, 'Jaune orangé : le sodium, présent dans le sel de cuisine.'],
  ['Lithium', 0xff2640, 'Rouge vif : le lithium, celui des batteries.'],
  ['Potassium', 0xb47bff, 'Lilas : le potassium, présent dans les engrais.'],
];
/** Matière dont la scène change la couleur et l'éclat. */
type Teintee = T.Material & { color: T.Color; envMapIntensity: number };
const estVolume = (o: T.Object3D): o is T.Mesh<T.BufferGeometry, Teintee> => 'isMesh' in o;
const fige = () => {
  document.body.classList.add('sans3d');
  $('attente').textContent = "La 3D n'est pas disponible sur cet appareil. Voici les images du laboratoire.";
};
let R;
try {
  R = new T.WebGLRenderer({
    canvas: $<HTMLCanvasElement>('vue'),
    antialias: true,
    powerPreference: 'high-performance',
  });
} catch (e) {}
if (!R) fige();
else {
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.05, 90);
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;
  // --- lumière
  {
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
    S.environment = new T.PMREMGenerator(R).fromScene(es, 0.03).texture;
  }
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.position.set(5, 10, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, far: 32 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  S.add(sun);
  // --- la salle : mêmes murs avant et après
  const X = 7,
    Z = 4,
    HT = 3.1,
    Zb = -2.95,
    salle = new T.Group();
  S.add(salle);
  const toile = (w: number, h: number, f: Peintre) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d')!, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const damier = toile(256, 256, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#e2eeea';
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);
  });
  damier.wrapS = damier.wrapT = T.RepeatWrapping;
  damier.repeat.set(9, 5);
  const sol = mat(0xc9ab84, { map: damier, roughness: 0.45 }),
    mur = mat(0xe0c08e, { roughness: 0.85 }),
    bas = mat(0xa9744a, { roughness: 0.8 });
  const fix = (g: T.BufferGeometry, m: T.Material, p: P3) => {
    const o = mesh(g, m, p, salle);
    o.castShadow = false;
    return o;
  };
  fix(boxG(X * 2 + 0.3, 0.24, Z * 2 + 0.3), sol, [0, -0.12, 0]);
  fix(boxG(X * 2 + 0.3, HT, 0.16), mur, [0, HT / 2, -Z - 0.07]);
  [-1, 1].forEach((d) => {
    fix(boxG(0.16, HT, Z * 2), mur, [d * (X + 0.07), HT / 2, 0]);
    const w = new T.Group();
    w.position.set(d * (X - 0.02), 1.75, 0.4);
    w.rotation.y = (-d * Math.PI) / 2;
    mesh(boxG(2.6, 1.3, 0.05), 0xffffff, [0, 0, 0], w);
    mesh(new T.PlaneGeometry(2.4, 1.1), new T.MeshBasicMaterial({ color: 0xbfe3f2 }), [0, 0, 0.03], w);
    mesh(boxG(0.05, 1.1, 0.05), 0xffffff, [0, 0, 0.03], w);
    salle.add(w);
  });
  fix(boxG(X * 2, 0.8, 0.05), bas, [0, 0.4, -Z + 0.04]);
  // vus seulement de l'intérieur : plafond et mur de devant
  const plaf = fix(new T.PlaneGeometry(X * 2, Z * 2), new T.MeshBasicMaterial({ color: 0xf4f8f7 }), [
    0,
    HT,
    0,
  ]);
  plaf.rotation.x = Math.PI / 2;
  const av = fix(new T.PlaneGeometry(X * 2, HT), mur, [0, HT / 2, Z]);
  av.rotation.y = Math.PI;
  // derrière l'élève : affiche et tableau des éléments, visibles seulement de l'intérieur
  {
    const pan = (w: number, h: number, x: number, y: number, f: Peintre) => {
      const o = fix(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: toile(w * 300, h * 300, f) }), [
        x,
        y,
        Z - 0.02,
      ]);
      o.rotation.y = Math.PI;
    };
    pan(3.4, 2, 3.6, 1.6, (c, w, h) => {
      c.fillStyle = '#00806A';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.font = '600 170px Space Grotesk, sans-serif';
      c.fillText('Ici, on fait', 60, 250);
      c.fillText('les TP.', 60, 430);
    });
    pan(5, 2.1, -2.6, 1.65, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      const E =
          'H,He,Li,Be,B,C,N,O,F,Ne,Na,Mg,Al,Si,P,S,Cl,Ar,K,Ca,Sc,Ti,V,Cr,Mn,Fe,Co,Ni,Cu,Zn,Ga,Ge,As,Se,Br,Kr'.split(
            ',',
          ),
        u = w / 19;
      E.forEach((e, i) => {
        const n = i + 1,
          [l, k] =
            n < 3
              ? [0, n === 1 ? 0 : 17]
              : n < 11
                ? [1, n < 5 ? n - 3 : n + 7]
                : n < 19
                  ? [2, n < 13 ? n - 11 : n - 1]
                  : [3, n - 19],
          x = u * 0.5 + k * u,
          y = 70 + l * u * 1.45;
        c.fillStyle = n === 29 ? '#00806A' : '#D9EFE8';
        c.fillRect(x + 3, y, u - 6, u * 1.32);
        c.fillStyle = n === 29 ? '#fff' : '#10211D';
        c.font = '600 38px Space Grotesk, sans-serif';
        c.fillText(e, x + 12, y + 80);
        c.font = '20px Space Grotesk, sans-serif';
        c.fillText(String(n), x + 12, y + 30);
      });
    });
  }
  // --- pièces animées : chacune a son moment d'entrée ou de sortie
  interface Options {
    part?: number;
    h?: number;
    r?: number;
  }
  /** home place finale, t instant d'entrée, part la pièce s'en va, h et r élan, saut petit bond au toucher */
  type Piece = T.Group & {
    userData: { home: T.Vector3; t: number; part?: number; h: number; r: number; saut: number };
  };
  const pieces: Piece[] = [],
    piece = (x: number, y: number, z: number, t: number, f: (g: T.Group) => void, o: Options = {}) => {
      const g = new T.Group() as Piece;
      f(g);
      g.position.set(x, y, z);
      g.userData = { home: V3(x, y, z), t, part: o.part, h: o.h ?? 4, r: o.r ?? 0, saut: 0 };
      salle.add(g);
      pieces.push(g);
      return g;
    };
  // la classe
  const bois = mat(0xa8683a, { roughness: 0.7 }),
    bois2 = mat(0x7d4a28, { roughness: 0.75 });
  [-3.9, 0, 3.9].forEach((x, i) =>
    [0.1, 2.1].forEach((z, j) =>
      piece(
        x,
        0,
        z,
        0.02 + (i + j * 3) * 0.045,
        (g) => {
          mesh(boxG(1.9, 0.06, 0.46), bois, [0, 0.74, -0.2], g);
          mesh(boxG(1.9, 0.05, 0.3), bois, [0, 0.44, 0.42], g);
          [-0.8, 0.8].forEach((d) => {
            mesh(boxG(0.07, 0.72, 0.42), bois2, [d, 0.36, -0.2], g);
            mesh(boxG(0.07, 0.42, 0.26), bois2, [d, 0.21, 0.42], g);
            mesh(boxG(0.07, 0.07, 0.8), bois2, [d, 0.1, 0.1], g);
          });
          mesh(boxG(0.3, 0.025, 0.22), [0x2f6f5c, 0xffffff, 0xb8483a][(i + j) % 3], [-0.4, 0.785, -0.2], g);
          mesh(boxG(0.3, 0.025, 0.22), 0xffffff, [0.45, 0.785, -0.18], g).rotation.y = 0.2;
        },
        { part: 1, r: i - 1 || 0.6 },
      ),
    ),
  );
  piece(
    0,
    1.72,
    -Z + 0.12,
    0.3,
    (g) => {
      mesh(boxG(5, 1.7, 0.06), bois2, [0, 0, 0], g);
      mesh(
        new T.PlaneGeometry(4.8, 1.5),
        mat(0xffffff, {
          roughness: 0.95,
          map: toile(1200, 375, (c) => {
            c.fillStyle = '#24453b';
            c.fillRect(0, 0, 1200, 375);
            c.strokeStyle = c.fillStyle = '#f3f6ef';
            c.lineWidth = 5;
            c.lineCap = 'round';
            c.font = '600 54px Space Grotesk, sans-serif';
            c.fillText('TP : la burette', 60, 86);
            c.font = '36px Space Grotesk, sans-serif';
            c.fillText('À recopier dans le cahier.', 60, 150);
            c.beginPath();
            c.moveTo(800, 30);
            c.lineTo(800, 235);
            c.lineTo(812, 262);
            c.moveTo(836, 30);
            c.lineTo(836, 235);
            c.lineTo(822, 262);
            c.moveTo(780, 238);
            c.lineTo(856, 238);
            for (let y = 60; y < 220; y += 26) {
              c.moveTo(800, y);
              c.lineTo(814, y);
            }
            c.moveTo(818, 276);
            c.lineTo(818, 290);
            c.moveTo(770, 290);
            c.lineTo(770, 350);
            c.lineTo(866, 350);
            c.lineTo(866, 290);
            c.moveTo(770, 320);
            c.lineTo(866, 320);
            c.stroke();
            c.font = '30px Space Grotesk, sans-serif';
            c.fillText('burette', 880, 130);
            c.fillText('bécher', 890, 335);
          }),
        }),
        [0, 0, 0.035],
        g,
      );
    },
    { part: 1, h: 1.2 },
  );
  // le laboratoire
  const P = [-4.4, 0, 4.4];
  P.forEach((x, i) => {
    piece(x, 0, Zb, 0.34 + i * 0.06, OBJ3.paillasse.f, { h: 3.4 });
    [-0.55, 0.55].forEach((d, j) =>
      piece(x + d, 0, Zb + 1, 0.58 + i * 0.04 + j * 0.02, OBJ3.tabouret.f, { h: 3, r: 2 }),
    );
    piece(
      x,
      2.7,
      -Z + 0.05,
      0.5 + i * 0.05,
      (g) => {
        mesh(
          new T.PlaneGeometry(2.7, 0.46),
          new T.MeshBasicMaterial({
            map: toile(864, 147, (c) => {
              c.fillStyle = '#00806A';
              c.fillRect(0, 0, 864, 147);
              c.fillStyle = '#fff';
              c.font = '600 84px Space Grotesk, sans-serif';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillText(['Chimie', 'Sciences de la vie', 'Physique'][i], 432, 78);
            }),
          }),
          [0, 0, 0],
          g,
        );
      },
      { h: 1 },
    );
  });
  [-2.2, 2.2].forEach((x, i) => piece(x, 0, -Z + 0.3, 0.44 + i * 0.05, OBJ3.armoire.f, { h: 3 }));
  const poser = (k: string, x: number, z: number, t: number) =>
    piece(x, 0.9, z, t, OBJ3[k].f, { h: 2.2, r: 1.5 });
  poser('erlen', -5.05, Zb + 0.05, 0.66);
  poser('tubes', -3.75, Zb - 0.22, 0.68);
  poser('microscope', -0.75, Zb, 0.7);
  poser('becher', 0.78, Zb - 0.1, 0.71);
  poser('balance', 0.72, Zb + 0.25, 0.72);
  piece(
    -6.3,
    0,
    1.9,
    0.6,
    (g) => {
      mesh(cyl(0.24, 0.18, 0.4), 0x00806a, [0, 0.2, 0], g);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        mesh(
          vtube(
            [
              [0, 0.38, 0],
              [Math.cos(a) * 0.2, 0.9 + i * 0.05, Math.sin(a) * 0.2],
              [Math.cos(a) * 0.5, 1.1 + i * 0.06, Math.sin(a) * 0.5],
            ],
            [0.02, 0.06, 0.004],
            12,
            8,
          ),
          0x3f9a5c,
          [0, 0, 0],
          g,
        );
      }
    },
    { h: 2 },
  );
  piece(
    5.6,
    0,
    1.9,
    0.62,
    (g) => {
      mesh(cyl(0.03, 0.03, 1.8), 0x5a6b7c, [0, 0.9, 0], g);
      mesh(cyl(0.26, 0.28, 0.05), 0x5a6b7c, [0, 0.025, 0], g);
      mesh(
        vtube(
          [
            [0, 1.72, 0],
            [0, 1.3, 0],
            [0, 0.62, 0],
          ],
          [0.08, 0.24, 0.3],
        ),
        0xffffff,
        [0, 0, 0],
        g,
      );
      [-1, 1].forEach((d) =>
        mesh(
          vtube(
            [
              [d * 0.12, 1.6, 0],
              [d * 0.3, 1.25, 0.02],
              [d * 0.33, 0.95, 0.05],
            ],
            [0.07, 0.07, 0.06],
          ),
          0xffffff,
          [0, 0, 0],
          g,
        ),
      );
    },
    { h: 2 },
  );
  [-4.4, 0, 4.4].forEach((x, i) =>
    piece(
      x,
      HT - 0.05,
      1.5,
      0.52 + i * 0.05,
      (g) =>
        (mesh(boxG(1.8, 0.05, 0.34), new T.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0], g).castShadow =
          false),
      { h: 1.2 },
    ),
  );
  // chimie : bec et coupelles de sels
  const bec = piece(
    -4.4,
    0.9,
    Zb + 0.1,
    0.76,
    (g) => {
      const m = mat(0xb9c4cc, { metalness: 0.85, roughness: 0.22 });
      mesh(cyl(0.11, 0.13, 0.04), 0x12463c, [0, 0.02, 0], g);
      mesh(cyl(0.028, 0.028, 0.3), m, [0, 0.18, 0], g);
      mesh(cyl(0.042, 0.042, 0.06), m, [0, 0.09, 0], g);
      mesh(cyl(0.036, 0.03, 0.03), m, [0, 0.33, 0], g);
    },
    { h: 2 },
  );
  const coupes = SELS.map(([n, c], i) => {
    const x = -4.4 + (i - 1.5) * 0.3 + (i < 2 ? -0.12 : 0.12);
    return piece(
      x,
      0.9,
      Zb + 0.33,
      0.8 + i * 0.02,
      (g) => {
        mesh(cyl(0.085, 0.06, 0.035), 0xffffff, [0, 0.018, 0], g);
        const t = mesh(sph(0.062, 16), mat(c, { roughness: 0.9 }), [0, 0.032, 0], g);
        t.scale.y = 0.45;
        t.castShadow = false;
      },
      { h: 1.6 },
    );
  });
  // SVT et physique
  piece(
    0,
    0.9,
    Zb,
    0.78,
    (g) => {
      mesh(cyl(0.18, 0.22, 0.05), 0x12463c, [0, 0.025, 0], g);
      mesh(cyl(0.016, 0.016, 0.34), 0xc9d3da, [0, 0.2, -0.02], g);
    },
    { h: 2 },
  );
  let C!: ReturnType<typeof faireCoeur>, pivot!: T.Group;
  const coeur = piece(
    0,
    1.78,
    Zb,
    0.82,
    (g) => {
      const r = new T.Group();
      r.scale.setScalar(0.2);
      g.add(r);
      C = faireCoeur(r);
      pivot = r;
      C.ext.traverse((o) => {
        if (estVolume(o)) {
          o.material = o.material.clone();
          o.material.transparent = true;
        }
      });
    },
    { h: 2.2 },
  );
  let K!: ReturnType<typeof faireCircuit>;
  const circ = piece(
    4.4,
    0.9,
    Zb,
    0.84,
    (g) => {
      const r = new T.Group();
      r.scale.setScalar(0.32);
      g.add(r);
      K = faireCircuit(r);
    },
    { h: 2 },
  );
  // --- flamme
  const fmat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, c: { value: new T.Color(SELS[0][1]) }, f: { value: 0 } },
    vertexShader:
      'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,f;uniform vec3 c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
void main(){float y=u.y,b=n(vec2(u.x*3.,y*2.6-t*2.4))*.65+n(vec2(u.x*7.,y*6.-t*4.2))*.35,x=(u.x-.5)*2.+(b-.5)*.9*y*y;float w=.34*pow(max(0.,1.-y),.75)*(.45+.55*smoothstep(0.,.25,y))+.015,d=1.-abs(x)/w;float a=smoothstep(0.,.55,d)*smoothstep(1.,.72,y+b*.18);vec3 k=mix(c,vec3(1.),smoothstep(.45,1.,d)*(1.-y)*.75);k=mix(k,vec3(.25,.5,1.),smoothstep(.16,.0,y)*.5);gl_FragColor=vec4(k,a*f);}`,
  });
  const flamme = new T.Mesh(new T.PlaneGeometry(0.8, 0.84), fmat);
  flamme.position.set(-4.4, 1.24 + 0.4, Zb + 0.1);
  flamme.renderOrder = 9;
  S.add(flamme);
  const halo = new T.Mesh(
    new T.PlaneGeometry(3.4, 3.4),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0,
      map: toile(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,.75)');
        g.addColorStop(0.3, 'rgba(255,255,255,.2)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
    }),
  );
  halo.position.copy(flamme.position);
  halo.renderOrder = 8;
  S.add(halo);
  const feu = new T.PointLight(SELS[0][1], 0, 11, 1.6);
  feu.position.set(-4.4, 1.75, Zb + 0.45);
  S.add(feu);
  const NB = 70,
    etP = new Float32Array(NB * 3),
    etV = Array.from({ length: NB }, () => ({
      a: Math.random() * 6.28,
      u: Math.random(),
      v: 0.35 + Math.random() * 0.6,
      r: Math.random() * 0.3,
    }));
  const etg = new T.BufferGeometry();
  etg.setAttribute('position', new T.BufferAttribute(etP, 3));
  const etin = new T.Points(
    etg,
    new T.PointsMaterial({
      size: 0.022,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  etin.frustumCulled = false;
  S.add(etin);
  // fumée de la résistance grillée
  const fum = Array.from({ length: 14 }, (_, i) => {
    const m = new T.Mesh(
      sph(0.05, 10),
      new T.MeshBasicMaterial({ color: 0x55605c, transparent: true, opacity: 0, depthWrite: false }),
    );
    m.userData.u = i / 14;
    m.renderOrder = 7;
    S.add(m);
    return m;
  });
  // --- matières : mémoire de l'éclat pour pouvoir éteindre la salle
  const mats = new Set<Teintee>(),
    effets = new Set<T.Object3D>([flamme, halo, ...fum]);
  S.traverse((o) => {
    if (estVolume(o) && !effets.has(o)) mats.add(o.material);
  });
  mats.forEach((m) => {
    m.userData.e = m.envMapIntensity ?? 0;
    if ('isMeshBasicMaterial' in m) m.userData.c = m.color.clone();
  });
  let nuit = -1;
  const eteindre = (d: number) => {
    if (Math.abs(d - nuit) < 0.004) return;
    nuit = d;
    sun.intensity = 1.7 * (1 - 0.95 * d);
    mats.forEach((m) => {
      if (m.userData.c) m.color.copy(m.userData.c).multiplyScalar(1 - 0.86 * d);
      else m.envMapIntensity = m.userData.e * (1 - 0.88 * d);
    });
    R.setClearColor(new T.Color(0xffffff).lerp(new T.Color(0x06110e), d), 1);
  };
  const teinte = (m: T.MeshStandardMaterial, a: number, b: number) => (e: number) =>
      m.color.set(a).lerp(new T.Color(b), e),
    TE = [teinte(sol, 0xc9ab84, 0xffffff), teinte(mur, 0xe0c08e, 0xd3ece5), teinte(bas, 0xa9744a, 0xffffff)];
  // --- montage de la salle selon l'avancement p
  const rebond = (t: number) => {
    const c = 1.4;
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
  };
  let pB = -1;
  const monter = (p: number) => {
    if (Math.abs(p - pB) < 0.0004 && !pieces.some((g) => g.userData.saut)) return;
    pB = p;
    TE.forEach((f) => f(doux(clamp((p - 0.15) / 0.5))));
    pieces.forEach((g) => {
      const d = g.userData,
        q = clamp((p - d.t) / Math.min(0.2, 1 - d.t));
      let e, s;
      if (d.part) {
        e = q * q;
        s = 1 - doux(clamp((q - 0.35) / 0.65));
        g.position.set(d.home.x, d.home.y + e * d.h, d.home.z);
        g.rotation.set(e * d.r * 0.8, e * d.r * 2, 0);
        g.visible = q < 1;
      } else {
        e = rebond(q);
        s = clamp(q * 2.2);
        g.position.set(d.home.x, d.home.y + (1 - e) * d.h, d.home.z);
        g.rotation.y = (1 - e) * d.r;
        g.visible = q > 0;
      }
      if (d.saut) g.position.y += Math.sin(d.saut * Math.PI) * 0.16;
      g.scale.setScalar(Math.max(0.001, s));
    });
    R.shadowMap.needsUpdate = true;
  };
  // --- caméra : une vue par section, avec l'espace laissé libre par la carte
  const VUES = [
    { p: [8.5, 7, 13], l: [0, 0.7, -0.4], a: 1.82, w: 0.58 },
    { p: [-7, 6.2, 13.5], l: [0, 0.9, -0.5], a: 1.92, w: 0.64 },
    { p: [-4.4, 1.85, 0.1], l: [-4.4, 1.55, Zb], a: 1.0, w: 0.66 },
    { p: [0.25, 1.95, -0.05], l: [0, 1.72, Zb], a: 0.95, w: 0.66 },
    { p: [4.4, 2.75, -0.75], l: [4.4, 1.02, Zb], a: 1.3, w: 0.66 },
    { p: [0, 1.6, 1.9], l: [0, 1.5, Zb], a: 1.2, w: 1 },
  ];
  let W = 1,
    H = 1,
    etroit = false,
    ouvert = 0,
    sect = 0,
    loc = 0,
    orbY = 0,
    orbP = 0,
    tourneC = 0,
    yaw = 0,
    pit = -0.04,
    bpm = 70,
    chaud = 1,
    dep: { x: number; y: number; m: number; t: string } | null = null,
    souris = [0, 0],
    sur = true;
  const ici = V3(0, 1.6, 1.9),
    va = V3(0, 1.6, 1.9);
  const vue = (i: number) => {
    const v = VUES[i],
      l = V3(...v.l),
      d = V3(...v.p).sub(l),
      ce = !i && !etroit && H >= 620,
      wa = etroit ? 1 : ce ? 0.9 : v.w,
      ha = ce ? 0.42 : etroit ? (W > 760 ? 0.62 : 0.56) : 0.94,
      as = W / H,
      k = i === 5 ? 1 : Math.max(1 / ha, v.a / (as * wa));
    if (i < 5) d.multiplyScalar(k);
    return {
      p: d.add(l),
      l,
      x: etroit || ce ? 0 : (1 - v.w) / 2,
      y: ce ? -0.275 : etroit ? (i ? (W > 760 ? 0.15 : 0.2) : -0.2) : 0,
    };
  };
  const cP = V3(),
    cL = V3();
  let cx = 0,
    cy = 0,
    pret = false;
  const lire = () => {
    const y = scrollY;
    let i = 0;
    SECS.forEach((s, k) => {
      if (s.offsetTop <= y + 2) i = k;
    });
    const s = SECS[i],
      lg = s.offsetHeight - H;
    sect = i;
    loc = lg > 1 ? clamp((y - s.offsetTop) / lg) : 0;
    const reste = s.offsetTop + s.offsetHeight - y;
    return { i, entre: i < 5 ? clamp(1 - reste / H) : 0 };
  };
  const TXT: [number, string, string][] = [
    [0, "Les tables s'envolent", 'Au tableau, on dessine la burette. Ici, on va la tenir.'],
    [0.36, 'Les paillasses arrivent', 'Trois postes : chimie, sciences de la vie, physique.'],
    [0.66, 'Le matériel se pose', 'Microscope, balance, bec de gaz, cœur, circuit.'],
    [0.93, 'Le laboratoire est ouvert', 'Aucun achat de verrerie. Entrez.'],
  ];
  let tk = -1;
  // --- étiquettes accrochées aux objets
  const accelere = () => {
    bpm = Math.min(180, bpm + 22);
    $('d3').textContent = 'Le cœur accélère, comme pendant une course. Il se calme ensuite tout seul.';
    majB();
  };
  interface Tag {
    t: string;
    si?: () => boolean;
    p: () => T.Vector3;
    f: () => void;
  }
  const TAGS: Tag[][] = [
    [],
    [],
    SELS.map((s, i) => ({
      t: s[0],
      p: () => coupes[i].position.clone().add(V3(0, -0.1, 0.12)),
      f: () => saler(i),
    })),
    (
      [
        ['Oreillette droite', -0.8, 0.7, 'Elle reçoit le sang venu du corps.'],
        ['Ventricule droit', -0.5, -0.5, 'Il envoie le sang vers les poumons.'],
        ['Oreillette gauche', 0.75, 0.75, 'Elle reçoit le sang venu des poumons.'],
        [
          'Ventricule gauche',
          0.8,
          -0.7,
          'Sa paroi est la plus épaisse : il pousse le sang dans tout le corps.',
        ],
      ] as [string, number, number, string][]
    ).map(([t, x, y, i]) => ({
      t,
      si: () => ouvert > 0.8 && Math.abs(Math.sin(pivot.rotation.y / 2)) < 0.35,
      p: () => pivot.localToWorld(V3(x * 2.35, y * 1.25, 0.1)),
      f: () => {
        $('d3').textContent = t + '. ' + i;
      },
    })),
    [{ t: 'Interrupteur', p: () => circ.position.clone().add(V3(0, 0.12, -0.42)), f: () => inter() }],
    [-1, 0, 1].map((d, i) => ({
      t: ['Flamme', 'Cœur', 'Circuit'][i],
      p: () => V3(P[i], 2.25, Zb),
      f: () => marche(P[i]),
    })),
  ];
  let tS = -1;
  const etiqueter = () => {
    const bx = $('tags');
    if (tS !== sect) {
      tS = sect;
      bx.innerHTML = TAGS[sect].map((t, i) => `<button data-i="${i}">${t.t}</button>`).join('');
    }
    ([...bx.children] as HTMLElement[]).forEach((b, i) => {
      const t = TAGS[sect][i],
        v = t.p().project(cam),
        on = enPlace && (!t.si || t.si()) && v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.95;
      b.style.visibility = on ? 'visible' : 'hidden';
      if (on) {
        const w = b.offsetWidth;
        b.style.transform = `translate(${clamp(((v.x + 1) / 2) * W - w / 2, 4, W - w - 4)}px,${((1 - v.y) / 2) * H - 18}px)`;
      }
    });
  };
  let enPlace = false;
  $('tags').onclick = (e) => {
    const b = vers(e, 'button');
    if (b) TAGS[sect][+b.dataset.i!].f();
  };
  // --- gestes
  const saler = (i: number) => {
    chaud = 1.4;
    fmat.uniforms.c.value.set(SELS[i][1]);
    feu.color.set(SELS[i][1]);
    halo.material.color.set(SELS[i][1]);
    etin.material.color.set(SELS[i][1]);
    coupes[i].userData.saut = 0.001;
    $('d2').textContent = SELS[i][2];
    [...$('sels').children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  };
  $('sels').innerHTML = SELS.map(
    ([n, c], i) =>
      `<button class="sel" data-i="${i}" style="--c:#${c.toString(16).padStart(6, '0')}">${n}</button>`,
  ).join('');
  $('sels').onclick = (e) => {
    const b = vers(e, 'button');
    if (b) saler(+b.dataset.i!);
  };
  const majB = () => {
    $('nb').textContent = String(Math.round(bpm));
    champ('bpm').value = String(bpm);
  };
  let regle = 70;
  $('bpm').oninput = (e) => {
    bpm = regle = +(e.target as HTMLInputElement).value;
    majB();
  };
  const majK = () => {
    const p = K.U * K.I,
      f = (x: number, d: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });
    $('nv').textContent = String(K.U);
    champ('volt').value = String(K.U);
    champ('volt').disabled = K.cuit;
    $('repare').hidden = !K.cuit;
    $('inter').hidden = K.cuit;
    $('inter').textContent = K.on ? 'Ouvrir le circuit' : 'Fermer le circuit';
    $('d4').textContent = K.cuit
      ? 'Grillée ! Elle a dépassé 5 watts. Dans un vrai labo, il faudrait en racheter une.'
      : !K.on
        ? 'Circuit ouvert : le courant ne passe plus.'
        : `I = U / R = ${K.U} / 47 = ${f(K.I * 1000, 0)} mA. Puissance : ${f(p, 1)} W sur 5.`;
  };
  const inter = () => {
    if (!K.cuit) K.levier();
    majK();
  };
  $('volt').oninput = (e) => {
    K.volts(+(e.target as HTMLInputElement).value);
    majK();
  };
  $('inter').onclick = inter;
  $('repare').onclick = () => {
    K.reparer();
    majK();
  };
  const marche = (x: number, z = -0.75) => {
    va.set(clamp(x, -6.3, 6.3), 1.6, clamp(z, -1.2, 3.3));
  };
  document.querySelectorAll<HTMLElement>('[data-va]').forEach(
    (b) =>
      (b.onclick = () => {
        marche(+b.dataset.va!);
        yaw = 0;
        pit = -0.1;
      }),
  );
  const vis = (o: T.Object3D | null) => {
      while (o) {
        if (!o.visible) return false;
        o = o.parent;
      }
      return true;
    },
    rc = new T.Raycaster();
  const toucher = (x: number, y: number) => {
    rc.setFromCamera(new T.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), cam);
    const h = rc.intersectObjects(pieces, true).find((h) => vis(h.object));
    let g: T.Object3D | null | undefined = h && h.object;
    while (g && !pieces.includes(g as Piece)) g = g.parent;
    if (sect === 5 && (!g || h!.distance > 4.5)) {
      const p = V3();
      if (rc.ray.intersectPlane(new T.Plane(V3(0, 1, 0), 0), p) && Math.abs(p.x) < X && Math.abs(p.z) < Z) {
        marche(p.x, p.z);
        return;
      }
      if (g) marche(g.userData.home.x);
      return;
    }
    if (!g) return;
    const c = coupes.indexOf(g as Piece);
    if (c >= 0) return saler(c);
    if (g === bec) {
      chaud = 1.4;
      return;
    }
    if (g === coeur) return accelere();
    if (g === circ) return inter();
    g.userData.saut = 0.001;
  };
  const cv = $<HTMLCanvasElement>('vue');
  cv.onpointerdown = (e) => {
    dep = { x: e.clientX, y: e.clientY, m: 0, t: e.pointerType };
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    souris = [e.clientX / W - 0.5, e.clientY / H - 0.5];
    if (!dep) return;
    const dx = e.clientX - dep.x,
      dy = e.clientY - dep.y;
    dep.x = e.clientX;
    dep.y = e.clientY;
    dep.m += Math.abs(dx) + Math.abs(dy);
    if (sect === 5) {
      yaw -= dx * 0.0045;
      pit = clamp(pit + dy * 0.0035, -0.75, 0.6);
    } else if (sect === 3) tourneC += dx * 0.011;
    else {
      orbY = clamp(orbY - dx * 0.005, -1.1, 1.1);
      if (dep.t === 'mouse') orbP = clamp(orbP + dy * 0.004, -0.12, 0.6);
    }
  };
  cv.onpointerup = (e) => {
    if (dep && dep.m < 7) toucher(e.clientX, e.clientY);
    dep = null;
  };
  cv.onpointercancel = () => {
    dep = null;
  };
  // --- boucle
  const taille = () => {
    const w = innerWidth,
      h = innerHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    etroit = W <= 760 || W / H < 0.95;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    pret = false;
  };
  let dpr = Math.min(devicePixelRatio, 1.6);
  R.setPixelRatio(dpr);
  addEventListener('resize', taille);
  const ax = V3(0, 1, 0);
  let lent = 0,
    vu = 0;
  const image = (dt: number, tt: number) => {
    if ($('accueil').hidden) {
      sur = false;
      $('fil').style.transform = 'scaleX(0)';
      return;
    }
    const { i, entre } = lire(),
      fin = $('histoire').getBoundingClientRect().top;
    $('fil').style.transform =
      `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - H))})`;
    [...$('etapes').children].forEach((a, k) => a.setAttribute('aria-current', String(k === sect)));
    $('etapes').hidden = fin < H * 0.75;
    sur = fin > 0;
    $('tags').hidden = fin < H * 0.6;
    if (!sur) return;
    const v = vue(i),
      e = doux(entre);
    if (i < 5) {
      const n = vue(i + 1);
      v.p.lerp(n.p, e);
      v.l.lerp(n.l, e);
      v.x = lerp(v.x, n.x, e);
      v.y = lerp(v.y, n.y, e);
    }
    if (i === 1) {
      const a = (loc - 0.5) * 0.9;
      v.p
        .sub(v.l)
        .applyAxisAngle(ax, a * (1 - e))
        .add(v.l);
    }
    const k = calm || !pret ? 1 : 1 - Math.exp(-dt * 6);
    if (!dep) {
      const r = Math.exp(-dt * 1.2);
      orbY *= r;
      orbP *= r;
    }
    if (i < 5) {
      v.p.sub(v.l).applyAxisAngle(ax, orbY * (1 - e) + (calm ? 0 : souris[0] * 0.1));
      v.p.y += orbP * v.p.length() * 0.6 - (calm ? 0 : souris[1] * 0.12);
      v.p.add(v.l);
      ici.copy(V3(...VUES[5].p));
      va.copy(ici);
      yaw = 0;
      pit = -0.04;
    } else {
      ici.lerp(va, calm ? 1 : 1 - Math.exp(-dt * 2.6));
      v.p.copy(ici);
      if (!calm) v.p.y += Math.sin(tt * 7) * 0.02 * clamp(ici.distanceTo(va));
      v.l.set(
        ici.x + Math.sin(yaw) * Math.cos(pit),
        1.6 + Math.sin(pit),
        ici.z - Math.cos(yaw) * Math.cos(pit),
      );
      v.x = etroit ? 0 : 0.1;
      v.y = etroit ? 0.12 : 0;
    }
    cP.lerp(v.p, k);
    cL.lerp(v.l, i === 5 && dep ? 1 : k);
    cx = lerp(cx, v.x, k);
    cy = lerp(cy, v.y, k);
    enPlace = i > 1 && entre < 0.25 && cP.distanceTo(v.p) < 0.5;
    pret = true;
    const fv = i === 5 ? 58 : lerp(34, i === 4 ? 58 : 34, i === 4 ? e : 0);
    cam.fov = calm ? fv : lerp(cam.fov, fv, k);
    cam.position.copy(cP);
    cam.lookAt(cL);
    cam.setViewOffset(W, H, -cx * W, cy * H, W, H);
    cam.updateMatrixWorld();
    const p = i === 0 ? 0 : i === 1 ? clamp(loc * 1.04) : 1;
    pieces.forEach((g) => {
      const d = g.userData;
      if (d.saut) {
        d.saut += dt * 2.2;
        if (d.saut >= 1) {
          d.saut = 0;
          pB = -1;
        }
      }
    });
    monter(p);
    let t = 0;
    TXT.forEach((x, n) => {
      if (p >= x[0]) t = n;
    });
    if (t !== tk) {
      tk = t;
      $('m1').textContent = TXT[t][1];
      $('m2').textContent = TXT[t][2];
    }
    const cible = i === 2 ? 1 - e : i === 1 ? doux(clamp((entre - 0.45) / 0.55)) : 0;
    eteindre(calm ? cible : lerp(Math.max(0, nuit), cible, 1 - Math.exp(-dt * 5)));
    const f = p > 0.93 ? 1 : 0,
      vac = calm ? 1 : 0.9 + 0.1 * Math.sin(tt * 23) * Math.sin(tt * 9.7);
    chaud += (1 - chaud) * (1 - Math.exp(-dt * 1.6));
    if (!calm) fmat.uniforms.t.value = tt;
    fmat.uniforms.f.value = f * (0.55 + 0.45 * nuit);
    flamme.scale.set(1 + 0.25 * (chaud - 1), chaud, 1);
    flamme.position.y = 1.23 + 0.415 * chaud;
    flamme.quaternion.copy(cam.quaternion);
    halo.quaternion.copy(cam.quaternion);
    halo.material.opacity = f * nuit * 0.42 * vac;
    feu.intensity = f * nuit * 5.5 * vac * chaud;
    etin.material.opacity = f * nuit * 0.9;
    if (nuit > 0.05 && !calm) {
      etV.forEach((q, n) => {
        q.u += dt * q.v * 0.55 * chaud;
        if (q.u > 1) {
          q.u = 0;
          q.a = Math.random() * 6.28;
        }
        const s = q.r * q.u + 0.02;
        etP[n * 3] = -4.4 + Math.cos(q.a + q.u * 2.5) * s;
        etP[n * 3 + 1] = 1.4 + q.u * 1.6;
        etP[n * 3 + 2] = Zb + 0.1 + Math.sin(q.a + q.u * 2.5) * s;
      });
      etg.attributes.position.needsUpdate = true;
    }
    if (i === 3 || (i === 2 && entre > 0.2) || i === 5) {
      ouvert = i === 3 ? clamp((loc - 0.12) / 0.4) : i === 5 ? 1 : 0;
      const o = doux(ouvert);
      C.ext.visible = o < 1;
      C.cut.visible = o > 0;
      C.ext.position.set(-1.6 * o, 0.9 * o, 3.2 * o);
      C.ext.rotation.set(0, -1.3 * o, 0);
      C.ext.traverse((m) => {
        if (estVolume(m)) m.material.opacity = 1 - doux(clamp((o - 0.35) / 0.6));
      });
      if (!dep) tourneC *= Math.exp(-dt * 0.7);
      pivot.rotation.y = tourneC + (1 - o) * 0.35;
      if (!calm) C.tick(dt, bpm, ouvert > 0.5);
      if (bpm > regle + 0.5) {
        bpm = Math.max(regle, bpm - dt * 5);
        majB();
      }
    }
    if ((i === 4 || i === 5 || (i === 3 && entre > 0)) && !calm) K.tick(dt);
    fum.forEach((m) => {
      m.material.opacity = 0;
      if (!K.cuit || calm) return;
      const q = m.userData;
      q.u = (q.u + dt * 0.28) % 1;
      m.position.set(4.4 + Math.sin(q.u * 9 + m.id) * 0.05 * q.u * 3, 1.05 + q.u * 0.9, Zb + 0.29);
      m.scale.setScalar(0.6 + q.u * 2.6);
      m.material.opacity = 0.32 * (1 - q.u) * Math.min(1, q.u * 8);
    });
    R.render(S, cam);
    etiqueter();
  };
  let der = performance.now();
  const boucle = (t: number) => {
    requestAnimationFrame(boucle);
    if (document.hidden) return;
    const brut = (t - der) / 1000,
      dt = Math.max(0, Math.min(0.05, brut));
    der = t;
    image(dt, t / 1000);
    // appareil lent : on baisse la finesse plutôt que la fluidité
    if (sur && brut < 0.5) {
      lent = lerp(lent, brut, 0.06);
      if (++vu > 50 && lent > 0.036 && dpr > 0.7) {
        dpr = Math.max(0.7, dpr * 0.78);
        R.setPixelRatio(dpr);
        R.setSize(W, H, false);
        vu = 0;
      }
    }
  };
  taille();
  saler(0);
  chaud = 1;
  majK();
  majB();
  $('attente').remove();
  image(0.016, 0);
  requestAnimationFrame(boucle);
  cv.addEventListener('webglcontextlost', fige);
}
