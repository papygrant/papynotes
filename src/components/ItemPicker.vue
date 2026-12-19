<script setup lang="ts">
// Sélecteur d'objets par icône, ouvert sous le bouton d'une cellule « objet ».
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { pickerGroupsFor } from "../data/itemIcons";
import { FREE_TEXT_CHOICE } from "../domain/options";
import { findRow } from "../domain/seed";
import { chooseItem, notebook, switchCellToFreeText } from "../stores/notebook";
import { ui } from "../stores/ui";
import { focusCell } from "../ui/focus";
import ItemIcon from "./ItemIcon.vue";

const hoveredName = ref("");
watch(() => ui.picker, () => { hoveredName.value = "" });

const currentItem = computed(() => {
  const target = ui.picker;
  return (target && findRow(notebook.seed, target.blockId, target.rowId)?.values[target.columnKey]) || "";
});
const source = computed(() => ui.picker?.source || "ITEM");
const groups = computed(() => pickerGroupsFor(source.value));
const customItems = computed(() => notebook.library.customOptions[source.value] || []);

const close = () => { ui.picker = null };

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
  hoveredName.value = item;
}

// un clic sur un bouton d'objet est géré par ce bouton (ouvrir ailleurs ou refermer)
function keepOpenForItemButtons(event: Event) {
  if ((event.target as Element | null)?.closest?.("[data-pick]")) event.preventDefault();
}

// le défilement de la page referme le sélecteur
onMounted(() => document.querySelector(".app-main")?.addEventListener("scroll", close));
onBeforeUnmount(() => document.querySelector(".app-main")?.removeEventListener("scroll", close));
</script>

<template>
  <UPopover :open="!!ui.picker" :reference="ui.picker?.anchor" :content="{ side: 'bottom', align: 'start', onInteractOutside: keepOpenForItemButtons }"
    @update:open="open => { if (!open) close() }">
    <template #content>
      <div id="picker" role="dialog" aria-label="Choisir une icône" class="max-h-[70vh] w-[min(392px,calc(100vw-16px))] overflow-auto p-2">
        <div class="mb-1.5 min-h-[18px] text-[13px] font-semibold">{{ hoveredName || currentItem || (source === "GOAL" ? "Choisis un but" : "Choisis un objet") }}</div>
        <template v-for="[groupLabel, items] in groups" :key="groupLabel">
          <div class="mt-1.5 mb-1 text-xs text-muted">{{ groupLabel }}</div>
          <div class="item-grid">
            <UButton v-for="item in items" :key="item" :title="item" :aria-label="item" :aria-pressed="item === currentItem" color="neutral"
              :variant="item === currentItem ? 'soft' : 'outline'" class="size-10 justify-center p-0" :class="{ 'ring-2 ring-primary': item === currentItem }"
              @mouseover="showName(item)" @click="choose(item)">
              <ItemIcon :item="item" />
            </UButton>
          </div>
        </template>
        <div class="mt-2 flex flex-wrap gap-1">
          <UButton v-for="item in customItems" :key="item" :label="item" :aria-pressed="item === currentItem" size="xs" color="neutral" variant="outline"
            @click="choose(item)" />
          <UButton label="Effacer" size="xs" color="neutral" variant="outline" @click="choose('')" />
          <UButton label="Autre (texte libre)…" size="xs" color="neutral" variant="outline" @click="choose(FREE_TEXT_CHOICE)" />
        </div>
      </div>
    </template>
  </UPopover>
</template>
