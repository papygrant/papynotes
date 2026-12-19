// Listes proposées dans les menus déroulants. Chaque colonne d'un bloc
// (voir blocks.js) nomme une de ces sources.
// Une source est soit un tableau de noms, soit [[groupe, [noms…]], …] (optgroups).
// La clé d'une source sert aussi à ranger les saisies libres (S.custom) :
// ne renomme pas une clé existante.
import {
  REGIONS, CHECKS, DUALS, ITEMS, SONGS, KEYDUNG, SOULS_BOSS, SOULS_AREA, SOULS_ENEMY,
  OCA, SILVER, BROOMS, INTERIORS, ENT_FROM, GOALS, DUNG, BOSS, REWARDS, SHOPS,
} from "./lists.js";
import { ALWAYS } from "./presets.js";

const KEY_BOSS_DUNG = KEYDUNG.slice(0, 5);
const KEYS = [
  ...KEYDUNG.map(d => "Small Key (" + d + ")"),
  ...KEYDUNG.map(d => "Key Ring (" + d + ")"),
  ...KEY_BOSS_DUNG.map(d => "Key Ring and Boss Key (" + d + ")"),
  ...KEY_BOSS_DUNG.map(d => "Boss Key (" + d + ")"),
  "Boss Key (Ganon's Castle)",
];
// tous les checks : ceux des fiches d'abord, puis la liste complète
const ALL_CHECKS = [...new Set([...Object.values(ALWAYS).flat(), ...CHECKS])];

export const SOURCES = {
  ZONE: REGIONS,
  LOC: [["Zones", REGIONS], ["Checks", CHECKS]], // reconstruite avec les saisies libres, voir options.js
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
