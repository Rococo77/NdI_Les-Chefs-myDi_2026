// Le boîtier Gardien-Air complet : trois mesures, radio, batterie, régulation automatique et trame émise.
// Pur et immuable (le hasard est injecté) : partagé par le laboratoire et les salles du musée en 3D.
import { MESURES, etatInitial, pas, declencherPic, niveau } from './sim.js'

export const PAS_H = 1 / 6 // une trame = 10 min simulées
export const HISTORIQUE = 40

export function nouveauGardien ({ id = 'GA-0001', emplacement = '', decalage = 0, batterie = 0.94 } = {}) {
  return {
    id, emplacement, decalage, batterie,
    seq: 0, rssi: -68, regulation: false,
    mesures: Object.fromEntries(Object.entries(MESURES).map(([k, cfg]) => [k, {
      etat: etatInitial(), valeur: cfg.base, niveau: 'ok', historique: []
    }]))
  }
}

/**
 * Une mesure (une trame). `t` : heure simulée. Renvoie le nouveau boîtier et les mesures qui viennent
 * d'entrer en alerte (`alertes`) ou d'en sortir (`retours`).
 */
export function mesurer (g, t, rand = Math.random) {
  const alertes = []
  const retours = []
  const mesures = {}
  for (const [k, cfg] of Object.entries(MESURES)) {
    const m = g.mesures[k]
    const r = pas(cfg, m.etat, t + g.decalage, rand, g.regulation)
    const n = niveau(cfg, r.valeur, m.niveau === 'alerte')
    if (n === 'alerte' && m.niveau !== 'alerte') alertes.push(k)
    if (n !== 'alerte' && m.niveau === 'alerte') retours.push(k)
    mesures[k] = { etat: r.etat, valeur: r.valeur, niveau: n, historique: [...m.historique, { t, v: r.valeur }].slice(-HISTORIQUE) }
  }
  // Action automatique : volets fermés et climatisation tant qu'une mesure est en alerte.
  const regulation = Object.values(mesures).some(m => m.niveau === 'alerte')
  // Radio bruitée autour de −68 dBm ; chaque émission coûte un peu de batterie, plus quand les volets bougent.
  const rssi = Math.round(-68 + (rand() - 0.5) * 6)
  const batterie = Math.max(0, g.batterie - (regulation ? 0.00008 : 0.00002))
  return { gardien: { ...g, seq: g.seq + 1, rssi, batterie, regulation, mesures }, alertes, retours }
}

/** Bouton « Simuler un dépassement » : pic sur une mesure, franchi dès la trame suivante. */
export function forcerPic (g, cle) {
  const m = g.mesures[cle]
  return { ...g, mesures: { ...g.mesures, [cle]: { ...m, etat: declencherPic(MESURES[cle], m.etat) } } }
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
