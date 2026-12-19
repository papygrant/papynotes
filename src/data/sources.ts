// Listes proposées dans les menus déroulants. Chaque colonne d'un bloc
// (voir blocks.ts) nomme une de ces sources.
// Une source est soit un tableau de noms, soit [[groupe, [noms…]], …] (optgroups).
// La clé d'une source sert aussi à ranger les saisies libres (customOptions) :
// ne renomme pas une clé existante.
import {
  REGIONS, CHECKS, DUALS, ITEMS, SONGS, KEYDUNG, SOULS_BOSS, SOULS_AREA, SOULS_ENEMY,
  OCA, SILVER, BROOMS, INTERIORS, ENT_FROM, GOALS, DUNG, BOSS, REWARDS, SHOPS,
} from "./lists";
import { ALWAYS_CHECKS } from "./presets";
import type { OptionList } from "../domain/types";

const DUNGEONS_WITH_BOSS_KEY = KEYDUNG.slice(0, 5);
const KEYS: string[] = [
  ...KEYDUNG.map(d => "Small Key (" + d + ")"),
  ...KEYDUNG.map(d => "Key Ring (" + d + ")"),
  ...DUNGEONS_WITH_BOSS_KEY.map(d => "Key Ring and Boss Key (" + d + ")"),
  ...DUNGEONS_WITH_BOSS_KEY.map(d => "Boss Key (" + d + ")"),
  "Boss Key (Ganon's Castle)",
];
// tous les checks : ceux des fiches d'abord, puis la liste complète
const ALL_CHECKS = [...new Set([...Object.values(ALWAYS_CHECKS).flat(), ...CHECKS])];

export const OPTION_SOURCES: Record<string, OptionList> = {
  ZONE: REGIONS,
  LOC: [["Zones", REGIONS], ["Checks", CHECKS]], // reconstruite avec les saisies libres, voir domain/options.ts
  CHK: ALL_CHECKS,
  GOAL: GOALS,
  ITEM: ITEMS,
  DUAL: DUALS,
  DUNG,
  BOSS,
  SONG: SONGS,
  REWARD: REWARDS,
  SHOP: SHOPS,
  BROOM: BROOMS,
  ENTRY: [["Intérieurs et grottes", INTERIORS], ["Passages entre zones", ENT_FROM]],
  DEST: [["", ["Nothing interesting"]], ["Zones", REGIONS], ["Lieux", INTERIORS]],
  KEY: KEYS,
  SOUL: [
    ["Boss", SOULS_BOSS.map(x => x + " Soul")],
    ["Régions", SOULS_AREA.map(x => x + " Souls")],
    ["Ennemis", SOULS_ENEMY.map(x => x + " Soul")],
  ],
  OCA: OCA.map(x => "Ocarina " + x),
  SILVER,
  MQ: ["MQ", "Vanilla"],
};
