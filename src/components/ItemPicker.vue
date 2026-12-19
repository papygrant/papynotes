<script setup lang="ts">
// Sélecteur d'objets par icône, ouvert sous le bouton d'une cellule « objet ».
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ITEM_PICKER_GROUPS, ITEM_PICTOGRAMS } from "../data/itemIcons";
import { FREE_TEXT_CHOICE } from "../domain/options";
import { findRow } from "../domain/seed";
import { chooseItem, notebook, switchCellToFreeText } from "../stores/notebook";
import { ui } from "../stores/ui";
import { focusCell } from "../ui/focus";
import ItemIcon from "./ItemIcon.vue";

const panel = ref<HTMLElement | null>(null);
const position = ref({ left: "0px", top: "0px" });
const hoveredName = ref("");

const currentItem = computed(() => {
  const target = ui.picker;
  return (target && findRow(notebook.seed, target.blockId, target.rowId)?.values[target.columnKey]) || "";
});
const customItems = computed(() => notebook.library.customOptions.ITEM || []);

const close = () => { ui.picker = null };

/** Place le panneau sous le bouton, ou au-dessus s'il n'y a pas la place. */
async function placeAndFocus() {
  if (!ui.picker) return;
  hoveredName.value = "";
  await nextTick();
  const element = panel.value;
  if (!element) return;
  const anchor = ui.picker.anchor.getBoundingClientRect(), width = element.offsetWidth, height = element.offsetHeight;
  position.value = {
    left: Math.max(8, Math.min(anchor.left, innerWidth - width - 8)) + "px",
    top: (anchor.bottom + height + 8 < innerHeight ? anchor.bottom + 4 : Math.max(8, anchor.top - height - 4)) + "px",
  };
  (element.querySelector<HTMLElement>("[aria-pressed=true]") || element.querySelector<HTMLElement>("button"))?.focus();
}
watch(() => ui.picker, placeAndFocus);

function choose(item: string) {
  const target = ui.picker;
  if (!target) return;
  close();
  if (item === FREE_TEXT_CHOICE) {
    switchCellToFreeText(target.blockId, target.rowId, target.columnKey);
    focusCell(target.rowId, target.columnKey, { inputOnly: true });
  } else {
    chooseItem(target.blockId, target.rowId, target.columnKey, item);
    focusCell(target.rowId, target.columnKey);
  }
}

function showName(item: string) {
  if (ITEM_PICTOGRAMS[item]) hoveredName.value = item;
}

// fermeture : clic ailleurs, Échap, défilement de la page
function onPointerDown(event: PointerEvent) {
  if (ui.picker && !(event.target as Element).closest("#picker,[data-pick]")) close();
}
function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && ui.picker) close();
}
onMounted(() => {
  document.addEventListener("pointerdown", onPointerDown);
  addEventListener("keydown", onKeyDown);
  document.querySelector("main")?.addEventListener("scroll", close);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  removeEventListener("keydown", onKeyDown);
  document.querySelector("main")?.removeEventListener("scroll", close);
});
</script>

<template>
  <div v-if="ui.picker" id="picker" ref="panel" role="dialog" aria-label="Choisir un objet" :style="position">
    <div id="pickName">{{ hoveredName || currentItem || "Choisis un objet" }}</div>
    <template v-for="[groupLabel, items] in ITEM_PICKER_GROUPS" :key="groupLabel">
      <div class="lbl">{{ groupLabel }}</div>
      <div class="g">
        <button v-for="item in items" :key="item" :title="item" :aria-label="item" :aria-pressed="item === currentItem"
          @mouseover="showName(item)" @click="choose(item)">
          <ItemIcon :item="item" />
        </button>
      </div>
    </template>
    <div class="t">
      <button v-for="item in customItems" :key="item" :aria-pressed="item === currentItem" @click="choose(item)">{{ item }}</button>
      <button @click="choose('')">Effacer</button>
      <button @click="choose(FREE_TEXT_CHOICE)">Autre (texte libre)…</button>
    </div>
  </div>
</template>
