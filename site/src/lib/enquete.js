// Bug dans la matrice : les failles de mémoire cachées dans le musée.
// Le visiteur signale ce qui cloche ; on lui dit seulement s'il a vu juste, jamais où chercher.
export const ANOMALIES = {
  arn: 'Vaccins à ARN : 2020 sur le cartel, « première injection humaine : 2031 » sur la plaque.',
  webb: 'James Webb : le texte annonce 18 segments, la gravure n’en montre que 17.',
  mars: 'Premiers pas sur Mars : photographie créditée « archives 1969 », l’année de la Lune.',
  lune: 'Village lunaire : en 3D, la plaque dit 2054, le cartel 2045.',
  horloge: 'Pied de page : l’année du musée recule pendant la visite.',
  salle0: 'Plan du musée : « 4 salles » annoncées, une cinquième « oubliée » apparaît.'
}

// Failles visibles seulement dans le musée en 3D.
export const PLAQUES_3D = { lune: '2054' }
const SEULEMENT_3D = new Set(Object.keys(PLAQUES_3D))

/** 'trouvee' | 'deja' | 'rien' */
export function examiner (id, trouvees, contexte = 'site') {
  if (!(id in ANOMALIES) || (SEULEMENT_3D.has(id) && contexte !== '3d')) return 'rien'
  return trouvees.includes(id) ? 'deja' : 'trouvee'
}
