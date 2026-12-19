// État de l'application et enregistrement dans le navigateur.
//
// Enregistré (localStorage "ootnotes.v1", et sur le compte quand la page tourne
// comme Artifact Claude) : seulement les fiches et les ajouts aux listes.
// La seed en cours n'est pas enregistrée : elle vit dans l'onglet
// (sessionStorage "ootnotes.seed", pour survivre à un rechargement) et
// disparaît quand on ferme l'onglet.
// En mémoire :
//   S = { sessions: {id: seed}, cur: id de la seed en cours,
//         templates: {nom: fiche}, custom: {source: [saisies libres]}, hidden: [fiches d'origine supprimées], tplUpdated }
//   seed  = { id, v: 3, name, preset, on: [blocs affichés], players, created, updated,
//             stext, p1, p2, notes, b: {bloc: [lignes {id, done, pl, <champs>, _<champ>: texte libre}]} }
//   fiche = { on, players, rows: {bloc: [lignes sans les réponses]} }
// Toute évolution de ce format passe par migrate() pour garder les seeds existantes.
import { BLOCK, BLOCKS } from "./data/blocks.js";
import { PRESETS, ALWAYS } from "./data/presets.js";
import { uid, today } from "./util.js";

export const LS = "ootnotes.v1";
export const SEED_VERSION = 3;

export let S = { sessions: {}, cur: null, templates: {}, hidden: [], tplUpdated: 0 };
// ce qui reste à envoyer au compte (voir sync.js)
export const pending = { seeds: new Set(), templates: false };

export const cur = () => S.sessions[S.cur];
export const nrow = () => ({ id: uid() });
export const row = (s, b, id) => (s.b[b] || []).find(r => r.id === id);
const struct = k => BLOCK[k]?.struct || [];

// ---------- fiches ----------
// fiches proposées : celles d'origine non supprimées, puis les fiches créées
export function listFiches() {
  const own = Object.keys(S.templates).filter(n => !PRESETS[n]).sort();
  return [...Object.keys(PRESETS).filter(n => !S.hidden.includes(n)), ...own];
}
export function getTpl(name) {
  const t = S.templates[name];
  if (t) return t;
  const p = PRESETS[name] || PRESETS.Standard;
  const al = ALWAYS[p.a || name];
  return { on: [...p.on], players: !!p.p, rows: al ? { always: al.map(c => ({ c })) } : {} };
}

export function tplFromSeed(s) {
  const rows = {};
  s.on.forEach(k => {
    const rs = s.b[k];
    if (!rs || BLOCK[k].text) return;
    rows[k] = rs.map(r => {
      const o = {};
      struct(k).forEach(f => { if (r[f]) { o[f] = r[f]; if (r["_" + f]) o["_" + f] = 1 } });
      return o;
    });
  });
  return { on: [...s.on], players: !!s.players, rows };
}

// le bloc contient-il des réponses (autre chose que la structure de la fiche) ?
const hasValues = (rs, k) => (rs || []).some(r => Object.entries(r).some(([f, v]) => v && f !== "id" && f !== "done" && f[0] !== "_" && !struct(k).includes(f)));

export function seedRows(s) {
  for (const k of s.on) {
    const b = BLOCK[k];
    if (!b || b.text) continue;
    const rows = s.b[k] || (s.b[k] = []);
    if (b.fixed) { b.fixed.forEach(f => { if (!rows.some(r => r.k === f)) rows.push({ ...nrow(), k: f }) }); continue }
    if (!rows.length) for (let i = 0; i < (b.start || 0); i++) rows.push(nrow());
  }
}

export function applyTpl(s, name) {
  const t = getTpl(name);
  s.preset = name; s.on = [...t.on]; s.players = !!t.players;
  for (const [k, rs] of Object.entries(t.rows || {})) if (!hasValues(s.b[k], k)) s.b[k] = rs.map(r => ({ ...nrow(), ...r }));
  seedRows(s);
}

export function setOn(s, k, v) {
  const on = new Set(s.on);
  v ? on.add(k) : on.delete(k);
  s.on = BLOCKS.map(b => b.id).filter(b => on.has(b));
  seedRows(s);
}

// le nom par défaut d'une seed suit sa fiche : « Standard 19/12 »
export function renameWithPreset(s, name) {
  if (s.name.startsWith(s.preset + " ") && / \d\d\/\d\d$/.test(s.name)) s.name = name + s.name.slice(s.preset.length);
}

// ---------- seeds ----------
export function blank(name) {
  const s = { id: uid(), v: SEED_VERSION, name: name + " " + today(), preset: name, on: [], players: false, created: Date.now(), updated: Date.now(), stext: "", p1: "", p2: "", b: {}, notes: "" };
  applyTpl(s, name);
  return s;
}

export function migrate(s) {
  if (s.v >= 3) { if (s.preset === "Perso") s.preset = "Fiche vierge"; return s }
  const n = blank(PRESETS[s.preset] ? s.preset : "Standard");
  Object.assign(n, { id: s.id, name: s.name || n.name, created: s.created || n.created, updated: s.updated || Date.now(), notes: s.notes || "", stext: s.settings || "", p1: s.p1 || "", p2: s.p2 || "", players: !!s.players });
  return n;
}

// remplace tout l'état (chargement, reprise par l'hôte)
export function replaceState(next) {
  S = next;
  S.sessions = S.sessions || {}; S.templates = S.templates || {}; S.custom = S.custom || {}; S.hidden = S.hidden || [];
  Object.keys(S.sessions).forEach(k => S.sessions[k] = migrate(S.sessions[k]));
}

// ---------- enregistrement ----------
export const hot = window.claude?.hot;
let afterPersist = () => {};
export const onPersist = f => { afterPersist = f };

export const SS = "ootnotes.seed";
export function saveLocal() {
  try { localStorage.setItem(LS, JSON.stringify({ templates: S.templates, custom: S.custom, hidden: S.hidden, tplUpdated: S.tplUpdated })) } catch (e) {}
  try { sessionStorage.setItem(SS, JSON.stringify(cur())) } catch (e) {}
}
export function persist() {
  saveLocal();
  hot?.snapshot?.(() => ({ S }));
  afterPersist();
}
export function touch() {
  const s = cur();
  s.updated = Date.now();
  persist();
}

// ---------- chargement ----------
try { const raw = localStorage.getItem(LS); if (raw) { const o = JSON.parse(raw); S.templates = o.templates || {}; S.custom = o.custom || {}; S.hidden = o.hidden || []; S.tplUpdated = o.tplUpdated || 0 } } catch (e) {}
S.sessions = {}; S.templates = S.templates || {}; S.custom = S.custom || {}; S.hidden = S.hidden || [];
try { const raw = sessionStorage.getItem(SS); if (raw) { const s = migrate(JSON.parse(raw)); S.sessions[s.id] = s; S.cur = s.id } } catch (e) {}
if (!S.cur || !S.sessions[S.cur]) { const s = blank("Standard"); S.sessions[s.id] = s; S.cur = s.id }
// les anciennes versions gardaient les seeds dans localStorage : on les retire
saveLocal();
