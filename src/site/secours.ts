// Image de remplacement quand la 3D n'est pas disponible

const IMAGE: Record<string, string> = {
  reactions: 'reaction',
  coeur: 'coeur',
  circuit: 'circuit',
  microscope: 'microscope',
};
const sansModele = (c: HTMLElement) => {
  c.outerHTML = `<img src="img/${IMAGE[c.dataset.modele!]}.webp" alt="">`;
};

export { sansModele };
