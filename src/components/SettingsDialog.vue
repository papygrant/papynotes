<script setup lang="ts">
// Fenêtre Settings : blocs à afficher, deux joueurs, noms des joueurs, résumé des settings.
import { ref } from "vue";
import { SETTINGS_SECTIONS, TWO_PLAYERS_SETTING } from "../data/blocks";
import { notebook, setSetting, typeSeedText } from "../stores/notebook";

const isOpen = ref(false);
defineExpose({ open: () => { isOpen.value = true } });

const isChecked = (settingId: string) =>
  settingId === TWO_PLAYERS_SETTING ? notebook.seed.twoPlayers : notebook.seed.visibleBlocks.includes(settingId);
</script>

<template>
  <UModal v-model:open="isOpen" title="Settings de la seed" :ui="{ content: 'max-w-3xl' }"
    description="Coche les settings de ta seed : les blocs correspondants apparaissent. Pour garder ce choix la prochaine fois, utilise « Enregistrer la fiche ».">
    <template #body>
      <div id="cfgDlg">
        <template v-for="section in SETTINGS_SECTIONS" :key="section.group">
          <h3 class="mt-3 mb-1.5 text-sm font-semibold first:mt-0">{{ section.title }}</h3>
          <div class="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-x-3 gap-y-2">
            <UCheckbox v-for="checkbox in section.checkboxes" :key="checkbox.id" :data-setting="checkbox.id" :label="checkbox.label"
              :model-value="isChecked(checkbox.id)" @update:model-value="setSetting(checkbox.id, $event === true)" />
          </div>
        </template>
        <div v-if="notebook.seed.twoPlayers" id="playersBox" class="mt-3 grid gap-2 sm:grid-cols-2">
          <UFormField label="Nom de J1">
            <UInput id="p1" :model-value="notebook.seed.player1Name" class="w-full" @update:model-value="typeSeedText('player1Name', String($event))" />
          </UFormField>
          <UFormField label="Nom de J2">
            <UInput id="p2" :model-value="notebook.seed.player2Name" class="w-full" @update:model-value="typeSeedText('player2Name', String($event))" />
          </UFormField>
        </div>
        <UFormField label="Résumé des settings" class="mt-3">
          <UTextarea id="stext" :rows="2" class="w-full" placeholder="Ex. 6 Med Bridge / Blue Fire Arrows / 3 Cuccos / CAMC / 4 Foolish à ToT"
            :model-value="notebook.seed.settingsSummary" @update:model-value="typeSeedText('settingsSummary', String($event))" />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <UButton label="OK" class="ms-auto" @click="isOpen = false" />
    </template>
  </UModal>
</template>
