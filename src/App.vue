<script setup lang="ts">
// Page principale : bandeau, blocs, fenêtres et raccourcis globaux.
import { onBeforeUnmount, onMounted, ref } from "vue";
import { fr } from "@nuxt/ui/locale";
import { BLOCKS } from "./data/blocks";
import { notebook, rememberForUndo, undo } from "./stores/notebook";
import AppHeader from "./components/AppHeader.vue";
import BlockList from "./components/BlockList.vue";
import FicheDialog from "./components/FicheDialog.vue";
import ItemPicker from "./components/ItemPicker.vue";
import SettingsDialog from "./components/SettingsDialog.vue";

const settingsDialog = ref<InstanceType<typeof SettingsDialog> | null>(null);
const ficheDialog = ref<InstanceType<typeof FicheDialog> | null>(null);

// Ctrl+Z hors des champs texte
function onKeyDown(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key === "z" && !(event.target as Element).matches("input,textarea")) {
    event.preventDefault();
    undo();
  }
}

// Frappe dans un champ de la seed : une seule étape d'annulation par passage dans le champ.
// Écouté en capture, donc avant que le champ ne modifie la seed.
const FIELDS_OUTSIDE_SEED = new Set(["find", "tplName"]);
let typedSinceFocus = false;
const onFocusIn = () => { typedSinceFocus = false };
function onInput(event: Event) {
  const field = event.target as HTMLElement;
  if (field.tagName === "SELECT" || (field as HTMLInputElement).type === "checkbox" || FIELDS_OUTSIDE_SEED.has(field.id)) return;
  if (!typedSinceFocus) { rememberForUndo(); typedSinceFocus = true }
}

// export de l'Artifact Claude : une ligne de tableau par note
function onClaudeExport(event: Event) {
  const seed = notebook.seed, rows: Record<string, string>[] = [];
  for (const block of BLOCKS) {
    if (!seed.visibleBlocks.includes(block.id)) continue;
    for (const row of seed.rowsByBlock[block.id] || []) {
      const values = block.columns.map(column => row.values[column.key]).filter(Boolean);
      if (values.length) rows.push({ Bloc: block.title, Note: values.join(" → "), Joueur: row.player || "", Fait: row.done ? "oui" : "" });
    }
  }
  if (seed.freeNotes) rows.push({ Bloc: "Notes libres", Note: seed.freeNotes, Joueur: "", Fait: "" });
  (event as CustomEvent).detail?.setRows?.("#blocks", rows);
}

onMounted(() => {
  addEventListener("keydown", onKeyDown);
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("input", onInput, true);
  addEventListener("claude:export", onClaudeExport);
});
onBeforeUnmount(() => {
  removeEventListener("keydown", onKeyDown);
  document.removeEventListener("focusin", onFocusIn);
  document.removeEventListener("input", onInput, true);
  removeEventListener("claude:export", onClaudeExport);
});
</script>

<template>
  <!-- UApp : fournit à Nuxt UI les fenêtres, menus et infobulles -->
  <UApp :locale="fr">
    <AppHeader @open-settings="settingsDialog?.open()" @open-fiche-dialog="ficheDialog?.open()" />
    <main class="app-main">
      <BlockList />
    </main>
    <SettingsDialog ref="settingsDialog" />
    <FicheDialog ref="ficheDialog" />
    <ItemPicker />
  </UApp>
</template>
