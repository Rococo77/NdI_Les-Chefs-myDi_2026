<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useEnquete } from '../composables/useEnquete.js'

// Le souvenir de 2046 s'efface : l'année recule d'un an toutes les 45 s, jusqu'à 2026.
// Une fois la faille consignée, le temps se remet à l'heure et ne bouge plus.
const { trouvees } = useEnquete()
const restaure = () => trouvees.value.includes('horloge')
const annee = ref(2046)
const jour = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
let minuteur
onMounted(() => {
  // RGAA 13.8 : pas de mise à jour automatique si l'utilisateur a demandé à réduire les animations.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || restaure()) return
  minuteur = setInterval(() => {
    if (annee.value > 2026) annee.value--
    else clearInterval(minuteur)
  }, 45000)
})
watch(trouvees, () => { if (restaure()) { clearInterval(minuteur); annee.value = 2046 } })
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <span>Musée ouvert le {{ jour }} {{ annee }}</span>
</template>
