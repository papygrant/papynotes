<script setup lang="ts">
// Une cellule d'une ligne : objet (sélecteur d'icônes), libellé fixe, nombre,
// texte libre ou menu déroulant, selon la colonne.
import { computed } from "vue";
import type { ColumnDefinition, NoteRow } from "../domain/types";
import { FREE_TEXT_CHOICE } from "../domain/options";
import { commitFreeText, setCellValue, switchCellToFreeText, typeCellValue } from "../stores/notebook";
import { ui } from "../stores/ui";
import { focusCell } from "../ui/focus";
import ItemIcon from "./ItemIcon.vue";
import { hasItemIcon } from "../data/itemIcons";
import OptionSelect from "./OptionSelect.vue";

const props = defineProps<{ blockId: string; row: NoteRow; column: ColumnDefinition }>();

const value = computed(() => props.row.values[props.column.key] || "");
const isFreeText = computed(() => !!props.row.freeText[props.column.key]);
const kind = computed(() => {
  const source = props.column.source;
  if (source === "ITEM" && !isFreeText.value) return "item";
  if (source === "fixed") return "fixed";
  if (source === "num") return "number";
  return isFreeText.value ? "freeText" : "menu";
});
const label = computed(() => props.column.label || props.column.key);
const tooltip = computed(() => value.value || props.column.label);
const address = computed(() => ({ blockId: props.blockId, rowId: props.row.id, columnKey: props.column.key }));

function toggleItemPicker(event: MouseEvent) {
  const opened = ui.picker;
  const sameCell = opened && opened.rowId === props.row.id && opened.columnKey === props.column.key;
  ui.picker = sameCell ? null : { ...address.value, anchor: event.currentTarget as HTMLElement };
}

function chooseFromMenu(choice: string) {
  if (choice === FREE_TEXT_CHOICE) {
    switchCellToFreeText(props.blockId, props.row.id, props.column.key);
    focusCell(props.row.id, props.column.key);
    return;
  }
  setCellValue(props.blockId, props.row.id, props.column.key, choice);
}
</script>

<template>
  <button v-if="kind === 'item'" class="itb" data-pick :data-row-id="row.id" :data-column="column.key" :aria-label="label" :title="tooltip"
    @click="toggleItemPicker">
    <ItemIcon v-if="value && hasItemIcon(value)" :item="value" />
    <span v-else class="itx">{{ value || "—" }}</span>
  </button>
  <span v-else-if="kind === 'fixed'" class="fixed">{{ value }}</span>
  <input v-else-if="kind === 'number'" :data-column="column.key" :aria-label="label" :title="tooltip" inputmode="numeric"
    :value="value" :placeholder="column.label" @input="typeCellValue(blockId, row.id, column.key, ($event.target as HTMLInputElement).value)">
  <input v-else-if="kind === 'freeText'" :data-column="column.key" :aria-label="label" :title="tooltip" :value="value" placeholder="Texte libre"
    @input="typeCellValue(blockId, row.id, column.key, ($event.target as HTMLInputElement).value)"
    @change="commitFreeText(blockId, row.id, column.key, column.source, ($event.target as HTMLInputElement).value)">
  <OptionSelect v-else :data-column="column.key" :aria-label="label" :title="tooltip" :source="column.source" :value="value" @choose="chooseFromMenu" />
</template>
