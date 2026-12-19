// Listes des menus déroulants : listes de base + choix saisis en texte libre.
import { OPTION_SOURCES } from "../data/sources";
import { CHECKS, REGIONS } from "../data/lists";
import type { OptionGroup, OptionList, OptionSourceKey, SavedLibrary } from "./types";

/** Valeur du choix « Autre (texte libre)… » dans les menus. */
export const FREE_TEXT_CHOICE = "__other";

export const isGrouped = (list: OptionList): list is OptionGroup[] => Array.isArray(list[0]);

export const listContains = (list: OptionList, value: string): boolean =>
  isGrouped(list) ? list.some(([, options]) => options.includes(value)) : (list as string[]).includes(value);

/** Liste d'une source, avec ce que l'utilisateur a déjà saisi en texte libre. */
export function optionsFor(sourceKey: OptionSourceKey, customOptions: SavedLibrary["customOptions"]): OptionList {
  const custom = (key: string) => customOptions[key] || [];
  if (sourceKey === "LOC") {
    // les lieux regroupent les zones et les checks, saisies libres comprises
    const groups: OptionGroup[] = [["Zones", [...REGIONS, ...custom("ZONE")]], ["Checks", [...CHECKS, ...custom("CHK")]]];
    if (custom("LOC").length) groups.push(["Ajoutés", custom("LOC")]);
    return groups;
  }
  const base = OPTION_SOURCES[sourceKey], extra = custom(sourceKey);
  if (!extra.length) return base;
  return isGrouped(base) ? [...base, ["Ajoutés", extra]] : [...base, ...extra];
}

/** Longueur (en caractères) du plus long choix d'une liste. */
export function longestOptionLength(list: OptionList): number {
  const options = isGrouped(list) ? list.flatMap(([, groupOptions]) => groupOptions) : (list as string[]);
  return options.reduce((longest, option) => Math.max(longest, option.length), 0);
}

/** Ajoute un choix saisi en texte libre à sa liste. Renvoie true si la liste a changé. */
export function addCustomOption(library: SavedLibrary, sourceKey: OptionSourceKey, rawValue: string): boolean {
  const value = rawValue.trim();
  if (!value || sourceKey === "num" || sourceKey === "fixed") return false;
  if (listContains(optionsFor(sourceKey, library.customOptions), value)) return false;
  (library.customOptions[sourceKey] || (library.customOptions[sourceKey] = [])).push(value);
  return true;
}
