<script setup>
import { ref } from 'vue'
import { useEnquete } from '../composables/useEnquete.js'

// Bouton « Quelque chose cloche ? » : présent partout, juste seulement là où la mémoire a une faille.
const props = defineProps({
  cible: { type: String, required: true },
  contexte: { type: String, default: 'site' },
  libelle: { type: String, default: 'Quelque chose cloche ?' }
})
const enquete = useEnquete()
const retour = ref('')
const MESSAGES = {
  trouvee: () => `Faille consignée dans ton carnet d’enquête (${enquete.nombre.value} sur ${enquete.total}).`,
  deja: () => 'Déjà consignée dans ton carnet d’enquête.',
  rien: () => 'Rien d’anormal ici, à première vue. Observe encore.'
}
function examiner () {
  retour.value = MESSAGES[enquete.signalerAnomalie(props.cible, props.contexte)]()
}
</script>

<template>
  <div class="signal">
    <button type="button" class="signal-btn" @click="examiner">{{ libelle }}</button>
    <p class="signal-retour" role="status">{{ retour }}</p>
  </div>
</template>
