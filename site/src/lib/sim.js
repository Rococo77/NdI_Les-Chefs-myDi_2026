// Simulation du capteur « Gardien-Air » (jumeau numérique).
// Valeur = base + cycle journalier + dérive lente (marche aléatoire bornée) + bruit + pic éventuel.
// Fonctions pures : le hasard est injecté (rand) pour pouvoir tester.

// vigilance : on prévient avant le seuil. hysteresis : l'alerte ne retombe que sous (seuil − hysteresis),
// comme un vrai thermostat, pour éviter qu'elle clignote autour du seuil.
export const MESURES = {
  temperature: { label: 'Température', unite: '°C', base: 19.5, amplitude: 1.2, bruit: 0.08, vigilance: 23, seuil: 24, hysteresis: 0.5, decimales: 1 },
  humidite: { label: 'Humidité relative', unite: '%', base: 50, amplitude: 4, bruit: 0.4, vigilance: 57, seuil: 60, hysteresis: 3, decimales: 0 },
  lumiere: { label: 'Éclairement', unite: 'lux', base: 120, amplitude: 25, bruit: 3, vigilance: 180, seuil: 200, hysteresis: 15, decimales: 0 }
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
 * @param {boolean} regulation  volets fermés et climatisation en marche : l'écart se résorbe plus vite (boucle fermée)
 * @returns {{ valeur: number, etat: object }}
 */
export function pas (cfg, etat, t, rand = Math.random, regulation = false) {
  const cycle = cfg.amplitude * Math.sin((2 * Math.PI * (t - 9)) / 24)
  // Dérive rappelée vers 0 pour rester crédible ; la régulation la rappelle plus fort.
  const derive = etat.derive * (regulation ? 0.85 : 0.95) + (rand() - 0.5) * cfg.bruit * 2
  // Le pic décroît de 15 % par pas d'inertie naturelle, de 30 % quand la régulation agit.
  const pic = etat.pic * (regulation ? 0.7 : 0.85)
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

/** 'ok' | 'vigilance' | 'alerte', avec hystérésis : une alerte en cours tient jusqu'à (seuil − hysteresis). */
export function niveau (cfg, valeur, enAlerte = false) {
  if (valeur > cfg.seuil || (enAlerte && valeur > cfg.seuil - cfg.hysteresis)) return 'alerte'
  return valeur > cfg.vigilance ? 'vigilance' : 'ok'
}

function arrondi (v, d) {
  const f = 10 ** d
  return Math.round(v * f) / f
}
