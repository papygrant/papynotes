<script setup lang="ts">
// Une cellule d'une ligne : objet (sélecteur d'icônes), libellé fixe, nombre,
// texte libre ou menu, selon la colonne.
import { computed } from "vue";
import type { ColumnDefinition, NoteRow } from "../domain/types";
import { hasItemIcon, ICON_SOURCES } from "../data/itemIcons";
import { commitFreeText, setCellValue, typeCellValue } from "../stores/notebook";
import { ui } from "../stores/ui";
import ItemIcon from "./ItemIcon.vue";
import OptionMenu from "./OptionMenu.vue";

const props = defineProps<{ blockId: string; row: NoteRow; column: ColumnDefinition }>();

const value = computed(() => props.row.values[props.column.key] || "");
const isFreeText = computed(() => !!props.row.freeText[props.column.key]);
const kind = computed(() => {
  const source = props.column.source;
  if (ICON_SOURCES.has(source) && !isFreeText.value) return "item";
  if (source === "fixed") return "fixed";
  if (source === "num") return "number";
  return isFreeText.value ? "freeText" : "menu";
});
const label = computed(() => props.column.label || props.column.key);
const tooltip = computed(() => value.value || props.column.label);

function toggleItemPicker(event: MouseEvent) {
  const opened = ui.picker;
  const sameCell = opened && opened.rowId === props.row.id && opened.columnKey === props.column.key;
  ui.picker = sameCell ? null : { blockId: props.blockId, rowId: props.row.id, columnKey: props.column.key, anchor: event.currentTarget as HTMLElement, source: props.column.source };
}

const inputValue = (event: Event) => (event.target as HTMLInputElement).value;
</script>

<template>
  <UButton v-if="kind === 'item'" data-pick :data-column="column.key" :aria-label="label" :title="tooltip" size="xs" color="neutral"
    variant="outline" class="h-[30px] w-9 justify-center p-0" @click="toggleItemPicker">
    <ItemIcon v-if="value && hasItemIcon(value)" :item="value" />
    <span v-else class="max-w-[34px] truncate text-[11px] text-muted">{{ value || "—" }}</span>
  </UButton>
  <span v-else-if="kind === 'fixed'" class="px-0.5 font-semibold">{{ value }}</span>
  <UInput v-else-if="kind === 'number'" :data-column="column.key" :aria-label="label" :title="tooltip" inputmode="numeric" size="xs"
    :model-value="value" :placeholder="column.label" @input="typeCellValue(blockId, row.id, column.key, inputValue($event))" />
  <UInput v-else-if="kind === 'freeText'" :data-column="column.key" :aria-label="label" :title="tooltip" size="xs" :model-value="value"
    placeholder="Texte libre" @input="typeCellValue(blockId, row.id, column.key, inputValue($event))"
    @change="commitFreeText(blockId, row.id, column.key, column.source, inputValue($event))" />
  <OptionMenu v-else :data-column="column.key" :aria-label="label" :title="tooltip" :source="column.source" :value="value"
    @choose="setCellValue(blockId, row.id, column.key, $event)"
    @create="commitFreeText(blockId, row.id, column.key, column.source, $event)" />
</template>
