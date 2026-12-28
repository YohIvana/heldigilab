// Écrans dessinés sur un canevas, et nombres à la française
import * as T from 'three';

export type Peintre = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export interface Ecran {
  m: T.MeshBasicMaterial;
  d: () => void;
}
/** Une matière dessinée sur canevas, et d() pour la redessiner. */
const ecran = (w: number, h: number, f: Peintre): Ecran => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const ctx = c.getContext('2d')!;
  const d = () => {
    f(ctx, w, h);
    t.needsUpdate = true;
  };
  d();
  return { m: new T.MeshBasicMaterial({ map: t }), d };
};
const n1 = (x: number, d = 2) =>
  x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

export { ecran, n1 };
