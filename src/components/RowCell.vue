<script setup lang="ts">
// Une cellule d'une ligne : objet (sélecteur d'icônes), libellé fixe, nombre,
// texte libre ou menu, selon la colonne.
import { computed } from "vue";
import type { ColumnDefinition, NoteRow } from "../domain/types";
import { hasItemIcon, ICON_SOURCES } from "../data/itemIcons";
import { BLOCKS_BY_ID } from "../data/blocks";
import { isLabelColumn, showsItemNames } from "../ui/blockStyle";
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
// pastille icône + nom quand le bloc n'a qu'une colonne objet
const withName = computed(() => showsItemNames(BLOCKS_BY_ID[props.blockId]));
const asLabel = computed(() => isLabelColumn(props.blockId, props.column.key));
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
    variant="soft" class="cell-item h-[30px] p-0" :class="withName ? 'w-full justify-start gap-1.5 px-1' : 'w-9 justify-center'" @click="toggleItemPicker">
    <ItemIcon v-if="value && hasItemIcon(value)" :item="value" />
    <span v-if="withName || !(value && hasItemIcon(value))" class="truncate text-[12px]" :class="value ? '' : 'text-muted'">{{ value || "—" }}</span>
  </UButton>
  <span v-else-if="kind === 'fixed'" class="text-[12px] text-muted">{{ value }}</span>
  <UInput v-else-if="kind === 'number'" :data-column="column.key" :aria-label="label" :title="tooltip" inputmode="numeric" size="xs"
    :model-value="value" :placeholder="column.label" @input="typeCellValue(blockId, row.id, column.key, inputValue($event))" />
  <UInput v-else-if="kind === 'freeText'" :data-column="column.key" :aria-label="label" :title="tooltip" size="xs" :model-value="value"
    placeholder="Texte libre" @input="typeCellValue(blockId, row.id, column.key, inputValue($event))"
    @change="commitFreeText(blockId, row.id, column.key, column.source, inputValue($event))" />
  <OptionMenu v-else :class="{ 'cell-label': asLabel }" :data-column="column.key" :aria-label="label" :title="tooltip" :source="column.source" :value="value"
    @choose="setCellValue(blockId, row.id, column.key, $event)"
    @create="commitFreeText(blockId, row.id, column.key, column.source, $event)" />
</template>
