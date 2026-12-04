// Le boîtier Gardien-Air complet : trois mesures, radio, batterie, régulation automatique et trame émise.
// Pur et immuable (le hasard est injecté) : partagé par le laboratoire et les salles du musée en 3D.
import { MESURES, etatInitial, pas, declencherPic, niveau } from './sim.js'

export const PAS_H = 1 / 6 // une trame = 10 min simulées
export const HISTORIQUE = 40
export const ESCALADE = 6 // trames en alerte d'affilée (1 h simulée) avant de prévenir l'astreinte
export const DUREE_PANNE = 12 // une panne de climatisation dure 2 h simulées

// Scénarios réalistes. `pics` : force du pic par mesure (1 = « Simuler un dépassement »).
export const SCENARIOS = {
  groupe: { label: 'Visite de groupe', effet: '30 visiteurs devant la vitrine : l’humidité et la chaleur montent.', pics: { humidite: 1, temperature: 0.6 } },
  soleil: { label: 'Plein soleil', effet: 'Le soleil traverse la verrière : la lumière et la chaleur montent.', pics: { lumiere: 1, temperature: 0.5 } },
  porte: { label: 'Vitrine ouverte', effet: 'Un régisseur ouvre la vitrine : l’air de la salle entre.', pics: { humidite: 0.8, temperature: 0.4, lumiere: 0.3 } },
  panne: { label: 'Panne de climatisation', effet: 'La climatisation s’arrête : les volets ne suffisent plus, l’astreinte est prévenue.', pics: { humidite: 1 }, panne: true }
}

/** Les boîtiers du musée : un par salle, dans la vitrine 7 (celui de la salle 3 est GA-0307). */
export const flotte = salles => salles.map((s, r) => nouveauGardien({ id: `GA-0${r + 1}07`, salle: s.id, emplacement: `${s.nom}, vitrine 7`, decalage: r * 1.7 }))

export function nouveauGardien ({ id = 'GA-0001', salle = '', emplacement = '', decalage = 0, batterie = 0.94 } = {}) {
  return {
    id, salle, emplacement, decalage, batterie,
    seq: 0, rssi: -68, regulation: false, panne: 0, dureeAlerte: 0,
    mesures: Object.fromEntries(Object.entries(MESURES).map(([k, cfg]) => [k, {
      etat: etatInitial(), valeur: cfg.base, niveau: 'ok', historique: []
    }]))
  }
}

/**
 * Une mesure (une trame). `t` : heure simulée. Renvoie le nouveau boîtier et les mesures qui viennent
 * d'entrer en alerte (`alertes`) ou d'en sortir (`retours`), et `escalade` quand l'alerte dure depuis ESCALADE trames.
 */
export function mesurer (g, t, rand = Math.random) {
  const alertes = []
  const retours = []
  const mesures = {}
  for (const [k, cfg] of Object.entries(MESURES)) {
    const m = g.mesures[k]
    // Climatisation en panne : la régulation n'agit plus et la salle continue de réchauffer et d'humidifier la vitrine.
    const apport = g.panne && k !== 'lumiere' ? (cfg.seuil - cfg.base + cfg.amplitude) * 0.2 : 0
    const r = pas(cfg, { ...m.etat, pic: m.etat.pic + apport }, t + g.decalage, rand, g.regulation && !g.panne)
    const n = niveau(cfg, r.valeur, m.niveau === 'alerte')
    if (n === 'alerte' && m.niveau !== 'alerte') alertes.push(k)
    if (n !== 'alerte' && m.niveau === 'alerte') retours.push(k)
    mesures[k] = { etat: r.etat, valeur: r.valeur, niveau: n, historique: [...m.historique, { t, v: r.valeur }].slice(-HISTORIQUE) }
  }
  // Action automatique : volets fermés et climatisation tant qu'une mesure est en alerte.
  const regulation = Object.values(mesures).some(m => m.niveau === 'alerte')
  const dureeAlerte = regulation ? g.dureeAlerte + 1 : 0
  // Radio bruitée autour de −68 dBm ; chaque émission coûte un peu de batterie, plus quand les volets bougent.
  const rssi = Math.round(-68 + (rand() - 0.5) * 6)
  const batterie = Math.max(0, g.batterie - (regulation ? 0.00008 : 0.00002))
  const panne = Math.max(0, g.panne - 1)
  return { gardien: { ...g, seq: g.seq + 1, rssi, batterie, regulation, panne, dureeAlerte, mesures }, alertes, retours, escalade: dureeAlerte === ESCALADE }
}

/** Bouton « Simuler un dépassement » : pic sur une mesure, franchi dès la trame suivante. */
export function forcerPic (g, cle, force = 1) {
  const m = g.mesures[cle]
  const etat = declencherPic(MESURES[cle], m.etat)
  return { ...g, mesures: { ...g.mesures, [cle]: { ...m, etat: { ...etat, pic: Math.max(m.etat.pic, etat.pic * force) } } } }
}

/** Joue un scénario de SCENARIOS : ses pics, et la panne de climatisation s'il y a lieu. */
export function jouerScenario (g, cle) {
  const sc = SCENARIOS[cle]
  const avecPics = Object.entries(sc.pics).reduce((acc, [k, f]) => forcerPic(acc, k, f), g)
  return sc.panne ? { ...avecPics, panne: DUREE_PANNE } : avecPics
}

/** Niveau le plus grave du boîtier. */
export function niveauGlobal (g) {
  const n = Object.values(g.mesures).map(m => m.niveau)
  return n.includes('alerte') ? 'alerte' : n.includes('vigilance') ? 'vigilance' : 'ok'
}

/** Heure simulée (en heures, éventuellement > 24) au format HH:MM. */
export function heureSimulee (t) {
  const min = Math.round((((t % 24) + 24) % 24) * 60) % 1440
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

/** La trame que le boîtier enverrait (charge utile MQTT / LoRaWAN décodée). */
export function trame (g, t) {
  return {
    appareil: g.id,
    seq: g.seq,
    heure: heureSimulee(t),
    mesures: Object.fromEntries(Object.entries(g.mesures).map(([k, m]) => [k, m.valeur])),
    etat: niveauGlobal(g),
    regulation: g.regulation,
    climatisation: g.panne ? 'panne' : g.regulation ? 'marche' : 'arret',
    batterie_pct: Math.round(g.batterie * 100),
    rssi_dbm: g.rssi
  }
}

/** Historique exportable (séparateur « ; », virgule décimale : s'ouvre tel quel dans un tableur français). */
export function versCsv (g) {
  const cles = Object.keys(MESURES)
  const entete = ['heure_simulee', ...cles.map(k => `${k}_${MESURES[k].unite.replace('°', 'deg_').replace('%', 'pct')}`)].join(';')
  const lignes = g.mesures[cles[0]].historique.map((h, i) =>
    [heureSimulee(h.t), ...cles.map(k => String(g.mesures[k].historique[i].v).replace('.', ','))].join(';'))
  return [entete, ...lignes].join('\n') + '\n'
}
