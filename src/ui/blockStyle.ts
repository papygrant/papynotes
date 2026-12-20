// Présentation des blocs : couleur du liseré, lignes numérotées, lignes sur deux
// colonnes, colonne « étiquette » et objets affichés en pastille (icône + nom).
import type { BlockDefinition } from "../domain/types";
import { ICON_SOURCES } from "../data/itemIcons";

/** Couleur du liseré gauche de chaque bloc (pas de vert). */
export const BLOCK_ACCENTS: Record<string, string> = {
  path: "#e2b93b", barren: "#e5484d", always: "#3fb6c9", sometimes: "#5b9cf0", duals: "#a78bfa", ic: "#e8913a",
  spawns: "#5b9cf0", la: "#f3e06b", items: "#e8913a", songs: "#c86bd0", rewards: "#e2b93b", erd: "#8a8fa3",
  mq: "#8a8fa3", broom: "#8a8fa3", ent: "#8a8fa3", shops: "#e8913a", keys: "#c9ccd4", souls: "#a78bfa",
  oca: "#5b9cf0", silver: "#c9ccd4", notes: "#8a8fa3",
};
export const accentOf = (blockId: string): string => BLOCK_ACCENTS[blockId] || "#8a8fa3";

/** Blocs dont les lignes se rangent sur deux colonnes. */
const TWO_COLUMN_ROWS = new Set(["barren", "always"]);
export const hasTwoColumnRows = (block: BlockDefinition): boolean => TWO_COLUMN_ROWS.has(block.id);

/** Colonnes affichées comme une étiquette discrète (le check des Always). */
const LABEL_COLUMNS: Record<string, string> = { always: "check" };
export const isLabelColumn = (blockId: string, columnKey: string): boolean => LABEL_COLUMNS[blockId] === columnKey;

/** Les lignes sont numérotées, sauf celles à étiquette (lignes fixes, Always). */
export const hasNumberedRows = (block: BlockDefinition): boolean => !block.fixedRows && !LABEL_COLUMNS[block.id] && !block.isFreeText;

/** Un bloc avec une seule colonne objet l'affiche en pastille icône + nom ; sinon icône seule. */
export const showsItemNames = (block: BlockDefinition): boolean =>
  block.columns.filter(column => ICON_SOURCES.has(column.source)).length === 1;
