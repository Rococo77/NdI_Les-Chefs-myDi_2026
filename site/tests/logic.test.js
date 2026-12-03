import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MESURES, etatInitial, pas, declencherPic, depasse } from '../src/lib/sim.js'
import { placesAffichees, placesCorrigees, doublons } from '../src/lib/detective.js'
import { empreinte } from '../src/lib/hash.js'
import { RESERVATIONS, CAPACITE } from '../src/data/visite.js'
import { ENIGMES } from '../src/data/escape.js'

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
