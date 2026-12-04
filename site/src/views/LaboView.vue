<script setup>
import { computed, ref, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { MESURES } from '../lib/sim.js'
import { PAS_H, HISTORIQUE, nouveauGardien, mesurer, forcerPic, niveauGlobal, heureSimulee, trame, versCsv } from '../lib/gardien.js'
import { signaler } from '../composables/useMascotte.js'

// Jumeau numérique du boîtier « Gardien-Air ». 1 trame = 2 s réelles = 10 min simulées.
const PAS_MS = 2000
const W = 200
const H = 48
const TOPIC = 'musee/salle-3/vitrine-07/gardien-air'
const LIBELLES = { ok: 'Normal', vigilance: 'Vigilance', alerte: 'Alerte' }

let t = new Date().getHours() + new Date().getMinutes() / 60
const heure = ref(t)
const gardien = shallowRef(nouveauGardien({ id: 'GA-0307', emplacement: 'Salle 3, vitrine 7' }))
// RGAA 13.8 : les mesures se mettent à jour seules, l'utilisateur doit pouvoir les arrêter.
const enPause = ref(false)
const journal = ref([])
const aPiquer = ref('humidite')

const fmt = (cle, v) => `${v.toLocaleString('fr-FR', { minimumFractionDigits: MESURES[cle].decimales, maximumFractionDigits: MESURES[cle].decimales })} ${MESURES[cle].unite}`
const global = computed(() => niveauGlobal(gardien.value))
const derniereTrame = computed(() => JSON.stringify(trame(gardien.value, heure.value), null, 2))
const lignesTableau = computed(() => {
  const m = gardien.value.mesures
  return m.temperature.historique.map((h, i) => ({ t: h.t, ...Object.fromEntries(Object.keys(MESURES).map(k => [k, m[k].historique[i].v])) })).slice(-10).reverse()
})

function noter (msg) {
  journal.value = [{ heure: heureSimulee(heure.value), msg }, ...journal.value].slice(0, 6)
}

function tick () {
  if (document.hidden) return
  t += PAS_H
  heure.value = t
  const r = mesurer(gardien.value, t)
  gardien.value = r.gardien
  for (const k of r.alertes) {
    const msg = `${MESURES[k].label} : ${fmt(k, r.gardien.mesures[k].valeur)} (seuil ${fmt(k, MESURES[k].seuil)}). Volets fermés, climatisation activée.`
    noter(msg)
    signaler('alerte', `Alerte conservation ! ${msg}`, 1)
  }
  for (const k of r.retours) {
    noter(`${MESURES[k].label} revenue à ${fmt(k, r.gardien.mesures[k].valeur)}.${r.gardien.regulation ? '' : ' Volets rouverts, climatisation à l’arrêt.'}`)
  }
}

function basculerPause () {
  enPause.value = !enPause.value
  clearInterval(minuteur)
  if (!enPause.value) minuteur = setInterval(tick, PAS_MS)
}

function simulerDepassement () {
  gardien.value = forcerPic(gardien.value, aPiquer.value)
  tick()
}

function telecharger () {
  const url = URL.createObjectURL(new Blob([versCsv(gardien.value)], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${gardien.value.id}-mesures.csv` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Courbe : échelle fixe (base ± marge) pour que les variations restent lisibles et le seuil visible.
function echelle (cfg) {
  const min = cfg.base - cfg.amplitude * 2
  const max = Math.max(cfg.seuil * 1.15, cfg.base + cfg.amplitude * 2)
  return v => H - ((Math.min(Math.max(v, min), max) - min) / (max - min)) * H
}
const points = (cle, m) => m.historique.map((h, i) => `${(i * W) / (HISTORIQUE - 1)},${echelle(MESURES[cle])(h.v).toFixed(1)}`).join(' ')
const y = (cle, v) => echelle(MESURES[cle])(v).toFixed(1)

let minuteur
onMounted(() => {
  for (let i = HISTORIQUE - 1; i > 0; i--) gardien.value = mesurer(gardien.value, t - i * PAS_H).gardien
  tick()
  minuteur = setInterval(tick, PAS_MS)
})
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <h1>Laboratoire de conservation</h1>
  <p>Gardien-Air surveille la vitrine 7 de la salle 3 en direct. Fais dépasser un seuil pour voir le boîtier fermer les volets et lancer la climatisation.</p>

  <div class="row">
    <label class="visually-hidden" for="pic-mesure">Mesure à faire dépasser</label>
    <select id="pic-mesure" v-model="aPiquer" class="choix-pic">
      <option v-for="(cfg, cle) in MESURES" :key="cle" :value="cle">{{ cfg.label }}</option>
    </select>
    <button type="button" @click="simulerDepassement">Simuler un dépassement</button>
    <button type="button" class="secondary" :aria-pressed="enPause" @click="basculerPause">{{ enPause ? 'Reprendre les mesures' : 'Mettre les mesures en pause' }}</button>
  </div>
  <p class="status" :class="global" role="status">
    <template v-if="gardien.regulation">Alerte : volets fermés et climatisation activés automatiquement.</template>
    <template v-else-if="global === 'vigilance'">Vigilance : une mesure approche de son seuil.</template>
    <template v-else>Conditions normales : volets ouverts, climatisation à l’arrêt.</template>
  </p>

  <div class="gauges">
    <section v-for="(m, cle) in gardien.mesures" :key="cle" class="panneau gauge" :class="m.niveau" :aria-labelledby="`g-${cle}`">
      <h2 :id="`g-${cle}`">{{ MESURES[cle].label }} <span class="niveau-badge" :class="m.niveau">{{ LIBELLES[m.niveau] }}</span></h2>
      <p class="value">{{ m.valeur.toLocaleString('fr-FR', { minimumFractionDigits: MESURES[cle].decimales, maximumFractionDigits: MESURES[cle].decimales }) }} <small>{{ MESURES[cle].unite }}</small></p>
      <p class="cartel">Vigilance {{ fmt(cle, MESURES[cle].vigilance) }} · seuil {{ fmt(cle, MESURES[cle].seuil) }}</p>
      <svg class="spark" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" aria-hidden="true">
        <line class="vigilance" x1="0" :y1="y(cle, MESURES[cle].vigilance)" :x2="W" :y2="y(cle, MESURES[cle].vigilance)" />
        <line x1="0" :y1="y(cle, MESURES[cle].seuil)" :x2="W" :y2="y(cle, MESURES[cle].seuil)" />
        <polyline :points="points(cle, m)" />
      </svg>
    </section>
  </div>

  <section class="panneau" aria-labelledby="objet-titre">
    <h2 id="objet-titre">Gardien-Air, capteur de conservation des vitrines</h2>
    <dl class="fiche-objet">
      <dt>Ce qu’il mesure</dt><dd>Température, humidité relative et éclairement à l’intérieur d’une vitrine.</dd>
      <dt>Où</dt><dd>Un boîtier de 5 cm imprimé en 3D, aimanté au fond de chaque vitrine du musée. Celui-ci : <strong class="sans-coupure">{{ gardien.id }}</strong>, {{ gardien.emplacement }}.</dd>
      <dt>Pourquoi</dt><dd>Un musée qui expose 2006 à 2046 doit garder ses objets intacts pour 2046 : trop d’humidité, de chaleur ou de lumière les abîme. Nos souvenirs du futur sont fragiles, on les protège.</dd>
      <dt>Ce qu’il fait seul</dt><dd>Au-delà du seuil, il ferme les volets de la vitrine et lance la climatisation, jusqu’au retour sous le seuil moins une marge (hystérésis, pour ne pas clignoter).</dd>
      <dt>Réseau</dt><dd>Une trame radio (LoRaWAN) toutes les 10 min, sur pile pour plusieurs années. Ici simulées : une trame toutes les 2 s.</dd>
      <dt>Données</dt><dd>Simulées (jumeau numérique) : cycle jour/nuit, dérive lente, bruit de mesure et pics, freinés par la régulation quand elle agit.</dd>
    </dl>
  </section>

  <div class="labo-bas">
    <section class="panneau" aria-labelledby="trame-titre">
      <h2 id="trame-titre">Dernière trame reçue</h2>
      <p class="cartel">Sujet <code>{{ TOPIC }}</code> · trame n° {{ gardien.seq }} · batterie {{ Math.round(gardien.batterie * 100) }} % · signal {{ gardien.rssi }} dBm</p>
      <pre aria-label="Contenu de la dernière trame, format JSON">{{ derniereTrame }}</pre>
    </section>

    <section class="panneau" aria-labelledby="journal-labo">
      <h2 id="journal-labo">Journal des alertes</h2>
      <p v-if="!journal.length" class="cartel">Aucune alerte depuis l’ouverture de la page. Essaie « Simuler un dépassement ».</p>
      <ul v-else class="journal">
        <li v-for="(j, i) in journal" :key="i"><strong>{{ j.heure }}</strong> {{ j.msg }}</li>
      </ul>
    </section>
  </div>

  <details class="panneau historique">
    <summary>Les 10 dernières mesures en tableau</summary>
    <div class="table-scroll">
      <table>
        <caption class="visually-hidden">Dix dernières mesures du boîtier {{ gardien.id }}, la plus récente en premier</caption>
        <thead>
          <tr><th scope="col">Heure simulée</th><th v-for="(cfg, cle) in MESURES" :key="cle" scope="col">{{ cfg.label }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="l in lignesTableau" :key="l.t">
            <th scope="row">{{ heureSimulee(l.t) }}</th>
            <td v-for="(cfg, cle) in MESURES" :key="cle" :class="{ warn: l[cle] > cfg.seuil }">{{ fmt(cle, l[cle]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <button type="button" class="secondary" @click="telecharger">Télécharger l’historique (CSV)</button>
  </details>
</template>
