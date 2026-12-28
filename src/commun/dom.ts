// Raccourcis vers la page
/** L'élément qui porte cet identifiant. Il existe dans le HTML : sinon, c'est une erreur du code. */
const $ = <E extends Element = HTMLElement>(i: string): E => document.getElementById(i) as unknown as E;
/** Un champ de formulaire. */
const champ = (i: string) => $<HTMLInputElement>(i);
/** L'élément le plus proche de la cible d'un clic. */
const vers = <E extends Element = HTMLElement>(e: Event, s: string): E | null =>
  e.target instanceof Element ? e.target.closest<E>(s) : null;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

export { $, calm, champ, vers };
