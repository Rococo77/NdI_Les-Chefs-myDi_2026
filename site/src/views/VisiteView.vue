<script setup>
import { ref, reactive, computed } from 'vue'
import { CAPACITE, CRENEAU, RESERVATIONS } from '../data/visite.js'
import { CONTROLES, classer, placesRestantes, placesAffichees, placesCorrigees } from '../lib/detective.js'
import { useDetective } from '../composables/useDetective.js'
import { signaler } from '../composables/useMascotte.js'

const types = classer(RESERVATIONS)
const initial = placesAffichees(CAPACITE, RESERVATIONS)
const recommande = placesCorrigees(CAPACITE, RESERVATIONS)
const maximum = placesRestantes(CAPACITE, RESERVATIONS, CONTROLES.map(c => c.id))
const lignes = id => RESERVATIONS.filter((_, i) => types[i] === id)

const { journal, acceptes, affichees } = useDetective()
const enquete = ref(false)
const rejoue = ref(false)
// Simulation : quelles corrections on essaie, sans rien décider.
const simulees = reactive(Object.fromEntries(CONTROLES.map(c => [c.id, false])))
const motifs = reactive(Object.fromEntries(CONTROLES.map(c => [c.id, ''])))
const erreurs = reactive({})

const retiresSimules = computed(() => CONTROLES.filter(c => simulees[c.id]).map(c => c.id))
const simule = computed(() => placesRestantes(CAPACITE, RESERVATIONS, retiresSimules.value))
const LIBELLES = { ok: 'réservation', doublon: 'doublon', annulee: 'annulée', manquant: 'sans billet' }

// Plan de salle : une case par place, dans l'ordre des lignes, puis les places libres.
const sieges = computed(() => {
  const retires = rejoue.value ? retiresSimules.value : []
  const occupes = RESERVATIONS.map((r, i) => ({
    type: rejoue.value ? types[i] : 'ok',
    libere: retires.includes(types[i]),
    titre: `${r.billet || 'sans billet'}, ${r.nom}`
  }))
  return [...occupes, ...Array(CAPACITE - occupes.length).fill({ type: 'libre', libere: false })]
})
const derniereDecision = id => [...journal.value].reverse().find(j => (j.controle ?? 'doublon') === id)

function rejouer () {
  rejoue.value = true
  signaler('anomalie', `${CONTROLES.length} anomalies dans les réservations : un doublon, une annulation oubliée, une ligne sans billet.`, 2)
}

function decider (c, decision) {
  if (!motifs[c.id].trim()) { erreurs[c.id] = 'Indique un motif pour garder une trace de ta décision.'; return }
  erreurs[c.id] = ''
  const avant = affichees.value
  journal.value = [...journal.value, {
    date: new Date().toLocaleString('fr-FR'),
    controle: c.id,
    decision,
    motif: motifs[c.id].trim(),
    avant,
    apres: placesRestantes(CAPACITE, RESERVATIONS, decision === 'acceptée'
      ? [...new Set([...acceptes.value, c.id])]
      : acceptes.value.filter(id => id !== c.id))
  }]
  motifs[c.id] = ''
  signaler('succes', `Décision notée au journal : ${c.titre.toLowerCase()}, correction ${decision}.`, 2)
}

const titreDe = id => CONTROLES.find(c => c.id === id)?.titre ?? id
</script>

<template>
  <h1>Visite guidée : de 2006 à 2046 en 45 minutes</h1>
  <p class="lead">{{ CRENEAU }}, départ hall d’entrée. Capacité : {{ CAPACITE }} personnes.</p>

  <section class="panneau" aria-labelledby="places-titre">
    <h2 id="places-titre">Places restantes : <span aria-live="polite">{{ affichees }}</span></h2>
    <p v-if="acceptes.length" class="cartel">
      Corrections appliquées : {{ acceptes.map(titreDe).join(', ').toLowerCase() }}. Chiffre brut : {{ initial }}.
    </p>
    <button v-if="!enquete" type="button" @click="enquete = true">Vérifier ce chiffre</button>
  </section>

  <template v-if="enquete">
    <section class="panneau" aria-labelledby="regle-titre">
      <h2 id="regle-titre">1. D’où vient ce chiffre ?</h2>
      <p>Règle de calcul : <code>places restantes = capacité − nombre de lignes de réservation</code>.</p>
      <p>{{ CAPACITE }} − {{ RESERVATIONS.length }} lignes = <strong>{{ initial }}</strong>.</p>

      <figure class="plan-salle">
        <ol
          class="sieges" role="img"
          :aria-label="`Plan de la visite : ${RESERVATIONS.length} places réservées, ${CAPACITE - RESERVATIONS.length} libres${rejoue ? `, dont ${RESERVATIONS.length - types.filter(t => t === 'ok').length} lignes suspectes` : ''}.`"
        >
          <li v-for="(s, i) in sieges" :key="i" :class="[s.type, { libere: s.libere }]" :title="s.titre" />
        </ol>
        <figcaption>
          <span class="leg ok">réservée</span>
          <template v-if="rejoue">
            <span class="leg doublon">doublon</span><span class="leg annulee">annulée</span><span class="leg manquant">sans billet</span>
            <span class="leg libere">libérée par la simulation</span>
          </template>
          <span class="leg libre">libre</span>
        </figcaption>
      </figure>

      <details>
        <summary>Voir les données sources ({{ RESERVATIONS.length }} lignes)</summary>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Réservations, défilable">
          <table>
            <caption class="visually-hidden">Réservations de la visite de 15 h</caption>
            <thead><tr><th scope="col">Billet</th><th scope="col">Nom</th><th scope="col">Heure</th><th scope="col">Statut</th><th v-if="rejoue" scope="col">Contrôle</th></tr></thead>
            <tbody>
              <tr v-for="(r, i) in RESERVATIONS" :key="i" :class="{ doublon: rejoue && types[i] !== 'ok' }">
                <td>{{ r.billet || '(vide)' }}</td>
                <td>{{ r.nom }}</td>
                <td>{{ r.heure }}</td>
                <td>{{ r.statut ?? 'confirmée' }}</td>
                <td v-if="rejoue">{{ types[i] === 'ok' ? 'conforme' : LIBELLES[types[i]] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </section>

    <section class="panneau" aria-labelledby="controle-titre">
      <h2 id="controle-titre">2. Rejouer les contrôles de cohérence</h2>
      <p>Trois règles que chaque ligne devrait respecter. Le contrôle signale les lignes qui ne les respectent pas.</p>
      <button v-if="!rejoue" type="button" @click="rejouer">Rejouer les contrôles</button>
      <template v-else>
        <div class="controles">
          <article v-for="c in CONTROLES" :key="c.id" class="controle">
            <h3>{{ c.titre }}</h3>
            <p class="cartel">Règle : {{ c.regle }}</p>
            <ul>
              <li v-for="(r, k) in lignes(c.id)" :key="k">
                Ligne {{ r.billet || 'sans billet' }}, {{ r.nom }}, {{ r.heure }}
              </li>
            </ul>
            <p>Effet de la correction : <strong>+{{ lignes(c.id).length }} place{{ lignes(c.id).length > 1 ? 's' : '' }}</strong></p>
            <p v-if="c.prudence" class="warn">{{ c.prudence }}</p>
            <label class="case"><input v-model="simulees[c.id]" type="checkbox"> Simuler : {{ c.proposition.toLowerCase() }}</label>
          </article>
        </div>

        <div class="table-scroll" role="status">
          <table>
            <caption class="visually-hidden">Comparaison des résultats</caption>
            <thead><tr><th scope="col">Résultat</th><th scope="col">Lignes comptées</th><th scope="col">Places restantes</th></tr></thead>
            <tbody>
              <tr><th scope="row">Initial (affiché au départ)</th><td>{{ RESERVATIONS.length }}</td><td>{{ initial }}</td></tr>
              <tr class="simule"><th scope="row">Avec la simulation</th><td>{{ CAPACITE - simule }}</td><td>{{ simule }}</td></tr>
              <tr><th scope="row">Correction recommandée (doublon et annulation)</th><td>{{ CAPACITE - recommande }}</td><td>{{ recommande }}</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Conclusion : il reste <strong>{{ recommande }}</strong> places sûres, et peut-être <strong>{{ maximum }}</strong> si la ligne
          sans billet se révèle être une erreur de saisie.
        </p>
      </template>
    </section>

    <section v-if="rejoue" class="panneau" aria-labelledby="decision-titre">
      <h2 id="decision-titre">3. Tes décisions</h2>
      <p>Pour chaque anomalie : appliquer la correction, ou la laisser à vérifier. Le motif est obligatoire et reste au journal.</p>
      <fieldset v-for="c in CONTROLES" :key="c.id" class="decision">
        <legend>{{ c.titre }}</legend>
        <p class="cartel">
          {{ c.recommande ? 'Correction recommandée' : 'Recommandation : laisser à vérifier' }}.
          <template v-if="derniereDecision(c.id)">Décision actuelle : correction {{ derniereDecision(c.id).decision }}.</template>
        </p>
        <label :for="`motif-${c.id}`">Motif (obligatoire)</label>
        <textarea :id="`motif-${c.id}`" v-model="motifs[c.id]" rows="2" :aria-describedby="erreurs[c.id] ? `motif-erreur-${c.id}` : undefined" />
        <p v-if="erreurs[c.id]" :id="`motif-erreur-${c.id}`" class="warn" role="alert">{{ erreurs[c.id] }}</p>
        <div class="row">
          <button type="button" @click="decider(c, 'acceptée')">Accepter : {{ c.proposition.toLowerCase() }}</button>
          <button type="button" class="secondary" @click="decider(c, 'laissée à vérifier')">Laisser à vérifier</button>
        </div>
      </fieldset>
    </section>

    <section v-if="journal.length" class="panneau" aria-labelledby="journal-titre">
      <h2 id="journal-titre">Journal des décisions</h2>
      <p class="cartel">Le journal ne s’efface pas : une nouvelle décision s’ajoute et remplace la précédente pour le chiffre affiché.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Journal des décisions, défilable">
        <table>
          <caption class="visually-hidden">Décisions prises sur le contrôle des places</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Anomalie</th><th scope="col">Décision</th><th scope="col">Avant → après</th><th scope="col">Motif</th></tr></thead>
          <tbody>
            <tr v-for="(j, i) in journal" :key="i">
              <td>{{ j.date }}</td><td>{{ titreDe(j.controle ?? 'doublon') }}</td><td>{{ j.decision }}</td><td>{{ j.avant }} → {{ j.apres }}</td><td>{{ j.motif }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </template>
</template>
