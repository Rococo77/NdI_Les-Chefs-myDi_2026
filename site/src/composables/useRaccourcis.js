import { useStoredGlobal } from './useStored.js'

// Raccourcis à une touche (WCAG 2.1.4 / RGAA) : désactivables par l'utilisateur, réglage partagé par tout le site.
let actifs
export function useRaccourcis () {
  actifs ??= useStoredGlobal('raccourcis.actifs', true)
  return actifs
}

/** Vrai si l'événement doit être ignoré par un raccourci à une touche. */
export function horsRaccourci (e) {
  return !useRaccourcis().value || e.ctrlKey || e.metaKey || e.altKey ||
    !!e.target.closest('input, textarea, select, [contenteditable]')
}
