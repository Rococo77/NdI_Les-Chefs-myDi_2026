// Fonction /api/mnemo : validations, clé absente, appel OpenRouter simulé (aucun appel réseau réel).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import handler, { SYSTEME, modeles, gratuit } from '../api/mnemo.mjs'

function appeler (body, { methode = 'POST', ip = '1.2.3.4' } = {}) {
  const res = { code: 0, corps: null, entetes: {} }
  res.setHeader = (k, v) => { res.entetes[k] = v }
  res.status = code => { res.code = code; return res }
  res.json = corps => { res.corps = corps; return res }
  return handler({ method: methode, body, headers: { 'x-forwarded-for': ip } }, res).then(() => res)
}

test('mnemo : méthode, clé absente, question invalide', async () => {
  assert.equal((await appeler({}, { methode: 'GET' })).code, 405)
  delete process.env.OPENROUTER_API_KEY
  assert.equal((await appeler({ question: 'Bonjour' })).code, 503)
  process.env.OPENROUTER_API_KEY = 'cle-de-test'
  assert.equal((await appeler({ question: '   ' })).code, 400)
  assert.equal((await appeler({ question: 'x'.repeat(301) })).code, 400)
})

test('mnemo : relaie la réponse du modèle, sans cache, avec le catalogue en contexte', async () => {
  process.env.OPENROUTER_API_KEY = 'cle-de-test'
  let envoye
  globalThis.fetch = async (url, options) => {
    envoye = { url, options, corps: JSON.parse(options.body) }
    return { ok: true, json: async () => ({ choices: [{ message: { content: ' La salle Espace est au sud de l’atrium. ' } }] }) }
  }
  const res = await appeler({ question: 'Où est la salle Espace ?', page: 'Accueil (/)' }, { ip: '5.6.7.8' })
  assert.equal(res.code, 200)
  assert.equal(res.corps.reponse, 'La salle Espace est au sud de l’atrium.')
  assert.equal(res.entetes['Cache-Control'], 'no-store')
  assert.equal(envoye.options.headers.Authorization, 'Bearer cle-de-test')
  assert.match(envoye.corps.messages[1].content, /Où est la salle Espace/)
  assert.match(SYSTEME, /Le village lunaire/)
  assert.doesNotMatch(SYSTEME, /2054|2077|archives 1969/, 'les failles ne sont jamais données au modèle')
})

test('mnemo : panne du modèle et limite de questions', async () => {
  process.env.OPENROUTER_API_KEY = 'cle-de-test'
  globalThis.fetch = async () => ({ ok: false, json: async () => ({}) })
  assert.equal((await appeler({ question: 'Bonjour' }, { ip: '9.9.9.9' })).code, 502)
  globalThis.fetch = async () => { throw new Error('délai') }
  assert.equal((await appeler({ question: 'Bonjour' }, { ip: '9.9.9.8' })).code, 504)
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'Oui.' } }] }) })
  const codes = []
  for (let k = 0; k < 9; k++) codes.push((await appeler({ question: 'Encore ?' }, { ip: '7.7.7.7' })).code)
  assert.deepEqual([codes[7], codes[8]], [200, 429])
})

test('mnemo : seulement des modèles gratuits, même si un modèle payant est configuré', () => {
  assert.deepEqual(modeles(undefined), ['google/gemma-4-31b-it:free', 'openrouter/free'])
  assert.deepEqual(modeles('nvidia/nemotron-3.5-lightning:free'), ['nvidia/nemotron-3.5-lightning:free', 'openrouter/free'])
  assert.deepEqual(modeles('openai/gpt-5'), ['google/gemma-4-31b-it:free', 'openrouter/free'])
  assert.ok(modeles().every(gratuit))
})

test('mnemo : un modèle muet ou en panne passe la main au routeur gratuit', async () => {
  process.env.OPENROUTER_API_KEY = 'cle-de-test'
  const essais = []
  globalThis.fetch = async (url, options) => {
    const { model, reasoning } = JSON.parse(options.body)
    essais.push(model)
    assert.deepEqual(reasoning, { enabled: false })
    const content = model === 'openrouter/free' ? '**Me voici.**' : ''
    return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) }
  }
  const res = await appeler({ question: 'Bonjour' }, { ip: '4.4.4.4' })
  assert.equal(res.corps.reponse, 'Me voici.')
  assert.deepEqual(essais, ['google/gemma-4-31b-it:free', 'openrouter/free'])
})
