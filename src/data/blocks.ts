// Définition des blocs de notes. Pour ajouter un bloc, ajoute une entrée ici :
// il apparaît dans « + Ajouter un bloc… », dans la fenêtre Settings et dans la
// recherche, sans autre changement.
//
// Ne change jamais un `id` de bloc ni un `storedKey` de colonne : ils sont
// enregistrés dans les fiches. Les `key` (noms en mémoire) peuvent changer.
import type { BlockDefinition, ColumnDefinition, ColumnSource, SettingsGroup } from "../domain/types";

const column = (key: string, storedKey: string, label: string, source: ColumnSource, width: number): ColumnDefinition =>
  ({ key, storedKey, label, source, width });

export const BLOCKS: BlockDefinition[] = [
  {
    id: "path", title: "Path of Hero", fullWidth: true, startRows: 3,
    columns: [
      column("zone", "z", "Zone", "ZONE", 1.4),
      column("goal", "g", "Boss", "GOAL", 1),
      column("item1", "i1", "Item 1", "ITEM", 1),
      column("item2", "i2", "Item 2", "ITEM", 1),
      column("item3", "i3", "Item 3", "ITEM", 1),
      column("item4", "i4", "Item 4", "ITEM", 1),
      column("item5", "i5", "Item 5", "ITEM", 1),
    ],
    setting: { group: "hints", label: "Path of Hero" },
  },
  {
    id: "barren", title: "Barren", startRows: 2,
    columns: [column("zone", "z", "Zone", "ZONE", 1)],
    setting: { group: "hints", label: "Barren (Foolish)" },
  },
  {
    id: "always", title: "Always", startRows: 2, ficheColumns: ["check"],
    columns: [column("check", "c", "Check", "CHK", 1.2), column("item", "i", "Item", "ITEM", 1)],
    setting: { group: "hints", label: "Always" },
  },
  {
    id: "sometimes", title: "Sometimes", startRows: 2,
    columns: [column("check", "c", "Check", "CHK", 1.2), column("item", "i", "Item", "ITEM", 1)],
    setting: { group: "hints", label: "Sometimes" },
  },
  {
    id: "duals", title: "Duals", startRows: 1, ficheColumns: ["dual"],
    columns: [column("dual", "d", "Dual", "DUAL", 1.4), column("item1", "i1", "Item 1", "ITEM", 1), column("item2", "i2", "Item 2", "ITEM", 1)],
    setting: { group: "hints", label: "Duals" },
  },
  {
    id: "ic", title: "Important checks", startRows: 2,
    columns: [column("zone", "z", "Zone", "ZONE", 1.4), column("count", "n", "Nombre", "num", .5)],
    setting: { group: "hints", label: "Important checks (League)" },
  },
  {
    id: "spawns", title: "Spawns", fixedRows: ["Spawn enfant", "Spawn adulte"], ficheColumns: ["spawn"],
    columns: [column("spawn", "k", "", "fixed", 1), column("place", "z", "Lieu", "DEST", 1.4)],
    setting: { group: "rando", label: "Spawns aléatoires" },
  },
  {
    id: "la", title: "Light Arrows", startRows: 1,
    columns: [column("place", "z", "Lieu", "LOC", 1)],
    setting: { group: "hints", label: "Indice des Light Arrows" },
  },
  {
    id: "items", title: "Objets → lieu", startRows: 2, ficheColumns: ["item"],
    columns: [column("item", "i", "Objet", "ITEM", 1), column("place", "z", "Lieu", "LOC", 1.4)],
    setting: { group: "game", label: "Suivi des objets trouvés" },
  },
  {
    id: "songs", title: "Chants", startRows: 2, ficheColumns: ["song"],
    columns: [column("song", "s", "Chant", "SONG", 1), column("place", "z", "Lieu", "LOC", 1.4)],
    setting: { group: "rando", label: "Chants mélangés" },
  },
  {
    id: "rewards", title: "Récompenses", startRows: 2, ficheColumns: ["reward"],
    columns: [column("reward", "r", "Récompense", "REWARD", 1), column("place", "z", "Lieu", "LOC", 1.4)],
    setting: { group: "rando", label: "Récompenses de donjons mélangées" },
  },
  {
    id: "erd", title: "ER donjons", startRows: 2, ficheColumns: ["entrance"],
    columns: [column("entrance", "a", "Dans", "DUNG", 1), column("dungeon", "b", "C'est", "DUNG", 1)],
    setting: { group: "rando", label: "ER donjons" },
  },
  {
    id: "mq", title: "Donjons MQ", startRows: 1, ficheColumns: ["dungeon"],
    columns: [column("dungeon", "a", "Donjon", "DUNG", 1), column("version", "b", "Version", "MQ", .6)],
    setting: { group: "rando", label: "Donjons MQ" },
  },
  {
    id: "broom", title: "Salles de boss", startRows: 2, ficheColumns: ["room"],
    columns: [column("room", "a", "Salle", "BROOM", 1), column("boss", "b", "Boss", "BOSS", 1)],
    setting: { group: "rando", label: "Salles de boss mélangées" },
  },
  {
    id: "ent", title: "Entrées", startRows: 3, ficheColumns: ["entrance"],
    columns: [column("entrance", "a", "Entrée", "ENTRY", 1.2), column("destination", "b", "Mène à", "DEST", 1)],
    setting: { group: "rando", label: "Entrées mélangées (Mix Pool, intérieurs, grottes)" },
  },
  {
    id: "shops", title: "Shops", startRows: 2, ficheColumns: ["shop"],
    columns: [column("shop", "a", "Shop", "SHOP", 1), column("item", "i", "Objet", "ITEM", 1), column("price", "p", "Prix", "num", .45)],
    setting: { group: "rando", label: "Shopsanity" },
  },
  {
    id: "keys", title: "Clés", startRows: 2, ficheColumns: ["key"],
    columns: [column("key", "a", "Clé", "KEY", 1.2), column("place", "z", "Lieu", "LOC", 1.2)],
    setting: { group: "rando", label: "Keysanity / trousseaux" },
  },
  {
    id: "souls", title: "Âmes", startRows: 2, ficheColumns: ["soul"],
    columns: [column("soul", "a", "Âme", "SOUL", 1.2), column("place", "z", "Lieu", "LOC", 1.2)],
    setting: { group: "rando", label: "Âmes d'ennemis" },
  },
  {
    id: "oca", title: "Notes d'ocarina", startRows: 1, ficheColumns: ["note"],
    columns: [column("note", "a", "Note", "OCA", 1), column("place", "z", "Lieu", "LOC", 1.4)],
    setting: { group: "rando", label: "Notes d'ocarina" },
  },
  {
    id: "silver", title: "Rubis d'argent", startRows: 1, ficheColumns: ["rubies"],
    columns: [column("rubies", "a", "Rubis", "SILVER", 1.2), column("place", "z", "Lieu", "LOC", 1.2)],
    setting: { group: "rando", label: "Rubis d'argent" },
  },
  {
    id: "notes", title: "Notes libres", isFreeText: true, columns: [],
    setting: { group: "game", label: "Notes libres" },
  },
];

export const BLOCKS_BY_ID: Record<string, BlockDefinition> = Object.fromEntries(BLOCKS.map(block => [block.id, block]));

/** Identifiant de la case « Deux joueurs », qui n'est pas un bloc. */
export const TWO_PLAYERS_SETTING = "players";

export interface SettingsCheckbox { id: string; label: string }
export interface SettingsSection { group: SettingsGroup; title: string; checkboxes: SettingsCheckbox[] }

const SECTION_TITLES: Record<SettingsGroup, string> = { hints: "Indices", rando: "Randomisation", game: "Partie" };
/** Cases qui ne sont pas des blocs ; placées avant le bloc `before`. */
const EXTRA_CHECKBOXES = [{ id: TWO_PLAYERS_SETTING, group: "game" as SettingsGroup, label: "Deux joueurs (Com, Coop, Multi)", before: "notes" }];

/** Sections de la fenêtre Settings, dans l'ordre des blocs. */
export const SETTINGS_SECTIONS: SettingsSection[] = (Object.keys(SECTION_TITLES) as SettingsGroup[]).map(group => {
  const checkboxes = BLOCKS.filter(block => block.setting.group === group).map(block => ({ id: block.id, label: block.setting.label }));
  for (const extra of EXTRA_CHECKBOXES.filter(extra => extra.group === group)) {
    const index = checkboxes.findIndex(checkbox => checkbox.id === extra.before);
    checkboxes.splice(index < 0 ? checkboxes.length : index, 0, { id: extra.id, label: extra.label });
  }
  return { group, title: SECTION_TITLES[group], checkboxes };
});
