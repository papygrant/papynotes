<script setup lang="ts">
// Fenêtre Settings : blocs à afficher, deux joueurs, noms des joueurs, résumé des settings.
import { ref } from "vue";
import { SETTINGS_SECTIONS, TWO_PLAYERS_SETTING } from "../data/blocks";
import { notebook, setSetting, typeSeedText } from "../stores/notebook";

const dialog = ref<HTMLDialogElement | null>(null);
defineExpose({ open: () => dialog.value?.showModal() });

const isChecked = (settingId: string) =>
  settingId === TWO_PLAYERS_SETTING ? notebook.seed.twoPlayers : notebook.seed.visibleBlocks.includes(settingId);
</script>

<template>
  <dialog id="cfgDlg" ref="dialog">
    <h2>Settings de la seed</h2>
    <p class="hint">Coche les settings de ta seed : les blocs correspondants apparaissent. Pour garder ce choix la prochaine fois, utilise « Enregistrer la fiche ».</p>
    <template v-for="section in SETTINGS_SECTIONS" :key="section.group">
      <h3>{{ section.title }}</h3>
      <div class="toggles">
        <label v-for="checkbox in section.checkboxes" :key="checkbox.id">
          <input type="checkbox" :data-setting="checkbox.id" :checked="isChecked(checkbox.id)"
            @change="setSetting(checkbox.id, ($event.target as HTMLInputElement).checked)"> {{ checkbox.label }}
        </label>
      </div>
    </template>
    <div class="two" id="playersBox" :hidden="!notebook.seed.twoPlayers" style="margin-top:8px">
      <div><label class="hint" for="p1">Nom de J1</label><input id="p1" :value="notebook.seed.player1Name" @input="typeSeedText('player1Name', ($event.target as HTMLInputElement).value)"></div>
      <div><label class="hint" for="p2">Nom de J2</label><input id="p2" :value="notebook.seed.player2Name" @input="typeSeedText('player2Name', ($event.target as HTMLInputElement).value)"></div>
    </div>
    <div style="margin-top:8px">
      <label class="hint" for="stext">Résumé des settings</label>
      <textarea id="stext" rows="2" placeholder="Ex. 6 Med Bridge / Blue Fire Arrows / 3 Cuccos / CAMC / 4 Foolish à ToT" :value="notebook.seed.settingsSummary"
        @input="typeSeedText('settingsSummary', ($event.target as HTMLTextAreaElement).value)"></textarea>
    </div>
    <div class="act2"><button class="gold" @click="dialog?.close()">OK</button></div>
  </dialog>
</template>
