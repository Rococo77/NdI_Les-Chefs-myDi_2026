<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// Un souvenir qui revient : les lettres se recomposent une à une. Le texte exact est lu tout de suite
// par les lecteurs d'écran ; l'animation est décorative et coupée si le mouvement est réduit.
const props = defineProps({ texte: { type: String, required: true }, anime: Boolean, id: { type: String, default: undefined } })
const GLYPHES = '▓▒░#%&@*+=?/<>'
const affiche = ref(props.texte)
const enCours = ref(false)
let raf

onMounted(() => {
  if (!props.anime || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  enCours.value = true
  const t0 = performance.now()
  const pas = t => {
    const k = Math.min(1, (t - t0) / 1600)
    const fixes = Math.floor(props.texte.length * k)
    affiche.value = props.texte.slice(0, fixes) +
      [...props.texte.slice(fixes)].map(c => (c === ' ' ? ' ' : GLYPHES[(Math.random() * GLYPHES.length) | 0])).join('')
    if (k < 1) raf = requestAnimationFrame(pas)
    else enCours.value = false
  }
  raf = requestAnimationFrame(pas)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <p :id="id" tabindex="-1" class="decode" :class="{ 'en-cours': enCours }">
    <template v-if="enCours"><span aria-hidden="true">{{ affiche }}</span><span class="visually-hidden">{{ texte }}</span></template>
    <template v-else>{{ texte }}</template>
  </p>
</template>
