// Largeurs des blocs : chaque case prend la largeur du plus long nom qu'on peut y
// choisir ; tous les blocs (sauf les blocs larges comme Path) prennent la largeur
// du plus large d'entre eux.
import type { BlockDefinition, ColumnDefinition, NoteRow, SavedLibrary } from "../domain/types";
import { hasNumberedRows, hasTwoColumnRows, isLabelColumn, showsItemNames } from "./blockStyle";
import { ICON_SOURCES } from "../data/itemIcons";
import { isGrouped, optionsFor } from "../domain/options";
import { textWidth } from "./textWidth";

export const ROW_NUMBER_WIDTH = 14, ITEM_CHIP_WIDTH = 150;
export const ICON_CELL_WIDTH = 36, NUMBER_CELL_WIDTH = 56, PLAYER_CELL_WIDTH = 72;
export const CELL_GAP = 4, BLOCK_PADDING_X = 16, BLOCK_BORDER = 1, BLOCK_GAP = 10;
const MENU_BUTTONS_WIDTH = 50, MAX_MENU_WIDTH = 300, MIN_BLOCK_WIDTH = 260;
const HEADER_BUTTONS_WIDTH = 110, TITLE_FONT_SIZE = 11;
export const ROW_COLUMN_GAP = 22;

/** Largeur (px) d'une case. `shrinks` : la case peut rétrécir sur un petit écran. */
export function cellWidth(block: BlockDefinition, column: ColumnDefinition, customOptions: SavedLibrary["customOptions"], rows: NoteRow[] = []): { width: number; shrinks: boolean } {
  if (ICON_SOURCES.has(column.source)) return showsItemNames(block) ? { width: ITEM_CHIP_WIDTH, shrinks: true } : { width: ICON_CELL_WIDTH, shrinks: false };
  if (isLabelColumn(block.id, column.key)) {
    // étiquette : la largeur du plus long texte présent dans le bloc
    const longest = Math.max(textWidth(column.label, 12), 60, ...rows.map(row => textWidth(row.values[column.key] || "", 13)));
    return { width: Math.ceil(longest + 8), shrinks: true };
  }
  if (column.source === "num") return { width: NUMBER_CELL_WIDTH, shrinks: false };
  const headerWidth = textWidth(column.label, 12);
  if (column.source === "fixed") {
    const labels = block.fixedRows || [];
    return { width: Math.ceil(Math.max(headerWidth, ...labels.map(label => textWidth(label, 12))) + 8), shrinks: false };
  }
  const list = optionsFor(column.source, customOptions);
  const options = isGrouped(list) ? list.flatMap(([, groupOptions]) => groupOptions) : (list as string[]);
  const longest = Math.max(headerWidth, 24, ...options.map(option => textWidth(option, 12)));
  return { width: Math.ceil(Math.min(longest + MENU_BUTTONS_WIDTH, MAX_MENU_WIDTH)), shrinks: true };
}

export function gridTemplate(block: BlockDefinition, twoPlayers: boolean, customOptions: SavedLibrary["customOptions"], rows: NoteRow[] = []): string {
  return (hasNumberedRows(block) ? `${ROW_NUMBER_WIDTH}px ` : "") + block.columns.map(column => {
    const { width, shrinks } = cellWidth(block, column, customOptions, rows);
    return shrinks ? `minmax(0,${width}px)` : `${width}px`;
  }).join(" ") + (twoPlayers ? ` ${PLAYER_CELL_WIDTH}px` : "");
}

/** Largeur naturelle d'un bloc, bordures comprises. */
export function naturalBlockWidth(block: BlockDefinition, twoPlayers: boolean, customOptions: SavedLibrary["customOptions"], rows: NoteRow[] = []): number {
  const header = textWidth(block.title.toUpperCase(), TITLE_FONT_SIZE, 600) * 1.15 + (block.isFreeText ? 40 : HEADER_BUTTONS_WIDTH);
  let content = header;
  if (!block.isFreeText) {
    const cells = block.columns.map(column => cellWidth(block, column, customOptions, rows).width);
    if (hasNumberedRows(block)) cells.unshift(ROW_NUMBER_WIDTH);
    if (twoPlayers) cells.push(PLAYER_CELL_WIDTH);
    const rowWidth = cells.reduce((sum, width) => sum + width, 0) + CELL_GAP * (cells.length - 1);
    // lignes sur deux colonnes : deux lignes côte à côte, plus la place du ✕
    content = Math.max(header, hasTwoColumnRows(block) ? 2 * rowWidth + ROW_COLUMN_GAP : rowWidth);
  }
  const width = Math.ceil(content + 2 * BLOCK_PADDING_X + 2 * BLOCK_BORDER);
  return block.fullWidth ? width : Math.max(width, MIN_BLOCK_WIDTH);
}
