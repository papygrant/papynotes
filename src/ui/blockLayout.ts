// Largeurs des cases : chaque case qui contient du texte reçoit une part de la
// largeur du bloc en proportion du plus long nom qu'on peut y choisir ; elles
// s'étirent et se resserrent avec la fenêtre. Les cases icône gardent leur taille.
import type { BlockDefinition, ColumnDefinition, SavedLibrary } from "../domain/types";
import { ICON_SOURCES } from "../data/itemIcons";
import { isGrouped, optionsFor } from "../domain/options";
import { textWidth } from "./textWidth";

export const ICON_CELL_WIDTH = 36, NUMBER_CELL_WIDTH = 56, PLAYER_CELL_WIDTH = 72;
const MENU_BUTTONS_WIDTH = 50, MAX_MENU_WIDTH = 340;

/** Largeur (px) d'une case. `shrinks` : la case peut rétrécir sur un petit écran. */
export function cellWidth(block: BlockDefinition, column: ColumnDefinition, customOptions: SavedLibrary["customOptions"]): { width: number; shrinks: boolean } {
  if (ICON_SOURCES.has(column.source)) return { width: ICON_CELL_WIDTH, shrinks: false };
  if (column.source === "num") return { width: NUMBER_CELL_WIDTH, shrinks: false };
  const headerWidth = textWidth(column.label, 12);
  if (column.source === "fixed") {
    const labels = block.fixedRows || [];
    return { width: Math.ceil(Math.max(headerWidth, ...labels.map(label => textWidth(label, 14, 600))) + 8), shrinks: false };
  }
  const list = optionsFor(column.source, customOptions);
  const options = isGrouped(list) ? list.flatMap(([, groupOptions]) => groupOptions) : (list as string[]);
  const longest = Math.max(headerWidth, 24, ...options.map(option => textWidth(option, 12)));
  return { width: Math.ceil(Math.min(longest + MENU_BUTTONS_WIDTH, MAX_MENU_WIDTH)), shrinks: true };
}

export function gridTemplate(block: BlockDefinition, twoPlayers: boolean, customOptions: SavedLibrary["customOptions"]): string {
  return block.columns.map(column => {
    const { width, shrinks } = cellWidth(block, column, customOptions);
    return shrinks ? `minmax(0,${width}fr)` : `${width}px`;
  }).join(" ") + (twoPlayers ? ` ${PLAYER_CELL_WIDTH}px` : "");
}
