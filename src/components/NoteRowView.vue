<script setup lang="ts">
// Une ligne d'un bloc : ses cellules, la colonne joueur, et les boutons Fait / Supprimer.
import type { BlockDefinition, NoteRow, Player } from "../domain/types";
import { PLAYERS } from "../domain/types";
import { deleteRow, setRowPlayer, toggleRowDone } from "../stores/notebook";
import { highlightedRowIds } from "../stores/ui";
import RowCell from "./RowCell.vue";

defineProps<{ block: BlockDefinition; row: NoteRow; gridColumns: string; twoPlayers: boolean }>();

// un menu Nuxt UI n'accepte pas de valeur vide : « — » a sa propre valeur
const NO_PLAYER = "none";
const playerItems = [{ label: "—", value: NO_PLAYER }, ...PLAYERS.map(player => ({ label: player, value: player }))];
</script>

<template>
  <div class="r" :class="{ done: row.done, match: highlightedRowIds.has(row.id) }" :data-row="row.id" :style="{ gridTemplateColumns: gridColumns }">
    <RowCell v-for="column in block.columns" :key="column.key" :block-id="block.id" :row="row" :column="column" />
    <USelect v-if="twoPlayers" data-column="player" aria-label="Joueur" size="xs" :items="playerItems" :model-value="row.player || NO_PLAYER"
      @update:model-value="setRowPlayer(block.id, row.id, $event === NO_PLAYER ? '' : ($event as Player))" />
    <span class="act flex gap-0.5">
      <UButton icon="i-lucide-check" size="xs" square :color="row.done ? 'primary' : 'neutral'" :variant="row.done ? 'solid' : 'ghost'"
        aria-label="Fait" title="Fait" @click="toggleRowDone(block.id, row.id)" />
      <UButton icon="i-lucide-x" size="xs" square color="neutral" variant="ghost" aria-label="Supprimer la ligne" title="Supprimer la ligne"
        @click="deleteRow(block.id, row.id)" />
    </span>
  </div>
</template>
