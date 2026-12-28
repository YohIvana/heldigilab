// Entrée de l'atelier : on range les ateliers dans l'ordre du menu, puis on démarre
import { demarrer } from './bureau';
import { MODES } from './etat';
import { coeur } from './coeur';
import { digestion } from './digestion';
import { labo } from './labo';
import { microscope } from './microscope';
import { molecules } from './molecules';
import { oreille } from './oreille';
import { physique } from './physique';
import { reactions } from './reactions';
import { souris } from './souris';
import { visite } from './visite';

Object.assign(MODES, {
  visite,
  labo,
  souris,
  coeur,
  oreille,
  digestion,
  reactions,
  molecules,
  physique,
  microscope,
});
demarrer();
