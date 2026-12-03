import { computed } from 'vue'
import { useStoredGlobal } from './useStored.js'
import { signaler } from './useMascotte.js'
import { ANOMALIES, examiner } from '../lib/enquete.js'

// Carnet d'enquête partagé par toutes les pages, mémorisé dans le navigateur.
const TOTAL = Object.keys(ANOMALIES).length
let trouvees

export function useEnquete () {
  trouvees ??= useStoredGlobal('enquete.trouvees', [])
  function signalerAnomalie (id, contexte) {
    const r = examiner(id, trouvees.value, contexte)
    if (r === 'trouvee') {
      trouvees.value = [...trouvees.value, id]
      const n = trouvees.value.length
      signaler('enquete', n === TOTAL
        ? 'Toutes les failles de ta mémoire sont consignées. Relis ton carnet d’enquête sur l’accueil.'
        : `Bien vu. Faille consignée : ${n} sur ${TOTAL}.`, 2)
    }
    return r
  }
  return { trouvees, nombre: computed(() => trouvees.value.length), total: TOTAL, signalerAnomalie }
}
