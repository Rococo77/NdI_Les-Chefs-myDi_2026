import { effectScope, ref, watch } from 'vue'

/** ref synchronisée avec localStorage (JSON). Tolère un stockage indisponible ou corrompu. */
export function useStored (cle, defaut) {
  let initial = defaut
  try {
    const brut = localStorage.getItem(cle)
    if (brut !== null) initial = JSON.parse(brut)
  } catch { /* stockage bloqué ou valeur invalide : on garde la valeur par défaut */ }
  const etat = ref(initial)
  watch(etat, v => {
    try { localStorage.setItem(cle, JSON.stringify(v)) } catch { /* quota / mode privé */ }
  }, { deep: true })
  return etat
}

/** Réglage partagé par tout le site : sa sauvegarde ne doit pas s'arrêter quand la page qui l'a créé disparaît. */
export function useStoredGlobal (cle, defaut) {
  return effectScope(true).run(() => useStored(cle, defaut))
}
