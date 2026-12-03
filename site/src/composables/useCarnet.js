import { computed } from 'vue'
import { useStoredGlobal } from './useStored.js'
import { OEUVRES } from '../data/salles.js'

// « Vos souvenirs du futur s'effacent » : le visiteur sauve ceux qu'il a lus. Mémorisé dans le navigateur.
export const SOUVENIRS = OEUVRES.filter(o => o.futur)
let sauves

export function useCarnet () {
  sauves ??= useStoredGlobal('carnet.souvenirs', [])
  const estSauve = id => sauves.value.includes(id)
  return {
    estSauve,
    basculer: id => { sauves.value = estSauve(id) ? sauves.value.filter(x => x !== id) : [...sauves.value, id] },
    nombre: computed(() => SOUVENIRS.filter(o => estSauve(o.id)).length),
    total: SOUVENIRS.length
  }
}
