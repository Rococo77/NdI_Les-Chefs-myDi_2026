import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MESURES, etatInitial, pas, declencherPic, depasse } from '../src/lib/sim.js'
import { placesAffichees, placesCorrigees, doublons } from '../src/lib/detective.js'
import { empreinte } from '../src/lib/hash.js'
import { RESERVATIONS, CAPACITE } from '../src/data/visite.js'
import { ENIGMES } from '../src/data/escape.js'
import { ANOMALIES, PLAQUES_3D, examiner } from '../src/lib/enquete.js'

// Générateur déterministe pour des tests reproductibles.
function lcg (seed = 42) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32
}

test('simulation : valeurs crédibles, sous le seuil sans pic, variation progressive', () => {
  for (const cfg of Object.values(MESURES)) {
    const rand = lcg()
    let etat = etatInitial()
    let prec = null
    for (let t = 0; t < 48; t += 0.1) {
      const r = pas(cfg, etat, t, rand)
      etat = r.etat
      assert.ok(!depasse(cfg, r.valeur), `${cfg.label} dépasse sans pic : ${r.valeur}`)
      if (prec !== null) assert.ok(Math.abs(r.valeur - prec) < cfg.amplitude, 'saut trop brutal')
      prec = r.valeur
    }
  }
})

test('simulation : « Simuler un dépassement » franchit le seuil puis revient', () => {
  for (const cfg of Object.values(MESURES)) {
    const rand = lcg(7)
    let etat = declencherPic(cfg, etatInitial())
    let r = pas(cfg, etat, 12, rand)
    assert.ok(depasse(cfg, r.valeur), `${cfg.label} : pic non détecté`)
    for (let i = 0; i < 60; i++) { r = pas(cfg, r.etat, 12, rand) }
    assert.ok(!depasse(cfg, r.valeur), `${cfg.label} : pas de retour à la normale`)
  }
})

test('data detective : 12 affichées, 13 après correction, 1 doublon', () => {
  assert.equal(placesAffichees(CAPACITE, RESERVATIONS), 12)
  assert.equal(placesCorrigees(CAPACITE, RESERVATIONS), 13)
  assert.equal(doublons(RESERVATIONS).length, 1)
})

test('escape : les réponses attendues correspondent aux empreintes', () => {
  const reponses = ['corriger', 'Mnémosyne', ' 203.0.113.42 ']
  ENIGMES.forEach((e, i) => assert.equal(empreinte(reponses[i]), e.empreinte))
})

test('collection : filtres texte (sans accents), salle et période', async () => {
  const { filtrer, oeuvreDuJour } = await import('../src/lib/collection.js')
  const { OEUVRES } = await import('../src/data/salles.js')
  assert.equal(OEUVRES.length, 20)
  assert.equal(new Set(OEUVRES.map(o => o.id)).size, 20, 'identifiants uniques (ancres)')
  assert.deepEqual(filtrer(OEUVRES, { texte: 'MARS' }).map(o => o.id), ['curiosity', 'mars'])
  assert.deepEqual(filtrer(OEUVRES, { texte: 'energie' }).map(o => o.id), ['solaire', 'fusion'])
  assert.equal(filtrer(OEUVRES, { salle: 'espace' }).length, 5)
  assert.equal(filtrer(OEUVRES, { periode: 'futur' }).length, 8)
  assert.equal(filtrer(OEUVRES, { periode: 'passe' }).length, 12)
  assert.equal(filtrer(OEUVRES, { texte: '2015', periode: 'passe' }).length, 3)
  assert.equal(filtrer(OEUVRES, { texte: 'zzz' }).length, 0)
  // Exposition du jour : stable dans la journée, change le lendemain.
  const a = oeuvreDuJour(OEUVRES, new Date(2026, 11, 3, 8))
  assert.equal(oeuvreDuJour(OEUVRES, new Date(2026, 11, 3, 23)), a)
  assert.notEqual(oeuvreDuJour(OEUVRES, new Date(2026, 11, 4, 8)), a)
})

test('enquête : seules les vraies failles comptent, la faille 3D seulement en 3D', async () => {
  const { OEUVRES } = await import('../src/data/salles.js')
  assert.equal(Object.keys(ANOMALIES).length, 6)
  for (const id of ['arn', 'webb', 'mars', 'horloge', 'salle0']) assert.equal(examiner(id, []), 'trouvee')
  assert.equal(examiner('crispr', []), 'rien')
  assert.equal(examiner('lune', []), 'rien')
  assert.equal(examiner('lune', [], '3d'), 'trouvee')
  assert.equal(examiner('arn', ['arn']), 'deja')
  // La faille 3D existe bien : la plaque 3D diffère du cartel.
  const lune = OEUVRES.find(o => o.id === 'lune')
  assert.notEqual(String(lune.annee), PLAQUES_3D.lune)
})

test('gardien : niveaux vigilance / alerte, hystérésis sans clignotement', async () => {
  const { niveau } = await import('../src/lib/sim.js')
  const h = MESURES.humidite
  assert.equal(niveau(h, 50), 'ok')
  assert.equal(niveau(h, 58), 'vigilance')
  assert.equal(niveau(h, 61), 'alerte')
  // Juste sous le seuil : l'alerte en cours tient, une nouvelle ne se déclenche pas.
  assert.equal(niveau(h, 59, true), 'alerte')
  assert.equal(niveau(h, 59, false), 'vigilance')
  assert.equal(niveau(h, 56, true), 'ok')
})

test('gardien : la régulation automatique ramène la mesure plus vite', () => {
  for (const cfg of Object.values(MESURES)) {
    const duree = regulation => {
      const rand = lcg(3)
      let etat = declencherPic(cfg, etatInitial())
      for (let i = 1; i < 100; i++) {
        const r = pas(cfg, etat, 12, rand, regulation)
        etat = r.etat
        if (!depasse(cfg, r.valeur)) return i
      }
      return Infinity
    }
    assert.ok(duree(true) < duree(false), `${cfg.label} : la régulation n'accélère pas le retour`)
  }
})

test('gardien : dépassement simulé, régulation, trame et export CSV', async () => {
  const { nouveauGardien, mesurer, forcerPic, trame, versCsv, heureSimulee, niveauGlobal } = await import('../src/lib/gardien.js')
  const rand = lcg(11)
  let g = nouveauGardien({ id: 'GA-TEST' })
  let r = mesurer(g, 12, rand)
  assert.equal(r.alertes.length, 0)
  assert.equal(r.gardien.regulation, false)
  r = mesurer(forcerPic(r.gardien, 'temperature'), 12.2, rand)
  assert.deepEqual(r.alertes, ['temperature'], 'alerte dès la trame suivante')
  assert.equal(r.gardien.regulation, true, 'volets et climatisation activés')
  assert.equal(niveauGlobal(r.gardien), 'alerte')
  g = r.gardien
  let retour = false
  for (let i = 0; i < 40 && !retour; i++) { r = mesurer(g, 12.4 + i / 6, rand); g = r.gardien; retour = r.retours.includes('temperature') }
  assert.ok(retour && !g.regulation, 'retour à la normale et régulation coupée')
  const tr = trame(g, 12.5)
  assert.equal(tr.appareil, 'GA-TEST')
  assert.equal(tr.seq, g.seq)
  assert.ok(tr.rssi_dbm <= -65 && tr.rssi_dbm >= -71)
  assert.ok(tr.batterie_pct > 90 && tr.batterie_pct <= 94)
  assert.equal(heureSimulee(25.5), '01:30')
  const csv = versCsv(g).trim().split('\n')
  assert.equal(csv[0], 'heure_simulee;temperature_deg_C;humidite_pct;lumiere_lux')
  assert.equal(csv.length, g.mesures.temperature.historique.length + 1)
  assert.match(csv[1], /^\d\d:\d\d;\d+(,\d)?;\d+;\d+$/)
})
