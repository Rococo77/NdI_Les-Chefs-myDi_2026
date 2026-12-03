<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// Le souvenir de 2046 s'efface : l'année recule d'un an toutes les 45 s, jusqu'à 2026.
const annee = ref(2046)
const jour = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
let minuteur
onMounted(() => {
  // RGAA 13.8 : pas de mise à jour automatique si l'utilisateur a demandé à réduire les animations.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  minuteur = setInterval(() => {
    if (annee.value > 2026) annee.value--
    else clearInterval(minuteur)
  }, 45000)
})
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <span>Musée ouvert le {{ jour }} {{ annee }}</span>
</template>
