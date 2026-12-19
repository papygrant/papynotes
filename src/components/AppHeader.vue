<script setup lang="ts">
// Bandeau du haut : fiche, nouvelle seed, enregistrer la fiche, settings, annuler, état, recherche.
import { computed, ref } from "vue";
import { DEFAULT_FICHE } from "../data/presets";
import { ficheNames, notebook, startNewSeed, switchFiche, undo } from "../stores/notebook";
import SearchBox from "./SearchBox.vue";

const emit = defineEmits<{ openSettings: []; openFicheDialog: [] }>();

const ficheSelect = ref<HTMLSelectElement | null>(null);
// la fiche de la seed reste proposée même si elle a été supprimée depuis
const ficheOptions = computed(() => {
  const names = ficheNames(), current = notebook.seed.ficheName;
  return names.includes(current) ? names : [...names, current];
});

const newSeed = () => startNewSeed(ficheSelect.value?.value || DEFAULT_FICHE);
</script>

<template>
  <header>
    <h1>Notes de seed</h1>
    <select id="preset" ref="ficheSelect" aria-label="Fiche" title="Fiche" @change="switchFiche(($event.target as HTMLSelectElement).value)">
      <option v-for="name in ficheOptions" :key="name" :value="name" :selected="name === notebook.seed.ficheName">{{ name }}</option>
    </select>
    <button id="new" class="gold" title="Vide les notes et repart de la fiche choisie (Annuler pour revenir)" @click="newSeed">Nouvelle seed</button>
    <button id="saveTpl" title="Enregistrer les blocs et les lignes comme fiche" @click="emit('openFicheDialog')">Enregistrer la fiche</button>
    <button id="openCfg" @click="emit('openSettings')">Settings</button>
    <button id="undo" title="Annuler (Ctrl+Z)" @click="undo">Annuler</button>
    <span id="status" :title="notebook.statusTooltip">{{ notebook.status }}</span>
    <SearchBox />
  </header>
</template>
