<script setup lang="ts">
// Une ligne d'un bloc : ses cellules, la colonne joueur, et les boutons Fait / Supprimer.
import type { BlockDefinition, NoteRow, Player } from "../domain/types";
import { PLAYERS } from "../domain/types";
import { deleteRow, setRowPlayer, toggleRowDone } from "../stores/notebook";
import { highlightedRowIds } from "../stores/ui";
import RowCell from "./RowCell.vue";

defineProps<{ block: BlockDefinition; row: NoteRow; gridColumns: string; twoPlayers: boolean }>();
</script>

<template>
  <div class="r" :class="{ done: row.done, match: highlightedRowIds.has(row.id) }" :data-row="row.id" :style="{ gridTemplateColumns: gridColumns }">
    <RowCell v-for="column in block.columns" :key="column.key" :block-id="block.id" :row="row" :column="column" />
    <select v-if="twoPlayers" data-column="player" aria-label="Joueur" @change="setRowPlayer(block.id, row.id, ($event.target as HTMLSelectElement).value as Player | '')">
      <option value="">—</option>
      <option v-for="player in PLAYERS" :key="player" :selected="row.player === player">{{ player }}</option>
    </select>
    <span class="act">
      <button class="ic" :class="{ on: row.done }" aria-label="Fait" title="Fait" @click="toggleRowDone(block.id, row.id)">✓</button>
      <button class="ic" aria-label="Supprimer la ligne" title="Supprimer la ligne" @click="deleteRow(block.id, row.id)">✕</button>
    </span>
  </div>
</template>
