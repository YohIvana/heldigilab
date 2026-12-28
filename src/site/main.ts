// Entrée du site : les pages d'abord, la 3D ensuite pour que le texte s'affiche tout de suite
import { $ } from '../commun/dom';
import './galerie';
import './pages';

import('./scene').catch((e) => {
  console.error(e);
  document.body.classList.add('sans3d');
  const attente = document.getElementById('attente');
  if (attente) attente.textContent = "La 3D n'a pas pu se charger. Voici les images du laboratoire.";
});
import('./flacon').catch(() => ($('flacon').hidden = true));
