import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MESURES, etatInitial, pas, declencherPic, depasse } from '../src/lib/sim.js'
import { placesAffichees, placesCorrigees, doublons } from '../src/lib/detective.js'
import { empreinte } from '../src/lib/hash.js'
import { RESERVATIONS, CAPACITE } from '../src/data/visite.js'
import { ENIGMES } from '../src/data/escape.js'
import { ANOMALIES, FRAGMENTS, INDICES, PLAQUES_3D, examiner, phrase, plaqueDe, prochainIndice } from '../src/lib/enquete.js'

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

test('data detective : 12 affichées, 14 sûres après correction, 15 au plus, journal rejouable', async () => {
  const { classer, placesRestantes, corrigesAcceptes } = await import('../src/lib/detective.js')
  assert.deepEqual(classer(RESERVATIONS).filter(t => t !== 'ok').sort(), ['annulee', 'doublon', 'manquant'])
  assert.equal(placesRestantes(CAPACITE, RESERVATIONS, ['doublon', 'annulee', 'manquant']), 15)
  // La dernière décision par anomalie l'emporte ; les entrées sans contrôle (ancien format) visent le doublon.
  assert.deepEqual(corrigesAcceptes([
    { decision: 'acceptée' },
    { controle: 'annulee', decision: 'acceptée' },
    { controle: 'annulee', decision: 'laissée à vérifier' }
  ]), ['doublon'])
  assert.equal(placesAffichees(CAPACITE, RESERVATIONS), 12)
  assert.equal(placesCorrigees(CAPACITE, RESERVATIONS), 14)
  assert.equal(doublons(RESERVATIONS).length, 1)
})

test('escape : les réponses attendues correspondent aux empreintes', () => {
  const reponses = { forensics: ' 203.0.113.42 ', web: 'Mnémosyne', crypto: 'corriger', reverse: 'PATCH' }
  for (const e of ENIGMES) {
    assert.equal(e.indices.length, 3, `${e.id} : trois indices progressifs`)
    if (e.id !== 'pwn') assert.equal(empreinte(reponses[e.id]), e.empreinte, e.id)
  }
  // Les données affichées mènent bien aux réponses : Base64 + César, OU exclusif.
  const cesar = s => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + 23) % 26 + 65))
  assert.equal(cesar(atob('RlJVVUxKSFU=')).toLowerCase(), 'corriger')
  assert.equal(String.fromCharCode(...[119, 102, 115, 100, 111].map(n => n ^ 7)), 'patch')
})

test('escape : débordement de tampon du lecteur de badge', async () => {
  const { copierBadge } = await import('../src/lib/escape.js')
  assert.equal(copierBadge('Ada').role, 'visiteur')
  assert.equal(copierBadge('AAAAAAAA').role, '', 'l’octet de fin efface le rôle')
  assert.deepEqual(copierBadge('AAAAAAAAadmin'), { ...copierBadge('AAAAAAAAadmin'), role: 'admin', plantage: false })
  assert.equal(copierBadge('AAAAAAAAadministr').plantage, true, 'au-delà du rôle : plantage')
})

test('collection : filtres texte (sans accents), salle et période', async () => {
  const { filtrer, oeuvreDuJour } = await import('../src/lib/collection.js')
  const { OEUVRES } = await import('../src/data/salles.js')
  assert.equal(OEUVRES.length, 32)
  assert.equal(new Set(OEUVRES.map(o => o.id)).size, 32, 'identifiants uniques (ancres)')
  assert.deepEqual(filtrer(OEUVRES, { texte: 'MARS' }).map(o => o.id), ['curiosity', 'mars'])
  assert.deepEqual(filtrer(OEUVRES, { texte: 'energie' }).map(o => o.id), ['solaire', 'fusion'])
  assert.equal(filtrer(OEUVRES, { salle: 'espace' }).length, 8)
  assert.equal(filtrer(OEUVRES, { periode: 'futur' }).length, 8)
  assert.equal(filtrer(OEUVRES, { periode: 'passe' }).length, 24)
  assert.equal(filtrer(OEUVRES, { texte: '2015', periode: 'passe' }).length, 4)
  assert.equal(filtrer(OEUVRES, { texte: 'zzz' }).length, 0)
  // Exposition du jour : stable dans la journée, change le lendemain.
  const a = oeuvreDuJour(OEUVRES, new Date(2026, 11, 3, 8))
  assert.equal(oeuvreDuJour(OEUVRES, new Date(2026, 11, 3, 23)), a)
  assert.notEqual(oeuvreDuJour(OEUVRES, new Date(2026, 11, 4, 8)), a)
})

test('enquête : seules les vraies failles comptent, la faille 3D seulement en 3D', async () => {
  const { OEUVRES } = await import('../src/data/salles.js')
  assert.equal(Object.keys(ANOMALIES).length, 8)
  for (const id of ['arn', 'webb', 'mars', 'horloge', 'salle0', 'fantome']) assert.equal(examiner(id, []), 'trouvee')
  assert.equal(examiner('smartphone', []), 'rien')
  assert.equal(examiner('smartphone', [], '3d'), 'trouvee')
  assert.equal(examiner('crispr', []), 'rien')
  assert.equal(examiner('lune', []), 'rien')
  assert.equal(examiner('lune', [], '3d'), 'trouvee')
  assert.equal(examiner('arn', ['arn']), 'deja')
  // La faille 3D existe bien : la plaque 3D diffère du cartel.
  const lune = OEUVRES.find(o => o.id === 'lune')
  assert.notEqual(String(lune.annee), PLAQUES_3D.lune)
  // Chaque faille a son indice ; le prochain indice saute les failles déjà trouvées.
  assert.deepEqual(Object.keys(INDICES).sort(), Object.keys(ANOMALIES).sort())
  assert.equal(prochainIndice([]), 'salle0')
  assert.equal(prochainIndice(['salle0', 'arn']), 'mars')
  assert.equal(prochainIndice(Object.keys(ANOMALIES)), null)
  // Restauration : la plaque fausse est corrigée une fois la faille consignée, les autres ne bougent pas.
  const arn = OEUVRES.find(o => o.id === 'arn')
  assert.match(plaqueDe(arn, []).texte, /2031/)
  assert.deepEqual([/2020/.test(plaqueDe(arn, ['arn']).texte), plaqueDe(arn, ['arn']).restauree], [true, true])
  assert.equal(plaqueDe(OEUVRES.find(o => o.id === 'crispr'), ['arn']), null)
  // Fragments : un mot par faille, la phrase complète quand tout est trouvé.
  assert.deepEqual(Object.keys(FRAGMENTS).sort(), Object.keys(ANOMALIES).sort())
  assert.deepEqual(phrase(['arn']), [null, 'mémoire', null, null, null, null, null, null])
  assert.equal(phrase(Object.keys(ANOMALIES)).join(' '), 'Une mémoire vérifiée est une mémoire qui dure.')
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

test('gardien : scénarios, panne de climatisation et escalade, flotte', async () => {
  const { nouveauGardien, mesurer, jouerScenario, flotte, SCENARIOS, ESCALADE } = await import('../src/lib/gardien.js')
  const { SALLES } = await import('../src/data/salles.js')
  // Durée d'alerte (en trames) et escalade après un scénario.
  const jouer = cle => {
    const rand = lcg(5)
    let g = jouerScenario(nouveauGardien(), cle)
    let duree = 0
    let escalade = false
    for (let i = 0; i < 60; i++) {
      const r = mesurer(g, 12 + i / 6, rand)
      g = r.gardien
      if (g.regulation) duree++
      escalade ||= r.escalade
    }
    return { duree, escalade, g }
  }
  for (const cle of Object.keys(SCENARIOS)) assert.ok(jouer(cle).duree > 0, `${cle} : aucune alerte`)
  const groupe = jouer('groupe')
  const panne = jouer('panne')
  assert.ok(!groupe.escalade && groupe.duree < ESCALADE, 'la régulation règle seule une visite de groupe')
  assert.ok(panne.escalade && panne.duree > groupe.duree, 'la panne fait durer l’alerte et prévient l’astreinte')
  assert.ok(!panne.g.regulation && panne.g.panne === 0, 'retour à la normale après la panne')
  const f = flotte(SALLES)
  assert.deepEqual(f.map(g => g.id), ['GA-0107', 'GA-0207', 'GA-0307', 'GA-0407'])
  assert.equal(f[2].salle, 'numerique')
})
