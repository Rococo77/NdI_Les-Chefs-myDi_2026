<script setup>
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { MESURES, etatInitial, pas, declencherPic, depasse } from '../lib/sim.js'
import { signaler } from '../composables/useMascotte.js'

// Jumeau numérique du capteur « Gardien-Air ». 1 pas = 2 s réelles = 10 min simulées.
const PAS_MS = 2000
const PAS_H = 1 / 6
const HISTORIQUE = 40
const W = 200
const H = 48

let t = new Date().getHours() + new Date().getMinutes() / 60
const capteurs = reactive(Object.fromEntries(Object.entries(MESURES).map(([cle, cfg]) => [cle, {
  cfg, etat: etatInitial(), valeur: cfg.base, historique: [], alerte: false
}])))
const climatisation = ref(false)
// RGAA 13.8 : les mesures se mettent à jour seules, l'utilisateur doit pouvoir les arrêter.
const enPause = ref(false)
const journal = ref([])

function tick () {
  t += PAS_H
  let alerteGlobale = false
  for (const c of Object.values(capteurs)) {
    const r = pas(c.cfg, c.etat, t)
    c.etat = r.etat
    c.valeur = r.valeur
    c.historique = [...c.historique, r.valeur].slice(-HISTORIQUE)
    const etaitEnAlerte = c.alerte
    c.alerte = depasse(c.cfg, r.valeur)
    if (c.alerte && !etaitEnAlerte) {
      const msg = `${c.cfg.label} : ${r.valeur} ${c.cfg.unite} (seuil ${c.cfg.seuil}). Vitrines protégées, climatisation activée.`
      journal.value = [{ heure: new Date().toLocaleTimeString('fr-FR'), msg }, ...journal.value].slice(0, 5)
      signaler('alerte', `Alerte conservation ! ${msg}`, 1)
    }
    alerteGlobale ||= c.alerte
  }
  // Action automatique : la climatisation reste active tant qu'une mesure dépasse.
  climatisation.value = alerteGlobale
}

function basculerPause () {
  enPause.value = !enPause.value
  clearInterval(minuteur)
  if (!enPause.value) minuteur = setInterval(tick, PAS_MS)
}

function simulerDepassement () {
  const c = capteurs.humidite
  c.etat = declencherPic(c.cfg, c.etat)
  tick()
}

// Courbe : échelle fixe (base ± marge) pour que les variations restent lisibles et le seuil visible.
function echelle (cfg) {
  const min = cfg.base - cfg.amplitude * 2
  const max = Math.max(cfg.seuil * 1.15, cfg.base + cfg.amplitude * 2)
  return v => H - ((Math.min(Math.max(v, min), max) - min) / (max - min)) * H
}
const points = c => c.historique.map((v, i) => `${(i * W) / (HISTORIQUE - 1)},${echelle(c.cfg)(v).toFixed(1)}`).join(' ')
const ySeuil = c => echelle(c.cfg)(c.cfg.seuil).toFixed(1)

let minuteur
onMounted(() => { tick(); minuteur = setInterval(tick, PAS_MS) })
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <h1>Laboratoire de conservation</h1>
  <section class="panneau" aria-labelledby="objet-titre">
    <h2 id="objet-titre">Gardien-Air, capteur de conservation des vitrines</h2>
    <dl class="fiche-objet">
      <dt>Ce qu’il mesure</dt><dd>Température, humidité relative et éclairement à l’intérieur d’une vitrine.</dd>
      <dt>Où</dt><dd>Un boîtier de 5 cm, aimanté au fond de chaque vitrine du musée.</dd>
      <dt>Pourquoi</dt><dd>Trop d’humidité, de chaleur ou de lumière abîme les objets exposés. Nos souvenirs du futur sont fragiles : on les protège.</dd>
      <dt>Données</dt><dd>Simulées (jumeau numérique) : cycle jour/nuit, dérive lente et bruit de mesure. Une mesure toutes les 2 s, soit 10 min simulées.</dd>
    </dl>
  </section>

  <div class="row">
    <button type="button" @click="simulerDepassement">Simuler un dépassement</button>
    <button type="button" class="secondary" :aria-pressed="enPause" @click="basculerPause">{{ enPause ? 'Reprendre les mesures' : 'Mettre les mesures en pause' }}</button>
    <p class="status" :class="{ alerte: climatisation }" role="status">
      {{ climatisation ? 'Alerte : climatisation et volets activés automatiquement.' : 'Conditions de conservation normales.' }}
    </p>
  </div>

  <div class="gauges">
    <section v-for="(c, cle) in capteurs" :key="cle" class="panneau gauge" :class="{ alerte: c.alerte }" :aria-labelledby="`g-${cle}`">
      <h2 :id="`g-${cle}`">{{ c.cfg.label }}</h2>
      <p class="value">{{ c.valeur.toFixed(c.cfg.decimales) }} <small>{{ c.cfg.unite }}</small></p>
      <p class="cartel">Seuil : {{ c.cfg.seuil }} {{ c.cfg.unite }} <span v-if="c.alerte" class="warn">· dépassé</span></p>
      <svg class="spark" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" :y1="ySeuil(c)" :x2="W" :y2="ySeuil(c)" />
        <polyline :points="points(c)" />
      </svg>
    </section>
  </div>

  <section v-if="journal.length" class="panneau" aria-labelledby="journal-labo">
    <h2 id="journal-labo">Dernières alertes</h2>
    <ul>
      <li v-for="(j, i) in journal" :key="i">{{ j.heure }} : {{ j.msg }}</li>
    </ul>
  </section>
</template>
