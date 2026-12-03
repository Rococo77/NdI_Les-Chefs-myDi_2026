<script setup>
import { reactive, computed } from 'vue'
import { ENIGMES, JOURNAL } from '../data/escape.js'
import { empreinte } from '../lib/hash.js'
import { useStored } from '../composables/useStored.js'
import { signaler } from '../composables/useMascotte.js'

const resolues = useStored('escape.resolues', [])
const saisies = reactive(Object.fromEntries(ENIGMES.map(e => [e.id, ''])))
const retours = reactive({})
const erreurs = reactive({})

const courante = computed(() => ENIGMES.find(e => !resolues.value.includes(e.id)))
const terminee = computed(() => !courante.value)

function verifier (e) {
  if (empreinte(saisies[e.id]) === e.empreinte) {
    resolues.value = [...resolues.value, e.id]
    retours[e.id] = { ok: true, texte: 'Bonne réponse, verrou suivant déverrouillé.' }
    signaler('succes', terminee.value
      ? 'Vitrine ouverte ! Le Grand Patch est sauvé. Bravo, agent·e du futur.'
      : `Bien joué : « ${e.titre} » est résolue.`, 1)
    return
  }
  erreurs[e.id] = (erreurs[e.id] || 0) + 1
  retours[e.id] = { ok: false, texte: 'Ce n’est pas ça. Réessaie.' }
  // Aide réellement utile : après deux erreurs, Mnémo donne l'indice.
  if (erreurs[e.id] >= 2) signaler('aide', `Indice : ${e.indice}`, 1)
}

function recommencer () {
  resolues.value = []
  for (const e of ENIGMES) { saisies[e.id] = ''; delete retours[e.id]; erreurs[e.id] = 0 }
}
</script>

<template>
  <section id="escape" class="panneau" aria-labelledby="escape-titre">
    <h2 id="escape-titre">Cyber Escape Challenge : ouvrir la vitrine du Grand Patch</h2>
    <p>
      La vitrine qui expose le correctif de 2034 s’est verrouillée toute seule. Trois verrous, trois énigmes.
      Progression : <strong>{{ resolues.length }} / {{ ENIGMES.length }}</strong>
    </p>
    <!-- Énigme Web : l'attribut ci-dessous est l'indice à trouver avec l'inspecteur du navigateur. -->
    <p class="plaque" data-indice="mnemosyne">Cartel de la vitrine : « Le Grand Patch, 2034. Ne pas toucher. »</p>

    <template v-for="e in ENIGMES" :key="e.id">
      <form v-if="resolues.includes(e.id) || courante === e" class="enigme" @submit.prevent="verifier(e)">
        <p class="cartel">{{ e.categorie }}</p>
        <h3>{{ e.titre }} <span v-if="resolues.includes(e.id)" class="ok">✓ résolue</span></h3>
        <p>{{ e.consigne }}</p>
        <pre v-if="e.id === 'forensics'">{{ JOURNAL }}</pre>
        <template v-if="!resolues.includes(e.id)">
          <label :for="`rep-${e.id}`">Ta réponse (obligatoire)</label>
          <div class="row">
            <input :id="`rep-${e.id}`" v-model="saisies[e.id]" type="text" autocomplete="off" required :aria-describedby="`ret-${e.id}`">
            <button type="submit">Valider</button>
          </div>
        </template>
        <p :id="`ret-${e.id}`" role="status" :class="retours[e.id]?.ok ? 'ok' : 'warn'">{{ retours[e.id]?.texte }}</p>
      </form>
    </template>

    <div v-if="terminee" class="row">
      <p class="ok">Vitrine ouverte : le correctif original est de nouveau exposé.</p>
      <button type="button" class="secondary" @click="recommencer">Rejouer</button>
    </div>
  </section>
</template>
