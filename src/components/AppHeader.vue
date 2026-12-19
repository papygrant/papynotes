<script setup lang="ts">
// Bandeau du haut : fiche, nouvelle seed, enregistrer la fiche, settings, annuler, état, recherche.
import { computed } from "vue";
import { ficheNames, notebook, startNewSeed, switchFiche, undo } from "../stores/notebook";
import SearchBox from "./SearchBox.vue";

const emit = defineEmits<{ openSettings: []; openFicheDialog: [] }>();

// la fiche de la seed reste proposée même si elle a été supprimée depuis
const ficheOptions = computed(() => {
  const names = ficheNames(), current = notebook.seed.ficheName;
  return names.includes(current) ? names : [...names, current];
});
</script>

<template>
  <header class="app-header">
    <h1 class="text-[22px] whitespace-nowrap">Papy Notes</h1>
    <USelect id="preset" :model-value="notebook.seed.ficheName" :items="ficheOptions" size="sm" class="w-52" aria-label="Fiche"
      :content="{ position: 'popper', side: 'bottom', align: 'start', collisionPadding: 8 }" :ui="{ content: 'z-50 max-h-[70vh]' }"
      @update:model-value="switchFiche($event as string)" />
    <UButton id="new" label="Nouvelle seed" size="sm" icon="i-lucide-file-plus" title="Vide les notes et repart de la fiche choisie (Annuler pour revenir)"
      @click="startNewSeed(notebook.seed.ficheName)" />
    <UButton id="saveTpl" label="Enregistrer la fiche" size="sm" color="neutral" variant="outline" icon="i-lucide-save"
      title="Enregistrer les blocs et les lignes comme fiche" @click="emit('openFicheDialog')" />
    <UButton id="openCfg" label="Settings" size="sm" color="neutral" variant="outline" icon="i-lucide-sliders-horizontal" @click="emit('openSettings')" />
    <UButton id="undo" label="Annuler" size="sm" color="neutral" variant="outline" icon="i-lucide-undo-2" title="Annuler (Ctrl+Z)" @click="undo" />
    <span id="status" class="text-xs text-muted whitespace-nowrap" :title="notebook.statusTooltip">{{ notebook.status }}</span>
    <SearchBox />
  </header>
</template>
