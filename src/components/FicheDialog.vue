<script setup lang="ts">
// Fenêtre « Enregistrer la fiche » : enregistre, remplace ou supprime une fiche.
import { computed, nextTick, ref } from "vue";
import { BLANK_FICHE } from "../data/presets";
import { canDeleteFiche, deleteFiche, ficheNames, notebook, restorePresets, saveFiche } from "../stores/notebook";

const dialog = ref<HTMLDialogElement | null>(null);
const nameInput = ref<HTMLInputElement | null>(null);
const ficheName = ref("");
/** Supprimer demande deux touches. */
const deleteArmed = ref(false);

const trimmedName = computed(() => ficheName.value.trim());
const nameTaken = computed(() => ficheNames().includes(trimmedName.value));
const hasHiddenPresets = computed(() => notebook.library.hiddenPresets.length > 0);

async function open() {
  const current = notebook.seed.ficheName;
  ficheName.value = current === BLANK_FICHE ? "" : current;
  deleteArmed.value = false;
  dialog.value?.showModal();
  await nextTick();
  nameInput.value?.focus();
}
defineExpose({ open });

function onNameInput(event: Event) {
  ficheName.value = (event.target as HTMLInputElement).value;
  deleteArmed.value = false;
}

function save() {
  if (!trimmedName.value) return;
  saveFiche(trimmedName.value);
  dialog.value?.close();
}

function remove() {
  if (!deleteArmed.value) { deleteArmed.value = true; return }
  deleteFiche(trimmedName.value);
  dialog.value?.close();
}

function restore() {
  restorePresets();
  deleteArmed.value = false;
}
</script>

<template>
  <dialog id="tplDlg" ref="dialog" style="width:min(440px,calc(100% - 24px))">
    <h2>Enregistrer la fiche</h2>
    <p class="hint">La fiche garde les blocs affichés et les lignes de chaque bloc (checks Always, objets, entrées…), sans les réponses de cette seed.</p>
    <div style="margin-top:10px">
      <label class="hint" for="tplName">Nom de la fiche</label>
      <input id="tplName" ref="nameInput" list="dl-tpl" style="margin-top:4px" :value="ficheName" @input="onNameInput">
      <datalist id="dl-tpl"><option v-for="name in ficheNames()" :key="name" :value="name"></option></datalist>
    </div>
    <p class="hint" id="tplWarn" :hidden="!nameTaken">Une fiche porte déjà ce nom : elle sera remplacée.</p>
    <div class="act2">
      <button id="tplDel" :hidden="!canDeleteFiche(trimmedName)" @click="remove">Supprimer cette fiche</button>
      <button id="tplRestore" :hidden="!hasHiddenPresets" title="Remet Standard, RSL… que tu as supprimées" @click="restore">Rétablir les fiches d'origine</button>
      <button @click="dialog?.close()">Annuler</button>
      <button id="tplOk" class="gold" :disabled="!trimmedName" @click="save">Enregistrer</button>
    </div>
    <p class="hint" id="tplConfirm" :hidden="!deleteArmed">Touche encore pour confirmer.</p>
  </dialog>
</template>
