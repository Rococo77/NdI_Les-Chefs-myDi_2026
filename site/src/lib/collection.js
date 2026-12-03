// Catalogue : recherche sans accents ni casse, filtres salle et période, exposition du jour.
export const normaliser = texte => texte.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function filtrer (oeuvres, { texte = '', salle = '', periode = '' } = {}) {
  const q = normaliser(texte)
  return oeuvres.filter(o =>
    (!salle || o.salle.id === salle) &&
    (!periode || (periode === 'futur') === Boolean(o.futur)) &&
    (!q || normaliser(`${o.annee} ${o.titre} ${o.lieu} ${o.texte}`).includes(q)))
}

/** Une œuvre différente chaque jour (date locale), la même pour toute la journée. */
export function oeuvreDuJour (oeuvres, date) {
  const jour = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)
  return oeuvres[jour % oeuvres.length]
}
