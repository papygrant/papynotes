<script setup lang="ts">
// Fenêtre « Enregistrer la fiche » : enregistre, remplace ou supprime une fiche.
import { computed, ref } from "vue";
import { BLANK_FICHE } from "../data/presets";
import { canDeleteFiche, deleteFiche, ficheNames, notebook, restorePresets, saveFiche } from "../stores/notebook";

const isOpen = ref(false);
const ficheName = ref("");
/** Supprimer demande deux clics. */
const deleteArmed = ref(false);

const trimmedName = computed(() => ficheName.value.trim());
const nameTaken = computed(() => ficheNames().includes(trimmedName.value));
const hasHiddenPresets = computed(() => notebook.library.hiddenPresets.length > 0);

function open() {
  const current = notebook.seed.ficheName;
  ficheName.value = current === BLANK_FICHE ? "" : current;
  deleteArmed.value = false;
  isOpen.value = true;
}
defineExpose({ open });

function onNameInput(name: string) {
  ficheName.value = name;
  deleteArmed.value = false;
}

function save() {
  if (!trimmedName.value) return;
  saveFiche(trimmedName.value);
  isOpen.value = false;
}

function remove() {
  if (!deleteArmed.value) { deleteArmed.value = true; return }
  deleteFiche(trimmedName.value);
  isOpen.value = false;
}

function restore() {
  restorePresets();
  deleteArmed.value = false;
}
</script>

<template>
  <UModal v-model:open="isOpen" title="Enregistrer la fiche" :ui="{ content: 'max-w-md' }"
    description="La fiche garde les blocs affichés et les lignes de chaque bloc (checks Always, objets, entrées…), sans les réponses de cette seed.">
    <template #body>
      <div id="tplDlg">
        <UFormField label="Nom de la fiche">
          <UInput id="tplName" list="dl-tpl" autofocus class="w-full" :model-value="ficheName" @update:model-value="onNameInput(String($event))"
            @keydown.enter="save" />
        </UFormField>
        <datalist id="dl-tpl"><option v-for="name in ficheNames()" :key="name" :value="name"></option></datalist>
        <p v-if="nameTaken" id="tplWarn" class="mt-2 text-sm text-muted">Une fiche porte déjà ce nom : elle sera remplacée.</p>
        <p v-if="deleteArmed" id="tplConfirm" class="mt-2 text-sm text-muted">Clique encore pour confirmer.</p>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-1.5">
        <UButton v-if="canDeleteFiche(trimmedName)" id="tplDel" label="Supprimer cette fiche" color="error" :variant="deleteArmed ? 'solid' : 'outline'"
          @click="remove" />
        <UButton v-if="hasHiddenPresets" id="tplRestore" label="Rétablir les fiches d'origine" color="neutral" variant="outline"
          title="Remet Standard, RSL… que tu as supprimées" @click="restore" />
        <UButton label="Annuler" color="neutral" variant="outline" @click="isOpen = false" />
        <UButton id="tplOk" label="Enregistrer" :disabled="!trimmedName" @click="save" />
      </div>
    </template>
  </UModal>
</template>
