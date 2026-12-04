// Contrôle « Data Detective » : places restantes d'une visite guidée.
// Règle affichée : places restantes = capacité − nombre de lignes de réservation.
// Trois contrôles de cohérence repèrent les lignes qui ne devraient pas (ou pas sûrement) occuper une place.

export const CONTROLES = [
  {
    id: 'doublon',
    titre: 'Billet compté deux fois',
    regle: 'Un même numéro de billet ne compte qu’une seule fois.',
    proposition: 'Ne garder qu’une des deux lignes',
    recommande: true
  },
  {
    id: 'annulee',
    titre: 'Réservation annulée encore comptée',
    regle: 'Une réservation annulée libère sa place.',
    proposition: 'Ne plus compter la ligne annulée',
    recommande: true
  },
  {
    id: 'manquant',
    titre: 'Ligne sans numéro de billet',
    regle: 'Chaque réservation doit porter un numéro de billet.',
    proposition: 'Retirer la ligne incomplète',
    recommande: false,
    prudence: 'Une donnée manquante ne prouve pas une erreur : cette personne a peut-être bien réservé. Mieux vaut vérifier au guichet avant de libérer la place.'
  }
]

/** Type de chaque ligne, dans l'ordre : 'ok', 'doublon', 'annulee' ou 'manquant'. */
export function classer (reservations) {
  const vus = new Set()
  return reservations.map(r => {
    if (!r.billet?.trim()) return 'manquant'
    if (r.statut === 'annulée') return 'annulee'
    if (vus.has(r.billet)) return 'doublon'
    vus.add(r.billet)
    return 'ok'
  })
}

/** Places restantes en ne comptant plus les lignes des types retirés. */
export function placesRestantes (capacite, reservations, retires = []) {
  return capacite - classer(reservations).filter(t => !retires.includes(t)).length
}

export const placesAffichees = (capacite, reservations) => placesRestantes(capacite, reservations)

/** Correction recommandée : seulement les contrôles sûrs (doublon, annulation). */
export const placesCorrigees = (capacite, reservations) =>
  placesRestantes(capacite, reservations, CONTROLES.filter(c => c.recommande).map(c => c.id))

export function doublons (reservations) {
  const types = classer(reservations)
  return reservations.filter((_, i) => types[i] === 'doublon')
}

/** Contrôles dont la dernière décision du journal est « acceptée ». Le journal n'est jamais réécrit. */
export function corrigesAcceptes (journal) {
  const derniere = {}
  // Entrées d'avant les trois contrôles : elles portaient toutes sur le doublon.
  for (const j of journal) derniere[j.controle ?? 'doublon'] = j.decision
  return Object.keys(derniere).filter(id => derniere[id] === 'acceptée')
}
