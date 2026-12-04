<script setup>
import { reactive, computed } from 'vue'
import { ENIGMES, JOURNAL, PROGRAMME } from '../data/escape.js'
import { PICTOS } from '../data/pictos.js'
import { empreinte } from '../lib/hash.js'
import { copierBadge, FIN } from '../lib/escape.js'
import { useStored } from '../composables/useStored.js'
import { signaler } from '../composables/useMascotte.js'

const resolues = useStored('escape.resolues', [])
const indicesVus = useStored('escape.indices', {})
const saisies = reactive(Object.fromEntries(ENIGMES.map(e => [e.id, ''])))
const retours = reactive({})
const erreurs = reactive({})

const courante = computed(() => ENIGMES.find(e => !resolues.value.includes(e.id)))
const terminee = computed(() => !courante.value)
const totalIndices = computed(() => Object.values(indicesVus.value).reduce((a, b) => a + b, 0))
const badge = computed(() => copierBadge(saisies.pwn))

const vus = e => indicesVus.value[e.id] ?? 0

function indice (e) {
  const n = vus(e)
  if (n >= e.indices.length) return
  indicesVus.value = { ...indicesVus.value, [e.id]: n + 1 }
  signaler('indice', `Indice ${n + 1} / ${e.indices.length} : ${e.indices[n]}`, 1)
}

function juste (e) {
  if (e.id === 'pwn') return badge.value.role === 'admin' && !badge.value.plantage
  return empreinte(saisies[e.id]) === e.empreinte
}

function refus (e) {
  if (e.id !== 'pwn') return 'Ce n’est pas ça. Réessaie.'
  if (badge.value.plantage) return 'Erreur de segmentation : tu as écrit au-delà du rôle, le lecteur a planté.'
  return `Accès refusé : ton rôle est « ${badge.value.role || 'vide'} ».`
}

function verifier (e) {
  if (juste(e)) {
    resolues.value = [...resolues.value, e.id]
    retours[e.id] = { ok: true, texte: 'Verrou ouvert.' }
    signaler('succes', terminee.value
      ? 'Vitrine ouverte ! Le Grand Patch est sauvé. Ton rapport d’incident est prêt.'
      : `Verrou « ${e.categorie} » ouvert. Plus que ${ENIGMES.length - resolues.value.length}.`, 1)
    return
  }
  erreurs[e.id] = (erreurs[e.id] || 0) + 1
  retours[e.id] = { ok: false, texte: refus(e) }
  // Aide réellement utile : toutes les deux erreurs, Mnémo donne l'indice suivant.
  if (erreurs[e.id] % 2 === 0) indice(e)
}

function recommencer () {
  resolues.value = []
  indicesVus.value = {}
  for (const e of ENIGMES) { saisies[e.id] = ''; delete retours[e.id]; erreurs[e.id] = 0 }
}
</script>

<template>
  <section id="escape" class="panneau escape" aria-labelledby="escape-titre">
    <h2 id="escape-titre">Cyber Escape Challenge : ouvrir la vitrine du Grand Patch</h2>
    <p>
      Nuit du 3 au 4 décembre 2034 : un intrus a pénétré le serveur du musée et verrouillé la vitrine qui expose le correctif
      mondial. Remonte sa piste, un verrou par technique de cybersécurité.
    </p>

    <!-- Vitrine : décor, l'avancement est donné en texte juste en dessous. -->
    <svg class="vitrine-escape" :class="{ ouverte: terminee }" viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <rect class="socle" x="40" y="118" width="240" height="14" rx="2" />
      <rect class="caisson" x="60" y="18" width="200" height="100" rx="3" />
      <g class="relique" transform="translate(128 36)"><path :d="PICTOS.patch" /></g>
      <rect class="vitre" x="62" y="20" width="196" height="96" rx="2" />
      <g v-for="(e, i) in ENIGMES" :key="e.id" class="cadenas" :class="{ libre: resolues.includes(e.id) }" :transform="`translate(${84 + i * 38} 128)`">
        <path class="anse" d="M-6 0v-7a6 6 0 0 1 12 0v7" />
        <rect x="-9" y="0" width="18" height="14" rx="2" />
      </g>
    </svg>
    <p>Verrous ouverts : <strong>{{ resolues.length }} / {{ ENIGMES.length }}</strong></p>

    <!-- Énigme Web : l'attribut ci-dessous est l'indice à trouver avec l'inspecteur du navigateur. -->
    <p class="plaque" data-indice="mnemosyne">Cartel de la vitrine : « Le Grand Patch, 2034. Ne pas toucher. »</p>

    <template v-for="(e, i) in ENIGMES" :key="e.id">
      <form v-if="resolues.includes(e.id) || courante === e" class="enigme" @submit.prevent="verifier(e)">
        <p class="cartel">Verrou {{ i + 1 }} sur {{ ENIGMES.length }} : {{ e.categorie }}</p>
        <h3>{{ e.titre }} <span v-if="resolues.includes(e.id)" class="ok">✓ ouvert</span></h3>

        <template v-if="!resolues.includes(e.id)">
          <p>{{ e.consigne }}</p>
          <pre v-if="e.id === 'forensics'">{{ JOURNAL }}</pre>
          <pre v-if="e.id === 'reverse'"><code>{{ PROGRAMME }}</code></pre>

          <label :for="`rep-${e.id}`">{{ e.id === 'pwn' ? 'Nom à copier sur le badge' : 'Ta réponse' }} (obligatoire)</label>
          <div class="row">
            <input
              :id="`rep-${e.id}`" v-model="saisies[e.id]" type="text" autocomplete="off" spellcheck="false" required
              :maxlength="e.id === 'pwn' ? 24 : 80" :aria-describedby="`ret-${e.id}`"
            >
            <button type="submit">{{ e.id === 'pwn' ? 'Badger' : 'Valider' }}</button>
          </div>

          <figure v-if="e.id === 'pwn'" class="tampon">
            <div class="cases" aria-hidden="true">
              <span v-for="(c, k) in badge.cases" :key="k" :class="[c.zone, { ecrite: c.ecrite, fin: c.c === FIN }]">{{ c.c || '·' }}</span>
              <span class="hors" :class="{ ecrite: badge.plantage }">!</span>
            </div>
            <figcaption>
              Mémoire du lecteur : 8 cases <span class="leg-nom">nom</span>, puis 8 cases <span class="leg-role">rôle</span>.
              Rôle lu actuellement : <strong>{{ badge.plantage ? 'plantage' : (badge.role || 'vide') }}</strong>.
            </figcaption>
          </figure>

          <ol v-if="vus(e)" class="indices">
            <li v-for="n in vus(e)" :key="n">{{ e.indices[n - 1] }}</li>
          </ol>
          <button v-if="vus(e) < e.indices.length" type="button" class="secondary" @click="indice(e)">
            Demander un indice ({{ vus(e) }} / {{ e.indices.length }})
          </button>
        </template>
        <p :id="`ret-${e.id}`" role="status" :class="retours[e.id]?.ok ? 'ok' : 'warn'">{{ retours[e.id]?.texte }}</p>
      </form>
    </template>

    <div v-if="terminee" class="rapport">
      <h3>Rapport d’incident</h3>
      <p class="ok">Vitrine ouverte : le correctif original est de nouveau exposé.</p>
      <p>
        Mission accomplie avec {{ totalIndices }} indice{{ totalIndices > 1 ? 's' : '' }}.
        Ce qu’il aurait fallu pour empêcher l’intrusion :
      </p>
      <ul>
        <li v-for="e in ENIGMES" :key="e.id"><strong>{{ e.categorie }}</strong> : {{ e.lecon }}</li>
      </ul>
      <details>
        <summary>Et ce jeu, il est sûr ?</summary>
        <p>
          Non, et c’est voulu : tout se passe dans ton navigateur. Les réponses n’y sont qu’en empreinte, mais un curieux
          peut lire le code et forcer chaque verrou. C’est exactement la leçon du verrou 4.
        </p>
      </details>
      <button type="button" class="secondary" @click="recommencer">Rejouer</button>
    </div>
  </section>
</template>
