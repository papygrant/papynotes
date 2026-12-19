// Déplacer le focus vers une cellule après un nouveau rendu.
import { nextTick } from "vue";

function cellSelector(rowId: string, columnKey?: string): string {
  const row = `[data-row="${CSS.escape(rowId)}"]`;
  return columnKey ? `${row} [data-column="${CSS.escape(columnKey)}"]` : `${row} select, ${row} input`;
}

/** Met le focus sur une cellule (ou le premier champ de la ligne) une fois l'écran à jour. */
export async function focusCell(rowId: string, columnKey?: string, options: { scroll?: boolean; inputOnly?: boolean } = {}): Promise<void> {
  await nextTick();
  const selector = options.inputOnly && columnKey ? `[data-row="${CSS.escape(rowId)}"] input[data-column="${CSS.escape(columnKey)}"]` : cellSelector(rowId, columnKey);
  const found = document.querySelector<HTMLElement>(selector);
  // une case menu est un bloc qui contient son champ
  const element = found && !found.matches("input, select, button, textarea") ? found.querySelector<HTMLElement>("input") || found : found;
  if (options.scroll) element?.scrollIntoView({ block: "nearest" });
  element?.focus();
}

/** Fait défiler jusqu'à un bloc. */
export async function scrollToBlock(blockId: string): Promise<void> {
  await nextTick();
  document.getElementById("b-" + blockId)?.scrollIntoView({ block: "nearest" });
}
