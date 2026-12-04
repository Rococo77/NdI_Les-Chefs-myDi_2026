<script setup>
import { computed } from 'vue'
import { WEBB, WEBB_MANQUANT } from '../data/pictos.js'
import { useEnquete } from '../composables/useEnquete.js'

// 17 segments dessinés pour 18 annoncés (faille de mémoire) ; le 18e revient, en bleu mémoire, une fois la faille consignée.
const { trouvees } = useEnquete()
const restaure = computed(() => trouvees.value.includes('webb'))
</script>

<template>
  <svg class="illu" viewBox="10 4 100 92" role="img" :aria-label="`Schéma du miroir segmenté du télescope James Webb${restaure ? ', segment manquant restauré' : ''}`">
    <path fill="#c9a227" stroke="#7a5f0e" stroke-width="1" :d="WEBB" />
    <path v-if="restaure" fill="#7fd3dd" stroke="#2f7a8c" stroke-width="1" :d="WEBB_MANQUANT" />
  </svg>
</template>
