// Bug dans la matrice : les failles de mémoire cachées dans le musée.
// Le visiteur signale ce qui cloche ; on lui dit seulement s'il a vu juste, jamais où chercher.
export const ANOMALIES = {
  arn: 'Vaccins à ARN : 2020 sur le cartel, « première injection humaine : 2031 » sur la plaque.',
  webb: 'James Webb : le texte annonce 18 segments, la gravure n’en montre que 17.',
  mars: 'Premiers pas sur Mars : photographie créditée « archives 1969 », l’année de la Lune.',
  lune: 'Village lunaire : en 3D, la plaque dit 2054, le cartel 2045.',
  horloge: 'Pied de page : l’année du musée recule pendant la visite.',
  salle0: 'Plan du musée : « 4 salles » annoncées, une cinquième « oubliée » apparaît.',
  smartphone: 'Smartphone tactile, en 3D : la plaque passe de 2007 à 2077 chaque fois qu’on détourne le regard.',
  fantome: 'Collection : le compteur annonce 32 œuvres, la liste en montre 33 ; la dernière est le musée lui-même.'
}

// Indices de Mnémo, du plus simple au plus caché : ils disent où regarder, jamais quoi trouver.
export const INDICES = {
  salle0: 'Sur l’accueil, compte les salles du plan, puis relis le texte qui les annonce.',
  arn: 'Salle Vivant & Santé : une même fiche donne deux dates à un seul souvenir.',
  mars: 'Salle Espace : un crédit photo semble venir d’une autre époque.',
  webb: 'Salle Espace : un texte promet un nombre, son image en montre un autre. Compte.',
  horloge: 'Reste un moment sur n’importe quelle page, et garde un œil sur le pied de page.',
  fantome: 'Collection complète : compte les cartes, puis relis le compteur.',
  lune: 'Dans le musée en 3D, compare la plaque d’une œuvre de la salle Espace avec son cartel.',
  smartphone: 'En 3D, salle Numérique : détourne le regard d’une plaque, puis reviens-y.'
}

/** Prochain indice : la première faille pas encore trouvée, dans l'ordre des indices. */
export const prochainIndice = trouvees => Object.keys(INDICES).find(id => !trouvees.includes(id)) ?? null

// Failles visibles seulement dans le musée en 3D : plaque fausse, ou plaque qui change hors du regard.
export const PLAQUES_3D = { lune: '2054' }
export const PLAQUES_INSTABLES = { smartphone: ['2007', '2077'] }
const SEULEMENT_3D = new Set([...Object.keys(PLAQUES_3D), ...Object.keys(PLAQUES_INSTABLES)])

/** 'trouvee' | 'deja' | 'rien' */
export function examiner (id, trouvees, contexte = 'site') {
  if (!(id in ANOMALIES) || (SEULEMENT_3D.has(id) && contexte !== '3d')) return 'rien'
  return trouvees.includes(id) ? 'deja' : 'trouvee'
}

// Restauration : une faille consignée est réparée là où elle apparaissait. Le visiteur voit l'effet de son enquête.
const PLAQUES_RESTAUREES = {
  arn: 'Première injection humaine : 16 mars 2020, Seattle.',
  mars: 'Photographie de l’atterrissage, crédit : mission Arcadia, 2039.'
}
/** Plaque à afficher sous une œuvre : { texte, restauree } ou null. */
export function plaqueDe (o, trouvees) {
  if (trouvees.includes(o.id) && PLAQUES_RESTAUREES[o.id]) return { texte: PLAQUES_RESTAUREES[o.id], restauree: true }
  return o.plaque ? { texte: o.plaque, restauree: false } : null
}

// Fragments : chaque faille rend un mot. Les huit ensemble forment la leçon du voyage.
export const FRAGMENTS = {
  salle0: 'Une', arn: 'mémoire', mars: 'vérifiée', webb: 'est', horloge: 'une', fantome: 'mémoire', lune: 'qui', smartphone: 'dure.'
}
/** Phrase en cours : un mot par faille, dans l'ordre ; null tant que la faille n'est pas trouvée. */
export const phrase = trouvees => Object.keys(INDICES).map(id => (trouvees.includes(id) ? FRAGMENTS[id] : null))
