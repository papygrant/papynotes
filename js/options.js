// Menus déroulants : listes de base + saisies libres de l'utilisateur (S.custom).
import { SOURCES } from "./data/sources.js";
import { REGIONS, CHECKS } from "./data/lists.js";
import { S, pending } from "./store.js";
import { esc } from "./util.js";

const cache = {};
export const clearOptionCache = () => { for (const k in cache) delete cache[k] };

const custom = k => S.custom[k] || [];

// liste d'une source, avec ce que l'utilisateur a déjà saisi
export function srcOf(key) {
  if (key === "LOC") return [["Zones", [...REGIONS, ...custom("ZONE")]], ["Checks", [...CHECKS, ...custom("CHK")]], ...(custom("LOC").length ? [["Ajoutés", custom("LOC")]] : [])];
  const base = SOURCES[key], extra = custom(key);
  if (!extra.length) return base;
  return Array.isArray(base[0]) ? [...base, ["Ajoutés", extra]] : [...base, ...extra];
}

const grouped = src => Array.isArray(src[0]);
const contains = (src, v) => grouped(src) ? src.some(g => g[1].includes(v)) : src.includes(v);

// une saisie libre rejoint la liste pour les fois suivantes
export function addCustom(key, v) {
  v = v.trim();
  if (!v || key === "num" || key === "fixed") return;
  if (contains(srcOf(key), v)) return;
  (S.custom[key] || (S.custom[key] = [])).push(v);
  delete cache[key]; delete cache.LOC;
  S.tplUpdated = Date.now(); pending.templates = true;
}

// <option>s d'un menu, avec la valeur actuelle sélectionnée
export function opts(key, val) {
  const src = srcOf(key), has = v => contains(src, v);
  const base = cache[key] || (cache[key] = grouped(src)
    ? src.map(([g, a]) => `<optgroup label="${esc(g)}">${a.map(v => `<option>${esc(v)}</option>`).join("")}</optgroup>`).join("")
    : src.map(v => `<option>${esc(v)}</option>`).join(""));
  const extra = val && !has(val) ? `<option selected>${esc(val)}</option>` : "";
  return `<option value="">—</option>${extra}${val && has(val) ? base.replace(`<option>${esc(val)}</option>`, `<option selected>${esc(val)}</option>`) : base}<option value="__other">Autre (texte libre)…</option>`;
}
