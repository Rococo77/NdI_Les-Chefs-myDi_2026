// Contrôle « Data Detective » : places restantes d'une visite guidée.
// Règle : places restantes = capacité − nombre de réservations uniques (par numéro de billet).

export function placesAffichees (capacite, reservations) {
  return capacite - reservations.length
}

export function doublons (reservations) {
  const vus = new Set()
  return reservations.filter(r => {
    if (vus.has(r.billet)) return true
    vus.add(r.billet)
    return false
  })
}

export function placesCorrigees (capacite, reservations) {
  return capacite - new Set(reservations.map(r => r.billet)).size
}
