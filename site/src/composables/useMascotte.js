import { shallowRef } from 'vue'

// Canal unique entre les pages et la mascotte Mnémo.
// priorite : 1 = utile (aide, erreur, alerte) · 2 = contexte · 3 = bavardage.
// action (facultative) : { libelle, faire } — un bouton dans la bulle qui fait le geste à la place du visiteur.
const dernier = shallowRef(null)
let compteur = 0

export function signaler (type, message, priorite = 2, action = null) {
  dernier.value = { id: ++compteur, type, message, priorite, action }
}

/** Humeur affichée sur le visage de Mnémo selon le type de message. */
export function humeurDe (type) {
  if (['alerte', 'anomalie', 'erreur'].includes(type)) return 'inquiet'
  if (['succes', 'enquete', 'souvenir', 'contribution', 'retour'].includes(type)) return 'joie'
  if (['aide', 'indice', 'reglage', 'guide'].includes(type)) return 'pense'
  return 'calme'
}

export function useMascotteEvenements () {
  return dernier
}
