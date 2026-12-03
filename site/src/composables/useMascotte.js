import { shallowRef } from 'vue'

// Canal unique entre les pages et la mascotte Mnémo.
// priorite : 1 = utile (aide, erreur, alerte) · 2 = contexte · 3 = bavardage.
const dernier = shallowRef(null)
let compteur = 0

export function signaler (type, message, priorite = 2) {
  dernier.value = { id: ++compteur, type, message, priorite }
}

export function useMascotteEvenements () {
  return dernier
}
