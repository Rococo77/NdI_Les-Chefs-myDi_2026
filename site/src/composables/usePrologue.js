import { ref } from 'vue'
import { useStoredGlobal } from './useStored.js'

// Le prologue s'ouvre à la première visite de l'accueil, puis à la demande (« Revivre le voyage »).
const ouvert = ref(false)
let vu

export function usePrologue () {
  vu ??= useStoredGlobal('prologue.vu', false)
  return { vu, ouvert, rejouer: () => { ouvert.value = true } }
}
