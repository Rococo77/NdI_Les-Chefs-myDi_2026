<script setup>
import { ref, computed } from 'vue'
import { CAPACITE, CRENEAU, RESERVATIONS } from '../data/visite.js'
import { placesAffichees, placesCorrigees, doublons } from '../lib/detective.js'
import { useStored } from '../composables/useStored.js'
import { signaler } from '../composables/useMascotte.js'

const initial = placesAffichees(CAPACITE, RESERVATIONS)
const corrige = placesCorrigees(CAPACITE, RESERVATIONS)
const enDouble = doublons(RESERVATIONS)
const billetsDoubles = new Set(enDouble.map(r => r.billet))

const enquete = ref(false)
const rejoue = ref(false)
const motif = ref('')
const erreurMotif = ref('')
const journal = useStored('detective.journal', [])

const derniere = computed(() => journal.value.at(-1))
const affichees = computed(() => (derniere.value?.decision === 'acceptée' ? corrige : initial))

function rejouer () {
  rejoue.value = true
  signaler('anomalie', `Anomalie : le billet ${enDouble[0].billet} est compté deux fois.`, 2)
}

function decider (decision) {
  if (!motif.value.trim()) { erreurMotif.value = 'Indique un motif pour garder une trace de ta décision.'; return }
  erreurMotif.value = ''
  journal.value = [...journal.value, {
    date: new Date().toLocaleString('fr-FR'),
    decision,
    motif: motif.value.trim(),
    avant: initial,
    apres: decision === 'acceptée' ? corrige : initial
  }]
  motif.value = ''
}
</script>

<template>
  <h1>Visite guidée : de 2006 à 2046 en 45 minutes</h1>
  <p class="lead">{{ CRENEAU }}, départ hall d’entrée. Capacité : {{ CAPACITE }} personnes.</p>

  <section class="panneau" aria-labelledby="places-titre">
    <h2 id="places-titre">Places restantes : <span aria-live="polite">{{ affichees }}</span></h2>
    <p v-if="derniere" class="cartel">Dernière décision : correction {{ derniere.decision }} le {{ derniere.date }}.</p>
    <button v-if="!enquete" type="button" @click="enquete = true">Vérifier ce chiffre</button>
  </section>

  <template v-if="enquete">
    <section class="panneau" aria-labelledby="regle-titre">
      <h2 id="regle-titre">1. D’où vient ce chiffre ?</h2>
      <p>Règle de calcul : <code>places restantes = capacité − nombre de réservations</code>.</p>
      <p>{{ CAPACITE }} − {{ RESERVATIONS.length }} lignes de réservation = <strong>{{ initial }}</strong>.</p>
      <details>
        <summary>Voir les données sources ({{ RESERVATIONS.length }} lignes)</summary>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Réservations, défilable">
          <table>
            <caption class="visually-hidden">Réservations de la visite de 15 h</caption>
            <thead><tr><th scope="col">Billet</th><th scope="col">Nom</th><th scope="col">Heure de réservation</th></tr></thead>
            <tbody>
              <tr v-for="(r, i) in RESERVATIONS" :key="i" :class="{ doublon: rejoue && billetsDoubles.has(r.billet) }">
                <td>{{ r.billet }}<span v-if="rejoue && billetsDoubles.has(r.billet)"> (doublon)</span></td>
                <td>{{ r.nom }}</td>
                <td>{{ r.heure }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </section>

    <section class="panneau" aria-labelledby="controle-titre">
      <h2 id="controle-titre">2. Rejouer le contrôle de cohérence</h2>
      <p>Contrôle : un même numéro de billet ne doit compter qu’une seule fois.</p>
      <button v-if="!rejoue" type="button" @click="rejouer">Rejouer le contrôle</button>
      <div v-else role="status">
        <p class="warn">{{ enDouble.length }} doublon détecté : billet {{ enDouble[0].billet }} ({{ enDouble[0].nom }}), saisi deux fois à {{ enDouble[0].heure }}.</p>
        <table>
          <caption class="visually-hidden">Comparaison avant et après correction</caption>
          <thead><tr><th scope="col">Résultat</th><th scope="col">Réservations comptées</th><th scope="col">Places restantes</th></tr></thead>
          <tbody>
            <tr><th scope="row">Résultat initial</th><td>{{ RESERVATIONS.length }}</td><td>{{ initial }}</td></tr>
            <tr><th scope="row">Estimé après correction</th><td>{{ RESERVATIONS.length - enDouble.length }}</td><td>{{ corrige }}</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="rejoue" class="panneau" aria-labelledby="decision-titre">
      <h2 id="decision-titre">3. Ta décision</h2>
      <label for="motif">Motif (obligatoire)</label>
      <textarea id="motif" v-model="motif" rows="2" :aria-describedby="erreurMotif ? 'motif-erreur' : undefined" />
      <p v-if="erreurMotif" id="motif-erreur" class="warn" role="alert">{{ erreurMotif }}</p>
      <div class="row">
        <button type="button" @click="decider('acceptée')">Accepter la correction ({{ corrige }} places)</button>
        <button type="button" class="secondary" @click="decider('laissée à vérifier')">Laisser l’anomalie à vérifier</button>
      </div>
    </section>

    <section v-if="journal.length" class="panneau" aria-labelledby="journal-titre">
      <h2 id="journal-titre">Journal des décisions</h2>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Journal des décisions, défilable">
        <table>
          <caption class="visually-hidden">Décisions prises sur le contrôle des places</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Décision</th><th scope="col">Avant → après</th><th scope="col">Motif</th></tr></thead>
          <tbody>
            <tr v-for="(j, i) in journal" :key="i">
              <td>{{ j.date }}</td><td>{{ j.decision }}</td><td>{{ j.avant }} → {{ j.apres }}</td><td>{{ j.motif }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </template>
</template>
