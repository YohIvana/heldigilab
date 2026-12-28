// État partagé par tous les ateliers
import type * as T from 'three';
import { V3, type P3 } from '../commun/formes';

/** Partie d'un modèle que l'élève peut toucher : n nom, p cible, o étiquette, i explication. */
export interface Etiquette {
  n: string;
  p: P3;
  o: P3;
  i: string;
  full?: number;
  when?: () => boolean;
  hide?: () => boolean;
  act?: () => void;
}

/** Quiz en cours : q ordre des étiquettes, k question, ok bonnes réponses du premier coup. */
export interface Quiz {
  q: number[];
  k: number;
  ok: number;
  miss: boolean;
  lock?: boolean;
}

const PROTECTIONS = ['blouse', 'gants', 'lunettes'] as const;
export type Protection = (typeof PROTECTIONS)[number];
export type Equipement = Record<Protection, number>;

/** Un atelier : ce que le moteur attend de chaque scène 3D. */
export interface Atelier {
  /** nom, couleur du thème, couleur du texte */
  n: string;
  c: string;
  k: string;
  /** cadrage : largeur utile, angle le plus bas, ouverture de la caméra */
  ar?: number;
  pmin?: number;
  fov?: number;
  root?: T.Group;
  build(r: T.Group): void;
  panel(): string;
  labels?(): Etiquette[];
  enter?(): void;
  leave?(): void;
  /** rend vrai s'il faut redessiner */
  tick?(dt: number): boolean;
  cam?(): void;
  lock?(): boolean;
  act?: Record<string, (v: string, e: HTMLElement) => void>;
  down?(): boolean;
  move?(): void;
  up?(): void;
  tap?(): void;
  hover?(): void;
}

const store = {
  get<V>(k: string, d: V): V {
    try {
      return JSON.parse(localStorage.getItem('hdl-' + k) ?? 'null') ?? d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem('hdl-' + k, JSON.stringify(v));
    } catch {}
  },
};
const orb = { yaw: 0, pit: 0.2, dist: 8, t: V3(), min: 2, max: 20 };
const MODES: Record<string, Atelier> = {}; // rempli par main.ts, dans l'ordre du menu

interface Etat {
  mode: string;
  cur: Atelier;
  R: T.WebGLRenderer;
  S: T.Scene;
  cam: T.PerspectiveCamera;
  dirty: boolean;
  labels: Etiquette[];
  sel: number | null;
  quiz: Quiz | null;
  equip: Equipement;
}
// cur, R, S et cam sont posés par boot(), avant que les ateliers ne s'en servent
const etat = {
  mode: '',
  dirty: true,
  labels: [],
  sel: null,
  quiz: null,
  equip: store.get('equip', { blouse: 0, gants: 0, lunettes: 0 }),
} as unknown as Etat;
const VERT = { c: '#D9EFE8', k: '#10211D' },
  JAUNE = VERT,
  CLAIR = VERT;

export { CLAIR, JAUNE, MODES, PROTECTIONS, VERT, etat, orb, store };
