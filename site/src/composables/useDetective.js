import { computed } from 'vue'
import { CAPACITE, RESERVATIONS } from '../data/visite.js'
import { placesRestantes, corrigesAcceptes } from '../lib/detective.js'
import { useStoredGlobal } from './useStored.js'

// Un seul journal pour tout le site : l'accueil et la page de visite affichent le même chiffre.
let journal
export function useDetective () {
  journal ??= useStoredGlobal('detective.journal', [])
  const acceptes = computed(() => corrigesAcceptes(journal.value))
  const affichees = computed(() => placesRestantes(CAPACITE, RESERVATIONS, acceptes.value))
  return { journal, acceptes, affichees }
}
