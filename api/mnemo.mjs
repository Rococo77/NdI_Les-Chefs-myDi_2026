// Fonction Vercel : Mnémo répond aux questions libres du visiteur grâce à un modèle de langage (OpenRouter).
// La clé reste côté serveur (variable d'environnement OPENROUTER_API_KEY) : le navigateur ne la voit jamais.
// Aucune donnée conservée : la question part chez OpenRouter, la réponse revient, rien n'est journalisé ici.
import { SALLES } from '../site/src/data/salles.js'

const API = 'https://openrouter.ai/api/v1/chat/completions'
// Uniquement des modèles gratuits : un modèle précis, puis le routeur gratuit d'OpenRouter s'il est indisponible.
const MODELE_PAR_DEFAUT = 'google/gemma-4-31b-it:free'
const SECOURS_GRATUIT = 'openrouter/free'
export const gratuit = id => id === SECOURS_GRATUIT || /:free$/.test(id)
export function modeles (choisi = process.env.OPENROUTER_MODEL) {
  // Un modèle payant configuré par erreur est ignoré : rien ne doit être facturé.
  return [gratuit(choisi ?? '') ? choisi : MODELE_PAR_DEFAUT, SECOURS_GRATUIT]
}
const QUESTION_MAX = 300
const DELAI_MS = 12000
const ECHECS = {
  panne: { code: 502, erreur: 'Les archives ne répondent pas pour le moment.' },
  vide: { code: 502, erreur: 'Les archives ont répondu sans rien dire.' },
  delai: { code: 504, erreur: 'Les archives mettent trop de temps à répondre.' }
}

// Le catalogue réel du musée, pour que Mnémo parle de ce qui est exposé et n'invente pas d'œuvres.
const CATALOGUE = SALLES.map(s => `- ${s.nom} : ${s.oeuvres.map(o => `${o.annee} « ${o.titre} »${o.futur ? ' (souvenir du futur, fiction)' : ''}`).join(' ; ')}`).join('\n')

export const SYSTEME = `Tu es Mnémo, petit robot conservateur du « Musée des réussites de l'Humanité ».
Le visiteur revient d'un voyage en 2046 et ses souvenirs du futur s'effacent ; le musée l'aide à les transmettre.
Les œuvres 2006-2026 sont des faits réels ; celles de 2027-2046 sont des souvenirs du futur imaginés.

Règles :
- Réponds en français, en deux ou trois phrases courtes, avec un ton chaleureux et précis de conservateur.
- Texte brut uniquement : ni Markdown, ni astérisques, ni listes, ni titres (la réponse s'affiche telle quelle).
- Parle du musée et de ses œuvres. Pour une question hors sujet, réponds en une phrase puis ramène vers le musée.
- N'invente ni œuvre, ni salle, ni chiffre. Si tu ne sais pas, dis-le.
- Le musée cache des « failles de mémoire » (incohérences volontaires). Ne les révèle jamais : invite à observer,
  comparer les dates, compter, revenir sur ses pas, ou à demander un indice dans le carnet d'enquête de l'accueil.
- Les énigmes de la vitrine verrouillée : donne une piste de méthode, jamais la solution.
- Ne demande jamais d'informations personnelles.

Pages : accueil (carnet d'enquête), salles (/salles/sante, planete, numerique, espace), musée en 3D (/immersion),
collection (/collection), visite guidée (/visite), laboratoire Gardien-Air (/labo), mentions (/mentions).
Raccourcis : « ? » aide, « m » réduit Mnémo, « n » et « p » changent de salle ; en 3D, flèches ou Z Q S D.

Salles et œuvres :
${CATALOGUE}`

// ponytail: limite par instance, en mémoire ; un vrai quota partagé (KV) si le trafic l'exige.
const fenetre = new Map()
function tropDeQuestions (ip, maintenant = Date.now()) {
  const recentes = (fenetre.get(ip) ?? []).filter(t => maintenant - t < 60000)
  recentes.push(maintenant)
  fenetre.set(ip, recentes)
  return recentes.length > 8
}

export default async function handler (req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'Méthode non autorisée.' })
  const cle = process.env.OPENROUTER_API_KEY
  if (!cle) return res.status(503).json({ erreur: 'Mnémo n’est pas relié aux archives sur ce serveur.' })

  const { question, page } = req.body ?? {}
  if (typeof question !== 'string' || !question.trim() || question.length > QUESTION_MAX) {
    return res.status(400).json({ erreur: `Pose une question de 1 à ${QUESTION_MAX} caractères.` })
  }
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || 'inconnue'
  if (tropDeQuestions(ip)) return res.status(429).json({ erreur: 'Trop de questions d’un coup. Laisse-moi une minute.' })

  const messages = [
    { role: 'system', content: SYSTEME },
    { role: 'user', content: `Page actuelle : ${String(page ?? 'inconnue').slice(0, 120)}\nQuestion : ${question.trim()}` }
  ]
  // Les modèles gratuits sont parfois lents ou muets : on essaie le suivant (lui aussi gratuit) avant d'abandonner.
  let echec = ECHECS.panne
  for (const model of modeles()) {
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json', 'X-Title': 'Musee des reussites de l Humanite' },
        // Pas de raisonnement caché : il consommerait le budget de jetons et laisserait la réponse vide.
        body: JSON.stringify({ model, messages, max_tokens: 500, temperature: 0.5, reasoning: { enabled: false } }),
        signal: AbortSignal.timeout(DELAI_MS)
      })
      if (!r.ok) { echec = ECHECS.panne; continue }
      const reponse = (await r.json()).choices?.[0]?.message?.content?.trim()
      // Filet de sécurité si le modèle glisse quand même du Markdown : la bulle affiche du texte brut.
      if (reponse) return res.status(200).json({ reponse: reponse.replace(/\*\*|__|`|^#+\s*/gm, '').slice(0, 900) })
      echec = ECHECS.vide
    } catch {
      echec = ECHECS.delai
    }
  }
  return res.status(echec.code).json({ erreur: echec.erreur })
}
