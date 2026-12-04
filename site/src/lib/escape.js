// Simulation pédagogique d'un débordement de tampon (verrou « Pwn ») :
// char nom[8]; char role[8] = "visiteur"; strcpy(nom, saisie);  — aucune vérification de longueur.
export const TAILLE = 8
export const FIN = '␀'

export function copierBadge (saisie) {
  const octets = [...String(saisie)]
  const memoire = [...Array(TAILLE).fill(''), ...'visiteur']
  // strcpy écrit la saisie puis un octet de fin : saisie.length + 1 octets au total.
  const ecrits = [...octets, FIN]
  const plantage = ecrits.length > memoire.length
  ecrits.slice(0, memoire.length).forEach((c, i) => { memoire[i] = c })
  const cases = memoire.map((c, i) => ({ c, zone: i < TAILLE ? 'nom' : 'role', ecrite: i < ecrits.length }))
  const zoneRole = memoire.slice(TAILLE)
  const fin = zoneRole.indexOf(FIN)
  const role = (fin === -1 ? zoneRole : zoneRole.slice(0, fin)).join('')
  return { cases, role, plantage, debordement: octets.length >= TAILLE }
}
