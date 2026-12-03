// Simulation du capteur « Gardien-Air » (jumeau numérique).
// Valeur = base + cycle journalier + dérive lente (marche aléatoire bornée) + bruit + pic éventuel.
// Fonctions pures : le hasard est injecté (rand) pour pouvoir tester.

export const MESURES = {
  temperature: { label: 'Température', unite: '°C', base: 19.5, amplitude: 1.2, bruit: 0.08, seuil: 24, decimales: 1 },
  humidite: { label: 'Humidité relative', unite: '%', base: 50, amplitude: 4, bruit: 0.4, seuil: 60, decimales: 0 },
  lumiere: { label: 'Éclairement', unite: 'lux', base: 120, amplitude: 25, bruit: 3, seuil: 200, decimales: 0 }
}

/** Nouvel état initial d'une mesure. */
export function etatInitial () {
  return { derive: 0, pic: 0 }
}

/**
 * Calcule la valeur suivante.
 * @param {object} cfg   entrée de MESURES
 * @param {object} etat  { derive, pic } (non muté)
 * @param {number} t     temps simulé en heures (cycle de 24 h)
 * @param {() => number} rand  générateur [0,1)
 * @returns {{ valeur: number, etat: object }}
 */
export function pas (cfg, etat, t, rand = Math.random) {
  const cycle = cfg.amplitude * Math.sin((2 * Math.PI * (t - 9)) / 24)
  // Dérive rappelée vers 0 pour rester crédible.
  const derive = etat.derive * 0.95 + (rand() - 0.5) * cfg.bruit * 2
  // Le pic décroît de 15 % par pas (retour à la normale après action automatique).
  const pic = etat.pic * 0.85
  const bruit = (rand() - 0.5) * cfg.bruit
  const valeur = cfg.base + cycle + derive + pic + bruit
  return { valeur: arrondi(valeur, cfg.decimales), etat: { derive, pic } }
}

/** Force un dépassement : le pic suffit à franchir le seuil au prochain pas. */
export function declencherPic (cfg, etat) {
  const marge = cfg.seuil - cfg.base + cfg.amplitude + cfg.bruit * 4
  return { ...etat, pic: marge * 1.6 } // assez fort pour tenir 3 mesures (6 s) au-dessus du seuil
}

export const depasse = (cfg, valeur) => valeur > cfg.seuil

function arrondi (v, d) {
  const f = 10 ** d
  return Math.round(v * f) / f
}
